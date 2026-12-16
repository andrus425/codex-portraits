const fs = require('node:fs');
const path = require('node:path');
const {execFileSync} = require('node:child_process');
const {connect} = require('./cdp.cjs');
const {createLibrary} = require('./portrait-library.cjs');
const {createSettingsStore}=require('./portrait-settings-store.cjs');
const {loadModelBackgroundAssets}=require('./model-background-assets.cjs');
const modelBackgroundAssets=loadModelBackgroundAssets(__dirname);
const {createPortraitPetController}=require('./portrait-pet-controller.cjs');
const {createTokenCostReader}=require('./portrait-token-cost.cjs');
const tokenCosts=createTokenCostReader();
const connectionFile = path.resolve(path.join(__dirname,'connection.json'));
const config = JSON.parse(fs.readFileSync(connectionFile,'utf8'));
const work = path.resolve(config.stateDirectory || path.join(__dirname,'state'));
fs.mkdirSync(work,{recursive:true});
const library=createLibrary(__dirname,work);
const settingsStore=createSettingsStore(work);
const pets=createPortraitPetController({bundle:__dirname,state:work,config,connect});
const sourceCache=new Map();
let pickerCatalog=null;
const stateFile = path.join(work,'controller.json');
const stopFile = path.join(work,'stop.request');
const mode = process.argv[2] || 'status';
const pages = new Map();
let exiting = false;
let verifiedProcess = null;
function save(phase,extra={}) {
  const tmp=stateFile+'.tmp';
  fs.writeFileSync(tmp,JSON.stringify({phase,pid:process.pid,updatedUtc:new Date().toISOString(),
    pages:[...pages].map(([id,e])=>({id,scriptId:e.scriptId,status:e.status})),pets:pets.status(),...extra},null,2));
  fs.renameSync(tmp,stateFile);
}
function verifyOwner(port) {
  const netstat = execFileSync('netstat.exe',['-ano','-p','tcp'],{encoding:'utf8',windowsHide:true,timeout:8000});
  const row=netstat.split(/\r?\n/).map(x=>x.trim().split(/\s+/))
    .find(x=>x[0]==='TCP'&&x[1]===`127.0.0.1:${port}`&&x[3]==='LISTENING');
  if (!row) throw Error('The portrait debugger is not bound to loopback');
  const pid=Number(row[4]);
  if(!Number.isInteger(pid)||pid<=0)throw Error('Invalid debugger process');
  if(!verifiedProcess||verifiedProcess.pid!==pid||Date.now()-verifiedProcess.at>15000) {
    const ps=`$p=Get-CimInstance Win32_Process -Filter 'ProcessId=${pid}'; @{exe=$p.ExecutablePath;cmd=$p.CommandLine}|ConvertTo-Json -Compress`;
    const info=JSON.parse(execFileSync('powershell.exe',['-NoLogo','-NoProfile','-Command',ps],{encoding:'utf8',windowsHide:true,timeout:8000}));
    const expected=JSON.parse(fs.readFileSync(path.join(work,'app.json'),'utf8'));
    if(!info.exe||path.resolve(info.exe).toLowerCase()!==path.resolve(expected.exe||config.installedExe).toLowerCase())throw Error('Debugger is not owned by the installed Codex app');
    const match=info.cmd?.match(/"--user-data-dir=([^"]+)"|--user-data-dir="([^"]+)"|--user-data-dir=([^\s"]+)/);
    const actualProfile=match&&(match[1]||match[2]||match[3]);
    if(!actualProfile||path.resolve(actualProfile).toLowerCase()!==path.resolve(config.profile).toLowerCase())throw Error('Debugger belongs to a different profile');
    verifiedProcess={pid,at:Date.now()};
  }
  return pid;
}
function imageData(name){
    if(path.basename(name)!==name||!/^[-a-zA-Z0-9_]+\.(webp|png)$/.test(name))throw Error('Invalid portrait filename');
    const mime=name.endsWith('.png')?'image/png':'image/webp';
    return 'data:'+mime+';base64,'+fs.readFileSync(path.join(__dirname,'assets',name)).toString('base64');
}
function injection(person,settings=settingsStore.read()) {
  const cacheKey=person+':'+JSON.stringify(settings);
  if(sourceCache.has(cacheKey))return sourceCache.get(cacheKey);
  const visual=library.visual(person);
  visual.effects=settings;
  visual.modelBackgroundAssets=modelBackgroundAssets;
  visual.subagentIconTargets=JSON.parse(fs.readFileSync(path.join(__dirname,'subagent-icon-targets.json'),'utf8'));
  visual.frames=visual.frames.map(imageData);
  let picker='';
  if(library.enabled){
    if(!pickerCatalog)pickerCatalog=[...library.people.values()].map(p=>{const v=library.visual(p.id);return{id:p.id,name:p.name,accent:v.accentColor,thumbnail:imageData(v.frames[p.previewFrame??2])};});
    picker=fs.readFileSync(path.join(__dirname,'portrait-picker.js'),'utf8')+
      `\ninstallCodexPortraitPicker(${JSON.stringify({people:pickerCatalog,selectedPerson:person,settings})});`;
  }
  const source='(()=>{if(window.top!==window)return;\n'+['portrait-settings.js','portrait-particles.js','portrait-ui-accents.js','subagent-icon-sets.js','portrait-subagent-icons.js','portrait-model-background.js','portrait-token-usage.js','portrait.js'].map(f=>fs.readFileSync(path.join(__dirname,f),'utf8')).join('\n')+
    `\nconst run=()=>{installCodexPortrait(${JSON.stringify(visual)});${picker}};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run,{once:true});else run();})();`;
  if(sourceCache.size>=5)sourceCache.clear();sourceCache.set(cacheKey,source);return source;
}
function overlayThemeInjection(person,settings){const visual=library.visual(person);return '(()=>{'+fs.readFileSync(path.join(__dirname,'portrait-ui-accents.js'),'utf8')+';const run=()=>installCodexPortraitUIAccents('+JSON.stringify({accentColor:visual.accentColor,enabled:settings.uiAccents,glowIntensity:settings.glowIntensity})+');if(document.readyState===\'loading\')document.addEventListener(\'DOMContentLoaded\',run,{once:true});else run();})()';}
async function detach(entry) {
  try {
    // Script identifiers belong to the CDP session that installed them. A
    // recovery connection may see a hook already discarded with that session.
    if(entry.scriptId)await entry.page.send('Page.removeScriptToEvaluateOnNewDocument',{identifier:entry.scriptId}).catch(()=>{});
    return await entry.page.eval('(()=>{window.__codexPortraitPet?.uninstall();window.__codexPortraitPetBridge?.uninstall();window.__codexPortraitPicker?.uninstall();window.__codexPortraitUIAccents?.uninstall();window.__codexPortraitSubagentIcons?.uninstall();return window.__codexReasoningPortrait?.uninstall() ?? {installed:false,layerCount:document.querySelectorAll("#codex-reasoning-portrait-layer").length}})()');
  } finally {entry.page.close();}
}
async function inspectOrRemove(remove) {
  let c;try{c=await connect(config.profile);}catch(e){if(remove&&await pets.restoreOffline()){save('disabled',{offline:true});console.log(JSON.stringify({removed:true,offline:true}));return;}throw e;}const appPid=verifyOwner(c.port);
  const old=fs.existsSync(stateFile)?JSON.parse(fs.readFileSync(stateFile,'utf8')):null;
  const results=[];
  const targets=c.list.filter(t=>t.type==='page'&&t.url.startsWith('app://-/index.html'));
  if(remove){const target=targets.find(t=>new URL(t.url).searchParams.get('initialRoute')!=='/avatar-overlay')??targets[0];if(target){const page=await c.target(target);try{await pets.update({appPid,person:library.selected(),settings:{...settingsStore.read(),portraitPet:false},page});await pets.dispose();}finally{page.close();}}else await pets.restoreOffline();}
  for(const target of targets) {
    const page=await c.target(target);
    if(remove)results.push(await detach({page,scriptId:old?.pages?.find(p=>p.id===target.id)?.scriptId}));
    else {try {results.push(await page.eval('window.__codexReasoningPortrait?.status() ?? {installed:false}'));}finally{page.close();}}
  }
  console.log(JSON.stringify({appPid,port:c.port,selectedPerson:library.selected(),results},null,2));
  if(remove)save('disabled',{results,appPid});
}
async function watch() {
  let failures=0,appPid;
  async function stop() {
    if(exiting)return;exiting=true;
    const results=[];await pets.dispose();
    for(const entry of pages.values())try{results.push(await detach(entry));}catch(e){results.push({error:e.message});}
    pages.clear();save('disabled',{results,appPid});
  }
  process.on('SIGINT',stop);process.on('SIGTERM',stop);
  save('connecting');
  while(!exiting) {
    if(fs.existsSync(stopFile)){await stop();break;}
    try {
      const c=await connect(config.profile);appPid=verifyOwner(c.port);
      let person=library.selected(),settings=settingsStore.read();
      const targets=c.list.filter(t=>t.type==='page'&&t.url.startsWith('app://-/index.html'));
      const ids=new Set(targets.map(t=>t.id));
      for(const [id,e] of pages)if(!ids.has(id)){e.page.close();pages.delete(id);}
      for(const target of targets) {
        let entry=pages.get(target.id);
        if(!entry) {
          const page=await c.target(target);
          try {
            await page.send('Page.enable');
            entry={page,isOverlay:new URL(target.url).searchParams.get('initialRoute')==='/avatar-overlay',scriptId:null,status:null,person:null,lastRequest:null,settingsKey:null,lastSettingsRequest:null};pages.set(target.id,entry);
          } catch(e) {if(!entry)page.close();throw e;}
        }
        const settingsRequest=await entry.page.eval('window.__codexPortraitPicker?.pendingSettings?.()??null');
        if(settingsRequest&&typeof settingsRequest.nonce==='string'&&settingsRequest.nonce!==entry.lastSettingsRequest){settings=settingsStore.write(settingsRequest.settings);entry.lastSettingsRequest=settingsRequest.nonce;}
        const request=await entry.page.eval('window.__codexPortraitPicker?.pendingSelection()??null');
        if(request&&request.nonce!==entry.lastRequest&&library.people.has(request.id)){
          person=library.select(request.id);entry.lastRequest=request.nonce;
        }
        const settingsKey=JSON.stringify(settings);
        if(entry.person!==person||entry.settingsKey!==settingsKey){
          const source=entry.isOverlay?overlayThemeInjection(person,settings):injection(person,settings);
          if(entry.scriptId)await entry.page.send('Page.removeScriptToEvaluateOnNewDocument',{identifier:entry.scriptId}).catch(()=>{});
          entry.scriptId=(await entry.page.send('Page.addScriptToEvaluateOnNewDocument',{source})).identifier;
          if(entry.person!==person){await entry.page.eval(source);entry.person=person;}
          else if(entry.isOverlay)await entry.page.eval(`window.__codexPortraitUIAccents?.setGlowIntensity(${JSON.stringify(settings.glowIntensity)});window.__codexPortraitUIAccents?.setEnabled(${JSON.stringify(settings.uiAccents)})`);
          else await entry.page.eval(`(()=>{if(window.__codexPortraitPicker?.applySettings(${JSON.stringify(settings)},${JSON.stringify(entry.lastSettingsRequest)}))window.__codexReasoningPortrait?.setSettings(${JSON.stringify(settings)});})()`);
          entry.settingsKey=settingsKey;
        }else if(settingsRequest){
          await entry.page.eval(`window.__codexPortraitPicker?.applySettings(${JSON.stringify(settings)},${JSON.stringify(entry.lastSettingsRequest)})`);
        }
        entry.status=await entry.page.eval(entry.isOverlay?'window.__codexPortraitUIAccents?.status()??{installed:false}':'window.__codexReasoningPortrait?.status() ?? {installed:false}');
        if(!entry.isOverlay&&settings.tokenUsage){
          const usageRequest=await entry.page.eval('window.__codexPortraitTokenUsage?.request()??null');
          if(usageRequest?.threadId){
            void tokenCosts.update(usageRequest.threadId);
            const estimate=tokenCosts.peek(usageRequest.threadId);
            if(estimate)await entry.page.eval(`window.__codexPortraitTokenUsage?.applyEstimate(${JSON.stringify(usageRequest.threadId)},${JSON.stringify(estimate)})`);
          }
        }
      }
      const first=[...pages.values()].find(e=>!e.isOverlay);if(first)await pets.update({appPid,person,settings,page:first.page});
      failures=0;save('attached',{appPid,port:c.port,selectedPerson:library.selected(),settings:settingsStore.read()});
    } catch(e) {
      failures++;
      save('waiting',{appPid,reason:e.message,consecutiveFailures:failures});
      if(failures>=30){await stop();break;}
    }
    await new Promise(r=>setTimeout(r,1000));
  }
}
module.exports={injection};
if(require.main===module)(async()=>{
  if(mode==='watch')await watch();
  else if(mode==='choose')console.log(JSON.stringify({selectedPerson:library.select(process.argv[3]),saved:true}));
  else if(mode==='status'||mode==='remove')await inspectOrRemove(mode==='remove');
  else throw Error('Use watch, status, remove, or choose <person>');
})().catch(e=>{console.error(e.message);process.exitCode=1;});
