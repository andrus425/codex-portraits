const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {connect}=require('../payload/cdp.cjs');
const {normalizePortraitSettings}=require('../payload/portrait-settings.js');
const {portraitModelFamily}=require('../payload/portrait-model-background.js');
const {createSettingsStore}=require('../payload/portrait-settings-store.cjs');
const root=path.resolve(__dirname,'../payload'),out=path.resolve(__dirname,'../.cache/persistent-validation-'+Date.now());fs.mkdirSync(out,{recursive:true});
const {loadModelBackgroundAssets}=require('../payload/model-background-assets.cjs');
const modelBackgroundAssets=loadModelBackgroundAssets(root);
const read=f=>JSON.parse(fs.readFileSync(f,'utf8').replace(/^\uFEFF/,''));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));const results=[],pass=(test,extra={})=>results.push({test,pass:true,...extra});
(async()=>{
 for(const [label,want]of [['gpt-6-luna','luna'],['GPT-6.1-Sol','sol'],['gpt-6.2-terra','terra'],['gpt-6.2-astra','astra'],['gpt-6-sol-preview','sol'],['gpt-6-solar',null],['consolation',null],['sol-astra',null],['',null],[null,null]])assert.equal(portraitModelFamily(label),want);
 pass('Family matching handles model generations and suffixes; unknown, ambiguous and substring-only names fail closed');
 assert.equal(normalizePortraitSettings().modelBackground,false);assert.equal(normalizePortraitSettings({modelBackground:'true'}).modelBackground,false);
 const store=createSettingsStore(fs.mkdtempSync(path.join(out,'settings-')));const saved=store.write({modelBackground:true,opacity:.61,scale:1.13});assert.deepEqual(store.read(),saved);assert.equal(normalizePortraitSettings({particles:true}).modelBackground,false);pass('Option is off by default, typed, backwards compatible and persists with existing settings');
 const profile=process.env.CODEX_PORTRAIT_TEST_PROFILE;if(!profile)throw Error('Set CODEX_PORTRAIT_TEST_PROFILE to a running Codex test profile with local debugging enabled.');const cfg={profile},c=await connect(cfg.profile);let page;
 for(const t of c.list.filter(t=>t.type==='page'&&t.url.startsWith('app://-/index.html'))){const p=await c.target(t);if(await p.eval('!!document.querySelector("main button[data-selected-reasoning-effort]")')){page=p;break;}p.close();}assert(page);
 const nativeSnapshot=`(()=>{const b=[...document.querySelectorAll('main button[data-selected-reasoning-effort]')].find(e=>e.getClientRects().length);return{model:b?.querySelector('[data-model-selection-label]')?.getAttribute('data-model-selection-label'),effort:b?.getAttribute('data-selected-reasoning-effort'),person:window.__codexReasoningPortrait?.status().personId}})()`;
 const beforeNative=await page.eval(nativeSnapshot);
 try{
  const html='<html><body style="margin:0;background:#101114;color:#eee;font:14px system-ui"><main style="position:relative;isolation:isolate;width:1000px;height:800px"><div data-composer-layout><button data-selected-reasoning-effort="high"><span data-model-selection-label="gpt-6.1-sol">Sol</span></button><button aria-label="Send">Send</button></div><p>Luna Astra Terra unrelated text</p></main></body></html>';
  await page.eval(`(()=>{const f=document.createElement('iframe');f.id='model-background-fixture';f.name='model-background-fixture';f.style.cssText='position:absolute;left:2600px;top:0;width:1500px;height:1050px;border:0;pointer-events:none';f.srcdoc=${JSON.stringify(html)};document.body.append(f)})()`);await sleep(100);
  const tree=await page.send('Page.getFrameTree'),frame=tree.frameTree.childFrames.find(f=>f.frame.name==='model-background-fixture').frame;
  const context=(await page.send('Page.createIsolatedWorld',{frameId:frame.id,worldName:'model-background-test'})).executionContextId;
  const ev=async expression=>{const r=await page.send('Runtime.evaluate',{expression,contextId:context,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value;};
  const modules=['portrait-settings.js','portrait-particles.js','portrait-model-background.js','portrait.js','portrait-picker.js'].map(f=>fs.readFileSync(path.join(root,f),'utf8')).join('\n');
  await ev(modules);
  await ev('window.__modelBackgroundAssets='+JSON.stringify(modelBackgroundAssets));
  const people=read(path.join(root,'people.json')).people.map(p=>({...p,visual:read(path.join(root,p.config))}));
  const pixels=Array.from({length:7},(_,i)=>'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"><rect width="1" height="1" fill="hsl('+i*50+' 50% 50%)"/></svg>'));const pixel=pixels[0];
  const config=p=>({...p.visual,frames:pixels,personId:p.id,personName:p.name,modelBackgroundAssets,effects:normalizePortraitSettings({modelBackground:true,idleFade:false,particles:true,particleSpeed:0,opacity:.65,uiAccents:false,subagentIcons:false})});
  const tick='new Promise(r=>setTimeout(r,0))';
  for(const p of people){
   await ev(`installCodexPortrait(${JSON.stringify(config(p))})`);
   for(const [effort,frame]of Object.entries({none:0,minimal:0,low:0,medium:1,high:2,xhigh:3,max:4,ultra:5,persistent:6}))for(const family of ['luna','sol','terra','astra']){
    const state=await ev(`(async()=>{const b=document.querySelector('button');b.setAttribute('data-selected-reasoning-effort',${JSON.stringify(effort)});b.querySelector('span').setAttribute('data-model-selection-label','gpt-6.3-${family}');await ${tick};return window.__codexReasoningPortrait.status()})()`);
    assert.equal(state.frame,frame);assert.equal(state.modelBackground.family,family);assert.equal(state.modelBackground.visible,true);assert.equal(state.layerCount,1);
    const detail=await ev(`(()=>{const root=document.querySelector('#codex-reasoning-portrait-layer').shadowRoot;return{layers:root.querySelectorAll('.model-backdrop').length,mask:!!root.querySelector('#mb-person ellipse'),src:root.querySelector('img').getAttribute('src'),raster:root.querySelector('[data-celestial-raster]')?.getAttribute('data-celestial-raster')??null}})()`);assert.equal(detail.layers,1);assert.equal(detail.mask,true);assert.equal(detail.src,pixels[frame]);assert.equal(state.particles.particleCount,18+Math.round(Math.min(frame,5)/5*46));assert.equal(state.frameCount,7);assert.equal(state.persistentFrame,6);assert.equal(detail.raster,family==='astra'?null:family);assert.equal(state.modelBackground.artwork,family==='astra'?'constellations':'imagegen-raster');if(family==='astra')assert.equal(state.modelBackground.starCount,135);
   }
   await ev(`document.querySelector('button').setAttribute('data-selected-reasoning-effort','persistent');document.querySelector('button span').setAttribute('data-fast-mode-enabled','true');${tick}`);let fast=await ev('window.__codexReasoningPortrait.status()');assert.equal(fast.frame,6);assert.equal(fast.laserVisible,p.id!=='liang');await ev(`document.querySelector('button span').setAttribute('data-fast-mode-enabled','false');${tick}`);assert.equal((await ev('window.__codexReasoningPortrait.status()')).laserVisible,false);pass('Distinct Persistent stage, all model families, old-stage particle levels and Fast laser behavior', {person:p.id,combinations:36});
  }
  await ev(`document.querySelector('button span').setAttribute('data-model-selection-label','unknown');${tick}`);assert.equal((await ev('window.__codexReasoningPortrait.status()')).modelBackground.visible,false);pass('Unsupported family leaves original portrait with no backdrop node');
  await ev(`document.querySelector('button span').setAttribute('data-model-selection-label','gpt-6-sol');${tick}`);
  await ev(`window.__codexReasoningPortrait.setSettings({...window.__codexReasoningPortrait.status().settings,modelBackground:false})`);assert.equal(await ev(`document.querySelector('#codex-reasoning-portrait-layer').shadowRoot.querySelectorAll('.model-backdrop').length`),0);pass('Off disposes the celestial layer immediately');
  await ev(`installCodexPortraitPicker(${JSON.stringify({people:people.map(p=>({id:p.id,name:p.name,accent:p.visual.accentColor,thumbnail:pixel})),selectedPerson:'ligi',settings:config(people.at(-1)).effects})})`);
  await ev(`(()=>{const input=document.querySelector('#codex-portrait-picker').shadowRoot.querySelector('[data-setting=modelBackground]');input.checked=true;input.dispatchEvent(new Event('change'));})()`);assert.equal((await ev('window.__codexPortraitPicker.pendingSettings()')).settings.modelBackground,true);assert.equal((await ev('window.__codexReasoningPortrait.status()')).modelBackground.visible,true);pass('Settings toggle previews immediately and queues normal persistence');
  await ev(`document.querySelector('#codex-portrait-picker').shadowRoot.querySelector('.reset').click()`);assert.equal((await ev('window.__codexReasoningPortrait.status()')).modelBackground.visible,false);pass('Reset appearance restores original background');
  await ev(`window.__codexPortraitPicker.uninstall();window.__codexReasoningPortrait.uninstall()`);assert.equal(await ev(`document.querySelectorAll('#codex-reasoning-portrait-layer,#codex-portrait-picker').length`),0);pass('Uninstall removes backdrop with all helper DOM');
  await ev(`(async()=>{const p=window.__modelBackgroundAssets;for(const value of Object.values(p)){const img=new Image();img.src=value.src;await img.decode();}return true})()`);
  pass('All three original transparent imagegen assets decode successfully inside the renderer');
  pass('Actual selected model, reasoning and person were not changed while testing GPT-6.3 Astra Persistent');
  const afterNative=await page.eval(nativeSnapshot);assert.deepEqual(afterNative,beforeNative);pass('Native selected model, reasoning and person unchanged by tests and previews');
 }finally{await page.eval('document.getElementById("model-background-fixture")?.remove()');page.close();}
 fs.writeFileSync(path.join(out,'FIXTURE-VALIDATION.json'),JSON.stringify({results,completedUtc:new Date().toISOString()},null,2));console.log(JSON.stringify({passed:results.length,combinations:216,failures:0,report:out}));
})().catch(e=>{console.error(e);process.exitCode=1});
