/* Local metadata-only accounting. Never persists or returns transcript text. */
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const pricing=require('./portrait-token-pricing.json');
const keys=['input_tokens','cached_input_tokens','cache_write_input_tokens','output_tokens','reasoning_output_tokens','total_tokens'];
const validId=s=>typeof s==='string'&&/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(s);
function safeCounts(x){return x&&keys.every(k=>x[k]==null||Number.isSafeInteger(x[k])&&x[k]>=0)&&Number.isSafeInteger(x.total_tokens)?Object.fromEntries(keys.map(k=>[k,x[k]??0])):null;}
function newAccounting(){return {model:null,previous:null,latest:null,pricedTokens:0,unpricedTokens:0,usd:0,groups:new Map(),inconsistent:false};}
function priceUsage(model,usage){
 const name=typeof model==='string'?model.replace(/-\d{4}-\d{2}-\d{2}$/,''):'';
 const rates=pricing.models[name],r=rates?.[usage.input_tokens>272000?'long':'short'];
 if(!r||usage.cached_input_tokens+usage.cache_write_input_tokens>usage.input_tokens||usage.input_tokens+usage.output_tokens!==usage.total_tokens)return null;
 const [input,output,cached,write]=r;
 if([input,output,usage.cached_input_tokens?cached:0,usage.cache_write_input_tokens?write:0].some(n=>typeof n!=='number'))return null;
 return ((usage.input_tokens-usage.cached_input_tokens-usage.cache_write_input_tokens)*input+usage.cached_input_tokens*(cached??0)+usage.cache_write_input_tokens*(write??0)+usage.output_tokens*output)/1e6;
}
function acceptRecord(state,record){
 if(record?.type==='turn_context'){state.model=typeof record.payload?.model==='string'?record.payload.model:null;return;}
 if(record?.type!=='event_msg'||record.payload?.type!=='token_count')return;
 const info=record.payload.info,total=safeCounts(info?.total_token_usage);if(!total)return;
 const prev=state.previous??Object.fromEntries(keys.map(k=>[k,0]));state.latest=total;
 if(keys.some(k=>total[k]<prev[k])){state.inconsistent=true;state.previous=total;return;}
 const delta=Object.fromEntries(keys.map(k=>[k,total[k]-prev[k]]));state.previous=total;
 if(!delta.total_tokens)return;
 // A jump can include multiple requests. Price only when it matches the last
 // request, or conservatively leave the jump unpriced (long-context ambiguity).
 const last=safeCounts(info.last_token_usage),exactRequest=last&&keys.every(k=>last[k]===delta[k]);
 const amount=exactRequest?priceUsage(state.model,delta):null;
 if(amount==null){state.unpricedTokens+=delta.total_tokens;return;}
 state.pricedTokens+=delta.total_tokens;state.usd+=amount;
 const group=state.groups.get(state.model)??{model:state.model,usd:0,tokens:0};group.usd+=amount;group.tokens+=delta.total_tokens;state.groups.set(state.model,group);
}
function summary(state){const total=state.latest?.total_tokens??0;return {usd:state.pricedTokens?state.usd:state.latest&&total===0?0:null,pricedTokens:state.pricedTokens,unpricedTokens:Math.max(state.unpricedTokens,total-state.pricedTokens),totalTokens:total,complete:!!state.latest&&!state.inconsistent&&state.pricedTokens===total,groups:[...state.groups.values()],checkedDate:pricing.checkedDate,reason:state.inconsistent?'The history contains a counter reset; only verified requests are priced.':null};}
function createTokenCostReader(options={}){
 const home=path.resolve(options.codexHome??process.env.CODEX_HOME??path.join(os.homedir(),'.codex'));
 const roots=[path.join(home,'sessions'),path.join(home,'archived_sessions')];
 const cache=new Map(),index=new Map();let indexedAt=0,indexing=null;
 async function scan(){if(indexing)return indexing;indexing=(async()=>{index.clear();let visited=0;for(const base of roots){const stack=[base];while(stack.length&&visited++<50000){const dir=stack.pop();let entries;try{entries=await fs.promises.readdir(dir,{withFileTypes:true})}catch{continue}for(const entry of entries){if(entry.isSymbolicLink())continue;const file=path.join(dir,entry.name);if(entry.isDirectory())stack.push(file);else{const match=entry.name.match(/^rollout-.*-([0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})\.jsonl$/i);if(match)index.set(match[1],file);}}}}indexedAt=Date.now();})();try{await indexing}finally{indexing=null;}}
 async function update(id){
  if(!validId(id))return null;
  let e=cache.get(id);if(e?.pending)return e.pending;
  if(!e){if(cache.size>=8){const key=[...cache].find(([,v])=>!v.pending)?.[0];if(key)cache.delete(key);else return null;}e={offset:0,tail:'',skipping:false,state:newAccounting(),pending:null,result:{usd:null,reason:'Reading local usage history…',checkedDate:pricing.checkedDate}};cache.set(id,e);}
  e.pending=(async()=>{
   if(!index.has(id)&&Date.now()-indexedAt>30000)await scan();const file=index.get(id);if(!file){e.result={usd:null,reason:'No local usage history is available for this chat.',checkedDate:pricing.checkedDate};return e.result;}
   const real=await fs.promises.realpath(file),allowed=await Promise.all(roots.map(r=>fs.promises.realpath(r).catch(()=>null)));
   if(!allowed.some(r=>r&&real.startsWith(r+path.sep)))throw Error('Usage file is outside the session directory');
   const size=(await fs.promises.stat(real)).size;
   if(size<e.offset){e.offset=0;e.tail='';e.skipping=false;e.state=newAccounting();}
   if(size>e.offset){
    const stream=fs.createReadStream(real,{start:e.offset,end:size-1,encoding:'utf8',highWaterMark:65536});
    function line(text){if(text.length>1024*1024||!text.includes('"turn_context"')&&!text.includes('"token_count"'))return;try{acceptRecord(e.state,JSON.parse(text))}catch{}}
    for await(const chunk of stream){const parts=chunk.split('\n');for(let i=0;i<parts.length;i++){const part=parts[i],complete=i<parts.length-1;if(!e.skipping){if(e.tail.length+part.length>1024*1024){e.skipping=true;e.tail='';}else e.tail+=part;}if(complete){if(!e.skipping)line(e.tail);e.tail='';e.skipping=false;}}}
    e.offset=size;
   }
   e.result=summary(e.state);return e.result;
  })().catch(()=>{e.result={usd:null,reason:'Local usage history could not be read.',checkedDate:pricing.checkedDate};return e.result;}).finally(()=>{e.pending=null;});
  return e.pending;
 }
 return {update,peek:id=>cache.get(id)?.result??null};
}
module.exports={createTokenCostReader,newAccounting,acceptRecord,summary,priceUsage,validId};
