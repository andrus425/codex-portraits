const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {spawn,execFileSync}=require('node:child_process');
const {portraitPetVisible}=require('./portrait-pet-policy.cjs');
const {readPetPreference,restorePetPreferenceOffline}=require('./portrait-pet-preferences.cjs');
function createPortraitPetController({bundle,state,config,connect}){
 const sessionFile=path.join(state,'pet-session.json'),home=config.codexHome||process.env.CODEX_HOME||path.join(os.homedir(),'.codex');
 const catalog=JSON.parse(fs.readFileSync(path.join(bundle,'pets/catalog.json'),'utf8'));
 const bridgeSource=fs.readFileSync(path.join(bundle,'portrait-pet-bridge.js'),'utf8');
 const renderer=fs.readFileSync(path.join(bundle,'portrait-pet.js'),'utf8'),sources=new Map(),overlays=new Map();
 let current=null,watcher=null,watchPid=null,windows=null,session=null,main=null,disposed=false,tail=Promise.resolve(),actualOpen=null;
 let status={enabled:false,visible:false,reason:'disabled'};
 try{session=JSON.parse(fs.readFileSync(sessionFile,'utf8'));if(session.version!==1||typeof session.originalStored?.value!=='boolean'||typeof session.home!=='string'||path.resolve(session.home).toLowerCase()!==path.resolve(home).toLowerCase())throw Error('Invalid pet session or different Codex home');}catch(e){if(fs.existsSync(sessionFile))throw e;session=null;}
 function saveSession(){const tmp=sessionFile+'.'+process.pid+'.tmp';fs.writeFileSync(tmp,JSON.stringify(session,null,2));fs.renameSync(tmp,sessionFile);}
 function source(person){if(sources.has(person))return sources.get(person);const pet=catalog.people.find(p=>p.id===person);if(!pet)throw Error('Unknown pet person');const bytes=fs.readFileSync(path.join(bundle,'pets',pet.file));const s='(()=>{'+renderer+';installCodexPortraitPet('+JSON.stringify({personId:person,name:pet.name,accentColor:pet.accentColor,spritesheet:'data:image/webp;base64,'+bytes.toString('base64')})+');})()';sources.set(person,s);return s;}
 async function bridge(){if(!main)throw Error('No primary Codex window');await main.eval('(()=>{'+bridgeSource+';installCodexPortraitPetBridge();})()');}
 async function openState(){await bridge();return main.eval('window.__codexPortraitPetBridge.readOpen()');}
 async function setOpen(value){await bridge();actualOpen=await main.eval('window.__codexPortraitPetBridge.setOpen('+JSON.stringify(value)+')');}
 function request(){tail=tail.then(apply).catch(error=>{status={...status,error:error.message};});return tail;}
 function startWatcher(pid){if(watcher&&watchPid===pid)return;stopWatcher();windows=null;watchPid=pid;const child=spawn(path.join(bundle,'PortraitPetWindows.exe'),['watch',String(pid),String(process.pid)],{windowsHide:true,stdio:['ignore','pipe','pipe']});watcher=child;let buffer='';child.stdout.on('data',chunk=>{if(watcher!==child)return;buffer+=chunk;let at;while((at=buffer.indexOf('\n'))>=0){const line=buffer.slice(0,at).trim();buffer=buffer.slice(at+1);try{const next=JSON.parse(line);if(typeof next.processAlive!=='boolean'||!Number.isInteger(next.mainCount)||typeof next.allMinimized!=='boolean')throw Error('Invalid window snapshot');windows=next;request();}catch(e){status={...status,error:e.message};}}});child.on('error',e=>{if(watcher!==child)return;windows=null;status={...status,error:e.message};request();});child.on('exit',()=>{if(watcher===child)watcher=null;});}
 function stopWatcher(){watcher?.kill();watcher=null;watchPid=null;windows=null;}
 async function syncOverlays(){const c=await connect(config.profile),targets=c.list.filter(t=>t.type==='page'&&t.url.startsWith('app://-/index.html')&&new URL(t.url).searchParams.get('initialRoute')==='/avatar-overlay'),ids=new Set(targets.map(t=>t.id));for(const[id,e]of overlays)if(!ids.has(id)){e.page.close();overlays.delete(id);}for(const t of targets){let e=overlays.get(t.id);if(!e){const page=await c.target(t);await page.send('Page.enable');e={page,person:null,scriptId:null};overlays.set(t.id,e);}if(e.person!==current.person){if(e.scriptId)await e.page.send('Page.removeScriptToEvaluateOnNewDocument',{identifier:e.scriptId}).catch(()=>{});const s=source(current.person);e.scriptId=(await e.page.send('Page.addScriptToEvaluateOnNewDocument',{source:s})).identifier;await e.page.eval(s);e.person=current.person;}e.status=await e.page.eval('window.__codexPortraitPet?.status()??null');}}
 async function clearOverlays(){for(const e of overlays.values()){try{if(e.scriptId)await e.page.send('Page.removeScriptToEvaluateOnNewDocument',{identifier:e.scriptId}).catch(()=>{});await e.page.eval('window.__codexPortraitPet?.uninstall()');}catch{}e.page.close();}overlays.clear();}
 function appRunning(){const escaped=config.profile.replace(/'/g,"''");const ps="$p=Get-CimInstance Win32_Process -Filter \"Name='ChatGPT.exe'\"; @($p|Where-Object{([string]$_.CommandLine).IndexOf('"+escaped+"',[StringComparison]::OrdinalIgnoreCase) -ge 0}).Count";return Number(execFileSync('powershell.exe',['-NoProfile','-Command',ps],{windowsHide:true,encoding:'utf8',timeout:10000}).trim())>0;}
 async function restore(){await clearOverlays();if(!session)return;let restored=false;try{if(main){await setOpen(session.originalStored.value);restored=true;}}catch{}
  if(!restored&&!appRunning()){restorePetPreferenceOffline(session.home,session.originalStored);restored=true;}
  if(restored){session=null;fs.unlinkSync(sessionFile);}else status={...status,error:'Pet preference restoration pending until the normal Codex connection returns'};
 }
 async function apply(){if(!current){if(disposed)await restore();return;}if(disposed||!current.settings.portraitPet){stopWatcher();await restore();status={enabled:false,visible:false,restorationPending:!!session};return;}
  startWatcher(current.appPid);if(!windows)return;
  if(!session){const originalStored=readPetPreference(home),originalOpen=await openState();session={version:1,home,originalStored,originalOpen,startedUtc:new Date().toISOString()};saveSession();actualOpen=originalOpen;}
  const desired=portraitPetVisible(current.settings,windows);
  // Install appearance while hidden before showing the window; also discover
  // newly created/reloaded native overlay targets on every ordinary sync.
  await syncOverlays();
  if(actualOpen!==desired){await setOpen(desired);if(desired)await syncOverlays();}
  else{const observed=await openState();if(observed!==desired)await setOpen(desired);}
  status={enabled:true,visible:actualOpen===true,desiredVisible:desired,personId:current.person,minimizedOnly:current.settings.petMinimizedOnly,windows,overlays:[...overlays.values()].map(e=>e.status),reason:desired?'main-window-policy':'main-window-not-minimized'};
 }
 return{async update(value){if(disposed)return;current=value;main=value.page;await request();},status:()=>status,async dispose(){disposed=true;stopWatcher();await request();await clearOverlays();try{await main?.eval('window.__codexPortraitPetBridge?.uninstall()');}catch{}},async restoreOffline(){if(session&&!appRunning()){restorePetPreferenceOffline(session.home,session.originalStored);session=null;fs.unlinkSync(sessionFile);return true;}return !session;}};
}
module.exports={createPortraitPetController};
