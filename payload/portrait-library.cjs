const fs=require('node:fs');
const path=require('node:path');
const readJson=file=>JSON.parse(fs.readFileSync(file,'utf8').replace(/^\uFEFF/,''));
function createLibrary(bundle,state){
 const root=path.resolve(bundle),appearance=path.join(state,'appearance.json');
 const baseline=readJson(path.join(root,'portrait-config.json'));
 const file=path.join(root,'people.json');
 const enabled=fs.existsSync(file)&&baseline.theme==='kiisler-parempoolsed';
 const spec=enabled?readJson(file):{defaultPerson:'legacy',people:[{id:'legacy',name:'Portrait',config:'portrait-config.json'}]};
 const people=new Map();
 for(const p of spec.people){
  if(!/^[a-z][a-z0-9-]*$/.test(p.id)||typeof p.name!=='string'||people.has(p.id))throw Error('Invalid portrait person');
  const configFile=path.resolve(root,p.config);
  if(!configFile.startsWith(root+path.sep))throw Error('Portrait config must be inside the helper folder');
  people.set(p.id,{...p,configFile});
 }
 if(!people.has(spec.defaultPerson))throw Error('Default portrait person is missing');
 function selected(){try{const id=readJson(appearance).person;return people.has(id)?id:spec.defaultPerson;}catch{return spec.defaultPerson;}}
 function select(id){
  if(!people.has(id))throw Error('Unknown portrait person');
  fs.mkdirSync(state,{recursive:true});
  const tmp=appearance+'.'+process.pid+'.tmp';
  fs.writeFileSync(tmp,JSON.stringify({version:1,person:id,updatedUtc:new Date().toISOString()},null,2));
  fs.renameSync(tmp,appearance);return id;
 }
 function visual(id){const p=people.get(id);if(!p)throw Error('Unknown portrait person');return {...readJson(p.configFile),personId:id,personName:p.name};}
 return {enabled,people,selected,select,visual,appearance};
}
module.exports={createLibrary};
