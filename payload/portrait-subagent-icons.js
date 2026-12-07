/* CSS-only avatar overlay. Native src, status indicators and event handlers stay intact. */
function installCodexPortraitSubagentIcons(config={}) {
 const key='__codexPortraitSubagentIcons',styleId='codex-portrait-subagent-icons';window[key]?.uninstall();
 document.getElementById(styleId)?.remove();
 const set=typeof codexPortraitSubagentSet==='function'?codexPortraitSubagentSet(config.personId):null;
 const pairs=Array.isArray(config.targets?.pairs)?config.targets.pairs:[];
 const valid=pairs.length===28&&pairs.every(p=>Array.isArray(p)&&p.length===2&&p.every(s=>/^[0-9a-f]{12}\.svg$/.test(s)))&&new Set(pairs.flat()).size===56;
 // aria-hidden is passed by the native agent avatar callers. The explicit
 // activity containers cover their non-aria-hidden stacked avatars as well.
 // Ordinary generated artwork (e.g. automation tiles) has neither marker.
 const scopes=['img[aria-hidden="true"]','[data-activity-icon-slot] img','[class~="group/activity-header"] img','[data-slot="thread-summary-panel-item-avatar-group"] img','[data-testid="multi-agent-action-rows"] img','[data-testid="turn-subagent-calls"] img','[data-testid="subagent-activity-row"] img'];
 const selectors=[];let css='';
 if(set&&valid){for(let index=0;index<pairs.length;index++){
  for(const [scheme,file]of pairs[index].entries()){
   const selector=scopes.map(scope=>'html:root '+scope+'[src$="/assets/'+file+'"]').join(',');
   selectors.push(selector);
   // Follow the native avatar's own dark/light asset choice, including an
   // explicit app theme that differs from the OS color-scheme preference.
   css+=selector+'{content:url("'+set.data(index,scheme===0?'dark':'light')+'") !important;}\n';
  }
 }}
 if(selectors.length){
  const disabled=':is(:disabled,[disabled],[data-disabled]:not([data-disabled="false"]),[aria-disabled="true"],[inert])';
  const icons=':is('+selectors.join(',')+'):not('+disabled+','+disabled+' *)';
  const controls=':is(button,[role="button"],[role="tab"],[role="menuitem"],[role="menuitemcheckbox"],[role="menuitemradio"],a[href])';
  const groups=':is([data-slot="thread-summary-panel-item-avatar-group"],[class~="group/activity-header"],[data-activity-icon-slot])';
  // Reuse the live UI-accent variable so intensity updates need no DOM writes.
  // The owned accent stylesheet gates this rule: turning UI accents off also
  // restores any native filter, while themed artwork can remain enabled.
  const gate='html:root:has(style#codex-portrait-ui-accents) ';
  css+=gate+icons+'{transition:filter 160ms ease;}\n';
  css+=[gate+icons+':hover',gate+controls+':is(:hover,:focus-visible) '+icons,gate+groups+':hover '+icons].join(',')+'{filter:var(--codex-portrait-hover-icon-filter,var(--codex-portrait-hover-filter,none)) !important;}\n';
  css+='@media(prefers-reduced-motion:reduce){'+gate+icons+'{transition:none;}}\n';
 }
 const style=document.createElement('style');style.id=styleId;style.textContent='@media(forced-colors:none){'+css+'}';
 let enabled=config.enabled!==false,installed=true;
 function sync(){if(installed&&enabled&&set&&valid){if(!style.isConnected)(document.head??document.documentElement).append(style);}else style.remove();}
 const api={version:'1.1.0',setEnabled(value){enabled=value===true;sync();return api.status();},status(){return{installed,enabled,active:style.isConnected,personId:config.personId??null,accentColor:set?.color??null,hoverGlow:true,glowActive:style.isConnected&&!!window.__codexPortraitUIAccents?.status()?.active,variantCount:set?.names.length??0,variants:set?.names??[],supportedAssets:valid?56:0,matchedIcons:style.isConnected?document.querySelectorAll(selectors.join(',')).length:0,styleCount:document.querySelectorAll('#'+styleId).length};},uninstall(){installed=false;style.remove();if(window[key]===api)delete window[key];return{installed:false};}};
 window[key]=api;sync();return api;
}
if(typeof module!=='undefined')module.exports={installCodexPortraitSubagentIcons};
