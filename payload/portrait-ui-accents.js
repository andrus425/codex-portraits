/* Temporary CSS only: no native theme settings or inline styles are modified. */
function installCodexPortraitUIAccents(config){
 'use strict';
 const key='__codexPortraitUIAccents',id='codex-portrait-ui-accents';
 window[key]?.uninstall();
 for(const stale of document.querySelectorAll('style#'+id))stale.remove();
 const accent=/^#[0-9a-f]{6}$/i.test(config.accentColor??'')?config.accentColor:'#FF6100';
 const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
 const hex=c=>'#'+c.map(v=>Math.round(v).toString(16).padStart(2,'0')).join('');
 const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
 const luminance=c=>c.map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;}).reduce((n,v,i)=>n+v*[.2126,.7152,.0722][i],0);
 const contrast=(a,b)=>{const x=luminance(a),y=luminance(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05);};
 const base=rgb(accent),white=[255,255,255],black=[0,0,0];
 const ink=contrast(base,white)>=contrast(base,black)?'#FFFFFF':'#000000';
 function readable(bg,toward){for(let i=0;i<=100;i++){const c=mix(base,toward,i/100);if(contrast(c,bg)>=4.6)return hex(c);}return hex(toward);}
 const textLight=readable(white,black),textDark=readable([32,32,32],white);
 const text=`light-dark(${textLight},${textDark})`;
 const hover=hex(mix(base,white,.12)),pressed=hex(mix(base,black,.15));
 const border=`light-dark(color-mix(in srgb,${accent} 28%,#d1d1d1),color-mix(in srgb,${accent} 35%,#3c3c3c))`;
 const lightBorder=`light-dark(color-mix(in srgb,${accent} 16%,#e6e6e6),color-mix(in srgb,${accent} 22%,#303030))`;
 const strongBorder=`light-dark(color-mix(in srgb,${accent} 44%,#a8a8a8),color-mix(in srgb,${accent} 50%,#656565))`;
 const normalizeGlow=value=>typeof value==='number'&&Number.isFinite(value)?Math.round(Math.max(0,Math.min(2,value))*100)/100:1;
 let glowIntensity=normalizeGlow(config.glowIntensity);
 function glowValues(value=glowIntensity){
  const strength=normalizeGlow(value),n=value=>Math.round(value*100)/100;
  if(strength===0)return{shadow:'none',filter:'none',iconFilter:'none'};
  const glow=`light-dark(color-mix(in srgb,${textLight} ${n(Math.min(95,48*strength))}%,transparent),color-mix(in srgb,${accent} ${n(Math.min(100,68*strength))}%,transparent))`;
  const soft=`light-dark(color-mix(in srgb,${textLight} ${n(Math.min(80,24*strength))}%,transparent),color-mix(in srgb,${accent} ${n(Math.min(85,38*strength))}%,transparent))`;
  return{shadow:`0 0 ${n(5*strength)}px ${glow},0 0 ${n(12*strength)}px ${soft}`,filter:`drop-shadow(0 0 ${n(3*strength)}px ${soft})`,iconFilter:`drop-shadow(0 0 ${n(1.5*strength)}px ${glow}) drop-shadow(0 0 ${n(3.5*strength)}px ${soft})`};
 }
 const titles='html:root [data-app-action-sidebar-thread-row]';
 const appButtons='html:root :is(button,input[type="button"],input[type="submit"],input[type="reset"],[role="button"],[role="tab"],[role="menuitem"],[role="menuitemcheckbox"],[role="menuitemradio"],a.button-link):not(:disabled,[disabled],[data-disabled]:not([data-disabled="false"]),[data-disabled]:not([data-disabled="false"]) *,[aria-disabled="true"],[aria-disabled="true"] *,[inert],[inert] *,[data-thread-title-trigger] *)';
 const buttonIcons=appButtons+' svg:not(svg svg)';
 const chatLinks='html:root main :is([data-markdown-text-style],[data-user-message-bubble],[class*="MarkdownRoot-"]) :is(a[href],[role="link"])';
 const vars={
  '--codex-portrait-hover-shadow':'none','--codex-portrait-hover-filter':'none','--codex-portrait-hover-icon-filter':'none',
  '--codex-theme-accent-color':accent,'--codex-base-accent':accent,
  '--codex-theme-accent-text':text,'--codex-theme-accent-icon':text,
  '--codex-theme-accent-background-hover':hover,'--codex-theme-accent-background-pressed':pressed,
  '--codex-theme-accent-background-subtle':`color-mix(in srgb,${accent} 14%,transparent)`,
  '--app-color-background-accent':accent,'--app-color-background-accent-hover':hover,'--app-color-background-accent-active':pressed,
  '--app-color-text-accent':text,'--app-color-icon-accent':text,'--app-color-text-on-accent':ink,
  '--color-token-text-link-foreground':text,'--link-primary-text-color':text,'--link-primary-text-color-hover':text,
  '--color-text-accent':text,'--color-text-accent-outline':text,'--color-text-accent-ghost-hover':text,
  '--color-text-accent-solid':ink,'--color-text-accent-action':ink,'--color-text-on-accent':ink,'--color-token-on-accent':ink,
  '--color-background-primary-solid':accent,'--color-background-primary-solid-hover':hover,'--color-background-primary-solid-active':pressed,'--color-text-primary-solid':ink,
  '--color-background-accent-solid':accent,'--color-background-accent-solid-hover':hover,'--color-background-accent-solid-active':pressed,
  '--color-background-accent-action':accent,'--color-background-accent-action-hover':hover,'--color-background-accent-action-active':pressed,
  '--color-background-accent-soft-alpha':`color-mix(in srgb,${accent} 12%,transparent)`,
  '--color-background-accent-soft-alpha-hover':`color-mix(in srgb,${accent} 19%,transparent)`,
  '--color-background-accent-soft-alt':`color-mix(in srgb,${accent} 10%,transparent)`,
  '--color-background-accent-ghost-hover':`color-mix(in srgb,${accent} 17%,transparent)`,
  '--color-background-accent-ghost-active':`color-mix(in srgb,${accent} 25%,transparent)`,
  '--color-button-accent-hover':hover,'--color-border-accent-outline':text,
  '--color-ring':text,'--color-ring-accent':text,'--color-token-focus-border':text,
  '--color-ring-primary':accent,'--color-ring-primary-solid':accent,'--color-ring-primary-outline':accent,'--color-ring-primary-ghost':accent,'--color-ring-primary-soft':accent,
  '--color-token-interactive-border-focus':text,'--app-color-border-focus':text,'--input-outline-border-color-focus':text,
  '--color-token-border-default':border,'--color-token-border-light':lightBorder,'--color-token-border-heavy':strongBorder,
  '--color-border':border,'--color-border-light':lightBorder,'--color-border-subtle':lightBorder,'--color-border-strong':strongBorder,
  '--app-color-border':border,'--app-color-border-light':lightBorder,'--app-color-border-heavy':strongBorder,
  '--app-shell-sidebar-popover-border':border,
 };
 const declarations=Object.entries(vars).map(([k,v])=>`${k}:${v}!important`).join(';');
 const style=document.createElement('style');style.id=id;
 style.textContent=`@media (forced-colors:none){
 html:root,html:root body,html:root [data-theme]{${declarations}}
 html:root [data-composer-layout]{--color-background-composer-primary:${accent}!important;--color-text-composer-primary:${ink}!important;--color-token-input-border:${border}!important}
 html:root [data-composer-layout] .bg-composer-primary{color:${ink}!important}
 html:root input:is([type=checkbox],[type=radio],[type=range]){accent-color:${accent}}
 ${titles} [data-thread-title],${chatLinks},${appButtons}{transition:color 160ms ease,text-shadow 160ms ease,filter 160ms ease,background-color 160ms ease,border-color 160ms ease}
 ${titles}:is(:hover,:has([data-thread-title-trigger] :focus-visible)) [data-thread-title]{color:${text}!important;text-shadow:var(--codex-portrait-hover-shadow);filter:var(--codex-portrait-hover-filter)}
 ${chatLinks}:is(:hover,:focus-visible){color:${text}!important;text-shadow:var(--codex-portrait-hover-shadow);text-decoration-color:currentColor}
 ${appButtons}:is(:hover,:focus-visible){text-shadow:var(--codex-portrait-hover-shadow);filter:var(--codex-portrait-hover-filter)}
 ${buttonIcons}{transition:filter 160ms ease}
 ${appButtons}:is(:hover,:focus-visible) svg:not(svg svg){filter:var(--codex-portrait-hover-icon-filter)}
 @media(prefers-reduced-motion:reduce){${titles} [data-thread-title],${chatLinks},${appButtons},${buttonIcons}{transition:none}}
 }`;
 let installed=true,enabled=false;
 function syncGlow(){const values=glowValues(),rule=style.sheet?.cssRules[0]?.cssRules[0];rule?.style.setProperty('--codex-portrait-hover-shadow',values.shadow,'important');rule?.style.setProperty('--codex-portrait-hover-filter',values.filter,'important');rule?.style.setProperty('--codex-portrait-hover-icon-filter',values.iconFilter,'important');}
 const api={version:'0.6.1',glowValues,setGlowIntensity(value){const next=normalizeGlow(value);if(next!==glowIntensity){glowIntensity=next;syncGlow();}return api.status();},setEnabled(value){enabled=!!value;if(enabled&&installed){if(!style.isConnected)(document.head??document.documentElement).append(style);syncGlow();}else style.remove();return api.status();},status(){return{installed,enabled,active:enabled&&style.isConnected&&!matchMedia('(forced-colors:active)').matches,accent,ink,textLight,textDark,glowIntensity,contrastOnAccent:contrast(base,rgb(ink)),hoverGlow:true,sidebarButtonGlow:true,appButtonGlow:true,iconButtonGlow:true,styleCount:document.querySelectorAll('style#'+id).length};},uninstall(){installed=false;enabled=false;style.remove();if(window[key]===api)delete window[key];return{installed:false};}};
 window[key]=api;api.setEnabled(config.enabled!==false);return api;
}
if(typeof module!=='undefined')module.exports={installCodexPortraitUIAccents};
