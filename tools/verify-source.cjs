const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'),read=f=>JSON.parse(fs.readFileSync(path.join(root,f),'utf8').replace(/^\uFEFF/,''));
const files=read('PACKAGE-FILES.json');
for(const name of files){assert(!path.isAbsolute(name)&&!name.split(/[\\/]/).includes('..'),'Invalid package path');if(name!=='payload/runtime/node.exe')assert(fs.statSync(path.join(root,name)).isFile(),'Missing '+name)}
const {createLibrary}=require(path.join(root,'payload/portrait-library.cjs'));
const {codexPortraitSubagentSet}=require(path.join(root,'payload/subagent-icon-sets.js'));
const {loadModelBackgroundAssets}=require(path.join(root,'payload/model-background-assets.cjs'));
const {normalizePortraitSettings}=require(path.join(root,'payload/portrait-settings.js'));
const assets=loadModelBackgroundAssets(path.join(root,'payload'));assert.deepEqual(Object.keys(assets).sort(),['luna','sol','terra']);assert(Object.values(assets).every(a=>a.src.startsWith('data:image/png;base64,')&&a.diameter>0&&a.diameter<=1));assert.equal(normalizePortraitSettings().modelBackground,false);assert.equal(read('DEFAULTS.json').effects.modelBackground,false);assert.equal(normalizePortraitSettings().tokenUsage,false);assert.equal(read('DEFAULTS.json').effects.tokenUsage,false);const prices=read('payload/portrait-token-pricing.json');assert.equal(prices.currency,'USD');assert.equal(prices.tier,'standard');assert.equal(prices.models['gpt-6.1-sol'].short[0],2);assert.equal(prices.models['gpt-6.3-astra'].long[1],60);
const library=createLibrary(path.join(root,'payload'),path.join(root,'.cache/nonexistent-verification-state'));
assert.equal(library.people.size,6);
for(const person of library.people.values()){
 const visual=library.visual(person.id);assert.equal(visual.frames.length,7);
 for(const name of visual.frames)assert(fs.existsSync(path.join(root,'payload/assets',name)));
 const set=codexPortraitSubagentSet(person.id);assert.equal(set.names.length,28);assert.equal(new Set(set.names).size,28);
 for(const scheme of ['dark','light']){const icons=Array.from({length:28},(_,i)=>set.svg(i,scheme));assert.equal(new Set(icons).size,28);assert(icons.every(s=>s.startsWith('<svg ')&&!/<script|foreignObject|href=/i.test(s)));}
}
function walk(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(dir,e.name)):[path.join(dir,e.name)])}
for(const file of walk(path.join(root,'payload')).filter(f=>/\.(js|cjs)$/.test(f))){
 execFileSync(process.execPath,['--check',file],{windowsHide:true,stdio:'pipe'});
 for(const match of fs.readFileSync(file,'utf8').matchAll(/require\(['"](\.[^'"]+)['"]\)/g))assert(fs.existsSync(path.resolve(path.dirname(file),match[1])),'Missing dependency '+match[1]);
}
for(const file of ['payload/connection.json','payload/installation.json','payload/state','state','profile'])assert(!fs.existsSync(path.join(root,file)),'Machine-specific data must not be published: '+file);
console.log('Source verified: complete release allowlist, 6 people, 42 portraits, 168 emblems, 3 celestial PNGs and default-off setting, JavaScript syntax/dependencies, and no per-device state.');
