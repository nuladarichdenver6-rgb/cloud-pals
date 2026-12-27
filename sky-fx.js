// Decorations attach to existing joints. No second rig, renderer or animation loop.
const SkyFX=(()=>{
 const T=THREE,{sin,cos,PI}=Math,TAU=2*PI,{get,colors}=PalStudio;
 const textures=new Map(),materials=new Map();
 function sprite(i,shared=false){
  if(!textures.has(i)){
   const tex=new T.CanvasTexture(PalStudio.icon(i));tex.encoding=T.sRGBEncoding;tex.keep=true;textures.set(i,tex)
  }
  if(shared&&!materials.has(i)){
   const m=new T.SpriteMaterial({map:textures.get(i),depthWrite:false,depthTest:false,fog:false});m.keep=true;materials.set(i,m)
  }
  return new T.Sprite(shared?materials.get(i):new T.SpriteMaterial({map:textures.get(i),depthWrite:false}))
 }
 function decorate(X,L){
  const x=get(L,3);if(!x)return;
  const {mat,ball,me,bw,bh,bd,low,add,shared,scarf,pale}=X;
  const [a,b]=colors[x.motif],main=mat(a),trim=mat(b);
  // Soft enamel brooch on the scarf, with a different silhouette for every season.
  const bead=(r,m,u,v,z,w,h,t=0)=>{const p=ball(r,m,u,v,z,me,w,h,.52);p.rotation.z=t;return p};
  const z=.64*bd+.055,h=.86*bh,count=[5,6,3,6][Math.floor(x.i/6)];
  for(let i=0;i<count;i++){
   const angle=TAU*i/count+x.i*.35;
   bead(.061,i%2&&x.i%2?trim:main,sin(angle)*.105,h+cos(angle)*.105,z,.78,1.38,-angle)
  }
  bead(.078,trim,0,h,z+.035,1,1);
  if(low)return;
  for(const q of [-1,1]){
   const n=2+x.i%3;
   for(let j=0;j<n;j++)bead(.027,j%2?pale:scarf,q*(.16+j*.071)*bw,(.47+.06*sin(j+x.i))*bh,(.626-.042*j)*bd,1,1.5,q*.46);
  }
  // Botanical embroidery, shell edging, leaf clusters or a fleece collar.
  const variant=x.i%6;
  for(const q of [-1,1]){
   if(x.i<6){
    for(let i=0;i<2;i++)bead(.052,i?trim:main,q*(.26+.047*i)*bw,(.7+.088*i)*bh,.55*bd,.68,1.53,q*(.57+i*.45))
   }else if(x.i<12){
    for(let i=0;i<3;i++)bead(.042,i%2?main:trim,q*(.21+.069*i)*bw,(.87-.056*Math.sin(i+variant))*bh,(.62-.042*i)*bd,1,1)
   }else if(x.i<18){
    for(let i=0;i<2;i++)bead(.077,i?main:trim,q*(.26+.098*i)*bw,(.75+.089*i)*bh,(.58-.05*i)*bd,.71,1.48,-q*.72)
   }else{
    for(let i=0;i<4;i++){const a=.29+i*.35;bead(.123,i%2&&variant%2?trim:pale,q*.52*Math.sin(a)*bw,.948*bh,.55*Math.cos(a)*bd,1.18,1.08)}
   }
  }
  const g=X.o.head,side=x.i%2?1:-1;
  for(let j=0;j<3;j++)ball(.046,j===1?trim:main,side*(.6+j*.077)*X.kx,(.48-j*.062)*X.ky,.55*X.HZ,g,1.3,.9,.78)
 }
 function plush(o){
  if(o.snug)return o.snug;
  const g=o.snug=Pals.group(0,.66,.79,o.me);
  const brown=Pals.mat('#c7865f'),cream=Pals.mat('#ffe8bc'),eye=Pals.mat('#52382e');
  const piece=(m,r,x,y,z)=>Pals.add(new T.SphereGeometry(r,10,7),m,x,y,z,g);
  piece(brown,.19,0,-.1,0);piece(brown,.235,0,.14,0);piece(cream,.105,0,.09,.165);piece(eye,.03,0,.12,.26);
  for(const q of [-1,1]){
   piece(brown,.091,q*.16,.29,0);piece(cream,.056,q*.16,.29,.061);piece(eye,.024,q*.094,.168,.211);
   piece(brown,.081,q*.13,-.23,.099)
  }
  return g
 }
 function rest(o,L,t,on){
  if(o.snug)o.snug.visible=false;
  const x=get(L,1);if(!on||!x||S.calm)return;
  const u=t%(5.6+x.i%3*.65),k=Math.min(1,u*2.8,(5.6+x.i%3*.65-u)*2.8);
  const ease=k*k*(3-2*k),f=t*(o.bunny?1.15:o.ears?.length?1:.91),sw=sin(f*3),beat=sin(f*6);
  const head=o.head.rotation,p=o.pivot.rotation,[left,right]=o.arms;
  let tilt=0,nod=0,raise=0,reach=0,diff=0,lift=0,turn=0,shut=false;
  switch(x.i){
   case 0:nod=.31+sw*.025;tilt=.27;shut=u>.45;reach=.48;p.x+=.12*ease;break;
   case 1:raise=2.34*(.8+.2*sw);nod=-.29;tilt=sw*.18;break;
   case 2:{const z=Math.exp(-((u-1.68)**2)*56);nod=z*.84-.27*sin(Math.min(1,u/1.7)*PI);shut=z>.22;reach=z;lift=z*.12;break}
   case 3:raise=1;diff=beat*.68;lift=Math.abs(beat)*.17;turn=.46*sw;tilt=.18*beat;break;
   case 4:{const toy=plush(o);toy.visible=true;toy.scale.setScalar(ease);toy.rotation.z=.09*sw;reach=1.28;raise=-.51;tilt=-.19;nod=.19;break}
   case 5:tilt=.33*sw;turn=.18*sin(f*2);nod=-.13;break;
   case 6:reach=1.62+beat*.34;nod=.32;tilt=.12*sw;shut=sw>.5;break;
   case 7:turn=.38*beat;tilt=-.15*beat;raise=.53;break;
   case 8:raise=1.14;tilt=sw*.26;diff=sw*.23;o.legs[0].rotation.z=-.66*ease;break;
   case 9:lift=Math.max(0,beat)*.42;raise=lift*3;nod=-lift*.38;break;
   case 10:nod=-.38;turn=.52*sin(f*1.1);diff=.6;raise=.58;break;
   case 11:reach=1.65+sw*.75;raise=-.31;shut=sw>.42;tilt=sw*.12;break;
   case 12:p.x+=.63*ease*(.5+.5*sw);raise=.35;reach=.7;break;
   case 13:lift=.12+.09*sw;diff=.48*sw;raise=.55;nod=.15;break;
   case 14:left.rotation.x-=1.9*ease;tilt=-.3;nod=-.05+sw*.09;break;
   case 15:left.rotation.x-=1.33*ease;right.rotation.x-=(1+beat*.64)*ease;diff=.5;tilt=sw*.25;turn=.26;break;
   case 16:reach=1.32;left.rotation.x+=beat*.56*ease;right.rotation.x-=beat*.56*ease;nod=.14*beat;break;
   case 17:lift=.34+.13*sin(f*2);raise=.72;turn=sw*.19;shut=true;break;
   case 18:{const v=Math.min(1,Math.max(0,(u-.6)/2));o.root.rotation.y+=TAU*v*v*(3-2*v);raise=1.27;lift=sin(PI*v)*.23;break}
   case 19:reach=1.55+sw*.64;nod=.2*sw;tilt=.16;shut=sw>.73;break
  }
  p.z+=tilt*.46*ease;head.z+=tilt*ease;head.x+=nod*ease;
  left.rotation.z-=(raise+diff)*ease;right.rotation.z+=(raise-diff)*ease;
  for(const arm of o.arms)arm.rotation.x-=reach*ease;
  o.root.position.y+=lift*ease;o.root.rotation.y+=turn*ease;
  if(shut&&ease>.65)o.lids?.forEach(([e,c])=>{e.visible=false;c.visible=true})
 }
 function tag(s,L){
  const x=get(L,0);if(!x)return s;
  const marks=[-1,1].map(q=>{const p=sprite(x.motif,true);p.renderOrder=10;s.add(p);return p});
  s.flutter=(t,far=false)=>{
   const u=S.calm||far?0:t*(1.8+x.i%5*.37),a=sin(u);
   marks.forEach((p,i)=>{
    p.visible=s.material.opacity>.65&&!far;
    if(!p.visible)return;
    const q=i?1:-1,sz=.124+.016*sin(u*2+q);
    p.position.set(q*(.55+.015*a),.11+.14*sin(u+q),0);
    p.scale.set(sz*(x.i===0?.55+.45*Math.abs(cos(3*u)):1),sz*s.scale.x/s.scale.y,1)
   })
  };s.flutter(0);return s
 }
 // Short local-space effects share a fixed number of sprites, never one allocation per step.
 function stream(parent,x,t,mode,near=true){
  if(!x||!near){if(parent.skyDust)parent.skyDust.visible=false;return}
  if(S.calm)t=.45;
  let g=parent.skyDust;
  if(g&&g.key!==x.id){parent.remove(g);Pals.free(g);g=null}
  if(!g){
   g=parent.skyDust=new T.Group();parent.add(g);g.key=x.id;
   const count=S.less||S.calm?5:mode===2?16:9;
   for(let i=0;i<count;i++)g.add(sprite(mode===2&&i%4===0?17:x.motif))
  }
  g.visible=true;
  const m=mode===2,n=g.children.length,speed=m?.27+x.i%3*.045:.78+x.i%4*.12;
  for(let i=0;i<n;i++){
   const p=g.children[i],u=(t*speed+i/n)%1,a=i*2.4+u*TAU,l=sin(u*PI),r=m?.3:.16;
   p.material.opacity=l*.93;p.material.rotation=(x.i%3-1)*u*2+sin(a)*.29;
   p.scale.setScalar(r*l*(1.22+.24*cos(i)));
   if(m){
    const w=x.i%5;
    if(w===0)p.position.set(3.9*cos(a),4.9-u*5,.9*sin(i));
    if(w===1)p.position.set((1+3*u)*cos(a),1.9+2.2*sin(a),-.8);
    if(w===2)p.position.set((i%2?1:-1)*(1.5+sin(a)),u*5,cos(i));
    if(w===3)p.position.set((u-.5)*9,3+sin(a)*1.55,-.7);
    if(w===4)p.position.set((i%2?1:-1)*(3-u*2),4*l,-.5)
   }else p.position.set((i%2?1:-1)*(.45+1.12*u)+.21*sin(a),.12+l*(.42+.2*(x.i%4)),.36+sin(i))
  }
 }
 // World-space trails remain behind the moving player. A single pool per race bounds cost.
 function stepTrail(scene,c,dt,mv,visible){
  const x=get(c.look,2);if(!x||S.calm||!visible||mv<.33)return;
  const pool=scene.skyPool??=[];c.cloudDelay=(c.cloudDelay||0)-dt;if(c.cloudDelay>0)return;
  c.cloudDelay=S.less?.19:c.you?.086:.25;
  let p=pool.find(o=>!o.visible);
  if(!p){if(pool.length>=(S.less?8:22))return;p=sprite(x.motif);scene.add(p);pool.push(p)}
  if(p.motif!==x.motif){
   if(!textures.has(x.motif))sprite(x.motif,true);
   p.material.map=textures.get(x.motif);p.motif=x.motif
  }
  p.visible=true;p.age=0;p.seed=(c.cloudSeed=(c.cloudSeed||0)+1);p.kind=x.i;
  p.position.copy(c.o.root.position);p.position.y+=.13;p.position.x+=sin(p.seed*5)*.19
 }
 function fade(scene,dt){
  if(!scene.skyPool)return;
  for(const p of scene.skyPool)if(p.visible){
   const u=p.age+=dt*(1.1+p.kind%4*.12);
   if(u>=1){p.visible=false;continue}
   p.position.x+=dt*.42*sin(u*6+p.seed);
   p.position.y+=dt*(p.kind%3===0?1.3-2*u:.25+.18*(p.kind%4));
   p.material.opacity=1-u*u;p.material.rotation=.4*sin(p.seed+u*5);
   p.scale.setScalar((.31+.09*sin(p.seed*2))*(1-u*.63))
  }
 }
 function trophy(g,x){
  const T0=Pals.group(0,0,0,g),gold=Pals.mat('#ffc740'),rim=Pals.mat('#fff0a5'),base=Pals.mat(colors[x.motif][0]);
  const cup=(a,b,h,y,m)=>Pals.add(new T.CylinderGeometry(a,b,h,16),m,0,y,0,T0);
  cup(.34,.38,.16,.1,base);cup(.09,.19,.32,.32,gold);cup(.39,.13,.5,.71,gold);cup(.41,.4,.08,1,rim);
  for(const q of [-1,1])Pals.add(new T.TorusGeometry(.16,.044,6,14),gold,q*.33,.77,0,T0);
  const badge=sprite(x.motif);T0.add(badge);badge.position.set(0,.78,.34);badge.scale.setScalar(.3);
  return T0
 }
 function celebration(g,x,t,small=false){
  const cup=g.cup??=trophy(g,x);
  const k=S.calm?1:Math.min(1,Math.max(0,(t-.25)*1.7)),u=S.calm?0:t;
  cup.scale.setScalar((small?.76:1.08)*k*(1+.085*sin(k*PI)));
  cup.position.set(small?1.12:0,(small?.13:.19)+.06*sin(3*u),small?.42:1.47);
  cup.rotation.y=sin(u*(1.2+x.i*.05))*.6;
  stream(g,x,u,2);
  if(!small&&!g.chime&&t>.58){g.chime=true;Snd.play(['ding','pair','crown','cheer','win'][x.i%5])}
 }
 function lens(x,t){
  if(!x||S.calm)return [0,0,0];
  const u=Math.min(1,t/4.8),s=sin(PI*u);
  return [s*(x.i%2?1:-1)*(.105+.047*(x.i%5))*cos(u*PI*(1+Math.floor(x.i/5))),s*(x.i%3-1)*.84,-s*(.46+x.i%4*.22)]
 }
 function cheer(o,x,t){
  if(!x||S.calm)return;
  const a=sin(t*(4.2+x.i%4)),k=Math.min(1,t*1.5);
  o.head.rotation.z+=.16*a*k;
  o.arms[x.i%2].rotation.z+=(x.i%2?1:-1)*.36*a*k;
  o.root.position.y+=Math.max(0,a)*(.085+.04*(x.i%4))*k
 }
 return {decorate,tag,rest,stream,stepTrail,fade,celebration,lens,cheer}
})();
