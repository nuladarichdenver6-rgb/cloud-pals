// All motion is relative to the lobby pose, reset each frame by the existing rig.
const CloudIdle=(()=>{
 function pose(p,t,id){
  const slot=Math.floor(t/6)%6,u=t%6;
  // A small weight transfer starts in the hips and lags at the head.
  const step=Math.sin(t*1.75),lift=Math.sin(t*1.75-.48);
  p.pivot.rotation.y+=step*.065;
  p.pivot.rotation.z+=step*.023;
  p.head.rotation.y-=lift*.085;
  p.head.rotation.x+=Math.cos(t*2.4)*.032;
  for(let i=0;i<2;i++){
   const sign=i?1:-1;
   p.arms[i].rotation.x+=sign*lift*.113;
   p.legs[i].rotation.x-=sign*step*.058;
   p.legs[i].rotation.z-=step*.022
  }
  if(u<1.8||u>5.65)return;
  const q=(u-1.8)/3.85,f=Math.sin(q*Math.PI)**2,beat=Math.sin(q*Math.PI*4);
  const a=p.arms[0].rotation,b=p.arms[1].rotation,h=p.head.rotation;
  switch(slot){
   case 0: // reach overhead
    a.z-=2.48*f;b.z+=2.48*f;h.x-=.25*f;p.pivot.rotation.z+=beat*.16*f;break;
   case 1: // look for a passing bird
    h.y+=beat*.6*f;h.x-=.32*f;b.x-=1.76*f;b.z+=.65*f;break;
   case 2: // sit down and swing paws
    p.root.position.y-=.21*f;p.pivot.rotation.x-=.14*f;
    p.legs[0].rotation.x-=f*(1.2+.25*beat);p.legs[1].rotation.x-=f*(1.2-.25*beat);
    a.x-=.54*f;b.x-=.54*f;break;
   case 3: // sleepy yawn
    h.x-=.24*f;h.z+=.2*f;a.x-=1.48*f;a.z+=.64*f;b.z+=1.5*f;
    if(f>.6)for(const [eye,lid] of p.lids){eye.visible=false;lid.visible=true}
    break;
   case 4: // balance on one foot
    p.pivot.rotation.z+=.2*f;p.legs[1].rotation.z+=f*.7;a.z-=f*1.25;b.z+=f*(1.14+.17*beat);break;
   case 5: // two bounces and a clap
    a.x-=f*1.4;b.x-=f*1.4;a.z+=f*(.6+.42*beat);b.z-=f*(.6+.42*beat);
    p.root.position.y+=f*.19*beat**2;break
  }
  if(id==='dv1'){p.tail.rotation.y+=.6*f*beat;h.z+=.14*f*beat}
 }
 return {pose}
})();
