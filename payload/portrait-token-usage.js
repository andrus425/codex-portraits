/* Read-only native token data. All controls, timers and UI belong to this helper. */
function installCodexPortraitTokenUsage(config) {
 'use strict';
 config??={};
 const key='__codexPortraitTokenUsage';window[key]?.uninstall();
 const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
 const count=v=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=0?v:null;
 const compact=n=>n==null?'—':new Intl.NumberFormat('en-US',{notation:'compact',maximumFractionDigits:1}).format(n);
 const exact=n=>n==null?'Unavailable':new Intl.NumberFormat('en-US').format(n);
 const usd=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',minimumFractionDigits:2,maximumFractionDigits:n>0&&n<.01?6:2}).format(n);
 let installed=true,enabled=!!config.enabled,host=null,selector=null,button=null,panel=null,body=null,open=false,pinned=false;
 let timer=null,closeTimer=null,scope=null,root=null,loader=null,loading=null,busy=false,threadId=null,usage=null,estimate=null,error=null,lastRender='',lastBilling=0,billing=null,billingBusy=false,billingSequence=0;
 const accent=/^#[0-9a-f]{6}$/i.test(config.accentColor??'')?config.accentColor:'#FF6100';
 function breakdown(v){if(!v||count(v.totalTokens)==null)return null;return Object.fromEntries(['totalTokens','inputTokens','cachedInputTokens','cacheWriteInputTokens','outputTokens','reasoningOutputTokens'].map(k=>[k,count(v[k])]));}
 function normalize(v){const total=breakdown(v?.total);if(!total)return null;return {total,last:breakdown(v.last),modelContextWindow:count(v.modelContextWindow)};}
 function context(){const used=usage?.last?.totalTokens,limit=usage?.modelContextWindow;return used!=null&&limit>0?{used,limit,percent:Math.min(100,used/limit*100)}:null;}
 function nativeSelector(){return [...document.querySelectorAll('main button[data-selected-reasoning-effort]')].find(e=>e.getClientRects().length)??null;}
 function fiberFor(el){return el&&Object.entries(el).find(([k])=>k.startsWith('__reactFiber$'))?.[1];}
 function selectedThread(el){for(let f=fiberFor(el),i=0;f&&i<100;i++,f=f.return){const p=f.memoizedProps;for(const k of ['boundConversationId','conversationId','activeThreadId'])if(uuid.test(p?.[k]??''))return p[k];}return null;}
 function discoverScope(){
  const current=window.__codexRoot?._internalRoot?.current;if(!current)return null;
  const stack=[current],seen=new Set();while(stack.length&&seen.size<20000){const f=stack.pop();if(!f||seen.has(f))continue;seen.add(f);stack.push(f.child,f.sibling);
   let h=f.memoizedState;for(let i=0;h&&i<80;i++,h=h.next){const v=h.memoizedState;for(const x of [v,Array.isArray(v)?v[0]:null])if(x&&typeof x.get==='function'&&x.node&&x.chain)return x;}}
  return null;
 }
 async function runtime(){
  if(loader)return loader;if(loading)return loading;
  loading=(async()=>{for(const script of document.querySelectorAll('script[type=module][src]')){const url=new URL(script.src,location.href);if(url.origin!==location.origin||!url.pathname.startsWith('/assets/'))continue;const mod=await import(url.href);if(typeof mod.__webpack_require__==='function'){const req=mod.__webpack_require__,atoms=req('Biv6');if(!atoms.$v||!atoms.n9)continue;loader=req;return req;}}throw Error('Native token interface is unavailable in this app version');})();
  try{return await loading;}finally{loading=null;}
 }
 async function readNative(el){
  if(typeof config.source==='function'){const result=await config.source();if(!installed||!enabled)return;const id=uuid.test(result?.threadId??'')?result.threadId:null;if(id!==threadId){threadId=id;estimate=null;billing=null;lastBilling=0;billingSequence++;billingBusy=false;}usage=normalize(result?.usage);return;}
  const req=await runtime();if(!installed||!enabled)return;
  if(root!==window.__codexRoot||!scope){scope=discoverScope();root=window.__codexRoot;}
  if(!scope)throw Error('Waiting for the chat usage interface');
  const id=selectedThread(el);if(id!==threadId){threadId=id;usage=null;estimate=null;billing=null;lastBilling=0;billingBusy=false;billingSequence++;error=null;}
  if(id)usage=normalize(scope.get(req('Biv6').$v,id));else usage=null;
 }
 function currentCost(){if(billing?.usd!=null)return billing;if(estimate?.usd!=null)return {usd:estimate.usd,label:estimate.complete?'API-equivalent estimate':'Partial API estimate'};return null;}
 function setOpen(value){open=!!value;if(panel){panel.hidden=!open;if(open&&!panel.matches(':popover-open'))panel.showPopover?.();else if(!open&&panel.matches(':popover-open'))panel.hidePopover?.();}button?.setAttribute('aria-expanded',String(open));if(open){position();render();readBilling();}}
 function position(){if(!panel||!button||!open)return;const r=button.getBoundingClientRect(),width=Math.min(380,innerWidth-24),above=r.top-20,below=innerHeight-r.bottom-20,useAbove=above>=below;panel.style.width=width+'px';panel.style.maxHeight=Math.max(100,Math.min(innerHeight-24,useAbove?above:below))+'px';const height=panel.getBoundingClientRect().height;panel.style.left=Math.max(12,Math.min(innerWidth-width-12,r.right-width))+'px';panel.style.top=Math.max(12,Math.min(innerHeight-height-12,useAbove?r.top-height-8:r.bottom+8))+'px';}
 function row(label,value,cls=''){const r=document.createElement('div');r.className='row '+cls;const a=document.createElement('span'),b=document.createElement('span');a.textContent=label;b.textContent=value;r.append(a,b);body.append(r);}
 function note(text){const e=document.createElement('p');e.className='note';e.textContent=text;body.append(e);}
 function section(text){const e=document.createElement('h3');e.textContent=text;body.append(e);}
 function render(){
  if(!host)return;const c=context(),cost=currentCost();
  const text='Tokens '+compact(usage?.total?.totalTokens)+' · Context '+(c?Math.round(c.percent)+'%':'—');
  if(button.dataset.label!==text){button.dataset.label=text;const a=document.createElement('span'),b=document.createElement('span');a.textContent=compact(usage?.total?.totalTokens)+' tokens';b.textContent='Context '+(c?Math.round(c.percent)+'%':'—');button.replaceChildren(a,b);}
  button.setAttribute('aria-label',text+'. Show token usage details');
  const signature=JSON.stringify({usage,estimate,billing,error,threadId,billingBusy});if(signature===lastRender)return;lastRender=signature;
  body.replaceChildren();section('Chat token usage');
  if(!threadId)note('Open a chat to see its usage.');
  else if(!usage)note(error??'Usage is not available yet. Codex may provide it after the next model response.');
  else{
   row('Total tokens',exact(usage.total.totalTokens),'total');row('Input',exact(usage.total.inputTokens));row('↳ Cached input',exact(usage.total.cachedInputTokens),'sub');row('↳ Cache writes',exact(usage.total.cacheWriteInputTokens),'sub');row('Output',exact(usage.total.outputTokens));row('↳ Reasoning output',exact(usage.total.reasoningOutputTokens),'sub');
   note('Cached tokens are part of input; reasoning tokens are part of output. They are not added a second time. Totals cover this thread; separate subagent threads are not summed.');
   section('Current context');row('Context used',c?exact(c.used)+' / '+exact(c.limit):'Unavailable');row('Context full',c?c.percent.toFixed(1)+'%':'Unavailable');
   if(c){const track=document.createElement('div');track.className='track';const fill=document.createElement('div');fill.style.width=c.percent+'%';track.append(fill);body.append(track);}
   note('Based on the latest model request. This is separate from cumulative usage and can fall after compaction.');
   if(usage.last){section('Latest model request');row('Tokens',exact(usage.last.totalTokens));row('Input / output',exact(usage.last.inputTokens)+' / '+exact(usage.last.outputTokens));row('Cached / reasoning',exact(usage.last.cachedInputTokens)+' / '+exact(usage.last.reasoningOutputTokens));}
  }
  section('Cost in US dollars');
  if(cost)row(cost.label,usd(cost.usd),'total');else row('Dollar total',billingBusy?'Checking…':'Unavailable');
  if(billing?.usd!=null)note('Reported by Codex. Billing data can lag behind live token counts.');
  else{
   if(estimate?.usd!=null){row('Tokens priced',compact(estimate.pricedTokens)+' / '+compact(usage?.total?.totalTokens));for(const g of estimate.groups??[])row(g.model,usd(g.usd));}
   note('API-equivalent estimate, not your bill. Uses recorded models and current Standard API rates, with long-context pricing and cached input counted separately. Fast/Ultrafast premiums, subscription allowances, tools, taxes, regional premiums and special discounts are excluded. Cache-write retention is assumed to be 30 minutes.');
   if(estimate?.unpricedTokens>0)note(exact(estimate.unpricedTokens)+' tokens could not be priced.');
   if(estimate?.reason)note(estimate.reason);
   if(estimate?.checkedDate)note('Rates checked '+estimate.checkedDate+'.');
   const link=document.createElement('a');link.textContent='OpenAI API pricing';link.href='https://developers.openai.com/api/docs/pricing';link.target='_blank';link.rel='noopener noreferrer';body.append(link);
  }
  if(open)position();
 }
 async function readBilling(){
  if(!threadId||billingBusy||Date.now()-lastBilling<60000||!scope||!loader)return;
  const id=threadId,sequence=++billingSequence;lastBilling=Date.now();billingBusy=true;render();
  try{const b=loader('Biv6'),hostId=scope.get(b.n9,id),client=scope.get(loader('x2vX').n,hostId);if(typeof client?.sendRequest!=='function')return;
   const result=await client.sendRequest('account/usage/read',{threadId:id},{timeoutMs:8000,priority:'background',source:'unknown'}),v=result?.threadUsage;
   if(!installed||!enabled||threadId!==id||sequence!==billingSequence||v?.threadId!==id)return;
   const micros=x=>{if(x==null)return null;const n=Number(x);return Number.isSafeInteger(n)&&n>=0?n/1e6:null;};
   const native=micros(v.nativeUsageUsdMicros),estimated=micros(v.estimatedUsageUsdMicros);
   billing=native!=null?{usd:native,label:'Reported usage'}:estimated!=null?{usd:estimated,label:'Reported estimate'}:null;
  }catch{/* No access, unsupported endpoint, or no billing data: keep the estimate. */}
  finally{if(threadId===id&&sequence===billingSequence){billingBusy=false;render();}}
 }
 function mount(el){
  removeHost();selector=el;host=document.createElement('span');host.id='codex-portrait-token-usage';host.style.cssText='display:inline-flex;align-items:center;min-width:0;max-width:100%;margin-inline:4px;flex-shrink:1;vertical-align:middle;pointer-events:auto';
  const shadow=host.attachShadow({mode:'open'}),style=document.createElement('style');style.textContent=`:host{color-scheme:light dark;--accent:${accent};font:11px system-ui;color:var(--text-secondary,#aaa)}*{box-sizing:border-box}[hidden]{display:none!important}button{font:inherit;color:inherit;cursor:pointer}.counter{border:1px solid transparent;border-radius:7px;background:transparent;display:grid;text-align:left;padding:2px 5px;line-height:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;font-variant-numeric:tabular-nums}.counter:hover,.counter:focus-visible{border-color:var(--accent);color:var(--accent)}button:focus-visible,a:focus-visible{outline:2px solid var(--accent);outline-offset:2px}.panel{position:fixed;margin:0;inset:auto;z-index:2147482000;max-height:calc(100vh - 24px);overflow:auto;border:1px solid color-mix(in srgb,var(--accent) 45%,#666);border-radius:13px;background:light-dark(#fafafa,#202020);color:light-dark(#222,#eee);box-shadow:0 12px 45px #0006;padding:14px;font-size:12px;line-height:1.45}.header{display:flex;justify-content:space-between;align-items:center;gap:12px;font-size:14px}.close{border:0;background:transparent;font-size:19px;padding:0 5px}.row{display:flex;justify-content:space-between;gap:14px;margin:6px 0;font-variant-numeric:tabular-nums}.row span:last-child{text-align:right;overflow-wrap:anywhere}.sub{opacity:.7}.total{font-weight:600}.note{font-size:11px;opacity:.7;margin:9px 0;line-height:1.5}h3{font-size:12px;margin:15px 0 8px}a{color:inherit;text-decoration:underline}.track{height:4px;border-radius:3px;background:#8884;margin:9px 0}.track div{height:100%;background:var(--accent);border-radius:3px}@media(max-width:750px){.counter{font-size:10px;padding-inline:3px}}@media(forced-colors:active){.panel{background:Canvas;color:CanvasText;border:1px solid ButtonText}.counter{border:1px solid ButtonText}.track div{background:Highlight}}`;
  button=document.createElement('button');button.type='button';button.className='counter';button.setAttribute('aria-haspopup','dialog');button.setAttribute('aria-expanded','false');button.addEventListener('click',()=>{pinned=!pinned;setOpen(pinned);});button.addEventListener('focus',()=>setOpen(true));
  panel=document.createElement('section');panel.className='panel';panel.hidden=true;panel.setAttribute('popover','manual');panel.setAttribute('role','dialog');panel.setAttribute('aria-label','Token usage details');
  const header=document.createElement('div');header.className='header';const title=document.createElement('strong');title.textContent='Usage & context';const close=document.createElement('button');close.type='button';close.className='close';close.textContent='×';close.setAttribute('aria-label','Close token usage details');close.addEventListener('click',()=>{pinned=false;button.focus();setOpen(false);});header.append(title,close);body=document.createElement('div');panel.append(header,body);shadow.append(style,button,panel);el.insertAdjacentElement('afterend',host);
  host.addEventListener('pointerenter',()=>{clearTimeout(closeTimer);setOpen(true);});host.addEventListener('pointerleave',()=>{clearTimeout(closeTimer);closeTimer=setTimeout(()=>{if(!pinned&&!shadow.activeElement&&!host?.matches(':hover'))setOpen(false);},200);});shadow.addEventListener('focusout',()=>queueMicrotask(()=>{if(!pinned&&!shadow.activeElement&&!host?.matches(':hover'))setOpen(false);}));shadow.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();pinned=false;button.focus();setOpen(false);}});lastRender='';render();
 }
 function removeHost(){clearTimeout(closeTimer);closeTimer=null;host?.remove();host=null;button=null;panel=null;body=null;selector=null;open=false;pinned=false;lastRender='';}
 async function tick(){if(!installed||!enabled||busy)return;busy=true;try{const el=nativeSelector();if(!el){removeHost();threadId=null;usage=null;return;}if(!host?.isConnected||selector!==el)mount(el);await readNative(el);if(installed&&enabled)render();}catch(e){error='Token data is unavailable for this app version.';scope=null;if(installed&&enabled)render();}finally{busy=false;}}
 const outside=e=>{if(open&&host&&!e.composedPath().includes(host)){pinned=false;setOpen(false);}};
 document.addEventListener('pointerdown',outside,true);window.addEventListener('resize',position);document.addEventListener('scroll',position,true);
 function schedule(){clearInterval(timer);timer=null;if(enabled){tick();timer=setInterval(tick,1000);}else{removeHost();usage=null;estimate=null;billing=null;threadId=null;billingSequence++;billingBusy=false;}}
 const api={version:'0.1.0',request:()=>enabled&&threadId?{threadId}:null,applyEstimate(id,value){if(!installed||!enabled||id!==threadId)return false;const total=usage?.total?.totalTokens;estimate=value&&value.totalTokens>total?{usd:null,reason:'Waiting for the live usage count to catch up with history.'}:value?{...value,complete:value.complete&&value.totalTokens===total}:null;render();return true;},setEnabled(value){enabled=!!value;schedule();},setOpen,status:()=>({installed,enabled,visible:!!host?.isConnected,threadId,totalTokens:usage?.total?.totalTokens??null,context:context(),cost:currentCost(),open}),uninstall(){installed=false;clearInterval(timer);timer=null;removeHost();document.removeEventListener('pointerdown',outside,true);window.removeEventListener('resize',position);document.removeEventListener('scroll',position,true);scope=null;loader=null;usage=null;estimate=null;billing=null;if(window[key]===api)delete window[key];return {installed:false};}};
 window[key]=api;schedule();return api;
}
if(typeof module!=='undefined')module.exports={installCodexPortraitTokenUsage};
