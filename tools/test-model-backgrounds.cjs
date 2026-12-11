const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {connect}=require('../payload/cdp.cjs');
const {normalizePortraitSettings}=require('../payload/portrait-settings.js');
const {portraitModelFamily}=require('../payload/portrait-model-background.js');
const {createSettingsStore}=require('../payload/portrait-settings-store.cjs');
const root=path.resolve(__dirname,'../payload'),out=path.resolve(__dirname,'../.cache/model-background-validation-'+Date.now());fs.mkdirSync(out,{recursive:true});
const {loadModelBackgroundAssets}=require('../payload/model-background-assets.cjs');
const modelBackgroundAssets=loadModelBackgroundAssets(root);
const read=f=>JSON.parse(fs.readFileSync(f,'utf8').replace(/^\uFEFF/,''));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));const results=[],pass=(test,extra={})=>results.push({test,pass:true,...extra});
(async()=>{
 for(const [label,want]of [['gpt-6-luna','luna'],['GPT-6.1-Sol','sol'],['gpt-6.2-terra','terra'],['gpt-6.2-astra','astra'],['gpt-6-sol-preview','sol'],['gpt-6-solar',null],['consolation',null],['sol-astra',null],['',null],[null,null]])assert.equal(portraitModelFamily(label),want);
 pass('Family matching handles model generations and suffixes; unknown, ambiguous and substring-only names fail closed');
 assert.equal(normalizePortraitSettings().modelBackground,false);assert.equal(normalizePortraitSettings({modelBackground:'true'}).modelBackground,false);
 const store=createSettingsStore(fs.mkdtempSync(path.join(out,'settings-')));const saved=store.write({modelBackground:true,opacity:.61,scale:1.13});assert.deepEqual(store.read(),saved);assert.equal(normalizePortraitSettings({particles:true}).modelBackground,false);pass('Option is off by default, typed, backwards compatible and persists with existing settings');
 const profile=process.env.CODEX_PORTRAIT_TEST_PROFILE;if(!profile)throw Error('Set CODEX_PORTRAIT_TEST_PROFILE to the existing test-profile path of a running Codex with local debugging enabled.');const cfg={profile},c=await connect(cfg.profile);let page;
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
  const pixel='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/>');
  const config=p=>({...p.visual,frames:Array(6).fill(pixel),personId:p.id,personName:p.name,modelBackgroundAssets,effects:normalizePortraitSettings({modelBackground:true,idleFade:false,opacity:.65,uiAccents:false,subagentIcons:false})});
  const tick='new Promise(r=>setTimeout(r,0))';
  for(const p of people){
   await ev(`installCodexPortrait(${JSON.stringify(config(p))})`);
   for(const [effort,frame]of Object.entries({low:0,medium:1,high:2,xhigh:3,max:4,ultra:5,persistent:5}))for(const family of ['luna','sol','terra','astra']){
    const state=await ev(`(async()=>{const b=document.querySelector('button');b.setAttribute('data-selected-reasoning-effort',${JSON.stringify(effort)});b.querySelector('span').setAttribute('data-model-selection-label','gpt-6.2-${family}');await ${tick};return window.__codexReasoningPortrait.status()})()`);
    assert.equal(state.frame,frame);assert.equal(state.modelBackground.family,family);assert.equal(state.modelBackground.visible,true);assert.equal(state.layerCount,1);
    const detail=await ev(`(()=>{const root=document.querySelector('#codex-reasoning-portrait-layer').shadowRoot;return{layers:root.querySelectorAll('.model-backdrop').length,mask:!!root.querySelector('#mb-person ellipse'),src:root.querySelector('img').getAttribute('src'),raster:root.querySelector('[data-celestial-raster]')?.getAttribute('data-celestial-raster')??null}})()`);assert.equal(detail.layers,1);assert.equal(detail.mask,true);assert.equal(detail.src,pixel);assert.equal(detail.raster,family==='astra'?null:family);assert.equal(state.modelBackground.artwork,family==='astra'?'constellations':'imagegen-raster');if(family==='astra')assert.equal(state.modelBackground.starCount,135);
   }
   pass('All four families track native marker across seven reasoning modes; one layer, face exclusion and unchanged portrait', {person:p.id,combinations:28});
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
  // Render the actual source artwork in isolated comparison cards. No native model switch.
  const previewModules=['portrait-model-background.js'].map(f=>fs.readFileSync(path.join(root,f),'utf8')).join('\n');
  const imageData=name=>'data:image/'+(name.endsWith('.png')?'png':'webp')+';base64,'+fs.readFileSync(path.join(root,'assets',name)).toString('base64');
  const previewPeople=['kiisler','varro','liang'];const previewFrame=process.argv[2]==='ultra'?5:2;
  let cards=[];
  for(const id of previewPeople){const p=people.find(p=>p.id===id);const frame=previewFrame;for(const family of [null,'luna','sol','terra','astra'])cards.push({name:p.name,frame,family,src:imageData(p.visual.frames[frame]),size:p.visual.frameSizes[frame],eyes:p.visual.eyes?.[frame],layout:p.visual.modelBackgroundLayout,accent:p.visual.accentColor});}
  await ev('window.__previewFrame='+previewFrame+';window.__modelPreviewBackdrops=[]');
  // Install styles in document light DOM only; no native app styles touched.
  await ev(`(()=>{document.body.innerHTML='<header><b>MODEL BACKGROUNDS</b><span>Local aesthetic preview · '+(window.__previewFrame===5?'Ultra':'High')+' reasoning · original portraits</span></header><div id="cards"></div>';const s=document.createElement('style');s.textContent='*{box-sizing:border-box}body{margin:0;background:#111215;color:#ececef;font:13px system-ui}header{height:60px;padding:15px 20px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #ffffff18}header b{font-size:13px;letter-spacing:2px}header span{color:#93969e}#cards{display:grid;grid-template-columns:repeat(5,1fr);gap:10px;padding:16px}.card{position:relative;height:310px;overflow:hidden;border:1px solid #ffffff15;border-radius:12px;background:radial-gradient(ellipse at 70% 20%,#20232c,#111215 76%)}.art{position:absolute;inset:30px 0 0;overflow:hidden;mask-image:linear-gradient(to right,transparent,black 18%,black 82%,transparent),linear-gradient(to bottom,transparent,black 12%,black 84%,transparent);mask-composite:intersect}.art img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;opacity:.65}.label{position:relative;z-index:2;padding:12px 14px;display:flex;justify-content:space-between;align-items:center}.label b{font-size:13px;font-weight:600}.label small{color:#a5a9b2;font-size:10px}.model-backdrop svg{width:100%;height:100%}';document.head.append(s);})()`);
  // Keep the source image aspect ratio: backdrop and portrait share a tight art box.
  await ev(`(()=>{const cards=${JSON.stringify(cards)};for(const c of cards){const card=document.createElement('article');card.className='card';const label=document.createElement('div');label.className='label';const b=document.createElement('b');b.textContent=c.family?({luna:'Luna · Moon',sol:'Sol · Sun',terra:'Terra · Earth',astra:'Astra · Stars'}[c.family]):'Original';const small=document.createElement('small');small.textContent=c.name.split(' ').slice(-1)[0];label.append(b,small);const art=document.createElement('div');art.className='art';const img=document.createElement('img');img.src=c.src;img.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:contain;opacity:.65';const artRoot=art.attachShadow({mode:'open'});artRoot.append(img);card.append(art,label);document.querySelector('#cards').append(card);const h=280,w=h*c.size[0]/c.size[1];art.style.cssText+=';inset:auto;bottom:0;left:50%;transform:translateX(-50%);height:'+h+'px;width:'+w+'px';if(c.family){const backdrop=createPortraitModelBackdrop(artRoot,window.__modelBackgroundAssets);backdrop.set(c.family,c,.65);window.__modelPreviewBackdrops.push(backdrop);}}})()`);
  await ev(`(async()=>{for(let i=0;i<100;i++){if(window.__modelPreviewBackdrops.every(b=>b.status().artwork==='constellations'||b.status().rasterLoaded))return true;await new Promise(r=>setTimeout(r,40));}throw Error('Raster preview did not load')})()`);await sleep(80);
  let shot=await page.send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:2600,y:0,width:1500,height:1040,scale:1}});fs.writeFileSync(path.join(out,previewFrame===5?'comparison-ultra.png':'comparison.png'),Buffer.from(shot.data,'base64'));
  pass('Rendered real Kiisler, Varro and opaque Liang comparison artwork in an isolated frame');
  const afterNative=await page.eval(nativeSnapshot);assert.deepEqual(afterNative,beforeNative);pass('Native selected model, reasoning and person unchanged by tests and previews');
 }finally{await page.eval('document.getElementById("model-background-fixture")?.remove()');page.close();}
 fs.writeFileSync(path.join(out,'FIXTURE-VALIDATION.json'),JSON.stringify({results,completedUtc:new Date().toISOString()},null,2));console.log(JSON.stringify({passed:results.length,combinations:168,failures:0,report:out}));
})().catch(e=>{console.error(e);process.exitCode=1});
