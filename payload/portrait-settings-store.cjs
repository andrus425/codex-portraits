const fs=require('node:fs');
const path=require('node:path');
const {normalizePortraitSettings}=require('./portrait-settings.js');
function createSettingsStore(state){
 const file=path.join(state,'effects.json');
 function read(){try{return normalizePortraitSettings(JSON.parse(fs.readFileSync(file,'utf8').replace(/^\uFEFF/,'')));}catch{return normalizePortraitSettings();}}
 function write(value){
  const settings=normalizePortraitSettings(value);fs.mkdirSync(state,{recursive:true});
  const tmp=file+'.'+process.pid+'.tmp';fs.writeFileSync(tmp,JSON.stringify({...settings,version:1,updatedUtc:new Date().toISOString()},null,2));fs.renameSync(tmp,file);return settings;
 }
 return{read,write,file};
}
module.exports={createSettingsStore};
