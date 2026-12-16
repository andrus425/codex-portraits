/* Local controls for this portrait helper only. Persistence is handled by its controller. */
function installCodexPortraitPicker(config){
 'use strict';
 const key='__codexPortraitPicker';window[key]?.uninstall();
 const people=config.people??[];
 const known=new Map(people.map(p=>[p.id,p]));
 if(!known.has(config.selectedPerson))throw Error('Unknown selected portrait');
 let installed=true,host=null,anchor=null,open=false,pending=null,sequence=0,queued=false;
 let toggle=null,panel=null,status=null,retryTimer=null,settingsToggle=null,settingsPanel=null,settingsOpen=false;
 const normalize=typeof normalizePortraitSettings==='function'?normalizePortraitSettings:v=>({modelBackground:false,idleFade:true,particles:false,uiAccents:true,subagentIcons:true,portraitPet:true,petMinimizedOnly:true,glowIntensity:1,particleDensity:1,particleSpeed:1,opacity:.46,scale:1,...v});
 let settings=normalize(config.settings),pendingSettings=null;
 const controls=new Map();
 const selected=config.selectedPerson;
 function setOpen(value){
  open=!!value;
  if(open)setSettingsOpen(false);
  if(panel)panel.hidden=!open;
  toggle?.setAttribute('aria-expanded',String(open));
  if(open)panel?.querySelector('[aria-pressed="true"]')?.focus();
 }
 function setSettingsOpen(value){
  settingsOpen=!!value;
  if(settingsOpen)setOpen(false);
  if(settingsPanel)settingsPanel.hidden=!settingsOpen;
  settingsToggle?.setAttribute('aria-expanded',String(settingsOpen));
  if(settingsOpen)settingsPanel?.querySelector('input')?.focus();
 }
 function updateControls(){const theme=window.__codexPortraitUIAccents,glow=theme?.glowValues?.(settings.glowIntensity);host?.setAttribute('data-ui-accents',String(settings.uiAccents&&!!theme?.status()?.appButtonGlow));host?.style.setProperty('--portrait-hover-shadow',glow?.shadow??'none');host?.style.setProperty('--portrait-hover-filter',glow?.filter??'none');host?.style.setProperty('--portrait-hover-icon-filter',glow?.iconFilter??'none');for(const [key,input] of controls){if(input.type==='checkbox')input.checked=settings[key];else{input.value=String(Math.round(settings[key]*100));input.nextElementSibling.textContent=input.value+'%';}}}
 function requestSettings(value){
  settings=normalize(value);pendingSettings={settings:{...settings},nonce:Date.now()+'-'+(++sequence)};
  window.__codexReasoningPortrait?.setSettings(settings);updateControls();
  const feedback=settingsPanel?.querySelector('.save-status');if(feedback)feedback.textContent='Saving…';
  return {...settings};
 }
 function applySettings(value,nonce){
  if(pendingSettings&&pendingSettings.nonce!==nonce)return false;
  settings=normalize(value);pendingSettings=null;updateControls();
  const feedback=settingsPanel?.querySelector('.save-status');if(feedback)feedback.textContent='Saved on this computer.';
  return true;
 }
 function requestPerson(id){
  if(!known.has(id))throw Error('Unknown portrait person');
  if(id===selected){setOpen(false);return;}
  pending={id,nonce:Date.now()+'-'+(++sequence)};
  if(status)status.textContent='Switching portrait…';
  if(toggle)toggle.textContent='Switching…';
  setOpen(false);
  clearTimeout(retryTimer);
  retryTimer=setTimeout(()=>{if(installed&&pending){pending=null;if(toggle)toggle.textContent='Portrait: '+known.get(selected).name;if(status)status.textContent='Could not switch. Please try again.';}},12000);
 }
 function mount(main){
  const restorePerson=open,restoreSettings=settingsOpen;
  open=false;settingsOpen=false;controls.clear();
  host?.remove();anchor=main;
  for(const stale of main.querySelectorAll('#codex-portrait-picker'))stale.remove();
  host=document.createElement('div');host.id='codex-portrait-picker';
  host.style.cssText='position:absolute;right:16px;bottom:16px;z-index:45;pointer-events:auto;font:13px system-ui,sans-serif';
  const shadow=host.attachShadow({mode:'open'}),style=document.createElement('style');
  const color=/^#[0-9a-f]{6}$/i.test(known.get(selected).accent??'')?known.get(selected).accent:'#FF6100';
  style.textContent=`:host{color-scheme:dark;--accent:${color};color:#ededed}*{box-sizing:border-box}[hidden]{display:none!important}button{font:inherit;color:inherit;cursor:pointer}button:focus-visible{outline:2px solid var(--accent);outline-offset:3px}.toggle{border:1px solid #ffffff35;background:#202020e8;border-radius:20px;padding:7px 12px;box-shadow:0 2px 12px #0005}.toggle:hover{border-color:var(--accent);background:#292929}.panel{position:absolute;right:0;bottom:42px;width:370px;max-width:calc(100vw - 32px);max-height:calc(100vh - 130px);overflow:auto;background:#202020fa;border:1px solid #ffffff28;border-radius:16px;padding:16px;box-shadow:0 14px 50px #0009}.header{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px}.title{font-size:15px;font-weight:600;margin:0}.close{border:0;background:transparent;font-size:20px;padding:0 4px;color:#bdbdbd}.grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.person{display:flex;flex-direction:column;align-items:stretch;gap:8px;min-width:0;border:1px solid #ffffff25;background:#151515;border-radius:10px;padding:6px 6px 10px}.person:hover{background:#303030;border-color:#ffffff70}.person[aria-pressed=true]{border:2px solid var(--accent);padding:5px 5px 9px;background:color-mix(in srgb,var(--accent) 12%,#151515)}.person img{width:100%;height:105px;object-fit:cover;object-position:center 15%;border-radius:5px;background:#282828}.name{font-size:12px;line-height:1.35;overflow-wrap:anywhere}.status{margin:12px 0 0;color:#bcbcbc;font-size:12px;line-height:1.4}@media(max-width:600px){.panel{width:310px}.person img{height:90px}}@media(forced-colors:active){button,.panel{background:Canvas;color:CanvasText;border:1px solid ButtonText}}`;
  if(people.length>3)style.textContent+='.grid{grid-template-columns:repeat(2,minmax(0,1fr))}';
  style.textContent+=`@media(forced-colors:none){:host([data-ui-accents=true]) button:not(:disabled,[aria-disabled=true]){transition:text-shadow 160ms ease,filter 160ms ease}:host([data-ui-accents=true]) button:not(:disabled,[aria-disabled=true]):is(:hover,:focus-visible){text-shadow:var(--portrait-hover-shadow,none);filter:var(--portrait-hover-filter,none)}@media(prefers-reduced-motion:reduce){:host button{transition:none!important}}}`;
  style.textContent+=`@media(forced-colors:none){:host([data-ui-accents=true]) button:not(:disabled,[aria-disabled=true]) svg:not(svg svg){transition:filter 160ms ease}:host([data-ui-accents=true]) button:not(:disabled,[aria-disabled=true]):is(:hover,:focus-visible) svg:not(svg svg){filter:var(--portrait-hover-icon-filter,none)}@media(prefers-reduced-motion:reduce){:host button svg{transition:none!important}}}`;
  style.textContent+=`.settings-toggle{margin-left:6px;border:1px solid #ffffff35;background:#202020e8;border-radius:50%;width:34px;height:34px;font-size:17px;vertical-align:middle}.settings-toggle:hover{border-color:var(--accent)}.settings-panel{width:320px}.setting{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:17px 0;font-size:13px}.setting input{accent-color:var(--accent)}.setting input[type=checkbox]{width:17px;height:17px;flex-shrink:0}.range{display:grid;grid-template-columns:1fr 46px;gap:8px;align-items:center;width:100%;margin-top:8px}.range input{width:100%;min-width:0}.range output{text-align:right;font-size:12px;color:#ccc}.slider-setting{display:block}.note,.save-status{font-size:12px;color:#bbb;line-height:1.45;margin:10px 0 0}.reset{margin-top:14px;padding:7px 10px;border:1px solid #ffffff35;border-radius:8px;background:#303030}`;
  toggle=document.createElement('button');toggle.type='button';toggle.className='toggle';
  toggle.textContent='Portrait: '+known.get(selected).name;
  toggle.setAttribute('aria-label','Choose portrait person. Current: '+known.get(selected).name);
  toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-haspopup','dialog');
  toggle.addEventListener('click',()=>setOpen(!open));
  panel=document.createElement('section');panel.className='panel';panel.hidden=true;panel.setAttribute('role','dialog');panel.setAttribute('aria-label','Choose portrait person');
  const header=document.createElement('div');header.className='header';
  const title=document.createElement('h2');title.className='title';title.textContent='Choose a person';
  const close=document.createElement('button');close.type='button';close.className='close';close.textContent='×';close.setAttribute('aria-label','Close portrait picker');close.addEventListener('click',()=>{setOpen(false);toggle.focus();});header.append(title,close);
  const grid=document.createElement('div');grid.className='grid';
  for(const [index,p] of people.entries()){
   const button=document.createElement('button');button.type='button';button.className='person';button.dataset.person=p.id;button.setAttribute('aria-pressed',String(p.id===selected));
   const image=document.createElement('img');image.alt='';image.src=p.thumbnail;image.draggable=false;
   const label=document.createElement('span');label.className='name';label.textContent=p.name;
   button.append(image,label);button.addEventListener('click',()=>requestPerson(p.id));
   button.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();const delta=e.key==='ArrowRight'?1:-1;grid.children[(index+delta+people.length)%people.length]?.focus();}});
   grid.append(button);
  }
  status=document.createElement('p');status.className='status';status.setAttribute('role','status');status.textContent='Your person is remembered. Reasoning still controls their look.';
  panel.append(header,grid,status);
  settingsToggle=document.createElement('button');settingsToggle.type='button';settingsToggle.className='settings-toggle';settingsToggle.textContent='⚙';settingsToggle.setAttribute('aria-label','Portrait settings');settingsToggle.setAttribute('aria-haspopup','dialog');settingsToggle.setAttribute('aria-expanded','false');settingsToggle.addEventListener('click',()=>setSettingsOpen(!settingsOpen));
  settingsPanel=document.createElement('section');settingsPanel.className='panel settings-panel';settingsPanel.hidden=true;settingsPanel.setAttribute('role','dialog');settingsPanel.setAttribute('aria-label','Portrait settings');
  const settingsHeader=document.createElement('div');settingsHeader.className='header';const settingsTitle=document.createElement('h2');settingsTitle.className='title';settingsTitle.textContent='Portrait settings';
  const settingsClose=document.createElement('button');settingsClose.type='button';settingsClose.className='close';settingsClose.textContent='×';settingsClose.setAttribute('aria-label','Close portrait settings');settingsClose.addEventListener('click',()=>{setSettingsOpen(false);settingsToggle.focus();});settingsHeader.append(settingsTitle,settingsClose);settingsPanel.append(settingsHeader);
  for(const [key,text]of [['tokenUsage','Show token usage & context'],['modelBackground','Model-themed background'],['idleFade','Fade when idle'],['particles','Accent particles'],['uiAccents','Match app UI accents'],['subagentIcons','Themed subagent icons'],['portraitPet','Portrait-linked pet'],['petMinimizedOnly','Only show pet when minimized']]){
   const label=document.createElement('label');label.className='setting';label.append(document.createTextNode(text));const input=document.createElement('input');input.type='checkbox';input.dataset.setting=key;input.addEventListener('change',()=>requestSettings({...settings,[key]:input.checked}));label.append(input);settingsPanel.append(label);controls.set(key,input);
  }
  for(const [key,text,min,max]of [['particleDensity','Particle density',0,200],['particleSpeed','Particle speed',0,300],['glowIntensity','Hover glow intensity',0,200],['opacity','Portrait opacity',10,65],['scale','Portrait size',75,120]]){
   const label=document.createElement('label');label.className='setting slider-setting';label.append(document.createTextNode(text));const row=document.createElement('span');row.className='range';const input=document.createElement('input');input.type='range';input.min=String(min);input.max=String(max);input.step='1';input.dataset.setting=key;input.setAttribute('aria-label',text);input.addEventListener('input',()=>requestSettings({...settings,[key]:Number(input.value)/100}));const output=document.createElement('output');row.append(input,output);label.append(row);settingsPanel.append(label);controls.set(key,input);
  }
  const modelNote=document.createElement('p');modelNote.className='note';modelNote.textContent='Model backgrounds: Luna · Moon, Sol · Sun, Terra · Earth, Astra · stars. Your person, accent and reasoning look stay the same. Off restores the original artwork.';settingsPanel.append(modelNote);
  const petNote=document.createElement('p');petNote.className='note';petNote.textContent='Portrait pets follow your person. Off restores your usual pet. Minimized-only waits until all main Codex windows are minimized.';settingsPanel.append(petNote);
  const note=document.createElement('p');note.className='note';note.textContent='Shared by all people. 100% keeps the original effects. Particle density 0% hides particles; speed 0% pauses them. Enable Accent particles to see them. Reduced motion pauses particles.';
  const reset=document.createElement('button');reset.type='button';reset.className='reset';reset.textContent='Reset appearance';reset.addEventListener('click',()=>requestSettings(normalize()));
  const feedback=document.createElement('p');feedback.className='save-status';feedback.setAttribute('role','status');feedback.textContent='Changes save automatically.';settingsPanel.append(note,reset,feedback);updateControls();
  shadow.append(style,toggle,settingsToggle,panel,settingsPanel);
  shadow.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();const wasSettings=settingsOpen;setOpen(false);setSettingsOpen(false);(wasSettings?settingsToggle:toggle).focus();}});
  main.append(host);
  if(restoreSettings)setSettingsOpen(true);else if(restorePerson)setOpen(true);
 }
 function sync(){queued=false;if(!installed)return;const b=[...document.querySelectorAll('button[data-selected-reasoning-effort]')].find(e=>e.getClientRects().length&&e.closest('main'));const main=b?.closest('main');if(!main){host?.remove();host=null;anchor=null;return;}if(main!==anchor||!host?.isConnected)mount(main);}
 const observer=new MutationObserver(()=>{if(!queued&&installed){queued=true;queueMicrotask(sync);}});
 observer.observe(document.documentElement,{subtree:true,childList:true});
 const outside=e=>{if((open||settingsOpen)&&host&&!e.composedPath().includes(host)){setOpen(false);setSettingsOpen(false);}};
 document.addEventListener('pointerdown',outside,true);
 const api={version:'0.4.0',pendingSelection:()=>pending,pendingSettings:()=>pendingSettings,requestSettings,applySettings,requestPerson,setOpen,setSettingsOpen,status:()=>({installed,selectedPerson:selected,pendingPerson:pending?.id??null,open,settingsOpen,settings:{...settings},settingsPending:!!pendingSettings,optionCount:people.length}),uninstall(){installed=false;observer.disconnect();clearTimeout(retryTimer);document.removeEventListener('pointerdown',outside,true);host?.remove();host=null;controls.clear();if(window[key]===api)delete window[key];return{installed:false};}};
 window[key]=api;sync();return api.status();
}
if(typeof module!=='undefined')module.exports={installCodexPortraitPicker};
