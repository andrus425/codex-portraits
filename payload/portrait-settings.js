/* Shared validation for helper-owned appearance preferences. No native settings. */
function normalizePortraitSettings(value={}) {
  if(!value||typeof value!=='object')value={};
  const number=(key,base,min,max)=>typeof value[key]==='number'&&Number.isFinite(value[key])?Math.round(Math.max(min,Math.min(max,value[key]))*100)/100:base;
  return {modelBackground:typeof value.modelBackground==='boolean'?value.modelBackground:false,
    tokenUsage:typeof value.tokenUsage==='boolean'?value.tokenUsage:false,
    idleFade:typeof value.idleFade==='boolean'?value.idleFade:true,
    particles:typeof value.particles==='boolean'?value.particles:false,
    uiAccents:typeof value.uiAccents==='boolean'?value.uiAccents:true,
    subagentIcons:typeof value.subagentIcons==='boolean'?value.subagentIcons:true,
    portraitPet:typeof value.portraitPet==='boolean'?value.portraitPet:true,
    petMinimizedOnly:typeof value.petMinimizedOnly==='boolean'?value.petMinimizedOnly:true,
    glowIntensity:number('glowIntensity',1,0,2),
    particleDensity:number('particleDensity',1,0,2),particleSpeed:number('particleSpeed',1,0,3),
    opacity:number('opacity',0.46,0.10,0.65),scale:number('scale',1,0.75,1.20)};
}
if(typeof module!=='undefined')module.exports={normalizePortraitSettings};
