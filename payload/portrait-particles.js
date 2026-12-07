/* Decorative accent particles. Owns its canvas, RAF, observer and visibility listeners. */
function createPortraitParticles(parent,color){
 const canvas=document.createElement('canvas');canvas.className='particles';canvas.setAttribute('aria-hidden','true');canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';parent.prepend(canvas);
 const context=canvas.getContext('2d');
 const motion=matchMedia('(prefers-reduced-motion: reduce)'),contrast=matchMedia('(forced-colors: active)');
 let enabled=false,disposed=false,raf=null,previous=0,frameCount=0,level=0,width=0,height=0,density=1,speed=1,time=null;
 const normalize=(value,max)=>typeof value==='number'&&Number.isFinite(value)?Math.round(Math.max(0,Math.min(max,value))*100)/100:1;
 const points=[];
 const ensurePoints=count=>{while(points.length<count)points.push({x:Math.random(),y:Math.random(),speed:.025+Math.random()*.045,r:.6+Math.random()*1.2,phase:Math.random()*6.28});};
 ensurePoints(64);
 const count=()=>Math.min(128,Math.round((18+Math.round(level*46))*density));
 function stop(){if(raf!==null)cancelAnimationFrame(raf);raf=null;previous=0;}
 function canDisplay(){return enabled&&count()>0&&!disposed&&!!context&&!document.hidden&&!motion.matches&&!contrast.matches;}
 function canRun(){return canDisplay()&&speed>0;}
 function resize(){const r=parent.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,1.5);width=r.width;height=r.height;const w=Math.round(width*dpr),h=Math.round(height*dpr);if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;context?.setTransform(dpr,0,0,dpr,0,0);}}
 function draw(dt,now){
  resize();if(time===null)time=now;else time+=dt*speed*1000;
  context.clearRect(0,0,width,height);context.fillStyle=color;
  const active=count(),motionDt=dt*speed;ensurePoints(active);
  for(let i=0;i<active;i++){
   const p=points[i];p.y-=p.speed*motionDt*(.7+level);p.x+=Math.sin(time*.0003+p.phase)*motionDt*.01;
   if(p.y<.03){p.y=.97;p.x=.08+Math.random()*.84;}
   const edge=Math.min(1,p.x/.15,(1-p.x)/.15,p.y/.12,(1-p.y)/.12);
   context.globalAlpha=Math.max(0,edge)*(.22+.35*level)*(.7+.3*Math.sin(time*.002+p.phase));
   context.beginPath();context.arc(p.x*width,p.y*height,p.r*(.75+level*.4),0,Math.PI*2);context.fill();
  }
  frameCount++;
 }
 function tick(now){
  raf=null;if(!canRun())return;
  // Cap drawing near 30fps independently of particle speed.
  if(previous&&now-previous<30){raf=requestAnimationFrame(tick);return;}
  const dt=previous?Math.min((now-previous)/1000,.06):.033;previous=now;draw(dt,now);raf=requestAnimationFrame(tick);
 }
 function sync(){canvas.hidden=!canDisplay();if(canRun()){if(raf===null){previous=0;raf=requestAnimationFrame(tick);}}else{stop();if(canDisplay())draw(0,performance.now());else context?.clearRect(0,0,canvas.width,canvas.height);}}
 const observer=new ResizeObserver(()=>{if(!disposed&&!canRun())sync();});observer.observe(parent);
 document.addEventListener('visibilitychange',sync);motion.addEventListener('change',sync);contrast.addEventListener('change',sync);
 return{setEnabled(value){if(enabled!==!!value){enabled=!!value;sync();}},setLevel(value){const next=Math.max(0,Math.min(1,value));if(next!==level){level=next;if(enabled)sync();}},setDensity(value){const next=normalize(value,2);if(next!==density){density=next;sync();}},setSpeed(value){const next=normalize(value,3);if(next!==speed){speed=next;sync();}},status(){return{enabled,running:raf!==null,paused:enabled&&speed===0,frameCount,particleCount:count(),density,speed,maxParticleCount:128,color,reducedMotion:motion.matches,canvasCount:parent.querySelectorAll('canvas').length};},dispose(){disposed=true;enabled=false;stop();observer.disconnect();document.removeEventListener('visibilitychange',sync);motion.removeEventListener('change',sync);contrast.removeEventListener('change',sync);canvas.width=canvas.height=0;canvas.remove();}};
}
if(typeof module!=='undefined')module.exports={createPortraitParticles};
