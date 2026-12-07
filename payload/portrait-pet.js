/* Local character appearance inside the native floating pet; no account writes. */
function installCodexPortraitPet(config){
 const key='__codexPortraitPet';window[key]?.uninstall();
 const states=['idle','running-right','running-left','waving','jumping','failed','waiting','running','review'];
 let installed=true,ready=false,root=null,host=null,sprite=null,state='idle',step=0,timer=null,framesPainted=0,queued=false;
 const motion=matchMedia('(prefers-reduced-motion:reduce)'),forced=matchMedia('(forced-colors:active)');
 const style=document.createElement('style');style.id='codex-portrait-pet-style';style.textContent='@media(forced-colors:none){[data-codex-pet-id]:has(>#codex-portrait-pet){background-image:none!important;}}';
 function stop(){if(timer!==null)clearTimeout(timer);timer=null;}
 function sequence(){return state==='idle'?[0,1,2,3]:['running-right','running-left','jumping'].includes(state)?[0,1,2,3]:[0,1,2,3,2,1];}
 function draw(){stop();if(!installed||!sprite)return;const row=Math.max(0,states.indexOf(state)),order=sequence(),frame=motion.matches?0:order[step%order.length];sprite.style.backgroundPosition=(frame/3*100)+'% '+(row/8*100)+'%';framesPainted++;if(document.hidden||motion.matches||forced.matches)return;const duration=state==='idle'?[1500,450,180,1200][step%4]:state==='jumping'?[200,150,160,500][step%4]:state.startsWith('running-')?140:220;timer=setTimeout(()=>{step++;draw();},duration);}
 function detach(){stop();host?.remove();host=null;sprite=null;root=null;}
 function refresh(){queued=false;if(!installed||!ready)return;const candidate=document.querySelector('[data-codex-pet-id]');if(!candidate){detach();return;}if(candidate!==root||!host?.isConnected){detach();root=candidate;
  if(getComputedStyle(root).position==='static'){root=null;return;}
  for(const stale of root.querySelectorAll('#codex-portrait-pet'))stale.remove();
  host=document.createElement('div');host.id='codex-portrait-pet';host.setAttribute('aria-hidden','true');host.inert=true;host.style.cssText='position:absolute;inset:0;pointer-events:none;user-select:none';const shadow=host.attachShadow({mode:'open'}),css=document.createElement('style');css.textContent=':host{pointer-events:none!important}.sprite{position:absolute;inset:0;background-size:400% 900%;background-repeat:no-repeat;pointer-events:none}@media(forced-colors:active){:host{display:none!important}}';sprite=document.createElement('div');sprite.className='sprite';sprite.style.backgroundImage='url("'+config.spritesheet+'")';shadow.append(css,sprite);root.append(host);step=0;
 }
 const next=states.includes(root.getAttribute('data-codex-pet-state'))?root.getAttribute('data-codex-pet-state'):'idle';if(next!==state){state=next;step=0;draw();}else if(timer===null)draw();}
 const observer=new MutationObserver(()=>{if(!queued&&installed){queued=true;queueMicrotask(refresh);}});observer.observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['data-codex-pet-state','data-codex-pet-id']});
 const activity=()=>{stop();draw();};document.addEventListener('visibilitychange',activity);motion.addEventListener('change',activity);forced.addEventListener('change',activity);
 const image=new Image();image.onload=()=>{if(!installed)return;if(image.naturalWidth!==768||image.naturalHeight!==1872)return;ready=true;(document.head??document.documentElement).append(style);refresh();};image.src=config.spritesheet;
 const api={version:'1.0.0',status:()=>({installed,ready,personId:config.personId,name:config.name,accentColor:config.accentColor,state,frame:sequence()[step%sequence().length],framesPainted,animating:timer!==null,documentHidden:document.hidden,reducedMotion:motion.matches,forcedColors:forced.matches,mounted:!!host?.isConnected,hostCount:document.querySelectorAll('#codex-portrait-pet').length}),uninstall(){installed=false;observer.disconnect();stop();document.removeEventListener('visibilitychange',activity);motion.removeEventListener('change',activity);forced.removeEventListener('change',activity);detach();style.remove();image.onload=null;image.src='';if(window[key]===api)delete window[key];return{installed:false};}};window[key]=api;return api;
}
if(typeof module!=='undefined')module.exports={installCodexPortraitPet};
