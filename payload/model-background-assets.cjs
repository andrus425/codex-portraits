/* Read-only local generated artwork; no network or native preference writes. */
const fs=require('node:fs');
const path=require('node:path');
function loadModelBackgroundAssets(bundle){
  const specs={
    luna:{file:'model-moon-realistic-v1.png',diameter:.845,center:[.496,.506]},
    sol:{file:'model-sun-realistic-v1.png',diameter:.80,center:[.492,.499]},
    terra:{file:'model-earth-realistic-v1.png',diameter:.895,center:[.493,.510]},
  };
  return Object.fromEntries(Object.entries(specs).map(([family,{file,...geometry}])=>[family,{...geometry,src:'data:image/png;base64,'+fs.readFileSync(path.join(bundle,'assets',file)).toString('base64')}]));
}
module.exports={loadModelBackgroundAssets};
