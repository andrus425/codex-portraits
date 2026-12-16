/* Local portrait experiment. No network, storage, settings writes, or model calls. */
function installCodexPortrait(config) {
  'use strict';
  const key = '__codexReasoningPortrait';
  window[key]?.uninstall();
  const frames = config.frames;
  const accent = /^#[0-9a-f]{6}$/i.test(config.accentColor ?? '') ? config.accentColor : '#FF6100';
  const whiteAccent=accent.toUpperCase()==='#FFFFFF';
  const normalize=typeof normalizePortraitSettings==='function'?normalizePortraitSettings:v=>({modelBackground:false,idleFade:true,particles:false,uiAccents:true,subagentIcons:true,portraitPet:true,petMinimizedOnly:true,glowIntensity:1,particleDensity:1,particleSpeed:1,opacity:config.opacity??.46,scale:1,...v});
  let settings=normalize(config.effects??{opacity:config.opacity??.46});
  const uiAccents=typeof installCodexPortraitUIAccents==='function'?installCodexPortraitUIAccents({accentColor:accent,enabled:settings.uiAccents,glowIntensity:settings.glowIntensity}):null;
  const subagentIcons=typeof installCodexPortraitSubagentIcons==='function'?installCodexPortraitSubagentIcons({personId:config.personId,targets:config.subagentIconTargets,enabled:settings.subagentIcons}):null;
  const tokenUsage=typeof installCodexPortraitTokenUsage==='function'?installCodexPortraitTokenUsage({enabled:settings.tokenUsage,accentColor:accent}):null;
  const effortFrames = {
    none: 0, minimal: 0, low: 0, medium: 1, high: 2,
    xhigh: 3, max: 4, ultra: 5, persistent: frames.length>6?6:5,
  };
  let opacity = settings.opacity;
  let current = null, host = null, layer = null, image = null;
  let laser = null, visualFrame = null;
  let visual = null, geometryObserver = null;
  let particles=null,modelBackdrop=null;
  let installed = true, queued = false;
  const decoded = new Map();
  for (const [index, src] of frames.entries()) {
    const img = new Image(); img.src = src;
    decoded.set(index, img);
  }
  function detach() {
    particles?.dispose();particles=null;modelBackdrop?.dispose();modelBackdrop=null;
    geometryObserver?.disconnect(); geometryObserver = null; visual = null;
    layer?.remove(); layer = null; image = null; laser = null; host = null; visualFrame = null;
  }
  function layout(frame) {
    if (!host || !visual) return;
    const size=config.frameSizes?.[frame];
    const ratio=Array.isArray(size) && size.length===2 && size.every(n=>Number.isFinite(n)&&n>0) ? size[0]/size[1] : 2/3;
    const compact=innerWidth<=750;
    // Keep the mask box tight around the actual fitted artwork, rather than
    // fading unused letterbox space while leaving the PNG edges exposed.
    const width=Math.min(host.clientWidth*.64*settings.scale,host.clientHeight*Math.min(.99,(compact ? .82 : .92)*settings.scale)*ratio);
    visual.style.width=width+'px'; visual.style.height=width/ratio+'px';
    visual.style.right=compact?'0':'18%';
  }
  function applyEffects(selector,frame){
    if(!visual)return;
    // This exact English Stop label is verified in the installed composer source.
    // Scope it to the same composer so tool-output Stop buttons cannot activate it.
    const composer=selector.closest('[data-composer-layout]')??selector.closest('[data-composer-body]')??selector.parentElement;
    const running=!![...(composer?.querySelectorAll('button[aria-label="Stop"]')??[])].find(b=>!b.disabled&&b.getClientRects().length);
    visual.style.opacity=settings.idleFade&&!running?'.38':'1';
    visual.dataset.activity=running?'running':'idle';
    image.style.opacity=String(innerWidth<=750?Math.min(opacity,.34):opacity);
    if(settings.particles&&typeof createPortraitParticles==='function'){
      particles??=createPortraitParticles(visual,accent);
      particles.setLevel(Math.min(1,frame/Math.max(1,Math.min(5,frames.length-1))));particles.setDensity?.(settings.particleDensity);particles.setSpeed?.(settings.particleSpeed);particles.setEnabled(true);
    }else{particles?.dispose();particles=null;}
    return running;
  }
  function fastMode(selector) {
    const explicit = selector.querySelector('[data-fast-mode-enabled]');
    if (explicit) return {enabled:explicit.getAttribute('data-fast-mode-enabled') === 'true', source:'native-fast-attribute'};
    // Verified against the installed composer: this exact lightning SVG is
    // rendered only when its selected service-tier icon kind equals "fast".
    // Daybreak and other speed-mode icons are intentionally not guessed.
    const icons = [...selector.querySelectorAll('svg[class*="ModelPickerTriggerInlineModeIcon-"]')];
    return {enabled:icons.some(svg => !svg.hasAttribute('data-daybreak-indicator') &&
      [...svg.querySelectorAll('path')].some(p => p.getAttribute('d')?.startsWith('M11.9125 21.4125'))),
      source:'native-composer-speed-icon'};
  }
  function drawLasers(frame) {
    const points = config.eyes?.[frame];
    const size = config.frameSizes?.[frame];
    if (!Array.isArray(points) || points.length !== 2 || !Array.isArray(size) || size.length !== 2 ||
        !size.every(n => Number.isFinite(n) && n > 0) ||
        !points.every(p => Array.isArray(p) && p.length === 2 && p.every(n => Number.isFinite(n) && n >= 0 && n <= 1))) {
      laser.replaceChildren(); return false;
    }
    const [w,h] = size;
    laser.setAttribute('viewBox', `0 0 ${w} ${h}`);
    laser.innerHTML = `<defs><filter id="eye-glow" x="-200%" y="-200%" width="500%" height="500%"><feGaussianBlur stdDeviation="${w*.006}"/></filter><linearGradient id="beam-fade"><stop stop-color="${accent}" stop-opacity=".95"/><stop offset="1" stop-color="${accent}" stop-opacity="0"/></linearGradient></defs>`;
    const ns='http://www.w3.org/2000/svg';
    for (const [nx,ny] of points) {
      const x=nx*w,y=ny*h;
      for (const [width,color,blur] of [[w*.017,'url(#beam-fade)',true],[w*.005,'url(#beam-fade)',false],[w*.0015,whiteAccent?'#FFFFFF':'#fff2ec',false]]) {
        const beam=document.createElementNS(ns,'line');
        for(const [k,v] of Object.entries({x1:x,y1:y,x2:w*1.12,y2:y-h*.085,stroke:color,'stroke-width':width,'stroke-linecap':'round'})) beam.setAttribute(k,String(v));
        if(blur)beam.setAttribute('filter','url(#eye-glow)');
        laser.append(beam);
      }
      for(const [rx,ry,color,blur] of [[w*.03,h*.017,accent,true],[w*.013,h*.0055,accent,false],[w*.005,h*.0025,whiteAccent?'#FFFFFF':'#fff5ec',false]]){
        const eye=document.createElementNS(ns,'ellipse');
        for(const [k,v] of Object.entries({cx:x,cy:y,rx,ry,fill:color}))eye.setAttribute(k,String(v));
        if(blur)eye.setAttribute('filter','url(#eye-glow)');
        laser.append(eye);
      }
    }
    return true;
  }
  function mount(main) {
    if (main === host && layer?.isConnected) return;
    detach();
    host = main;
    for(const stale of main.querySelectorAll('#codex-reasoning-portrait-layer'))stale.remove();
    layer = document.createElement('div');
    layer.id = 'codex-reasoning-portrait-layer';
    layer.setAttribute('aria-hidden', 'true');
    layer.inert = true;
    layer.style.cssText = 'position:absolute;inset:0;z-index:0;pointer-events:none;overflow:hidden;border-radius:inherit;user-select:none;contain:layout style paint';
    const shadow = layer.attachShadow({mode: 'open'});
    const style = document.createElement('style');
    style.textContent = `
      :host { pointer-events:none !important; }
      .visual { position:absolute; bottom:0; pointer-events:none;transition:opacity 900ms ease;
        -webkit-mask-image:linear-gradient(to right,transparent 0%,black 18%,black 82%,transparent 100%),linear-gradient(to bottom,transparent 0%,black 12%,black 84%,transparent 100%);
        mask-image:linear-gradient(to right,transparent 0%,black 18%,black 82%,transparent 100%),linear-gradient(to bottom,transparent 0%,black 12%,black 84%,transparent 100%);
        -webkit-mask-composite:source-in;
        mask-composite:intersect;
      }
      img, svg { position:absolute; inset:0; width:100%; height:100%; pointer-events:none; }
      img { object-fit:contain; object-position:right bottom; }
      svg { overflow:hidden; opacity:.65; }
      @media (prefers-reduced-motion:reduce) { .visual { transition:none; } }
      @media (forced-colors:active) { .visual { display:none; } }
    `;
    image = document.createElement('img');
    image.alt = ''; image.draggable = false; image.decoding = 'async';
    image.style.opacity = String(opacity);
    image.style.filter = `drop-shadow(0 0 18px ${accent}35)`;
    visual=document.createElement('div'); visual.className='visual';
    laser=document.createElementNS('http://www.w3.org/2000/svg','svg');
    laser.setAttribute('preserveAspectRatio','xMaxYMax meet');
    laser.setAttribute('aria-hidden','true'); laser.style.display='none';
    visual.append(image,laser); shadow.append(style,visual);
    main.prepend(layer);
    geometryObserver=new ResizeObserver(()=>{if(installed&&current?.frame!=null)layout(current.frame);});
    geometryObserver.observe(main);
  }
  function refresh() {
    queued = false;
    if (!installed) return;
    const selector = [...document.querySelectorAll('button[data-selected-reasoning-effort]')]
      .find(e => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden' && e.closest('main'));
    const effort = selector?.getAttribute('data-selected-reasoning-effort');
    const frame = Object.hasOwn(effortFrames, effort) ? effortFrames[effort] : null;
    if (!selector || frame === null || !frames[frame]) {
      current = {effort: effort ?? null, frame: null, visible: false, reason: selector ? 'unsupported-effort' : 'no-native-selector'};
      detach();
      return;
    }
    const main = selector.closest('main');
    // The verified Codex main pane already establishes positioning and a stacking context.
    // Fail closed on a different layout instead of rewriting its styles.
    const css = getComputedStyle(main);
    if (css.position === 'static' || (css.isolation !== 'isolate' && css.zIndex === 'auto')) {
      current = {effort, frame, visible:false, reason:'unsupported-main-layout'};
      detach(); return;
    }
    mount(main);
    layout(frame);
    if (image.getAttribute('src') !== frames[frame]) image.src = frames[frame];
    if (visualFrame !== frame) { drawLasers(frame); visualFrame = frame; }
    const modelLabel=selector.querySelector('[data-model-selection-label]')?.getAttribute('data-model-selection-label')??null;
    const modelFamily=typeof portraitModelFamily==='function'?portraitModelFamily(modelLabel):null;
    if(settings.modelBackground&&modelFamily&&typeof createPortraitModelBackdrop==='function'){
      modelBackdrop??=createPortraitModelBackdrop(visual,config.modelBackgroundAssets);
      // Keep beams above the celestial artwork; the portrait face is masked out.
      if(laser.nextSibling)visual.append(laser);
      modelBackdrop.set(modelFamily,{size:config.frameSizes?.[frame],eyes:config.eyes?.[frame],layout:config.modelBackgroundLayout},innerWidth<=750?Math.min(opacity,.34):opacity);
    }else{modelBackdrop?.dispose();modelBackdrop=null;}
    const speed=fastMode(selector);
    const laserVisible=speed.enabled && !!laser.querySelector('ellipse');
    laser.style.display=laserVisible ? '' : 'none';
    layer.dataset.effort = effort;
    layer.dataset.frame = String(frame);
    current = {effort, frame, visible: true, fastMode:speed.enabled, fastModeSource:speed.source,
      laserVisible, theme:config.theme ?? 'original', personId:config.personId??null,
      personName:config.personName??null, accentColor:accent, modelLabel,modelFamily,modelBackground:modelBackdrop?.status()??{family:null,visible:false,nodeCount:0}, reason: 'native-composer',running:applyEffects(selector,frame)};
  }
  const observer = new MutationObserver(() => {
    if (!queued && installed) { queued = true; queueMicrotask(refresh); }
  });
  observer.observe(document.documentElement, {
    subtree: true, childList: true, attributes: true,
    attributeFilter: ['data-selected-reasoning-effort','data-model-selection-label','data-fast-mode-enabled','data-daybreak-indicator','d','aria-label','disabled'],
  });
  const api = {
    version: '0.5.0',
    status() { return {...current, installed, opacity,frameCount:frames.length,persistentFrame:effortFrames.persistent,modelBackground:modelBackdrop?.status()??{family:null,visible:false,nodeCount:0}, imageLoaded: !!(image?.complete && image.naturalWidth),
      settings:{...settings},tokenUsage:tokenUsage?.status()??null,uiAccents:uiAccents?.status()??null,subagentIcons:subagentIcons?.status()??null,activity:visual?.dataset.activity??null,visualOpacity:visual?.style.opacity??null,
      particles:particles?.status()??{enabled:false,running:false,frameCount:0,color:accent,canvasCount:0},
      layerCount: document.querySelectorAll('#codex-reasoning-portrait-layer').length}; },
    setSettings(value){settings=normalize(value);opacity=settings.opacity;uiAccents?.setGlowIntensity?.(settings.glowIntensity);uiAccents?.setEnabled(settings.uiAccents);subagentIcons?.setEnabled(settings.subagentIcons);tokenUsage?.setEnabled(settings.tokenUsage);refresh();return api.status();},
    setOpacity(value) {
      if (!Number.isFinite(value)) throw new TypeError('Opacity must be a finite number');
      return api.setSettings({...settings,opacity:value});
    },
    uninstall() {
      installed = false; observer.disconnect(); detach(); decoded.clear();uiAccents?.uninstall();subagentIcons?.uninstall();tokenUsage?.uninstall();
      if (window[key] === api) delete window[key];
      return {installed:false, layerCount:document.querySelectorAll('#codex-reasoning-portrait-layer').length};
    },
  };
  window[key] = api;
  refresh();
  return api.status();
}
if (typeof module !== 'undefined') module.exports = {installCodexPortrait};
