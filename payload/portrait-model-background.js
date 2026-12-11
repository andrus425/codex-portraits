/* Local celestial artwork. Reads only the native composer model label. */
function portraitModelFamily(label) {
  if(typeof label!=='string')return null;
  const families=label.toLowerCase().split(/[^a-z0-9]+/).filter(v=>['luna','sol','terra','astra'].includes(v));
  return new Set(families).size===1?families[0]:null;
}
function createPortraitModelBackdrop(container,assets) {
  'use strict';
  assets??={};
  const ns='http://www.w3.org/2000/svg';
  const node=document.createElement('div');node.className='model-backdrop';node.setAttribute('aria-hidden','true');
  // Masked foreground composition also works with opaque legacy art. Neither
  // the source portraits nor the generated PNG alpha are edited.
  node.style.cssText='position:absolute;inset:0;pointer-events:none;overflow:hidden';
  container.append(node);
  let family=null,signature=null,disposed=false,rasterLoaded=false,artwork=null,starCount=0;
  function star(x,y,r,opacity=1){return `<g opacity="${opacity}"><circle cx="${x}" cy="${y}" r="${r*2.7}" fill="#c0d8ff" opacity=".15"/><circle cx="${x}" cy="${y}" r="${r}" fill="#f3f7ff"/>${r>3?`<path d="M${x-12} ${y}h24M${x} ${y-12}v24" stroke="#e9f2ff" stroke-width="1.2" opacity=".85"/>`:''}</g>`;}
  function render(next,geometry,opacity) {
    if(disposed)return;
    const size=geometry.size??[1000,1500],h=1000*size[1]/size[0];
    const eyes=geometry.eyes;
    const cx=eyes?1000*(eyes[0][0]+eyes[1][0])/2:500;
    const ey=eyes?h*(eyes[0][1]+eyes[1][1])/2:h*.30;
    const distance=eyes?1000*Math.abs(eyes[1][0]-eyes[0][0]):170;
    // Wide portraits can provide calibration in their theme. Untuned themes
    // keep the original layout; Astra keeps its established constellation sky.
    const tuning=next!=='astra'&&geometry.layout&&typeof geometry.layout==='object'?geometry.layout:null;
    const bounded=(value,base,min,max)=>typeof value==='number'&&Number.isFinite(value)?Math.max(min,Math.min(max,value)):base;
    const scale=bounded(tuning?.scale,1,.4,1.3);
    const maskScale=bounded(tuning?.maskScale,1,.4,1.3);
    const offsetX=bounded(tuning?.offsetX,.21,-.35,.35);
    const d=Math.max(145*maskScale,Math.min(240*maskScale,distance));
    const cy=ey+d*.12,rx=d*1.72,ry=d*2.02;
    const bodyY=cy+ry*.80;
    const body=`M0 ${h}V${bodyY+d*.85}Q${cx-d*2.8} ${bodyY+d*.25} ${cx-d*.8} ${bodyY}Q${cx} ${bodyY+d*.36} ${cx+d*.8} ${bodyY}Q${cx+d*2.8} ${bodyY+d*.25} 1000 ${bodyY+d*.85}V${h}Z`;
    const key=JSON.stringify([next,size,eyes??null,tuning?[scale,maskScale,offsetX]:null]);
    node.style.opacity=String(next==='astra'?Math.min(.94,opacity*1.42):Math.min(.76,opacity*1.08));
    if(key===signature)return;
    signature=key;family=next;rasterLoaded=false;artwork=null;starCount=0;
    const asset=assets[next];
    const raster=['luna','sol','terra'].includes(next)&&asset&&typeof asset.src==='string'&&/^data:image\/png;base64,[A-Za-z0-9+/]+=*$/.test(asset.src);
    if(!next||(next!=='astra'&&!raster)){node.replaceChildren();node.hidden=true;return;}
    node.hidden=false;node.dataset.family=next;
    const svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox',`0 0 1000 ${h}`);
    svg.setAttribute('preserveAspectRatio','none');svg.setAttribute('aria-hidden','true');
    svg.style.cssText='position:absolute;inset:0;width:100%;height:100%;opacity:1;overflow:visible';
    const x=tuning?cx+1000*offsetX:710,y=Math.max(240*scale,ey-d*.45),r=310*scale;
    const defs=`<defs>
      <filter id="mb-soft"><feGaussianBlur stdDeviation="17"/></filter>
      <mask id="mb-person" maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="${h}"><rect width="1000" height="${h}" fill="white"/><g fill="black" filter="url(#mb-soft)"><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/><path d="${body}"/></g></mask>
      <radialGradient id="mb-nebula"><stop stop-color="#a9bfe6" stop-opacity=".32"/><stop offset=".5" stop-color="#687fae" stop-opacity=".18"/><stop offset="1" stop-color="#283a65" stop-opacity="0"/></radialGradient>
    </defs>`;
    svg.innerHTML=defs;
    const group=document.createElementNS(ns,'g');group.setAttribute('mask','url(#mb-person)');
    if(raster){
      artwork='imagegen-raster';
      // Preserve source pixels; account for the original transparent margin.
      const diameter=Number.isFinite(asset.diameter)?Math.max(.5,Math.min(1,asset.diameter)):.85;
      const center=Array.isArray(asset.center)&&asset.center.length===2&&asset.center.every(n=>Number.isFinite(n)&&n>=0&&n<=1)?asset.center:[.5,.5];
      const width=r*2/diameter;
      const img=document.createElementNS(ns,'image');
      for(const [k,v]of Object.entries({x:x-width*center[0],y:y-width*center[1],width,height:width,preserveAspectRatio:'xMidYMid meet','data-celestial-raster':next}))img.setAttribute(k,String(v));
      img.addEventListener('load',()=>{if(!disposed&&signature===key)rasterLoaded=true;},{once:true});
      img.addEventListener('error',()=>{if(!disposed&&signature===key)node.hidden=true;},{once:true});
      img.setAttribute('href',asset.src);group.append(img);
    }else{
      artwork='constellations';starCount=135;
      let art=`<ellipse cx="590" cy="${y+40}" rx="550" ry="390" fill="url(#mb-nebula)"/><path d="M115 ${y+150}L220 ${y-70} 360 ${y-135} 610 ${y-175} 815 ${y-90} 905 ${y+105} 795 ${y+265}" fill="none" stroke="#c6dcfa" stroke-width="1.8" opacity=".44"/>`;
      for(let i=0;i<128;i++){const sx=40+(i*137.508)%920,sy=y-270+(i*79.73)%750;art+=star(sx,sy,i%13===0?5.0:i%5===0?3.2:1.75, .48+(i%7)*.075);}
      for(const [sx,sy] of [[115,150],[220,-70],[360,-135],[610,-175],[815,-90],[905,105],[795,265]])art+=star(sx,y+sy,4.4,.98);
      group.innerHTML=art;
    }
    svg.append(group);node.replaceChildren(svg);
  }
  return{set:render,status:()=>({family,visible:!node.hidden&&!!family,nodeCount:node.childElementCount,artwork,rasterLoaded,starCount}),dispose(){disposed=true;node.remove();family=null;}};
}
if(typeof module!=='undefined')module.exports={portraitModelFamily,createPortraitModelBackdrop};
