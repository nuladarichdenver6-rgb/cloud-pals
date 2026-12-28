// Local only. Ground markings never enter the collision list or the shared build.
const PlotGuide=(()=>{
 let active=null;
 function site(w){
  const {G:g,me:m,s}=w,side=m.team?1:-1;
  if(g.id==='isle'&&s.buildPlot)return [...s.buildPlot,10.4,10.4,'Your plot'];
  if(g.id==='snowman')return [m.s.hx,m.s.hz,3.35,3.35,'Your spot',true];
  if(g.id==='forts')return [side*g.WX,0,2.1,15.4,'Our fort'];
  if(g.id==='jigsaw')return [side*g.FX,0,g.S*2+.5,g.S*3+.5,'Our puzzle'];
  if(g.id==='stack'){const [x,z]=g.at(m.s.slot);return [x,z,4.15,4.15,'Your stack',true]}
 }
 function paint(width,height,draw){
  const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
  draw(canvas.getContext('2d'));
  const t=new T.CanvasTexture(canvas);
  if(T.SRGBColorSpace)t.colorSpace=T.SRGBColorSpace;
  return t;
 }
 function outline(ctx,w,h,round){
  ctx.lineCap='round';ctx.lineJoin='round';
  ctx.beginPath();
  if(round)ctx.arc(w/2,h/2,w/2-10,0,Math.PI*2);
  else{
   const r=Math.min(w*.2,24);ctx.moveTo(10+r,10);
   for(const [x,y,a,b] of [[w-10,10,w-10,h-10],[w-10,h-10,10,h-10],[10,h-10,10,10],[10,10,w-10,10]])ctx.arcTo(x,y,a,b,r);
   ctx.closePath();
  }
  ctx.fillStyle='rgba(46,245,185,.09)';ctx.fill();
  for(const [color,size] of [['#07515c',18],['#fafffb',13],['#23deb1',7]]){
   ctx.strokeStyle=color;ctx.lineWidth=size;
   if(size===7)ctx.setLineDash([22,11]);
   ctx.stroke();
  }
 }
 function label(ctx,text){
  ctx.beginPath();ctx.moveTo(35,5);ctx.lineTo(221,5);ctx.arc(221,35,30,-Math.PI/2,Math.PI/2);
  ctx.lineTo(146,65);ctx.lineTo(128,84);ctx.lineTo(110,65);ctx.lineTo(35,65);ctx.arc(35,35,30,Math.PI/2,1.5*Math.PI);
  ctx.fillStyle='#07515c';ctx.fill();ctx.lineWidth=6;ctx.strokeStyle='#fffce9';ctx.stroke();
  ctx.font='bold 36px sans-serif';ctx.fillStyle='#fffce9';ctx.textAlign='center';ctx.fillText(text,128,47,212);
 }
 function attach(w,scene){
  clear();
  const loc=site(w);if(!loc)return;
  const [x,z,a,b,text,round]=loc;
  const h=b>12?512:256,k=Math.max(80,Math.round(h*a/b));
  const ground=new T.Mesh(new T.PlaneGeometry(a,b),new T.MeshBasicMaterial({
   map:paint(k,h,ctx=>outline(ctx,k,h,round)),transparent:true,depthWrite:false
  }));
  ground.rotation.x=-Math.PI/2;ground.position.set(x,w.G.id==='jigsaw'?.16:.065,z);
  const flag=new T.Sprite(new T.SpriteMaterial({map:paint(256,90,ctx=>label(ctx,text)),transparent:true,depthWrite:false}));
  const size=w.G.id==='stack'?1.85:2.85;
  flag.scale.set(size,size*90/256,1);
  flag.position.set(x,w.G.id==='forts'?2.68:.93,z-b*.42);
  ground.name='Home outline';flag.name=text;scene.add(ground,flag);
  active={ground,flag};update(w);
 }
 function update(w){
  if(!active)return;
  const {ground,flag}=active;
  ground.visible=(w.phase==='run'||w.phase==='count')&&!w.me.out&&!w.me.done&&!(w.s.buildPlot&&w.time>=95);
  flag.visible=ground.visible&&(w.time<6||w.G.id!=='stack'&&Math.hypot(w.me.x-ground.position.x,w.me.z-ground.position.z)>3.5);
 }
 function clear(){
  if(!active)return;
  for(const o of [active.ground,active.flag]){
   if(o.parent)o.parent.remove(o);
   o.material.map.dispose();o.material.dispose();
  }
  active.ground.geometry.dispose();active=null;
 }
 return {attach,update,clear};
})();
