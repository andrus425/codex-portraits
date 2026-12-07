/* Local helper bridge: only native pet visibility messages, never chat input. */
function installCodexPortraitPetBridge(){
 const key='__codexPortraitPetBridge';if(window[key])return window[key];
 let installed=true,open=null;const pending=new Set();
 const listener=e=>{if(e.source!==window||e.data?.type!=='avatar-overlay-open-state-changed'||typeof e.data.isOpen!=='boolean')return;open=e.data.isOpen;for(const resolve of pending)resolve(open);pending.clear();};
 window.addEventListener('message',listener);
 const api={async readOpen(){if(!installed)throw Error('Pet bridge removed');return new Promise((resolve,reject)=>{let timer;const finish=value=>{clearTimeout(timer);pending.delete(finish);resolve(value);};pending.add(finish);timer=setTimeout(()=>{pending.delete(finish);reject(Error('Native pet visibility request timed out'));},4000);window.electronBridge.sendMessageFromView({type:'avatar-overlay-open-state-request'}).catch(error=>{clearTimeout(timer);pending.delete(finish);reject(error);});});},async setOpen(value){if(!installed)throw Error('Pet bridge removed');await window.electronBridge.sendMessageFromView(value?{type:'avatar-overlay-open',open:true}:{type:'avatar-overlay-hide'});for(let i=0;i<15;i++){const actual=await api.readOpen();if(actual===value)return actual;await new Promise(r=>setTimeout(r,100));}throw Error('Native pet visibility did not reach requested state');},status:()=>({installed,open}),uninstall(){installed=false;window.removeEventListener('message',listener);pending.clear();if(window[key]===api)delete window[key];}};
 window[key]=api;return api;
}
