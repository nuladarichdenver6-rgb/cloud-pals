const $=i=>document.getElementById(i),T=window.THREE,SNACK_PICS=['apple','cookie','donut','melon','ice','cupcake'];
// what the owner of the game has turned off for a while: 'item:h5', 'game:sumo', 'map:sumo/1'
const OFF=new Set(),isOff=id=>OFF.size>0&&OFF.has('item:'+id),gameOn=id=>!OFF.size||!OFF.has('game:'+id),mapOn=(id,i)=>!OFF.size||!OFF.has(`map:${id}/${i}`);
// ==== Models: every pal, hat, pet and cloud is built here ====
const Pals=(()=>{
 if(!T)return{};
 const col=c=>new T.Color(c).convertSRGBToLinear(),mat=(c,o)=>new T.MeshStandardMaterial({color:col(c),roughness:.75,...o});
 const HI=new T.SphereGeometry(1,40,28),LO=new T.SphereGeometry(1,14,10),XS=new T.SphereGeometry(1,8,6),MID=new T.SphereGeometry(1,22,14);
 let low=false;const seg=n=>low?Math.max(6,n>>1):n;
 const add=(g,m,x,y,z,to)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;to.add(o);return o};
 // Resolve size after stretching, so long features retain a smooth outline.
 const ball=(r,m,x,y,z,to,sx,sy,sz)=>Rig.round(r,m,x,y,z,to,sx,sy,sz);
 const group=(x,y,z,to)=>{const g=new T.Group();g.position.set(x,y,z);to&&to.add(g);return g};
 const DOT=new T.SphereGeometry(1,8,5);DOT.keep=true;const bit=(r,m,x,y,z,to,sx=1,sy=1,sz=1)=>{const o=add(DOT,m,x,y,z,to);o.scale.set(r*sx,r*sy,r*sz);return o};
 // Keep the outline of large zoo features, even on stretched markings.
 const detail=(r,m,x,y,z,to,sx=1,sy=1,sz=1)=>{
  const o=add(r<.1?XS:r<.55?LO:r*Math.max(sx,sy,sz)<.88?MID:HI,m,x,y,z,to);
  o.scale.set(r*sx,r*sy,r*sz);return o
 };
 const bodyDetail=(r,m,x,y,z,to,sx=1,sy=1,sz=1)=>{
  const o=add(r<.074?DOT:r<.105?XS:r<.18?Rig.shared("zooSmall",()=>new T.SphereGeometry(1,11,8)):r<.55?LO:r*Math.max(sx,sy,sz)<.88?MID:HI,m,x,y,z,to);
  o.scale.set(r*sx,r*sy,r*sz);return o
 };
 const orb=(r,m,x,y,z,to,sx=1,sy=1,sz=1)=>{const o=add(r<.2?XS:r<.55?LO:MID,m,x,y,z,to);o.scale.set(r*sx,r*sy,r*sz);return o};
 // Round caps scale with the stroke. Tiny whiskers and seams do not
 // need a pair of head-resolution spheres at every end.
 function cap(r,m,x,y,z,parent){
  if(r>=.12)return Rig.round(r,m,x,y,z,parent);
  const g=r<.046?DOT:r<.08||low?XS:LO;
  const o=add(g,m,x,y,z,parent);o.scale.setScalar(r);return o
 }
 function arc(r,w,m,x,y,z,to,flip){
  const o=add(new T.TorusGeometry(r,w,low?6:8,low?10:18,Math.PI),m,x,y,z,to);
  if(flip)o.rotation.z=Math.PI;
  for(const s of [-1,1])cap(w,m,s*r,0,0,o);
  o.castShadow=false;return o
 }
 function tube(pts,r,m,to){
  const path=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)));
  const rows=Math.min(seg(28),Math.max(low?7:12,(pts.length-1)*(low?3:5)));
  const sides=r<.065?(low?6:8):seg(12);
  const o=add(new T.TubeGeometry(path,rows,r,sides),m,0,0,0,to);
  cap(r,m,...pts[0],to);cap(r,m,...pts[pts.length-1],to);return o
 }
 // soft rounded triangle, used for ears and cones: wide base, round tip
 function petal(r,h,tip=.3){
  const points=[new T.Vector2(0,-r*.35)],R=r*tip;
  for(let i=0;i<=4;i++){
   points.push(new T.Vector2(r*Math.sin((.55+i*.1125)*Math.PI/2),-r*.3+i*r*.075))
  }
  const small=r<.18;
  const steps=small?(low?3:5):(low?5:8);
  for(let i=0;i<=steps;i++){
   const a=i/steps*Math.PI/2;
   points.push(new T.Vector2(Math.max(.0001,R*Math.cos(a)),h-R+R*Math.sin(a)))
  }
  return new T.LatheGeometry(points,small?(low?9:16):seg(30))
 }
 const shape=(id,d=.12)=>{const s=new T.Shape();if(id==='star')for(let i=0;i<10;i++){const r=i%2?.58:1,a=i*Math.PI/5;s[i?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r)}else{s.moveTo(0,-.9);s.bezierCurveTo(-1.6,.2,-.7,1.2,0,.45);s.bezierCurveTo(.7,1.2,1.6,.2,0,-.9)}return new T.ExtrudeGeometry(s,{depth:d,curveSegments:seg(14),bevelEnabled:true,bevelSize:.18,bevelThickness:.18,bevelSegments:low?2:3})};
 // every pal's own colours, scarf, tummy, body (wide, tall, deep) and head shape
 const KIN={
  bunny:['#ffe7cd','#ff8a9a','#fff6dd',[.9,1.05,.92],[.98,.92,.92],.95],kitty:['#ffc08a','#48b9a0','#fff0c4',[.88,1,.9],[1.07,.84,.92],.9],bear:['#b98468','#ffd98a','#f3d3a4',[1.16,1.02,1.1],[1.07,.9,.95],1.15],
  puppy:['#f6d6a2','#ff7f6e','#fff0c4',[1,1,1],[1,.9,.95],1],chick:['#ffe066','#4aa7e8','#fff3b8',[1.14,.9,1.12],[.95,.9,.92],1.12],axo:['#ff9fb4','#2fbfd0','#ffdfd8',[.88,1,.88],[1.15,.82,.9],.88],
  pig:['#ffb59c','#3fbf9b','#ffe0cc',[1.18,.96,1.14],[1.05,.88,.93],1.05],frog:['#9fdc68','#ff8a5c','#f0f7b0',[1.05,.86,1],[1.2,.8,.92],.92],croaks:['#27b89a','#ff6f61','#ffe7a3',[1.04,1.0,1],[1.14,.77,.89],1],koala:['#aebbc8','#ff7383','#e6ebe4',[1.02,.94,1.02],[1.1,.92,.92],1.05],
  fox:['#ff9c45','#3fbf9b','#fff0c4',[.86,1.08,.88],[1.05,.82,.95],.85],facet:['#ff9340','#7a4fb0','#fffdf8',[.9,1.1,.9],[1.05,.84,.95],.88],lion:['#ffcf6b','#4aa7e8','#fff0c4',[1.08,1.04,1.04],[1,.88,.93],1.1]};
 let HX=1.04,HY=.88,HZ=.93;const on=(x,y,out=0)=>[x,y,Math.sqrt(Math.max(0,1-(x/HX)**2-(y/HY)**2))*HZ+out];

 // Keep the original dimensions, palettes and sockets. Cache only fixed shapes,
 // never a player's materials, accessories or pose.
 const Rig=(()=>{
  const meshes=new Map();
  function shared(key,build){
   if(!meshes.has(key)){
    const g=build();g.keep=true;meshes.set(key,g)
   }
   return meshes.get(key)
  }
  const sphere=(w,h)=>shared(w+':'+h,()=>new T.SphereGeometry(1,w,h));
  function round(r,m,x,y,z,parent,sx=1,sy=1,sz=1){
   // Spend the segments on the silhouette, especially the tall ears and eyes.
   const size=r*Math.max(sx,sy,sz);
   const g=low?(size<.068?DOT:size<.16?XS:size<.29?sphere(10,7):size<.36?sphere(12,8):LO)
    :size>.8?HI:size>.44?sphere(28,18):size>.2?MID:size>.12?sphere(16,11):size>.07?LO:size>.04?sphere(10,7):XS;
   const mesh=add(g,m,x,y,z,parent);mesh.scale.set(r*sx,r*sy,r*sz);return mesh
  }
  function bodyRound(r,m,x,y,z,parent,sx=1,sy=1,sz=1){
   // Spend the segments on the silhouette, especially the tall ears and eyes.
   const size=r*Math.max(sx,sy,sz);
   const g=low?(size<.068?sphere(6,4):size<.16?DOT:size<.29?sphere(9,6):size<.36?sphere(11,7):LO)
    :size>.8?HI:size>.44?sphere(26,17):size>.2?sphere(20,13):size>.12?sphere(14,10):size>.07?sphere(11,8):size>.04?XS:DOT;
   const mesh=add(g,m,x,y,z,parent);mesh.scale.set(r*sx,r*sy,r*sz);return mesh
  }
  // Collapse fixed, same-material details into one indexed mesh per joint.
  // Preserve the glossy eyes and unlit highlights as separate materials.
  function join(key,parent,parts){
   const geometry=shared(key,()=>{
    const pos=[],nor=[],index=[],n=new T.Vector3(),normal=new T.Matrix3();
    for(const part of parts){
     part.updateMatrix();normal.getNormalMatrix(part.matrix);
     const {attributes:a,index:ix}=part.geometry,base=pos.length/3;
     for(let i=0;i<a.position.count;i++){
      n.fromBufferAttribute(a.position,i).applyMatrix4(part.matrix);pos.push(n.x,n.y,n.z);
      n.fromBufferAttribute(a.normal,i).applyNormalMatrix(normal);nor.push(n.x,n.y,n.z)
     }
     for(let i=0;i<ix.count;i++)index.push(base+ix.getX(i))
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setIndex(index);
    return g
   });
   for(const p of parts)parent.remove(p);
   return add(geometry,parts[0].material,0,0,0,parent)
  }
  // Cut the pink oval and fur from the same ellipsoid. They meet at one
  // matching latitude, so there is no mesh intersection as the tip flexes.
  function ear(g,fur,pink){
   const seam=.46, slices=low?14:32;
   for(const lining of [false,true]){
    const geo=shared((lining?'lining':'ear')+slices,()=>{
     const rings=lining?(low?2:4):(low?8:16);
     const start=lining?0:seam,end=lining?seam:Math.PI;
     const pos=[],nor=[],flex=[],normals=[],indices=[],n=new T.Vector3();
     for(let row=0;row<=rings;row++){
      const a=start+(end-start)*row/rings,r=Math.sin(a),z=Math.cos(a);
      for(let j=0;j<slices;j++){
       const angle=2*Math.PI*j/slices,x=r*Math.cos(angle),y=r*Math.sin(angle);
       const h=Math.max(0,.30+.648*y);
       pos.push(.24*x,.55+.648*y,.18*z);
       n.set(x/.24,y/.648,z/.18).normalize();nor.push(n.x,n.y,n.z);
       if(!low){
        flex.push(.24*x,.55+.648*y,.18*z+.18*h*h);
        n.y-=.36*h*n.z;n.normalize();normals.push(n.x,n.y,n.z)
       }
       if(row<rings){
        const i=row*slices+j,k=row*slices+(j+1)%slices;
        if(row||!lining)indices.push(i,i+slices,k);
        if(row+1<rings||lining)indices.push(k,i+slices,k+slices)
       }
      }
     }
     const geo=new T.BufferGeometry();
     geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
     geo.setAttribute('normal',new T.Float32BufferAttribute(nor,3));geo.setIndex(indices);
     if(!low){
      geo.morphAttributes.position=[new T.Float32BufferAttribute(flex,3)];
      geo.morphAttributes.normal=[new T.Float32BufferAttribute(normals,3)]
     }
     return geo
    });
    const color=lining?pink:fur,m=low?color:color.clone();
    if(!low)m.morphTargets=m.morphNormals=true;
    add(geo,m,0,0,0,g)
   }
  }
  const pulse=(t,center,width)=>{const x=(t-center)/width;return Math.abs(x)<1?(1-x*x)**3:0};
  // Keep the rig local to each pal. Only meshes are shared between instances.
  const baseAnimals={kitty:'Cat',bear:'Bear',puppy:'Puppy',chick:'Chick',axo:'Axolotl',pig:'Pig',frog:'Frog',croaks:'Mr. Croaks',koala:'Koala',fox:'Fox',facet:'Fox',lion:'Lion'};
  const names={wing:'Wing flutter',swim:'Happy paddle',glide:'Float and spin',hoof:'Happy prance',heavy:'Big stomp',wheel:'Victory roll',spring:'Spring jump',paw:'Play bow'};
  function profile(kind){
   const z=Zoo.def[kind],animal=z?.animal||baseAnimals[kind]||kind;
   const type=z?.paw==='wheel'?'wheel':z?.arm==='wing'||animal==='Chick'?'wing':
    z?.paw==='none'?'glide':z?.arm==='flip'||z?.paw==='web'||animal==='Axolotl'?'swim':
    z?.paw==='hoof'?'hoof':/^(Bear|Panda|Elephant|Mammoth|Hippo|Rhino|Longneck|T-rex|Stegosaurus|Yak|Koala|Capybara)$/.test(animal)?'heavy':
    /^(Frog|Mr. Croaks|Rabbit|Moon hare|Kangaroo)$/.test(animal)?'spring':'paw';
   return {animal,type}
  }
  const moveName=kind=>names[profile(kind).type];
  function init(o,knot,compact){
   const {animal,type}=profile(o.kind);
   const floppy=animal==='Puppy'||animal==='Corgi';
   const earGain=/^(frog|croaks)$/.test(o.kind)?0:floppy?1.14:animal==='Axolotl'?.78:type==='heavy'?.37:.58;
   const wag=floppy?.52:/^(Fox|Cat|Wolf|Lion|Tiger|Red panda)$/.test(animal)?.31:type==='swim'?.23:.12;
   const ends=compact?[]:knot.children.slice(1);
   for(const e of ends)e.rest=e.rotation.z;
   o.rig={animal,type,knot,ends,compact,earGain,floppy,wag,time:0,roll:0,drag:0,spread:0,pace:0,tailSwing:0};
   if(o.kind==='bunny')o.rig.earGain=1
  }
  function follow(o,t,run,lag,breath,k,calm){
   const r=o.rig;
   r.pace+=(run-r.pace)*k;
   if(o.tail&&o.tail.visible){
    const rate=r.floppy?8:r.type==='heavy'?2.3:4;
    o.tail.rotation.y=calm?0:r.wag*(1+.33*r.pace)*Math.sin(rate*t)+r.tailSwing;
    r.tailSwing=0;
    o.tail.rotation.x=.065*breath-.29*r.drag
   }
   if(!r.earGain)return;
   for(let i=0;i<o.ears.length;i++){
    const e=o.ears[i],p=i*.23,cycle=(t+p)%5.8;
    const twitch=(pulse(cycle,1.83,.18)-.48*pulse(cycle,2.04,.21))*(1-r.pace);
    const swing=calm?0:Math.sin(t*2.4+p)*.04+.064*r.pace*Math.sin(t*10-p);
    const flow=r.animal==='Axolotl'&&!calm?.082*Math.sin(t*3-i%3*.86):0;
    const drag=r.floppy?-r.drag:r.drag;
    e.rotation.z=e.r+r.earGain*(swing-lag*.4+flow-e.s*(twitch*.16+r.spread+.1*drag));
    e.rotation.x=r.earGain*(-drag+.05*breath+.09*twitch)+(calm?0:e.flick||0);
    e.flick=0
   }
  }
  // A short performance in the Moves panel, driven entirely by local pose time.
  function play(o,t,calm){
   const type=o.rig.type,env=ease(t/.32)*ease((2.8-t)/.48);
   const beat=type==='heavy'?2:type==='wing'||type==='swim'?4:3;
   const a=t*Math.PI*beat/2.8,lift=Math.sin(a)**2,step=Math.sin(a);
   const amount=env*(calm?0:1);
   const height=type==='spring'?.69:type==='wing'?.43:type==='heavy'?.18:type==='wheel'?0:.29;
   const float=type==='glide'||type==='swim'||type==='wing';
   const dip=pulse(t,.4,.34)+pulse(t,2.28,.28);
   const sq=(.09*dip-.046*lift)*amount;
   o.root.scale.x*=1+sq*.5;o.root.scale.z*=1+sq*.5;o.root.scale.y*=1-sq;
   o.root.position.y+=height*(float?.7+.3*lift:lift)*amount;
   o.root.position.x+=(type==='wheel'?.54:.16)*step*amount;
   if((type==='glide'||type==='wheel')&&!calm)o.root.rotation.y+=2*Math.PI*ease((t-.5)/1.8);
   o.pivot.rotation.z+=step*.12*amount;
   o.pivot.rotation.x+=(type==='paw'?.37*dip:.12*dip)*amount;
   o.head.rotation.z+=.14*env*Math.cos(a);
   o.head.rotation.x+=(.12*dip-.14*lift)*amount;
   o.rig.spread=.17*lift*amount;
   for(let i=0;i<2;i++){
    const s=i?1:-1;
    o.arms[i].rotation.z+=s*(.2*env+(float?1.05+.65*Math.sin(2*a):.87*lift)*amount);
    o.arms[i].rotation.x-=(type==='swim'?Math.cos(2*a):.42*dip)*amount;
    o.legs[i].rotation.x+=s*step*(type==='hoof'?1.06:.58)*amount
   }
   if(!calm&&t>1.16&&t<1.99)for(const [eye,lid]of o.lids){eye.visible=false;lid.visible=true;lid.rotation.z=0}
   return height*Math.sin(2*a)*Math.PI*beat/2.8*amount
  }
  function sway(o,time,speed,vy,calm){
   const r=o.rig;
   if(r.compact&&!o.ears.length&&!o.tail)return;
   const t=calm?0:time,dt=t-r.time;
   // Time-based damping keeps the same response at different frame rates.
   const k=dt<0||dt>.25||calm?1:1-Math.exp(-dt*14);
   const run=calm?0:Math.min(1,speed||0), lift=calm?0:Math.max(-1,Math.min(1,(vy||0)/7));
   const tilt=calm?0:o.head.rotation.z;
   r.time=t;r.roll+=(tilt-r.roll)*k;r.drag+=(run*.36+lift*.32-r.drag)*k;
   const breath=Math.sin(2.4*t),lag=tilt-r.roll;
   if(!o.bunny)follow(o,t,run,lag,breath,k,calm);
   else for(let i=0;i<o.ears.length;i++){
    const e=o.ears[i],u=(t+i*.22)%5.8;
    const twitch=(pulse(u,1.83,.17)-.48*pulse(u,2.04,.21))*(1-run);
    const swing=calm?0:Math.sin(t*2.4+i*.48)*.039+.045*run*Math.sin(t*10+i*.3);
    e.rotation.z=e.r+swing-lag*.48-e.s*(twitch*.14+r.spread+.1*r.drag);
    e.rotation.x=-r.drag+.045*breath+.07*twitch;
    if(!r.compact){
     const bend=calm?0:.22+.17*Math.sin(2.4*t-.9+i*.32)+.31*twitch+.23*(lift-r.drag);
     for(const mesh of e.children)if(mesh.morphTargetInfluences)mesh.morphTargetInfluences[0]=bend
    }
   }
   r.spread=0;
   if(r.compact)return;
   const u=t%5.7,blink=Math.max(pulse(u,2.5,.119),pulse(u,4.94,.12),.8*pulse(u,5.2,.11));
   for(const [eye] of o.lids){
    eye.scale.y=1-.96*blink;eye.scale.x=1+.044*blink;
    eye.position.y=-.019*blink
   }
   const sniff=pulse(t%4.6,1.5,.45)*Math.sin(t*28);
   if(r.nose)r.nose.position.y=-.2+sniff*.012;
   r.knot.rotation.z=.055*breath+.18*(lift-r.drag);
   r.knot.rotation.x=.12*run+.22*Math.abs(lift-r.drag);
   for(const tip of r.ends)tip.rotation.z=tip.rest+(calm?0:.065*Math.sin(t*2.4+tip.rest)+.13*lift);
  }
  // Shape the stride in visual space. Contacts, speed and hitboxes stay unchanged.
  function bound(o,stride,mv,scale){
   const lift=stride*stride;
   o.root.position.y+=(lift-Math.abs(stride))*.15*mv*scale;
   o.head.rotation.x+=(.085-.14*lift)*mv;
   o.head.rotation.z-=.046*stride*mv;
   o.pivot.rotation.x+=.085*(1-lift)*mv;
   o.bunny.spread=.082*(1-lift)*mv;
   for(let i=0;i<2;i++){
    const a=o.arms[i].rotation;
    a.x*=.72;
    a.z+=(i?1:-1)*(.08+.21*lift)*mv;
    o.legs[i].rotation.x-=.22*lift*mv
   }
  }
  // Reach around the cheeks instead of burying the waving paw in the head.
  function wave(o,t,w){
   const arm=o.arms[1], swing=Math.sin(11*t);
   arm.position.z=o.rig.armZ+.22*w;
   arm.scale.y=o.rig.armScale*(1+.18*w);
   arm.rotation.z+=(1.37+.38*swing-.3)*w;
   arm.rotation.x+=.33*w;
   arm.rotation.y-=.35*w;
   o.pivot.rotation.z+=.065*w
  }
  const ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
  // Two bounds, a softer rebound and a little head tilt. Time is in seconds.
  // Pose offsets are layered onto the current emote, never onto the physics body.
  function hop(o,t,calm){
   const first=t<.94,local=t-(first?.26:1.10),duration=first?.56:.70;
   const u=Math.min(1,Math.max(0,local/duration)),rise=4*u*(1-u);
   const push=pulse(t,.17,.156)+pulse(t,.895,.175)+.8*pulse(t,1.875,.16);
   const settle=pulse(t,2.08,.16),v=calm?0:1;
   const sq=(.125*push-.055*rise-.024*settle)*v;
   const arc=rise*(first?.54:.85),s=first?1:-1;
   const drift=ease((t-.21)/.67)-ease((t-1.06)/.78);
   const joy=ease((t-1.1)/.19)*(1-ease((t-1.77)/.18));
   o.root.scale.x*=1+sq*.55;o.root.scale.y*=1-sq;o.root.scale.z*=1+sq*.55;
   o.root.position.x+=.42*drift*v;o.root.position.y+=arc*v;
   o.pivot.rotation.z-=s*.12*rise*v;
   o.head.rotation.x+=(.18*push-.11*rise)*v;
   o.head.rotation.z+=.16*pulse(t,2.32,.45)+s*.1*rise*v;
   o.bunny.spread=(.25*push+.16*rise)*v;
   for(let i=0;i<2;i++){
    const side=i?1:-1;
    o.arms[i].rotation.z+=side*((1+.28*side*s)*rise*v+.16*joy);
    o.arms[i].rotation.x-=.34*push*v;
    o.legs[i].rotation.x+=(side*s*.72+.25)*rise*v;
    o.legs[i].rotation.z+=side*.18*rise*v
   }
   if(joy>.4)for(const [eye,lid]of o.lids){eye.visible=false;lid.visible=true;lid.rotation.z=0}
   return (first?.54:.85)*4*(1-2*u)/duration*ease(rise*4)*v
  }
  return {round,bodyRound,join,ear,sway,shared,hop,wave,bound,init,moveName,play}
 })();

 // A complete tapered lid shares one buffer, including its rounded ends.
 function eyelid(parent,m,sleep=false,cheer=false){
  const g=Rig.shared('lid'+low+cheer,()=>{
   const pts=[],steps=low?8:16;
   for(let i=0;i<=steps;i++){
    const x=2*i/steps-1;
    pts.push(new T.Vector3(.148*x,(cheer?.16:.116)*(1-x*x),-.016*x*x))
   }
   const curve=new T.CatmullRomCurve3(pts),n=low?6:9;
   const geo=new T.TubeGeometry(curve,steps,.041,n);
   const p=geo.attributes.position;
   for(let i=0;i<=steps;i++){
    const centre=curve.getPointAt(i/steps);
    const r=.12+.88*Math.min(1,Math.sin(Math.PI*i/steps)*2.4)**.55;
    for(let j=0;j<=n;j++){
     const k=i*(n+1)+j;
     p.setXYZ(k,centre.x+(p.getX(k)-centre.x)*r,centre.y+(p.getY(k)-centre.y)*r,centre.z+(p.getZ(k)-centre.z)*r)
    }
   }
   geo.computeVertexNormals();return geo
  });
  const arc=add(g,m,0,sleep?.054:-.054,.056,parent);
  arc.rotation.z=sleep?Math.PI:0;arc.castShadow=false;return arc
 }
 function iris(parent,kind,tint,dark,white){
  const dot=kind==='dots',k=dot?.62:1;
  Rig.round(.2*k,dark,0,0,0,parent,.92,1.2,.42);
  if(tint){
   Rig.round(.144*k,mat(tint,{roughness:.25}),0,-.049*k,.036*k,parent,.95,1.1,.42);
   Rig.round(.107*k,dark,0,.012*k,.065*k,parent,.96,1.19,.37)
  }
  if(dot){Rig.round(.034,white,-.035,.053,.06,parent,1,1,.4);return}
  const special=kind==='adoring'||kind==='twinkle';
  if(special){
   const icon=kind==='adoring'?'heart':'star';
   const emblem=Rig.shared('glint'+icon+low,()=>shape(icon,.04));
   add(emblem,white,-.045,.063,.106,parent).scale.set(.079,.079,.024)
  }else Rig.round(.072,white,-.058,.097,.089,parent,1,1.1,.4);
  Rig.round(.036,white,.065,-.08,.097,parent,1,1,.4);
  Rig.round(.019,white,.078,.06,.099,parent,1,1,.4);
  if(!low&&!special)Rig.join('shine',parent,parent.children.slice(-3))
 }
 // Cheeks and the tummy patch are stationary ellipsoids on the same
 // bone as their backing surface. Drop only triangles fully behind it.
 function trimPatch(patch,body){
  const src=patch.geometry,offset=patch.position.clone().sub(body.position).divide(body.scale);
  const scale=patch.scale.clone().divide(body.scale);
  const key=['patch',src.id,...offset.toArray(),...scale.toArray()].join(':');
  patch.geometry=Rig.shared(key,()=>{
   const p=src.attributes.position,idx=src.index.array;
   const inside=new Uint8Array(p.count),v=new T.Vector3();
   // Leave clearance even for the coarsest race body (14 by 10).
   for(let i=0;i<p.count;i++){
    v.fromBufferAttribute(p,i).multiply(scale).add(offset);
    inside[i]=v.lengthSq()<.95*.95
   }
   const remap=new Map(),index=[],pos=[],normal=[],uv=[];
   function use(i){
    if(!remap.has(i)){
     remap.set(i,remap.size);
     pos.push(p.getX(i),p.getY(i),p.getZ(i));
     const n=src.attributes.normal,u=src.attributes.uv;
     normal.push(n.getX(i),n.getY(i),n.getZ(i));uv.push(u.getX(i),u.getY(i))
    }
    return remap.get(i)
   }
   for(let i=0;i<idx.length;i+=3){
    const a=idx[i],b=idx[i+1],c=idx[i+2];
    if(!(inside[a]&&inside[b]&&inside[c]))index.push(use(a),use(b),use(c))
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
   g.setAttribute('normal',new T.Float32BufferAttribute(normal,3));
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   g.setIndex(index);return g
  })
 }
 // Dot uses the guide's original shell, spiral, eyes and face. The empty
 // limb anchors keep existing pose and held-object code compatible.
 function dotPal(compact){
  const root=group(0,0,0),pivot=group(0,1.15,0,root),me=group(0,-1.15,0,pivot);
  const head=group(0,1.35,0,me),body=group(-.22,-.98,0,head);
  body.scale.setScalar(3.7);
  body.rotation.y=-.46;
  Frog.snail(body);
  const anchors=(y,x)=>[-1,1].map(s=>{
   const g=group(s*x,y,.08,me);g.s=s;return g
  });
  const o={root,pivot,me,head,arms:anchors(.8,.58),legs:anchors(.22,.34),
   kind:'dot',ears:[],earAt:[],lids:[],top:2.6,tail:group(0,0,0,me)};
  Rig.init(o,group(0,0,0,me),compact);
  o.rig.armZ=.08;o.rig.armScale=1;
  if(!compact)pack(body);
  return o
 }
 function make(L,opt={}){
  if(L.pal==='dot')return dotPal(!!opt.low);
  if(OFF.size&&!make.raw){L={...L};for(const k in L)if(isOff(L[k]))L[k]=START[k]||EMPTY[k]}
  low=!!opt.low;const NO={v:'none'},KD=byId(L.pal).v,WN=[L.hat,L.back,L.held,L.specs,L.shoes,L.suit].map(i=>byId(i)||NO),PT=WN.some(x=>x.mk&&(x.mk.y||x.mk.z))?Parts.plan(...WN):{H:WN[0],K:WN[1],HE:WN[2],G:WN[3],SH:WN[4],SU:WN[5],more:[],list:[]},CR=KD==='croaks',FX=KD==='facet',P=CR?'frog':FX?'fox':KD,KN=KIN[KD],C=byId(L.outfit)||{v:null},H=PT.H,EY=byId(L.eyes)||byId('e0'),E=FX?'big':EY.v,G=PT.G,K=PT.K,SU=PT.SU,SH=PT.SH,HE=PT.HE,h=H.v,Z=Zoo.def[P],long=Z?!!Z.long:P==='fox'||P==='kitty'||P==='lion';
  [HX,HY,HZ]=KN[4];const [bw,bh,bd]=KN[3],kx=HX/1.04,ky=HY/.88,dz=HZ-.93,big=!['none','bow','flower','sprout','phones',...Gear.tiny].includes(h)&&!(h==='halo'&&P!=='bunny')||P==='frog'&&!['none','phones'].includes(h)||P==='bunny'&&h==='sprout'||!!PT.cover,ph=h==='phones';
  const KP=byId(L.pal),MK=KP&&KP.mk,dye=PalStudio.get(L,3)?.tint,furC=dye?.[0]||MK&&MK.c[0]||C.v||KN[0],fur=mat(furC),pale=mat(KN[2]),scarf=mat(dye?.[1]||MK&&MK.c[1]||(C.v?C.w:KN[1])),dark=mat('#3d2114',{roughness:.15}),white=new T.MeshBasicMaterial({color:0xffffff}),blush=mat('#ff8f9c',{roughness:1}),pink=mat('#ff9fb2'),orange=mat('#ff9f43'),brown=mat(P==='lion'?'#cf7f42':'#b5774a'),gold=mat('#ffc445',{roughness:.35});
  // Tint cheeks, paw pads and lining from the chosen dyes, keeping species markings.
  if(C.v&&!MK){
   pale.color.lerp(fur.color,.085);pink.color.lerp(scarf.color,.12);
   blush.color.lerp(fur.color,.09);scarf.roughness=.86;fur.roughness=.87
  }
  const root=group(0,0,0),pivot=group(0,1.15,0,root),me=group(0,-1.15,0,pivot),o={root,pivot,me,ears:[],lids:[],kind:FX?'fox':KD};
  // The same original silhouettes and markings feed portraits, previews and races.
  const custom=MK||WN.some(x=>x.mk);
  const bunny=L.pal==='s0',round=custom?Rig.round:Rig.bodyRound;
  // body: one smooth bean with a tummy patch that sits flush
  const torso=round(.63,fur,0,.63*bh,0,me,bw,bh,.92*bd);
  const tummy=round(.44,pale,0,.57*bh,.235*bd,me,bw,1.04*bh,.88*bd);
  if(!custom)trimPatch(tummy,torso);
  const X={low,seg,add,ball,round,detail:custom?detail:bodyDetail,orb,bit,group,tube,arc,petal,shape,mat,col,on,o,me,P,shared:Rig.shared,HX,HY,HZ,kx,ky,dz,bw,bh,bd,armK:KN[5],furC,dark,gold,pink,fur,pale,scarf,K:K.v,noSuit:SU.v==='none',sw:SU.w||'#ff9f86',hw:HE.w||'#ff9f86'};
  if(Z){Zoo.start(X,Z);Zoo.limbs(o)}else{
  o.legs=[-1,1].map(s=>{const g=group(s*.3*bw,.24,.06,me);round(.24,P==='chick'?orange:fur,0,-.06,.08,g,1,.74,1.3);if(CR){if(SH.v==='none')for(const x of[-.14,0,.14])round(.085,fur,x,-.15,.35-Math.abs(x)*.4,g)}else if(P!=='chick'){round(.075,pink,0,-.1,.37,g,1.25,.8,.35);for(const x of[-.1,0,.1])round(.034,pink,x,-.005+(x?-.012:0),.372,g,1,1,.5)}if(bunny&&!low)Rig.join('pads',g,g.children.slice(1));return g});
  o.arms=[-1,1].map(s=>{const g=group(s*.46*bw,.88*bh,.05,me),q=KN[5];const a=round(.175*q,fur,s*.1,-.17,.05,g,P==='chick'?.75:.95,1.65,P==='chick'?1.35:1);a.rotation.z=s*.3;g.s=s;return g})}
  // scarf wraps the neck and hides the join
  const ny=1.02*bh,sc=add(Rig.shared(low?'scarfL':'scarf',()=>new T.TorusGeometry(.46,.135,seg(12),seg(36))),scarf,0,ny,.02,me);sc.rotation.x=Math.PI/2;sc.scale.set(1.04*Math.sqrt(bw),.98*Math.sqrt(bd),.95);
  const kn=group(.2,ny-.06,.5*Math.sqrt(bd),me);round(.12,scarf,0,0,0,kn,1,.9,.8);for(const [x,r] of[[-.06,-.22],[.07,.28]])round(.1,scarf,x,-.17,.02,kn,.85,1.75,.45).rotation.z=r;if(Z&&Z.bare&&SU.v==='none'||SU.v==='sircoat')sc.visible=kn.visible=false;
  Rig.init(o,kn,low);
  if(bunny)o.bunny=o.rig;
  // the newest pieces of a part go in a group of their own, so a made thing can be painted
  const dressNew=(to,n,x)=>{const q=new T.Group(),l=to.children.slice(n);to.add(q);for(const c of l)q.add(c);Craft.dress(q,x,low)};
  // Collect only newly added geometry, before building the next body part.
  const wear=!low&&!custom&&WN.some(x=>x.v!=='none')?[]:null;
  const capture=bone=>{
   const first=bone.children.length;
   return ()=>wear.push(...bone.children.slice(first))
  };
  const bodyItems=wear&&[me,...o.arms,...o.legs].map(capture);
  X.socket=(node,type,side)=>socket(o,node,type,side);
  if(custom)delete X.shared;
  X.ball=wardrobeDetail;
  // everything an item needs to fit this pal
  if(Gear.shoes[SH.v])o.legs.forEach((g,i)=>{const n=g.children.length;Gear.shoes[SH.v](X,g,mat(SH.w),i?1:-1);if(SH.mk)dressNew(g,n,SH)});
  if(Gear.suit[SU.v]){Gear.suitTools(X);Gear.suit[SU.v](X)}
  if(HE.z){o.hold=group(0,0,0,me);const g=group(0,0,0,o.hold);g.made=1;Craft.shapes(g,HE.z,low);if(HE.mk){if(HE.mk.h)Craft.mater(g,HE.mk.h);g.mv=HE.mk.q||''}}else if(Gear.held[HE.v]){o.hold=group(0,0,0,me);const g=group(0,0,0,o.hold);Gear.held[HE.v](X,g,mat(HE.w));if(HE.mk)Craft.dress(g,HE,low)}
  if(wear)for(const collect of bodyItems)collect();
  X.ball=ball;
  // tails (long ones swing to the side when something is worn on the back)
  const tail=o.tail=group(0,.42*bh,-.5*bd,me);if(long&&K.v!=='none'&&K.v!=='balloon'){tail.position.set(.42*bw,.34,-.16);tail.scale.setScalar(.85)}
  if(P==='bunny')round(.23,pale,0,0,-.06,tail);else if(P==='bear'||P==='koala')round(.16,fur,0,0,-.02,tail);else if(P==='chick')for(const [r,y,z] of[[.17,.02,-.04],[.12,.16,-.1]])round(r,fur,0,y,z,tail,1,1.1,1);
  else if(P==='pig')tube([[0,0,.05],[.02,.02,-.1],[.11,.08,-.16],[.06,.18,-.15],[-.04,.12,-.16],[.03,.05,-.24]],.035,pink,tail);
  else if(P==='axo'){round(.2,fur,0,0,-.22,tail,.55,.95,2)}
  else if(P==='fox'){tube([[0,-.02,.1],[.16,0,-.2],[.42,.16,-.32],[.58,.42,-.3]],.17,fur,tail);round(.24,fur,.44,.22,-.31,tail,1,1.25,1).rotation.z=-.6;round(.19,pale,.6,.5,-.3,tail,.95,1.3,.95).rotation.z=-.35}
  else if(P==='lion'){tube([[0,0,.08],[.1,0,-.2],[.36,.12,-.28],[.5,.4,-.24]],.06,fur,tail);round(.15,brown,.52,.5,-.24,tail,1,1.25,1)}
  else if(P==='kitty')tube([[0,-.02,.1],[.14,0,-.22],[.42,.08,-.28],[.54,.36,-.24],[.44,.62,-.2]],.085,fur,tail);
  else if(P==='puppy')tube([[0,0,.08],[.04,.1,-.14],[.08,.3,-.2]],.08,fur,tail);
  if(!long&&!(Z&&Z.keepTail)&&!['none','balloon','wings','candyw','butter','guitar'].includes(K.v))tail.visible=false;
  // head: big, wide and squishy, with full cheeks
  const nk=Z&&Z.neck||0,head=o.head=group(0,ny+.74*ky+nk,0,me);if(nk){const q=add(new T.CylinderGeometry(.27,.36,nk+.7,seg(28)),fur,0,ny+.12+nk/2,0,me)}o.top=head.position.y+HY;
  const skull=round(1,fur,0,0,0,head,HX,HY,HZ);
  for(const side of [-1,1]){
   const cheek=round(.42,fur,side*.56*kx,-.3*ky,.22,head,1,.88,1);
   if(!custom&&(!bunny||low))trimPatch(cheek,skull)
  }
  if(bunny&&!low)Rig.join('head',head,head.children.slice());
  // ears step aside for hats and headphones: [x, y, z, tilt] normally, with a hat, with headphones
  const EAR={bunny:[[.4,.6,-.05,.2],[.8,.34,-.14,2.5],[.4,.6,-.36,.2]],kitty:[[.6,.5,0,.44],[.88,.24,-.05,.95],[.6,.52,-.36,.44]],fox:[[.58,.5,0,.34],[.88,.22,-.05,.9],[.58,.52,-.36,.34]],bear:[[.64,.6,0,.3],[.9,.3,-.05,.7],[.64,.62,-.36,.3]],lion:[[.64,.6,.12,.3],[.93,.3,.14,.7],[.6,.62,-.2,.3]],
   koala:[[.86,.42,-.05,.5],[1.05,.1,-.05,.6],[.72,.62,-.42,.5]],pig:[[.52,.62,.12,.42],[.86,.28,.05,.9],[.52,.62,-.32,.42]],puppy:[[.72,.5,-.02,.1],[.86,.24,-.04,.16],[.74,.46,-.5,.1]],frog:CR?[[.49,.76,.17,0],[.6,.66,.42,0],[.53,.78,.32,0]]:[[.48,.76,.16,0],[.66,.62,.42,0],[.52,.76,.3,0]]}[P],EP=EAR&&EAR[big?1:ph?2:0];
  const ear=(s,x,y,z,r)=>{const g=group(s*x*kx,y*ky,z,head);g.rotation.z=-s*r;g.s=s;g.r=-s*r;g.part='ear';o.ears.push(g);return g};
  if(P==='lion')for(let i=0;i<18;i++){const a=i/18*Math.PI*2+.1,u=Math.sin(a),c=Math.abs(Math.cos(a));if(big&&u>.55)continue;const tuck=ph&&u>-.75;const b=round(tuck?.27:.3,brown,Math.cos(a)*(tuck?.86:.94),u*(tuck?.78:.84),tuck?-.48:-.24,head,1,1,.95);b.part='ear'}
  if(P==='lion'&&(big||ph))round(.86,brown,0,-.06,-.36,head,1,.92,.7);
  for(const s of[-1,1]){const g=EP&&ear(s,...EP);
   if(bunny)Rig.ear(g,fur,pink);else if(P==='bunny'){round(.24,fur,0,.55,0,g,1,2.7,.75);round(.15,pink,0,.56,.098,g,1,2.7,.6)}
   if(P==='kitty'){add(petal(.36,.62,.32),fur,0,0,0,g).scale.z=.65;add(petal(.23,.42,.32),pink,0,.03,.13,g).scale.z=.5;for(const [y,r] of[[-.12,.16],[-.24,-.04]]){const w=round(.17,dark,s*1.0*kx,y,.42,head,1,.075,.075);w.rotation.set(0,-s*.35,s*r)}}
   if(P==='fox'){add(petal(.38,.8,.26),fur,0,0,0,g).scale.z=.6;add(petal(.24,.54,.28),pale,0,.03,.135,g).scale.z=.5;round(.4,pale,s*.52*kx,-.33*ky,.33+dz,head,1,.8,.95);if(FX){const br=mat('#5a3322');const pp=[],R=.0988;for(let i=0;i<=4;i++){const y=.36+i*.0853;pp.push([.38-.2812*y/.7012,y])}for(let i=1;i<=8;i++){const a=i/8*Math.PI/2;pp.push([Math.max(.0001,R*Math.cos(a)),.7012+R*Math.sin(a)])}const tp=add(new T.LatheGeometry(pp.map(q=>new T.Vector2(q[0]*1.045+.004,q[1]+.006)),seg(30)),br,0,0,0,g);tp.scale.z=.615;if(s>0){const q=group(.17,.2,.17,g);q.rotation.y=.25;const r=add(new T.TorusGeometry(.085,.022,8,20),gold,0,0,0,q);r.castShadow=false;const d=add(new T.SphereGeometry(.082,8,5),mat('#bfeeff',{roughness:.05,emissive:col('#5cc8ea'),emissiveIntensity:.35,flatShading:true}),0,0,.02,q);d.scale.z=.7;round(.022,white,-.03,.035,.075,q)}}}
   if(P==='bear'||P==='lion'){round(.31,fur,0,.04,0,g,1,1,.65);round(.19,pink,0,.05,.13,g,1,1,.5)}
   if(P==='koala'){round(.42,fur,0,.02,0,g,1,1,.55);round(.28,pink,0,.02,.15,g,1,1,.5)}
   if(P==='pig'){const e=add(petal(.29,.44,.4),fur,0,.02,0,g);e.scale.z=.6;e.rotation.x=.45;const i=add(petal(.18,.29,.4),pink,0,.05,.1,g);i.scale.z=.5;i.rotation.x=.45}
   // thick, heavy ears that hang from the top of the head
   if(P==='puppy'){round(.25,brown,s*.03,-.02,0,g,1,.9,.95);round(.3,brown,s*.17,-.3,.03,g,.86,1.35,.95).rotation.z=s*.28;round(.31,brown,s*.25,-.62,.06,g,.84,1.15,.95);round(.17,pink,s*.27,-.62,.27,g,.8,1.2,.55).rotation.y=s*.2}
   if(P==='axo')for(let i=0;i<3;i++){const g=ear(s,.84,(big?.12:.34)-i*.28,ph?-.52:-.08,1.0+i*.42);round(.12,pink,0,.26,0,g,.85,2.9,.75);round(.13,pink,0,.52,0,g);for(const k of[-1,1])round(.07,pink,k*.09,.34,0,g)}
   if(P==='frog'){round(.37,fur,0,0,0,g);round(.3,fur,-s*.04,-.24,-.02,g,1.1,1,1)}
  }
  const face0=head.children.length;if(P==='chick'&&!big)for(const [x,r,h] of[[-.13,.45,1.7],[0,0,2.2],[.13,-.45,1.7]])round(.1,fur,x,.9*ky,0,head,.9,h,.9).rotation.z=r;
  if(Z){X.ear=ear;X.head=head;Zoo.build(head,tail,big,ph)}
  // face
  const spot=s=>P==='frog'?[s*(EP[0]*kx+.01),EP[1]*ky+.07,EP[2]+.315]:on(s*.43,-.08,-.01),yaw=s=>P==='frog'?s*.12:s*.42;
  for(const s of[-1,1]){const g=group(...spot(s),head);g.rotation.y=yaw(s);const open=E==='big'||E==='dots'||E==='adoring'||E==='twinkle'||(E==='wink'&&s<0);
   if(!open){const lid=eyelid(g,dark,E==='sleepy',E==='squint');if(E==='squint')lid.rotation.z=s*.19}
   else{const e0=group(0,0,0,g),k=E==='dots'?.62:1;if(CR)round(.265,mat('#fffaf0',{roughness:.3}),0,0,-.045,e0,1,1.04,.42);const e=CR?group(0,0,.045,e0):e0;if(CR)e.scale.setScalar(k===1?.8:.95);iris(e,E,FX?'#4aa7f0':EY.w||Z&&Z.eye,dark,white);
    if(FX){const l=add(new T.SphereGeometry(.222,24,10,0,Math.PI*2,0,Math.PI*.44),mat('#f0842f'),0,0,.004,e0);l.scale.set(.96,1.2,.5);l.rotation.set(.16,0,-s*.1);const p=[];for(let i=0;i<=10;i++){const a=-1.25+i*.25;p.push([Math.sin(a)*.215,.046-Math.abs(a)*.012,Math.cos(a)*.112])}const q=tube(p,.016,dark,e0);q.rotation.z=-s*.1}
    const c=eyelid(g,dark);c.visible=false;o.lids.push([e0,c])}
   const b=P==='fox'?round(.16,blush,s*.72,-.2,.68+dz,head,1.05,.68,.35):round(.17,blush,s*.72*kx,-.33*ky,.6,head,1.05,.68,.3);b.rotation.y=s*.62;
  }
  const muz=P==='bear'||P==='puppy',f=muz?.17:.03;if(!Z){
  if(muz)round(.3,pale,0,-.3,.8+dz,head,1.15,.8,.75);
  if(P==='chick'){round(.16,orange,0,-.2,.93+dz,head,1.2,.55,.95);round(.13,orange,0,-.27,.89+dz,head,1.05,.5,.9)}
  else if(P==='pig'){round(.23,pink,0,-.2,.9+dz,head,1.2,.86,.6);for(const s of[-1,1])round(.045,dark,s*.09,-.2,1.03+dz,head,.75,1.3,.4);arc(.085,.024,dark,...on(0,-.45,.03),head,true)}
  else if(CR){const J=(x,y,out=0)=>[x,y,.12+.79*Math.sqrt(Math.max(0,1-(x/.95)**2-((y+.2)/.53)**2))+out],p=[];round(1,pale,0,-.2,.12,head,.95,.53,.79);for(let i=0;i<=12;i++){const x=-.5+i/12;p.push(J(x,-.1-.21*(1-(x/.5)**2),.008))}tube(p,.036,dark,head);for(const s of[-1,1]){round(.07,blush,...J(s*.56,-.05,-.01),head,1,.8,.5);round(.034,dark,...on(s*.1,.17,.005),head,1,.7,.5)}}
  else if(P==='frog'){arc(.3,.03,dark,...on(0,-.1,.02),head,true);for(const s of[-1,1])round(.03,dark,...on(s*.07,.08,.005),head,1,1,.5)}
  else if(P==='koala'){round(.17,dark,...on(0,-.15,.03),head,.85,1.3,.75);arc(.085,.024,dark,...on(0,-.42,.03),head,true)}
  else{const nose=round(muz||P==='fox'||P==='lion'?.085:.06,muz||P==='fox'?dark:pink,0,-.2,on(0,-.2)[2]+(muz?.14:.01),head,1.3,.9,.75);if(!low)o.rig.nose=nose;if(FX)tube([[-.13,-.315],[-.05,-.345],[.05,-.335],[.13,-.295],[.19,-.235]].map(([x,y])=>on(x,y,.018)),.02,dark,head);else if(P==='axo')arc(.14,.027,dark,...on(0,-.28,.025),head,true);else for(const s of[-1,1])arc(.064,.023,dark,s*.064,-.3,on(0,-.3)[2]+(muz?.135:.02),head,true)}}
  X.face=head.children.slice(face0);X.spot=spot;X.yaw=yaw;X.head=head;
  const headItems=wear&&capture(head),backItems=wear&&capture(me);
  X.ball=wearable;
  // hats are sunk into the head a little so no gap shows
  const hat=group(0,.7*ky,.04,head),m=mat(H.w||'#fff');hat.part='hat';if(P==='frog'&&!ph&&h!=='halo'){hat.position.set(0,.71*ky,h==='bow'||h==='flower'?-.02:-.13);hat.scale.setScalar(h==='wizard'?.7:.8);hat.rotation.x=-.06}else if(P==='lion'){hat.position.z=h==='sprout'?.24:.1;if(h==='halo')hat.position.set(0,.84,.22)}
  if(Gear.hat[h]){X.hat=hat;X.m=m;X.head=head;o.hatG=hat;o.hatV=h;if(P==='lion'&&Gear.tiny.includes(h))hat.position.z=.26;if(h==='antenna')o.wob=hat;Gear.hat[h](X)}
  if(h==='beret'){
   const profile=[[.001,-.07,.76],[.49,-.07,.82],[.53,-.045,.93],[.54,.013,.82],
    [.63,.062,.96],[.666,.135,1.02],[.621,.235,1.05],[.44,.328,1.04],[.22,.37,1],[.001,.383,.97]];
   const felt=m.clone();felt.vertexColors=true;
   const dome=add(Rig.shared('beret'+low,()=>ModelArt.turned(profile,low?16:32)),felt,.05,.018,-.02,hat);
   dome.rotation.z=-.12;dome.scale.z=.95;
   wearable(.06,m,.09,.42,0,hat,.7,1.6,.7);
   const pin=add(Rig.shared('beretPin'+low,()=>shape('star',.08)),gold,.29,.167,.559,hat);
   pin.rotation.set(-.12,.39,-.17);pin.scale.set(.082,.082,.05)
  }
  if(h==='cone'){add(petal(.42,.92,.16),m,0,.12,0,hat);wearable(.14,gold,0,1.02,0,hat);[[-.17,.35,.25],[.14,.48,.19],[.03,.22,.35],[.22,.24,.25]].forEach(([x,y,z])=>wearable(.05,gold,x,y,z,hat));for(let i=0;i<14;i++){const a=i/14*6.283;wearable(.075,gold,Math.sin(a)*.4,.1,Math.cos(a)*.4,hat)}}
  if(h==='bow'){const b=group(0,.12,.32,hat);b.scale.setScalar(.88);b.rotation.set(-.4,0,-.06);for(const s of[-1,1]){wearable(.23,m,s*.22,.02,0,b,1.1,.88,.55).rotation.z=s*.35;wearable(.11,m,s*.1,-.17,-.02,b,.8,1.6,.45).rotation.z=s*.4}wearable(.11,mat('#ffd98a'),0,0,.09,b)}
  if(h==='prop'){wearable(.56,m,0,.03,0,hat,1.06,.62,1.04);for(let i=0;i<4;i++){const a=i*1.5708;wearable(.17,i%2?gold:mat('#ff7f6e'),Math.sin(a)*.36,.16,Math.cos(a)*.36,hat,1.1,.7,1.1)}add(new T.CylinderGeometry(.035,.035,.22,10),gold,0,.44,0,hat);o.prop=group(0,.55,0,hat);wearable(.06,gold,0,0,0,o.prop);for(const s of[-1,1])wearable(.24,s>0?gold:mat('#ff7f6e'),s*.23,0,0,o.prop,1,.18,.42)}
  if(h==='flower'){const q=group(.02,.1,.4,hat);q.rotation.set(-.55,0,.2);for(let i=0;i<6;i++)wearable(.14,m,Math.cos(i*Math.PI/3)*.17,Math.sin(i*Math.PI/3)*.17,0,q,1,1,.55);wearable(.13,gold,0,0,.05,q)}
  if(h==='crown'){const y=mat('#ffc445',{roughness:.3,side:T.DoubleSide});add(new T.CylinderGeometry(.42,.38,.3,seg(44),1,true),y,0,.16,0,hat);const r=add(new T.TorusGeometry(.385,.05,10,seg(44)),gold,0,.04,0,hat);r.rotation.x=Math.PI/2;for(let i=0;i<6;i++){const a=i*Math.PI/3;const c=add(petal(.2,.3,.3),gold,Math.sin(a)*.4,.31,Math.cos(a)*.4,hat);c.rotation.y=a;c.scale.z=.35;wearable(.06,mat(i%2?'#ff7f6e':'#4cc8dc'),Math.sin(a)*.42,.62,Math.cos(a)*.42,hat)}
   if(!low){
    const ruby=mat('#ef507f');
    add(Rig.shared('crownStar',()=>shape('star',.12)),ruby,0,.204,.417,hat).scale.setScalar(.118);
    for(const side of[-1,1])wearable(.044,mat('#fff4b4'),side*.197,.21,.367,hat)
   }
  }
  if(h==='sprout'){tube([[0,.05,0],[.02,.25,0],[0,.42,0]],.035,m,hat);for(const s of[-1,1])wearable(.2,m,s*.18,.48,0,hat,1.15,.35,.7).rotation.z=s*.45}
  if(h==='berry'){wearable(.47,m,0,.24,0,hat,1,1.02,1);const gr=mat('#6fcf6a');tube([[0,.65,0],[.02,.75,0],[.07,.84,0]],.035,gr,hat);for(let i=0;i<6;i++){const a=i*1.047;const l=wearable(.17,gr,Math.sin(a)*.17,.68,Math.cos(a)*.17,hat,.6,.25,1.15);l.rotation.y=a}for(let i=0;i<16;i++){const a=i*2.4,y=-.05+i%5*.13,r=Math.sqrt(Math.max(0,.225-y*y));wearable(.028,gold,Math.sin(a)*r,.24+y,Math.cos(a)*r,hat,1,1.4,1)}}
  if(h==='top'){add(new T.CylinderGeometry(.62,.62,.08,seg(44)),m,0,.12,0,hat);const r=add(new T.TorusGeometry(.62,.04,10,seg(44)),m,0,.12,0,hat);r.rotation.x=Math.PI/2;add(new T.CylinderGeometry(.44,.38,.62,seg(44)),m,0,.42,0,hat);const q=add(new T.TorusGeometry(.42,.035,10,seg(44)),m,0,.72,0,hat);q.rotation.x=Math.PI/2;add(new T.CylinderGeometry(.402,.396,.14,seg(44)),mat('#ffa53d'),0,.25,0,hat)}
  if(h==='wizard'){add(new T.CylinderGeometry(.74,.74,.07,seg(48)),m,0,.1,0,hat);const r=add(new T.TorusGeometry(.74,.035,10,seg(48)),m,0,.1,0,hat);r.rotation.x=Math.PI/2;add(petal(.46,1.12,.14),m,0,.22,0,hat);const q=add(new T.TorusGeometry(.45,.05,10,seg(44)),gold,0,.18,0,hat);q.rotation.x=Math.PI/2;[[-.14,.52,.31],[.16,.72,.2],[.05,.36,.42]].forEach(([x,y,z])=>add(shape('star',.1),gold,x,y,z,hat).scale.setScalar(.075))}
  if(h==='phones'){hat.position.set(0,0,P==='frog'?-.3:P==='lion'?.12:.08);const R=HX+.01,a=add(new T.TorusGeometry(R,.08,12,seg(52),Math.PI),m,0,0,0,hat);a.scale.y=(HY+.05)/R;for(const s of[-1,1]){wearable(.29,m,s*R,-.02,0,hat,.55,1,1);wearable(.22,gold,s*(R+.1),-.02,0,hat,.55,1,1)}}
  if(h==='wreath'){for(let i=0;i<22;i++){const a=.32+i/21*(Math.PI*2-.64),l=wearable(.12,m,Math.sin(a)*.6,.1+(i%2)*.09,Math.cos(a)*.55,hat,.6,.45,1.35);l.rotation.set(-.35,a+1.57,0)}for(const s of[-1,1])wearable(.07,mat('#ff7f6e'),s*.17,.12,.55,hat)}
  if(h==='cup'){add(new T.CylinderGeometry(.2,.3,.16,seg(30)),m,0,.2,0,hat);add(new T.CylinderGeometry(.07,.09,.24,14),m,0,.38,0,hat);const c=add(petal(.34,.62,.6),m,0,1.02,0,hat);c.rotation.x=Math.PI;for(const s of[-1,1]){const q=add(new T.TorusGeometry(.15,.04,8,20),m,s*.36,.82,0,hat);q.scale.y=1.15}add(shape('star',.1),mat('#ff8f7a'),0,.78,.28,hat).scale.setScalar(.11)}
  if(h==='halo'){const a=add(new T.TorusGeometry(.42,.07,14,seg(52)),mat('#ffd45e',{emissive:col('#ffb84d'),emissiveIntensity:.5}),0,.52,0,hat);a.rotation.x=1.35}
  if(H.mk)Craft.dress(hat,H,low);
  X.ball=wardrobeDetail;
  // glasses, with arms that run back to the ears
  if(G.v!=='none'){const nG=head.children.length,gm=mat(G.w,{roughness:.29}),lens=mat(G.w,{roughness:.15,transparent:true,opacity:.72});
   for(const s of[-1,1]){const p=spot(s),g=group(p[0],p[1],p[2]+.134,head);g.rotation.y=yaw(s);if(Gear.specs[G.v])Gear.specs[G.v](X,s,g,gm,lens);else if(G.v==='round')add(new T.TorusGeometry(.275,.036,seg(9),seg(38)),gm,0,0,0,g);else if(G.v==='shade')wardrobeDetail(.29,gm,0,0,0,g,1.15,.85,.24);else add(shape(G.v,.08),lens,0,0,-.03,g).scale.set(.27,.27,.2);
    if(G.v!=='mono' || s===1){
     // The hinge follows the actual rim, even on broader heads.
     if(P!=='frog'&&G.v!=='mono'){
      const a=Math.abs(p[0])+.246,b=p[2]+.018;
      const curve=new T.CatmullRomCurve3([new T.Vector3(s*a,p[1],b),new T.Vector3(s*(HX*.92),p[1]+.01,HZ*.5),new T.Vector3(s*(HX+.032),.013,0)]);
      add(new T.TubeGeometry(curve,seg(14),.026,seg(8)),gm,0,0,0,head)
     }
     if(!low&&G.v!=='pixel')wardrobeDetail(.027,mat('#fff2cc',{roughness:.29}),s*.262,.034,.035,g,1,1,.67)
    }}
   if(G.v==='dive')tube(P==='frog'?[[.66,.62,.5],[.98,.5,.3],[1.02,1.0,.2],[1.0,1.35,.2]]:[[.5,-.4,.86],[.95,-.3,.62],[1.13*kx,.2,.42],[1.08*kx,.95,.36]],.06,mat('#ffa53d'),head);if(G.v!=='mono')tube(P==='frog'?[[-.24,.83,.62],[0,.88,.64],[.24,.83,.62]]:[[-.19,-.06,spot(-1)[2]+.236],[0,-.01,HZ+.166],[.19,-.06,spot(1)[2]+.236]],.028,gm,head);if(G.mk)dressNew(head,nG,G)}
  // things on the back, shaped to each body
  for(const K of[PT.K,...PT.more]){const km=mat(K.w||'#fff',{side:T.DoubleSide}),bk=group(0,0,K!==PT.K&&(o.cape||K.v==='cape')?-.16:0,me),fat=SU.v==='none'&&!PT.body||SU.v==='apron'?1:SU.v==='mrcoat'?1.12:1.07;bk.scale.set(bw*fat,bh,bd*fat);
  const strap=mm=>{
   for(const s of[-1,1]){
    const t=add(new T.TorusGeometry(1,.075,seg(8),seg(32)),mm,s*.33,.64,-.01,bk);
    t.rotation.y=Math.PI/2;t.scale.set(.51,.555,1);
    if(!low)wardrobeDetail(.051,gold,s*.33,.675,.51,bk,1.16,.81,.55)
   }
  };
  if(Gear.back[K.v]){Object.assign(X,{bk,km,strap});Gear.back[K.v](X)}
  if(K.v==='pack'){strap(gold);wardrobeDetail(.46,km,0,.66,-.6,bk,1.05,1.1,.72);wardrobeDetail(.3,gold,0,.52,-.84,bk,1.1,.75,.55);wardrobeDetail(.3,km,0,.98,-.6,bk,1.2,.45,.85);wardrobeDetail(.056,gold,0,.62,-1,bk);wardrobeDetail(.034,km,0,.59,-1.04,bk,.75,1.6,.6)}
  if(K.v==='cape'||K.v==='royal'){ // a soft sheet: bend() moves every point so it flows
   const nx=low?8:14,ny2=low?6:10,g=new T.PlaneGeometry(1,1,nx,ny2),n=g.attributes.position.count,cl=new Float32Array(n*3),A=col(K.w),B=col(K.v==='royal'?'#fff3d8':'#ffd98a');for(let i=0;i<n;i++){const v=Math.floor(i/(nx+1))/ny2,c=K.v==='royal'?(v>.86||i%(nx+1)===0||i%(nx+1)===nx?B:A):v>.94?B:A;cl.set([c.r,c.g,c.b],i*3)}g.setAttribute('color',new T.BufferAttribute(cl,3));
   const fabric=new T.MeshStandardMaterial({vertexColors:low,side:T.DoubleSide,roughness:.8});
   if(!low)fabric.map=embroidery(K.v,K.w);
   const m=add(g,fabric,0,0,0,me);m.frustumCulled=false;o.cape={m,nx,ny:ny2,bw,bh,bd,fat:fat>1?.05:0};if(K.v==='royal')for(let i=0;i<9;i++){const a=(i-4)*.42+Math.PI;wardrobeDetail(.13,mat('#fff3d8'),Math.sin(a)*.5*bw,ny-.1,Math.cos(a)*.47*bd,me)}for(const s of[-1,1])wardrobeDetail(.09,gold,s*.43*Math.sqrt(bw),ny-.02,.2,me)}
  if(K.v==='shell'){strap(mat('#c6ea7c'));const c=[0,.68,-.36],R=[.74,.74,.48];wardrobeDetail(1,km,...c,bk,...R);const e=add(new T.TorusGeometry(1,.1,10,seg(44)),mat('#ffe08a'),c[0],c[1],c[2]-.02,bk);e.scale.set(.72,.72,1);for(const [x,y] of[[0,0],[0,.55],[0,-.55],[-.52,.28],[.52,.28],[-.52,-.28],[.52,-.28]]){const z=Math.sqrt(1-x*x-y*y);const q=wardrobeDetail(.2,mat('#c6ea7c'),x*R[0],c[1]+y*R[1],c[2]-z*R[2],bk,.85,.85,.3);q.lookAt(x*2,c[1]+y*2,-9)}}
  if(K.v==='wings')o.flap=[-1,1].map(s=>{const g=group(s*.2,.8,-.5,bk);g.s=s;wardrobeDetail(.14,km,s*.06,0,0,g);for(const [x,y,r,a] of[[.55,.3,.4,.46],[.55,.02,.38,.06],[.44,-.22,.3,-.36]])wardrobeDetail(r,km,s*x,y,0,g,1.45,.62,.3).rotation.z=s*a;return g});
  // the balloon string starts in the left hand
  if(K.v==='balloon'){o.kite=group(0,0,0,me);tube([[0,-.06,0],[-.3,.45,-.02],[-.52,1.1,-.06],[-.56,1.75,-.08]],.016,dark,o.kite);const b=mat(K.w,{roughness:.25});wardrobeDetail(.42,b,-.6,2.2,-.08,o.kite,1,1.16,1);wardrobeDetail(.07,b,-.56,1.74,-.08,o.kite);wardrobeDetail(.07,mat('#ffe3dc'),-.73,2.38,.25,o.kite,.7,1.3,.4)}
  if(K.mk)Craft.dressBack(o,bk,K,X,low)}
  if(wear){headItems();backItems()}
  X.ball=ball;
  const PL=PT.list.length||PT.H!==WN[0]||WN[5].mk?(X.skull=head.children[0],PT.H0=WN[0],Parts.build(X,PT,low)):null;
  if(MK){X.head=head;Craft.fur(o,KP,fur,X,low)}o.earAt=o.ears.map(e=>[e.position.x-Math.sin(e.rotation.z)*.35,e.position.y+Math.cos(e.rotation.z)*.35,e.position.z+.05]);
  o.rig.armZ=o.arms[1].position.z;o.rig.armScale=o.arms[1].scale.y;
  equip(o,hat,h,HE.v);
  if(wear)batchWear(o,wear,hat);
  SkyFX.decorate(X,L);
  if(!low&&!custom)batchBody(o);
  sway(o,0,0,0,true);
  low=false;if(!opt.low&&[KP,H,G,K,HE,SH].some(x=>x&&x.mk))Craft.halo(o,L);if(PL)PL();Craft.alive(o.root);return o;
 }
 // A single tiny pattern per standard cape. The stitch line and emblem
 // deform along with the fabric without a decal mesh or a per-frame upload.
 const patterns=new Map();
 function embroidery(style,color){
  const key=style+color;
  if(patterns.has(key))return patterns.get(key);
  const royal=style==='royal',canvas=document.createElement('canvas');
  canvas.width=256;canvas.height=128;
  const ctx=canvas.getContext('2d'),trim=royal?'#fff1cd':'#ffd98a';
  ctx.fillStyle=color;ctx.fillRect(0,0,256,128);
  ctx.fillStyle=trim;ctx.fillRect(0,115,256,13);
  if(royal)for(const x of [0,245])ctx.fillRect(x,0,11,128);
  ctx.strokeStyle=trim;ctx.lineWidth=2;ctx.setLineDash([5,4]);
  ctx.beginPath();ctx.moveTo(0,108);ctx.lineTo(256,108);ctx.stroke();
  const star=(x,y,r,c)=>{
   ctx.fillStyle=c;ctx.beginPath();
   for(let i=0;i<10;i++){
    const a=i*Math.PI/5,l=i%2?r*.52:r;
    ctx.lineTo(x+Math.sin(a)*l,y-Math.cos(a)*l)
   }
   ctx.closePath();ctx.fill()
  };
  star(128,61,34,trim);star(128,61,25,royal?'#ffbf43':'#fff5cb');
  for(const x of [78,178])star(x,69,9,trim);
  const map=new T.CanvasTexture(canvas);map.encoding=T.sRGBEncoding;
  if(patterns.size<8){map.keep=true;patterns.set(key,map)}
  return map
 }
 // A socket stays on its original bone. Keep the rest transform separate
 // from the pose so springs can't move an item a little farther every frame.
 function socket(o,node,type,side=0){
  (o.sockets||(o.sockets=[])).push({node,type,side,x:node.rotation.x,z:node.rotation.z});
  return node
 }
 function equip(o,hat,h,held){
  if(o.prop)socket(o,o.prop,'prop');
  if(o.wob)socket(o,o.wob,'wob');
  if(o.chick)socket(o,o.chick,'chick');
  if(o.hatG&&Extra.MOVE[h]&&!hat.mv)socket(o,hat,'special');
  if(!hat.mv&&hat.children.length&&['cone','bow','flower','sprout','bobble','wizard','halo','berry','cupcake','sleepcap'].includes(h))
   socket(o,hat,'hat');
  if(!(o.hairBase||o.cape||o.hold||o.kite||o.fan||o.spin||o.key||o.flap||o.sockets))return;
  o.gear={held,phase:0,rotor:0,speed:0,lift:0,roll:0,pitch:0,swing:0,time:null};
  if(o.cape){
   const c=o.cape,p=c.m.geometry.attributes.position;
   // Store the curved collar, folds and hem once. Only the free edge ripples.
   c.grid=new Float32Array(p.count*7);
   for(let i=0;i<p.count;i++){
    const v=Math.floor(i/(c.nx+1))/c.ny,u=i%(c.nx+1)/c.nx*2-1;
    const a=u*(1.25-v*.22),r=.53+c.fat+Math.min(1,v*3)*.17+v*(.14+.035*Math.sin(u*9));
    c.grid.set([v,Math.sin(a)*c.bw,-Math.cos(a)*c.bd,r,(1.05-v*.93)*c.bh,
     .05-v*v*.12*c.bd,v*3.6+u*1.8],i*7)
   }
   p.setUsage(T.DynamicDrawUsage);c.m.geometry.attributes.normal.setUsage(T.DynamicDrawUsage)
  }
 }
 function cloth(c,t,speed,flight,lean,still){
  if(still&&c.still)return;
  c.still=still;
  const g=c.m.geometry,p=g.attributes.position,b=c.grid;
  const flare=speed*.62+Math.max(-.2,-flight*.38);
  for(let i=0,j=0;i<p.count;i++,j+=7){
   const v=b[j],r=b[j+3]+(still?0:Math.sin(t*4.2+b[j+6])*.05*v*(1+speed));
   p.setXYZ(i,b[j+1]*r+lean*v*v*.44,b[j+4]+flare*v*v*.5,b[j+2]*r+b[j+5]-flare*v*(.3+v*.6))
  }
  p.needsUpdate=true;g.computeVertexNormals()
 }
 // The pole edge never moves. Match the badge to the rippling fabric.
 function ripple(b,phase,energy,still){
  if(still&&b.still)return;
  b.still=still;
  const {position:p,normal:n}=b.geometry.attributes;
  const amp=still?0:.055+.08*energy;
  for(let i=0;i<p.count;i++){
   const u=(p.getX(i)+.36)/.72,a=u*5-phase;
   const h=amp*u*Math.sin(a),s=amp*(Math.sin(a)+5*u*Math.cos(a))/.72;
   p.setZ(i,h);const inv=1/Math.sqrt(1+s*s);n.setXYZ(i,-s*inv,0,inv);
   if(i===b.geometry.parameters.widthSegments/2){b.badge.position.z=h;b.badge.rotation.y=-Math.atan(s)}
  }
  p.needsUpdate=n.needsUpdate=true
 }
 // Carry the prop at the moving hand, including the reach of a wave.
 // The player pose is read-only here, even if both hands have equipment.
 function grip(node,arm,x,z){
  node.position.set(x,-.42,z).multiply(arm.scale).applyQuaternion(arm.quaternion).add(arm.position)
 }
 function gearPose(o,time,sp,vy,still){
  const r=o.gear;
  if(!r)return;
  const t=still?0:time,dt=r.time===null?0:t-r.time;
  const reset=still||r.time===null||dt<0||dt>.25;
  const k=reset?1:1-Math.exp(-12*dt);
  const right=o.arms[1],roll=o.head.rotation.z+o.pivot.rotation.z;
  const pitch=o.head.rotation.x+o.pivot.rotation.x;
  const arm=right.rotation.x,left=o.arms[0];
  // Dance clips and victory poses can lift or spin a model while the
  // physics character stays still. Read their visual motion as well.
  const moved=!reset&&dt>0,root=o.root;
  const rise=moved?(root.position.y-r.y)/dt:0;
  const turn=moved?Math.sin(root.rotation.y-r.yaw)/dt:0;
  r.y=root.position.y;r.yaw=root.rotation.y;r.time=t;
  r.roll+=(roll-r.roll)*k;r.pitch+=(pitch-r.pitch)*k;r.swing+=(arm-r.swing)*k;
  r.speed+=((still?0:Math.min(1,Math.abs(sp||0)+.06*Math.abs(turn)))-r.speed)*k;
  r.lift+=((still?0:Math.max(-1,Math.min(1,(vy||rise)/7)))-r.lift)*k;
  const run=r.speed,v=r.lift,lean=Math.max(-.5,Math.min(.5,r.roll-roll));
  const nod=Math.max(-.55,Math.min(.55,r.pitch-pitch)),lag=Math.max(-.7,Math.min(.7,r.swing-arm));
  const energy=Math.min(1,run+Math.abs(v)*.8+Math.abs(lag)*.48);
  // Integrate angular velocity so a sudden sprint never skips a blade or wing beat.
  if(still){r.phase=0;r.rotor=0}
  else if(!reset){
   r.phase=(r.phase+dt*(4+energy*10))%(Math.PI*2);
   r.rotor=(r.rotor+dt*(4.6+energy*15))%(Math.PI*2)
  }
  const beat=Math.sin(r.phase),bob=still?0:Math.sin(t*2.6);
  if(o.cape)cloth(o.cape,t,run,v,lean,still);
  if(o.kite){
   grip(o.kite,left,-.17,.09);
   o.kite.rotation.set(run*.36+.12*v+.22*nod,0,lean*.3+Math.sin(t*1.3)*.06+.06*v)
  }
  if(o.hold){
   grip(o.hold,right,.17,.1);
   const up=Math.min(1.3,Math.max(0,right.rotation.z-.3));
   const cup=r.held==='sundae'||r.held==='cocoa'||r.held==='can'||r.held==='globe';
   const tilt=still?0:.135*arm+.21*lag+.07*v+.04*run*beat;
   const wrist=still?0:Math.max(-.2,Math.min(.2,lag*.2+lean*.13));
   o.hold.rotation.set(.5-up*.29+tilt*(cup?.32:1),right.rotation.y*.35+wrist,
    (cup?-.48:-.78)-up*(cup?.04:.19)+bob*.025+lean*.17)
  }
  if(o.fan)o.fan.rotation.z=-r.rotor;
  if(o.spin)o.spin.rotation.y=t*.7;
  if(o.key)o.key.rotation.z=t*2.4;
  if(o.flap)for(const g of o.flap){
   g.rotation.y=g.s*(.35+beat*(.14+.21*energy)-.14*v+.065*nod);
   g.rotation.z=g.s*(.12*v+.065*run+.065*beat)+lean*.24
  }
  if(o.hairBase&&o.hairBase.parent===o.head&&!o.hairBase.mv){
   // Rotate about the centre of the skull so the hairline stays seated.
   const follow=reset?1:1-Math.exp(-dt*19);
   const h=o.hairBase.rotation;
   h.x+=(.073*nod+.021*v-h.x)*follow;
   h.z+=(.087*lean+.009*beat*energy-h.z)*follow
  }
  if(!o.sockets)return;
  for(const link of o.sockets){
   const {node:g,type,x,z,side}=link;
   switch(type){
    case 'special':
     if(g.parent===o.head){g.rotation.x=x+.2*nod-.055*v;g.rotation.z+=lean*.18}
     break;
    case 'prop':g.rotation.y=r.rotor;break;
    case 'hat':
    case 'wob':{
     if(g===o.hat&&g.parent!==o.head)break;
     const flex=type==='wob'?1:.36;
     g.rotation.x=x+flex*(.45*nod-.13*v+.035*bob);
     g.rotation.z=z+flex*(.48*lean+.05*beat*energy);
     break
    }
    case 'lock':{
     const flex=g.hairFlex||1;
     // Loose lengths trail the skull. Ribbons and strands use the
     // same joint so the knot cannot slide as the pal changes direction.
     const follow=reset?1:1-Math.exp(-dt*(15-6*flex));
     const targetX=x+flex*(.255*run+.215*v+.39*nod+.032*bob);
     const targetZ=z+flex*(.52*lean+side*(.056*energy+.04*beat));
     g.rotation.x+=(targetX-g.rotation.x)*follow;
     g.rotation.z+=(targetZ-g.rotation.z)*follow;
     break
    }
    case 'chick':{
     const u=t%7,jump=u<3?Math.sin(Math.PI*u/3)**2:0;
     g.position.y=.2+.16*jump+.07*Math.max(0,v);
     g.rotation.z=z+jump*Math.sin(t*9)*.09+.24*lean;g.rotation.y=Math.sin(t*.9)*.7;break
    }
    case 'jet':
     g.scale.y=(link.height||1)*(.74+energy*.73+.12*beat);
     g.rotation.x=.48*run+.14*v;break;
    case 'lamp':
     g.rotation.z=z-.84*(o.hold.rotation.z+o.pivot.rotation.z)+.28*lag+.065*beat;
     g.rotation.x=x-.72*o.hold.rotation.x+.29*lag;break;
    case 'flag':
     g.rotation.y=.45*run+.33*lag+beat*(.11+.12*energy);
     g.rotation.z=z+.08*v+.055*beat;
     if(o.banner)ripple(o.banner,r.phase,energy,still);
     break
   }
  }
 }
 function sway(o,t,sp,vy,rest=false){
  const still=rest||!!S.calm;
  if(o.rig)Rig.sway(o,t,sp,vy,still);
  if(o.hatG&&Extra.MOVE[o.hatV])Extra.hats(o,still?0:t);
  gearPose(o,t,sp,vy,still);
  if(o.flw){o.flw.visible=!!o.flw.at;o.flw.at=0}
 }
 function pet(id,pw,cl,compact=false){
  const previous=low;
  try{
   const q=byId(id);
   low=compact&&!!q&&!q.mk;
   return buildPet(id,pw,cl)
  }finally{low=previous}
 }
 function buildPet(id,pw,cl){if(OFF.size&&!make.raw){if(isOff(id))id='p0';if(isOff(pw))pw='pw0'}
  const Q=byId(id),v=Q?Q.v:'none';if(v==='none')return null;if(v==='baby')return baby(Q,pw);
  const ball=Rig.round;
  const g=group(0,0,0),m=mat(cl||Q.w),dark=mat('#3d2114',{roughness:.2}),blush=mat('#ff8f9c'),gold=mat('#ffd45e'),sky=mat('#a9e4fa',{transparent:true,opacity:.88});let z=.27,fx=0,fy=0;
  if(v==='star'){add(shape('star',.24),m,0,0,-.07,g).scale.setScalar(.31);z=.095}
  if(v==='cloud'){[[0,.06,.29],[-.27,-.04,.22],[.27,-.04,.22],[-.12,-.09,.2],[.12,-.09,.2]].forEach(([x,y,r])=>ball(r,m,x,y,0,g));z=.27}
  if(v==='bee'){ball(.3,m,0,0,0,g,1.15,1,1);for(const x of[-.12,-.25]){const r=.3*Math.sqrt(1-(x/.345)**2),b=add(new T.TorusGeometry(r,.036,low?6:9,low?16:28),dark,x,0,0,g);b.rotation.y=Math.PI/2}add(petal(.06,.14,.3),dark,-.36,0,0,g).rotation.z=Math.PI/2;if(!pw||pw==='pw0'||!Extra.PW[byId(pw)?.v])for(const s of[-1,1]){tube([[.12,.26,s*.07],[.17,.38,s*.09],[.25,.43,s*.1]],.014,dark,g);ball(.035,dark,.25,.43,s*.1,g)}g.wings=[-1,1].map(s=>{const w=group(-.05,.24,s*.07,g);ball(.19,sky,s*.1,.16,0,w,.75,1.2,.25);return w});fx=.1;z=.28}
  if(v==='bug'){ball(.31,m,0,0,0,g);ball(.2,dark,0,.2,.06,g,1.1,.75,1);for(const s of[-1,1]){tube([[s*.07,.3,.1],[s*.13,.42,.12],[s*.2,.45,.12]],.013,dark,g);ball(.034,dark,s*.2,.45,.12,g);for(const [x,y] of[[.23,.03],[.2,-.17]])ball(.055,dark,s*x,y,Math.sqrt(.096-x*x-y*y),g,1,1,.4)}fy=-.04;z=.3}
  if(v==='fish'){ball(.31,m,0,0,0,g,1.15,.92,.82);const t=g.fin=group(-.34,0,0,g);for(const s of[-1,1])ball(.17,gold,-.1,s*.1,0,t,1.1,.75,.35).rotation.z=-s*.7;ball(.13,gold,-.02,.27,0,g,1.5,.8,.35);ball(.1,gold,-.12,-.08,.24,g,1.2,.7,.35);fx=.1;z=.23}
  if(v==='duck'){ball(.29,m,.02,.05,0,g);ball(.25,m,-.14,-.22,-.03,g,1.3,.85,1.05);ball(.12,m,-.44,-.14,-.03,g,1.1,.8,.8);ball(.13,gold,-.15,-.2,.21,g,1.3,.75,.45);ball(.08,mat('#ff9f43'),.05,-.03,.3,g,1.4,.55,.9);ball(.06,m,0,.35,0,g,.8,1.6,.8);fx=.03;fy=.06;z=.265}
  if(v==='fly'){ball(.15,mat('#ffa53d'),0,0,.05,g,1,1.75,1);for(const s of[-1,1]){tube([[s*.05,.22,.08],[s*.09,.36,.08],[s*.17,.42,.08]],.013,dark,g);ball(.033,dark,s*.17,.42,.08,g)}g.wings=[-1,1].map(s=>{const w=group(s*.06,0,0,g);ball(.27,m,s*.25,.15,0,w,1,1.1,.22);ball(.13,gold,s*.27,.17,.035,w,1,1.1,.25);ball(.2,gold,s*.2,-.18,0,w,1,1,.22);return w});fy=.06;z=.19}
  let w=v==='fly'?.055:.095,beak=v==='duck',ck=.17;if(Gear.pet[v]){const f=Gear.pet[v]({low,seg,add,ball,group,tube,arc,petal,shape,mat,col,dark,gold},g,m);[fx,fy,z,w]=f;beak=!!f[4];ck=f[5]||ck}if(Q.mk){Craft.dress(g,Q,false);Craft.alive(g)}
  const eyes=g.petEyes=group(fx,fy,z,g),glint=new T.MeshBasicMaterial({color:0xffffff});
  for(const s of [-1,1]){
   ball(.046,dark,s*w,0,0,eyes,1,1.29,.55);
   ball(.016,glint,s*w-.012,.022,.024,eyes);
   if(v!=='fly')ball(.04,blush,fx+s*ck,fy-.07,z-.035,g,1.21,.68,.4)
  }
  if(!beak)arc(.03,.011,dark,fx,fy-.045,z+.005,g,true);
  if(pw&&pw!=='pw0')Extra.dressPet(g,pw,fx,fy,z,undefined,Q,low);
  if(!Q.mk&&!low){
   Rig.join('pet-eyes'+w,eyes,eyes.children.filter(o=>o.material===dark));
   Rig.join('pet-shine'+w,eyes,eyes.children.filter(o=>o.material===glint));
   const moving=[eyes,g.bonnet,g.fin,...g.wings||[]];
   for(const node of moving)if(node)combineDecor(node);
   combineDecor(g,moving)
  }
  return g
 }
 function petMotion(g,t,live=!S.calm){
  const u=live?t:0;
  if(g.petEyes){
   const blink=Math.max(0,1-Math.abs((u%4.1)-2.21)/.125);
   g.petEyes.scale.y=1-.925*blink*blink*(3-2*blink)
  }
  if(g.bonnet)g.bonnet.rotation.z=g.bonnet.restRoll+.046*Math.sin(u*3.2);
  if(g.fin)g.fin.rotation.y=.42*Math.sin(u*6.2);
  if(g.wings){
   const flap=.45+.35*Math.sin(u*22);
   for(let i=0;i<g.wings.length;i++)g.wings[i].rotation.z=i?-flap:flap
  }
 }
 // a baby pal: the same animal, much smaller, with a big head. It walks on the ground, so foot says how far its middle is above it
 function baby(Q,pw){const o=make({...EMPTY,pal:Q.w,outfit:'o99',hat:'h0',eyes:'e0',specs:'g0',back:'b0',pet:'p0',stage:'c0'},{low:true}),g=group(0,0,0),k=.37;o.head.scale.multiplyScalar(1.24);o.head.position.y-=.04;o.arms[0].rotation.z=-.55;o.arms[1].rotation.z=.55;o.root.scale.setScalar(k);
  o.root.updateMatrixWorld(true);const b=new T.Box3().setFromObject(o.head),H=new T.Vector3();o.head.getWorldPosition(H);o.root.position.y=-.5;g.add(o.root);g.baby=true;g.foot=.5;g.top=b.max.y-.5;
  if(pw&&pw!=='pw0'){Extra.dressPet(g,pw,0,H.y-.5,b.max.z-.02,b.min.y-.52,Q)}
  if(g.bonnet)combineDecor(g.bonnet);
  combineDecor(g,[g.bonnet]);return g}
 // the cloud your pal stands on: many puffs melted into one smooth skin
 const PUFFS=[[-1.5,-.52,.35,.62],[1.55,-.5,.3,.66],[-.75,-.58,.9,.66],[.05,-.62,1.05,.7],[.85,-.6,.9,.66],[-2.12,-.62,.05,.46],[2.2,-.6,.05,.48],[-1.2,-.44,-.6,.68],[0,-.46,-.8,.72],[1.2,-.44,-.6,.68],[-.8,-.55,.1,.72],[0,-.55,.2,.74],[.8,-.55,.1,.72]],MELT=.3;
 const puffD=(x,y,z)=>{let s=0;for(const p of PUFFS){const a=x-p[0],b=(y-p[1])*1.18,c=z-p[2];s+=Math.exp(-(Math.sqrt(a*a+b*b+c*c)-p[3])/MELT*2.6)}return-Math.log(s)*MELT/2.6};
 const cloudGeo={},skin=(w,h)=>{const k=w+'x'+h;if(cloudGeo[k])return cloudGeo[k];const g=new T.SphereGeometry(1,w,h),p=g.attributes.position,n=g.attributes.normal,e=.02;
  for(let i=0;i<p.count;i++){const X=p.getX(i)*3.1,Y=p.getY(i)*1.3,Z=p.getZ(i)*2.1,d=s=>puffD(X*s,-.55+Y*s,Z*s);let s=1.05;while(s>.1&&d(s)>0)s-=.035;let lo=s,hi=s+.035;for(let q=0;q<7;q++){const m=(lo+hi)/2;d(m)>0?hi=m:lo=m}const x=X*lo,y=-.55+Y*lo,z=Z*lo,a=puffD(x+e,y,z)-puffD(x-e,y,z),b=puffD(x,y+e,z)-puffD(x,y-e,z),c=puffD(x,y,z+e)-puffD(x,y,z-e),l=Math.hypot(a,b,c)||1;p.setXYZ(i,x,y,z);n.setXYZ(i,a/l,b/l,c/l)}
  g.computeBoundingSphere();g.keep=true;return cloudGeo[k]=g};
 // All puffs have centres between -.62 and -.44. Above them the
 // density is monotone, so bisect the surface instead of marching in .01 steps.
 const cloudTop=(x,z)=>{
  let lo=-.55,hi=.8;
  if(puffD(x,lo,z)>0)return -1;
  for(let i=0;i<10;i++){
   const mid=(lo+hi)*.5;
   if(puffD(x,mid,z)>0)hi=mid;else lo=mid
  }
  return lo
 };
 // Only built-in platforms share immutable buffers. Each pal gets its own
 // material so that streak glow never changes another player's cloud.
 const platforms=new WeakMap(),centreHeight=cloudTop(0,.1);
 const platformY=(x,z)=>cloudTop(x,z)-centreHeight+.03;
 function cloudSurface(Q,small,colors){
  const base=small?skin(32,19):skin(76,40),geo=Q.mk?base.clone():new T.BufferGeometry();
  if(!Q.mk){
   geo.setIndex(base.index);
   for(const key of ['position','normal'])geo.setAttribute(key,base.attributes[key]);
   geo.boundingSphere=base.boundingSphere.clone();geo.keep=true
  }
  const {position:p,normal:n}=geo.attributes,rgb=new Float32Array(p.count*3);
  const custom=Q.mk&&['stripes','dots','checks','galaxy'].includes(Q.mk.p)&&Craft.painter(Q.mk,Array.isArray(Q.w)?Q.w[0]:Q.w,0,2.5,.8);
  const tint=new T.Color(),sky=col('#fff9f1'),shade=col('#9084cc');
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
   if(custom){rgb.set(custom(x,y+1.3,z),3*i);continue}
   const f=Math.max(0,Math.min(.999,(x+2.6)/5.2))*(colors.length-1),k=Math.floor(f);
   tint.copy(colors[k]);
   if(colors[k+1])tint.lerp(colors[k+1],f-k);
   // Warm, powdery tops and reflected lilac light under each scallop.
   if(!Q.mk){
    const up=n.getY(i),cap=Math.max(0,up)*Math.max(0,1+y*.9);
    const rim=Math.pow(1-Math.abs(up),3)*Math.max(0,1+y*.74);
    tint.lerp(sky,.23*cap+.14*rim).lerp(shade,.22*Math.max(0,-up)+.052*Math.max(0,-y))
   }
   tint.toArray(rgb,3*i)
  }
  geo.setAttribute('color',new T.BufferAttribute(rgb,3));return geo
 }
 function cloudTrim(g,Q){
  if(Gear.deco[Q.v]){
   Gear.deco[Q.v]({low:false,seg,add,ball:wardrobeDetail,group,tube,arc,petal,shape,mat,col,dark:mat('#3d2114')},g,platformY);
   return
  }
  for(const [x,z,c] of [[-1.42,.6,'#ff9f94'],[1.5,.5,'#ffd45e'],[1,1.12,'#8edcf2']]){
   const f=group(x,platformY(x,z)+.02,z,g),m=mat(c);
   f.rotation.set(-.87,0,x*.28);
   for(let i=0;i<5;i++){
    const a=i*Math.PI*.4;
    wardrobeDetail(.092,m,Math.cos(a)*.121,Math.sin(a)*.121,.014,f,1.34,.87,.48).rotation.set(0,-.26,a,'ZYX')
   }
   wardrobeDetail(.081,mat('#fff0c4'),0,0,.047,f,1,1,.78)
  }
 }
 function cloud(id,small){
  const Q=byId(id)||byId('c0'),g=group(0,0,0);
  const colors=(Q.w?[].concat(Q.w):['#ffb3a6','#ffd58f','#fff0a0','#aeeec2','#9fe0fa']).map(col);
  const cache=platforms.get(Q)||{},key=small?'mini':'full';
  if(!Q.mk)platforms.set(Q,cache);
  const geo=cache[key]||(cache[key]=cloudSurface(Q,small,colors));
  const m=new T.MeshStandardMaterial({vertexColors:true,roughness:1,emissive:colors[colors.length>>1],emissiveIntensity:Q.mk&&Q.mk.g?.45:.1});
  add(geo,m,0,-centreHeight+.01,0,g);
  if(small)return g;
  if(Q.mk){Craft.onCloud(g,Q,platformY);cloudTrim(g,Q);return g}
  if(!cache.trim){
   const trim=group(0,0,0);cloudTrim(trim,Q);
   combineDecor(trim);
   cache.trim=trim;
   trim.traverse(o=>{if(o.isMesh)o.geometry.keep=true})
  }
  // Emissive and transparent ornaments retain independent materials.
  const trim=cache.trim.clone();
  trim.traverse(o=>{if(o.isMesh&&!o.material.keep)o.material=o.material.clone()});
  g.add(trim);return g
 }
 // Batch solid details in local space. Animated subtrees stay separate.
 function combineDecor(root,skip=[]){
  root.updateMatrixWorld(true);
  const parts=[];
  function visit(node){
   if(!node.visible||skip.includes(node)||node.mv)return;
   if(node.isMesh){
    const m=node.material;
    if(!node.children.length&&m.isMeshStandardMaterial&&!m.transparent&&!m.map&&!m.emissive.getHex())parts.push(node)
   }
   for(const child of node.children)visit(child)
  }
  visit(root);
  if(parts.length<2)return;
  const geo=joined(root,parts);
  for(const part of parts)part.parent.remove(part);
  add(geo,paint,0,0,0,root)
 }
 // merge a group's pieces into one mesh, so a crowd of pals stays fast
 function bake(g,m){return bakeJoint(g,m||paint)}
 const free=g=>{g.traverse(o=>{if(o.isMesh||o.isSprite||o.isPoints){if(![HI,LO,XS,MID].includes(o.geometry)&&!o.geometry.keep&&!o.isSprite)o.geometry.dispose();const m=o.material;if(!m.keep){if(m.map&&!m.map.keep)m.map.dispose();m.dispose()}}});g.clear()};
 // two paints: a soft one, and a quicker one for low and medium graphics
 const paint=new T.MeshStandardMaterial({vertexColors:true,roughness:.7,side:T.DoubleSide}),quick=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});paint.keep=quick.keep=true;
 // Keep the original indices. Transform shared vertices once, even on a large
 // decorated pal. Unindexed geometry contributes a consecutive run of indices.
 function joined(root,list){
  let n=0,count=0;
  for(const part of list){
   const q=part.geometry;n+=q.attributes.position.count;count+=(q.index||q.attributes.position).count
  }
  const pos=new Float32Array(n*3),nor=new Float32Array(n*3),cl=new Float32Array(n*3);
  const indices=n>65535?new Uint32Array(count):new Uint16Array(count);
  const v=new T.Vector3(),mx=new T.Matrix4(),nm=new T.Matrix3();
  const inv=new T.Matrix4().copy(root.matrixWorld).invert();
  let base=0,offset=0;
  for(const part of list){
   const q=part.geometry,{position:P,normal:N,color:C}=q.attributes,c=part.material.color;
   mx.multiplyMatrices(inv,part.matrixWorld);nm.getNormalMatrix(mx);
   const flip=mx.determinant()<0;
   for(let i=0;i<P.count;i++){
    const j=(base+i)*3;
    v.fromBufferAttribute(P,i).applyMatrix4(mx).toArray(pos,j);
    v.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();
    if(flip)v.negate();
    v.toArray(nor,j);
    // Shared hair buffers contain shading only. Bake the player's dye
    // into this joint without modifying the template used by other pals.
    if(C&&(q.hairTint||q.dye)){cl[j]=C.getX(i)*c.r;cl[j+1]=C.getY(i)*c.g;cl[j+2]=C.getZ(i)*c.b}
    else if(C){cl[j]=C.getX(i);cl[j+1]=C.getY(i);cl[j+2]=C.getZ(i)}
    else c.toArray(cl,j)
   }
   const I=q.index;
   for(let i=0;i<(I||P).count;i++)indices[offset++]=base+(I?I.getX(i):i);
   base+=P.count
  }
  const b=new T.BufferGeometry();
  b.setIndex(new T.BufferAttribute(indices,1));
  b.setAttribute('position',new T.BufferAttribute(pos,3));
  b.setAttribute('normal',new T.BufferAttribute(nor,3));
  b.setAttribute('color',new T.BufferAttribute(cl,3));return b
 }
 function bakeJoint(g,m){
  g.updateMatrixWorld(true);
  const parts=[];
  g.traverseVisible(x=>{if(x.isMesh&&!(x.material.transparent&&x.material.opacity<.35))parts.push(x)});
  const geo=joined(g,parts);free(g);
  const mesh=new T.Mesh(geo,m);mesh.castShadow=true;g.add(mesh);return mesh
 }
 // Only batch matte, static siblings on a single rigid bone. Glass, highlights,
 // animated props, eyelids and any user-made parts keep their own materials.
 const matte=mat('#ffffff',{vertexColors:true});matte.keep=true;
 function batchBody(o){
  o.root.updateMatrixWorld(true);
  for(const bone of [o.me,o.head,o.tail,...o.ears,...o.arms,...o.legs]){
   const parts=bone.children.filter(x=>{
    const m=x.material;
    return x.isMesh&&x.visible&&!x.children.length&&!x.part&&!x.mv&&!x.morphTargetInfluences&&
     x!==o.rig.nose&&x!==o.wob&&x!==o.prop&&
     x.castShadow&&x.receiveShadow&&m.isMeshStandardMaterial&&!m.transparent&&!m.map&&(!m.vertexColors||x.geometry.dye||x.geometry.coat)&&
     m.roughness===.75&&!m.metalness&&!m.emissive.getHex()&&m.side===T.FrontSide&&x.scale.x*x.scale.y*x.scale.z>0
   });
   if(parts.length<2)continue;
   const geo=joined(bone,parts);
   // Signed, normalized values go straight to the shader. Only pack final,
   // rigid body batches, after all transforms and normal edits are complete.
   const n=geo.attributes.normal.array;
   const packed=new Int16Array(n.length);
   for(let i=0;i<n.length;i++)packed[i]=Math.round(32767*Math.max(-1,Math.min(1,n[i])));
   geo.setAttribute('normal',new T.BufferAttribute(packed,3,true));
   for(const p of parts)bone.remove(p);
   add(geo,matte,0,0,0,bone)
  }
 }
 // Thin decorations can be long but very narrow. Preserve the race
 // budget for their cross-section, even if the longest axis is large.
 function wardrobeDetail(r,m,x,y,z,to,sx=1,sy=1,sz=1){
  if(!low&&r*Math.max(sx,sy,sz)<.195){
   const q=add(r<.044?DOT:r<.09?XS:LO,m,x,y,z,to);
   q.scale.set(r*sx,r*sy,r*sz);return q
  }
  return wearable(r,m,x,y,z,to,sx,sy,sz)
 }
 function wearable(r,m,x,y,z,to,sx=1,sy=1,sz=1){
  if(low&&r<.13&&r*Math.max(sx,sy,sz)>=.16)return orb(r,m,x,y,z,to,sx,sy,sz);
  return Rig.round(r,m,x,y,z,to,sx,sy,sz)
 }
 // Only wearable meshes can enter these batches. Keep glass, animated nodes,
 // custom materials and separate arm/foot/hat transforms intact.
 function batchWear(o,roots,hat){
  o.root.updateMatrixWorld(true);
  const bins=new Map();
  for(const root of roots)root.traverseVisible(x=>{
   if(!x.isMesh||x.children.length||x.mv||x.part||x.morphTargetInfluences||!x.castShadow||!x.receiveShadow)return;
   const m=x.material;
   if(!m.isMeshStandardMaterial||m.transparent||m.map||(m.vertexColors&&!x.geometry.dye)||m.emissive.getHex()||
     m.metalness||m.flatShading||x.scale.x*x.scale.y*x.scale.z<=0)return;
   let binsAt=bins.get(x.parent);
   if(!binsAt)bins.set(x.parent,binsAt=new Map());
   const key=m.roughness+'/'+m.side;
   if(!binsAt.has(key))binsAt.set(key,[]);
   binsAt.get(key).push(x)
  });
  for(const [parent,groups] of bins)for(const parts of groups.values()){
   if(parts.length<2)continue;
   const {roughness,side}=parts[0].material;
   const material=roughness===.75&&side===T.FrontSide?matte:mat('#ffffff',{vertexColors:true,roughness,side});
   const geo=joined(parent,parts);
   // Bake a soft edge highlight into fixed fabric, leather and metal pieces.
   // No extra light, textures, or shader variants are needed.
   const {color,normal}=geo.attributes;
   let joint=parent;
   while(joint&&joint!==hat)joint=joint.parent;
   for(let i=0;i<color.count;i++){
    const up=normal.getY(i),shine=(joint ? .018 : .038)*Math.max(0,up)**4,shade=1+.085*Math.min(0,up);
    color.setXYZ(i,color.getX(i)*shade+shine,color.getY(i)*shade+shine*.89,color.getZ(i)*shade+shine*.75)
   }
   for(const p of parts)parent.remove(p);
   add(geo,material,0,0,0,parent)
  }
 }
 // Keep moving parts underneath the right joint when compacting the race model.
 // In particular, a propeller must leave the head with a knocked-off hat.
 function detachGear(o,ht,detail){
  const keep=[];
  if(!o.sockets)return keep;
  o.sockets=o.sockets.filter(link=>{
   const g=link.node;
   if(g===ht)return true;
   if(!detail)return false;
   let parent=g.parent;
   while(parent&&parent!==ht&&parent!==o.head&&parent!==o.hold&&parent!==o.me)parent=parent.parent;
   if(!parent)return false;
   if(g.parent!==parent){
    parent.attach(g);
    if(link.type==='jet')link.height=g.scale.y/.74
   }
   parent.remove(g);keep.push([g,parent]);return true
  });
  if(!detail){o.prop=o.chick=null;if(o.wob!==ht)o.wob=null}
  return keep
 }
 function racer(L,m=paint,detail=true){
  if(L.pal==='dot'){
   const dot=dotPal(true),mesh=bakeJoint(dot.head,m);
   dot.repaint=material=>mesh.material=material;
   return dot
  }
  const o=make(L,{low:true}),k=[...o.arms,...o.legs,o.head,...(o.kite?[o.kite]:[]),...(o.hold?[o.hold]:[]),...(o.fan?[o.fan]:[]),...(o.spin?[o.spin]:[]),...(o.key?[o.key]:[]),...(o.flap||[])],cp=o.cape&&o.cape.m;const ht=o.head.children.find(g=>g.part==='hat');let has=false;
  const sockets=detachGear(o,ht,detail);
  // Back parts inherit the wearer's size, including the fan's ring and blades.
  for(const g of k)if(g.parent!==o.me)o.me.attach(g);
  const mv=[];o.root.traverse(g=>{if(g.mv&&g!==ht&&mv.length<3){for(let a=g.parent;a&&a!==o.root;a=a.parent)if(mv.some(q=>q[0]===a))return;let a=g.parent;while(a&&a!==o.me&&!k.includes(a))a=a.parent;if(a)mv.push([g,a])}});for(const[g,a]of mv){a.attach(g);a.remove(g)}if(ht){ht.traverse(x=>{if(x.isMesh)has=true});if(has){o.head.remove(ht)}}
  // Eye mounts on frogs stay with the skull. Keep up to two ear joints in
  // crowds, and animate the gills individually in the close-up model.
  const ears=(detail||o.bunny)&&o.rig.earGain&&o.ears.length<=2?o.ears.filter(e=>e.parent===o.head):[];
  const tail=detail&&!o.bunny&&o.tail.visible&&o.tail.children.length&&o.tail.parent===o.me?o.tail:null;
  if(tail)o.me.remove(tail);
  for(const e of ears)o.head.remove(e);
  for(const g of k)g.parent.remove(g);if(cp)o.me.remove(cp);bakeJoint(o.me,m);k.forEach((g,i)=>{bakeJoint(g,m);if(g===o.head&&has){const hp=ht.position.clone(),hs=ht.scale.clone(),hr=ht.rotation.clone();ht.position.set(0,0,0);ht.scale.set(1,1,1);ht.rotation.set(0,0,0);bakeJoint(ht,m);ht.position.copy(hp);ht.scale.copy(hs);ht.rotation.copy(hr);g.add(ht);o.hat=ht}o.me.add(g)});for(const[g,a]of mv){const p=g.position.clone(),r=g.quaternion.clone(),s=g.scale.clone();g.position.set(0,0,0);g.quaternion.identity();g.scale.set(1,1,1);bakeJoint(g,m);g.position.copy(p);g.quaternion.copy(r);g.scale.copy(s);a.add(g);g.mb=null;Craft.hook(g)}if(ht&&ht.mv){ht.mb=null;Craft.hook(ht)}if(cp)o.me.add(cp);if(['pal','hat','specs','back','held','shoes'].some(q=>(byId(L[q])||{}).mk))Craft.halo(o,L);o.ears=ears;
  for(const [g,parent] of sockets){bakeJoint(g,m);parent.add(g)}
  for(const e of ears){bakeJoint(e,m);o.head.add(e)}
  if(tail){bakeJoint(tail,m);o.me.add(tail)}
  o.rig.knot=null;
  o.lids=[];o.tail=tail;
  o.pet=pet(L.pet,L.petw,undefined,true);if(o.pet){delete o.pet.wings;delete o.pet.fin;delete o.pet.bonnet;delete o.pet.petEyes;bakeJoint(o.pet,m);if(o.pet.baby)o.pet.position.set(-1.35,o.pet.foot*1.25,.15);o.pet.scale.multiplyScalar(1.25);o.root.add(o.pet)}o.repaint=q=>o.root.traverse(x=>{if(x.isMesh&&x.material.keep)x.material=q});return o}
 // small: build something with fewer triangles. pack: joins everything that never moves by itself into one piece
 const small=f=>{const o=low;low=true;try{return f()}finally{low=o}},pack=(g,skip=[],m)=>{g.updateMatrixWorld(true);const l=[],walk=o=>{if(skip.includes(o)||!o.visible)return;if(o.isMesh){const M=o.material;if(!M.transparent&&M.isMeshStandardMaterial&&!(M.emissive&&M.emissive.getHex())&&!M.vertexColors)l.push(o)}o.children.slice().forEach(walk)};walk(g);if(l.length<2)return g;const q=new T.Group();g.add(q);q.updateMatrixWorld(true);for(const o of l){if(o===g)continue;const kids=o.children.slice();for(const k of kids)o.parent.attach(k);q.attach(o)}bake(q,m||paint);return g};
 function nightcap(to,m,mini=false){
  const compact=low||mini;
  const cloth=m.clone();cloth.vertexColors=true;
  const cap=add(Rig.shared('nightcap'+compact,()=>ModelArt.nightcap(compact)),cloth,0,0,0,to);
  if(mini)cap.scale.setScalar(.334);
  return cap
 }
 return{nightcap,petMotion,round:Rig.round,palMove:Rig.play,moveName:Rig.moveName,bunnyBound:Rig.bound,wave:Rig.wave,bunnyHop:Rig.hop,raw(f){make.raw=true;try{return f()}finally{make.raw=false}},small,pack,seg,arc,topAt:(x,z)=>cloudTop(x,z)-centreHeight+.01,make,pet,cloud,racer,bake,joined,bakeIndexed:bakeJoint,isStockOrb:geo=>geo===XS||geo===LO||geo===MID||geo===HI,free,paint,quick,sway,KIN,mat,col,add,ball,orb,bit,group,shape,petal,tube};
})();
// ==== Gear: the models for hats, glasses, back items, outfits, shoes, held items, pets and clouds that came with version 2 ====
// Each function gets X: the pal's sizes and the building tools, so every item is shaped to the pal wearing it.
const Gear=(()=>{
 if(!T)return{hat:{},specs:{},back:{},suit:{},shoes:{},held:{},pet:{},deco:{},ko:{}};
 const PI=Math.PI,{mat,shape,petal}=Pals;
 const cyl=(X,a,b,h,m,x,y,z,to,open)=>X.add(new T.CylinderGeometry(a,b,h,X.seg(32),1,!!open),m,x,y,z,to);
 const ring=(X,r,t,m,x,y,z,to)=>{const o=X.add(new T.TorusGeometry(r,t,t<.05?X.seg(8):X.seg(12),X.seg(r<.2?24:r<.4?32:40)),m,x,y,z,to);o.rotation.x=PI/2;return o};
 const star=(X,k,m,x,y,z,to,d=.1)=>{const o=X.add(shape('star',d),m,x,y,z,to);o.scale.setScalar(k);return o};
 const hat={
  captain(X){const {ball,hat:g,m,gold}=X;const w=X.mat('#fff0d0');cyl(X,.52,.5,.2,m,0,.1,0,g);ball(.62,w,0,.32,0,g,1.06,.42,1.04);ring(X,.5,.03,gold,0,.04,0,g);const b=ball(.4,X.mat('#4a3423'),0,.02,.4,g,1.05,.14,.75);b.rotation.x=.25;star(X,.11,gold,0,.17,.5,g)},
  antenna(X){const {ball,tube,hat:g,m,gold}=X;ball(.3,m,0,.12,0,g,1.1,.4,1);for(const s of[-1,1]){tube([[s*.12,.18,0],[s*.24,.42,.03],[s*.22,.62,0],[s*.34,.8,0]],.03,m,g);star(X,.14,gold,s*.35,.92,-.04,g,.3)}},
  bobble(X){const {ball,hat:g,m}=X,w=X.mat('#fff0c4');ball(.62,m,0,.06,0,g,1.06,.92,1.05);const r=ring(X,.6,.12,w,0,.06,0,g);r.scale.y=.98;ball(.2,w,0,.7,0,g);for(let i=0;i<8;i++){const a=i/8*2*PI;ball(.07,w,Math.sin(a)*.57,.32,Math.cos(a)*.56,g,1,1,.7)}},
  tiara(X){const {ball,hat:g,gold}=X;const bp=[];for(let i=0;i<=16;i++){const a=(i/16*2-1)*.72,x=Math.sin(a)*(X.HX+.02),z=.3,k=Math.sqrt(Math.max(0,1-(x/(X.HX+.02))**2-(z/X.HZ)**2));bp.push([x,k*(X.HY+.02)-.7*X.ky,z-.04])}X.tube(bp,.05,gold,g);const a=[[0,.3,.42,.17],[-.2,.21,.4,.12],[.2,.21,.4,.12],[-.36,.13,.32,.09],[.36,.13,.32,.09]];for(const [x,h,z,r] of a){const p=X.add(petal(r,h*1.35,.3),gold,x,.12-Math.abs(x)*.16,z+.02,g);p.scale.z=.5;ball(r*.36,X.mat(x?'#8edcf2':'#ff7f9a',{roughness:.2}),x,.18-Math.abs(x)*.16,z+r*.5,g)}},
  chef(X){const {ball,hat:g,m}=X;cyl(X,.5,.47,.42,m,0,.2,0,g);for(let i=0;i<6;i++){const a=i/6*2*PI;ball(.3,m,Math.sin(a)*.32,.55,Math.cos(a)*.32,g,1,.9,1)}ball(.36,m,0,.66,0,g);ring(X,.48,.045,X.mat('#ffb98a'),0,.06,0,g)},
  dino(X){const {ball,hat:g,m}=X,w=X.mat('#fff0c4'),or=X.mat('#ffa53d'),d=X.dark;ball(.66,m,0,.02,0,g,1.07,.8,1.06);for(const s of[-1,1]){ball(.17,m,s*.3,.46,.24,g);ball(.12,w,s*.31,.49,.34,g);ball(.065,d,s*.31,.49,.43,g)}for(let i=0;i<5;i++){const p=X.add(petal(.075,.17,.3),w,(i-2)*.2,.06,.7-Math.abs(i-2)*.06,g);p.rotation.x=PI}for(let i=0;i<3;i++){const p=X.add(petal(.15,.34,.3),or,0,.5-i*.14,-.02-i*.26,g);p.rotation.x=-.35-i*.5;p.scale.x=.6}},
  sun(X){const {ball,hat:g,m,gold}=X;const q=X.group(0,.05,.04,g);q.rotation.x=.08;for(let i=0;i<14;i++){const a=i/14*2*PI,b=ball(.25,m,Math.sin(a)*.55,.02,Math.cos(a)*.55,q,.62,.34,1.25);b.rotation.y=a;b.rotateX(.42)}ball(.48,X.mat('#8a5a34'),0,.1,0,q,1,.5,1);for(let i=0;i<12;i++){const a=i*2.4,r=.09+i%4*.08;ball(.035,gold,Math.sin(a)*r,.32-r*r*.6,Math.cos(a)*r,q)}},
  mohawk(X){const {hat:g}=X;['#ff8f7a','#ffc445','#7fe0b0','#4cc8dc','#ff9fb0'].forEach((c,i)=>{const a=.75-i*.42,p=X.add(petal(.19,.6-Math.abs(i-1.5)*.05,.3),X.mat(c),0,Math.cos(a)*.44-.32,Math.sin(a)*.62,g);p.rotation.x=a*.95;p.scale.x=.62})},
  knight(X){const {ball,hat:g,m,gold}=X;ball(.66,m,0,.04,0,g,1.06,.82,1.05);const r=ring(X,.67,.06,gold,0,.04,0,g);r.scale.y=.99;const cp=[];for(let i=0;i<=16;i++){const a=(i/16*2-1)*1.45;cp.push([0,.04+Math.cos(a)*.555,Math.sin(a)*.7])}X.tube(cp,.045,gold,g);for(let i=0;i<4;i++){const b=ball(.17,X.mat(i%2?'#ff8f7a':'#ff6f61'),0,.66+Math.sin(i*.9)*.14-i*.06,.05-i*.2,g,.75,1.1,1.1);b.rotation.x=-.4*i}for(let i=0;i<5;i++)ball(.04,gold,(i-2)*.24,.16-Math.abs(i-2)*.01,.64-Math.abs(i-2)*.055,g)},
  cupcake(X){const {ball,hat:g,m}=X;cyl(X,.56,.46,.32,X.mat('#ffa53d'),0,.12,0,g);for(let i=0;i<14;i++){const a=i/14*2*PI;ball(.055,X.mat('#ffc56b'),Math.sin(a)*.51,.12,Math.cos(a)*.51,g,1,2.8,1)}ball(.6,m,0,.34,0,g,1,.42,1);ball(.44,m,0,.55,0,g,1,.5,1);ball(.27,m,0,.74,0,g,1,.6,1);ball(.13,X.mat('#ff5f55'),0,.95,0,g);['#ffe066','#4cc8dc','#7fe0b0'].forEach((c,j)=>{for(let i=0;i<4;i++){const a=i*1.57+j*.5,r=.52-j*.11;ball(.035,X.mat(c),Math.sin(a)*r,.45+j*.16,Math.cos(a)*r,g,1,1,1.8)}})},
  cowboy(X){const {ball,hat:g,m,gold}=X;const b=cyl(X,.86,.8,.07,m,0,.08,0,g);b.scale.x=1.05;for(const s of[-1,1]){const e=ball(.32,m,s*.78,.17,0,g,.3,.42,1.7);e.rotation.z=s*-.3}ball(.44,m,0,.3,0,g,1,1,1.05);for(const s of[-1,1])ball(.2,m,s*.16,.64,0,g,1,.8,1.4);ring(X,.445,.05,X.mat('#ff8f7a'),0,.18,0,g);star(X,.09,gold,0,.2,.46,g)},
  pumpkin(X){const {ball,tube,hat:g,m}=X;for(let i=0;i<8;i++){const a=i/8*2*PI;ball(.34,m,Math.sin(a)*.27,.26,Math.cos(a)*.27,g,.85,1.02,.85)}const gr=X.mat('#6fcf6a');tube([[0,.52,0],[.02,.7,0],[.1,.82,0]],.06,gr,g);const l=ball(.16,gr,-.2,.62,.06,g,1.3,.3,.8);l.rotation.z=.4;for(const s of[-1,1])ball(.05,X.dark,s*.16,.3,.585,g,1,1.4,.5);X.arc(.07,.02,X.dark,0,.22,.595,g,true)},
  bucket(X){const {hat:g,m}=X;cyl(X,.42,.52,.42,m,0,.28,0,g);X.ball(.42,m,0,.49,0,g,1,.18,1);cyl(X,.52,.78,.2,m,0,.06,0,g);const w=X.mat('#fff0c4');ring(X,.505,.035,w,0,.17,0,g);for(let i=0;i<5;i++){const a=i*1.257;X.ball(.07,w,Math.sin(a)*.47,.33,Math.cos(a)*.47,g,1,1,.6).rotation.y=a}},
  nest(X){const {ball,hat:g,m}=X;for(let i=0;i<3;i++){const r=ring(X,.42+i*.05,.09,X.mat(i%2?'#c98f5a':'#b5774a'),0,.06+i*.09,0,g);r.rotation.z=i*.5}ball(.4,X.mat('#a56c40'),0,.06,0,g,1,.35,1);const y=X.mat('#ffe066');ball(.24,y,0,.42,0,g);for(const s of[-1,1]){ball(.035,X.dark,s*.08,.47,.21,g);ball(.09,y,s*.23,.38,0,g,.5,1,1)}const k=X.add(petal(.05,.1,.3),X.mat('#ff9f43'),0,.42,.23,g);k.rotation.x=PI/2;ball(.13,X.mat('#bfe9fb'),-.3,.26,.14,g,1,1.25,1);ball(.13,X.mat('#ffd9cf'),.3,.26,-.1,g,1,1.25,1)}};
 // which hats need the ears to move aside
 const tiny=['antenna','tiara','mohawk'];
 // ---- glasses: one per eye, g sits just in front of the eye ----
 const specs={
  dive(X,s,g,gm,lens){X.add(new T.TorusGeometry(.33,.06,12,X.seg(36)),gm,0,0,0,g);X.ball(.31,mat('#a9e4fa',{transparent:true,opacity:.45,roughness:.1}),0,0,-.02,g,1,1,.25)},
  d3(X,s,g,gm){const b=(w,h,x,y)=>X.add(new T.BoxGeometry(w,h,.07),gm,x,y,0,g);b(.6,.07,0,.22);b(.6,.07,0,-.22);b(.07,.5,-.28,0);b(.07,.5,.28,0);X.add(new T.BoxGeometry(.52,.4,.03),mat(s<0?'#ff7f6e':'#4cc8dc',{transparent:true,opacity:.6,roughness:.15}),0,0,0,g)},
  mono(X,s,g,gm){if(s<0)return;X.add(new T.TorusGeometry(.28,.045,12,X.seg(40)),gm,0,0,0,g);X.ball(.26,mat('#dff4fb',{transparent:true,opacity:.35,roughness:.1}),0,0,-.02,g,1,1,.2);for(let i=0;i<6;i++)X.ball(.028,gm,.29+i*.012,-.05-i*.08,-.03-i*.02,g)},
  goggle(X,s,g,gm){X.add(new T.TorusGeometry(.27,.085,12,X.seg(36)),gm,0,0,0,g);X.ball(.26,mat('#ffcf6b',{transparent:true,opacity:.55,roughness:.1}),0,0,0,g,1,1,.35)},
  flower(X,s,g,gm){for(let i=0;i<7;i++){const a=i/7*2*PI;X.ball(.12,gm,Math.cos(a)*.31,Math.sin(a)*.31,-.02,g,1,1,.45)}X.add(new T.TorusGeometry(.25,.035,10,X.seg(34)),mat('#ffd45e'),0,0,.03,g)},
  cat(X,s,g,gm){X.add(new T.TorusGeometry(.27,.05,12,X.seg(36)),gm,0,0,0,g).scale.y=.86;const p=X.add(petal(.1,.27,.3),gm,s*.24,.15,-.01,g);p.rotation.z=-s*.95;p.scale.z=.5;X.ball(.035,mat('#fff0b3'),s*.35,.24,.03,g)},
  pixel(X,s,g,gm){const b=(w,h,x,y)=>X.add(new T.BoxGeometry(w,h,.1),gm,x,y,.02,g);b(.68,.16,0,.2);b(.6,.16,0,.05);b(.5,.14,0,-.1);b(.3,.12,0,-.22);X.add(new T.BoxGeometry(.1,.07,.02),mat('#fff0b3'),-.15,.17,.075,g)},
  swirl(X,s,g,gm){for(const r of[.27,.18,.09])X.add(new T.TorusGeometry(r,.032,10,X.seg(34)),gm,0,0,.02+(.27-r)*.2,g)}};
 // ---- back items. bk is scaled to the body, y .64 is the middle of the back ----
 const o_prop=(X,g)=>{X.o.fan=g};
 const back={
  rocket(X){const {ball,bk,km}=X;X.strap(X.gold);
   const flame=X.socket(X.group(0,.24,-.68,bk),'jet');
   for(const s of[-1,1]){cyl(X,.19,.19,.62,km,s*.24,.68,-.68,bk);const c=X.add(petal(.2,.36,.2),mat('#ff7f6e'),s*.24,1.02,-.68,bk);cyl(X,.12,.18,.14,mat('#6b5a4a'),s*.24,.32,-.68,bk);const f=X.add(petal(.12,.34,.12),mat('#ffb52e',{emissive:X.col('#ff8a2e'),emissiveIntensity:.45}),s*.24,0,0,flame);f.rotation.x=PI;
   ball(.07,mat('#fff5ac',{emissive:X.col('#ffd966'),emissiveIntensity:.5}),s*.24,-.1,-.061,flame,.86,1.7,.86);ring(X,.195,.03,X.gold,s*.24,.8,-.68,bk);const w=ball(.18,mat('#ff7f6e'),s*.48,.5,-.66,bk,.8,1.1,.22);w.rotation.z=s*.5}ball(.2,X.gold,0,.7,-.62,bk,1.2,1.3,.8);star(X,.09,mat('#fff0b3'),0,.7,-.8,bk).rotation.y=PI},
  dino(X){const {ball,bk,km}=X,sp=mat('#ffa53d');[[1.0,-.42,.2],[.72,-.56,.26],[.42,-.58,.25]].forEach(([y,z,r],i)=>{const p=X.add(petal(r,r*1.75,.3),sp,0,y,z,bk);p.rotation.x=-PI/2+.42-i*.22;p.scale.x=.5});X.tube([[0,.34,-.4],[0,.2,-.72],[.03,.2,-1.0],[.08,.34,-1.22]],.15,km,bk);ball(.21,km,0,.27,-.58,bk);for(const [y,z,r,a] of[[.36,-.76,.13,-.9],[.36,-1.0,.11,-.4]]){const p=X.add(petal(r,r*1.9,.3),sp,.02,y,z,bk);p.rotation.x=a+.4;p.scale.x=.5}},
  beetle(X){const {ball,bk,km}=X;X.strap(X.dark);for(const s of[-1,1]){const w=ball(.5,km,s*.25,.66,-.55,bk,.82,1.18,.55);w.rotation.z=s*.13;for(const [x,y,r] of[[.3,.88,.1],[.36,.55,.11],[.17,.32,.08]]){const dx=(s*x-s*.25)/.41,dy=(y-.66)/.59,dz=Math.sqrt(Math.max(.05,1-dx*dx-dy*dy));ball(r,X.dark,s*x,y,-.55-dz*.275,bk,1,1,.35)}}ball(.24,X.dark,0,1.13,-.56,bk,1.15,.75,.9)},
  guitar(X){const {ball,bk,km}=X;const st=X.add(new T.TorusGeometry(.6,.045,8,X.seg(36)),mat('#6b3f1d'),0,.66,-.02,bk);st.rotation.set(.1,PI/2-.0,0);st.rotation.y=.85;st.scale.set(.96,.93,1);const g=X.group(0,.6,-.72,bk);g.rotation.z=.72;const d=(r,y)=>{cyl(X,r+.04,r+.04,.14,mat('#fff0c4'),0,y,0,g).rotation.x=PI/2;cyl(X,r,r,.2,km,0,y,0,g).rotation.x=PI/2};d(.36,-.24);d(.27,.16);cyl(X,.12,.12,.03,X.dark,0,-.02,-.11,g).rotation.x=PI/2;X.add(new T.BoxGeometry(.11,.86,.08),mat('#8a5a34'),0,.62,-.08,g);X.add(new T.BoxGeometry(.2,.24,.1),mat('#ff7f6e'),0,1.13,-.08,g);for(const s of[-1,1])for(const y of[1.07,1.18])ball(.035,X.gold,s*.12,y,-.08,g);X.add(new T.BoxGeometry(.26,.06,.05),mat('#6b3f1d'),0,-.34,-.12,g);for(const x of[-.03,0,.03])X.add(new T.BoxGeometry(.008,1.34,.008),mat('#fff0c4'),x,.33,-.145,g)},
  shield(X){const {bk,km,gold}=X;X.strap(mat('#8a5a34'));const s=new T.Shape();s.moveTo(0,.62);s.bezierCurveTo(.22,.5,.4,.46,.54,.45);s.bezierCurveTo(.58,-.1,.36,-.46,0,-.66);s.bezierCurveTo(-.36,-.46,-.58,-.1,-.54,.45);s.bezierCurveTo(-.4,.46,-.22,.5,0,.62);const mk=(k,d,m,z)=>{const o=X.add(new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:.04,bevelThickness:.04,bevelSegments:X.low?1:3,curveSegments:X.seg(14)}),m,0,.66,z,bk);o.scale.set(k,k,1);return o};mk(1,.08,gold,-.78);mk(.82,.08,km,-.84);const q=star(X,.24,mat('#fff0b3'),0,.68,-.88,bk);q.rotation.y=PI;X.ball(.34,mat('#8a5a34'),0,.66,-.6,bk,1,1.1,.5)},
  candyw(X){const {ball,bk,km}=X;X.o.flap=[-1,1].map(s=>{const g=X.group(s*.2,.8,-.52,bk);g.s=s;ball(.13,mat('#fff0c4'),s*.06,0,0,g);for(const [x,y,r,c] of[[.56,.3,.4,0],[.46,-.24,.29,1]]){const m=c?mat('#8edcf2'):km;const o=cyl(X,r,r,.12,m,s*x,y,0,g);o.rotation.x=PI/2;for(const z of[-.07,.07])for(const k of[.72,.4]){X.add(new T.TorusGeometry(r*k,.035,8,X.seg(28)),mat('#fff0c4'),s*x,y,z,g)}}return g})},
  butter(X){const {ball,bk,km}=X;X.o.flap=[-1,1].map(s=>{const g=X.group(s*.18,.82,-.52,bk);g.s=s;ball(.12,X.dark,s*.04,0,0,g,1,1.4,1);const w=(x,y,r,a,sx,sy,m,z)=>{for(const q of z?[-z,z]:[0])ball(r,m,s*x,y,q,g,sx,sy,.12).rotation.z=s*a};const pk=mat('#ff9fb0'),gd=mat('#ffe08a');w(.62,.42,.5,.62,1.25,.8,km);w(.46,-.32,.36,-.6,1.2,.8,km);w(.68,.48,.3,.62,1.2,.75,pk,.05);w(.48,-.34,.2,-.6,1.2,.75,gd,.05);w(1.0,.74,.07,0,1,1,gd,.05);return g})},
  fan(X){const {ball,bk,km}=X;X.strap(mat('#6b5a4a'));ball(.36,km,0,.66,-.6,bk,1.05,1.15,.7);const g=X.group(0,.62,-.92,bk);o_prop(X,g);X.add(new T.TorusGeometry(.5,.045,10,X.seg(36)),X.gold,0,.62,-.92,bk);for(let i=0;i<4;i++){const a=i*PI/2+PI/4;X.tube([[Math.sin(a)*.2,.62+Math.cos(a)*.2,-.72],[Math.sin(a)*.5,.62+Math.cos(a)*.5,-.92]],.025,X.gold,bk)}ball(.11,X.gold,0,0,-.02,g);for(let i=0;i<3;i++){const a=i*2.094,b=ball(.22,mat(['#ff8f7a','#ffd45e','#7fe0b0'][i]),Math.sin(a)*.24,Math.cos(a)*.24,0,g,.55,1,.16);b.rotation.z=-a;b.rotateY(.35)}},
  tank(X){const {ball,bk,km}=X;X.strap(mat('#4a5a66'));for(const s of[-1,1]){cyl(X,.18,.18,.6,km,s*.2,.64,-.66,bk);ball(.18,km,s*.2,.94,-.66,bk);ball(.18,km,s*.2,.34,-.66,bk);cyl(X,.06,.06,.12,X.gold,s*.2,1.14,-.66,bk);ring(X,.185,.025,mat('#fff0c4'),s*.2,.78,-.66,bk)}cyl(X,.045,.045,.44,X.gold,0,1.16,-.66,bk).rotation.z=PI/2;X.add(new T.BoxGeometry(.5,.12,.12),mat('#4a5a66'),0,.54,-.53,bk)}};
 // ---- outfits: a soft shell that hugs the body, with sleeves ----
 const suitTools=X=>{const {bw,bh,bd,me,o}=X,A=.665*bw,B=.645*bh,C=.655*bd,cy=.63*bh;
  X.shell=(m,t0=0,t1=PI,k=1)=>{
   // Tailoring is done by the transform. These fixed panels keep their
   // own folded hem shading even when a dye is shared with a sleeve.
   const rows=X.seg(Math.max(8,Math.ceil(20*(t1-t0)/PI))),columns=X.seg(32);
   const build=()=>new T.SphereGeometry(1,columns,rows,0,2*PI,t0,t1-t0);
   const panel=X.shared?X.shared('coat:'+columns+':'+t0+':'+t1,()=>{
    const geo=build(),p=geo.attributes.position;
    const rgb=new Float32Array(p.count*3);
    for(let i=0;i<p.count;i++){
     const y=p.getY(i),u=Math.floor(i/(columns+1))/rows;
     const pleat=Math.cos(8*Math.PI*(i%(columns+1))/columns);
     const light=.97-.14*Math.max(0,-y)-.1*Math.max(0,y)+.046*pleat*u*u;
     rgb.set([light+.022,light,light+.015],i*3)
    }
    geo.setAttribute('color',new T.BufferAttribute(rgb,3));geo.dye=true;return geo
   }):build();
   const fabric=panel.dye?m.clone():m;
   if(panel.dye)fabric.vertexColors=true;
   const g=X.add(panel,fabric,0,cy,0,me);
   g.scale.set(A*k,B*k,C*k);return g
  };
  X.at=(az,th,out=0)=>[A*(1+out)*Math.sin(th)*Math.sin(az),cy+B*(1+out)*Math.cos(th),C*(1+out)*Math.sin(th)*Math.cos(az)];
  X.hem=(th,m,t=.05,k=1.01)=>{const s=Math.sin(th)*k,h=X.add(new T.TorusGeometry(1,t/.6,X.seg(8),X.seg(36)),m,0,cy+B*Math.cos(th),0,me);h.rotation.x=PI/2;h.scale.set(A*s,C*s,.62);return h};
  X.dot=(az,th,r,m,k=.45)=>{const p=X.at(az,th,.01),b=X.ball(r,m,...p,me,1,1,k);b.rotation.set(0,az,0);b.rotateX(th-PI/2);return b};
  X.sleeve=(m,cuff,len=1.95)=>o.arms.forEach(a=>{const s=a.s,q=X.armK,c=X.P==='chick',g=X.group(s*.1,-.17,.05,a);g.rotation.z=s*.3;const e=X.add(new T.SphereGeometry(1,X.seg(20),X.seg(12),0,2*PI,0,len),m,0,0,0,g),R=.2*q;e.scale.set(R*(c?.82:1),R*1.6,R*(c?1.38:1.04));if(cuff){const t=X.add(new T.TorusGeometry(1,.2,8,X.seg(24)),cuff,0,R*1.6*Math.cos(len),0,g);t.rotation.x=PI/2;const z=Math.sin(len);t.scale.set(R*(c?.82:1)*z,R*(c?1.38:1.04)*z,R)}})};
 const D=c=>mat(c,{side:T.DoubleSide});
 const suit={
  sailor(X){const w=D('#fff0d0'),b=D('#3f9be0');X.shell(w,0,2.2);X.hem(2.2,b);for(const t of[1.25,1.55,1.85])X.hem(t,b,.03);X.sleeve(w,b);X.dot(0,1.02,.1,mat('#ff7f6e'),.6)},
  space(X){const w=D('#f1ead8'),o=mat('#ffa53d');X.shell(w);X.sleeve(w,o,2.15);X.hem(1.95,o,.045);const p=X.at(0,1.35,.02),g=X.group(p[0],p[1],p[2],X.me);X.add(new T.BoxGeometry(.36,.24,.08),mat('#8edcf2'),0,0,0,g);X.ball(.04,mat('#ff6f61'),-.1,.04,.05,g);X.ball(.04,mat('#ffd45e'),0,.04,.05,g);X.ball(.04,mat('#6fcf6a'),.1,.04,.05,g);X.add(new T.BoxGeometry(.24,.04,.03),mat('#fff0c4'),0,-.06,.05,g);star(X,.05,X.gold,...X.at(-.75,1.2,.02),X.me).rotation.y=-.75},
  sweater(X){const m=D(X.sw),w=mat('#fff0c4');X.shell(m,0,2.25);X.hem(2.25,w,.075);X.hem(2.1,m,.05);X.sleeve(m,w,2);for(let i=0;i<12;i++){X.dot(i/12*2*PI,1.35,.055,w);X.dot((i+.5)/12*2*PI,1.6,.045,mat('#ffd45e'))}X.hem(1.18,w,.025)},
  robe(X){const m=D(X.sw),w=mat('#fff3d8'),d=X.dark;X.shell(m,0,2.55);X.hem(2.5,w,.13,1.04);X.sleeve(m,w,2);for(let i=0;i<9;i++)X.ball(.03,d,...X.at(i/9*2*PI+.2,2.42,.13),X.me);for(let i=0;i<6;i++)X.ball(.095,w,...X.at(0,1.05+i*.24,.0),X.me,1,1,.6);X.hem(1.72,X.gold,.05);X.ball(.1,X.gold,...X.at(0,1.72,.08),X.me)},
  apron(X){const m=D(X.sw),w=mat('#fff0c4');const g=X.add(new T.SphereGeometry(1,X.seg(30),X.seg(22),PI/2-.95,1.9,.75,1.55),D('#fff0d0'),0,.63*X.bh,0,X.me);g.scale.set(.685*X.bw,.665*X.bh,.675*X.bd);X.hem(1.5,m,.05);const p=X.at(0,1.95,.05),q=X.group(...p,X.me);q.rotation.x=.35;X.ball(.17,m,0,0,0,q,1.3,.75,.3);const h=X.add(shape('heart',.08),mat('#ff7f8e'),0,-.0,.05,q);h.scale.setScalar(.06);for(const s of[-1,1]){X.ball(.12,m,s*.12,X.at(PI,1.5)[1],-.7*X.bd,X.me,1.2,.8,.5).rotation.z=s*.4}X.dot(0,1.1,.06,X.gold)},
  dino(X){const m=D(X.sw),w=mat('#f3f7b8');X.shell(m);X.sleeve(m,null,2.2);const b=X.ball(.45,w,0,.57*X.bh,.25*X.bd,X.me,X.bw,1.05*X.bh,.95*X.bd);for(let i=0;i<3;i++){const y=.36+i*.16,k=Math.sqrt(1-((y-.57)/.48)**2);const t=X.add(new T.TorusGeometry(1,.05,6,X.seg(16),1.5),mat('#d6e08a'),0,y*X.bh,.25*X.bd,X.me);t.rotation.set(-PI/2,0,PI/2+PI/2+PI/2-.75+PI);t.rotation.set(PI/2,0,PI/2-.75);t.scale.set(.45*X.bw*k,.44*X.bd*k,.5)}if(X.K!=='dino')for(let i=0;i<4;i++){const p=X.add(petal(.12,.24,.3),mat('#ffa53d'),...X.at(PI,.85+i*.32,-.05),X.me);p.rotation.x=-.75-i*.32;p.scale.x=.55}},
  leaf(X){const a=mat('#7fd07a',{side:T.DoubleSide}),b=mat('#a5e070',{side:T.DoubleSide});X.shell(D('#8fd884'),0,2.0);for(const [t,n,m,k] of[[2.02,11,a,0],[1.72,11,b,.5]])for(let i=0;i<n;i++){const z=(i+k)/n*2*PI,p=X.at(z,t,.05),l=X.ball(.2,m,...p,X.me,.72,1.25,.24);l.rotation.set(0,z,0);l.rotateX(-.35)}for(let i=0;i<5;i++){const z=(i-2)*.42;const p=X.at(z,1.12,.03),g=X.group(...p,X.me);g.rotation.y=z;for(let j=0;j<5;j++)X.ball(.045,mat(i%2?'#ff9fb0':'#fff0c4'),Math.cos(j*1.257)*.055,Math.sin(j*1.257)*.055,0,g,1,1,.6);X.ball(.035,X.gold,0,0,.03,g)}},
  jacket(X){const m=D(X.sw),z=mat('#fff0c4'),t=D('#fff0d0');X.shell(t,0,2.15);const j=X.add(new T.SphereGeometry(1,X.seg(40),X.seg(24),PI/2+.42,2*PI-.84,.3,1.85),m,0,.63*X.bh,0,X.me);j.scale.set(.7*X.bw,.68*X.bh,.69*X.bd);X.sleeve(m,z,2.05);for(const s of[-1,1]){const pts=[];for(let i=0;i<=8;i++)pts.push(X.at(s*.44,.75+i*.175,.06));X.tube(pts,.035,X.gold,X.me);const q=star(X,.07,X.gold,...X.at(s*.95,1.25,.06),X.me,.1);q.rotation.y=s*.95}const h=X.add(shape('heart',.08),mat('#ff7f6e'),...X.at(0,1.42,.01),X.me);h.scale.setScalar(.1)},
  armour(X){const m=D(X.sw),d=mat('#8fa6b5');X.shell(m,0,2.0);X.hem(2.0,X.gold,.05);for(let i=0;i<10;i++){const z=(i+.5)/10*2*PI,l=X.ball(.17,i%2?m:d,...X.at(z,2.12,.03),X.me,1,1,.35);l.rotation.y=z}X.sleeve(m,X.gold,1.7);X.o.arms.forEach(a=>X.ball(.2*X.armK,m,a.s*.05,-.02,.05,a,1.15,.85,1.15));for(const s of[-1,1])for(const t of[1.1,1.75])X.dot(s*.5,t,.04,X.gold);const h=X.add(shape('heart',.1),mat('#ff7f6e'),...X.at(0,1.4,.01),X.me);h.scale.setScalar(.13)},
  tutu(X){const m=D(X.sw),w=mat('#fff0c4');X.shell(m,0,1.95);X.sleeve(m,w,1.35);const cs=['#ffb8c6','#ffe08a','#b9f0d2'];cs.forEach((c,j)=>{const n=13;for(let i=0;i<n;i++){const z=(i+j*.33)/n*2*PI,p=X.at(z,1.78+j*.1,.16-j*.03),l=X.ball(.18,mat(c),...p,X.me,.9,.26,1.05);l.rotation.y=z;l.rotateX(.28+j*.22)}});X.hem(1.62,w,.055);const h=X.add(shape('heart',.1),mat('#ff7f8e'),...X.at(0,1.2,.02),X.me);h.scale.setScalar(.1)}};
 // ---- shoes: g is one leg, the foot is a ball at (0,-.06,.08) ----
 const foot=(X,g,m,k=1)=>{const b=X.ball(.262,m,0,-.045,.085,g,1.02*k,.8,1.3*k);return b},cuff=(X,g,m,y=.12,r=.225,t=.05)=>ring(X,r+.025,t,m,0,y,.05,g),sole=(X,g,m,k=1)=>{
  // Lift the toe and keep the heel planted on the existing ground plane.
  const build=()=>{
   const line=[[.001,-.03,.75],[.236,-.03,.78],[.261,-.023,.87],[.269,-.007,1.05],
    [.266,.012,1],[.254,.025,.88],[.001,.025,.88]];
   const geo=ModelArt.turned(line,X.seg(24)),p=geo.attributes.position;
   for(let i=0;i<p.count;i++){
    const toe=Math.max(0,(p.getZ(i)-.105)/.164);
    p.setY(i,p.getY(i)+.034*toe*toe)
   }
   return geo
  };
  const geo=X.shared?X.shared('sole'+X.low,build):build();
  const rubber=m.clone();rubber.vertexColors=true;
  const s=X.add(geo,rubber,0,-.215,.09,g);s.scale.set(k,1,1.3*k);return s
 };
 const shoes={
  flipper(X,g,m,s){foot(X,g,m);const f=X.ball(.3,m,0,-.18,.42,g,1.15,.16,1.35);for(const x of[-.14,0,.14])X.ball(.03,mat('#fff0c4'),x,-.13,.46,g,1,.7,6);cuff(X,g,mat('#fff0c4'),.1)},
  moon(X,g,m){foot(X,g,m,1.08);cyl(X,.25,.27,.2,m,0,.06,.0,g);cuff(X,g,mat('#ffa53d'),.13,.245,.055);sole(X,g,mat('#8a99a5'),1.12);X.ball(.05,mat('#4cc8dc'),0,.02,.33,g)},
  snow(X,g,m){foot(X,g,m,1.05);cyl(X,.24,.25,.2,m,0,.05,0,g);for(let i=0;i<9;i++){const a=i/9*2*PI;X.ball(.09,mat('#fff3e0'),Math.sin(a)*.24,.125,.06+Math.cos(a)*.25,g)}sole(X,g,mat('#8a5a34'),1.08);for(const y of[-.0,.07])X.ball(.025,X.gold,0,y,.36-y*.5,g,2.6,1,1)},
  gold(X,g,m){foot(X,g,m,1.03);const t=X.ball(.09,m,0,.02,.43,g);X.ball(.05,mat('#ff7f8e'),0,.09,.46,g);cuff(X,g,mat('#fff0c4'),.12,.225,.06);sole(X,g,mat('#d98a2e'),1.03);star(X,.05,mat('#fff0c4'),0,.05,.33,g).rotation.x=-.6},
  clog(X,g,m){foot(X,g,m,1.06);X.ball(.1,m,0,.0,.41,g);sole(X,g,mat('#c98f5a'),1.06);const h=X.add(shape('heart',.08),mat('#ff7f6e'),0,.1,.25,g);h.scale.setScalar(.06);h.rotation.x=-.8},
  dino(X,g,m){foot(X,g,m,1.1);for(const x of[-.15,0,.15]){const p=X.add(petal(.075,.17,.3),mat('#fff0c4'),x,-.14,.4-Math.abs(x)*.25,g);p.rotation.x=PI/2-.1}cuff(X,g,mat('#d6e08a'),.13,.22,.045)},
  rain(X,g,m){foot(X,g,m,1.05);cyl(X,.24,.235,.24,m,0,.05,0,g);cuff(X,g,mat('#fff0c4'),.16,.235,.035);sole(X,g,mat('#fff0c4'),1.05);for(const s of[-1,1]){X.ball(.04,X.dark,s*.08,-.01,.385,g)}X.ball(.05,mat('#ff8f7a'),0,-.07,.41,g,1.2,.7,.6)},
  sneak(X,g,m){foot(X,g,m,1.05);X.ball(.14,mat('#fff0c4'),0,-.09,.34,g,1.25,.9,.8);sole(X,g,mat('#fff0c4'),1.08);for(const y of[.02,.08])X.add(new T.BoxGeometry(.2,.025,.03),mat('#fff0c4'),0,y,.35-(y-.02)*1.4,g).rotation.x=-.7;cuff(X,g,mat('#ffc445'),.12,.22,.045)},
  iron(X,g,m){foot(X,g,m,1.05);cyl(X,.235,.24,.2,m,0,.05,0,g);cuff(X,g,X.gold,.14,.235,.035);for(let i=0;i<3;i++){const t=X.add(new T.TorusGeometry(.235-i*.012,.022,6,X.seg(20),PI),mat('#8fa6b5'),0,-.13,.16+i*.09,g);t.scale.y=1.05}sole(X,g,mat('#8fa6b5'),1.04)},
  candy(X,g,m){foot(X,g,m,1.03);for(const s of[-1,1])X.ball(.09,mat('#fff0c4'),s*.09,.07,.31,g,1.1,.8,.6).rotation.z=s*.5;X.ball(.05,mat('#ffd45e'),0,.07,.34,g);cuff(X,g,mat('#fff0c4'),.11,.215,.04);sole(X,g,mat('#ffb84d'),1.04)}};
 // ---- held items: y runs up along the item, 0 is where the hand is ----
 const held={
  scope(X,g,m){cyl(X,.1,.11,.4,m,0,.12,0,g);cyl(X,.12,.12,.34,X.mat('#8a5a34'),0,.46,0,g);cyl(X,.14,.14,.3,m,0,.76,0,g);for(const [y,r] of[[.3,.125],[.62,.145],[.9,.15],[-.08,.115]])ring(X,r,.025,X.gold,0,y,0,g);cyl(X,.12,.12,.02,X.mat('#bfe9fb'),0,.915,0,g)},
  flag(X,g,m){cyl(X,.03,.03,1.5,X.mat('#fff0c4'),0,.6,0,g);X.ball(.07,X.gold,0,1.37,0,g);const hinge=X.socket(X.group(.03,1.08,0,g),'flag');
   const p=new T.PlaneGeometry(.72,.46,X.seg(12),1),a=p.attributes.position;
   for(let i=0;i<a.count;i++)a.setZ(i,Math.sin(a.getX(i)*7)*.05);
   p.computeVertexNormals();X.add(p,X.mat(X.hw,{side:T.DoubleSide}),.36,0,0,hinge);
   const badge=X.group(.36,0,0,hinge);
   for(const z of[-1,1])star(X,.11,X.gold,0,0,z>0?.021:-.027,badge,.02);
   if(!X.low)X.o.banner={geometry:p,badge}
  },
  cocoa(X,g,m){const k=X.group(0,.12,0,g);k.rotation.set(-.5,0,.45);cyl(X,.24,.21,.38,m,0,.05,0,k);cyl(X,.21,.21,.03,X.mat('#8a5a34'),0,.235,0,k);const h=X.add(new T.TorusGeometry(.12,.04,8,X.seg(20)),m,-.26,.05,0,k);for(const [x,z] of[[-.07,.04],[.08,-.05],[.03,.1]])X.ball(.07,X.mat('#fff3e0'),x,.27,z,k);X.add(shape('heart',.06),X.mat('#ff7f8e'),0,.06,.2,k).scale.setScalar(.08)},
  sceptre(X,g,m){cyl(X,.045,.05,1.05,X.gold,0,.36,0,g);X.ball(.07,X.gold,0,-.17,0,g);ring(X,.1,.03,X.gold,0,.86,0,g);X.ball(.17,m,0,1.02,0,g);for(let i=0;i<4;i++){const a=i*1.571;X.ball(.045,X.gold,Math.sin(a)*.13,.93,Math.cos(a)*.13,g,1,2,1)}star(X,.09,X.gold,0,1.26,-.03,g,.3)},
  whisk(X,g,m){cyl(X,.06,.07,.42,m,0,.1,0,g);X.ball(.07,m,0,-.12,0,g);const w=X.mat('#e4e9ea',{roughness:.3});for(let i=0;i<4;i++){const t=X.add(new T.TorusGeometry(.17,.016,6,X.seg(28)),w,0,.6,0,g);t.scale.y=1.6;t.rotation.y=i*PI/4}ring(X,.06,.025,X.gold,0,.32,0,g)},
  bone(X,g,m){cyl(X,.08,.08,.7,m,0,.3,0,g);for(const y of[-.08,.68])for(const s of[-1,1])X.ball(.13,m,s*.09,y+(y>0?.06:-.06),0,g)},
  can(X,g,m){const k=X.group(.08,-.02,0,g);k.rotation.set(-.5,.4,.4);cyl(X,.2,.24,.36,m,0,-.08,0,k);X.tube([[.18,-.16,0],[.34,-.02,0],[.44,.18,0]],.045,m,k);const r=X.add(new T.CylinderGeometry(.12,.05,.1,X.seg(18)),X.gold,.47,.22,0,k);r.rotation.z=-.6;const h=X.add(new T.TorusGeometry(.18,.035,8,X.seg(24),PI),X.gold,0,.08,0,k);X.ball(.05,X.mat('#fff0c4'),-.08,-.05,.21,k,1,1,.5);X.ball(.05,X.mat('#fff0c4'),.05,-.05,.215,k,1,1,.5)},
  mic(X,g,m){cyl(X,.075,.055,.46,m,0,.12,0,g);ring(X,.085,.03,X.gold,0,.35,0,g);X.ball(.16,X.mat('#d5dde2',{roughness:.35}),0,.48,0,g);ring(X,.16,.02,X.mat('#8fa6b5'),0,.48,0,g);X.ball(.03,X.mat('#ff6f61'),0,.2,.075,g)},
  sword(X,g,m){cyl(X,.05,.05,.26,X.mat('#8a5a34'),0,.02,0,g);X.ball(.07,X.gold,0,-.13,0,g);const c=cyl(X,.05,.05,.42,X.gold,0,.18,0,g);c.rotation.z=PI/2;for(const s of[-1,1])X.ball(.07,X.gold,s*.22,.18,0,g);const b=X.ball(.12,m,0,.62,0,g,1,3.9,.42);X.ball(.035,X.mat('#fff3e0'),0,.62,0,g,1,10,1.62)},
  lolly(X,g,m){cyl(X,.032,.032,.95,X.mat('#fff0c4'),0,.32,0,g);const d=cyl(X,.32,.32,.13,m,0,.98,0,g);d.rotation.x=PI/2;for(const z of[-.07,.07])for(const [r,c] of[[.24,'#fff0c4'],[.13,'#ffd45e']])X.add(new T.TorusGeometry(r,.04,8,X.seg(28)),X.mat(c),0,.98,z,g);X.ball(.05,X.mat('#ff7f8e'),0,.98,0,g,1,1,1.9)}};
 // ---- pets: return where the face goes: [x, y, z, how far apart the eyes are] ----
 const petP={
  jelly(X,g,m){X.ball(.32,m,0,.08,0,g,1.05,.85,1);X.ball(.3,m,0,-.04,0,g,1.1,.35,1.05);for(let i=0;i<7;i++){const a=i/7*2*PI,x=Math.sin(a)*.2,z=Math.cos(a)*.2;X.tube([[x,-.08,z],[x*1.2,-.22,z*1.2],[x*.95,-.36,z*.95]],.035,X.mat(i%2?'#ffc4d6':'#ffe08a'),g)}for(const [x,y,z] of[[.14,.28,.12],[-.17,.24,.1],[0,.33,-.1]])X.ball(.04,X.mat('#fff0c4'),x,y,z,g);return[0,.02,.3,.1]},
  ufo(X,g,m){X.ball(.42,m,0,-.08,0,g,1,.32,1);ring(X,.42,.05,X.mat('#ffd45e'),0,-.08,0,g);X.ball(.26,X.mat('#9fe6b9'),0,.08,0,g,1,1,1);for(let i=0;i<8;i++){const a=i/8*2*PI;X.ball(.045,X.mat(i%2?'#ff8f7a':'#fff0b3'),Math.sin(a)*.33,-.17,Math.cos(a)*.33,g)}X.tube([[0,.3,0],[.02,.42,0],[.07,.5,0]],.016,X.dark,g);X.ball(.045,X.mat('#ff8f7a'),.07,.5,0,g);return[0,.13,.25,.085]},
  pengu(X,g,m){X.ball(.3,m,0,-.04,0,g,1,1.2,.95);X.ball(.23,X.mat('#fff3e0'),0,-.08,.115,g,1,1.18,.85);for(const s of[-1,1]){X.ball(.13,m,s*.29,-.05,0,g,.4,1.35,.8).rotation.z=s*.4;X.ball(.09,X.mat('#ffa53d'),s*.12,-.39,.08,g,1,.45,1.3)}const b=X.add(petal(.05,.1,.3),X.mat('#ffa53d'),0,.03,.29,g);b.rotation.x=PI/2;ring(X,.24,.055,X.mat('#ff7f6e'),0,-.06,.02,g).scale.set(1.1,1.05,1);return[0,.1,.27,.1,1]},
  cup(X,g,m){cyl(X,.27,.2,.3,X.mat('#ffa53d'),0,-.16,0,g);for(let i=0;i<12;i++){const a=i/12*2*PI;X.ball(.035,X.mat('#ffc56b'),Math.sin(a)*.235,-.16,Math.cos(a)*.235,g,1,3.9,1)}X.ball(.33,m,0,.08,0,g,1,.6,1);X.ball(.23,m,0,.24,0,g,1,.6,1);X.ball(.12,m,0,.36,0,g);X.ball(.075,X.mat('#ff5f55'),0,.49,0,g);return[0,.06,.32,.1]},
  egg(X,g,m){X.ball(.32,m,0,-.08,0,g,1,1.12,1);for(const [a,y,r] of[[.8,-.2,.07],[2.4,-.05,.08],[3.9,-.22,.07],[5.2,-.06,.06],[-.7,-.28,.05]]){const k=.32*Math.sqrt(Math.max(.05,1-((y+.08)/.358)**2));X.ball(r,X.mat('#ffc445'),Math.sin(a)*k,y,Math.cos(a)*k,g,1,1,1)}const h=X.mat('#9fe6b9');X.ball(.24,h,0,.18,.02,g);for(let i=0;i<9;i++){const a=i/9*2*PI,p=X.add(petal(.075,.13,.2),m,Math.sin(a)*.27,.06,Math.cos(a)*.27,g)}for(let i=0;i<3;i++){const p=X.add(petal(.055,.12,.3),X.mat('#ffa53d'),0,.4-i*.07,-.02-i*.11,g);p.rotation.x=-.3-i*.5}return[0,.2,.235,.09]},
  snail(X,g,m){X.ball(.17,X.mat('#ffe3b0'),.02,-.22,0,g,2.1,.7,1);X.ball(.2,X.mat('#ffe3b0'),.27,-.02,0,g);X.ball(.27,m,-.12,.02,0,g,1,1,.72);for(const s of[-1,1]){for(const r of[.18,.1])X.add(new T.TorusGeometry(r,.03,8,24),X.mat('#fff0c4'),-.12,.02,s*(.17+(.18-r)*.3),g);X.tube([[.3,.12,s*.07],[.33,.28,s*.1]],.02,X.mat('#ffe3b0'),g);X.ball(.045,X.mat('#ff8f7a'),.33,.29,s*.1,g)}return[.27,-.01,.185,.07,0,.115]},
  dragon(X,g,m){const b=X.mat('#ffe9a8');X.ball(.27,m,0,.1,0,g,1.1,1,1);X.ball(.22,m,0,-.2,-.02,g,1,1.05,.95);X.ball(.15,b,0,-.21,.09,g,1,1.1,.8);X.ball(.12,m,0,.03,.22,g,1.25,.7,.8);for(const s of[-1,1]){const h=X.add(petal(.05,.15,.3),b,s*.14,.32,-.02,g);h.rotation.z=-s*.35;X.ball(.07,m,s*.12,-.39,.05,g,1,.7,1.3)}g.wings=[-1,1].map(s=>{const w=X.group(s*.14,-.08,-.12,g);X.ball(.18,X.mat('#ffb84d'),s*.18,.08,0,w,1.3,.75,.2).rotation.z=s*.5;return w});X.tube([[0,-.28,-.15],[.05,-.32,-.32],[.16,-.24,-.4]],.06,m,g);const t=X.add(petal(.07,.13,.3),b,.18,-.22,-.41,g);t.rotation.z=-.5;return[0,.13,.265,.11]},
  ghost(X,g,m){X.ball(.3,m,0,.08,0,g,1,1.05,.95);cyl(X,.3,.31,.26,m,0,-.08,0,g).scale.z=.95;for(let i=0;i<8;i++){const a=i/8*2*PI;X.ball(.115,m,Math.sin(a)*.2,-.22,Math.cos(a)*.19,g)}for(const s of[-1,1])X.ball(.09,m,s*.31,.0,.06,g,1.2,.8,.8).rotation.z=s*.5;const b=X.group(.1,.36,.06,g);b.rotation.z=-.25;for(const s of[-1,1])X.ball(.07,X.mat('#ff8f9c'),s*.07,0,0,b,1.2,.8,.6);return[0,.1,.285,.1]},
  turtle(X,g,m){X.ball(.3,m,-.04,-.0,0,g,1.1,.8,1);ring(X,.31,.05,X.mat('#ffe08a'),-.04,-.06,0,g).scale.set(1.08,1,1);const s1=X.mat('#a5e070');X.ball(.18,s1,.32,.04,.04,g);for(const [x,z] of[[.12,.22],[.12,-.2],[-.24,.2],[-.24,-.2]])X.ball(.08,s1,x,-.18,z,g,1,.9,1);X.ball(.05,s1,-.38,-.1,0,g,1.6,.7,.7);for(const [x,y,z] of[[-.04,.235,.0],[.14,.17,.12],[-.22,.17,.12],[-.04,.14,.235],[.14,.17,-.12],[-.22,.17,-.12]])X.ball(.075,X.mat('#c9f0a0'),x,y,z,g,1,.5,1);return[.32,.05,.21,.07,0,.115]},
  planet(X,g,m){X.ball(.3,m,0,0,0,g);for(const [y,r] of[[.1,.283],[-.12,.275]])ring(X,r,.022,X.mat('#ffe08a'),0,y,0,g);const r=ring(X,.46,.05,X.mat('#ff9fb0'),0,0,0,g);r.rotation.set(PI/2+.3,.25,0);r.scale.z=.45;star(X,.07,X.mat('#ffd45e'),.42,.3,0,g,.25);X.ball(.05,X.mat('#9fe6b9'),-.42,.28,.1,g);return[0,.02,.285,.1]}};
 // ---- what sits on each cloud. top(x,z) gives the height there ----
 const deco={
  ocean(X,g,top){const s=X.mat('#ffd98a');for(const [x,z] of[[-1.45,.55],[1.5,.5]]){const f=X.group(x,top(x,z)+.03,z,g);f.rotation.set(-.6,x,0);for(let i=0;i<5;i++){const a=(i-2)*.38;X.ball(.13,X.mat(x<0?'#ff9fb0':'#ffc445'),Math.sin(a)*.16,Math.cos(a)*.14,0,f,.55,1.25,.45).rotation.z=-a}X.ball(.07,X.mat('#fff0c4'),0,-.02,.02,f)}star(X,.17,s,.95,top(.95,1.05)+.05,1.05,g,.2).rotation.x=-1.2;for(const [x,z,r] of[[-.95,1.05,.09],[-.8,1.15,.06],[1.8,.1,.08]])X.ball(r,X.mat('#dff4fb'),x,top(x,z)+r*.5,z,g)},
  moon(X,g,top){for(const [x,z,r] of[[-1.4,.55,.26],[1.45,.5,.22],[.95,1.05,.17],[-.75,1.1,.13]]){const q=ring(X,r,.06,X.mat('#e8dcae'),x,top(x,z)+.02,z,g);X.ball(r*.95,X.mat('#cfc190'),x,top(x,z)-.0,z,g,1,.14,1)}const p=X.group(-1.9,top(-1.9,0)-.02,0,g);cyl(X,.02,.02,.62,X.mat('#fff0c4'),0,.3,0,p);star(X,.13,X.mat('#ffc445'),0,.68,0,p,.3)},
  snow(X,g,top){const w=X.mat('#fff6ea'),p=X.group(-1.5,top(-1.5,.4),.4,g);X.ball(.24,w,0,.15,0,p);X.ball(.17,w,0,.46,0,p);for(const s of[-1,1]){X.ball(.022,X.dark,s*.06,.5,.155,p);X.tube([[s*.2,.2,0],[s*.38,.34,0]],.018,X.mat('#8a5a34'),p)}const n=X.add(petal(.03,.11,.2),X.mat('#ffa53d'),0,.46,.16,p);n.rotation.x=PI/2;const t=X.group(1.55,top(1.55,.35)-.03,.35,g);for(let i=0;i<3;i++){X.add(petal(.3-i*.07,.34,.2),X.mat('#6fc79a'),0,.14+i*.2,0,t)}star(X,.07,X.mat('#ffc445'),0,.84,0,t,.3);X.ball(.12,w,1.0,top(1,1.05)+.06,1.05,g)},
  meadow(X,g,top){[[-1.45,.55,'#ff9fb0'],[-1.05,.95,'#ffe066'],[1.5,.5,'#8edcf2'],[1.1,1.0,'#ffb155'],[.65,1.2,'#ff8f7a'],[-.6,1.2,'#fff0c4'],[1.85,.05,'#ff9fb0'],[-1.85,.1,'#ffb155']].forEach(([x,z,c],i)=>{const h=.16+i%3*.07,f=X.group(x,top(x,z)-.02,z,g);cyl(X,.018,.018,h*2,X.mat('#6fcf6a'),0,h*.8,0,f);X.ball(.07,X.mat('#6fcf6a'),.07,h*.7,0,f,1.3,.35,.7);const q=X.group(0,h*1.8,0,f);q.rotation.x=.5;for(let k=0;k<5;k++)X.ball(.07,X.mat(c),Math.cos(k*1.257)*.085,Math.sin(k*1.257)*.085,0,q,1,1,.6);X.ball(.06,X.mat('#ffc445'),0,0,.03,q)})},
  donut(X,g,top){const cs=['#ffe066','#4cc8dc','#7fe0b0','#fff0c4','#ff8f7a'];for(let i=0;i<26;i++){const a=i*2.4,r=.9+i%5*.24,x=Math.sin(a)*r*1.15,z=Math.cos(a)*r*.75,y=top(x,z);if(y<-.95)continue;const b=X.ball(.04,X.mat(cs[i%5]),x,y+.025,z,g,1,1,2.4);b.rotation.y=a*3}X.ball(.15,X.mat('#ff5f55'),1.45,top(1.45,.5)+.1,.5,g);X.tube([[1.45,top(1.45,.5)+.22,.5],[1.5,top(1.45,.5)+.42,.48]],.014,X.mat('#6b3f1d'),g)},
  gold(X,g,top){for(const [x,z,n] of[[-1.45,.5,4],[1.5,.45,3],[1.1,1.0,2],[-.95,1.05,2]])for(let i=0;i<n;i++){cyl(X,.17,.17,.06,X.mat('#ffc02e',{roughness:.3}),x+Math.sin(i*2)*.02,top(x,z)+.02+i*.062,z,g);cyl(X,.12,.12,.064,X.mat('#ffdc7a',{roughness:.3}),x+Math.sin(i*2)*.02,top(x,z)+.02+i*.062,z,g)}star(X,.16,X.mat('#fff0a8'),1.95,top(1.95,-.05)+.17,-.05,g,.3)},
  candy(X,g,top){[[-1.5,.5,'#ff9fb0'],[1.5,.5,'#8edcf2']].forEach(([x,z,c])=>{const p=X.group(x,top(x,z)-.03,z,g);cyl(X,.025,.025,.5,X.mat('#fff0c4'),0,.22,0,p);const d=cyl(X,.2,.2,.08,X.mat(c),0,.58,0,p);d.rotation.x=PI/2;for(const s of[-1,1])X.add(new T.TorusGeometry(.12,.025,6,20),X.mat('#fff0c4'),0,.58,s*.045,p)});[[1.0,1.08,'#7fe0b0'],[-.95,1.05,'#ffd45e'],[.62,1.2,'#ff8f7a']].forEach(([x,z,c])=>X.ball(.13,X.mat(c),x,top(x,z)+.06,z,g,1,.9,1))},
  night(X,g,top){const p=X.group(-1.55,top(-1.55,.4)+.22,.4,g),s=new T.Shape();s.absarc(0,0,.26,.7,2*PI-.7,false);s.absarc(.12,0,.2,2*PI-.95,.95,true);const c=X.add(new T.ExtrudeGeometry(s,{depth:.07,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,bevelSegments:3,curveSegments:20}),X.mat('#ffe08a'),0,0,-.03,p);[[1.5,.5,.15],[1.05,1.02,.11],[-.85,1.1,.1],[1.9,.05,.1]].forEach(([x,z,k])=>star(X,k,X.mat('#ffd45e'),x,top(x,z)+k,z,g,.3).rotation.x=-.3)}};
 // ---- how you float away when you are knocked out. The pal is about 1.7 tall here and stands at 0 ----
 const ko={
  brolly(X,g){const c=['#ff8f7a','#fff0c4'];for(let i=0;i<8;i++){const o=X.add(new T.SphereGeometry(1.25,4,8,i*PI/4,PI/4,0,1.15),X.mat(c[i%2],{side:T.DoubleSide}),0,2.05,0,g)}cyl(X,.035,.035,2,X.mat('#8a5a34'),.0,2.2,0,g);X.ball(.09,X.mat('#ffc445'),0,3.33,0,g)},
  bubble(X,g){g.clear();const b=X.ball(1.3,X.mat('#bfeefb',{transparent:true,opacity:.34,roughness:.05,depthWrite:false}),0,1.02,0,g);b.castShadow=false;const h=X.ball(.16,new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.85}),-.55,1.75,.86,g,1.4,.8,.4);h.rotation.z=.7;h.castShadow=false;return true},
  plane(X,g){const m=X.mat('#fff0d0',{side:T.DoubleSide}),v=new T.BufferGeometry();v.setAttribute('position',new T.BufferAttribute(new Float32Array([0,0,1.7, -1.25,.18,-1.1, -.16,.0,-1.1, 0,0,1.7, .16,0,-1.1, 1.25,.18,-1.1, 0,0,1.7, -.16,0,-1.1, 0,-.5,-1.0, 0,0,1.7, 0,-.5,-1.0, .16,0,-1.1]),3));v.computeVertexNormals();X.add(v,m,0,.05,0,g);X.ball(.12,X.mat('#ff8f7a'),-.7,.13,-.6,g,1,.2,1);X.ball(.12,X.mat('#4cc8dc'),.7,.13,-.6,g,1,.2,1)},
  rocket(X,g){const r=X.mat('#ff7f6e'),w=X.mat('#fff0d0');X.ball(.42,w,0,-.12,0,g,1,1,2.6);const n=X.add(petal(.34,.62,.2),r,0,-.12,.86,g);n.rotation.x=PI/2;for(const a of[0,2.09,4.19]){const f=X.ball(.36,r,Math.sin(a)*.4,-.12+Math.cos(a)*.4,-.8,g,.22,1,1);f.rotation.z=-a}X.ball(.17,X.mat('#8edcf2'),0,-.02,.62,g,1,1,1);const fl=X.add(petal(.26,.9,.1),X.mat('#ffb52e',{emissive:X.col('#ff8a2e'),emissiveIntensity:.5}),0,-.12,-1.0,g);fl.rotation.x=-PI/2},
  ufo(X,g){X.ball(1.05,X.mat('#8edcf2'),0,3.2,0,g,1,.3,1);ring(X,1.05,.1,X.mat('#ffd45e'),0,3.2,0,g);X.ball(.55,X.mat('#9fe6b9'),0,3.42,0,g);for(const s of[-1,1])X.ball(.07,X.dark,s*.17,3.62,.5,g,1,1.3,.5);for(let i=0;i<8;i++){const a=i/8*2*PI;X.ball(.1,X.mat(i%2?'#ff8f7a':'#fff0b3'),Math.sin(a)*.8,3.0,Math.cos(a)*.8,g)}Pals.bake(g,Pals.paint).castShadow=false;const c=new T.CylinderGeometry(.55,1.15,3,28,1,true),b=new T.Mesh(c,new T.MeshBasicMaterial({color:0xfff0a8,transparent:true,opacity:.26,side:T.DoubleSide,depthWrite:false}));b.position.y=1.45;g.add(b);return true},
  bird(X,g){for(const s of[-1,1]){const b=X.group(s*.62,2.75,0,g),m=X.mat(s<0?'#7fbdf5':'#ffb155');X.ball(.36,m,0,0,0,b,.95,.95,1.15);X.ball(.22,X.mat('#fff0c4'),0,-.1,.2,b,1,.9,1);for(const k of[-1,1]){X.ball(.3,m,k*.42,.16,-.02,b,1.35,.22,.75).rotation.z=k*.45;X.ball(.05,X.dark,k*.13,.1,.36,b)}const p=X.add(petal(.08,.17,.3),X.mat('#ffa53d'),0,0,.4,b);p.rotation.x=PI/2;X.ball(.16,m,0,.03,-.45,b,.7,.35,1.3);X.tube([[0,-.3,0],[-s*.1,-.75,0],[-s*.2,-1.15,0]],.025,X.mat('#ff7f6e'),b)}}};
 // Motifs are built in the local space of their own attachment.
 const ivory='#fff2cf',leaf='#55b88b',sun='#ffcb55';
 function strawberry(X,g,r,m){
  const green=mat(leaf),cream=mat(ivory);
  X.ball(r,m,0,0,0,g,1,1.11,.89);
  for(const i of [-1,0,1])X.ball(.28*r,green,i*.48*r,.93*r,0,g,1.56,.64,.92).rotation.z=i*.44;
  for(const [x,y] of [[0,.36],[-.49,.18],[.49,.18],[-.25,-.4],[.25,-.4]]){
   X.ball(.076*r,cream,x*r,y*r,.89*r*Math.sqrt(1-x*x-y*y*.81),g,.87,1.44,.7)
  }
 }
 function lotus(X,g,r,m){
  for(let i=0;i<7;i++){
   const a=i*2*PI/7,p=X.group(0,0,0,g);p.rotation.y=a;
   X.ball(r*.48,m,0,r*.26,r*.57,p,.67,.51,1.28).rotation.x=-.5
  }
  X.ball(.45*r,mat(sun),0,r*.36,0,g,1,.78,1)
 }
 function pad(X,g,r){
  const p=X.add(new T.CylinderGeometry(r,r*.95,r*.12,X.seg(24),1,false,.22,2*PI-.44),mat(leaf),0,0,0,g);
  p.rotation.y=-.42
 }
 function onBank(X,g,top,fn){
  for(const [x,z,r] of [[-1.51,.48,.255],[1.53,.43,.218],[1.08,1.05,.15]]){
   const h=X.group(x,top(x,z),z,g);h.rotation.y=-x*.18;fn(h,r)
  }
 }
 Object.assign(deco,{
  milkberry(X,g,top){
   const red=mat('#fa5874');
   onBank(X,g,top,(h,r)=>{h.rotation.z=r>.23?.34:-.42;h.position.y+=r*.71;strawberry(X,h,r,red)})
  },
  wishfall(X,g,top){
   onBank(X,g,top,(h,r)=>{
    h.rotation.z=.28;star(X,r,mat(sun),0,r,0,h);
    star(X,r*.61,mat(ivory),0,r,r*.28,h);
    for(const i of [-1,1])X.ball(r*.17,mat(ivory),i*r*1.23,r*(i+1.57),0,h,1,1.55,1)
   })
  },
  lilypad(X,g,top){
   onBank(X,g,top,(h,r)=>{h.rotation.x=.27;pad(X,h,r*1.46);lotus(X,h,r,mat('#ffacce'))})
  },
  honeycomb(X,g,top){
   onBank(X,g,top,(h,r)=>{
    h.rotation.x=-.28;
    for(const [x,y] of [[0,1.66],[-.88,.15],[.88,.15]]){
     for(const [k,d,c] of [[1,.32,'#ffe697'],[.72,.35,'#ffae36']])
      X.add(new T.CylinderGeometry(k*r,k*r,d*r,6),mat(c),x*r,y*r,0,h).rotation.x=PI/2
    }
   })
  }
 });
 function rim(X,g,m,r,scale){
  const ring=X.add(new T.TorusGeometry(r,.036,X.seg(8),X.seg(36)),m,0,0,0,g);
  ring.scale.y=scale
 }
 Object.assign(specs,{
  berryrim(X,s,g,m){rim(X,g,m,.275,.95);const b=X.group(s*.234,.174,.032,g);b.rotation.z=-s*.4;strawberry(X,b,.087,m)},
  astral(X,s,g,m){rim(X,g,m,.275,1);star(X,.114,X.gold,s*.235,.165,.042,g);star(X,.049,mat(ivory),s*.306,.045,.048,g)},
  pond(X,s,g,m){
   rim(X,g,m,.28,.88);
   X.ball(.094,m,s*.143,.215,0,g);X.ball(.065,mat(ivory),s*.143,.223,.05,g);
   X.ball(.035,X.dark,s*.143,.223,.096,g)
  }
 });
 Object.assign(shoes,{
  berryshoe(X,g,m){
   foot(X,g,m);sole(X,g,mat('#994960'));cuff(X,g,mat(ivory),.09,.212,.035);
   strawberry(X,X.group(0,.01,.402,g),.079,m)
  },
  starshoe(X,g,m,s){
   const w=mat(ivory);foot(X,g,m);sole(X,g,w);
   cyl(X,.24,.25,.22,m,0,.065,.04,g);cuff(X,g,w,.16,.214,.034);
   X.ball(.147,w,0,-.09,.346,g,1.26,.77,.72);
   star(X,.1,X.gold,s*.248,.012,.12,g).rotation.y=s*PI/2
  },
  pondshoe(X,g,m){
   foot(X,g,m);sole(X,g,mat('#469d7a'));cyl(X,.257,.24,.25,m,0,.075,.02,g);cuff(X,g,X.gold,.18,.219,.029);
   for(const s of [-1,1]){X.ball(.079,m,s*.116,.078,.321,g);X.ball(.037,X.dark,s*.116,.09,.384,g)}
   X.arc(.061,.013,X.dark,0,.023,.425,g,true)
  }
 });
 Object.assign(back,{
  berrypack(X){X.strap(mat('#ac5564'));const h=X.group(0,.7,-.69,X.bk);h.rotation.y=PI;h.scale.z=.75;strawberry(X,h,.49,X.km)},
  wishwing(X){
   const cream=mat(ivory);
   X.o.flap=[-1,1].map(s=>{
    const h=X.group(s*.18,.79,-.47,X.bk);h.s=s;
    for(let i=0;i<3;i++){
     const a=.74-i*.51;
     X.ball(.31-i*.034,X.km,s*(.51-i*.052),.34-i*.32,0,h,1.95,.72,.33).rotation.z=s*a;
     X.ball(.17-i*.017,cream,s*(.55-i*.052),.34-i*.32,0,h,2.14,.72,.69).rotation.z=s*a
    }
    star(X,.21,X.gold,s*.28,.08,-.1,h);return h
   })
  },
  pondshade(X){
   X.strap(mat(leaf));
   const h=X.group(0,.77,-.62,X.bk);h.rotation.set(-1.24,0,.2);
   pad(X,h,.68);lotus(X,h,.25,mat('#ffafc2'));
   for(let i=1;i<8;i++){
    const p=X.group(0,.042,0,h);p.rotation.y=i*PI/4-.42;
    X.ball(.017,mat('#a9df8f'),0,0,.32,p,1,.8,15)
   }
  }
 });
 Object.assign(held,{
  sundae(X,g,m){
   const w=mat(ivory);cyl(X,.166,.089,.38,m,0,.104,0,g);ring(X,.164,.019,w,0,.295,0,g);
   X.ball(.169,w,0,.34,0,g);X.ball(.126,m,0,.484,0,g);
   strawberry(X,X.group(.043,.62,0,g),.097,mat('#ec4967'))
  },
  wishrod(X,g,m){
   cyl(X,.046,.048,1.11,m,0,.39,0,g);ring(X,.054,.022,X.gold,0,.72,0,g);
   const h=X.socket(X.group(0,.97,0,g),'wob');
   star(X,.267,X.gold,0,0,0,h);star(X,.173,mat(ivory),0,0,.072,h);
   X.ball(.075,m,0,0,.12,h,1,1,.43);X.ball(.079,X.gold,0,-.17,0,g)
  },
  lilybud(X,g,m){
   const stem=mat(leaf);X.tube([[0,-.15,0],[0,.21,0],[.08,.65,0]],.031,stem,g);
   for(const s of [-1,1])X.ball(.135,stem,s*.132,.383,0,g,1.32,.59,.26).rotation.z=s*.64;
   const h=X.group(.08,.65,0,g);h.rotation.x=.82;X.socket(h,'wob');lotus(X,h,.273,m)
  }
 });
 Object.assign(suit,{
  berrydress(X){
   const m=D(X.sw),w=mat(ivory);X.shell(m,0,2.21);X.hem(2.18,w,.056);X.sleeve(w,m,1.78);
   for(const s of [-1,1])for(let i=0;i<4;i++)X.dot(s*(.53+i*.04),1.21+i*.2,.034,w);
   strawberry(X,X.group(...X.at(0,1.62,.055),X.me),.128,mat('#ffadad'))
  },
  wishcoat(X){
   const m=D(X.sw),w=mat('#ffe6a9');X.shell(m,0,2.35);X.hem(2.31,w,.045);X.hem(2.14,w,.017);
   X.sleeve(m,w,2.04);
   for(let i=0;i<3;i++)X.dot(0,1.34+i*.31,.045,X.gold);
   for(const s of [-1,1])star(X,.115,w,...X.at(s*.72,1.67,.05),X.me).rotation.y=s*.72
  },
  pondsmock(X){
   const m=D(X.sw),w=mat('#fff6d5');X.shell(m,0,2.12);X.sleeve(m,w,1.63);X.hem(2.1,w,.04);
   for(const s of [-1,1])X.dot(s*.65,1.77,.128,w);
   const h=X.group(...X.at(0,1.52,.044),X.me);h.rotation.x=1.18;lotus(X,h,.152,mat('#ffb1c4'))
  }
 });
 Object.assign(petP,{
  berrybud(X,g,m){
   strawberry(X,g,.303,m);
   for(const s of [-1,1])X.ball(.075,mat(leaf),s*.27,-.12,0,g,1,1.6,.73).rotation.z=s*.62;
   return [0,.008,.263,.096]
  },
  luna(X,g,m){
   X.ball(.169,mat(ivory),0,-.036,0,g,1,1.59,1);
   g.wings=[-1,1].map(s=>{
    const h=X.group(s*.071,0,-.031,g);
    X.ball(.231,m,s*.206,.156,0,h,1.1,1.27,.33);
    X.ball(.173,m,s*.16,-.15,0,h,1.07,1,.35);
    star(X,.106,mat(ivory),s*.306,.158,.073,h);
    X.ball(.058,X.gold,s*.228,-.16,.056,h);
    X.tube([[s*.045,.18,0],[s*.092,.29,.013],[s*.159,.32,0]],.014,mat('#715191'),g);return h
   });
   return [0,.014,.158,.068,false,.118]
  },
  tad(X,g,m){
   X.ball(.312,m,0,0,0,g,1.1,.98,1);X.ball(.246,mat(ivory),0,-.09,.058,g,1.14,.86,1);
   const tail=X.group(-.275,0,-.076,g);g.fin=tail;
   X.ball(.154,m,-.115,.021,0,tail,1.65,.63,.66);
   X.ball(.187,mat('#a8ead0'),-.295,.108,0,tail,1,.63,.37).rotation.z=-.74;
   return [0,.025,.303,.099]
  }
 });
 return{hat,tiny,specs,back,suit,suitTools,shoes,held,pet:petP,deco,ko,cyl,ring,star};
})();
// ==== Gear 2: the winter things from the Snowy Pass ====
if(T)(()=>{const PI=Math.PI,{cyl,ring,star}=Gear,{mat,petal,shape}=Pals,W='#f6fbfd',ICE={roughness:.12};
 const flake=(X,r,m,x,y,z,to,w=.035)=>{const g=X.group(x,y,z,to);for(let i=0;i<6;i++){const h=X.group(0,0,0,g);h.rotation.z=i*PI/3;cyl(X,w,w,r,m,0,r/2,0,h);X.ball(w*1.5,m,0,r,0,h);for(const s of[-1,1]){const q=cyl(X,w*.8,w*.8,r*.36,m,s*r*.13,r*.68,0,h);q.rotation.z=-s*.85}}X.ball(w*2,m,0,0,0,g);return g};
 Object.assign(Gear.hat,{
  muffs(X){const {head,HX,HY}=X,m=X.m,b=X.group(0,0,-.02,head);const t=X.add(new T.TorusGeometry(1,.055,X.seg(10),X.seg(44),PI),mat('#6bcfe8'),0,.0,0,b);t.scale.set(HX+.05,HY+.07,1);for(const s of[-1,1]){X.ball(.3,m,s*(HX+.08),-.03,0,b,.62,1.05,1.05);X.ball(.16,mat('#fff0c4'),s*(HX+.24),-.03,0,b,.5,1,1)}},
  yeti(X){const {ball,hat:g,m}=X,w=mat('#dff3fb'),h=mat('#6bb8dc');ball(.7,w,0,.08,0,g,1.04,.86,1.02);for(let r=0;r<2;r++)for(let i=0;i<11-r*3;i++){const a=(i+r*.5)/(11-r*3)*2*PI;const p=X.add(petal(.13,.3,.2),w,Math.sin(a)*(.68-r*.2),.06+r*.34,Math.cos(a)*(.66-r*.2),g);p.rotation.set(1.9*Math.cos(a),0,-1.9*Math.sin(a))}for(const s of[-1,1]){X.tube([[s*.4,.5,0],[s*.7,.74,0],[s*.72,1.02,.02]],.1,h,g);ball(.13,mat('#ffb1c0'),s*.72,.12,.1,g,.6,1,1)}},
  icecrown(X){const {ball,hat:g}=X,m=mat('#c4f0fb',ICE),d=mat('#7fd0ec',ICE);const b=ring(X,.56,.085,d,0,.1,0,g);void b;for(let i=0;i<11;i++){const a=i/11*2*PI,h=i%2?.34:.62,c=X.add(new T.ConeGeometry(.12,h,5),i%2?d:m,Math.sin(a)*.55,.12+h/2,Math.cos(a)*.55,g);c.rotation.set(Math.cos(a)*.16,a,-Math.sin(a)*.16)}star(X,.13,X.gold,0,.2,.63,g)},
  snowtop(X){const {ball,hat:g,m}=X,w=mat(W);cyl(X,.8,.84,.08,m,0,.02,0,g);cyl(X,.5,.54,.62,m,0,.36,0,g);cyl(X,.55,.55,.14,mat('#ff7f6e'),0,.14,0,g);ball(.5,w,0,.68,0,g,1.02,.32,1.02);for(const[a,r]of[[.6,.2],[2.2,.16],[4,.22],[5.3,.14]])ball(r,w,Math.sin(a)*.62,.08,Math.cos(a)*.62,g,1.3,.5,1);X.add(petal(.08,.24,.2),mat('#7fc97a'),.3,.2,.5,g).rotation.set(.3,0,-.7);ball(.07,mat('#ff5f55'),.2,.18,.55,g);ball(.07,mat('#ff5f55'),.28,.12,.53,g)}});
 Object.assign(Gear.specs,{
  flake(X,s,g,gm){X.add(new T.TorusGeometry(.25,.035,10,X.seg(34)),gm,0,0,0,g);for(let i=0;i<6;i++){const a=i/6*2*PI+.52;const p=X.group(Math.cos(a)*.3,Math.sin(a)*.3,0,g);p.rotation.z=a-PI/2;cyl(X,.025,.025,.14,gm,0,.04,0,p);X.ball(.045,gm,0,.12,0,p)}X.ball(.23,mat('#dff6ff',{transparent:true,opacity:.4,roughness:.1}),0,0,-.02,g,1,1,.2)}});
 const ball2=(X,r,m,x,y,z,g)=>X.ball(r,m,x,y,z,g);
 Object.assign(Gear.back,{
  // a small comet strapped on, its tail points up behind you
  comet(X){const{ball,bk}=X,g=X.group(0,.75,-.62,bk),f=mat('#ffd45e',{emissive:X.col('#ffb52e'),emissiveIntensity:.4});ball(.36,mat('#ff8a5c'),0,0,0,g);for(const[x,y,z]of[[.2,.12,-.26],[-.16,.2,-.24],[-.05,-.18,-.3]])ball(.08,mat('#ffb38f'),x,y,z,g,1,1,.5);for(const[x,l,r,a]of[[0,1.25,.24,0],[-.24,.85,.16,.28],[.24,.85,.16,-.28]]){const q=X.group(x,.2,-.08,g);q.rotation.set(-.35,0,a);for(let i=0;i<4;i++)ball(r*(1-i*.2),i<2?f:mat('#fff0b8',{emissive:X.col('#ffe08a'),emissiveIntensity:.3}),0,.1+i*l*.27,0,q,1,1.45,.8)}star(X,.13,X.gold,0,.02,-.38,g)},
  // big wings made of night sky, with stars that twinkle as they beat
  galaxy(X){const{ball,bk}=X;X.o.flap=[-1,1].map(s=>{const g=X.group(s*.2,.82,-.54,bk);g.s=s;ball(.14,mat('#fff6da'),s*.03,0,0,g);[['#2f8fc4',1.1,.86,.33,.95],['#3fb0d0',1.18,.44,.31,.55],['#58cfc4',1.02,.04,.28,.12],['#8fe3bd',.78,-.3,.24,-.3],['#ffd45e',.5,-.5,.17,-.6]].forEach(([c,x,y,r,a],i)=>{const m=mat(c,{roughness:.22,emissive:X.col(c),emissiveIntensity:.32});ball(r,m,s*x*.6,y*.74,-i*.025,g,2.2,.62,.2).rotation.z=s*a;star(X,.1-i*.01,X.gold,s*x*1.2,y*1.2,.04,g);star(X,.055,mat('#fffbe8'),s*x*.62,y*.8,.09,g)});return g})},
  skis(X){const{bk,km}=X;X.strap(mat('#4a5a66'));for(const s of[-1,1]){const g=X.group(0,.72,-.66-(s>0?.1:0),bk);g.rotation.z=s*.5;X.ball(.2,km,0,0,0,g,.62,4.1,.24);const t=X.ball(.12,km,0,.86,.04,g,.95,1.2,.5);t.rotation.x=.5;X.ball(.05,mat('#fff0c4'),0,0,-.05,g,1,13,.4)}for(const s of[-1,1]){const p=X.group(0,.6,-.56,bk);p.rotation.z=s*.24;cyl(X,.022,.022,1.5,mat('#8a99a5'),0,.1,0,p);cyl(X,.05,.05,.2,mat('#3d4a55'),0,.8,0,p);cyl(X,.1,.1,.025,mat('#ffd45e'),0,-.52,0,p)}},
  minisled(X){const{bk,km}=X;X.strap(mat('#8a5a34'));const g=X.group(0,.66,-.66,bk);g.rotation.z=.12;for(let i=-1;i<2;i++)X.ball(.13,km,i*.23,0,0,g,.85,4.4,.4);for(const y of[-.32,.3])X.ball(.09,mat('#fff0c4'),0,y,-.05,g,4,.8,.5);for(const s of[-1,1])X.tube([[s*.3,-.62,-.12],[s*.32,0,-.14],[s*.3,.5,-.12],[s*.24,.78,-.02]],.045,X.gold,g);X.tube([[-.2,.55,0],[0,.86,-.04],[.2,.55,0]],.03,mat('#ff7f6e'),g)},
  aurora(X){const{ball,bk}=X;X.o.flap=[-1,1].map(s=>{const g=X.group(s*.2,.8,-.54,bk);g.s=s;ball(.13,mat('#fff6da'),s*.03,0,0,g);[['#7fe6d0',.95,.62,.3,.95],['#8fd8f8',.9,.3,.27,.5],['#ffb8c8',.76,.02,.24,.08],['#ffe08a',.56,-.22,.2,-.35]].forEach(([c,x,y,r,a],i)=>{const m=mat(c,{roughness:.25,emissive:X.col(c),emissiveIntensity:.3});ball(r,m,s*x*.62,y*.72,-i*.02,g,2.1,.62,.2).rotation.z=s*a;ball(r*.4,mat('#fffbe8'),s*x*1.18,y*1.25,0,g,1,1,.5)});return g})}});
 Object.assign(Gear.suit,{
  parka(X){const D=c=>mat(c,{side:T.DoubleSide}),m=D(X.sw),w=mat('#fff3dc'),d=mat('#3f7fa8');X.shell(m,0,2.4);for(const t of[1.2,1.55,1.9])X.hem(t,D('#5fb8e0'),.045);X.hem(2.38,w,.1,1.02);X.sleeve(m,w,2.05);for(let i=0;i<13;i++){const a=i/13*2*PI,p=X.at(a,.62,.06);X.ball(.13,w,p[0],p[1],p[2],X.me)}for(let i=0;i<3;i++)X.dot(0,1.12+i*.38,.05,X.gold,.6);for(const s of[-1,1])X.dot(s*.62,1.85,.13,d,.35)}});
 Object.assign(Gear.shoes,{
  skates(X,g,m){const b=X.ball(.262,m,0,-.045,.085,g,1.05,.8,1.34);void b;cyl(X,.24,.25,.2,m,0,.06,0,g);ring(X,.25,.05,mat('#fff3dc'),0,.15,.03,g);for(const z of[-.08,.24])cyl(X,.03,.03,.1,mat('#8a99a5'),0,-.24,z,g);X.ball(.05,mat('#d5e2e8',{roughness:.2}),0,-.3,.1,g,.4,.7,7.2);for(const y of[0,.07])X.ball(.022,mat('#fff3dc'),0,y,.37-y*.5,g,3,1,1)}});
 Object.assign(Gear.held,{
  moonlamp(X,g,m){cyl(X,.035,.035,.62,mat('#8a5a34'),0,.05,0,g);X.tube([[0,.34,0],[.1,.5,0],[.3,.5,0],[.36,.38,0]],.026,mat('#8a5a34'),g);const hook=X.socket(X.group(0.36,0.38,0,g),'lamp');
   const light=X.group(-0.36,-0.38,0,hook);
   const q=mat('#ffe27a',{emissive:X.col('#ffc640'),emissiveIntensity:.6});for(let i=0;i<=14;i++){const a=.55+i/14*5.2-1.0,r=.02+Math.sin(i/14*PI)*.06;ball2(X,r,q,.36+Math.cos(a)*.2,.12+Math.sin(a)*.2,0,light)}star(X,.07,X.gold,.42,.12,0,light)},
  snowball(X,g,m){X.ball(.27,m,0,.18,.04,g);for(const[a,b]of[[.6,.5],[2.4,.2],[4,.6],[5.2,-.2]])X.ball(.07,m,Math.sin(a)*.22,.18+b*.24,.04+Math.cos(a)*.22,g)},
  cane(X,g,m){const w=mat('#fff3dc'),p=[];for(let i=0;i<=6;i++)p.push([0,-.2+i*.17,0]);for(let i=1;i<=7;i++){const a=i/7*PI;p.push([.19-Math.cos(a)*.19,.82+Math.sin(a)*.22,0])}X.tube(p,.075,w,g);const c=new T.CatmullRomCurve3(p.map(q=>new T.Vector3(...q)));for(let i=0;i<9;i++){const u=.05+i*.11,a=c.getPointAt(Math.min(1,u)),t=X.add(new T.TorusGeometry(.066,.026,6,X.seg(16)),m,a.x,a.y,a.z,g);t.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),c.getTangentAt(Math.min(1,u)));t.rotateX(.4)}},
  lamp(X,g,m){cyl(X,.035,.035,.5,mat('#8a5a34'),0,.05,0,g);X.tube([[0,.28,0],[.1,.42,0],[.26,.42,0],[.3,.3,0]],.025,mat('#8a5a34'),g);const hook=X.socket(X.group(0.3,0.3,0,g),'lamp');
   const light=X.group(-0.3,-0.3,0,hook);
   cyl(X,.14,.17,.05,m,.3,.24,0,light);X.ball(.15,mat('#ffe08a',{emissive:X.col('#ffc040'),emissiveIntensity:.6}),.3,.08,0,light,1,1.1,1);cyl(X,.16,.13,.05,m,.3,-.09,0,light);for(let i=0;i<4;i++){const a=i*PI/2+.78;cyl(X,.015,.015,.3,m,.3+Math.sin(a)*.15,.08,Math.cos(a)*.15,light)}},
  globe(X,g,m){cyl(X,.21,.25,.16,m,0,-.02,0,g);X.ball(.07,mat('#3fa86a'),0,.14,0,g,1,2.2,1);X.ball(.2,mat(W),0,.08,0,g,1,.3,1);for(const[x,y,z]of[[.12,.3,.05],[-.1,.36,.08],[.04,.42,-.1],[-.13,.24,-.06]])X.ball(.02,mat('#ffffff'),x,y,z,g);X.ball(.27,mat('#c4eefb',{transparent:true,opacity:.36,roughness:.05}),0,.25,0,g);star(X,.06,X.gold,0,-.02,.24,g)}});
 Object.assign(Gear.pet,{
  seal(X,g,m){X.ball(.33,m,0,.04,0,g,1.08,.95,1);X.ball(.24,m,0,-.14,-.2,g,1,.85,1.5);for(const s of[-1,1]){X.ball(.13,m,s*.32,-.2,.02,g,1.3,.4,.8).rotation.z=-s*.4;X.ball(.1,m,s*.1,-.16,-.6,g,1,.4,1.3).rotation.y=-s*.5;X.ball(.1,mat(W),s*.075,-.05,.27,g,1,.8,.7);X.ball(.024,X.dark,s*.2,-.04,.31,g)}X.ball(.045,X.dark,0,.0,.35,g,1.3,.9,.8);ring(X,.27,.05,mat('#ff7f6e'),0,-.18,.0,g);return[0,.12,.29,.14,true]},
  snowman(X,g,m){X.ball(.27,m,0,-.2,0,g,1.05,.95,1);X.ball(.24,m,0,.14,0,g);ring(X,.2,.055,mat('#4cc8dc'),0,-.02,0,g);cyl(X,.24,.24,.04,mat('#ff7f6e'),0,.31,0,g);cyl(X,.15,.16,.2,mat('#ff7f6e'),0,.42,0,g);const n=X.add(petal(.045,.18,.2),mat('#ffa53d'),0,.1,.22,g);n.rotation.x=PI/2;for(const s of[-1,1])X.tube([[s*.24,-.12,0],[s*.42,.02,0],[s*.46,.12,0]],.022,mat('#8a5a34'),g);for(const y of[-.12,-.24])X.ball(.028,X.dark,0,y,.265,g);return[0,.17,.215,.08,true]},
  yeti(X,g,m){X.ball(.33,m,0,0,0,g,1,1.05,.95);for(let i=0;i<13;i++){const a=i/13*2*PI;X.ball(.1,m,Math.sin(a)*.27,-.28+(i%2)*.04,Math.cos(a)*.24,g)}X.ball(.24,mat('#bfe8f7'),0,.07,.15,g,1,.8,.8);for(const s of[-1,1]){X.tube([[s*.16,.28,0],[s*.28,.38,0],[s*.29,.5,0]],.045,mat('#6bb8dc'),g);X.ball(.11,m,s*.34,-.1,.06,g,.8,1.5,.8)}return[0,.09,.33,.1]}});
 Object.assign(Gear.deco,{
  igloo(X,g,top){const p=X.group(-1.45,top(-1.45,.4)-.02,.4,g),w=mat(W),b=mat('#cfe8f4');X.ball(.42,w,0,0,0,p,1,.95,1);for(const h of[.12,.26])ring(X,Math.sqrt(1-(h/.4)**2)*.42,.014,b,0,h,0,p);cyl(X,.17,.17,.3,w,.2,.06,.32,p).rotation.x=PI/2;X.ball(.13,mat('#4a7fa8'),.2,.07,.45,p,1,1,.25);const t=X.group(1.5,top(1.5,.45)-.02,.45,g);for(let i=0;i<3;i++)X.add(petal(.3-i*.07,.36,.12),mat('#5fbf9a'),0,.1+i*.2,0,t);X.ball(.12,w,0,.72,0,t,1,.6,1);for(const[x,z,r]of[[1.05,1.02,.16],[-.8,1.12,.13]])X.ball(r,w,x,top(x,z)+r*.6,z,g)},
  rink(X,g,top){X.ball(1.25,mat('#a9e2f6',{roughness:.12}),0,top(0,.55)-.05,.6,g,1.25,.1,.62);for(const[x,z]of[[-1.75,.4],[1.8,.35]]){const p=X.group(x,top(x,z)-.03,z,g);cyl(X,.04,.05,.8,mat('#6b8090'),0,.4,0,p);X.ball(.12,mat('#ffe08a',{emissive:X.col('#ffc040'),emissiveIntensity:.6}),0,.86,0,p);X.ball(.12,mat(W),0,.97,0,p,1.1,.4,1.1)}for(let i=0;i<8;i++)X.ball(.05,mat(['#ff8f7a','#ffd45e','#7fe0b0','#6bcfe8'][i%4]),-1.7+i*.5,.0+.72-Math.sin(i/7*PI)*.25,.0,g)}});
 Object.assign(Gear.ko,{
  snowcloud(X,g){for(const[x,y,z,r]of[[0,3,0,.8],[-.8,2.85,0,.55],[.8,2.85,0,.55],[-.35,2.75,.3,.5],[.4,2.75,.3,.5]])X.ball(r,X.mat('#f3fbff'),x,y,z,g,1,.8,.9);for(const s of[-1,1]){X.ball(.08,X.dark,s*.24,3.05,.74,g,1,1.3,.5);X.ball(.1,X.mat('#ffb1c0'),s*.48,2.92,.62,g,1.1,.7,.4);X.tube([[s*.4,2.4,0],[s*.34,1.9,0],[s*.24,1.5,0]],.035,X.mat('#6bcfe8'),g)}for(let i=0;i<7;i++)X.ball(.07,X.mat('#ffffff'),Math.sin(i*2.3)*.9,2.2-(i%3)*.4,Math.cos(i*1.7)*.5,g)}});
 Gear.tiny.push('muffs');Gear.flake=flake;
})();
// ==== Gear 3: the garden things from the Spring Pass ====
if(T)(()=>{const PI=Math.PI,sin=Math.sin,cos=Math.cos,{cyl,ring,star}=Gear,{mat,petal}=Pals,LF='#6cc76a',LD='#4fae5c';
 const bloom=(X,k,c,x,y,z,to,n=5,mid='#ffd45e')=>{const q=X.group(x,y,z,to);q.scale.setScalar(k);for(let i=0;i<n;i++){const a=i/n*2*PI;X.ball(n>6?.16:.2,mat(c),sin(a)*.2,.03,cos(a)*.2,q,1,.42,1)}X.ball(.13,mat(mid),0,.07,0,q,1,.7,1);return q};
 const leaf=(X,r,c,x,y,z,to,ry=0,rx=0,rz=0)=>{const q=X.ball(r,mat(c),x,y,z,to,.6,.2,1.35);q.rotation.set(rx,ry,rz);return q};
 const fly=(X,k,c,x,y,z,to)=>{const q=X.group(x,y,z,to);q.scale.setScalar(k);X.ball(.05,mat('#5a4a40'),0,0,0,q,.7,.7,2.6);q.wings=[-1,1].map(s=>{const g=X.group(0,.01,0,q);g.s=s;X.ball(.16,mat(c),s*.15,0,-.06,g,1,.16,.9);X.ball(.11,mat(c),s*.12,0,.12,g,1,.16,.9);X.ball(.055,mat('#fff3d0'),s*.17,.02,-.07,g,1,.2,1);return g});return q};
 Object.assign(Gear.hat,{
  // a full wreath of fresh flowers
  flowercrown(X){const g=X.group(0,-.06,.03,X.hat),R=.62;g.rotation.x=-.1;for(let i=0;i<22;i++){const a=i/22*2*PI;leaf(X,.13,i%2?LF:LD,sin(a)*R*1.04,(i%3-1)*.03,cos(a)*R,g,a+PI/2,0,.25)}['#ffb1c4','#fff8ee','#ffcf5c','#ff8fa8','#fff8ee','#ffb38a','#ffb1c4','#fff8ee','#ff9fb4'].forEach((c,i)=>{const a=i/9*2*PI,q=bloom(X,i%2?.62:.86,c,sin(a)*R*1.08,.07,cos(a)*R*1.05,g);q.rotation.set(cos(a)*.9,0,-sin(a)*.9)});for(let i=0;i<9;i++){const a=(i+.5)/9*2*PI;X.ball(.045,mat('#ffe9a8'),sin(a)*R*1.12,.1,cos(a)*R*1.12,g)}},
  // a headband with two wobbly bee feelers
  beefeelers(X){const {head,HX,HY}=X,d=mat('#5f4632'),b=X.group(0,0,-.02,head),t=X.add(new T.TorusGeometry(1,.05,X.seg(10),X.seg(44),PI),mat('#ffcf4f'),0,0,0,b);t.scale.set(HX+.04,HY+.05,1);const w=X.o.wob=X.group(0,HY,.0,b);for(const s of[-1,1]){X.tube([[s*.3,-.06,0],[s*.36,.26,.05],[s*.5,.46,.12]],.035,d,w);X.ball(.13,mat('#ffcf4f'),s*.52,.54,.14,w);const r=X.add(new T.TorusGeometry(.125,.03,8,X.seg(22)),d,s*.52,.54,.14,w);r.rotation.x=PI/2}},
  // a small umbrella that stands on your head
  tinybrolly(X){const {hat:g,m}=X,w=mat('#fff6e2');X.ball(.16,mat(LF),0,.02,0,g,1.3,.5,1.3);cyl(X,.03,.03,.95,mat('#b5774a'),0,.45,0,g);const q=X.group(0,.86,0,g);q.rotation.z=.1;for(let i=0;i<8;i++){const s=X.add(new T.SphereGeometry(.74,X.seg(8),X.seg(12),i*PI/4,PI/4,0,PI/2),mat(i%2?'#fff6e2':'#ff8fa8',{side:T.DoubleSide}),0,-.16,0,q);s.scale.y=.62;const a=i*PI/4;X.ball(.05,w,-cos(a)*.73,-.16,sin(a)*.73,q)}X.ball(.07,mat('#ffcf4f'),0,.33,0,q);void m;X.o.wob=q},
  // a watering can that waters one brave flower
  canhat(X){const {hat:g}=X,m=mat('#5cc0dc',{roughness:.35}),d=mat('#3f9fc0');const q=X.group(-.1,.08,-.04,g);cyl(X,.36,.42,.5,m,0,.22,0,q);ring(X,.37,.045,d,0,.47,0,q);ring(X,.42,.045,d,0,-.01,0,q);X.tube([[.36,.1,0],[.6,.26,0],[.78,.52,0]],.075,m,q);const r=cyl(X,.17,.09,.1,d,.83,.58,0,q);r.rotation.z=-.85;X.tube([[-.34,.4,0],[-.66,.46,0],[-.66,.12,0],[-.4,.02,0]],.05,d,q);X.tube([[-.2,.47,0],[0,.74,0],[.2,.47,0]],.045,d,q);bloom(X,.55,'#ffb1c4',0,.24,.4,q).rotation.x=PI/2;const f=X.group(.98,.0,.02,g);X.tube([[0,-.12,0],[.02,.12,0]],.03,mat(LD),f);bloom(X,.62,'#ffcf5c',.02,.14,0,f,6,'#ff9f6e');for(let i=0;i<3;i++)X.ball(.045,mat('#a9e4fa',{roughness:.1}),.93+i*.06,.5-i*.12,(i-1)*.06,g,.8,1.3,.8)},
  // a nest with a chick that pops up to say hello
  chirpnest(X){const {hat:g}=X;for(let r=0;r<3;r++)for(let i=0;i<9;i++){const a=(i+r*.4)/9*2*PI,q=X.add(new T.CylinderGeometry(.045,.035,.52,6),mat(['#c4925a','#a8743f','#dcae74'][(i+r)%3]),sin(a)*(.44+r*.05),.03+r*.1,cos(a)*(.44+r*.05),g);q.rotation.set(PI/2,0,0);q.rotation.order='YXZ';q.rotation.y=a+PI/2+(i%2?.2:-.2);q.rotation.x=PI/2+(i%3-1)*.16}X.ball(.42,mat('#8f6238'),0,.05,0,g,1,.34,1);for(const[x,z,c]of[[-.24,.14,'#bfe9fb'],[.25,.1,'#ffd6de']])X.ball(.13,mat(c),x,.2,z,g,1,1.25,1);const c=X.o.chick=X.group(0,.2,-.04,g),y=mat('#ffe066');X.ball(.22,y,0,.08,0,c,1,1.05,.95);X.ball(.17,y,0,.36,.03,c);for(const s of[-1,1]){X.ball(.03,X.dark,s*.075,.4,.175,c);const w=X.ball(.1,y,s*.21,.1,0,c,.4,1,.9);w.rotation.z=s*.4;X.ball(.035,mat('#ffb1a8'),s*.12,.34,.15,c,1,.7,.5)}const k=X.add(petal(.045,.1,.3),mat('#ff9f43'),0,.34,.19,c);k.rotation.x=PI/2;X.tube([[0,.5,.02],[.02,.6,0],[.08,.64,0]],.022,y,c);bloom(X,.46,'#ffb1c4',.42,.22,.24,g).rotation.set(.6,0,-.6)},
  // the prize of the Egg Hunt
  egghat(X){const {hat:g}=X,R=.68,w=mat('#fff3dc',{side:T.DoubleSide}),q=X.group(0,-.08,0,g);const s=X.add(new T.SphereGeometry(R,X.seg(36),X.seg(24),0,2*PI,0,PI*.53),w,0,.0,0,q);s.scale.y=1.42;const at=(a,e,r,c,k=1)=>{const b=X.ball(r,mat(c),sin(a)*cos(e)*R,sin(e)*R*1.42,cos(a)*cos(e)*R,q,1,k,.45);b.lookAt(q.localToWorld(new T.Vector3(sin(a)*cos(e)*9,sin(e)*9,cos(a)*cos(e)*9)));return b};q.updateMatrixWorld(true);for(const[e,c]of[[.17,'#ff9fb4'],[.92,'#6fd0e6']]){const t=ring(X,cos(e)*R*1.005,.05,mat(c),0,sin(e)*R*1.42,0,q);t.scale.z=1.4}for(let i=0;i<9;i++)at(i/9*2*PI,.4+(i%2)*.16,.075,['#ffcf4f','#7fd88a','#ff8f7a'][i%3]);for(let i=0;i<6;i++)at(i/6*2*PI+.3,.72,.06,['#ffcf4f','#ff9fb4'][i%2]);bloom(X,.72,'#ffb1c4',0,R*1.4,0,q);for(const s of[-1,1])leaf(X,.14,LF,s*.2,R*1.36,.02,q,s*1.4,0,-s*.3)}});
 Object.assign(Gear.back,{
  // tall painted wings with round spots
  springwings(X){const{ball,bk}=X;ball(.2,mat('#5a4a40'),0,.72,-.6,bk,.8,2,.8);X.o.flap=[-1,1].map(s=>{const g=X.group(s*.18,.82,-.54,bk);g.s=s;ball(.12,mat('#5a4a40'),s*.03,0,0,g,1,1.7,1);const w=(x,y,r,a,sx,sy,c,z=0)=>{ball(r,mat(c),s*x,y,-z,g,sx,sy,.12).rotation.z=s*a};w(.7,.62,.62,.72,1.3,.78,'#ff9a6b');w(.74,.65,.5,.72,1.25,.72,'#ffcf5c',-.03);w(.62,-.3,.46,-.55,1.15,.8,'#ff8fa8');w(.64,-.31,.34,-.55,1.1,.72,'#ffc4d2',-.03);for(const[x,y,r,c]of[[1.02,.98,.12,'#5cc8dc'],[.72,.66,.15,'#5cc8dc'],[.42,.34,.09,'#fff6e2'],[.86,-.48,.1,'#fff6e2'],[.55,-.24,.12,'#5cc8dc']])ball(r,mat(c),s*x,y,.07,g,1,1,.35);return g})},
  // a shiny shell, closed like a real ladybug at rest
  ladyshell(X){const{ball,bk}=X,r=mat('#ff5f55',{roughness:.22}),d=mat('#4a3a38');X.strap(d);ball(.56,r,0,.66,-.52,bk,1.08,1.16,.66);ball(.05,d,0,.66,-.885,bk,.55,9.4,.7);ball(.3,d,0,1.2,-.5,bk,1.15,.6,.85);for(const s of[-1,1]){ball(.07,mat('#fff6e2'),s*.17,1.24,-.72,bk,1,1,.5);for(const[x,y,q]of[[.27,.95,.1],[.4,.62,.12],[.22,.4,.1]]){const dx=x/.6,dy=(y-.66)/.65,dz=Math.sqrt(Math.max(.05,1-dx*dx-dy*dy));ball(q,d,s*x,y,-.52-dz*.36,bk,1,1,.35)}}},
  // a woven basket full of flowers
  flowerbasket(X){const{ball,bk}=X;X.strap(mat('#a8743f'));const g=X.group(0,.5,-.72,bk);cyl(X,.42,.32,.56,mat('#d9a566'),0,.08,0,g);for(let r=0;r<3;r++)ring(X,.345+r*.035,.035,mat(r%2?'#b9854a':'#e8bf84'),0,-.1+r*.17,0,g);ring(X,.42,.06,mat('#b9854a'),0,.36,0,g);X.tube([[-.42,.34,0],[-.4,.86,0],[0,1.14,0],[.4,.86,0],[.42,.34,0]],.04,mat('#b9854a'),g);ball(.38,mat(LD),0,.36,0,g,1,.4,1);['#ffb1c4','#fff8ee','#ffcf5c','#ff8f7a','#8fdcf0','#ff9fb4','#fff8ee'].forEach((c,i)=>{const a=i/6*2*PI,q=i<6?bloom(X,.72,c,sin(a)*.27,.5+(i%2)*.1,cos(a)*.27,g):bloom(X,.86,c,0,.68,0,g);if(i<6)q.rotation.set(cos(a)*.7,0,-sin(a)*.7)});for(let i=0;i<5;i++){const a=i*1.26+.5;leaf(X,.15,LF,sin(a)*.4,.4,cos(a)*.4,g,a,.5)}const b=fly(X,.9,'#ffcf5c',.28,1.0,-.1,g);b.rotation.set(-.7,.5,0)}});
 Object.assign(Gear.shoes,{
  // tall shiny boots with a frog-green toe
  puddle(X,g,m){const s=mat('#5cc0dc',{roughness:.2}),w=mat('#fff6e2');X.ball(.268,s,0,-.045,.09,g,1.04,.82,1.34);cyl(X,.24,.23,.28,s,0,.08,0,g);ring(X,.245,.05,w,0,.2,0,g);const b=cyl(X,.27,.28,.07,mat('#ffcf4f'),0,-.215,.09,g);b.scale.z=1.32;X.ball(.13,mat('#ffcf4f',{roughness:.2}),0,-.06,.35,g,1.3,.8,.8);bloom(X,.36,'#fff8ee',0,.05,.27,g).rotation.x=1.0;void m},
  // soft clogs with a daisy on each one
  gardenclog(X,g){const m=mat('#7fd07a'),d=mat('#5fb35f');X.ball(.268,m,0,-.05,.1,g,1.1,.74,1.34);const b=cyl(X,.28,.29,.08,d,0,-.21,.1,g);b.scale.z=1.34;const h=X.add(new T.TorusGeometry(.2,.045,8,X.seg(26),PI),d,0,-.02,.0,g);h.rotation.set(-.9,0,0);for(const[x,z]of[[-.12,.3],[.12,.3],[0,.36]])X.ball(.03,mat('#3f8a4a'),x,.045-Math.abs(z-.3)*.5,z,g,1,.5,1);bloom(X,.5,'#ffffff',0,.13,.16,g,7).rotation.x=.55}});
 const bed=(X,g,top,x,z,k,c,n)=>bloom(X,k,c,x,top(x,z)+.02,z,g,n);
 Object.assign(Gear.deco,{
  // flower beds, a small gate and a tree in bloom
  gardenc(X,g,top){const C=['#ffb1c4','#fff8ee','#ffcf5c','#ff8f7a','#8fdcf0'];const t=X.group(-1.55,top(-1.55,.05)-.06,.0,g);X.tube([[0,0,0],[.04,.36,0],[0,.7,0]],.08,mat('#a8743f'),t);for(const[x,y,z,r]of[[0,.98,0,.36],[-.28,.82,.05,.24],[.28,.84,.04,.25],[.05,.86,.24,.24]])X.ball(r,mat(r>.3?'#ffc0d0':'#ffafc4'),x,y,z,t);for(let i=0;i<13;i++){const a=(i/13-.5)*2.7,x=sin(a)*1.95,z=cos(a)*1.05;if(Math.abs(x)>1.95)continue;bed(X,g,top,x*.92,z*.95+.12,.42+(i%3)*.08,C[i%5],i%2?7:5);const s=leaf(X,.09,LF,x*.92+.12,top(x*.92,z*.95+.12)+.03,z*.95+.14,g,i);void s}const p=X.group(1.55,top(1.55,.3)-.03,.3,g),w=mat('#fffaf0');for(let i=0;i<4;i++){const h=X.ball(.05,w,(i-1.5)*.17,.2,0,p,1,4.6,.6);void h}for(const y of[.14,.28])X.ball(.03,w,0,y,-.02,p,10.5,1,.7);const b=X.o_b=fly(X,1.2,'#8fdcf0',1.35,1.15,.1,g);b.rotation.set(-.6,.6,.2)},
  // a checked cloth, a basket and something nice to eat
  picnic(X,g,top){const q=X.group(0,.0,0,g);for(let i=-3;i<=3;i++)for(let j=0;j<3;j++){const x=i*.36,z=.62+j*.27;const b=X.ball(.2,mat((i+j)&1?'#ff8f8a':'#fff8ee'),x,top(x,z)+.0,z,q,.96,.13,.74);b.rotation.x=.16+j*.1}const k=X.group(-1.4,top(-1.4,.5)-.03,.5,g);cyl(X,.27,.23,.28,mat('#d9a566'),0,.14,0,k);ring(X,.27,.04,mat('#b9854a'),0,.29,0,k);X.tube([[-.27,.28,0],[0,.62,0],[.27,.28,0]],.032,mat('#b9854a'),k);X.ball(.1,mat('#ff6f61'),-.08,.33,.06,k);X.ball(.1,mat('#8fd36a'),.1,.33,-.02,k);X.ball(.09,mat('#ffd45e'),.02,.35,.12,k);
   const w=X.group(1.35,top(1.35,.55)+.02,.55,g);const s=X.add(new T.CylinderGeometry(.3,.3,.1,X.seg(28),1,false,0,PI),mat('#ff6f6a'),0,.0,0,w);s.rotation.set(PI/2,0,PI/2-.05);const r=X.add(new T.TorusGeometry(.3,.04,8,X.seg(24),PI),mat('#6cc76a'),0,0,0,w);r.rotation.z=PI;s.position.y=.3;r.position.y=.3;for(const x of[-.12,0,.12])X.ball(.022,X.dark,x,.2-Math.abs(x)*.3+.03,.055,w,1,1.4,.5);const u=X.group(1.75,top(1.75,-.25)-.05,-.25,g);cyl(X,.025,.025,1.5,mat('#b5774a'),0,.7,0,u);u.rotation.z=-.12;for(let i=0;i<8;i++){const v=X.add(new T.SphereGeometry(.66,X.seg(8),X.seg(10),i*PI/4,PI/4,0,PI/2),mat(i%2?'#fff8ee':'#ffcf5c',{side:T.DoubleSide}),0,1.3,0,u);v.scale.y=.5}X.ball(.05,mat('#ff8f8a'),0,1.65,0,u);for(const[x,z]of[[-.75,1.28],[.8,1.24],[-1.85,.15]])bloom(X,.4,'#fff8ee',x,top(x,z)+.02,z,g,7)}});
 Gear.tiny.push('beefeelers');Gear.bloom=bloom;Gear.fly=fly})();
// ==== Mr. Croaks' own things. Only the official account can wear them. They follow the same fit rules as every other item ====
if(T)(()=>{
 const {mat,shape,petal}=Pals,PI=Math.PI,D=c=>mat(c,{side:T.DoubleSide}),{ring,cyl,star}=Gear;
 // headphones that go over a hat: sized from the head, so they always touch both sides
 const cans=(X,c)=>{const g=X.group(0,0,-.16,X.head),R=X.HX+.03,m=mat(c,{roughness:.4}),b=X.add(new T.TorusGeometry(R,.075,10,X.seg(44),PI),mat('#fff6e0',{roughness:.4}),0,0,0,g);b.scale.y=(X.HY+.42)/R;for(const s of[-1,1]){X.ball(.29,m,s*R,-.02,0,g,.55,1,1);X.ball(.19,mat('#fff6e0'),s*(R+.11),-.02,0,g,.5,1,1)}};
 Object.assign(Gear.hat,{
  mrhat(X){const m=X.m;X.m=mat('#4aa7e8');Gear.hat.bobble(X);X.m=m;cans(X,'#ffb02e')},
  mrgog(X){const h=X.hat,w=mat('#fff6e0');const g=X.group(0,.4,.2,h);g.rotation.x=-.3;g.scale.setScalar(1.12);const f=ring(X,.5,.1,w,0,0,0,g);f.rotation.set(0,0,0);f.scale.set(1.25,.62,1);X.ball(.5,mat('#ffb347',{roughness:.12}),0,0,0,g,1.2,.58,.26);X.ball(.09,mat('#fff3c8',{roughness:.2}),-.26,.12,.11,g,1.7,.55,.3).rotation.z=.35;const s=[];for(let i=0;i<=10;i++){const a=.95+i/10*(2*PI-1.9);s.push([Math.sin(a)*.78,.24+.12*Math.cos(a),Math.cos(a)*.74+.02])}X.tube(s,.06,mat('#ff6f61'),h)},
  mrbloom(X){const h=X.group(0,.13,.02,X.hat);h.rotation.x=.12;h.scale.setScalar(1.06);for(let i=0;i<20;i++){const a=i/20*2*PI,l=X.bit(.14,mat(i%2?'#6cc76a':'#8fd97a'),Math.sin(a)*.62,.1+(i%3-1)*.03,Math.cos(a)*.56,h,.6,.35,1.3);l.rotation.y=a+PI/2}['#ffb1c4','#fff8ee','#ffcf5c','#ff8fa8','#fff8ee','#ffb1c4','#ffcf5c','#fff8ee'].forEach((q,i)=>{const a=i/8*2*PI,f=Gear.bloom({mat,ball:X.bit,group:X.group},i%2?.65:.9,q,Math.sin(a)*.62,.19,Math.cos(a)*.57,h);f.rotation.set(Math.cos(a)*.7,0,-Math.sin(a)*.7)})},
  mrcap(X){const h=X.hat,m=mat('#8fd0f0'),w=mat('#fff6e0');X.ball(.56,m,0,.04,0,h,1.05,.75,1.03);for(let i=0;i<=16;i++){const u=i/16,a=u*2.5;X.ball(.44-.31*u,m,.55-Math.cos(a)*.55+u*.1,.22+Math.sin(a)*.62,-.02-u*.14,h)}X.ball(.17,w,1.13,.42,-.17,h);const r=ring(X,.56,.11,w,0,.05,0,h);r.scale.y=.98;for(const[a,y]of[[-.5,.3],[.45,.32],[2.4,.3],[3.8,.32]])star(X,.07,mat('#ffd45e'),Math.sin(a)*.5,y,Math.cos(a)*.48,h,.1).rotation.y=a}});
 Gear.specs.mrshade=(X,s,g,gm)=>{X.add(new T.TorusGeometry(.285,.052,12,X.seg(40)),gm,0,0,0,g);const l=X.add(new T.CircleGeometry(.275,X.seg(30)),mat('#ffc56b',{roughness:.1,transparent:true,opacity:.32,depthWrite:false}),0,0,.012,g);l.castShadow=false;X.ball(.035,mat('#fff6dd',{roughness:.2}),-.13,.14,.03,g,1.7,.6,.4).rotation.z=.7};
 // soft rings that follow the belly, with an opening at the front
 const puff=(X,ths,cs,gap,r=.095)=>ths.forEach((t,i)=>{const p=[];for(let k=0;k<=18;k++)p.push(X.at(gap+k/18*(2*PI-2*gap),t,.02));X.tube(p,r,mat(cs[i%cs.length]),X.me)}),
  arms=(X,c,c2,cuff)=>{X.sleeve(D(c),cuff,2.05);X.o.arms.forEach(a=>{const q=X.armK;X.ball(.205*q,mat(c),a.s*.06,-.03,.05,a);X.ball(.2*q,mat(c2),a.s*.1,-.17,.05,a,1.03,.8,1.06)})};
 Object.assign(Gear.suit,{
  sircoat(X){const m=D('#9a6fd0'),d=mat('#5b3a8c'),w=D('#fffdf8');X.shell(w,0,2.15);const j=X.add(new T.SphereGeometry(1,X.seg(40),X.seg(24),PI/2+.34,2*PI-.68,.3,1.9),m,0,.63*X.bh,0,X.me);j.scale.set(.71*X.bw,.69*X.bh,.7*X.bd);X.sleeve(m,d,2.05);
   for(const s of[-1,1]){const e=[];for(let i=0;i<=8;i++)e.push(X.at(s*(.36+(i>5?(i-5)*.05:0)),.8+i*.17,.075));X.tube(e,.03,d,X.me);const l=[];for(let i=0;i<=6;i++)l.push(X.at(s*(.62-i*.045),.62+i*.125,.075));X.tube(l,.085,d,X.me);X.ball(.1,w,...X.at(s*.2,.78,.07),X.me,1.25,.75,.5).rotation.z=-s*.55;for(let i=0;i<3;i++)X.ball(.043,X.gold,...X.at(s*.5,1.45+i*.25,.085),X.me,1,1,.6)}
   const c=[];for(let i=0;i<=18;i++)c.push(X.at(.55+i/18*(2*PI-1.1),.64,.07));X.tube(c,.1,d,X.me);for(let i=0;i<3;i++)X.dot(0,1.1+i*.27,.026,mat('#e8dfd0'))},
  mrcoat(X){const j=X.add(new T.SphereGeometry(1,X.seg(36),X.seg(22),PI/2+.5,2*PI-1,.3,1.75),D('#fff0c4'),0,.63*X.bh,0,X.me);j.scale.set(.69*X.bw,.67*X.bh,.68*X.bd);puff(X,[.86,1.12,1.38,1.64,1.9],['#ff8a4c','#ffb066'],.56,.09);arms(X,'#ff8a4c','#ffb066',mat('#fff0c4'));const b=X.group(...X.at(-.85,1.24,.18),X.me);b.rotation.y=-.85;cyl(X,.13,.13,.05,X.gold,0,0,0,b).rotation.x=PI/2;star(X,.08,mat('#fff8e0'),0,0,.02,b,.1)},
  mrski(X){X.shell(D('#4aa7e8'),1.6,PI);X.shell(D('#ff8a4c'),0,1.72,1.02);X.hem(1.72,mat('#fff6e0'),.075,1.05);arms(X,'#ff8a4c','#ffb066',mat('#fff6e0'));const z=mat('#ffd45e'),p=[];for(let i=0;i<=24;i++)p.push(X.at(i/24*2*PI,i%2?1.22:1.42,.045));X.tube(p,.035,z,X.me);X.tube([X.at(0,.95,.05),X.at(0,1.12,.05),X.at(0,1.66,.05)],.026,X.gold,X.me);X.dot(-.75,1.02,.07,mat('#fff6e0'))},
  mrspring(X){X.shell(D('#fff3d2'),0,2.05);puff(X,[.98,1.3,1.62],['#8fd97a','#b4e89a'],.62,.07);X.sleeve(D('#fff3d2'),mat('#8fd97a'),1.7);X.hem(2.05,mat('#8fd97a'),.05);[[-.95,1.3,'#ffb1c4'],[.95,1.3,'#ffcf5c'],[2.3,1.3,'#fff8ee'],[-2.3,1.3,'#ff8fa8'],[1.6,1.62,'#fff8ee'],[-1.6,1.62,'#ffcf5c']].forEach(([a,t,c])=>{const f=Gear.bloom({mat,ball:X.bit,group:X.group},.55,c,...X.at(a,t,.15),X.me);f.rotation.y=a;f.rotateX(PI/2)});for(let i=0;i<3;i++)X.dot(0,1.05+i*.26,.035,X.gold)},
  mrpj(X){const m=D('#8fd0f0'),w=mat('#fff6e0');X.shell(m,0,2.6);X.hem(2.55,w,.05);X.sleeve(m,w,2.1);for(let i=0;i<4;i++)X.dot(0,1.0+i*.27,.042,mat('#ffb1c0'));X.tube([X.at(-.55,.95,.03),X.at(-.15,1.0,.04),X.at(0,.98,.05),X.at(.15,1.0,.04),X.at(.55,.95,.03)],.035,w,X.me);for(let i=0;i<14;i++){const a=.55+(i%7)/7*(2*PI-.9)+(i>6?.35:0),t=i>6?1.75:1.3;if(i%2)star(X,.06,mat('#ffd45e'),...X.at(a,t,.012),X.me,.08).rotation.y=a;else for(const[x,r]of[[-.05,.045],[.01,.06],[.07,.042]])X.bit(r,w,...X.at(a+x*1.5,t,.012),X.me,1,.8,.4)}}});
 // the whistle hangs on a cord round the neck, so both hands stay free
 Gear.held.mrwhistle=(X,g,m)=>{const by=X.bh,z=.665*X.bd+(X.noSuit?.02:.07),c=X.group(0,.86*by,z,X.me),p=mat('#5cc8ea',{roughness:.25});X.tube([[-.36*X.bw,.2*by,-.2],[-.2,.02,-.03],[0,-.05,.03],[.2,.02,-.03],[.36*X.bw,.2*by,-.2]],.018,mat('#fff6e0'),c);const w=X.group(0,-.14,.07,c);w.rotation.z=-.1;X.ball(.095,p,0,0,0,w,1,1,.8);cyl(X,.045,.045,.16,p,.1,.045,0,w).rotation.z=PI/2;X.ball(.03,mat('#3f8fb0'),0,.07,0,w,1.2,.5,.8);ring(X,.03,.012,X.gold,0,.11,0,w).rotation.set(0,0,0)};
 Gear.pet.mrdot=(X,g,m)=>{const b=mat('#ffd9a8');X.ball(.3,b,0,-.24,.06,g,.85,.5,1.35);X.ball(.21,b,0,.0,.24,g,1,1.05,.9);for(const s of[-1,1]){X.tube([[s*.08,.14,.24],[s*.11,.28,.25],[s*.14,.36,.26]],.026,b,g);X.ball(.055,b,s*.14,.38,.26,g)}X.ball(.3,m,0,.06,-.16,g,.72,1,1);for(const s of[-1,1]){const p=[];for(let i=0;i<14;i++){const a=i*.6,r=.03+i*.0135;p.push([s*(.215-i*.004),.06+Math.sin(a)*r,-.16+Math.cos(a)*r])}X.tube(p,.026,mat('#fff6e0'),g)}return[0,.03,.42,.085,false,.15]}})();
// ==== Zoo: 90 animal skins, made from 45 animals with two looks each. A skin is only a look: it never makes a pal stronger ====
// Each animal is a small recipe that puts its own ears, face, tail, paws and shapes on the pal's body, so every hat and outfit still fits.
const Zoo=(()=>{
 if(!T)return{def:{},list:[],extra:[],daily:[]};
 const PI=Math.PI,sin=Math.sin,cos=Math.cos,{petal,shape,mat}=Pals,def={},list=[],extra=[],daily=[];
 let X,Z,me,head,tail,fur,pale,dark,pink,scarf,HX,HY,HZ,bw,bh,bd,kx,ky,big,ph,seg,B,add,G,cache;
 // ---- tools ----
 const M=(c,o)=>{if(typeof c!=='string')return c;const k=c+(o?JSON.stringify(o):'');return cache[k]||(cache[k]=mat(c,o))},glow=(c,e=.55)=>{const k=c+'g'+e;return cache[k]||(cache[k]=mat(c,{emissive:Pals.col(c),emissiveIntensity:e,roughness:.4}))},shiny=c=>M(c,{roughness:.28}),glass=(c,o=.4)=>M(c,{transparent:true,opacity:o,roughness:.12});
 const V=(x,y,z)=>new T.Vector3(x,y,z),FZ=V(0,0,1);
 const both=f=>{f(-1);f(1)},ringOf=(n,f,a0=0)=>{for(let i=0;i<n;i++)f(a0+i/n*2*PI,i)};
 // a tube whose thickness changes along the way: horns, trunks, tails and stripes
 const taper=(pts,rf,m,to,N=24)=>{const c=new T.CatmullRomCurve3(pts.map(p=>V(...p))),n=Math.min(seg(N),Math.max(X.low?8:14,pts.length*(X.low?3:5))),k=seg(12),g=new T.TubeGeometry(c,n,1,k),p=g.attributes.position,C=V();for(let i=0;i<=n;i++){c.getPointAt(i/n,C);const r=Math.max(.002,rf(i/n));for(let j=0;j<=k;j++){const q=i*(k+1)+j;p.setXYZ(q,C.x+(p.getX(q)-C.x)*r,C.y+(p.getY(q)-C.y)*r,C.z+(p.getZ(q)-C.z)*r)}}ModelArt.smoothTube(g,n,k);return add(g,M(m),0,0,0,to)};
 const horn=(pts,r,m,to)=>taper(pts,u=>r*Math.pow(1-u,.62)+.002,m,to),tube=(pts,r,m,to)=>X.tube(pts,r,M(m),to);
 // a smooth flat shape with some thickness, cut from points
 const cut=(pts,d,m,to,sharp)=>{const s=new T.Shape(),q=sharp?pts.map(p=>V(p[0],p[1],0)):new T.CatmullRomCurve3(pts.map(p=>V(p[0],p[1],0)),true).getPoints(seg(46));q.forEach((p,i)=>s[i?'lineTo':'moveTo'](p.x,p.y));const o=add(new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:.025,bevelThickness:.025,bevelSegments:2,curveSegments:8}),M(m),0,0,0,to);return o};
 // a place on the head (h) or body (b): az turns round from the front, el goes up
 const at=(w,az,el,out=0)=>{const h=w==='h',r=h?[HX,HY,HZ]:[.63*bw,.63*bh,.58*bd],d=[sin(az)*cos(el),sin(el),cos(az)*cos(el)],n=V(d[0]/r[0],d[1]/r[1],d[2]/r[2]).normalize();return{p:V(d[0]*r[0]+n.x*out,d[1]*r[1]+n.y*out+(h?0:.63*bh),d[2]*r[2]+n.z*out),n}},on=w=>w==='h'?head:me;
 const dot=(w,az,el,r,m,sx=1,sy=1,out=-.02,fl=.3,roll=0)=>{const a=at(w,az,el,out),o=B(r,M(m),a.p.x,a.p.y,a.p.z,on(w),sx,sy,fl);o.quaternion.setFromUnitVectors(FZ,a.n);if(roll)o.rotateZ(roll);return o};
 const line=(w,pts,r,m,out=-.3)=>taper(Array.from({length:(pts.length-1)*4+1},(_,i)=>{const j=Math.min(pts.length-2,i>>2),f=(i-j*4)/4;return at(w,pts[j][0]+(pts[j+1][0]-pts[j][0])*f,pts[j][1]+(pts[j+1][1]-pts[j][1])*f,r*out).p.toArray()}),u=>r*Math.pow(sin(PI*Math.min(.97,Math.max(.03,u))),.55),m,on(w));
 // sticks something on so it points straight out
 const out=(w,az,el,d,f)=>{const a=at(w,az,el,d),g=G(a.p.x,a.p.y,a.p.z,on(w));g.quaternion.setFromUnitVectors(V(0,1,0),a.n);f(g);return g};
 const cone=(r,h,m,x,y,z,to,tip=.2)=>add(petal(r,h,tip),M(m),x,y,z,to);
 const ears=(p,f)=>{const side=p[0]>.8&&p[1]<.45,q=big&&!side?[Math.max(.9,p[0]),.24,-.06,.9]:ph?[p[0],p[1],-.38,p[3]]:p;both(s=>f(X.ear(s,...q),s))};
 const top=f=>{if(!big)f()},rear=f=>{if(X.K==='none'||X.K==='balloon')f()},wear=f=>{if(X.noSuit)f()};
 const face=(x,y,o=0)=>X.on(x,y,o),mouth=(y=-.3,z=.02,k=1,m=dark)=>both(s=>X.arc(.064*k,.023,m,s*.064*k,y,face(0,y)[2]+z,head,true)),grin=(r,y,z=.025,w=.027,m=dark,c=1.1)=>{const p=[];for(let i=0;i<=10;i++){const a=-i/10*PI,x=cos(a)*r,d=sin(a)*r;p.push([x,y+d,z<=.07?face(x,y+d,z-.012)[2]:face(0,y)[2]+z-c*(x*x+d*d*.8)])}return X.tube(p,w,m,head)};
 const snout=(r,m,y=-.3,sx=1.15,sy=.8,sz=.75,z=-.13)=>B(r,M(m),0,y,HZ+z,head,sx,sy,sz);
 const nose=(m,y=-.2,z=.12,r=.085,sx=1.3,sy=.9)=>B(r,M(m),0,y,face(0,y)[2]+z,head,sx,sy,.75);
 const catFace=(c,n=pink)=>{both(s=>B(.17,M(c),s*.12,-.32,face(0,-.32)[2]-.02,head,1.1,.85,.6));nose(n,-.215,.05,.065);mouth(-.33,.1);both(s=>[[-.27,.12],[-.37,-.05]].forEach(([y,r])=>{const w=B(.15,dark,s*.92*kx,y,.45,head,1,.07,.07);w.rotation.set(0,-s*.35,s*r)}))};
 const patch=(s,r,m,sx=1,sy=1,dx=0,dy=0,d=-.055)=>{const p=face(s*(.43+dx),-.08+dy,d),o=B(r,M(m),...p,head,sx,sy,.42);o.rotation.set(0,s*.42,0);return o};
 const roundEar=(r,m,i,sz=.6)=>(g,s)=>{B(r,M(m),0,r*.2,0,g,1,1,sz);B(r*.62,M(i),0,r*.22,r*sz*.72,g,1,1,.45)},catEar=(r,h,m,i)=>(g,s)=>{cone(r,h,m,0,0,0,g,.3).scale.z=.62;cone(r*.62,h*.7,i,0,.03,r*.36,g,.3).scale.z=.5},sideEar=(r,m,i,l=1.7)=>(g,s)=>{B(r,M(m),0,r*l*.75,0,g,.85,l,.5);B(r*.62,M(i),0,r*l*.75,r*.36,g,.85,l,.4)};
 const buck=(w=.05,y=-.4)=>both(s=>B(w,M('#fffaf0'),s*w*.95,y,face(0,y)[2]+.06,head,.95,1.35,.5));
 const beak=(m,w=.17,h=.13,l=.3,y=-.2,hook)=>{const z=face(0,y)[2];if(hook){taper([[0,y+.04,z-.1],[0,y+.05,z+l*.5],[0,y-.06,z+l*.95],[0,y-.26,z+l*.78]],u=>w*Math.pow(1-u,.55)+.004,m,head);B(w*.6,M(m),0,y-.13,z+.03,head,1,.6,1.1)}else{const a=cone(w,l+.1,m,0,y,z-.06,head,.25);a.rotation.x=PI/2+.12;a.scale.z=h/w;const b=cone(w*.75,l*.75,m,0,y-.07,z-.05,head,.25);b.rotation.x=PI/2+.3;b.scale.z=.6*h/w}};
 // long tails: a soft tube, with rings if wanted
 const longTail=(m,r=.09,rings,tip)=>{const p=[[0,-.02,.1],[.14,0,-.22],[.42,.08,-.28],[.54,.36,-.24],[.44,.62,-.2]];tube(p,r,m,tail);const c=new T.CatmullRomCurve3(p.map(q=>V(...q)));if(rings)for(let i=0;i<4;i++){const u=.42+i*.15,a=c.getPointAt(u),b=add(new T.TorusGeometry(r*.94,r*.34,seg(10),seg(20)),M(rings),a.x,a.y,a.z,tail);b.quaternion.setFromUnitVectors(FZ,c.getTangentAt(u))}if(tip)B(r*1.6,M(tip),.42,.66,-.2,tail,1,1.35,1)},stub=(r,m)=>B(r,M(m),0,.02,-.05,tail),bigTail=(r,m,rings,tip)=>{const P=[[0,-.02,.1],[.18,.0,-.24],[.5,.2,-.34],[.62,.62,-.3],[.5,1.0,-.26]];taper(P,u=>r*(.35+1.1*sin(PI*Math.min(1,u*.86+.1))*.7),m,tail);const c=new T.CatmullRomCurve3(P.map(q=>V(...q)));B(r*.62,M(tip||m),...c.getPointAt(.985).toArray(),tail,1,1.2,1);if(rings)for(const u of[.32,.5,.68,.85]){const a=c.getPointAt(u),R=r*(.35+1.1*sin(PI*Math.min(1,u*.86+.1))*.7),b=add(new T.TorusGeometry(R*.93,R*.3,seg(10),seg(24)),M(rings),a.x,a.y,a.z,tail);b.quaternion.setFromUnitVectors(FZ,c.getTangentAt(u))}};
 const thickTail=(m,r=.24,l=1)=>{taper([[0,.02,.12],[.02,-.12,-.3*l],[.12,-.24,-.62*l],[.32,-.2,-.86*l]],u=>r*(1-u*.72),m,tail);B(r*.29,M(m),.32,-.2,-.86*l,tail)};
 const flower=(g,x,y,z,r,c,mid='#ffd45e',n=5)=>{const f=G(x,y,z,g);for(let i=0;i<n;i++)B(r*.62,M(c),cos(i/n*2*PI)*r*.72,sin(i/n*2*PI)*r*.72,0,f,1,1,.5);B(r*.48,M(mid),0,0,r*.2,f,1,1,.7);return f},star=(k,m,x,y,z,to,d=.14)=>{const o=add(shape('star',d),M(m),x,y,z,to);o.scale.setScalar(k);return o};
 const leaf=(g,x,y,z,r,c,rz=0,ry=0)=>{const l=B(r,M(c),x,y,z,g,.55,1.35,.22);l.rotation.set(0,ry,rz);return l};
 const wings=(f,y=.85,x=.2,z=-.44)=>rear(()=>{X.o.flap=[-1,1].map(s=>{const g=G(s*x*bw,y*bh,z*bd-.04,me);g.s=s;f(g,s);return g})});
 const feathers=(cs,k=1)=>(g,s)=>{[[.62,.52,.46,.72],[.78,.26,.46,.38],[.78,-.02,.42,.05],[.64,-.27,.34,-.3],[.44,-.42,.24,-.6]].forEach(([x,y,r,a],i)=>B(r*k,M(cs[i%cs.length]),s*x*k*.82,y*k,-i*.025,g,1.35,.42,.2).rotation.z=s*a);B(.17*k,M(cs[0]),s*.1,.05,0,g,1.4,1.5,.7)};
 const batWing=(m,bone,k=1)=>(g,s)=>{const p=[[0,.1],[.42,.62],[1.06,.72],[.98,.34],[1.12,.0],[.74,.02],[.62,-.36],[.36,-.12],[.06,-.26]].map(([x,y])=>[s*x*k,y*k]);const o=cut(s<0?p.reverse():p,.03,m,g,true);o.position.z=-.03;const R=.042*k;for(const e of[[[0,.1,0],[.24,.42,.01],[.42,.62,0],[1.06,.74,0]],[[.42,.62,0],[.8,.34,.01],[1.12,.0,0]],[[.42,.62,0],[.56,.12,.01],[.62,-.36,0]]])tube(e.map(q=>[q[0]*s*k,q[1]*k,q[2]]),R,bone,g);horn([[s*.4*k,.6*k,0],[s*.38*k,.76*k,.01],[s*.45*k,.86*k,0]],.05*k,bone,g)};
 const tuft=(m,k=1)=>{B(.13*k,M(m),.05,.95*HY,0,head,.7,1.7,.8).rotation.z=-.4;B(.12*k,M(m),-.07,.93*HY,.04,head,.7,1.5,.8).rotation.z=.4};
 const collar=(n,r,m,R=.55,y=1.0,w=1)=>ringOf(n,(a,i)=>B(r,M(Array.isArray(m)?m[i%m.length]:m),sin(a)*R*Math.sqrt(bw),y*bh,cos(a)*R*Math.sqrt(bd),me,w,1,w));
 const spin=(y,f)=>{const g=X.o.spin=G(0,y,0,me);f(g)};
 const spikes=(l,m,r=.15,h=.3,flat=.42)=>l.forEach(([w,el,k=1])=>out(w,PI,el,-.05,g=>{const p=cone(r*k,h*k,m,0,0,0,g,.25);p.scale.x=flat}));
 const hatBase=()=>G(0,.7*ky,.04,head);

 // ---- paws and arms. k is the kind, c the colour ----
 function limbs(o){
  const lm=Z.limb?M(Z.limb):fur,P=Z.paw||'paw',A=Z.arm||'paw',tip=Z.tip?M(Z.tip):M('#6b4a3a');
  o.legs=[-1,1].map(s=>{const g=G(s*.3*bw,.24,.06,me);if(P==='none')return g;
   if(P==='bird'){B(.2,lm,0,.02,.02,g,1,.8,1.1);const c=M(Z.tip||'#ffa53d');for(const a of[-.5,0,.5])B(.11,c,sin(a)*.22,-.17,.16+cos(a)*.14,g,.8,.5,1.7).rotation.y=a;B(.13,c,0,-.15,.08,g,1,.7,1);return g}
   if(P==='web'){B(.2,lm,0,.02,.02,g,1,.8,1.1);const c=M(Z.tip||'#ffa53d'),f=B(.24,c,0,-.17,.2,g,1.1,.28,1.25);for(const a of[-.55,0,.55])B(.09,c,sin(a)*.3,-.17,.2+cos(a)*.26,g,1,.62,1.1);return g}
   if(P==='hoof'){B(.22,lm,0,.0,.06,g,1,.85,1.15);B(.225,tip,0,-.13,.09,g,1.02,.44,1.2);for(const x of[-1,1])B(.09,tip,x*.085,-.13,.33,g,1,.95,.8);return g}
   if(P==='flip'){B(.2,lm,0,0,.04,g,1,.8,1.1);const f=B(.26,lm,s*.05,-.14,.22,g,1.05,.32,1.45);f.rotation.y=s*.25;return g}
   if(P==='wheel'){const w=add(new T.TorusGeometry(.19,.1,seg(12),seg(24)),M('#5f6a74'),0,-.03,.06,g);w.rotation.y=PI/2;B(.14,tip,0,-.03,.06,g,1.3,1,1);ringOf(6,a=>B(.05,M('#7f8c96'),0,-.03+sin(a)*.28,.06+cos(a)*.28,g,2,1,1));return g}
   if(P==='long'){B(.23,lm,0,-.03,.02,g,1,.85,1);B(.2,lm,0,-.13,.28,g,1,.55,2);for(const x of[-.09,.04])B(.07,tip,x,-.13,.66,g,1,.7,1);return g}
   B(.24,lm,0,-.06,.08,g,1,.74,1.3);if(P==='claw')for(const x of[-.12,0,.12]){const c=cone(.05,.15,Z.claw||'#fff3d8',x,-.12,.34-Math.abs(x)*.3,g,.3);c.rotation.x=PI/2+.25}else if(P==='nail')for(const x of[-.13,0,.13])B(.06,M('#fff0dc'),x,-.12,.36-Math.abs(x)*.35,g,1.1,.9,.6);
   else{const q=Z.pad?M(Z.pad):pink;B(.075,q,0,-.1,.37,g,1.25,.8,.35);for(const x of[-.1,0,.1])B(.034,q,x,-.005+(x?-.012:0),.372,g,1,1,.5)}return g});
  o.arms=[-1,1].map(s=>{const g=G(s*.46*bw,.88*bh,.05,me),q=Z.k[5]||1;g.s=s;const am=Z.armC?M(Z.armC):lm;
   if(A==='wing'){const a=B(.2*q,am,s*.12,-.2,.02,g,.5,1.95,1.25);a.rotation.z=s*.32;if(Z.wing2)for(let i=0;i<3;i++)B(.11*q,M(Z.wing2[i%Z.wing2.length]),s*(.24+i*.015),-.36-i*.075,.1-i*.13,g,.5,1.5,.9).rotation.z=s*.32;return g}
   if(A==='flip'){const a=B(.19*q,am,s*.17,-.23,.03,g,.5,1.95,1.05);a.rotation.z=s*.5;B(.1*q,am,s*.32,-.5,.0,g,.55,1.3,1).rotation.z=s*.6;return g}
   if(A==='pinch'){B(.13,am,s*.08,-.13,.04,g,.9,1.4,.9).rotation.z=s*.4;const c=G(s*.32,-.16,.16,g);c.rotation.z=s*.6;c.scale.setScalar(1.35);B(.2,am,0,-.02,0,c,.95,.95,.7);const u=s;taper([[u*-.1,-.06,0],[u*-.17,-.24,.02],[u*-.02,-.42,.03]],v=>.1*Math.pow(1-v,.5)+.003,am,c);taper([[u*.1,-.04,0],[u*.2,-.24,.02],[u*.08,-.44,.03]],v=>.12*Math.pow(1-v,.5)+.003,am,c);return g}
   const L=A==='long'?1.25:1,a=B(.175*q,am,s*.1,-.17*L,.05,g,.95,1.65*L,1);a.rotation.z=s*.3;
   if(A==='hoof')B(.15*q,tip,s*.17,-.38,.07,g,1,.7,1.05);if(A==='claw')for(const i of[-1,0,1]){const c=cone(.045,.15*L,Z.claw||'#fff3d8',s*(.17+(L-1)*.2)+i*.06,-.41*L,.12,g,.3);c.rotation.x=PI-.35}
   return g})}

 // ==== the 45 animals ====
 const A={
  tiger(o={}){const st=o.st||'#7a4526';ears([.62,.58,0,.3],roundEar(.27,fur,'#fff0dc'));catFace('#fff6e6');line('h',[[0,1.15],[0,.62]],.055,st);both(s=>{line('h',[[s*.3,1.05],[s*.24,.66]],.045,st);for(const e of[.28,.02,-.24])line('h',[[s*1.75,e+.05],[s*1.22,e-.02]],.05,st);for(const e of[.42,.1,-.24])line('b',[[s*2.6,e],[s*1.05,e-.05]],.05,st)});longTail(fur,.1,st,st)},
  redpanda(o={}){const w=o.w||'#fff3df';ears([.66,.5,0,.42],(g,s)=>{cone(.32,.5,w,0,0,-.02,g,.45).scale.z=.6;cone(.21,.36,o.i||'#7a4030',0,.02,.12,g,.4).scale.z=.5});both(s=>{B(.33,M(w),s*.62*kx,-.32*ky,.34,head,1,.8,.95);patch(s,.12,w,1.5,.75,-.05,.3)});snout(.27,w,-.3,1.1,.8,.75);nose(dark,-.2,.14,.075);mouth(-.32,.14,.9);both(s=>line('h',[[s*.62,-.3],[s*.75,-.62]],.05,o.t||'#a8512f'));bigTail(.27,fur,o.r||'#ffcf9a',o.tt||'#7a4030')},
  panda(o={}){const d=o.d||'#54505c';ears([.66,.6,0,.3],(g)=>{B(.3,M(d),0,.05,0,g,1,1,.65);B(.17,M(o.i||'#8a8490'),0,.06,.13,g,1,1,.5)});both(s=>{patch(s,.27,d,.95,1.2,.03,-.03).rotation.z=s*.35});snout(.26,'#fffaf0',-.31,1.1,.75,.7);nose(dark,-.22,.12,.08);mouth(-.33,.12);stub(.17,d);wear(()=>{const t=add(new T.TorusGeometry(.5,.13,seg(14),seg(40)),M(d),0,.93*bh,0,me);t.rotation.x=PI/2;t.scale.set(bw,bd,1)})},
  raccoon(o={}){const m=o.m||'#5f6570',w=o.w||'#f4efe4';ears([.64,.52,0,.4],catEar(.3,.44,fur,w));both(s=>{patch(s,.29,w,1.25,.75,.05,.25,-.1);patch(s,.27,m,1.25,.95,.1,-.04,-.07)});B(.12,M(m),...face(0,.1,-.04),head,.6,2,.4);snout(.26,w,-.31,1.1,.75,.8);nose(dark,-.21,.16,.08);mouth(-.33,.15);bigTail(.25,fur,m,m)},
  elephant(o={}){ears([.86,.14,-.12,1.35],(g,s)=>{B(.5,fur,0,.36,0,g,1.1,.95,.2);B(.38,M(o.i||'#ffc4c4'),0,.36,.06,g,1.05,.9,.16)});const z=HZ-.1;taper([[0,-.16,z],[0,-.3,z+.36],[0,-.6,z+.46],[0,-.82,z+.62],[0,-.72,z+.84]],u=>.2-.09*u,fur,head);B(.115,fur,0,-.72,z+.84,head);B(.07,pink,0,-.7,z+.93,head,1,1,.5);for(const [y,q] of[[-.36,.36],[-.52,.44]])X.arc(.15,.016,M(o.l||'#8fa6b4'),0,y,z+q+.02,head).scale.z=1.4;both(s=>{horn([[s*.27,-.4,z],[s*.33,-.56,z+.2],[s*.3,-.52,z+.42]],.085,o.tusk||'#fff6e0',head)});top(()=>tuft(fur,.8));tube([[0,0,.05],[.06,-.1,-.16],[.05,-.3,-.2]],.035,fur,tail);B(.07,M('#7f94a2'),.05,-.35,-.2,tail,.9,1.4,.9)},
  giraffe(o={}){const sp=o.sp||'#c67f3e';ears([.9,.2,-.02,1.15],sideEar(.17,fur,'#ffd9b8'));top(()=>both(s=>{tube([[s*.24,.72,.05],[s*.28,1.12,.05]],.065,o.h||fur,head);B(.11,M(o.ht||sp),s*.285,1.17,.05,head)}));snout(.36,o.mz||'#ffeecb',-.34,1.15,.78,.85,-.14);both(s=>B(.035,dark,s*.13,-.24,HZ+.15,head,1,1.2,.5));grin(.13,-.38,.18,.024);for(const [a,e,r] of[[.0,.75,.17],[.7,.62,.14],[-.75,.6,.15],[1.4,.35,.19],[-1.4,.3,.18],[2.1,.5,.2],[-2.2,.45,.2],[PI,.3,.22],[2.6,-.1,.18],[-2.5,-.15,.18],[1.75,-.15,.15],[-1.8,-.2,.15]])dot('h',a,e,r,sp,1.1,.9,-.03,.3,a);for(const [a,e,r] of[[1.4,.4,.13],[-1.35,.35,.14],[1.7,-.1,.15],[-1.75,-.1,.14],[2.4,.35,.16],[-2.4,.3,.15],[PI,.05,.17],[2.5,-.35,.13],[-2.55,-.35,.14]])dot('b',a,e,r,sp,1.1,.9,-.02,.3,a);longTail(fur,.045,null,sp)},
  monkey(o={}){const c=o.c||'#ffdfb8';ears([1.0,.02,-.06,1.1],roundEar(.29,fur,c,.5));both(s=>patch(s,.4,c,1,1.05,-.1,-.0,-.145));B(.5,M(c),0,-.43,HZ-.32,head,1.22,.7,.9);both(s=>B(.028,dark,s*.055,-.24,face(0,-.26)[2]+.09,head,1,1,.5));grin(.15,-.37,.17,.028,dark,.7);top(()=>{tuft(fur);B(.1,fur,0,.98*HY,.06,head,.8,1.6,.8)});tube([[0,0,.1],[.16,-.06,-.22],[.48,.05,-.3],[.66,.34,-.26],[.5,.6,-.24],[.3,.48,-.24],[.38,.34,-.25]],.07,fur,tail)},
  cow(o={}){const sp=o.sp||'#7a5240';ears([.9,.2,0,1.25],sideEar(.19,o.e||sp,'#ffb9b4'));if(!o.noHorn)top(()=>both(s=>horn([[s*.44,.66,.04],[s*.62,.86,.06],[s*.58,1.08,.08]],.11,'#ffe9c0',head)));snout(.36,o.mz||'#ffb9b0',-.33,1.25,.75,.75,-.16);both(s=>B(.045,M('#c8706e'),s*.16,-.27,HZ+.09,head,.8,1.2,.5));grin(.12,-.43,.13,.024);patch(1,.36,sp,1,1.15,.08,.1,-.1);for(const [a,e,r] of[[-.5,.95,.25],[2.4,.35,.38],[-2,-.05,.3]])dot('h',a,e,r,sp,1.1,.9,-.05,.3,a);for(const [a,e,r] of[[1.5,.2,.25],[-2,.3,.24],[-1.25,-.25,.18],[2.7,-.2,.24]])dot('b',a,e,r,sp,1.1,.9,-.04,.32,a);longTail(fur,.045,null,o.tt||sp);if(!o.noBell)wear(()=>{B(.13,shiny('#ffc445'),0,.86*bh,.66*bd,me,1,1.05,.9);B(.045,dark,0,.74*bh,.7*bd,me)})},
  sheep(o={}){const w=M(o.w||'#fff3df'),W=o.W;ears([.93,.1,.06,1.45],sideEar(.17,fur,'#ffc4b8',1.6));const N=big?9:0;for(let r=0;r<4;r++){const e=[.32,.68,1.05,1.45][r],n=[13,10,6,1][r];if(big&&r>1)continue;ringOf(n,(a,i)=>{if(r===0&&(a<.95||a>2*PI-.95))return;const p=at('h',a,e,.04).p;B(.23,W?M(W[(i+r)%W.length]):w,p.x,p.y,p.z,head)},r*.3)}for(const e of[-.05,-.42])ringOf(11,(a,i)=>{if(a<1.35||a>2*PI-1.35)return;const p=at('h',a,e,.02).p;B(.22,W?M(W[i%W.length]):w,p.x,p.y,p.z,head)});wear(()=>{for(const e of[.5,.12,-.28,-.62])ringOf(12,(a,i)=>{if((a<.62||a>2*PI-.62)&&e>-.6)return;const p=at('b',a,e,.0).p;B(.17,W?M(W[(i+1)%W.length]):w,p.x,p.y,p.z,me)},e*2)});nose('#d98a80',-.2,.02,.07);mouth(-.3,.02);B(.2,w,0,.05,-.1,tail)},
  penguin(o={}){const w=M(o.w||'#fff8ea');both(s=>{B(.5,w,s*.3*kx,-.05,HZ-.53,head,1,1.05,.95)});B(.52,w,0,-.36,HZ-.44,head,1.35,.75,.9);beak(o.b||'#ffa53d',.13,.1,.24,-.2);top(()=>o.crest?both(s=>{for(let i=0;i<3;i++)horn([[s*.4,.5,.55],[s*(.75+i*.06),.72+i*.1,.4],[s*(1.05+i*.02),.62+i*.16,.15]],.05,'#ffd45e',head)}):tuft(fur));B(.15,fur,0,0,-.1,tail,1.2,.6,1.3)},
  owl(o={}){const f=o.f||'#ffeccb';top(()=>both(s=>{const g=G(s*.6,.6,.1,head);g.rotation.z=-s*.55;cone(.2,.5,o.t||fur,0,0,0,g,.15).scale.z=.6}));both(s=>{const p=face(s*.4,-.06,-.1),q=B(.46,M(f),...p,head,1,1.05,.27);q.rotation.y=s*.4;ringOf(11,a=>{const x=s*.4+cos(a)*.44,y=-.06+sin(a)*.45;if(x*s<.08)return;const r=B(.075,M(o.r||'#d99a5e'),...face(Math.max(-.98*HX*.92,Math.min(.98*HX*.92,x)),Math.max(-.7,y),-.0),head,1,1,.6)})});beak(o.b||'#ffb23e',.11,.13,.18,-.2);wear(()=>{for(const [y,n] of[[.78,3],[.62,4],[.46,3]])for(let i=0;i<n;i++)dot('b',(i-(n-1)/2)*.32,(y-.63)/.63*1.1,.07,o.r||'#d99a5e',1,.8,.05,.4)});for(const s of[-1,0,1])B(.13,fur,s*.13,-.02,-.12,tail,.7,.45,1.7).rotation.y=-s*.3},
  flamingo(o={}){const z=face(0,-.2)[2];taper([[0,-.16,z-.12],[0,-.14,z+.2],[0,-.27,z+.38],[0,-.46,z+.36]],u=>.17*(1-u*.62),o.b||'#fff0dc',head);taper([[0,-.24,z+.39],[0,-.36,z+.41],[0,-.5,z+.33]],u=>.112*Math.pow(1-u,.5)+.004,'#5a4640',head);top(()=>{for(let i=0;i<3;i++){const b=B(.12,M(o.c||'#ff8fa0'),(i-1)*.1,.92*HY+(i===1?.12:.04),-.06,head,.6,1.8,.6);b.rotation.z=-(i-1)*.5;b.rotation.x=-.4}});for(const [s,y] of[[-1,.05],[0,.14],[1,.05]])B(.17,M(s?fur:o.c||'#ff8fa0'),s*.14,y,-.16,tail,.8,.8,1.5).rotation.x=.5},
  parrot(o={}){both(s=>patch(s,.3,o.e||'#fff6e6',1.05,1.05,.03,-.02,-.07));beak(o.b||'#4a4038',.17,.15,.34,-.17,true);top(()=>{(o.c||['#ffd45e','#ff9f43','#ffd45e']).forEach((c,i)=>{const p=horn([[0,.7,.2-i*.22],[0,1.12-i*.04,.12-i*.3],[0,1.36-i*.1,-.12-i*.36]],.12,c,head)})});(o.t||['#3f9be0','#ffd45e','#3f9be0']).forEach((c,i)=>{const a=B(.14,M(c),(i-1)*.15,-.24,-.3-(i===1?.1:0),tail,.7,2.7,.4);a.rotation.x=.75;a.rotation.z=(i-1)*.25})},
  shark(o={}){const m=M(o.w||'#f7f3ea');B(.62,m,0,-.44,HZ-.52,head,1.3,.58,.95);const z=HZ+.02;B(.3,M('#b5565a'),0,-.44,z-.045,head,1.25,.42,.4);for(let i=0;i<6;i++){const p=cone(.05,.1,'#fffdf6',(i-2.5)*.115,-.35+Math.abs(i-2.5)*.008,z+.065-Math.abs(i-2.5)*.018,head,.2);p.rotation.x=PI;p.scale.z=.6}both(s=>{B(.03,dark,s*.08,-.14,face(0,-.14)[2],head,1,1,.5);for(let i=0;i<3;i++)line('h',[[s*(1.45+i*.14),.12],[s*(1.5+i*.14),-.3]],.026,o.g||'#5d86a3')});top(()=>{const f=cut([[-.36,0],[-.26,.42],[-.34,.74],[.1,.42],[.36,0]],.07,fur,head,false);f.rotation.y=PI/2;f.position.set(-.035,.72,.0)});taper([[0,.05,.15],[0,.05,-.22],[0,.12,-.46]],u=>.24-.16*u,fur,tail);for(const [s,k] of[[1,1],[-1,.7]]){const f=horn([[0,.08,-.4],[0,.12+s*.26*k,-.52],[0,.12+s*.52*k,-.78]],.15,fur,tail);f.scale.x=.5}},
  octopus(o={}){for(const [a,e,r] of[[.6,.85,.13],[-.4,1.0,.1],[-1.0,.5,.11],[1.25,.4,.09],[2.4,.6,.15],[-2.3,.7,.13],[PI,.2,.12],[1.9,.0,.1],[-1.8,.1,.12]])dot('h',a,e,r,o.s||'#ff8f86',1,1,-.015,.3);B(.09,M('#b5565a'),...face(0,-.36,.0),head,1,1.15,.5);const n=8;ringOf(n,(a,i)=>{const front=cos(a)>.2,sd=sin(a)<0?0:1,sx=sin(a),cz=cos(a),host=me;const p=[[sx*.36*bw,.42,cz*.34*bd],[sx*.62*bw,.16,cz*.58*bd],[sx*.92*bw,.1,cz*.86*bd],[sx*1.08*bw,.3,cz*1.0*bd]];taper(p,u=>.2*(1-u*.62),fur,host);B(.076,fur,...p[3],host);for(let j=0;j<3;j++){const u=.45+j*.22,c=new T.CatmullRomCurve3(p.map(q=>V(...q))).getPointAt(u);B(.055-j*.008,pale,c.x+sx*.06,c.y+.12-j*.02,c.z+cz*.06,host,1,.7,1)}},PI/8)},
  turtle(o={}){top(()=>{for(const [a,e,r] of[[0,1.1,.13],[1.4,.75,.11],[-1.4,.7,.12],[PI,.8,.13]])dot('h',a,e,r,o.s||'#6fbf6a',1,1,-.015,.3)});B(.17,fur,0,-.24,HZ-.03,head,1.4,.75,.9);both(s=>B(.025,dark,s*.06,-.19,HZ+.12,head));grin(.13,-.31,.1,.025);rear(()=>shell(o));cone(.11,.28,fur,0,-.1,-.06,tail).rotation.x=-1.9},
  crab(o={}){top(()=>both(s=>{tube([[s*.42,.66,.2],[s*.5,1.0,.26]],.07,fur,head);B(.17,shiny(o.bob||'#fff3df'),s*.5,1.08,.26,head);B(.09,dark,s*.5,1.09,.4,head,1,1.2,.5)}));grin(.2,-.24,.03,.03);both(s=>{for(let i=0;i<3;i++)taper([[s*.48*bw,.42-i*.05,-.02-i*.16],[s*(.98-i*.05)*bw,.5-i*.04,.02-i*.24],[s*(1.16-i*.05)*bw,.08,.06-i*.28]],u=>.1*(1-u*.8),fur,me);for(const [a,e] of[[s*1.2,.55],[s*1.7,.3],[s*2.3,.6]])dot('h',a,e,.09,o.s||'#ffb08a',1,1,-.01,.35)});for(let i=0;i<5;i++)B(.1,fur,(i-2)*.3,-.02-Math.abs(i-2)*.05,-.02,tail,1,.8,.8)},
  whale(o={}){const m=M(o.w||'#f3f7f2');B(.7,m,0,-.5,HZ-.64,head,1.32,.58,1);for(let i=0;i<5;i++){const x=(i-2)*.2;line('h',[[(i-2)*.24,-.5],[(i-2)*.26,-1.05]],.022,o.l||'#9fc6d4',.9)}grin(.2,-.36,.15,.028,dark,.5);top(()=>{if(o.noSpout)return;const w=glass('#a9e4fa',.8);tube([[0,.8,0],[0,1.1,0]],.06,w,head);both(s=>{tube([[0,1.08,0],[s*.16,1.26,0],[s*.34,1.14,0]],.055,w,head);B(.09,w,s*.36,1.06,0,head,1,1.3,1)});B(.1,w,0,1.2,0,head)});taper([[0,.05,.15],[0,.0,-.25],[0,.12,-.52]],u=>.26-.17*u,fur,tail);both(s=>{const f=B(.26,fur,s*.24,.2,-.62,tail,1.25,.28,.8);f.rotation.set(-.3,s*.5,s*.25)})},
  puffer(o={}){const sp=o.sp||'#ffe9a8';for(let r=0;r<5;r++){const e=[1.25,.82,.38,-.08,-.5][r],n=[4,8,10,9,8][r];ringOf(n,(a,i)=>{const q=a>PI?2*PI-a:a;if(q<(e>.3?.0:1.15)||big&&e>.6)return;out('h',a,e,-.03,g=>cone(.075,.24,sp,0,0,0,g,.2))},r*.35)}wear(()=>{for(const e of[.3,-.2])ringOf(9,a=>{const q=a>PI?2*PI-a:a;if(q<.8)return;out('b',a,e,-.03,g=>cone(.06,.18,sp,0,0,0,g,.2))},e)});add(new T.TorusGeometry(.085,.045,seg(10),seg(24)),M('#ff9f94'),...face(0,-.28,.03),head);for(const [a,e,r] of[[2.2,.6,.2],[-2.3,.5,.22],[PI,.1,.2],[0,.9,.14]])dot('h',a,e,r,o.s||'#e9a63f',1.2,.8,-.04,.3);both(s=>{const f=B(.24,M(o.f||'#ffb84d'),s*(HX+.12),-.1,-.1,head,.85,.75,.22);f.rotation.set(0,s*.5,s*.3);for(const y of[-.09,.06])B(.05,M(o.f||'#ffb84d'),s*(HX+.32),-.08+y,-.2,head,1.4,.8,.5)});both(s=>B(.18,M(o.f||'#ffb84d'),0,s*.12+.04,-.26,tail,.3,.85,1.25).rotation.x=-s*.6)},
  croc(o={}){const z=HZ-.1;B(.4,fur,0,-.33,z+.18,head,1.05,.45,1.25);B(.38,pale,0,-.44,z+.13,head,1.1,.42,1.2);both(s=>{B(.1,fur,s*.15,-.18,z+.55,head);B(.032,dark,s*.15,-.13,z+.63,head);for(let i=0;i<4;i++){const p=cone(.045,.11,'#fffdf6',s*(.3+[.04,.08,.07,.01][i]),-.38,z+.6-i*.16,head,.2);p.rotation.x=PI}B(.17,fur,s*.42,.24,HZ-.28,head,1.2,.7,1)});spikes([['h',1.45],['h',1.0],['h',.55],['h',.1],['b',.55],['b',.1],['b',-.35]],o.sp||'#5fae5a',.14,.24);thickTail(fur,.26,1.1);for(let i=0;i<3;i++){const p=cone(.09,.17,o.sp||'#5fae5a',[.03,.1,.2][i],[.09,-.02,-.08][i],[-.3,-.52,-.72][i],tail);p.rotation.x=-.35;p.scale.x=.5}},
  chameleon(o={}){top(()=>{const f=cut([[-.5,0],[-.62,.3],[-.38,.62],[.05,.42],[.48,0]],.1,o.c||'#6fcf9a',head);f.rotation.y=PI/2;f.position.set(-.05,.55,-.1)});both(s=>{const p=face(s*.43,-.08,-.04),q=add(new T.TorusGeometry(.225,.075,seg(12),seg(28)),M(o.e||'#ffd98a'),...p,head);q.rotation.y=s*.42});grin(.24,-.26,.03,.028);both(s=>{B(.024,dark,...face(s*.07,-.16,.01),head);for(const e of[.3,-.05,-.4])line('b',[[s*2.7,e],[s*1.1,e+.08]],.055,o.st||'#ffe08a');for(const e of[.35,.02])line('h',[[s*2.5,e+.1],[s*1.35,e]],.06,o.st||'#ffe08a')});const p=[];for(let i=0;i<=16;i++){const u=i/16,a=-1.2+u*8.2,r=.42*(1-u*.78);p.push([.42+cos(a)*r*.9-.12,.34+sin(a)*r,-.34])}taper([[0,0,.1],[.05,-.1,-.2],...p],u=>.14*(1-u*.6),fur,tail,48)},
  bee(o={}){const d=o.d||'#6b4a34';if(!o.noAnt)top(()=>both(s=>{tube([[s*.2,.76,.2],[s*.3,1.08,.26],[s*.46,1.18,.34]],.035,d,head);B(.09,M(d),s*.47,1.19,.35,head)}));for(const [y,r] of[[.36,.0],[.62,0]]){const k=Math.sqrt(1-((y-.63)/.63)**2);const t=add(new T.TorusGeometry(.6*k,.085,seg(12),seg(40)),M(d),0,y*bh,0,me);t.rotation.x=PI/2;t.scale.set(bw,.92*bd,.9)}nose('#e0a24a',-.2,.0,.045);grin(.12,-.26,.02);wings(o.wing||((g,s)=>{const m=glass('#d6f2fb',.75);B(.4,m,s*.44,.34,0,g,1,.72,.16).rotation.z=s*.55;B(.27,m,s*.38,-.02,-.02,g,1,.72,.16).rotation.z=-s*.2}));cone(.1,.3,d,0,.02,-.06,tail).rotation.x=-PI/2},
  snail(o={}){top(()=>both(s=>{tube([[s*.26,.74,.2],[s*.34,1.1,.26]],.065,fur,head);B(.13,fur,s*.35,1.18,.27,head);B(.05,dark,s*.35,1.2,.385,head,1,1,.5)}));grin(.15,-.24,.025);B(.62,M(o.foot||'#ffd9a8'),0,.12,.06,me,1.12*bw,.24,1.25);for(let i=0;i<7;i++)B(.12,M(o.foot||'#ffd9a8'),(i-3)*.2,.1,.72-Math.abs(i-3)**2*.045,me,1,.75,.9);cone(.24,.6,o.foot||'#ffd9a8',0,.1,-.5,me,.3).rotation.x=-PI/2-.1;rear(()=>swirl(o))},
  hedgehog(o={}){const c=o.c||'#9a6a48';B(1,M(o.cap||'#a8764f'),0,.05,-.1,head,HX*.985,HY*.985,HZ*.985);if(!big)for(let r=0;r<7;r++){const e=[1.45,1.12,.8,.5,.18,-.14,-.45][r],n=[4,9,14,17,18,17,13][r];ringOf(n,(a,i)=>{const q=a>PI?2*PI-a:a;if(q<(e>1.2?.3:e>.7?.62:e>.4?1:1.3))return;out('h',a,e,-.07,g=>cone(.13,.36,i%2?c:o.c2||'#b98560',0,0,0,g,.12))},r*.4)}else for(let r=0;r<3;r++)ringOf(12,(a,i)=>{const q=a>PI?2*PI-a:a;if(q<1.4)return;out('h',a,.2-r*.32,-.07,g=>cone(.13,.36,i%2?c:'#b98560',0,0,0,g,.12))},r*.4);wear(()=>rear(()=>{for(const e of[.45,.1,-.28])ringOf(12,(a,i)=>{const q=a>PI?2*PI-a:a;if(q<1.35)return;out('b',a,e,-.05,g=>cone(.1,.27,i%2?c:o.c2||'#b98560',0,0,0,g,.12))},e*3)}));if(!big)both(s=>{const g=X.ear(s,.7,.42,.32,.5);B(.17,fur,0,.04,0,g,1,1,.6);B(.1,pink,0,.05,.08,g,1,1,.5)});cone(.2,.34,fur,0,-.24,HZ-.1,head,.35).rotation.x=PI/2;B(.085,dark,0,-.225,HZ+.24,head);grin(.09,-.38,.05,.023);stub(.1,c)},
  squirrel(o={}){ears([.6,.56,0,.32],(g,s)=>{cone(.24,.46,fur,0,0,0,g,.25).scale.z=.6;cone(.14,.3,'#ffd9c4',0,.03,.09,g,.3).scale.z=.5;for(let i=0;i<3;i++)horn([[0,.36,0],[(i-1)*.05,.52,0],[(i-1)*.12,.66-Math.abs(i-1)*.06,0]],.05,o.t||'#a85a30',g)});both(s=>B(.26,pale,s*.3,-.36,HZ-.2,head,1,.85,.8));nose(o.n||'#7a4030',-.2,.03,.065);mouth(-.29,.09,.9);buck(.045,-.4);rear(()=>{taper([[0,-.02,.12],[0,-.06,-.4],[0,.5,-.68],[0,1.15,-.58],[0,1.5,-.88],[0,1.28,-1.12]],u=>.36*(.35+.9*sin(PI*Math.min(1,u*.8+.12))),fur,tail,40);B(.2,M(o.t||'#a85a30'),0,1.28,-1.12,tail);taper([[0,.1,-.76],[0,.6,-.92],[0,1.05,-.84]],u=>.2*sin(PI*(.1+u*.8)),o.t2||'#ffd0a0',tail)})},
  beaver(o={}){ears([.74,.5,-.02,.45],roundEar(.19,fur,'#d9a07a'));both(s=>B(.27,pale,s*.2,-.33,HZ-.16,head,1,.85,.8));nose(dark,-.17,.13,.1);B(.07,M('#fffaf0'),-.05,-.5,HZ+.03,head,.8,1.6,.5);B(.07,M('#fffaf0'),.05,-.5,HZ+.03,head,.8,1.6,.5);mouth(-.33,.2,.8);const t=G(0,-.06,-.18,tail);t.rotation.x=-1.15;const m=M(o.t||'#7a5240');B(.36,m,0,.4,0,t,.85,1.35,.2);const l=M(o.l||'#9c7058');for(let i=0;i<4;i++)both(s=>{const b=B(.3,l,0,.16+i*.17,.0,t,1-Math.abs(i-1.5)*.13,.05,.26);b.rotation.z=s*.6})},
  deer(o={}){const w=o.w||'#fff3df';ears([.86,.3,-.02,1.05],sideEar(.2,fur,'#ffd0c0',1.8));if(!o.noHorn)top(()=>both(s=>{const m=o.h||'#b98560';tube([[s*.3,.72,0],[s*.46,1.05,-.02],[s*.42,1.42,.02]],.06,m,head);tube([[s*.42,.98,0],[s*.66,1.16,.06]],.05,m,head);tube([[s*.46,1.18,0],[s*.28,1.36,.06]],.045,m,head)}));both(s=>dot('h',s*.18,.62,.055,w,1,1,-.005,.4));for(const [a,e] of[[0,.95],[.75,.95],[-.8,.95],[2.2,.7],[-2.2,.7],[PI,.6],[2.6,.25],[-2.6,.25]])dot('h',a,e,.075,w,1,1,-.01,.4);for(const [a,e] of[[1.5,.3],[1.9,.0],[-1.5,.3],[-1.9,0],[2.5,.3],[-2.5,.3],[PI,.05],[2.3,-.3],[-2.3,-.3]])dot('b',a,e,.07,w,1,1,-.01,.4);snout(.27,w,-.31,1.05,.78,.85);nose(o.n||dark,-.2,.17,.09);mouth(-.33,.15);B(.16,fur,0,.03,-.05,tail,.9,1.2,.8);B(.13,M(w),0,.02,-.13,tail,.8,1.3,.7)},
  zebra(o={}){const st=o.st||'#5b5560';ears([.56,.6,0,.25],(g,s)=>{B(.17,fur,0,.2,0,g,.95,1.8,.55);B(.1,M('#ffc4b8'),0,.2,.07,g,.95,1.7,.4);B(.08,M(st),0,.46,0,g,1,1,.6)});if(!o.noMane)top(()=>{for(let i=0;i<8;i++){const e=.95+i*.27,a=e>PI/2;const p=at('h',a?PI:0,a?PI-e:e,.02).p;const b=B(.17,M(i%2?'#fff3df':st),p.x,p.y,p.z,head,.6,1.05,.85)}});snout(.33,o.mz||st,-.35,1.1,.72,.8,-.14);both(s=>B(.035,M('#2e2a30'),s*.12,-.28,HZ+.09,head));grin(.1,-.44,.13,.022,M('#2e2a30'));both(s=>{for(const e of[.52,.25,-.02])line('h',[[s*2.6,e+.06],[s*1.15,e]],.055,st);line('h',[[s*.5,1.1],[s*.26,.55]],.05,st);for(const e of[.42,.08,-.28])line('b',[[s*2.9,e],[s*.98,e+.05]],.055,st)});longTail(fur,.05,null,st)},
  hippo(o={}){ears([.6,.66,0,.35],roundEar(.17,fur,o.i||'#ffb9b0'));B(.52,fur,0,-.44,HZ-.13,head,1.3,.6,.82);both(s=>{B(.13,fur,s*.24,-.2,HZ+.14,head,1.1,.8,1);B(.05,dark,s*.25,-.17,HZ+.26,head,1,.8,.5);B(.07,M('#fffaf0'),s*.24,-.62,HZ+.17,head,.9,1.2,.7)});grin(.27,-.42,.37,.026,dark,.75);tube([[0,0,0],[.03,-.02,-.14]],.05,fur,tail);B(.075,M(o.t||'#7f8fa0'),.04,-.03,-.19,tail)},
  sloth(o={}){const f=o.f||'#ffe9c8',d=o.d||'#8a6248';B(.66,M(f),0,-.12,HZ-.6,head,1.25,.95,1);both(s=>{const q=patch(s,.21,d,1.6,.72,.1,-.01,-.05);q.rotation.z=-s*.32});B(.13,M('#7a5240'),0,-.2,face(0,-.2)[2]+.08,head,1.15,.8,.7);grin(.2,-.24,.085,.026);top(()=>{for(let i=0;i<7;i++){const x=(i-3)*.2;const b=B(.15,fur,x,.72-Math.abs(x)*.28,.42-Math.abs(x)*.12,head,.85,1.7,.7);b.rotation.set(-.6,0,-x*.9)}});both(s=>{for(let i=0;i<3;i++)B(.15,fur,s*(HX-.04),.1-i*.26,-.08,head,.6,1.35,.9).rotation.z=s*.25});stub(.11,fur)},
  otter(o={}){const f=o.f||'#ffe6c4';ears([.84,.42,-.02,.8],roundEar(.16,fur,'#e0a884'));B(.6,M(f),0,-.38,HZ-.46,head,1.3,.72,.95);both(s=>B(.21,M(f),s*.15,-.31,HZ-.06,head,1,.8,.75));nose(dark,-.17,.13,.095,1.3,.8);mouth(-.32,.2,.95);both(s=>[[-.24,.15],[-.34,-.05]].forEach(([y,r])=>{const w=B(.17,M('#8a6248'),s*.52,y,HZ-.02,head,1,.06,.06);w.rotation.set(0,-s*.5,s*r)}));if(!o.noShell)wear(()=>{const g=G(0,.62*bh,.62*bd,me);g.rotation.x=.15;const m=M('#ffb9a0');for(let i=0;i<5;i++){const a=(i-2)*.42;B(.12,m,sin(a)*.13,.02+cos(a)*.1,.03,g,.6,1.5,.5).rotation.z=-a}B(.07,m,0,-.09,.03,g,1.3,.7,.7)});thickTail(fur,.2,1)},
  bat(o={}){const w=o.w||'#ffb9a8';ears([.62,.5,-.02,.42],(g,s)=>{cone(.4,.92,fur,0,0,0,g,.16).scale.z=.5;cone(.27,.66,w,0,.04,.11,g,.16).scale.z=.42});both(s=>B(.18,pale,s*.12,-.32,face(0,-.32)[2]-.04,head,1.1,.85,.6));B(.09,pink,0,-.2,face(0,-.2)[2]+.05,head,1.2,1,.8);both(s=>B(.022,dark,s*.035,-.19,face(0,-.2)[2]+.12,head));grin(.11,-.32,.08,.024);both(s=>{const f=cone(.035,.11,'#fffdf6',s*.09,-.38,face(0,-.38)[2]+.09,head,.2);f.rotation.x=PI});top(()=>tuft(fur));wings(batWing(o.m||'#ff9f86',o.b||fur,o.k||.95));stub(.09,fur)},
  wolf(o={}){const w=o.w||'#f7f1e4';ears([.56,.54,0,.26],catEar(.33,.72,fur,o.i||'#ffc9b8'));both(s=>{const g=G(s*.88*kx,-.26,.12,head);for(let i=0;i<3;i++){const p=cone(.24,.46,i<2?w:fur,0,0,-.05-i*.09,g,.12);p.rotation.z=-s*(1.35+i*.32)}patch(s,.11,w,1.5,.8,-.08,.3)});const z=HZ-.12;B(.3,M(w),0,-.3,z+.02,head,1.05,.78,1);nose(dark,-.2,.2,.095);mouth(-.33,.18);wear(()=>{for(let i=0;i<5;i++){const x=(i-2)*.13;horn([[x*.7,.98*bh,.46*bd],[x*1.1,.82*bh,.64*bd-Math.abs(x)*.12],[x*1.35,(.6+Math.abs(i-2)*.05)*bh,.66*bd-Math.abs(x)*.2]],.13,w,me)}});bigTail(.24,fur,null,w)},
  llama(o={}){const w=o.w||'#fff6e4',N=[0,1];ears([.42,.66,-.04,.14],(g,s)=>{const b=horn([[0,-.05,0],[s*.06,.34,0],[-s*.06,.66,0]],.15,fur,g);b.scale.z=.6;const c=horn([[0,.04,.07],[s*.05,.32,.07],[-s*.03,.54,.05]],.085,'#ffc9b8',g);c.scale.z=.7});if(!big)for(const [x,y,z,r] of[[0,.82,.3,.24],[-.24,.74,.3,.2],[.24,.74,.3,.2],[-.12,.7,.52,.19],[.12,.7,.52,.19],[0,.92,.02,.24]])B(r,M(w),x,y,z,head);snout(.33,o.mz||'#fff6e4',-.34,1,.74,.95,-.12);both(s=>line('h',[[s*.05,-.28],[s*.1,-.22]],.01,dark));B(.075,M('#8a6248'),0,-.23,HZ+.2,head,1.3,.7,.6);mouth(-.36,.24,.8);if(!o.noWool)wear(()=>{for(const e of[.5,.12,-.28])ringOf(12,a=>{const q=a>PI?2*PI-a:a;if(q<.85)return;const p=at('b',a,e,-.02).p;B(.16,M(w),p.x,p.y,p.z,me)},e*2)});B(.17,M(w),0,.06,-.08,tail,1,1.2,1)},
  rhino(o={}){const p=o.p||'#93a5b2';ears([.68,.58,-.05,.35],(g)=>{cone(.17,.36,fur,0,0,0,g,.35).scale.z=.6;cone(.1,.23,'#ffc4b8',0,.03,.07,g,.35).scale.z=.5});B(.42,fur,0,-.32,HZ-.14,head,1.12,.72,.95);const z=HZ+.14;if(!o.noHorn){horn([[0,-.2,z-.06],[0,.02,z+.2],[0,.34,z+.22]],.17,o.h||'#fff0d0',head);horn([[0,.14,HZ-.1],[0,.3,HZ+.06],[0,.46,HZ+.06]],.1,o.h||'#fff0d0',head)}both(s=>{B(.035,dark,s*.22,-.24,HZ+.18,head)});grin(.18,-.42,.2,.025);for(const [a,e,q] of[[1.5,.35,.3],[-1.5,.35,.3],[2,-.2,.27],[-2,-.2,.27],[PI,.3,.3]])dot('b',a,e,q,p,1,1.1,-.045,.3);for(const [a,e] of[[2.2,.45],[-2.2,.45],[PI,-.05]])dot('h',a,e,.36,p,1.1,1,-.075,.3);tube([[0,0,.05],[.04,-.1,-.14],[.03,-.24,-.18]],.035,fur,tail);B(.06,M(p),.03,-.28,-.18,tail,.9,1.3,.9)},
  mouse(o={}){ears([.74,.62,-.06,.45],(g)=>{B(.42,o.em?M(o.em):fur,0,.16,0,g,1,1,.3);B(.31,M(o.i||'#ffb9b0'),0,.16,.07,g,1,1,.24)});cone(.24,.38,fur,0,-.27,HZ-.14,head,.35).rotation.x=PI/2;B(.075,pink,0,-.255,HZ+.23,head);buck(.04,-.47);grin(.08,-.38,.06,.022);both(s=>[[-.24,.12],[-.34,-.06]].forEach(([y,r])=>{const w=B(.16,dark,s*.42,y,HZ+.02,head,1,.055,.055);w.rotation.set(0,-s*.5,s*r)}));if(!o.noTail)longTail(pink,.05)},
  peacock(o={}){const cs=o.cs||['#5fc48a','#2fa9b8','#ffd45e','#3a6fc4'];beak('#ffc06a',.1,.09,.2,-.2);both(s=>{patch(s,.12,'#fff6e6',1.8,.5,.02,.24,-.03);patch(s,.12,'#fff6e6',1.8,.5,.02,-.24,-.03)});top(()=>{for(let i=0;i<5;i++){const a=(i-2)*.24;tube([[sin(a)*.1,.8,0],[sin(a)*.62,1.24-Math.abs(a)*.12,-.02]],.018,cs[1],head);B(.075,M(cs[i%2?2:0]),sin(a)*.66,1.3-Math.abs(a)*.12,-.02,head)}});rear(()=>{const F=G(0,.8,-.5*bd,me);F.rotation.x=-.16;for(let r=0;r<2;r++){const n=r?9:8;for(let i=0;i<n;i++){const a=(i-(n-1)/2)*(r?.31:.33),R=r?1.98:1.4,x=sin(a)*R,y=cos(a)*R,g=G(x,y,r?-.1:0,F);g.rotation.z=-a;B(r?.27:.24,M(cs[0]),0,0,0,g,.82,1.35,.16);B(r?.17:.15,M(cs[1]),0,.06,0,g,.85,1.1,.34);B(r?.11:.1,M(cs[2]),0,.07,0,g,.85,1,.68);B(.06,M(cs[3]),0,.075,0,g,.9,1,1.45);if(r)tube([[0,-.3,0],[0,-1.4,.08]],.03,cs[0],g)}}const q=B(.6,M(cs[0]),0,.4,.04,F,1.1,1,.16)})},
  trex(o={}){const z=HZ-.12;B(.46,fur,0,-.31,z+.08,head,1.02,.52,1);B(.4,o.j?M(o.j):pale,0,-.52,z+.02,head,1.02,.42,1);for(let i=0;i<7;i++){const a=(i-3)*.33,p=cone(.055,.13,'#fffdf6',sin(a)*.4,-.4,z+.1+cos(a)*.36,head,.2);p.rotation.x=PI}both(s=>{B(.035,dark,s*.13,-.17,z+.49,head);const b=B(.17,fur,s*.45,.22,HZ-.2,head,1.25,.55,.9);b.rotation.z=s*.12});spikes([['h',1.5],['h',1.05],['h',.6],['h',.15],['b',.5],['b',.05]],o.sp||'#ffa53d',.17,.3);both(s=>{for(const e of[.35,.0,-.35])line('b',[[s*2.8,e],[s*1.5,e]],.055,o.st||o.sp||'#ffa53d')});thickTail(fur,.3,1.15)},
  trike(o={}){const f=o.f||'#ffb87a',F=G(0,.12,-.28,head);F.rotation.x=-.18;const FC=M(f);if(!o.petals){B(1.28,FC,0,.1,0,F,1,.92,.12);B(1.08,M(o.f2||'#ffd9a8'),0,.1,.09,F,1,.9,.1);ringOf(13,(a,i)=>{const y=cos(a)*1.17+.1;if(y<-.55)return;const p=cone(.13,.26,'#fff3df',sin(a)*1.26,y,0,F,.25);p.rotation.z=-a;p.scale.z=.6},0)}top(()=>both(s=>horn([[s*.4,.58,.42],[s*.52,.86,.66],[s*.46,1.14,.92]],.13,o.h||'#fff3df',head)));B(.36,fur,0,-.28,HZ-.08,head,1.1,.75,.85);horn([[0,-.14,HZ+.12],[0,.0,HZ+.28],[0,.2,HZ+.3]],.09,o.h||'#fff3df',head);const b=cone(.17,.26,'#ffd98a',0,-.32,HZ+.14,head,.35);b.rotation.x=PI/2+.5;both(s=>B(.028,dark,s*.13,-.18,HZ+.19,head));grin(.15,-.46,.17,.023);thickTail(fur,.24,.95)},
  stego(o={}){const pl=o.pl||['#ffb155','#ff8f7a'];B(.3,fur,0,-.3,HZ-.08,head,1.15,.72,.85);both(s=>B(.026,dark,s*.08,-.22,HZ+.16,head));grin(.14,-.36,.15,.025);const plate=(w,e,k,i,d)=>out(w,PI+d,e,-.06,g=>{if(o.ice){const c=add(new T.ConeGeometry(.2*k,.62*k,5),M(pl[i%2],{roughness:.12,emissive:Pals.col('#7fd8f0'),emissiveIntensity:.18}),0,.26*k,0,g);c.scale.x=.55;const q=add(new T.ConeGeometry(.1*k,.34*k,5),M('#eaffff'),0,.14*k,.17*k,g);q.rotation.x=.3}else{const p=cut([[0,-.12],[.24,.06],[.16,.34],[0,.52],[-.16,.34],[-.24,.06]].map(q=>[q[0]*k*1.1,q[1]*k*1.1]),.06,pl[i%2],g);p.rotation.y=PI/2;p.position.x=-.03}});if(!big)[[1.45,.9],[1.0,1.15],[.52,1.15],[.05,1]].forEach(([e,k],i)=>plate('h',e,k,i,i%2?.13:-.13));rear(()=>[[.45,.95],[.0,.85]].forEach(([e,k],i)=>plate('b',e,k,i,i%2?.16:-.16)));thickTail(fur,.24,1.05);both(s=>{for(const z of[-.6,-.82])horn([[.13+(z<-.7?.14:0),-.2,z],[.13+s*.2+(z<-.7?.14:0),-.06,z-.06],[.13+s*.3+(z<-.7?.14:0),.1,z-.1]],.07,o.ice?'#dff8ff':'#fff3df',tail)});for(const [a,e,r] of[[1.6,.5,.11],[-1.7,.45,.12],[2,.05,.1],[-2,.1,.1]])dot('h',a,e,r,o.s||'#6fc9b0',1,1,-.01,.35)},
  unicorn(o={}){const mc=o.m||['#ffb1c0','#ffd98a','#a8e8d0','#a9dcfa'];ears([.62,.58,0,.32],(g,s)=>{cone(.2,.44,fur,0,0,0,g,.28).scale.z=.6;cone(.12,.3,'#ffc4c4',0,.03,.08,g,.3).scale.z=.5});top(()=>{const g=G(0,.66,.44,head);g.rotation.x=.42;const c=cone(.13,.72,shiny(o.h||'#ffcf5c'),0,0,0,g,.08);for(let i=0;i<5;i++){const t=add(new T.TorusGeometry(.128-i*.021,.02,seg(8),seg(22)),M('#fff0b8'),0,.08+i*.115,0,g);t.rotation.x=PI/2+.25}});snout(.3,o.mz||'#ffe3d6',-.34,1.05,.72,.8,-.13);both(s=>B(.028,M('#d98a80'),s*.1,-.27,HZ+.1,head));mouth(-.38,.13,.85);const hair=big?[]:[[.12,.84,.4,.2],[-.14,.86,.32,.21],[-.36,.72,.36,.17]];hair.forEach(([x,y,z,r],i)=>B(r,M(mc[i%4]),x,y,z,head,1,1.1,1));for(let i=0;i<7;i++){const e=1.45-i*.36,p=at('h',PI-.0,e,.03).p;if(big&&i<2)continue;B(.24,M(mc[(i+1)%4]),p.x+(i%2?.12:-.12),p.y,p.z,head,1.1,1,.9)}for(let i=0;i<4;i++)taper([[0,0,.05],[(i-1.5)*.1,.16,-.22],[(i-1.5)*.24,-.02,-.42],[(i-1.5)*.3,-.34,-.4]],u=>.1*sin(PI*(.18+u*.8)),mc[i],tail)},
  butterfly(o={}){const w=o.w||['#4cc8dc','#ffd45e','#ff8f7a'],d=o.d||'#5a4a40';if(!o.noAnt)top(()=>both(s=>{tube([[s*.16,.78,.2],[s*.3,1.14,.24],[s*.52,1.3,.2],[s*.6,1.16,.2]],.032,d,head);B(.075,M(w[2]),s*.6,1.13,.2,head)}));nose(pink,-.2,.0,.045);grin(.12,-.26,.02);wear(()=>{for(const y of[.3,.52]){const k=Math.sqrt(1-((y-.63)/.63)**2),t=add(new T.TorusGeometry(.61*k,.05,seg(10),seg(40)),M(o.r||w[1]),0,y*bh,0,me);t.rotation.x=PI/2;t.scale.set(bw,.92*bd,.9)}});wings(o.wing||((g,s)=>{B(.62,M(w[0]),s*.72,.52,0,g,.95,1,.1).rotation.z=s*-.3;B(.44,M(w[1]),s*.72,.54,0,g,.92,1,.2).rotation.z=s*-.3;B(.24,M(w[2]),s*.76,.6,0,g,1,1,.46);B(.42,M(w[0]),s*.55,-.24,-.01,g,1,1,.12);B(.27,M(w[2]),s*.57,-.26,-.01,g,1,1,.26);B(.13,M(w[1]),s*.59,-.27,-.01,g,1,1,.72);for(const [x,y] of[[1.14,.72],[1.02,.98],[1.2,.42]])B(.075,M('#fff6e0'),s*x,y,0,g,1,1,.8)}),.85,.18)},
  kangaroo(o={}){ears([.48,.66,-.04,.24],(g,s)=>{B(.21,fur,0,.34,0,g,.9,2.1,.6);B(.13,M('#ffc9b8'),0,.35,.08,g,.9,2.1,.45)});snout(.3,pale,-.32,1.0,.78,.95,-.13);nose(dark,-.2,.2,.09);mouth(-.34,.19);if(!o.noPouch)wear(()=>{const y=.42*bh,z=.5*bd;const p=B(.32,M('#e8b184'),0,y-.04,z-.04,me,1.1,.75,.55);const r=add(new T.TorusGeometry(.26,.05,seg(10),seg(30)),M('#ffe0bd'),0,y+.12,z+.02,me);r.rotation.x=PI/2;r.scale.set(1.12,.55,1);const g=G(0,y+.24,z+.06,me);B(.17,fur,0,0,0,g,1.05,.95,.95);both(s=>{B(.06,fur,s*.09,.2,-.02,g,.8,2,.6);B(.026,dark,s*.065,.01,.155,g,1,1.2,.5);B(.05,fur,s*.13,-.12,.08,g)});B(.055,pale,0,-.05,.14,g,1.2,.8,.7);B(.022,dark,0,-.03,.185,g)});thickTail(fur,.25,1.15)},
  jelly(o={}){const c=o.c||'#ffb9c8',m=M(c,{transparent:true,opacity:.62,roughness:.15}),m2=M(o.c2||'#ffdce2');if(!big){const g=G(0,.1,-.02,head);const d=add(new T.SphereGeometry(1.24,seg(40),seg(20),0,2*PI,0,PI*.5),new T.MeshStandardMaterial({color:Pals.col(c),transparent:true,opacity:.6,roughness:.15,side:T.DoubleSide}),0,.12,0,g);d.scale.set(1,.92,1);ringOf(16,(a,i)=>B(.15,i%2?m2:M(c),sin(a)*1.22,.12,cos(a)*1.22,g,1,.8,1));for(const [a,e,r] of[[.5,.8,.12],[-.7,.95,.1],[1.7,.7,.13],[-2,.8,.14],[PI,.6,.12],[2.6,1.1,.1]])B(r,m2,sin(a)*cos(e)*1.23,.12+sin(e)*1.13,cos(a)*cos(e)*1.23,g,1,1,1)}grin(.12,-.24,.025);ringOf(9,(a,i)=>{const x=sin(a),z=cos(a),L=i%2;taper([[x*.4*bw,.42,z*.38*bd],[x*.56*bw,.2,z*.52*bd],[x*.46*bw,.04,z*.44*bd],[x*.66*bw,-.06+.06*L,z*.62*bd]],u=>.13*(1-u*.6),L?m2:c,me);B(.05,L?m2:M(c),x*.66*bw,-.06+.06*L,z*.62*bd,me)});ringOf(12,a=>B(.14,m2,sin(a)*.52*bw,.42,cos(a)*.5*bd,me,1,.7,1))},
  dragon(o={}){const sp=o.sp||'#ffb155',h=o.h||'#fff0c8';if(!o.noHorn)top(()=>both(s=>horn([[s*.46,.62,-.02],[s*.62,.96,-.12],[s*.56,1.3,-.34]],.14,h,head)));ears([.94,.16,-.06,1.15],(g,s)=>{for(let i=0;i<3;i++){const p=cone(.13,.42-i*.06,i%2?fur:sp,0,0,-.02*i,g,.15);p.rotation.z=s*(i-1)*.45;p.scale.z=.4}});snout(.36,fur,-.28,1.15,.72,.85,-.1);both(s=>{B(.09,fur,s*.16,-.12,HZ+.13,head);B(.035,dark,s*.16,-.1,HZ+.21,head);const f=cone(.04,.11,'#fffdf6',s*.16,-.42,HZ+.13,head,.2);f.rotation.x=PI});grin(.2,-.32,.21,.026);spikes([['h',1.25],['h',.8],['h',.35],['b',.5],['b',.05]],sp,.14,.27);wear(()=>{for(let i=0;i<4;i++)B(.3,M(o.b||'#ffe6b0'),0,(.92-i*.18)*bh,(.38+[.05,.12,.15,.12][i])*bd,me,[.75,.95,1,.85][i],.34,.5)});wings(o.wing||batWing(o.w||'#ffcf8a',fur,1));thickTail(fur,.24,1.1);const t=cut([[0,.26],[.2,-.02],[.07,-.06],[-.07,-.06],[-.2,-.02]],.05,sp,tail);t.position.set(.34,-.17,-.92);t.rotation.set(-1.4,0,-.5)}};
 // shells
 function shell(o){const m=M(o.sh||'#c98f5a'),e=M(o.rim||'#ffe08a'),d=M(o.pl||'#e6b074'),c=[0,.7,-.32];B(1,m,...c,me,.76*bw,.76,.58);const t=add(new T.TorusGeometry(1,.1,seg(10),seg(44)),e,c[0],c[1],c[2]-.0,me);t.scale.set(.76*bw,.76,1);for(const [x,y] of[[0,0],[0,.58],[0,-.58],[-.54,.29],[.54,.29],[-.54,-.29],[.54,-.29]]){if(o.bareShell&&y>=0)continue;const z=Math.sqrt(1-x*x-y*y),n=V(x/.76,y/.76,-z/.58).normalize(),q=B(.22,d,x*.76*bw,c[1]+y*.76,c[2]-z*.58,me,.9,.9,.28);q.quaternion.setFromUnitVectors(FZ,n)}}
 function swirl(o){const g=G(0,.86,-.5*bd-.12,me);g.rotation.y=.0;const m=M(o.sh||'#ff9f86'),n=M(o.sw||'#ffd9a8');B(.66,m,0,0,0,g,.62,1,1);const p=[];for(let i=0;i<=40;i++){const u=i/40,a=u*4.4*PI,r=.68*(1-u*.93);p.push([0,sin(a)*r,cos(a)*r])}both(s=>{const pts=p.map(q=>{const r=Math.min(.999,Math.hypot(q[1],q[2])/.68);return[s*.41*Math.sqrt(1-r*r*.92)+s*.0,q[1],q[2]]});taper(pts,u=>(o.fat||.085)*(1-u*.35),n,g,64);B(.09,n,...pts[40],g)});return g}

 // ==== the 90 looks. Each: name, animal, rarity, [fur, scarf, tummy, body, head, arm size], recipe, then paws and extras ====
 const row=(id,name,animal,rar,k,f,o={})=>{if(!k[5])k[5]=1;def[id]={id,name,animal,rar,k,build:f,...o};(o.daily?daily:o.pass?extra:list).push(def[id]);Pals.KIN[id]=k},N=[1,1,1],HD=[1.04,.88,.93];
 const hoof={paw:'hoof',arm:'hoof'},bird={paw:'bird',arm:'wing'},claw={paw:'claw',arm:'claw'},fish={paw:'flip',arm:'flip'};
 // -- everyday looks --
 row('z01','Stripy','Tiger','c',['#ffab5a','#48b9a0','#fff3df',[1.05,1,1.02],[1.08,.87,.92]],()=>A.tiger(),{vox:['lion',1.5],long:1});
 row('z02','Maple','Red panda','c',['#e07a45','#4aa7e8','#7a4030',[.98,.98,.98],[1.1,.85,.92]],()=>A.redpanda(),{vox:['kitty',.85],limb:'#7a4030',long:1});
 row('z03','Bao','Panda','c',['#fff3e4','#5fc46a','#fffaf0',[1.18,1,1.12],[1.1,.92,.95],1.15],()=>A.panda(),{vox:['bear',1.3],limb:'#54505c'});
 row('z04','Rascal','Raccoon','c',['#a9b1b8','#ffa53d','#f4efe4',[1,.98,.98],[1.09,.85,.93]],()=>A.raccoon(),{vox:['puppy',1.2],limb:'#6d737c',long:1});
 row('z05','Peanut','Elephant','c',['#a8c0cc','#ff8f7a','#dfeaec',[1.2,1.02,1.16],[1.02,.92,.93],1.15],()=>A.elephant(),{vox:['pig',.7],paw:'nail'});
 row('z06','Stretch','Giraffe','c',['#ffd889','#3fa9e8','#fff0c8',[.94,1.04,.94],[.92,.84,.9],.92],()=>A.giraffe(),{vox:['koala',1.2],...hoof,neck:.48,long:1});
 row('z07','Coco','Monkey','c',['#a86f48','#ffd45e','#ffdfb8',[.9,.98,.9],[1.05,.86,.92],1.05],()=>A.monkey(),{vox:['puppy',1.5],long:1});
 row('z08','Buttercup','Cow','c',['#fff3e0','#ff7f6e','#ffe3d3',[1.14,1,1.1],[1.02,.88,.93],1.08],()=>A.cow(),{vox:['bear',.9],...hoof,long:1});
 row('z09','Woolly','Sheep','c',['#e9c9a8','#4cc8dc','#f3dcc0',[1.08,.98,1.05],[.98,.86,.92]],()=>A.sheep(),{vox:['pig',1.4],paw:'hoof',bare:0});
 row('z10','Pip','Penguin','c',['#4f86ad','#ff8f7a','#fff8ea',[1.12,.98,1.08],[1.02,.92,.93],1.05],()=>A.penguin(),{vox:['chick',.75],paw:'web',arm:'flip'});
 row('z11','Hoot','Owl','c',['#b9794a','#4cc8dc','#ffeccb',[1.12,.98,1.05],[1.08,.92,.93],1.1],()=>A.owl(),{vox:['koala',1.6],...bird,wing2:['#d99a5e','#9c6238']});
 row('z12','Flo','Flamingo','c',['#ffa9b4','#4cc8dc','#ffd3d8',[.9,.92,.95],[.88,.82,.88],1.05],()=>A.flamingo(),{vox:['axo',1.2],...bird,tip:'#ff7f8e',neck:.34,wing2:['#ff8fa0','#ff7f8e']});
 row('z13','Papaya','Parrot','c',['#ff6f5e','#ffd45e','#ff9a80',[.96,.98,.96],[.98,.9,.9],1.1],()=>A.parrot(),{vox:['chick',.9],...bird,tip:'#8a8078',armC:'#ffd45e',wing2:['#3f9be0','#48c98f','#3f9be0']});
 row('z14','Chompy','Shark','c',['#7fb0cf','#ffa53d','#f7f3ea',[1.04,1,1.02],[1.1,.92,.95]],()=>A.shark(),{vox:['lion',1.2],...fish});
 row('z15','Inky','Octopus','c',['#ffa99c','#3fbf9b','#ffdcd2',[.92,.92,.92],[1.14,1.0,1.0]],()=>A.octopus(),{vox:['axo',.8],paw:'none'});
 row('z16','Shelly','Turtle','c',['#a5dc8a','#ff8f7a','#f3f2b4',[1.06,.94,1],[1,.88,.92],1.02],()=>A.turtle(),{vox:['frog',1.7]});
 row('z17','Pinch','Crab','c',['#ff7f66','#4cc8dc','#ffd0b8',[1.2,.86,1.02],[1.2,.76,.9]],()=>A.crab(),{vox:['frog',2.2],arm:'pinch',paw:'none'});
 row('z18','Bubbles','Whale','c',['#6fb6dc','#ffd45e','#f3f7f2',[1.2,.96,1.15],[1.18,.95,1.0],1.05],()=>A.whale(),{vox:['axo',.5],...fish});
 row('z19','Prickle','Puffer fish','c',['#ffd45e','#3fa9e8','#fff6d8',[1.05,.9,1.05],[1.12,1,1.02],.9],()=>A.puffer(),{vox:['frog',2.6],...fish});
 row('z20','Snap','Crocodile','c',['#86cc72','#ffa53d','#eef3b4',[1.05,.98,1],[1.02,.82,.92]],()=>A.croc(),{vox:['lion',.95],...claw});
 row('z21','Twist','Chameleon','c',['#8fdc8a','#ff8f7a','#e4f6b4',[.92,.96,.95],[1.06,.86,.92],.95],()=>A.chameleon(),{vox:['frog',1.4],long:1});
 row('z22','Buzzy','Bee','c',['#ffd45e','#4cc8dc','#fff0b8',[1.05,.94,1.05],[1.04,.9,.93],.9],()=>A.bee(),{vox:['chick',.65],pad:'#6b4a34'});
 row('z23','Slowpoke','Snail','c',['#ffe0b0','#48c9b0','#fff0d0',[.95,.95,.95],[1,.88,.92],.9],()=>A.snail(),{vox:['koala',.8],paw:'none'});
 row('z24','Thistle','Hedgehog','c',['#ffdcb4','#5fc4a0','#fff0d8',[1.08,.92,1.02],[1.0,.86,.9],.92],()=>A.hedgehog(),{vox:['axo',1.1]});
 row('z25','Nutkin','Squirrel','c',['#d98148','#48b9a0','#ffe3c0',[.92,.96,.92],[1.02,.87,.9],.92],()=>A.squirrel(),{vox:['chick',.8]});
 row('z26','Chip','Beaver','c',['#a8714c','#ffd45e','#e0b088',[1.12,.96,1.08],[1.05,.88,.92],1.02],()=>A.beaver(),{vox:['pig',1.2]});
 row('z27','Fern','Deer','c',['#d99a5e','#5fc46a','#fff3df',[.95,1.02,.95],[.96,.88,.92],.9],()=>A.deer(),{vox:['bunny',.8],...hoof});
 row('z28','Zigzag','Zebra','c',['#fff6e8','#ff8f7a','#fffaf0',[1,1.02,1],[.97,.88,.93]],()=>A.zebra(),{vox:['puppy',.8],...hoof,long:1});
 row('z29','Hugo','Hippo','c',['#a9bccb','#ff9fa8','#dfe6ea',[1.24,.98,1.18],[1.06,.84,.93],1.15],()=>A.hippo(),{vox:['bear',.75],paw:'nail'});
 row('z30','Snooze','Sloth','c',['#c39a72','#4cc8dc','#ecd2ac',[1.02,1,1],[1.08,.88,.92],1.05],()=>A.sloth(),{vox:['koala',.6],paw:'claw',arm:'claw'});
 row('z31','Ripple','Otter','c',['#a9744e','#ffa53d','#ffe6c4',[.95,1.02,.95],[1.08,.83,.92]],()=>A.otter(),{vox:['puppy',1.6]});
 row('z32','Flit','Bat','c',['#8a7a84','#ffd45e','#e8d6cc',[.94,.94,.94],[1.0,.87,.91],.88],()=>A.bat(),{vox:['chick',1.25]});
 row('z33','Howl','Wolf','c',['#a4b3c0','#ff7f6e','#f7f1e4',[1,1.03,1],[1.03,.85,.95]],()=>A.wolf(),{vox:['fox',.6],long:1});
 row('z34','Alma','Llama','c',['#f3d6ae','#ff7f6e','#fff0d8',[1.05,1.02,1.05],[.86,.84,.9]],()=>A.llama(),{vox:['pig',1.7],...hoof,neck:.42});
 row('z35','Rocky','Rhino','c',['#b3c2cc','#5fc46a','#dfe6e8',[1.2,1,1.15],[1.03,.86,.95],1.12],()=>A.rhino(),{vox:['lion',.85],paw:'nail'});
 row('z36','Squeak','Mouse','c',['#c4ccd2','#ff8f9c','#f4efe8',[.86,.94,.88],[1.0,.86,.92],.85],()=>A.mouse(),{vox:['chick',1.4],long:1});
 row('z37','Percy','Peacock','r',['#3f9bd0','#ffd45e','#6fc4e4',[.94,.98,.96],[.92,.88,.9]],()=>A.peacock(),{vox:['fox',1.4],...bird});
 row('z38','Rexy','T-rex','r',['#8fd07a','#ff8f7a','#f3f0b8',[1.12,1.02,1.12],[1.03,.85,.95],.72],()=>A.trex(),{vox:['lion',.8],...claw});
 row('z39','Trixie','Triceratops','r',['#7fc4cc','#ff8f7a','#dff0e4',[1.14,.98,1.1],[1,.86,.93],1],()=>A.trike(),{vox:['pig',.6],paw:'nail'});
 row('z40','Spike','Stegosaurus','r',['#7fd6bc','#4aa7e8','#f0f6cc',[1.14,.98,1.12],[1,.84,.92]],()=>A.stego(),{vox:['frog',1.1],paw:'nail'});
 row('z41','Twinkle','Unicorn','r',['#fff3e4','#ffb1c0','#fffaf0',[1,1.02,1],[.98,.88,.93]],()=>A.unicorn(),{vox:['bunny',1.1],...hoof,tip:'#ffcf5c'});
 row('z42','Flutter','Butterfly','r',['#ffd9a0','#ff8f7a','#fff0d0',[.86,.98,.88],[1,.88,.92],.85],()=>A.butterfly(),{vox:['axo',1.4]});
 row('z43','Joey','Kangaroo','r',['#d99a68','#4aa7e8','#ffe6c8',[1.04,1.04,1.04],[.94,.86,.92]],()=>A.kangaroo(),{vox:['puppy',.9],paw:'long'});
 row('z44','Wobble','Jellyfish','r',['#ffd3dc','#4cc8dc','#fff0f0',[.92,.9,.92],[.98,.86,.92],.85],()=>A.jelly(),{vox:['axo',1.7],paw:'none'});
 row('z45','Ember','Dragon','r',['#7fd6b0','#ff8f7a','#ffe6b0',[1.06,1,1.04],[1.02,.86,.93]],()=>A.dragon(),{vox:['fox',.7],...claw});

 // -- rare looks with a costume or a twist --
 const strapM=c=>{const t=add(new T.TorusGeometry(.6,.045,seg(10),seg(40)),M(c),0,.64*bh,0,me);t.rotation.set(PI/2,.62,0);t.scale.set(bw*1.04,bd*.98,1.6);return t};
 row('z46','Leaf Ninja','Red panda','r',['#f0a860','#3a9d78','#5a4a44',[.96,1,.96],[1.1,.85,.92]],()=>{A.redpanda({r:'#fff0d0',t:'#3a9d78',tt:'#3a9d78'});const g=M('#3a9d78');const t=add(new T.TorusGeometry(1,.1,seg(12),seg(50)),g,0,.33,0,head);t.rotation.x=PI/2;t.scale.set(HX*.955,HZ*.955,1.5);both(s=>{const r=horn([[s*.06,.2,-HZ+.02],[s*.34,.12,-HZ-.24],[s*.5,-.24,-HZ-.34]],.14,g,head);r.scale.z=1});B(.1,shiny('#ffd45e'),0,.34,HZ-.0,head,1.5,1,.5);leaf(head,0,.35,HZ+.05,.06,'#3a9d78');wear(()=>{strapM('#3a9d78')});rear(()=>both(s=>{const q=G(s*.12,.95*bh,-.62*bd,me);q.rotation.z=s*.7;tube([[0,-.5,0],[0,.55,0]],.045,'#7a5240',q);B(.09,M('#ffd45e'),0,.3,0,q,1.4,.4,1.4);for(const k of[-1,1])leaf(q,k*.06,.75,0,.17,'#5fc46a',-k*.35)}))},{vox:['kitty',.85],limb:'#5a4a44',long:1});
 row('z47','Sundae','Giraffe','r',['#fff0cf','#ff8f9c','#fff8e8',[.94,1.04,.94],[.92,.84,.9],.92],()=>{A.giraffe({sp:'#ffb1bd',h:'#eab06b',ht:'#ff9fb0',mz:'#ffd9c0'});top(()=>{const g=G(0,.76,-.02,head);B(.44,M('#a8704a'),0,.02,0,g,1.1,.5,1.05);ringOf(9,(a,i)=>B(.1,M('#a8704a'),sin(a)*.45,-.06-(i%3)*.06,cos(a)*.43,g,.8,1.5,.8));B(.32,M('#ffb9c6'),0,.3,0,g);B(.24,M('#bff0d8'),0,.62,0,g);B(.1,M('#ff5f55'),0,.88,0,g);tube([[0,.94,0],[.05,1.08,0]],.018,'#6fae5a',g);const w=tube([[.26,.3,-.1],[.42,.86,-.16]],.055,'#ffd98a',g);for(let i=0;i<8;i++)B(.03,M(['#4cc8dc','#ffd45e','#ff7f6e'][i%3]),sin(i*2.4)*.27,.38+(i%3)*.05,cos(i*2.4)*.25,g,1,1,2)});B(.11,M('#ffe3b3'),0,0,0,tail)},{vox:['koala',1.25],...hoof,tip:'#c98f5a',neck:.48,long:1});
 row('z48','Strawberry Moo','Cow','r',['#ffd0d3','#7fd07a','#fff0ea',[1.14,1,1.1],[1.02,.88,.93],1.08],()=>{A.cow({sp:'#ff8f94',mz:'#fff0dc',e:'#7fd07a',noHorn:1,tt:'#ff6f6a',noBell:1});top(()=>{const g=G(0,.62,0,head);ringOf(7,a=>{const l=leaf(g,sin(a)*.42,.17,cos(a)*.4,.27,'#6fc76a');l.rotation.set(PI/2-.35,0,0);l.rotation.order='YXZ';l.rotation.y=a});B(.22,M('#6fc76a'),0,.24,0,g,1.2,.6,1.2);tube([[0,.28,0],[.02,.46,0],[.12,.56,0]],.05,'#5aa85a',g);both(s=>flower(g,s*.42,.3,.28,.13,'#fff6e8'))});for(const [a,e] of[[1.2,.55],[-1.2,.5],[1.8,.2],[-1.9,.2],[2.6,.5],[-2.6,.45],[PI,.1]])dot('h',a,e,.04,'#ffe9a0',1,1.7,.0,.6);wear(()=>{for(const [a,e] of[[1.2,.3],[-1.2,.3],[1.5,-.15],[-1.5,-.15],[2.3,.1],[-2.3,.1],[PI,.35]])dot('b',a,e,.035,'#ffe9a0',1,1.7,0,.6);const f=flower(me,0,.84*bh,.64*bd,.14,'#fff6e8')})},{vox:['bear',1],...hoof,tip:'#ff7f7a',long:1});
 row('z49','Candy Ram','Sheep','r',['#ffe6cc','#ff8f9c','#fff0dc',[1.1,.98,1.06],[.98,.86,.92]],()=>{A.sheep({W:['#ffc4cf','#bfeaf6','#fff0c0']});both(s=>{const p=[];for(let i=0;i<=22;i++){const u=i/22,a=2.2-u*8.4,r=.42*(1-u*.72);p.push([s*(1.08+.3*u),.2+sin(a)*r,-.02+cos(a)*r])}taper(p,u=>.155*(1-u*.68),'#ff8f9c',head,48);for(const u of[.08,.2,.32,.44,.56,.68,.8]){const c=new T.CatmullRomCurve3(p.map(q=>V(...q))),q=c.getPointAt(u),t=add(new T.TorusGeometry(.152*(1-u*.68),.028,seg(8),seg(18)),M('#fff6ea'),q.x,q.y,q.z,head);t.quaternion.setFromUnitVectors(FZ,c.getTangentAt(u))}})},{vox:['pig',1.3],paw:'hoof',tip:'#ff8f9c'});
 row('z50','Captain Pip','Penguin','r',['#3f6f98','#ffd45e','#fff8ea',[1.12,.98,1.08],[1.02,.92,.93],1.05],()=>{A.penguin({crest:1});top(()=>{const g=G(0,.74,.02,head);const w=add(new T.CylinderGeometry(.5,.46,.2,seg(36)),M('#2f5f86'),0,.1,0,g);B(.62,M('#fff6e6'),0,.32,-.02,g,1,.4,1);const b=B(.38,M('#3d3230'),0,.03,.4,g,1.05,.14,.75);b.rotation.x=.25;tube([[-.12,.13,.5],[.12,.13,.5]],.02,'#ffd45e',g);tube([[0,.24,.49],[0,.04,.52]],.022,'#ffd45e',g);X.arc(.09,.02,shiny('#ffd45e'),0,.12,.52,g,true)});wear(()=>{both(s=>{for(let i=0;i<3;i++)B(.055,shiny('#ffd45e'),s*.17,(.82-i*.17)*bh,(.6+[.02,.04,.03][i])*bd,me,1,1,.6);B(.16,shiny('#ffd45e'),s*.47*bw,1.0*bh,.02,me,1.2,.45,1.1);for(let i=0;i<5;i++)B(.035,shiny('#ffd45e'),s*(.52+.04*Math.abs(i-2)*-.3)*bw+s*.12,.9*bh,.0+(i-2)*.075,me,1,1.6,1)})})},{vox:['chick',.7],paw:'web',arm:'flip'});
 row('z51','Tiki Flo','Flamingo','r',['#ff9a86','#7fd07a','#ffd9c4',[.9,.92,.95],[.88,.82,.88],1.05],()=>{A.flamingo({c:'#ffb84d',b:'#fff0d0'});top(()=>{ringOf(9,(a,i)=>{const p=at('h',a,.62,.05).p;const f=flower(head,p.x,p.y,p.z,.15,['#ffd45e','#fff0e0','#ff7f8e'][i%3],'#ff9f43');f.rotation.y=a});for(let i=0;i<3;i++)leaf(head,(i-1)*.2,1.0,-.1,.26,'#5fc46a',-(i-1)*.6)});wear(()=>{ringOf(22,(a,i)=>{const l=leaf(me,sin(a)*.62*bw,.3,cos(a)*.58*bd,.2,i%2?'#8fd884':'#5fc46a');l.rotation.set(0,a,0);l.rotateX(-.28)});const t=add(new T.TorusGeometry(.6,.06,seg(10),seg(40)),M('#c98f5a'),0,.5,0,me);t.rotation.x=PI/2;t.scale.set(bw,.93*bd,1)})},{vox:['axo',1.25],...bird,tip:'#ffa53d',neck:.34,wing2:['#ffb84d','#ff7f6e']});
 row('z52','Captain Squawk','Parrot','r',['#4cb88f','#ff7f6e','#9fe0b8',[.96,.98,.96],[.98,.9,.9],1.1],()=>{A.parrot({b:'#ffb23e',t:['#ff7f6e','#ffd45e','#ff7f6e'],c:[]});top(()=>{const g=G(0,.66,.0,head),h=M('#4a3a34');B(.6,h,0,.16,0,g,1,.72,.92);const b=cut([[-.98,.1],[-.55,.02],[0,.12],[.55,.02],[.98,.1],[.72,.5],[0,.78],[-.72,.5]],.1,h,g);b.position.set(0,-.06,.42);b.rotation.x=-.22;const e=cut([[-.98,.1],[-.72,.5],[0,.78],[.72,.5],[.98,.1],[.78,.62],[0,.92],[-.78,.62]],.12,'#ffd45e',g);e.position.set(0,-.08,.41);e.rotation.x=-.22;B(.13,M('#fff6e6'),0,.33,.5,g,1,.95,.5);both(s=>B(.035,dark,s*.045,.34,.565,g));B(.07,M('#fff6e6'),0,.23,.5,g,1,.8,.5);both(s=>tube([[s*-.19,.15,.51],[s*.19,.22,.5]],.022,'#fff6e6',g))});wear(()=>strapM('#7a5240'))},{vox:['chick',.8],...bird,tip:'#8a6a50',wing2:['#ff7f6e','#ffd45e','#3f9be0']});
 row('z53','Sandcastle','Crab','r',['#ffb08a','#4cc8dc','#fff0d0',[1.2,.86,1.02],[1.2,.76,.9]],()=>{A.crab({s:'#ffe0a8',bob:'#fff3df'});rear(()=>{const g=G(0,.62,-.62,me),s=M('#f3cf92'),s2=M('#ffe0ac');add(new T.CylinderGeometry(.62,.7,.6,seg(36)),s,0,0,0,g);add(new T.CylinderGeometry(.42,.46,.6,seg(30)),s2,0,.5,0,g);ringOf(8,a=>B(.1,s,sin(a)*.6,.34,cos(a)*.6,g,1,1,1));ringOf(6,a=>B(.085,s2,sin(a)*.38,.82,cos(a)*.38,g));both(q=>{add(new T.CylinderGeometry(.19,.22,1.1,seg(22)),s,q*.62,.18,-.02,g);cone(.25,.42,'#ff8f7a',q*.62,.76,-.02,g,.15)});cone(.34,.55,'#ff8f7a',0,.86,0,g,.12);tube([[0,1.35,0],[0,1.62,0]],.02,'#7a5240',g);const f=cone(.1,.26,'#4cc8dc',0,1.54,0,g,.15);f.rotation.z=-PI/2;f.scale.z=.3;B(.15,M('#9c6a40'),0,-.08,-.6,g,.9,1.3,.4);star(.12,'#ff9f86',.4,-.02,-.56,g).rotation.y=PI-.5});},{vox:['frog',2.1],arm:'pinch',paw:'none'});
 row('z54','Chef Snappy','Crocodile','r',['#9fd86a','#ff7f6e','#fbf3b0',[1.1,.98,1.05],[1.02,.82,.92]],()=>{A.croc({sp:'#ffb84d'});top(()=>{const g=G(0,.64,.06,head),w=M('#fff8ec');add(new T.CylinderGeometry(.46,.42,.42,seg(36)),w,0,.18,0,g);ringOf(7,a=>B(.26,w,sin(a)*.33,.52,cos(a)*.33,g));B(.32,w,0,.64,0,g)});wear(()=>{const w=M('#fff3e4');const q=B(.52,w,0,.56*bh,.25*bd,me,.95*bw,1,.78);both(s=>B(.05,M('#ff7f6e'),s*.12,.78*bh,.65*bd,me,1,1,.5));B(.17,M('#ffb98a'),0,.46*bh,.655*bd,me,1.3,.8,.35)});const g=G(.2,-.42,.12,X.o.arms[1]);g.rotation.set(.4,0,-.5);tube([[0,-.05,0],[0,.55,0]],.035,'#b5774a',g);B(.14,M('#d9e2e6'),0,.68,0,g,1,.35,1.25);both(s=>B(.09,fur,s*.17,-.46,HZ-.02,head,1,.01,1));horn([[0,-.16,HZ+.5],[.16,-.2,HZ+.56],[.36,-.06,HZ+.46]],.06,'#7a4a30',head);horn([[0,-.16,HZ+.5],[-.16,-.2,HZ+.56],[-.36,-.06,HZ+.46]],.06,'#7a4a30',head)},{vox:['lion',1.05],...claw});
 row('z55','Party Twist','Chameleon','r',['#ffc06a','#4cc8dc','#fff0c8',[.92,.96,.95],[1.06,.86,.92],.95],()=>{A.chameleon({c:'#ff8f7a',e:'#7fe0d0',st:'#ff8f9c'});for(const [a,e,c] of[[.5,.8,'#4cc8dc'],[-.6,.75,'#7fd07a'],[1.6,.55,'#ffe066'],[-1.7,.5,'#4cc8dc'],[2.5,.5,'#7fd07a'],[-2.5,.6,'#ffe066']])dot('h',a,e,.09,c,1,1,-.0,.4);B(.05,M('#ff6f7a'),0,-.32,face(0,-.32)[2]+.05,head,1.3,.7,.8);const p=[];for(let i=0;i<=18;i++){const u=i/18,a=PI+u*8,r=.17*(1-u*.8);p.push([.0+.44+cos(a)*r*1.0+.0,-.3+sin(a)*r+.02,HZ+.42])}taper([[0,-.32,HZ-.05],[.06,-.34,HZ+.24],...p],u=>.05,'#ff7f8e',head);top(()=>{const g=G(-.0,.86,.36,head);g.rotation.set(.25,0,-.12);const c=cone(.27,.66,'#4cc8dc',0,0,0,g,.1);for(const [y,a] of[[.12,0],[.22,1.6],[.3,3],[.16,-1.7],[.4,.4]])B(.045,M('#ffe066'),sin(a)*(.24-y*.32),y,cos(a)*(.24-y*.32),g);ringOf(7,(a,i)=>B(.07,M(i%2?'#ff8f7a':'#ffe066'),sin(a)*.05,.68+.02*(i%2),cos(a)*.05,g,.7,1.6,.7));})},{vox:['frog',1.6],long:1});
 row('z56','Cinnaroll','Snail','r',['#ffe9cc','#ff8f7a','#fff6e4',[.95,.95,.95],[1,.88,.92],.9],()=>{A.snail({sh:'#d9954e',sw:'#a8683c',foot:'#f0c896',fat:.1});rear(()=>{const g=G(0,.86,-.5*bd-.12,me),w=M('#fff6e8',{roughness:.3});B(.5,w,0,.42,0,g,.88,.42,1.02);ringOf(9,(a,i)=>B(.11,w,sin(a)*.4,.3-(i%3)*.09,cos(a)*.48,g,1,1.7,1));for(let i=0;i<8;i++)B(.03,M(['#ff8f7a','#4cc8dc','#ffd45e'][i%3]),sin(i*2.4)*.28,.62-.02*(i%2),cos(i*2.4)*.32,g,1.8,1,1);B(.11,M('#ff6f61'),0,.72,0,g)});top(()=>{B(.3,M('#fff6e8'),0,.84,.0,head,1.3,.42,1.1);for(const x of[-.26,0,.24])B(.1,M('#fff6e8'),x,.74,.32,head,.9,1.5,.7)})},{vox:['koala',.9],paw:'none'});
 row('z57','Cactus Jack','Hedgehog','r',['#a8dc8a','#ff9f43','#e4f4b8',[1.08,.94,1.02],[1.0,.9,.9],.92],()=>{A.hedgehog({c:'#fff3c8',c2:'#5fae6a',cap:'#8fcf7a'});for(let i=0;i<9;i++)line('h',[[1.3+i*.45,.95],[1.3+i*.45,-.35]],.035,'#6fbf6a',.4);top(()=>{flower(head,.34,.92,.3,.24,'#ff8fa0','#ffd45e',7).rotation.x=-.8;flower(head,-.3,.98,.14,.18,'#ffb84d','#fff0b8',6).rotation.x=-.9});wear(()=>{const p=M('#e08a5a');add(new T.CylinderGeometry(.68,.5,.42,seg(36)),p,0,.3,0,me).scale.set(bw,1,bd*.95);const r=add(new T.TorusGeometry(.68,.075,seg(12),seg(40)),M('#f0a070'),0,.52,0,me);r.rotation.x=PI/2;r.scale.set(bw,bd*.95,1)})},{vox:['axo',1],pad:'#6fbf6a'});
 row('z58','Lumber Chip','Beaver','r',['#c98a5a','#ffd45e','#f3cfa4',[1.12,.96,1.08],[1.05,.88,.92],1.02],()=>{A.beaver({t:'#9c6238',l:'#c08a5c'});top(()=>{const g=G(0,.7,.02,head),r=M('#e85d4a');B(.66,r,0,.04,0,g,1.03,.62,1.02);const t=add(new T.TorusGeometry(.62,.12,seg(12),seg(40)),M('#fff0dc'),0,.06,0,g);t.rotation.x=PI/2;for(const s of[-1,1]){B(.24,r,s*.82,-.14,.02,g,.5,1.25,1);B(.18,M('#fff0dc'),s*.8,-.36,.03,g,.5,.7,1.05)}});wear(()=>{const a=M('#e85d4a'),b=M('#4a3a38');for(const y of[.34,.54,.74]){const k=Math.sqrt(1-((y-.63)/.63)**2),t=add(new T.TorusGeometry(.6*k,.105,seg(12),seg(44)),y===.54?b:a,0,y*bh,0,me);t.rotation.x=PI/2;t.scale.set(bw,.93*bd,1)}both(s=>tube([[s*.2,.24,.56*bd],[s*.22,.6*bh,.66*bd],[s*.24,.98*bh,.42*bd]],.045,'#ffd45e',me))});rear(()=>{const g=G(.05,.8*bh,-.7*bd,me);g.rotation.z=.7;tube([[0,-.62,0],[0,.55,0]],.055,'#a8683c',g);const h=cut([[-.05,.15],[.34,.24],[.4,-.0],[.34,-.24],[-.05,-.15]],.09,shiny('#cdd9df'),g);h.position.set(0,.48,-.05);B(.1,M('#e85d4a'),-.02,.48,0,g,1.1,1.5,1)})},{vox:['pig',1.1]});
 row('z59','Prima Hugo','Hippo','r',['#bcd4dc','#ff9fb0','#f0f4f0',[1.24,.98,1.18],[1.06,.84,.93],1.15],()=>{A.hippo({i:'#ffc4cc',t:'#ff9fb0'});wear(()=>{const c=['#ffc4cf','#ffdbe0','#ffb1c0'];for(let r=0;r<3;r++)ringOf(16,(a,i)=>{const b=B(.2,M(c[r]),sin(a)*(.7+r*.09)*bw,.47-r*.07,cos(a)*(.66+r*.09)*bd,me,.75,.3,1.35);b.rotation.y=a},r*.2);B(.12,M('#ff8fa0'),0,.62*bh,.6*bd,me,1,1,.6);both(s=>B(.13,M('#ff8fa0'),s*.15,.64*bh,.58*bd,me,1.2,.8,.5).rotation.z=s*.4)});top(()=>{const g=G(0,.8,-.05,head);B(.3,M('#8a6a5a'),0,.12,0,g);const t=add(new T.TorusGeometry(.22,.07,seg(10),seg(28)),M('#ff8fa0'),0,.0,0,g);t.rotation.x=PI/2;flower(g,.3,.06,.3,.16,'#ffd9e0','#ffd45e').rotation.y=.5});X.o.legs.forEach(l=>{B(.25,M('#ff9fb0'),0,-.09,.09,l,1.03,.66,1.33);const t=add(new T.TorusGeometry(.2,.035,seg(8),seg(26)),M('#ffd9e0'),0,.07,.03,l);t.rotation.x=PI/2})},{vox:['bear',1]});
 row('z60','Pillow Snooze','Sloth','r',['#a9d0dc','#ffd45e','#e6f3ee',[1.05,1,1.02],[1.08,.88,.92],1.05],()=>{A.sloth({f:'#fff0d8',d:'#6f9fb0'});top(()=>{const g=G(0,.62,0,head),m=M('#4a9fc4');B(.68,m,0,.1,0,g,1.08,.72,1.02);taper([[0,.4,0],[.3,.86,-.05],[.78,.78,.02],[1.02,.32,.12]],u=>.34*(1-u*.78),m,g);B(.17,M('#fff0c8'),1.03,.22,.13,g);const t=add(new T.TorusGeometry(.7,.13,seg(12),seg(44)),M('#fff0c8'),0,.06,0,g);t.rotation.x=PI/2;for(const [a,e] of[[.6,.7],[-.5,.75],[1.6,.6],[-1.7,.6],[2.8,.7]]){const s1=star(.075,'#ffe066',sin(a)*cos(e)*.74,.1+sin(e)*.5,cos(a)*cos(e)*.72,g);s1.rotation.y=a}});rear(()=>{const g=G(0,.7*bh,-.68*bd,me);B(.55,M('#fff3dc'),0,0,0,g,1.15,.9,.45);both(s=>both(q=>B(.15,M('#fff3dc'),s*.52,q*.36,0,g)));for(let i=0;i<5;i++)star(.08,'#8fd0e4',(i-2)*.22,(i%2?.16:-.14),-.25,g).rotation.y=PI})},{vox:['koala',.55],paw:'claw',arm:'claw'});
 row('z61','Surf Ripple','Otter','r',['#d9a068','#4cc8dc','#fff0d0',[.95,1.02,.95],[1.08,.83,.92]],()=>{A.otter({noShell:1,f:'#fff3dc'});rear(()=>{const g=G(.12,.95*bh,-.66*bd,me);g.rotation.z=-.28;const p=[[0,1.35],[.32,.7],[.38,-.1],[.24,-.85],[0,-1.05],[-.24,-.85],[-.38,-.1],[-.32,.7]];cut(p,.08,'#ffd45e',g).position.z=-.04;cut(p.map(q=>[q[0]*.45,q[1]*.92]),.1,'#ff8f7a',g).position.z=-.05;cut(p.map(q=>[q[0]*.14,q[1]*.86]),.12,'#fff3dc',g).position.z=-.06;const f=cone(.13,.3,'#4cc8dc',0,-.7,-.08,g);f.rotation.x=-PI/2-.4;f.scale.x=.3});top(()=>{const g=G(0,.0,0,head);both(s=>{const p=face(s*.34,.5,.03),t=add(new T.TorusGeometry(.2,.055,seg(10),seg(28)),M('#ff8f7a'),...p,g);t.rotation.set(-.55,s*.3,0);const q=B(.18,glass('#8edcf2',.75),...p,g,1,1,.25);q.rotation.copy(t.rotation)});const t=add(new T.TorusGeometry(1,.05,seg(8),seg(44)),M('#4a4038'),0,.44,-.06,g);t.rotation.x=PI/2-.1;t.scale.set(HX*.87,HZ*.87,1.2)});wear(()=>{ringOf(13,(a,i)=>{if(cos(a)<-.3)return;const f=flower(me,sin(a)*.6*Math.sqrt(bw),(.93-.12*Math.max(0,cos(a)))*bh,cos(a)*.6*Math.sqrt(bd),.12,i%2?'#ff9fa8':'#fff0c8','#ffb84d');f.rotation.y=a})})},{vox:['puppy',1.5]});
 row('z62','Fiesta Alma','Llama','r',['#fff0d8','#ff8f43','#fff8ea',[1.05,1.02,1.05],[.86,.84,.9]],()=>{A.llama({w:'#ffe0b0',noWool:1});const C=['#ff7f6e','#ffd45e','#4cc8dc','#7fd07a','#ff9fb0'];wear(()=>{for(let r=0;r<4;r++){const y=.86-r*.15,k=Math.sqrt(1-((y-.63)/.63)**2),t=add(new T.TorusGeometry(.6*k+.02,.095,seg(12),seg(44)),M(C[r]),0,y*bh,-.02,me);t.rotation.x=PI/2;t.scale.set(bw*1.02,.95*bd,1)}ringOf(16,(a,i)=>B(.085,M(C[i%5]),sin(a)*.68*bw,.3,cos(a)*.64*bd,me))});both(s=>{for(let i=0;i<3;i++)B(.09,M(C[(i+(s>0?2:0))%5]),s*(HX+.03),-.08-i*.17,.06,head)});top(()=>{ringOf(9,(a,i)=>{if(cos(a)<-.95)return;const p=at('h',a,.55,.08).p;B(.11,M(C[i%5]),p.x,p.y,p.z,head)})});},{vox:['pig',1.8],...hoof,neck:.42});
 row('z63','Boxer Roo','Kangaroo','r',['#e8b27c','#ff7f6e','#fff0d8',[1.08,1.04,1.06],[.94,.86,.92],1.05],()=>{A.kangaroo({noPouch:1});X.o.arms.forEach(g=>{const s=g.s,r=shiny('#f0604e');B(.25,r,s*.18,-.44,.1,g,1,1.05,1.05);B(.11,r,s*-.02,-.4,.24,g,1,1.3,1);const t=add(new T.TorusGeometry(.17,.055,seg(10),seg(26)),M('#fff0dc'),s*.13,-.24,.07,g);t.rotation.set(PI/2,s*-.3,0)});top(()=>{const r=M('#4cc8dc');const t=add(new T.TorusGeometry(1,.09,seg(12),seg(46)),r,0,.4,-.02,head);t.rotation.x=PI/2-.12;t.scale.set(HX*.92,HZ*.93,1.4);star(.11,'#ffd45e',0,.44,HZ-.06,head)});wear(()=>{const t=M('#4cc8dc');B(.6,t,0,.34,0,me,1.06*bw,.52,1*bd);const b=add(new T.TorusGeometry(.6,.085,seg(12),seg(44)),shiny('#ffd45e'),0,.56*bh,0,me);b.rotation.x=PI/2;b.scale.set(bw,.94*bd,1);B(.17,shiny('#ffd45e'),0,.56*bh,.57*bd,me,1.3,1,.4);star(.1,'#ff7f6e',0,.56*bh,.62*bd,me)})},{vox:['puppy',.75],paw:'long'});

 // -- epic looks --
 row('z64','Blossom Bao','Panda','e',['#fff0e6','#7fd0a0','#fffaf0',[1.18,1,1.12],[1.1,.92,.95],1.15],()=>{A.panda({d:'#d9778a',i:'#ffc4cc'});top(()=>both(s=>{const b='#8a5f48';tube([[s*.36,.74,.05],[s*.62,1.1,.02],[s*.58,1.5,.06]],.06,b,head);tube([[s*.58,1.04,.02],[s*.92,1.22,.08]],.045,b,head);tube([[s*.61,1.24,.03],[s*.36,1.44,.1]],.04,b,head);for(const [x,y,z,r] of[[.58,1.56,.08,.15],[.96,1.26,.1,.14],[.33,1.5,.12,.13],[.66,1.2,.1,.1],[.42,.98,.12,.11],[.78,1.02,.1,.1]])flower(head,s*x,y,z,r,x>.6?'#ffb1c0':'#ffd3dc').rotation.y=s*.3}));ringOf(14,(a,i)=>{const f=flower(me,sin(a)*.6*Math.sqrt(bw),1.0*bh,cos(a)*.6*Math.sqrt(bd),.17,i%2?'#ffb1c0':'#ffd9e0');f.rotation.y=a});for(let i=0;i<5;i++)dot('b',1+i*.6,-.1+(i%2)*.4,.07,'#ffb1c0',1,1.4,.0,.35,i)},{vox:['bear',1.4],limb:'#d9778a',bare:1});
 row('z65','Royal Parade','Elephant','e',['#c4d8dc','#ffd45e','#f0f4ee',[1.2,1.02,1.16],[1.02,.92,.93],1.15],()=>{A.elephant({i:'#ffb9a0',tusk:'#ffcf5c'});const gd=shiny('#ffcf5c'),r=M('#ff7f6e'),t=M('#2fb0b8');top(()=>{const c=cut([[0,-.42],[.2,-.08],[.36,.3],[0,.46],[-.36,.3],[-.2,-.08]],.05,r,head);{const p=at('h',0,.52,-.03);c.position.copy(p.p);c.quaternion.setFromUnitVectors(FZ,p.n)}const g=G(0,.78,.1,head);B(.48,r,0,.0,0,g,1.1,.55,1);ringOf(11,a=>B(.075,gd,sin(a)*.53,-.02,cos(a)*.48,g));const q=G(0,.24,0,g);cone(.17,.36,gd,0,0,0,q,.2);B(.11,shiny('#4cc8dc'),0,.4,0,q);for(let i=0;i<3;i++)horn([[0,.36,-.02],[(i-1)*.18,.72,-.06],[(i-1)*.42,.86,-.12]],.09,['#ffd45e','#ff8f7a','#7fe0d0'][i],q)});B(.09,shiny('#4cc8dc'),0,.42,HZ-.09,head,1,1.2,.6);wear(()=>{const k=add(new T.TorusGeometry(.62,.15,seg(14),seg(44),PI*1.35),r,0,.62*bh,-.02,me);k.rotation.set(PI/2,0,-PI*1.175+PI/2+PI);k.scale.set(bw,.95*bd,2.1);for(const y of[.36,.88]){const e=add(new T.TorusGeometry(.63,.05,seg(10),seg(44),PI*1.35),gd,0,y*bh,-.02,me);e.rotation.copy(k.rotation);e.scale.set(bw*1.02,.98*bd,1)}});X.o.legs.forEach(l=>{const a=add(new T.TorusGeometry(.225,.045,seg(10),seg(28)),gd,0,.03,.06,l);a.rotation.x=PI/2;a.scale.y=1.15})},{vox:['pig',.65],paw:'nail'});
 row('z66','Astro Coco','Monkey','e',['#c98f62','#ff8f43','#ffe6c4',[.96,.98,.96],[1.05,.86,.92],1.1],()=>{A.monkey();const w=M('#f1ecdf'),or=M('#ff9f43');if(!big&&!ph)B(1.26,M('#c8f0fa',{transparent:true,opacity:.32,roughness:.05,depthWrite:false}),0,.0,0,head,1.02,.92,1);const n=add(new T.TorusGeometry(.62,.13,seg(14),seg(44)),w,0,1.02*bh,.02,me);n.rotation.x=PI/2;top(()=>{});wear(()=>{B(.655,w,0,.62*bh,0,me,bw,1.0*bh,.93*bd);both(s=>{B(.2,w,s*.46*bw,.9*bh,.03,me);tube([[s*.4*bw,.98*bh,.3*bd],[s*.3*bw,.62*bh,.56*bd],[s*.32*bw,.3,.5*bd]],.035,or,me)});const p=G(0,.66*bh,.6*bd,me);add(new T.BoxGeometry(.4,.26,.1),M('#8fb4c0'),0,0,0,p);['#ff7f6e','#ffd45e','#7fd07a'].forEach((c,i)=>B(.045,M(c),(i-1)*.12,.03,.06,p));B(.11,M('#4cc8dc'),0,-.07,.05,p,1.3,.35,.4);const t=add(new T.TorusGeometry(.6,.06,seg(10),seg(44)),or,0,.4,0,me);t.rotation.x=PI/2;t.scale.set(bw*1.04,.98*bd,1)});rear(()=>{both(s=>{B(.23,w,s*.25,.72*bh,-.7*bd,me,1,1.9,1);B(.14,M('#6b6258'),s*.25,.24,-.7*bd,me,1,.6,1);const f=cone(.12,.36,glow('#ffb52e'),s*.25,.18,-.7*bd,me,.12);f.rotation.x=PI;B(.16,or,s*.25,1.1*bh,-.7*bd,me,1,.7,1)});B(.2,M('#8fb4c0'),0,.7*bh,-.66*bd,me,1,1.2,.8)})},{vox:['puppy',1.4],limb:'#f1ecdf',pad:'#ff9f43',bare:1,long:1});
 row('z67','Robo Chomp','Shark','e',['#9fb6c2','#ff9f43','#e4ebec',[1.04,1,1.02],[1.1,.92,.95]],()=>{A.shark({w:'#dfe7e8',g:'#5f7884'});const s0=shiny('#c4d3d9'),o1=glow('#ffa53d',.4),dk=M('#5f7480');for(const [a,e] of[[1.2,.35],[-1.2,.35],[1.9,.35],[-1.9,.35],[2.6,.35],[-2.6,.35]])dot('h',a,e,.055,dk,1,1,.01,.6);const t=add(new T.TorusGeometry(1,.035,seg(8),seg(50)),dk,0,.28,0,head);t.rotation.x=PI/2;t.scale.set(HX*.955,HZ*.955,1.2);both(s=>{const g=G(s*(HX-.03),-.02,-.04,head);g.rotation.z=-s*PI/2;add(new T.CylinderGeometry(.22,.26,.16,seg(24)),s0,0,.02,0,g);add(new T.CylinderGeometry(.13,.13,.2,seg(20)),o1,0,.04,0,g)});top(()=>{both(s=>{tube([[s*.42,.72,.2],[s*.56,1.12,.2]],.025,dk,head);B(.08,glow('#ff7f6e'),s*.57,1.16,.2,head)})});wear(()=>{const p=G(0,.62*bh,.56*bd,me);add(new T.CylinderGeometry(.24,.27,.12,seg(28)),s0,0,0,0,p).rotation.x=PI/2;B(.17,glow('#5fe0f0',.6),0,0,.05,p,1,1,.45);ringOf(6,a=>B(.03,dk,sin(a)*.215,cos(a)*.215,.06,p));for(const y of[.3,.95]){const k=Math.sqrt(Math.max(.1,1-((y-.63)/.63)**2)),q=add(new T.TorusGeometry(.615*k,.045,seg(8),seg(44)),dk,0,y*bh,0,me);q.rotation.x=PI/2;q.scale.set(bw,.93*bd,1)}});rear(()=>both(s=>{const g=G(s*.28,.72*bh,-.62*bd,me);B(.2,s0,0,0,0,g,1,1.5,1);add(new T.CylinderGeometry(.13,.18,.16,seg(20)),dk,0,-.32,0,g);const f=cone(.12,.32,glow('#5fe0f0',.6),0,-.38,0,g,.1);f.rotation.x=PI}))},{vox:['frog',.8],...fish});
 row('z68','Paradise Shelly','Turtle','e',['#7fd0c0','#ff9f6e','#f6f3c0',[1.1,.94,1.02],[1,.88,.92],1.02],()=>{A.turtle({s:'#4cb0a8',sh:'#f0cf92',rim:'#7fe0e0',bareShell:1,pl:'#7fe0e0'});rear(()=>{const g=G(0,1.02,-.62,me);g.rotation.x=-.28;B(.62,M('#ffe3ae'),0,-.02,0,g,1.1,.42,.85);B(.42,M('#8fd884'),-.06,.12,-.04,g,1.1,.45,.85);tube([[.02,.1,-.05],[.12,.5,-.1],[.06,.95,-.12],[-.08,1.24,-.1]],.075,'#b5804f',g);for(let i=0;i<7;i++){const a=i/7*2*PI;taper([[-.08,1.24,-.1],[-.08+sin(a)*.32,1.42,-.1+cos(a)*.32],[-.08+sin(a)*.62,1.16,-.1+cos(a)*.62]],u=>.12*sin(PI*(.12+.86*u)),i%2?'#5fc46a':'#7fd884',g)}both(s=>B(.09,M('#8a5f40'),-.08+s*.1,1.14,.0,g));const h=G(.42,.16,.2,g);add(new T.CylinderGeometry(.15,.15,.18,seg(20)),M('#fff0d0'),0,.03,0,h);cone(.24,.26,'#ff8f7a',0,.12,0,h,.2);B(.08,M('#ff9fa8'),-.45,.2,.18,g);star(.09,'#ff9f43',-.28,.1,.42,g).rotation.x=-.9});both(s=>flower(head,s*.62,.6,.34,.14,'#ff9fa8').rotation.set(-.4,s*.6,0))},{vox:['frog',1.9]});
 row('z69','Lantern Puff','Puffer fish','e',['#ff9f6e','#ffd45e','#fff0c8',[1.05,.9,1.05],[1.12,1,1.02],.9],()=>{A.puffer({sp:'#ffe08a',s:'#ff7f5e',f:'#ffcf5c'});for(let i=0;i<8;i++)line('h',[[1.25+i*.55,1.2],[1.25+i*.55,-.75]],.035,'#ffd98a',.5);const gd=shiny('#ffcf5c');top(()=>{add(new T.CylinderGeometry(.34,.4,.16,seg(30)),gd,0,HY+.0,0,head);taper([[0,HY,.05],[0,HY+.5,.25],[0,HY+.62,.72],[0,HY+.36,1.02]],u=>.045,'#8a5f48',head);const g=G(0,HY+.1,1.04,head);B(.2,glow('#ffe58a',.75),0,0,0,g,1,1.1,1);add(new T.CylinderGeometry(.1,.1,.06,seg(18)),gd,0,.2,0,g);add(new T.CylinderGeometry(.1,.1,.06,seg(18)),gd,0,-.2,0,g);for(let i=0;i<3;i++)tube([[(i-1)*.04,-.22,0],[(i-1)*.06,-.4,0]],.016,'#ff7f6e',g)});both(s=>{const g=G(s*(HX-.02),-.45,.1,head);tube([[0,0,0],[0,-.18,0]],.02,gd,g);B(.09,M('#ff6f5e'),0,-.22,0,g);for(let i=0;i<3;i++)tube([[(i-1)*.03,-.26,0],[(i-1)*.05,-.46,0]],.018,'#ff6f5e',g)})},{vox:['frog',2.4],...fish});
 row('z70','Blossom Trixie','Triceratops','e',['#a8dc9a','#ffb1c0','#f3f6cc',[1.14,.98,1.1],[1,.86,.93]],()=>{A.trike({petals:1,h:'#fff0c8'});const F=G(0,.12,-.3,head);F.rotation.x=-.18;for(let r=0;r<2;r++)ringOf(r?11:12,(a,i)=>{if(cos(a)<-.72)return;const g=G(sin(a)*(r?.95:1.12),cos(a)*(r?.95:1.1)+.1,r?.1:0,F);g.rotation.z=-a;B(.36,M(r?'#ffc9d3':'#ff9fb0'),0,0,0,g,.8,1.15,.18);B(.13,M(r?'#fff0e0':'#ffc9d3'),0,-.04,.05,g,.6,1.6,.18)},r*.28);wear(()=>{for(const [a,e] of[[1.3,.3],[-1.3,.25],[1.9,-.1],[-1.9,-.05],[2.7,.3],[-2.7,.2]]){const p=at('b',a,e,.02);const f=flower(me,p.p.x,p.p.y,p.p.z,.12,'#ffd45e','#ff9f43');f.quaternion.setFromUnitVectors(FZ,p.n)}});both(s=>leaf(head,s*.95,-.35,-.1,.3,'#6fc76a',s*2.1))},{vox:['pig',.7],paw:'nail'});
 row('z71','Icicle','Stegosaurus','e',['#bfe6f2','#4aa7e8','#f3fbfa',[1.14,.98,1.12],[1,.84,.92]],()=>{A.stego({ice:1,pl:['#9fe4f7','#c8f3fb'],s:'#8fd0e6'});const ic=M('#d8f6fc',{roughness:.12});top(()=>both(s=>{for(let i=0;i<3;i++){const c=add(new T.ConeGeometry(.085-i*.015,.42-i*.09,5),ic,s*(.28+i*.2),.78-i*.13,.42-i*.1,head);c.rotation.set(.35,0,-s*(.2+i*.3))}}));both(s=>{for(let i=0;i<3;i++){const c=add(new T.ConeGeometry(.05,.22-i*.04,5),ic,s*(.34+i*.16),-.68+i*.09,HZ-.25-i*.14,head);c.rotation.x=PI}});wear(()=>collar(13,.16,['#ffffff','#e4f6fb'],.56,1.0))},{vox:['frog',1.3],paw:'nail',pad:'#8fd0e6',bare:1});
 row('z72','Carousel','Unicorn','e',['#fff0dc','#4cc8dc','#fff8ea',[1,1.02,1],[.98,.88,.93]],()=>{A.unicorn({m:['#ff8f7a','#ffd45e','#7fd8c8','#ff9fb0'],h:'#ff9f86'});const gd=shiny('#ffcf5c'),r=M('#ff7f6e'),t=M('#4cc8dc');wear(()=>{const k=add(new T.TorusGeometry(.6,.13,seg(14),seg(44)),r,0,.6*bh,0,me);k.rotation.x=PI/2;k.scale.set(bw*1.02,.95*bd,1.7);ringOf(12,(a,i)=>{B(.1,M(i%2?'#ffd45e':'#7fd8c8'),sin(a)*.7*bw,.38,cos(a)*.66*bd,me,1,1.1,.6).rotation.y=a});B(.15,shiny('#4cc8dc'),0,.62*bh,.66*bd,me,1,1.2,.5);ringOf(8,a=>B(.045,gd,sin(a)*.15,.62*bh+cos(a)*.18,.69*bd,me))});rear(()=>{const g=G(0,0,-.68*bd,me);tube([[0,.05,0],[0,3.1,0]],.055,gd,g);for(let i=0;i<9;i++){const q=add(new T.TorusGeometry(.055,.022,seg(8),seg(16)),M('#fff0b8'),0,.3+i*.3,0,g);q.rotation.x=PI/2+.5}const c=cone(.62,.5,r,0,3.05,0,g,.12);for(let i=0;i<8;i++){const a=i/8*2*PI;B(.14,M(i%2?'#fff0d0':'#ffd45e'),sin(a)*.55,3.0,cos(a)*.55,g,1,1.1,.7).rotation.y=a}B(.1,gd,0,3.62,0,g)});top(()=>ringOf(3,(a,i)=>{const x=(i-1)*.3;B(.08,shiny(['#4cc8dc','#ff7f6e','#4cc8dc'][i]),x,.52-Math.abs(x)*.1,HZ-.22-Math.abs(x)*.1,head)}))},{vox:['bunny',1.2],...hoof,tip:'#ffcf5c'});
 row('z73','Queen Buzz','Bee','e',['#ffc940','#ff8f7a','#fff0b8',[1.1,.96,1.08],[1.04,.9,.93],.95],()=>{const gd=shiny('#ffb52e');A.bee({noAnt:1,d:'#8a4f34',wing:(g,s)=>{const m=glass('#fff0c0',.8),v=M('#ffc95c');for(const [x,y,r,a] of[[.62,.56,.56,.6],[.62,.02,.42,-.1],[.42,-.34,.28,-.7]]){B(r,m,s*x,y,0,g,1.1,.6,.12).rotation.z=s*a;tube([[s*.08,.05,.03],[s*x*.6,y*.6,.05],[s*x*1.5,y*1.45,.03]],.02,v,g)}}});top(()=>{const g=G(0,.78,.02,head);const c=add(new T.CylinderGeometry(.42,.36,.2,seg(36),1,true),M('#ffb52e',{roughness:.3,side:T.DoubleSide}),0,.08,0,g);ringOf(7,(a,i)=>{cone(.13,.34,gd,sin(a)*.39,.16,cos(a)*.39,g,.2).scale.z=.5;B(.055,shiny(i%2?'#ff7f6e':'#4cc8dc'),sin(a)*.4,.52,cos(a)*.4,g)});const t=add(new T.TorusGeometry(.375,.05,seg(10),seg(36)),gd,0,-.02,0,g);t.rotation.x=PI/2});wear(()=>{ringOf(14,a=>{const b=B(.19,M('#fff6dc'),sin(a)*.6*Math.sqrt(bw),1.02*bh,cos(a)*.58*Math.sqrt(bd),me,.7,.35,1.3);b.rotation.y=a});ringOf(12,(a,i)=>{const c=add(new T.CylinderGeometry(.13,.13,.07,6),M(i%2?'#ffd98a':'#ffb84d'),sin(a)*.62*bw,.2,cos(a)*.58*bd,me);c.rotation.set(PI/2,0,0);c.rotation.order='YXZ';c.rotation.y=a})})},{vox:['chick',.6],pad:'#8a4f34',bare:1});
 row('z74','Moon Moth','Butterfly','e',['#fff0d8','#7fd8c0','#fff8ea',[.9,.98,.92],[1,.88,.92],.88],()=>{A.butterfly({noAnt:1,r:'#ffe0b8',wing:(g,s)=>{const a=M('#b5ead0'),b=M('#8fd8c0'),c=M('#ffe9a8');B(.74,a,s*.78,.5,0,g,1.1,.8,.09).rotation.z=s*.35;B(.6,b,s*.8,.52,-.03,g,1.52,1.1,.06).rotation.z=s*.35;B(.17,c,s*.92,.58,0,g,1,1,.55);B(.08,M('#ff9f86'),s*.92,.58,0,g,1,1,1.4);B(.4,a,s*.5,-.2,-.01,g,.95,1.1,.11);taper([[s*.5,-.3,-.02],[s*.66,-.9,-.03],[s*.46,-1.35,-.02],[s*.72,-1.62,0]],u=>.17*(1-u*.55),b,g);B(.1,b,s*.72,-1.62,0,g,1,1,.6)}});top(()=>both(s=>{tube([[s*.2,.76,.24],[s*.5,1.12,.28],[s*.86,1.24,.2]],.028,'#e0b888',head);for(let i=0;i<7;i++){const u=.25+i*.12,x=s*(.2+.66*u),y=.76+.62*u-.14*u*u;both(q=>{const b=B(.1,M('#f0cf9f'),x+q*s*-.03,y+q*.09,.26-.05*u,head,.22,1.1-Math.abs(i-3)*.12,.22);b.rotation.z=-s*.5})}}));collar(13,.2,['#fff6e4','#ffe6c4'],.52,1.03);const m=G(0,.45,HZ-.14,head);m.rotation.x=-.35;const c=X.arc(.13,.04,glow('#ffe58a',.5),0,0,0,m,true)},{vox:['axo',1.2],bare:1});
 row('z75','Acorn Knight','Squirrel','e',['#ffb068','#5fae5a','#fff0d0',[.94,.98,.94],[1.02,.87,.9],.95],()=>{A.squirrel({t:'#d9703a',t2:'#ffe3b0',n:'#6b3f2a'});top(()=>{const g=G(0,.56,0,head),b=M('#9c6a40'),l=M('#c98f5a');B(.78,b,0,.12,0,g,1.03,.72,1);for(let r=0;r<3;r++)ringOf([14,10,5][r],(a)=>{const e=[.25,.7,1.15][r];B(.13,l,sin(a)*cos(e)*.8,.12+sin(e)*.56,cos(a)*cos(e)*.77,g,1,.8,1)},r*.3);tube([[0,.64,0],[.03,.86,0],[.12,.98,0]],.06,b,g)});wear(()=>{const s0=M('#c98f5a');B(.5,s0,0,.68*bh,.22*bd,me,1.05*bw,.85,.8);leaf(me,0,.7*bh,.63*bd,.2,'#ffb84d');both(s=>{B(.2,s0,s*.47*bw,.95*bh,.03,me,1.1,.75,1.1)});const t=add(new T.TorusGeometry(.6,.055,seg(10),seg(40)),M('#7a5240'),0,.4*bh,0,me);t.rotation.x=PI/2;t.scale.set(bw,.94*bd,1)});const h=G(-.18,-.42,.24,X.o.arms[0]);const q=cut([[0,.4],[.28,.22],[.26,-.14],[0,-.42],[-.26,-.14],[-.28,.22]],.06,'#5fae5a',h);q.rotation.y=-.35;for(const k of[-.18,0,.18])tube([[0,k-.1,.1],[-.12,k+.04,.14]],.016,'#a8dc9a',h);const w=G(.18,-.42,.12,X.o.arms[1]);w.rotation.set(.5,0,-.5);tube([[0,-.14,0],[0,.72,0]],.045,'#b5804f',w);tube([[-.16,.08,0],[.16,.08,0]],.04,'#7a5240',w);cone(.07,.16,'#b5804f',0,.7,0,w)},{vox:['chick',.75]});
 row('z76','Zed Rock','Zebra','e',['#fff0dc','#ffa53d','#fff8ea',[1,1.02,1],[.97,.88,.93]],()=>{A.zebra({st:'#3f7f9a',mz:'#5f9fb8',noMane:1});top(()=>{['#ff7f6e','#ffa53d','#ffd45e','#7fd07a','#4cc8dc','#4cc8dc'].forEach((c,i)=>{const e=.92+i*.36,a=e>PI/2;out('h',a?PI:0,a?PI-e:e,-.06,g=>{const p=cone(.24,.72-Math.abs(i-1.6)*.07,c,0,0,0,g,.14);p.scale.x=.5})})});{const t=add(new T.TorusGeometry(.5,.13,seg(12),seg(40)),M('#4a4448'),0,1.03*bh,.02,me);t.rotation.x=PI/2;ringOf(12,a=>{const g=G(sin(a)*.6,1.03*bh,.02+cos(a)*.6,me);g.quaternion.setFromUnitVectors(V(0,1,0),V(sin(a),0,cos(a)));cone(.065,.17,shiny('#d9e2e6'),0,0,0,g)})}wear(()=>{const j=M('#4a4448');both(s=>{const v=B(.5,j,s*.24*bw,.66*bh,.0,me,.86*bw,1.02,1.12*bd);B(.19,j,s*.46*bw,.93*bh,.03,me);for(let i=0;i<3;i++)B(.035,shiny('#ffd45e'),s*(.5+.02*i)*bw,1.05*bh-i*.02,.12-i*.1,me)});star(.1,'#ffd45e',.32*bw,.78*bh,.53*bd,me)});rear(()=>{const g=G(-.02,.62*bh,-.72*bd,me);g.rotation.z=.6;const b=cut([[0,.42],[.2,.34],[.52,.5],[.3,.02],[.44,-.42],[0,-.24],[-.44,-.42],[-.3,.02],[-.52,.5],[-.2,.34]],.1,shiny('#ff7f6e'),g);b.position.z=-.05;tube([[0,.3,-.03],[0,1.25,-.03]],.06,'#a8683c',g);B(.12,M('#a8683c'),0,1.32,-.03,g,1,1.3,.5);B(.11,M('#fff0d0'),0,-.05,-.08,g,1.2,1.4,.3)})},{vox:['puppy',.7],...hoof,tip:'#3f7f9a',bare:1,long:1});
 row('z77','Count Flit','Bat','e',['#a8b4c4','#e85d5d','#f0ece4',[.96,.98,.96],[1.0,.87,.91],.9],()=>{A.bat({w:'#ff9f94',m:'#e87a6a',b:'#7f8ca0',k:1.12});const r=M('#e85d5d'),d=M('#4f5a70');wear(()=>{const c=[];for(let i=0;i<9;i++){const a=PI+(i-4)*.36;const p=G(sin(a)*.6*Math.sqrt(bw),1.02*bh,cos(a)*.56*Math.sqrt(bd),me);p.rotation.y=a;const q=cone(.32,.86-Math.abs(i-4)*.05,d,0,0,0,p,.2);q.scale.z=.3;q.rotation.x=.98;const u=cone(.25,.7-Math.abs(i-4)*.045,r,0,.045,-.03,p,.2);u.scale.z=.3;u.rotation.x=.98}B(.4,M('#fff6ea'),0,.72*bh,.33*bd,me,.7*bw,1,.7);both(s=>{const v=B(.46,d,s*.3*bw,.6*bh,.12*bd,me,.72*bw,1,1.0*bd);});both(s=>B(.11,r,s*.11,.98*bh,.56*bd,me,1.2,.85,.5).rotation.z=s*.3);B(.07,shiny('#ffd45e'),0,.98*bh,.62*bd,me)});B(1,d,0,.1,-.11,head,HX*.985,HY*.985,HZ*.985);{const a=at('h',0,.92,-.02),g=G(a.p.x,a.p.y,a.p.z,head);g.quaternion.setFromUnitVectors(FZ,a.n);const p=cone(.3,.5,d,0,.06,0,g,.12);p.rotation.z=PI;p.scale.z=.2}},{vox:['chick',1],bare:1});
 row('z78','Crystal Rocky','Rhino','e',['#a4c8d4','#ffb1c0','#e6f3f2',[1.2,1,1.15],[1.03,.86,.95],1.12],()=>{A.rhino({noHorn:1,p:'#7fb0c0'});const cr=(c)=>M(c,{roughness:.1,emissive:Pals.col(c),emissiveIntensity:.22}),C=['#7fe6e0','#ffb1c8','#ffe08a'],gem=(r,h,c,to,x,y,z,rx=0,rz=0)=>{const g=G(x,y,z,to);g.rotation.set(rx,0,rz);add(new T.CylinderGeometry(r,r*.85,h*.6,6),cr(c),0,h*.3,0,g);add(new T.ConeGeometry(r,h*.4,6),cr(c),0,h*.8,0,g)};gem(.15,.66,C[0],head,0,-.12,HZ+.14,.5);gem(.09,.36,C[1],head,.11,-.1,HZ+.12,.65,-.5);gem(.08,.32,C[2],head,-.11,-.1,HZ+.12,.65,.5);gem(.1,.38,C[1],head,0,.26,HZ-.16,.3);top(()=>{gem(.13,.5,C[0],head,0,.78,.12);gem(.11,.4,C[2],head,.22,.74,.02,0,-.4);gem(.11,.4,C[1],head,-.22,.74,.02,0,.4)});rear(()=>{[[0,1.0,.8,.2,0],[.34,.8,.62,.16,1],[-.34,.8,.62,.16,2],[.16,.52,.5,.14,2],[-.18,.5,.5,.14,1]].forEach(([x,y,h,r,c])=>gem(r,h,C[c],me,x*bw,y*bh*.92,-.46*bd,-1.0,-x*1.2))});wear(()=>both(s=>{gem(.1,.34,C[s>0?0:1],me,s*.52*bw,.95*bh,.0,0,-s*.7);gem(.07,.26,C[2],me,s*.46*bw,.98*bh,.14,.3,-s*.4)}))},{vox:['lion',1],paw:'nail'});

 // -- legendary, mythic and secret looks: each has its own floating extras, sparkles and win dance --
 row('z79','Thunder Tiger','Tiger','l',['#ffd45e','#3f9be0','#fff6d8',[1.05,1,1.02],[1.08,.87,.92]],()=>{A.tiger({st:'#3a7fb8'});const cl=['#8fb8d0','#b4d0de','#dcebf0'];ringOf(15,(a,i)=>{const u=cos(a);if(big&&u>.5)return;const p=[sin(a)*(HX+.02),u*(HY+.02)];B(.29,M(cl[i%3]),p[0],p[1],-.26,head,1,1,.95)});B(.86,M(cl[0]),0,0,-.42,head,1.14,1,.78);const bolt=(k,to,x,y,z,rz=0,m)=>{const b=cut([[.05,.62],[-.26,-.04],[-.03,-.02],[-.12,-.6],[.28,.12],[.05,.1],[.26,.62]].map(p=>[p[0]*k,p[1]*k]),.08*k,m||glow('#ffe04a',.6),to,true);b.position.set(x,y,z);b.rotation.z=rz;return b};top(()=>both(s=>bolt(.62,head,s*.46,1.04,-.1,-s*.4)));dot('h',0,.36,.01,'#ffe04a');bolt(.24,head,0,.34,HZ-.1,0);rear(()=>{const t=add(new T.TorusGeometry(1.02,.05,seg(10),seg(50)),shiny('#ffc445'),0,1.25*bh,-.78,me);for(let i=0;i<7;i++){const a=(i-3)*.72,g=G(sin(a)*1.02,1.25*bh+cos(a)*1.02,-.78,me);g.rotation.z=-a;const d=add(new T.CylinderGeometry(.2,.2,.16,seg(24)),M('#ff7f5e'),0,0,0,g);d.rotation.x=PI/2;for(const z of[-.09,.09]){const e=add(new T.CylinderGeometry(.18,.18,.02,seg(24)),M('#fff3d8'),0,0,z,g);e.rotation.x=PI/2}}});spin(.9,g=>ringOf(3,a=>{const q=G(sin(a)*1.45,sin(a*2)*.2,cos(a)*1.45,g);q.rotation.y=a;bolt(.32,q,0,0,0)}))},{vox:['lion',1.2],long:1,fx:['spark',['#ffe04a','#fff6b0','#8fd8ff']],dance:'Thunder drums'});
 row('z80','Moon Sage','Owl','l',['#3f6f9f','#ffd45e','#cfe0ea',[1.12,.98,1.05],[1.08,.92,.93],1.1],()=>{const gd=shiny('#ffcf5c');A.owl({f:'#e6eef0',r:'#6f9fc4',b:'#ffcf5c',t:'#2f5580'});top(()=>{const g=G(0,.64,-.02,head),m=M('#2f5580');const b=add(new T.TorusGeometry(.66,.13,seg(14),seg(44)),m,0,.12,0,g);b.rotation.x=PI/2;b.scale.z=.7;taper([[0,.02,0],[0,.5,-.02],[.06,.95,-.1],[.34,1.26,-.18]],u=>.6*(1-u)**.85+.02,m,g);const c=X.arc(.17,.05,glow('#ffe58a',.6),.36,1.3,-.18,g);c.rotation.z=-1;for(const [a,y] of[[0,.38],[.9,.5],[-.8,.56],[2.4,.44],[-2.4,.5],[.2,.8]]){const r=.62*(1-y*.72)+.02;star(.075,glow('#ffe58a',.5),sin(a)*r,y+.05,cos(a)*r,g).rotation.y=a}});wings(feathers(['#2f5580','#3f6f9f','#6f9fc4','#a9cbe0'],1.12));wear(()=>{B(.15,shiny('#8fe6f5'),0,.86*bh,.62*bd,me,1,1.15,.5);ringOf(8,a=>B(.045,gd,sin(a)*.15,.86*bh+cos(a)*.17,.64*bd,me))});spin(1.6,g=>{const mo=G(1.55,.2,0,g);X.arc(.26,.09,glow('#ffe9a8',.55),0,0,0,mo).rotation.z=1.9;ringOf(4,(a,i)=>{if(!i)return;star(.13,glow('#ffe58a',.55),sin(a+PI/2)*1.5,(i%2)*.4-.1,cos(a+PI/2)*1.5,g,.3)})})},{vox:['koala',1.3],...bird,tip:'#ffcf5c',wing2:['#6f9fc4','#a9cbe0'],fx:['star',['#ffe58a','#fff6d8']],dance:'Moonrise'});
 row('z81','Lava Rex','T-rex','l',['#7a6258','#ff9f43','#ffb45e',[1.14,1.02,1.12],[1.03,.85,.95],.74],()=>{const lv=glow('#ff8a2e',.75),lh=glow('#ffc445',.75);A.trex({sp:'#ff8a2e',j:'#ffb45e',st:'#8f746a'});for(const p of[[[1.1,.75],[1.35,.45],[1.2,.2],[1.5,-.1]],[[-1.1,.8],[-1.3,.5],[-1.15,.25],[-1.55,-.05]],[[.3,1.2],[.15,.85],[.35,.55]],[[2.1,.7],[2.4,.35],[2.2,.05],[2.55,-.3]],[[-2.1,.65],[-2.45,.3],[-2.2,0],[-2.6,-.3]]])line('h',p,.05,lv,-.1);wear(()=>{for(const p of[[[1.2,.6],[1.5,.25],[1.25,-.05],[1.6,-.4]],[[-1.2,.6],[-1.5,.25],[-1.25,-.05],[-1.6,-.4]],[[2.3,.5],[2.6,.1],[2.3,-.3]],[[-2.3,.5],[-2.6,.1],[-2.3,-.3]]])line('b',p,.045,lv,-.1)});const rk=M('#5f4c46');top(()=>{const g=G(0,.74,-.02,head);add(new T.CylinderGeometry(.24,.56,.5,9),rk,0,.16,0,g);B(.23,lh,0,.4,0,g,1,.35,1);both(s=>taper([[s*.14,.42,.1],[s*.3,.26,.26],[s*.38,-.02,.36]],u=>.075*(1-u*.4),lv,g));for(let i=0;i<3;i++)B(.12-i*.02,M('#d9cfc8'),(i%2?.08:-.06),.62+i*.17,-.02,g)});both(s=>{for(let i=0;i<3;i++){const c=add(new T.DodecahedronGeometry(.17-i*.02),rk,s*(.6+i*.02)*bw,(.95-i*.2)*bh,-.12-i*.08,me);c.rotation.set(i,s,i*2)}});spin(.7,g=>ringOf(5,(a,i)=>{const q=add(new T.DodecahedronGeometry(.13+(i%2)*.05),i%2?rk:lv,sin(a)*1.45,(i%3)*.25-.1,cos(a)*1.45,g);q.rotation.set(i,i*2,0)}))},{vox:['lion',.65],...claw,claw:'#ffc445',fx:['puff',['#ff9f43','#ffc445','#ff7a3a']],dance:'Lava stomp'});
 row('z82','Forest Spirit','Deer','l',['#bfe6c4','#ffd98a','#f3fae4',[.95,1.02,.95],[.96,.88,.92],.9],()=>{const gl=glow('#d8ffb0',.55);A.deer({noHorn:1,w:'#f3ffe0',n:'#4a8f6a'});const wd='#a87f58';top(()=>both(s=>{tube([[s*.28,.7,0],[s*.55,1.05,-.04],[s*.95,1.35,-.02],[s*1.05,1.85,.04]],.075,wd,head);tube([[s*.5,1.0,-.03],[s*.36,1.45,.0],[s*.5,1.85,.05]],.06,wd,head);tube([[s*.92,1.32,-.02],[s*1.36,1.5,.05]],.05,wd,head);tube([[s*.4,1.36,0],[s*.16,1.62,.05]],.045,wd,head);for(const [x,y,z] of[[1.06,1.9,.05],[.51,1.9,.06],[1.4,1.53,.06],[.14,1.66,.06]])flower(head,s*x,y,z,.15,'#fff0f0','#ffd45e').rotation.y=s*.2;for(const [x,y,r] of[[.72,1.25,.6],[.98,1.6,-.5],[.42,1.6,.5],[1.18,1.38,-.9],[.3,1.36,.9],[.6,1.08,-.4]])leaf(head,s*x,y+.08,.06,.15,x>.6?'#7fd07a':'#5fbf7a',s*r);B(.08,gl,s*1.02,1.42,.12,head);B(.07,gl,s*.44,1.26,.12,head)}));top(()=>{dot('h',0,.55,.1,gl,.7,1.3,.01,.5);both(s=>line('h',[[s*.12,.72],[s*.4,.6],[s*.56,.75]],.03,gl,.2))});wear(()=>{collar(15,.17,['#8fd884','#6fc77a','#a8e09a'],.55,1.0);for(let i=0;i<5;i++)flower(me,(i-2)*.2,(.96-.03*(2-Math.abs(i-2)))*bh,.62*bd-Math.abs(i-2)*.05,.1,i%2?'#ffd45e':'#ffc4cf');for(const [a,e] of[[1.6,-.1],[-1.6,-.1],[2.4,.1],[-2.4,.1]])line('b',[[a,e+.3],[a+.25,e],[a,e-.3]],.03,gl,.2)});tail.children.forEach(()=>{});spin(1.2,g=>ringOf(6,(a,i)=>{const x=sin(a)*1.5,z=cos(a)*1.5,y=(i%3)*.5-.4;if(i%2)B(.09,gl,x,y,z,g);else{const l=leaf(g,x,y,z,.16,'#8fd884',.6);l.rotation.y=a}}))},{vox:['bunny',.65],...hoof,tip:'#8a6a50',bare:1,fx:['leaf',['#a8e09a','#d8ffb0','#ffd98a']],dance:'Forest bloom'});
 row('z83','Frost Howl','Wolf','l',['#dff1f7','#3f9be0','#f8fdfd',[1,1.03,1],[1.03,.85,.95]],()=>{A.wolf({w:'#a9dcf0',i:'#8fd0ea'});const ic=M('#bff0fb',{roughness:.08,emissive:Pals.col('#7fdcf5'),emissiveIntensity:.35}),sh=(r,h,to,x,y,z,rx,rz)=>{const g=G(x,y,z,to);g.rotation.set(rx,0,rz);add(new T.ConeGeometry(r,h,5),ic,0,h*.42,0,g)};top(()=>{[[0,.52,.18],[-.24,.42,.14],[.24,.42,.14],[-.44,.3,.11],[.44,.3,.11]].forEach(([x,h,r])=>sh(r*.7,h*1.2,head,x,.66-Math.abs(x)*.2,.46-Math.abs(x)*.12,.25,-x*.9));B(.085,shiny('#4aa7e8'),0,.6,HZ-.24,head,1,1.3,.6)});ringOf(13,(a,i)=>{const s=sin(a),c=cos(a);const g=G(s*.52*Math.sqrt(bw),1.0*bh,c*.5*Math.sqrt(bd),me);g.quaternion.setFromUnitVectors(V(0,1,0),V(s*.9,.35,c*.9).normalize());const q=add(new T.ConeGeometry(.13,.44-(i%2)*.1,5),ic,0,.16,0,g)});rear(()=>{for(const [x,y,h,r] of[[0,.95,.85,.17],[.28,.82,.62,.13],[-.28,.82,.62,.13]])sh(r,h,me,x*bw,y*bh,-.44*bd,-.95,-x*1.4)});wear(()=>both(s=>sh(.12,.4,me,s*.52*bw,.92*bh,0,0,-s*.8)));for(const [x,y,z] of[[.55,.4,-.32],[.6,.78,-.3],[.4,.12,-.34]])sh(.09,.32,tail,x,y,z,-.9,-.5);spin(1.0,g=>ringOf(5,(a,i)=>{const f=G(sin(a)*1.5,(i%2)*.5-.2,cos(a)*1.5,g);f.rotation.y=a;for(let j=0;j<3;j++){const b=B(.16,ic,0,0,0,f,1,.14,.14);b.rotation.z=j*PI/3}}))},{vox:['fox',.5],long:1,bare:1,fx:['snow',['#ffffff','#d6f6ff']],dance:'Snow howl'});
 row('z84','Festival Percy','Peacock','l',['#ff8f6e','#ffd45e','#ffc49a',[.96,.98,.98],[.92,.88,.9]],()=>{const gd=shiny('#ffcf5c');A.peacock({cs:['#ffb84d','#ff6f5e','#ffe58a','#2fb0b8']});rear(()=>{const F=G(0,.8,-.5*bd-.12,me);F.rotation.x=-.16;ringOf(1,()=>{});for(let i=0;i<9;i++){const a=(i-4)*.31,g=G(sin(a)*2.36,cos(a)*2.36,-.02,F);g.rotation.z=-a;B(.11,glow(i%2?'#ffe04a':'#5fe0d8',.55),0,.12,0,g,1,1.3,.7);tube([[0,-.1,0],[0,.06,0]],.025,gd,g)}});wear(()=>{ringOf(13,(a,i)=>{if(cos(a)<-.2)return;const g=G(sin(a)*.56*Math.sqrt(bw),.98*bh,cos(a)*.56*Math.sqrt(bd),me);g.rotation.y=a;const p=cone(.12,.36,i%2?'#2fb0b8':gd,0,0,0,g,.2);p.rotation.x=PI-.3;p.scale.z=.4});B(.13,shiny('#5fe0d8'),0,.72*bh,.66*bd,me,1,1.2,.5)});top(()=>{const g=G(0,.6,.3,head);both(s=>{const p=cut([[0,0],[s*.3,.12],[s*.62,.42],[s*.36,.4],[s*.1,.3]],.05,gd,g);p.position.set(s*.02,-.04,.36);p.rotation.set(-.55,s*.3,0)});B(.1,shiny('#ff6f5e'),0,.06,.38,g,1,1.3,.6)});spin(1.1,g=>ringOf(4,(a,i)=>{const l=G(sin(a)*1.75,(i%2)*.4-.2,cos(a)*1.75,g);B(.17,glow(i%2?'#ff9f6e':'#ffd45e',.55),0,0,0,l,1,1.1,1);for(const y of[-.18,.18])add(new T.CylinderGeometry(.08,.08,.05,seg(14)),gd,0,y,0,l);tube([[0,-.2,0],[0,-.36,0]],.018,'#ff6f5e',l)}))},{vox:['fox',1.6],...bird,tip:'#ffcf5c',wing2:['#ffcf5c','#ff6f5e'],fx:['candy',['#ff8f7a','#ffe04a','#5fe0d8','#ff9fb0']],dance:'Lantern fan'});
 row('z85','Tide King','Octopus','m',['#3fa9b8','#ffd45e','#ffc9a8',[.96,.94,.96],[1.14,1.0,1.0]],()=>{const gd=shiny('#ffcf5c'),aq=glow('#6ff0e0',.55);A.octopus({s:'#ff9f7a'});for(const [a,e] of[[.9,.6],[-.85,.7],[1.6,.65],[-1.55,.3],[2.8,.8],[-2.8,.4]])dot('h',a,e,.05,aq,1,1,.02,.6);top(()=>{const g=G(0,HY*.86,0,head),c='#ff8f7a';const t=add(new T.TorusGeometry(.52,.085,seg(12),seg(44)),gd,0,.02,0,g);t.rotation.x=PI/2;ringOf(5,(a,i)=>{const s=sin(a),z=cos(a);tube([[s*.5,.04,z*.5],[s*.56,.4,z*.56],[s*.5,.72,z*.5]],.06,c,g);tube([[s*.55,.32,z*.55],[s*.78,.56,z*.62]],.045,c,g);tube([[s*.55,.42,z*.55],[s*.36,.62,z*.66]],.04,c,g);B(.09,shiny('#fff3e8'),s*.6,.06,z*.6,g)},0);B(.17,shiny('#fff6ea'),0,.24,.52,g)});wear(()=>{ringOf(12,(a,i)=>{if(i%2)return;const g=G(sin(a)*.58,.96*bh,cos(a)*.56,me);g.rotation.y=a;for(let j=0;j<4;j++)B(.09,M('#ffb9a0'),(j-1.5)*.08,-.04,0,g,.55,1.5,.5).rotation.z=-(j-1.5)*.3});B(.16,aq,0,.74*bh,.6*bd,me,1,1.2,.5);ringOf(9,a=>B(.045,gd,sin(a)*.17,.74*bh+cos(a)*.2,.63*bd,me))});{const w=G(.2,-.44,.14,X.o.arms[1]);w.rotation.set(.32,0,-.55);tube([[0,-.5,0],[0,1.25,0]],.05,gd,w);tube([[-.24,1.24,0],[0,1.14,0],[.24,1.24,0]],.045,gd,w);for(const x of[-.25,0,.25])cone(.075,x?.36:.46,gd,x,1.24,0,w,.12);B(.1,aq,0,1.1,0,w)}spin(1.1,g=>{ringOf(7,(a,i)=>B(.1+(i%3)*.05,glass('#bff6f4',.55),sin(a)*1.6,(i%3)*.5-.5,cos(a)*1.6,g));const f=G(-1.6,.35,0,g);B(.14,M('#ffb84d'),0,0,0,f,.6,.9,1.3);both(s=>B(.08,M('#ff8f7a'),0,s*.06,-.22,f,.3,.8,1.2))})},{vox:['axo',.45],paw:'none',bare:1,fx:['bubble',['#bff6f4','#8fe6e0','#ffffff']],dance:'Great tide',world:'sea'});
 row('z86','Star Whale','Whale','m',['#2f5f94','#ffd45e','#a9d8ea',[1.2,.96,1.15],[1.18,.95,1.0],1.05],()=>{const st=glow('#ffe9a0',.7),aq=glow('#8fe8ff',.55);A.whale({w:'#8fd0e6',l:'#5fa8cc',noSpout:1});for(const [a,e,r] of[[.4,.8,.05],[-.6,.95,.06],[1.1,.55,.05],[-1.2,.45,.06],[1.8,.7,.06],[-1.9,.3,.05],[2.4,.35,.06],[-2.5,.75,.05],[PI,.5,.07],[2.9,.0,.05],[1.6,.1,.04],[-1.55,.85,.04]]){const p=at('h',a,e,.005);const q=star(r*1.2,st,p.p.x,p.p.y,p.p.z,head,.2);q.quaternion.setFromUnitVectors(FZ,p.n)}for(const l of[[[1.1,.55],[1.6,.1],[1.8,.7]],[[-1.2,.45],[-1.9,.3],[-1.55,.85]],[[2.4,.35],[2.9,0],[PI,.5]]])for(let i=0;i<2;i++)line('h',[l[i],l[i+1]],.013,aq,.6);wear(()=>{for(const [a,e,r] of[[1.4,.3,.05],[-1.4,.2,.05],[2,-.1,.05],[-2.1,.3,.05],[2.8,.2,.06],[-2.7,-.2,.05]]){const p=at('b',a,e,.005),q=star(r*1.2,st,p.p.x,p.p.y,p.p.z,me,.2);q.quaternion.setFromUnitVectors(FZ,p.n)}});top(()=>{const g=G(0,.86,0,head);tube([[0,0,0],[0,.3,0]],.07,aq,g);both(s=>{taper([[0,.24,0],[s*.3,.66,0],[s*.72,.62,0],[s*.86,.3,0]],u=>.1*(1-u*.4),aq,g);star(.13,st,s*.88,.2,-.02,g,.3)});star(.2,st,0,.62,-.03,g,.3)});rear(()=>{const g=G(0,1.0*bh,-.74*bd,me);const p=B(.42,M('#ffb98a'),0,.05,-.08,g);for(const y of[-.13,.05,.22]){const k=Math.sqrt(1-(y/.42)**2),t=add(new T.TorusGeometry(.415*k,.03,seg(8),seg(36)),M('#ffe0b0'),0,.05+y,-.08,g);t.rotation.x=PI/2}const r=add(new T.TorusGeometry(.68,.065,seg(10),seg(50)),M('#8fe0d8'),0,.05,-.08,g);r.rotation.set(PI/2-.35,.3,0);r.scale.z=.35});spin(1.1,g=>{const C=['#ff9f86','#ffd45e','#8fe0c0'];ringOf(3,(a,i)=>{B(.17+i*.03,M(C[i]),sin(a)*1.75,i*.4-.4,cos(a)*1.75,g)});ringOf(5,(a,i)=>star(.1,st,sin(a+.6)*1.6,(i%2)*.8-.5,cos(a+.6)*1.6,g,.3))})},{vox:['axo',.38],...fish,fx:['star',['#ffe9a0','#a9e8ff','#ffffff']],dance:'Starlight waltz',world:'space'});
 row('z87','Sun Dragon','Dragon','m',['#ffc24a','#ff7f5e','#fff0b8',[1.08,1.02,1.06],[1.02,.86,.93]],()=>{const gd=shiny('#ffdf7a'),fl=glow('#ff9a3a',.6),fy=glow('#ffe04a',.65);A.dragon({noHorn:1,sp:'#ff7f4a',b:'#fff3c0',wing:(g,s)=>{[[.98,.92,.62,.85],[1.14,.56,.62,.46],[1.12,.18,.56,.12],[.94,-.16,.46,-.22],[.66,-.4,.34,-.55]].forEach(([x,y,r,a],i)=>{B(r,M(['#ffdf7a','#ffc24a','#ffa53d','#ff8f4a','#ff7f4a'][i]),s*x*.72,y,-i*.03,g,1.4,.36,.14).rotation.z=s*a;const t=G(s*(x*.72+cos(a)*r*1.25),y+sin(a)*r*1.25,-i*.03,g);t.rotation.z=s*(a-PI/2);cone(.12,.36,fl,0,-.05,0,t,.1).scale.z=.5});B(.2,gd,s*.12,.1,0,g,1.4,1.7,.8)}});top(()=>{both(s=>{horn([[s*.4,.64,-.02],[s*.72,.96,-.1],[s*.78,1.42,-.2],[s*.52,1.74,-.24]],.15,gd,head);horn([[s*.66,.95,-.1],[s*1.0,1.1,-.1],[s*1.12,1.36,-.12]],.08,gd,head)});const g=G(0,1.12,-.3,head);const r=add(new T.TorusGeometry(.42,.05,seg(10),seg(44)),fy,0,.32,-.2,g);ringOf(12,a=>{const q=G(sin(a)*.46,.32+cos(a)*.46,-.2,g);q.rotation.z=-a;cone(.07,.26,fy,0,0,0,q,.1).scale.z=.5})});ringOf(13,(a,i)=>{const u=cos(a);if(big&&u>.45)return;const g=G(sin(a)*.92*HX,u*.9*HY,-.3,head);g.rotation.z=-a;const p=cone(.22,.5,i%2?'#ff9a4a':'#ff7f4a',0,0,0,g,.1);p.scale.z=.6});both(s=>taper([[s*.3,-.2,HZ+.1],[s*.62,-.3,HZ+.24],[s*.9,-.08,HZ+.12],[s*1.18,-.2,HZ+.1]],u=>.04*(1-u*.75),'#ffe9a8',head));wear(()=>{B(.15,fy,0,.8*bh,.64*bd,me,1,1,.6);ringOf(8,a=>{const q=G(sin(a)*.14,.8*bh+cos(a)*.14,.63*bd,me);q.rotation.z=-a;cone(.05,.14,gd,0,0,0,q).scale.z=.5})});spin(.9,g=>ringOf(6,(a,i)=>{const q=G(sin(a)*1.6,(i%2)*.6-.3,cos(a)*1.6,g);B(.1,fy,0,0,0,q);cone(.09,.3,fl,0,.02,0,q,.08)}))},{vox:['lion',.75],...claw,claw:'#fff0b8',fx:['spark',['#ffe04a','#ff9a3a','#fff0b0']],dance:'Sunrise roar',world:'sun'});
 row('z88','Clockwork','Mouse','s',['#e0b070','#4ab0a8','#ffe6b8',[.9,.96,.92],[1.0,.88,.92],.9],()=>{const br=shiny('#d99a4a'),cu=shiny('#c9784a'),gd=shiny('#ffd45e'),tl=glow('#6ff0dc',.55),cog=(R,to,m,x,y,z,n=9)=>{const g=G(x,y,z,to);const c=add(new T.CylinderGeometry(R,R,.09,seg(28)),m,0,0,0,g);c.rotation.x=PI/2;ringOf(n,a=>{const b=add(new T.BoxGeometry(R*.34,R*.36,.09),m,sin(a)*R*1.08,cos(a)*R*1.08,0,g);b.rotation.z=-a});B(R*.38,gd,0,0,.03,g,1,1,.5);for(const z2 of[-.05,.05]){const r=add(new T.TorusGeometry(R*.68,R*.07,seg(8),seg(28)),gd,0,0,z2,g)}return g};A.mouse({noTail:1,em:'#d99a4a',i:'#8a5a3a'});ears([.74,.62,-.06,.45],(g)=>{cog(.27,g,cu,0,.16,.12,8)});for(const [a,e] of[[0,.85],[.6,.7],[-.6,.7],[1.35,.45],[-1.35,.45],[2.1,.45],[-2.1,.45],[2.8,.45],[-2.8,.45]])dot('h',a,e,.045,gd,1,1,.01,.6);const t=add(new T.TorusGeometry(1,.03,seg(8),seg(50)),cu,0,.36,0,head);t.rotation.x=PI/2;t.scale.set(HX*.915,HZ*.915,1.2);top(()=>{const g=G(-.12,.84,.06,head);g.rotation.z=.18;add(new T.CylinderGeometry(.5,.5,.06,seg(32)),M('#6b4a3a'),0,0,0,g);add(new T.CylinderGeometry(.33,.3,.5,seg(32)),M('#6b4a3a'),0,.26,0,g);const b=add(new T.CylinderGeometry(.315,.31,.12,seg(32)),M('#4ab0a8'),0,.1,0,g);cog(.14,g,gd,.12,.2,.32,7);tube([[-.2,.42,.0],[-.34,.72,-.02]],.03,br,g);B(.07,tl,-.36,.78,-.02,g)});wear(()=>{const p=G(0,.66*bh,.55*bd,me);add(new T.CylinderGeometry(.27,.3,.12,seg(32)),br,0,0,0,p).rotation.x=PI/2;const f=add(new T.CylinderGeometry(.23,.23,.13,seg(32)),M('#fff3dc'),0,0,.01,p);f.rotation.x=PI/2;tube([[0,0,.09],[0,.15,.09]],.018,dark,p);tube([[0,0,.09],[.1,-.05,.09]],.018,dark,p);ringOf(8,a=>B(.018,dark,sin(a)*.185,cos(a)*.185,.08,p));for(const y of[.3,.98]){const k=Math.sqrt(Math.max(.1,1-((y-.63)/.63)**2)),q=add(new T.TorusGeometry(.615*k,.04,seg(8),seg(44)),cu,0,y*bh,0,me);q.rotation.x=PI/2;q.scale.set(bw,.93*bd,1)}});rear(()=>{const g=X.o.key=G(0,.78*bh,-.56*bd,me);tube([[0,0,.1],[0,0,-.42]],.06,gd,g);both(s=>{const r=add(new T.TorusGeometry(.2,.075,seg(12),seg(30)),gd,s*.24,0,-.5,g)});B(.1,gd,0,0,-.5,g)});{const p=[];for(let i=0;i<=40;i++){const u=i/40,a=u*34;p.push([.06+u*.55+cos(a)*.07,.02+u*.6+sin(a)*.07*0+Math.sin(u*3)*.1,-.16-u*.1+sin(a)*.07])}taper(p,()=>.026,cu,tail,90);B(.11,tl,.61,.66,-.26,tail)}spin(1,g=>ringOf(5,(a,i)=>{const q=G(sin(a)*1.5,(i%3)*.45-.4,cos(a)*1.5,g);q.rotation.y=a;cog(.15+(i%2)*.06,q,i%2?cu:gd,0,0,0,7)}))},{vox:['robot',1],fx:['spark',['#ffd45e','#6ff0dc']],dance:'Wind-up waltz',world:'clock',eye:'#2f8f88'});
 row('z89','Phantom Rascal','Raccoon','s',['#6f8a98','#e85d5d','#cfdcdc',[1,1,.98],[1.09,.85,.93]],()=>{const wm=glow('#a8fff0',.45),bk=M('#3a4650'),gd=shiny('#ffd45e');A.raccoon({m:'#35424c',w:'#c4d6d8'});both(s=>{const p=face(s*.43,-.08,.0),t=add(new T.TorusGeometry(.27,.04,seg(10),seg(32)),wm,...p,head);t.rotation.y=s*.42});top(()=>{const g=G(.14,.84,.02,head);g.rotation.z=-.2;add(new T.CylinderGeometry(.6,.6,.07,seg(40)),bk,0,0,0,g);add(new T.CylinderGeometry(.42,.36,.62,seg(40)),bk,0,.33,0,g);add(new T.CylinderGeometry(.375,.368,.13,seg(40)),M('#e85d5d'),0,.12,0,g);const r=add(new T.TorusGeometry(.6,.035,seg(8),seg(44)),bk,0,0,0,g);r.rotation.x=PI/2;star(.09,wm,0,.13,.37,g);for(let i=0;i<3;i++)horn([[.34,.1,.1-i*.08],[.62,.4,.02-i*.1],[.62+i*.1,.78,-.08-i*.12]],.08,['#a8fff0','#6fd0c8','#e85d5d'][i],g)});wear(()=>{for(let i=0;i<9;i++){const a=PI+(i-4)*.36,p=G(sin(a)*.58*Math.sqrt(bw),1.02*bh,cos(a)*.56*Math.sqrt(bd),me);p.rotation.y=a;const q=cone(.32,.86-Math.abs(i-4)*.05,bk,0,0,0,p,.2);q.scale.z=.3;q.rotation.x=.98;const u=cone(.25,.7-Math.abs(i-4)*.045,'#e85d5d',0,.045,-.03,p,.2);u.scale.z=.3;u.rotation.x=.98}both(s=>B(.45,bk,s*.3*bw,.58*bh,.08*bd,me,.75*bw,1.02,1.05*bd));B(.38,M('#fff0dc'),0,.72*bh,.32*bd,me,.7,.95,.72);both(s=>B(.12,M('#e85d5d'),s*.12,.98*bh,.56*bd,me,1.2,.85,.5).rotation.z=s*.3);B(.075,wm,0,.98*bh,.62*bd,me);for(let i=0;i<2;i++)B(.04,gd,0,(.72-i*.16)*bh,.64*bd,me)});rear(()=>{const n=9;for(let i=0;i<n;i++){const a=PI+(i-4)*.27,x=sin(a),z=cos(a);taper([[x*.52*bw,.98*bh,z*.48*bd],[x*.78*bw,.6,z*.76*bd],[x*(1.0+.04*(i%2))*bw,.14+(i%2)*.12,z*1.0*bd]],u=>.17*(1-.25*u*(i%2?1:.4)),i%2?'#465560':bk,me);B(.14,wm,x*1.0*bw,.12+(i%2)*.12,z*1.0*bd,me,1,.45,1)}});spin(1.25,g=>ringOf(5,(a,i)=>{const q=G(sin(a)*1.6,(i%2)*.6-.3,cos(a)*1.6,g);q.rotation.set(.2,a,.3);const c=add(new T.BoxGeometry(.3,.42,.03),M('#fff6ea'),0,0,0,q);star(.085,i%2?'#e85d5d':'#3a4650',0,0,.01,q,.1);star(.085,i%2?'#e85d5d':'#3a4650',0,0,-.04,q,.1)}))},{vox:['fox',.75],limb:'#4a5a66',long:1,bare:1,fx:['puff',['#a8fff0','#6fd0c8']],dance:'Vanishing act',world:'stage',eye:'#7af0dc'});
 row('z90','Dream Drifter','Jellyfish','s',['#c9f0f2','#ffd45e','#f3fffb',[.92,.92,.92],[.98,.88,.92],.88],()=>{const C=['#ff9fb0','#ffd98a','#a8f0c8','#8fdcff'],gl=C.map(c=>glow(c,.45)),st=glow('#fff0a8',.7);A.jelly({c:'#8fdcf0',c2:'#d8fbf6'});top(()=>{const g=G(0,.2,-.02,head);ringOf(12,(a,i)=>{const p=[];for(let j=0;j<=5;j++){const e=.15+j*.27;p.push([sin(a)*cos(e)*1.25,sin(e)*1.15,cos(a)*cos(e)*1.25])}taper(p,u=>.05*(1-u*.5),gl[i%4],g)});const t=G(0,1.18,0,g);star(.26,st,0,.22,-.03,t,.3);ringOf(6,(a,i)=>B(.12,gl[i%4],sin(a)*.24,-.02,cos(a)*.24,t));both(s=>{for(let i=0;i<2;i++){const l=B(.09,M('#fff6d8'),s*(.5+i*.22),.75-i*.22,.5-i*.15,g,1,1,.6)}})});ringOf(8,(a,i)=>{const x=sin(a),z=cos(a);if(z>.55)return;taper([[x*1.12,1.55*bh,z*1.12],[x*1.35,1.1,z*1.3],[x*1.05,.6,z*1.08],[x*1.4,.12,z*1.35]],u=>.085*(1-u*.7),gl[i%4],me);B(.07,st,x*1.4,.12,z*1.35,me)},.2);dot('h',0,.5,.09,st,1,1,.01,.5);wear(()=>{ringOf(12,(a,i)=>B(.12,gl[i%4],sin(a)*.6*bw,.52,cos(a)*.56*bd,me,1,.8,1));star(.13,st,0,.74*bh,.6*bd,me,.2)});spin(1.4,g=>ringOf(8,(a,i)=>{const x=sin(a)*(1.65+(i%2)*.2),z=cos(a)*(1.65+(i%2)*.2),y=(i%4)*.4-.7;if(i%2)star(.12,st,x,y,z,g,.3);else B(.13,gl[(i>>1)%4],x,y,z,g)}))},{vox:['axo',2],paw:'none',fx:['heart',['#ff9fb0','#ffd98a','#a8f0c8','#8fdcff']],dance:'Dream drift',world:'dream',eye:'#2f8fb0'});

 // -- looks from the Snowy Pass. They are never in a box --
 row('z91','Gingersnap','Red panda','r',['#d98f52','#ff7f6e','#e8b27a',[.98,.98,.98],[1.1,.85,.92]],()=>{const ic='#fff6e6';A.redpanda({w:'#f0c48c',i:'#ff9f86',t:ic,r:ic,tt:'#b5703a'});for(let i=0;i<10;i++){const a=.55+i*.58;line('h',[[a,-.42],[a+.14,-.3],[a+.28,-.42],[a+.42,-.3],[a+.56,-.42]],.03,ic)}wear(()=>{for(let i=0;i<3;i++)dot('b',0,.35-i*.34,.075,['#ff7f6e','#ffd45e','#7fd07a'][i],1,1,.02,.5);both(s=>line('b',[[s*.5,.5],[s*.68,.2],[s*.5,-.1],[s*.68,-.4]],.035,ic))});top(()=>{both(s=>dot('h',s*.3,1.0,.07,s>0?'#ff7f6e':'#7fd07a',1,1,.02,.6));dot('h',0,1.15,.08,'#ffd45e',1,1,.02,.6)})},{vox:['kitty',.95],limb:'#d98f52',long:1,pass:1});
 row('z92','Mitten','Penguin','e',['#6fc3d8','#ff9f6e','#fff8ea',[1.12,.98,1.08],[1.02,.92,.93],1.05],()=>{A.penguin({b:'#ffb347'});const w=M('#fff3dc'),r=M('#ff8f7a');top(()=>{const g=G(0,.5,0,head);B(.8,r,0,.06,-.02,g,1.02,.72,1);for(let i=0;i<9;i++){const a=(i-4)*.42;B(.1,w,sin(a)*.82,.12,cos(a)*.8-.02,g,1,1,.7)}const t=add(new T.TorusGeometry(.8,.13,seg(12),seg(44)),w,0,-.04,-.02,g);t.rotation.x=PI/2;B(.21,w,0,.72,0,g)});wear(()=>{for(let i=0;i<14;i++){const a=i/14*2*PI,p=at('b',a,-.1+(i%2)*.18,.0);dot('b',a,-.12+(i%2)*.2,.06,i%2?'#fff3dc':'#ff8f7a',1,1,.0,.4);void p}});X.o.arms.forEach(g=>{B(.19,r,g.s*.19,-.42,.06,g,1,1.05,1);B(.09,r,g.s*.05,-.36,.16,g);const t=add(new T.TorusGeometry(.15,.05,seg(8),seg(20)),w,g.s*.15,-.27,.05,g);t.rotation.x=PI/2})},{vox:['chick',.85],paw:'web',arm:'flip',pass:1});
 row('z93','Jingle','Deer','e',['#c98a5a','#4fae7a','#fff3df',[.95,1.02,.95],[.96,.88,.92],.9],()=>{A.deer({n:'#ff6f5e',h:'#8f623c'});const C=['#ff8f7a','#ffd45e','#7fe0b0','#6bcfe8'];top(()=>both(s=>{[[.4,.96,.05],[.43,1.42,.05],[.66,1.18,.12],[.28,1.38,.12],[.33,.82,.05]].forEach(([x,y,z],i)=>B(.085,glow(C[(i+(s>0?1:0))%4],.6),s*x,y,z+.03,head))}));wear(()=>{const t=add(new T.TorusGeometry(.5,.1,seg(12),seg(44)),M('#ff7f6e'),0,1.02*bh,.03,me);t.rotation.x=PI/2;for(let i=0;i<5;i++){const a=(i-2)*.5;B(.1,shiny('#ffc445'),sin(a)*.6,.88*bh,cos(a)*.56,me)}})},{vox:['bunny',.75],...hoof,pass:1});
 row('z94','Avalanche','Yak','l',['#d5ecf6','#ff8f5a','#f6fbfd',[1.18,1,1.12],[1.04,.9,.95],1.12],()=>{const a='#eaf7fc',b='#a5d8ee',hn=shiny('#7fc4e4');ears([.98,.08,-.05,1.5],sideEar(.17,fur,'#ffc4b8',1.7));top(()=>{both(s=>horn([[s*.62,.5,0],[s*1.12,.62,.02],[s*1.32,1.0,.06],[s*1.18,1.32,.1]],.17,hn,head));for(let i=0;i<9;i++){const q=(i-4)*.3;cone(.2,.62,i%2?a:b,sin(q)*.62,.72-Math.abs(i-4)*.05,.42,head,.15).rotation.set(1.05,0,-q*.9)}});for(const e of[.2,-.35])ringOf(12,(q,i)=>{if(q<1.15||q>2*PI-1.15)return;const p=at('h',q,e,-.02).p,c=cone(.22,.5,i%2?a:b,p.x,p.y,p.z,head,.15);c.rotation.set(PI*.86*cos(q),0,-PI*.86*sin(q))});snout(.33,'#ffe0cc',-.3,1.2,.75,.8);both(s=>B(.045,dark,s*.12,-.24,HZ+.12,head));mouth(-.36,.14);wear(()=>ringOf(16,(q,i)=>{const p=at('b',q,-.35,.03).p,c=cone(.17,.46,i%2?a:b,p.x,p.y,p.z,me,.15);c.rotation.set(PI*.94*cos(q),0,-PI*.94*sin(q))}));tube([[0,0,.08],[.08,-.05,-.2],[.2,-.2,-.3]],.07,fur,tail);B(.16,M(b),.24,-.3,-.32,tail,1,1.3,1)},{vox:['bear',.8],...hoof,fx:['snow',['#ffffff','#bfe9fb']],dance:'Snowslide stomp',pass:1});
 row('z95','Aurora','Dragon','m',['#8fdcec','#ffd45e','#f3fffb',[1.08,1.02,1.06],[1.02,.86,.93]],()=>{const gd=shiny('#ffdf7a'),C=['#7fe6d0','#8fd8f8','#ffb8c8','#ffe08a'].map(c=>glow(c,.35)),ic=M('#d8f8ff',{roughness:.1,emissive:Pals.col('#8fe4f8'),emissiveIntensity:.3});A.dragon({noHorn:1,sp:'#7fd8e8',b:'#fffbe8',wing:(g,s)=>{[[.98,.92,.62,.85],[1.14,.56,.62,.46],[1.12,.18,.56,.12],[.94,-.16,.46,-.22]].forEach(([x,y,r,a],i)=>{B(r,C[i],s*x*.62,y*.8,-i*.03,g,1.6,.5,.16).rotation.z=s*a;B(.09,ic,s*x*1.45,y*1.42,0,g)})}});top(()=>{both(s=>{horn([[s*.42,.66,-.02],[s*.66,1.02,-.1],[s*.6,1.5,-.3]],.15,ic,head);horn([[s*.7,.46,-.05],[s*1.02,.62,-.12],[s*1.16,.92,-.26]],.1,ic,head)});const s0=add(shape('star',.2),gd,0,.86,.36,head);s0.scale.setScalar(.2);s0.rotation.x=-.35});for(const [a,e,r] of[[.5,.75,.05],[-.6,.85,.06],[1.2,.5,.05],[-1.3,.4,.06],[2,.6,.05],[-2.1,.4,.05]])dot('h',a,e,r,C[Math.abs(Math.round(a*3))%4],1,1,.01,.6)},{vox:['lion',.9],...claw,claw:'#fff6d0',fx:['spark',['#a8f0e0','#a9e4fa','#ffd0da','#fff0b0']],dance:'Northern lights',world:'sun',pass:1});

 // ==== the new animals. build.py puts this file inside zoo.js, so it uses the same tools ====
 const back=f=>rear(()=>f(G(0,.78*bh,-.56*bd,me))),onTop=(f,y=.66,z=0)=>top(()=>f(G(0,y,z,head))),belly=(f,y=.66)=>wear(()=>f(G(0,y*bh,(Math.sqrt(Math.max(.05,1-((y-.63)/.63)**2))*.58+.03)*bd,me))),hand=(s,f,y=-.42)=>wear(()=>{const g=X.o.arms[s>0?1:0];f(G(s*.17,y,.16,g))});
 const cyl=(a,b,h,m,x,y,z,to,n=26)=>add(new T.CylinderGeometry(a,b,h,seg(n)),M(m),x,y,z,to),hoop=(r,w,m,x,y,z,to,rx=PI/2)=>{const o=add(new T.TorusGeometry(r,w,seg(10),seg(34)),M(m),x,y,z,to);o.rotation.x=rx;return o},bx=(w,h,d,m,x,y,z,to)=>add(new T.BoxGeometry(w,h,d),M(m),x,y,z,to);
 const spots=(cs,n=9,r=.08,w='h',mn=.7)=>{for(let i=0;i<n;i++){const a=(i*2.4+.5)%(2*PI),e=w==='h'?.05+(i*37%10)/10*1.05:-.5+(i*37%10)/10;if((a<mn||a>2*PI-mn)&&e<.62)continue;dot(w,a,e,r*(.75+(i%3)*.22),Array.isArray(cs)?cs[i%cs.length]:cs,1,1,-.005,.4)}};
 // little things to wear and carry
 const shellFan=(g,m,k=1,x=0,y=0,z=0)=>{const q=G(x,y,z,g);q.scale.setScalar(k);for(let i=0;i<5;i++){const a=(i-2)*.4;B(.15,M(m),sin(a)*.17,cos(a)*.15,0,q,.62,1.7,.5).rotation.z=-a}B(.09,M(m),0,-.09,0,q,1.5,.7,.7);return q},coral=(g,m,k=1,x=0,y=0,z=0)=>{const q=G(x,y,z,g);q.scale.setScalar(k);tube([[0,0,0],[.03,.3,0],[0,.62,0]],.07,m,q);both(s=>{tube([[0,.18,0],[s*.2,.34,.02],[s*.22,.56,.02]],.055,m,q);tube([[0,.4,0],[s*-.12,.52,.04],[s*-.13,.7,.05]],.045,m,q)});return q},pearl=(g,r,x,y,z)=>B(r,M('#fff6ea',{roughness:.12}),x,y,z,g);
 const mush=(g,m,k=1,x=0,y=0,z=0,rz=0)=>{const q=G(x,y,z,g);q.scale.setScalar(k);q.rotation.z=rz;cyl(.09,.12,.3,'#fff0d8',0,.12,0,q,14);B(.27,M(m),0,.27,0,q,1,.62,1);for(const[a,e]of[[.4,.8],[2.4,.7],[4.4,.75],[0,1.57]])B(.045,M('#fff6e4'),sin(a)*cos(e)*.26,.27+sin(e)*.165,cos(a)*cos(e)*.26,q);return q},berry=(g,m,r,x,y,z)=>{B(r,M(m,{roughness:.3}),x,y,z,g);return B(r*.3,M('#fff0e0'),x-r*.35,y+r*.45,z+r*.7,g)},sprig=(g,m,n,k=1,x=0,y=0,z=0,rz=0)=>{const q=G(x,y,z,g);q.rotation.z=rz;q.scale.setScalar(k);tube([[0,0,0],[.02,.3,0],[.06,.62,0]],.025,m,q);for(let i=0;i<n;i++)leaf(q,(i%2?1:-1)*.11+.03,.14+i*.1,0,.12,m,i%2?-.9:.9);return q};
 const planet=(g,r,c,rc,x=0,y=0,z=0,rz=.35)=>{const q=G(x,y,z,g);q.rotation.z=rz;B(r,M(c),0,0,0,q);if(rc)hoop(r*1.5,r*.13,rc,0,0,0,q).scale.y=1;return q},ant=(s,c,h=.55,x=.3,tipR=.11)=>{tube([[s*x,.72,.04],[s*(x+.12),.72+h*.6,.05],[s*(x+.1+h*.18),.72+h,.1]],.04,fur,head);B(tipR,glow(c,.5),s*(x+.1+h*.18),.76+h,.1,head)},dome=c=>{if(!big&&!ph)B(1.27,M(c||'#c8f0fa',{transparent:true,opacity:.28,roughness:.05,depthWrite:false}),0,0,0,head,1.02,.93,1.01)},suit=(c,t,b)=>wear(()=>{B(.655,M(c),0,.6*bh,0,me,bw,.94*bh,.955*bd);hoop(.61,.075,t,0,.42*bh,0,me).scale.set(bw,bd*.95,1);hoop(.52,.12,t,0,1.0*bh,.02,me).scale.set(Math.sqrt(bw),Math.sqrt(bd),1);if(b)belly(b,.66)}),panel=(c,ls)=>g=>{const p=bx(.46,.3,.08,c,0,0,.0,g);ls.forEach((q,i)=>B(.05,glow(q,.5),(i-(ls.length-1)/2)*.13,.02,.06,g));void p},pack=(c,t,fl)=>back(g=>{both(s=>{cyl(.2,.2,.62,c,s*.24,.05,-.12,g,20);B(.2,M(c),s*.24,.36,-.12,g);cyl(.1,.17,.16,t,s*.24,-.34,-.12,g,18);if(fl)for(let i=0;i<2;i++)cone(.13-i*.05,.34-i*.1,glow(i?'#fff0a0':fl,.7),s*.24,-.42,-.12+i*.04,g,.15).rotation.x=PI});bx(.34,.34,.14,t,0,.05,-.06,g)});
 const cream=(g,m,k=1,x=0,y=0,z=0)=>{const q=G(x,y,z,g);q.scale.setScalar(k);[[.4,0],[.32,.19],[.22,.36],[.12,.5]].forEach(([r,h],i)=>{ringOf(8-i,a=>B(r*.42,M(m),sin(a+i*.4)*r*.72,h,cos(a+i*.4)*r*.72,q,1,.95,1));B(r*.8,M(m),0,h,0,q,1,.6,1)});cone(.08,.2,m,0,.58,0,q,.2);return q},cherry=(g,k,x,y,z)=>{const q=G(x,y,z,g);q.scale.setScalar(k);B(.16,M('#f0505a',{roughness:.2}),0,0,0,q);tube([[0,.14,0],[.03,.3,0],[.12,.42,0]],.018,'#7a9a4a',q);B(.035,M('#ffe3e0'),-.06,.07,.13,q);return q},sprink=(g,n,R,y0,h,cs=['#ff7f8e','#ffd45e','#4cc8dc','#7fd07a'])=>{for(let i=0;i<n;i++){const a=i*2.4,y=y0+(i*7%n)/n*h,r=R*Math.sqrt(Math.max(.05,1-((y-y0)/(h*1.15))**2)),b=B(.05,M(cs[i%cs.length]),sin(a)*r,y,cos(a)*r,g,.6,1.6,.6);b.rotation.set(a,0,a*1.7)}},cookie=(g,r,x,y,z,c='#d99a5a')=>{const q=G(x,y,z,g),b=cyl(r,r,r*.32,c,0,0,0,q);b.rotation.x=PI/2;for(let i=0;i<6;i++)B(r*.16,M('#6b3f2a'),cos(i*2.4)*r*(.25+i*.1),sin(i*2.4)*r*(.25+i*.1),r*.16,q,1,1,.6);return q},donut=(g,r,c,x,y,z,b='#e0a566')=>{const q=G(x,y,z,g);add(new T.TorusGeometry(r,r*.48,seg(14),seg(34)),M(b),0,0,0,q);const i=add(new T.TorusGeometry(r,r*.44,seg(14),seg(34)),M(c,{roughness:.3}),0,0,r*.1,q);void i;for(let j=0;j<12;j++){const a=j*.524,l=B(r*.11,M(['#fff6ea','#ffd45e','#4cc8dc','#7fd07a'][j%4]),cos(a)*r*(1+(j%3-1)*.2),sin(a)*r*(1+(j%3-1)*.2),r*.53,q,.5,1.4,.5);l.rotation.z=a*3}return q};
 const boneOf=(g,k,x,y,z,rz=0,m='#fff3df')=>{const q=G(x,y,z,g);q.rotation.z=rz;q.scale.setScalar(k);cyl(.07,.07,.5,m,0,0,0,q,14);both(s=>both(e=>B(.1,M(m),e*.075,s*.27,0,q)));return q},eggHat=(m,sp)=>onTop(g=>{const c=M(m,{side:T.DoubleSide}),s=add(new T.SphereGeometry(.86,seg(30),seg(14),0,2*PI,0,PI*.42),c,0,-.22,-.02,g);s.scale.set(1.12*kx,1.05,1);ringOf(10,(a,i)=>{const p=cone(.17,.26+(i%2)*.08,m,sin(a)*.86*kx,.02,cos(a)*.79-.02,g,.12);p.rotation.set(PI-cos(a)*.18,0,sin(a)*.18);p.scale.z=.5});if(sp)for(const[a,e,r]of[[.3,.75,.12],[2,.8,.13],[4.2,.7,.12],[5.4,.9,.1]])B(r,M(sp),sin(a)*cos(e)*.93*kx,-.22+sin(e)*.89,cos(a)*cos(e)*.85,g,1,.6,1)}),vine=(c,l,n=9,R=.6,y=.95)=>wear(()=>ringOf(n,(a,i)=>{const q=leaf(me,sin(a)*R*Math.sqrt(bw),y*bh,cos(a)*R*Math.sqrt(bd),.15,i%2?c:l,0,a);q.rotation.x=.9})),gem=(g,r,h,c,x,y,z,rx=0,rz=0)=>{const q=G(x,y,z,g);q.rotation.set(rx,0,rz);const m=glow(c,.3);add(new T.ConeGeometry(r,h,6),m,0,h*.5+r*.5,0,q);add(new T.CylinderGeometry(r,r*.75,r,6),m,0,0,0,q);return q};

 Object.assign(A,{
  capybara(o={}){const m=M(o.m||'#8f5f3e');ears([.62,.62,-.05,.4],roundEar(.17,fur,o.i||'#7a4a34',.7));B(.42,m,0,-.36,HZ-.17,head,1.02,.8,1.02);B(.18,M(o.n||'#5f3f30'),0,-.18,HZ+.14,head,1.35,.6,.62);both(s=>B(.032,dark,s*.1,-.17,HZ+.255,head,1,.8,.6));mouth(-.46,.32,1.05,dark);buck(.04,-.56);if(!big)for(let i=0;i<5;i++)B(.11,m,(i-2)*.13,HY-.02-Math.abs(i-2)*.02,.12,head,.8,1.4,.9).rotation.x=-.4;B(.1,fur,0,-.02,-.02,tail)},
  seal(o={}){const w=o.w||'#fff6ea';both(s=>{B(.25,M(w),s*.17,-.31,HZ-.1,head,1.05,.85,.85);for(let i=0;i<3;i++)B(.022,dark,s*(.16+i*.07),-.3-(i%2)*.06,HZ+.1-i*.04,head);B(.07,M(w),...face(s*.3,.28,.0),head,1,.7,.5);[[-.27,.12],[-.36,-.08]].forEach(([y,r])=>{const k=B(.16,M('#fffaf0'),s*.56,y,HZ-.14,head,1,.06,.06);k.rotation.set(0,-s*.55,s*r)})});nose(dark,-.18,.1,.085,1.3,.85);mouth(-.36,.13);both(s=>dot('h',s*1.62,.02,.05,o.e||'#5f7f92',1,1,-.005,.4));const t=G(0,-.12,-.05,tail);B(.24,fur,0,.02,-.1,t,1,.75,1.5);both(s=>{const f=B(.25,fur,s*.2,-.06,-.5,t,.62,.28,1.5);f.rotation.y=-s*.45})},
  duck(o={}){const c=o.b||'#ffa23a',z=HZ+.12;B(.32,M(c),0,-.23,z,head,1.18,.3,1.02);B(.25,M(o.b2||'#f08a2e'),0,-.33,z-.05,head,1.12,.26,.95);both(s=>{B(.028,M('#a8602a'),s*.09,-.15,z+.16,head);B(.05,M(c),s*.33,-.24,z-.12,head)});if(!big)[[-.02,.0,.34,.1],[.09,-.35,.26,.08],[-.12,.35,.24,.08]].forEach(([x,r,h,w])=>horn([[x,.8,.0],[x+.04,.8+h*.7,-.06],[x+.14,.84+h,-.1]],w,fur,head));for(const[y,z1,r]of[[.02,-.06,.2],[.16,-.2,.14],[.32,-.22,.09]])B(r,fur,0,y,z1,tail,1,.85,1.2)},
  hamster(o={}){const w=o.w||'#fff6e6',st=o.st;ears([.6,.62,.02,.42],roundEar(.23,fur,'#ffc0b4',.55));both(s=>{B(.44,M(w),s*.48,-.33,.44,head,1.06,.9,.95);B(.2,M(w),s*.13,-.3,HZ-.1,head,1,.85,.7)});if(st)line('h',[[0,1.75],[0,.62]],.12,st,-.6);B(.055,pink,0,-.19,HZ+.05,head,1.25,.85,.8);mouth(-.29,.13,.8);buck(.042,-.39);both(s=>[[-.25,.12],[-.34,-.05]].forEach(([y,r])=>{const k=B(.13,dark,s*.98,y,.52,head,1,.06,.06);k.rotation.set(0,-s*.5,s*r)}));stub(.09,'#ffc0b4')},
  babydragon(o={}){const sp=o.sp||'#ffb155';top(()=>both(s=>{cone(.15,.3,o.h||'#fff0c8',s*.42,.72,.05,head,.45).rotation.z=-s*.25}));ears([.98,.1,-.02,1.3],(g,s)=>{for(let i=0;i<3;i++){const q=B(.13,i===1?fur:M(sp),s*(i-1)*.1,.18+(i===1?.08:0),0,g,.6,1.6,.35);q.rotation.z=-s*(i-1)*.4}});snout(.33,o.m||fur,-.29,1.25,.72,.75,-.12);both(s=>{B(.035,dark,s*.11,-.17,HZ+.1,head)});grin(.13,-.31,.15,.024);{const f=cone(.045,.12,'#fffdf6',.11,-.4,HZ+.12,head,.2);f.rotation.x=PI}[['h',1.5,.15],['h',1.05,.17],['h',.55,.15],['b',.35,.13],['b',-.05,.1]].forEach(([w,e,r])=>{if(big&&w==='h'&&e>.8)return;const p=at(w,PI,e,-.02).p;B(r,M(sp),p.x,p.y,p.z,on(w),.7,1,1)});for(let i=0;i<3;i++)wear(()=>B(.27,M(o.b||'#fff0c0'),0,(.86-i*.2)*bh,(.38+[.05,.12,.12][i])*bd,me,[.8,1,.9][i],.36,.5));wings(o.wing||batWing(o.w||'#ffd08a',fur,.62),.8,.22,-.44);tube([[0,.02,.1],[.05,-.12,-.22],[.16,-.12,-.46],[.26,.04,-.56]],.12,fur,tail);const h=add(shape('heart',.08),M(sp),.3,.2,-.6,tail);h.scale.setScalar(.17);h.rotation.set(0,-.5,-.2)},
  longneck(o={}){const c=o.c||'#ffd98a';B(.3,fur,0,.32,HZ-.3,head,1.1,.8,.8);snout(.33,fur,-.3,1.15,.72,.8,-.13);both(s=>B(.035,dark,s*.11,-.18,HZ+.08,head));grin(.17,-.3,.16,.025);both(s=>dot('h',s*1.3,.5,.1,c,1,1,-.005,.4));for(let i=0;i<4;i++){const y=1.28*bh+i*.22;B(.1,M(c),0,y,-.3+i*.02,me,.8,1,.8)}for(const e of[.4,-.05])both(s=>dot('b',s*2.4,e,.12,c,1,1,-.005,.4));if(!big)for(let i=0;i<3;i++)B(.1,M(c),0,.86-i*.1,-.12-i*.26,head,.7,.9,1);taper([[0,.02,.14],[.02,-.14,-.36],[.16,-.26,-.78],[.46,-.24,-1.08],[.72,-.06,-1.16]],u=>.3*(1-u*.8),fur,tail,30);B(.065,fur,.72,-.06,-1.16,tail)},
  ptero(o={}){const c=o.c||'#ff8f6a',z=HZ-.08;top(()=>{taper([[0,.62,.1],[0,.98,-.34],[0,1.12,-.82],[0,1.06,-1.16]],u=>.2*(1-u*.88),c,head)});taper([[0,-.16,z-.1],[0,-.2,z+.36],[0,-.3,z+.78]],u=>.2*(1-u*.86),o.b||'#ffcf7a',head);taper([[0,-.3,z-.06],[0,-.36,z+.28],[0,-.4,z+.56]],u=>.13*(1-u*.8),o.b2||'#f0b05e',head);both(s=>{B(.03,dark,s*.09,-.09,z+.24,head);dot('h',s*1.5,.1,.08,c,1,1,-.005,.4)});wings((g,s)=>{const p=[[0,.16],[.5,.52],[1.2,.62],[1.02,.2],[.72,-.12],[.4,-.34],[.04,-.3]].map(([x,y])=>[s*x,y]);cut(s<0?p.reverse():p,.03,o.w||c,g,true).position.z=-.03;tube([[0,.16,0],[s*.5,.52,.02],[s*1.2,.62,0]],.06,fur,g);for(let i=0;i<3;i++){const q=cone(.035,.12,'#fff3d8',s*(.46+i*.07),.56,.03,g,.3);q.rotation.z=-s*.2}},.86,.2,-.4);cone(.1,.32,fur,0,-.06,-.06,tail,.2).rotation.x=-1.9},
  ankylo(o={}){const a=o.a||'#c98f5e',b=o.b||'#ffe0a8';if(!big)for(let r=0;r<3;r++)ringOf([1,7,11][r],(q,i)=>{if(r&&(q<.75||q>2*PI-.75)&&r>1)return;const p=at('h',q,[1.57,1.12,.68][r],-.04).p;B(r?.17:.2,M((i+r)%2?a:b),p.x,p.y,p.z,head,1,.72,1)},r*.4);both(s=>{horn([[s*(HX-.12),.28,-.12],[s*(HX+.22),.4,-.16],[s*(HX+.38),.62,-.2]],.14,b,head);horn([[s*(HX-.14),-.12,-.14],[s*(HX+.18),-.14,-.18],[s*(HX+.36),.02,-.22]],.11,b,head)});snout(.34,fur,-.3,1.2,.7,.75,-.13);both(s=>B(.035,dark,s*.12,-.2,HZ+.1,head));mouth(-.37,.13);if(!o.bareShell)rear(()=>{B(.74,M(a),0,.66*bh,-.24,me,bw,.95*bh,.72);for(let r=0;r<3;r++)for(let i=0;i<4-r%2;i++){const x=(i-(3-r%2)/2)*.32,y=(.38+r*.28)*bh;cone(.11,.24,b,x*bw,y,-.24-.51*Math.sqrt(Math.max(.1,1-(x/.76)**2)),me,.25).rotation.x=-PI/2}});tube([[0,.0,.1],[.04,-.12,-.3],[.18,-.14,-.62],[.36,.02,-.78]],.13,fur,tail);B(.26,M(a),.42,.1,-.84,tail,1.1,.9,1);both(s=>B(.13,M(b),.42+s*.22,.14,-.84,tail))},
  parasaur(o={}){const c=o.c||'#ff9f5e',c2=o.c2||'#ffe08a';top(()=>{taper([[0,.5,.42],[0,.92,.1],[0,1.24,-.44],[0,1.3,-1.02]],u=>.22*(.8+.35*sin(PI*u))*(1-u*.35),c,head,30);B(.12,M(c),0,1.3,-1.03,head);for(let i=0;i<3;i++){const t=hoop(.225-i*.012,.04,c2,0,[1.0,1.18,1.28][i],[-.05,-.36,-.72][i],head,0);t.rotation.x=[.95,.45,.12][i]}});B(.36,fur,0,-.28,HZ-.14,head,1.05,.62,.92);B(.33,M(o.b||'#ffd9a0'),0,-.3,HZ+.06,head,1.12,.42,.72);both(s=>B(.032,dark,s*.11,-.18,HZ+.2,head));mouth(-.41,.27);both(s=>{for(const e of[.4,.05,-.3])line('b',[[s*2.75,e],[s*1.7,e-.05]],.05,c)});thickTail(fur,.27,1.15)},
  raptor(o={}){const c=o.c||['#ff7f5e','#ffd45e','#4cc8dc'],z=HZ-.05;top(()=>{for(let i=0;i<5;i++){const l=B(.13,M(c[i%c.length]),(i-2)*.13,.98-Math.abs(i-2)*.05,-.12-Math.abs(i-2)*.03,head,.62,2.3,.35);l.rotation.set(-.55,0,-(i-2)*.24)}});taper([[0,-.22,z-.3],[0,-.24,z+.1],[0,-.28,z+.42]],u=>.36*(1-u*.42),fur,head);B(.2,fur,0,-.28,z+.42,head,1.02,.92,.8);both(s=>{B(.03,dark,s*.09,-.17,z+.56,head);for(let i=0;i<2;i++)cone(.035,.09,'#fffdf6',s*(.12+i*.05),-.42,z+.44-i*.14,head,.2).rotation.x=PI});grin(.13,-.3,z-face(0,-.3)[2]+.55,.022);both(s=>{for(const e of[.3,-.1])line('h',[[s*1.9,e+.1],[s*1.25,e]],.05,o.st||c[0])});X.o.arms.forEach(g=>{for(let i=0;i<3;i++)B(.1,M(c[i%c.length]),g.s*(.24+i*.03),-.2-i*.1,-.04-i*.04,g,.5,1.5,.8).rotation.z=g.s*.6});longTail(fur,.12,o.st||c[0]);for(let i=0;i<3;i++)B(.11,M(c[i%c.length]),.42+(i-1)*.1,.78,-.2,tail,.6,2,.4).rotation.z=-(i-1)*.4},
  spino(o={}){const c=o.c||'#ff8f6e',c2=o.c2||'#ffd98a',z=HZ-.1;taper([[0,-.26,z-.2],[0,-.28,z+.24],[0,-.3,z+.58]],u=>.33*(1-u*.38),fur,head);B(.21,fur,0,-.3,z+.57,head,1.05,.85,.8);both(s=>{B(.032,dark,s*.09,-.18,z+.68,head);for(let i=0;i<3;i++)cone(.035,.1,'#fffdf6',s*(.15+i*.03),-.42,z+.56-i*.15,head,.2).rotation.x=PI});top(()=>{const f=cut([[-.3,0],[-.34,.3],[-.08,.5],[.2,.36],[.32,0]],.05,c,head);f.rotation.y=PI/2;f.position.set(-.025,.76,-.05)});rear(()=>{const g=G(0,.34*bh,-.4*bd,me),q=G(-.035,0,0,g);q.rotation.y=PI/2;cut([[0,-.2],[.62,-.1],[.95,.35],[.86,.95],[.42,1.28],[-.1,1.12],[-.16,.3]],.07,c,q);for(let i=0;i<4;i++)both(s=>taper([[s*.075,.1,-.1-i*.12],[s*.08,.6+i*.04,-.2-i*.14],[s*.075,1.02-Math.abs(i-1.2)*.16,-.18-i*.19]],u=>.04*(1-u*.5),c2,g))});thickTail(fur,.28,1.2)},
  pachy(o={}){const c=o.c||'#ffb98a',b=o.b||'#fff0c8';top(()=>{B(.66,M(c,{roughness:.4}),0,.5,.02,head,1.06,.78,1.0);ringOf(13,(a,i)=>{const p=at('h',a,.36,.0).p;B(.1+(i%2)*.03,M(b),p.x,p.y+.06,p.z,head)})});B(.29,fur,0,-.3,HZ-.08,head,1,.72,.85);cone(.16,.2,b,0,-.28,HZ+.1,head,.5).rotation.x=PI/2+.35;both(s=>{B(.03,dark,s*.09,-.19,HZ+.1,head);for(const e of[.35,-.1])dot('b',s*2.3,e,.1,c,1,1,-.005,.4)});mouth(-.42,.13,.9);thickTail(fur,.25,1)},
  mammoth(o={}){const h=o.h||'#8a5a3e',t=o.t||'#fff3d8';ears([.98,.18,-.1,1.2],(g,s)=>{B(.32,fur,0,.24,0,g,1,1.15,.34);B(.2,M('#ffc4b0'),0,.22,.09,g,1,1.1,.25);for(let i=0;i<3;i++)cone(.1,.26,h,s*(i-1)*.14,.46,0,g,.2)});taper([[0,-.1,HZ-.2],[0,-.3,HZ+.22],[0,-.58,HZ+.3],[.02,-.78,HZ+.44],[.06,-.7,HZ+.62]],u=>.23*(1-u*.5),fur,head,30);for(let i=0;i<3;i++){const r=hoop(.2-i*.02,.026,h,0,-.36-i*.13,HZ+.24+i*.02,head,PI/2-.3);void r}both(s=>horn([[s*.3,-.42,HZ-.2],[s*.46,-.68,HZ+.16],[s*.52,-.6,HZ+.52],[s*.4,-.32,HZ+.66]],.11,t,head));top(()=>{for(let i=0;i<9;i++){const q=(i-4)*.34;cone(.17,.5,h,sin(q)*.5,.92-Math.abs(i-4)*.05,.16,head,.18).rotation.set(.75,0,-q*.9)}B(.4,M(h),0,.74,-.08,head,1.1,.62,1)});wear(()=>ringOf(15,(q,i)=>{const p=at('b',q,-.32,.02).p,c=cone(.16,.4,i%2?h:o.h2||'#9c6a4a',p.x,p.y,p.z,me,.18);c.rotation.set(PI*.94*cos(q),0,-PI*.94*sin(q))}));tube([[0,0,.06],[.05,-.06,-.16],[.12,-.24,-.22]],.05,fur,tail);B(.1,M(h),.13,-.3,-.22,tail,1,1.4,1)},
  seahorse(o={}){const c=o.c||'#ffe08a';taper([[0,-.2,HZ-.2],[0,-.24,HZ+.16],[0,-.25,HZ+.42]],u=>.19*(1-u*.42)+(u>.88?.05:0),fur,head);B(.09,M('#b5565a'),0,-.25,HZ+.42,head,1,1,.5);top(()=>{[[0,.55,0],[.2,.42,.35],[-.2,.42,-.35]].forEach(([x,h,r])=>{const p=cone(.15,h,c,x,.8,.05,head,.3);p.rotation.z=-r;B(.07,M(c),x+sin(r)*h,.8+cos(r)*h,.05,head)});for(let i=0;i<3;i++)B(.14,M(c),0,.74-i*.3,-.52-i*.18,head,.5,1,1)});ears([1.0,.06,-.06,1.35],(g,s)=>{for(let i=0;i<4;i++){const a=(i-1.5)*.36;B(.12,M(i%2?c:o.f||'#ffd0c0'),sin(a)*.2,.16+cos(a)*.1,0,g,.5,1.7,.3).rotation.z=-a}});wear(()=>{for(let i=0;i<4;i++){const y=.28+i*.2,k=Math.sqrt(1-((y-.63)/.63)**2);hoop(.63*k,.035,c,0,y*bh,0,me).scale.set(bw,bd*.95,1)}});{const p=[];for(let i=0;i<=16;i++){const u=i/16,a=-.6-u*6.6,r=.34*(1-u*.72);p.push([.06,-.2+sin(a)*r,-.36+cos(a)*r])}taper([[0,.06,.14],...p],u=>.17*(1-u*.72),fur,tail,40)}rear(()=>{const f=G(0,.8*bh,-.52*bd,me);for(let i=0;i<4;i++){const a=(i-1.5)*.42;B(.16,M(o.f||'#ffd0c0'),0,cos(a)*.1+sin(-a)*.22,-.16-cos(a)*.1,f,.24,.8,1.5).rotation.x=a}})},
  narwhal(o={}){const w=M(o.w||'#f6faf6'),h=shiny(o.h||'#fff0c4');B(.68,w,0,-.48,HZ-.62,head,1.28,.72,1.0);grin(.2,-.34,.05,.027);const g=G(0,.42,HZ-.12,head);g.rotation.x=1.02;top(()=>{horn([[0,-.1,0],[0,.5,0],[0,1.12,0]],.12,h,g);for(let i=0;i<6;i++){const t=hoop(.115-i*.013,.022,o.hr||'#ffd08a',0,.1+i*.14,0,g);t.rotation.x=PI/2+.3}});for(const[a,e,r]of[[.9,.7,.08],[-.8,.8,.1],[1.7,.5,.09],[-1.8,.45,.07],[2.6,.6,.1],[-2.6,.3,.08],[1.3,1.1,.06]])dot('h',a,e,r,o.s||'#7f9fb4',1.2,1,-.01,.35);const t=G(0,-.05,-.12,tail);tube([[0,0,.14],[0,.02,-.2],[0,.18,-.4]],.15,fur,t);both(s=>{const f=B(.25,fur,s*.24,.26,-.46,t,1.35,.3,.8);f.rotation.set(-.3,-s*.4,s*.3)})},
  ray(o={}){const w=o.w||'#f7f3ea';B(.5,M(w),0,-.46,HZ-.42,head,1.3,.6,.95);grin(.22,-.3,.03,.027);both(s=>{const p=[[0,.36],[.5,.42],[1.06,.12],[1.3,-.3],[.9,-.24],[.46,-.38],[0,-.42]].map(([x,y])=>[s*x,y]);const g=G(s*.74*kx,-.02,-.12,head);g.rotation.set(-.2,s*.2,-s*.05);const f=cut(s<0?p.reverse():p,.1,fur,g);f.position.z=-.05;const q=cut((s<0?p:p).map(([x,y])=>[x*.7,y*.65]),.03,o.f||'#a8d8ec',g);q.position.z=.06});top(()=>both(s=>horn([[s*.4,.62,.3],[s*.5,.86,.5],[s*.42,1.0,.72]],.13,fur,head)));spots(o.s||'#d8f0f8',10,.07);wear(()=>both(s=>{for(let i=0;i<3;i++)line('b',[[s*.28,.2-i*.24],[s*.55,.16-i*.24]],.03,o.f||'#a8d8ec')}));taper([[0,0,.12],[.04,-.12,-.4],[.2,-.14,-.9],[.46,.1,-1.3]],u=>.12*(1-u*.8),fur,tail,30)},
  lobster(o={}){const c=o.c||'#ffb08a';top(()=>both(s=>{tube([[s*.3,.7,.34],[s*.62,1.2,.3],[s*1.05,1.4,.02],[s*1.4,1.2,-.4]],.035,o.t||fur,head);tube([[s*.2,.76,.34],[s*.3,1.05,.44]],.045,fur,head);B(.08,M(c),s*.31,1.1,.45,head)}));cone(.12,.34,fur,0,.62,.52,head,.25).rotation.x=.9;mouth(-.28,.03,1);both(s=>{B(.1,M(c),s*.16,-.4,face(0,-.4)[2],head,1,.6,.6);for(let i=0;i<3;i++)tube([[s*.5*bw,.5-i*.13,-.05-i*.12],[s*.86*bw,.44-i*.12,-.05-i*.14],[s*.96*bw,.14-i*.03,-.02-i*.16]],.055,fur,me)});for(let i=0;i<4;i++)B(.3-i*.035,i%2?M(c):fur,0,.06-i*.1,-.02-i*.19,tail,1.15,.62,.62);for(let i=0;i<5;i++){const a=(i-2)*.42;B(.17,i%2?M(c):fur,sin(a)*.26,-.34,-.74-cos(a)*.12,tail,.62,.3,1.4).rotation.y=a+PI}},
  clownfish(o={}){const w=o.w||'#fffaf0',d=o.d||'#4a4650';const band=(z,r)=>{const k=Math.sqrt(1-(z/HZ)**2),t=add(new T.TorusGeometry(1,r,seg(10),seg(50)),M(w),0,0,z,head);t.scale.set(HX*k*.985,HY*k*.985,1.5);both(q=>{const e=add(new T.TorusGeometry(1,.025,seg(8),seg(50)),M(d),0,0,z+q*r*1.35,head),y=Math.sqrt(1-((z+q*r*1.35)/HZ)**2);e.scale.set(HX*y,HY*y,1.2)})};band(-.02,.1);const p=face(0,-.3);B(.06,M('#c9604a'),p[0],p[1],p[2]+.02,head,1.6,.8,.6);both(s=>B(.075,M(w),s*.1,-.32,p[2]-.01,head));wear(()=>{const t=hoop(.635,.1,w,0,.56*bh,0,me);t.scale.set(bw,bd*.94,1.1);both(q=>hoop(.628,.024,d,0,(.56+q*.13)*bh,0,me).scale.set(bw*.99,bd*.93,1))});top(()=>{const f=G(0,.72,-.05,head);for(let i=0;i<4;i++){const l=B(.2,fur,0,.12+sin(i*1.05)*.06,.22-i*.2,f,.3,1.1,.8);l.rotation.x=-.3-i*.15;B(.06,M(d),0,.32+sin(i*1.05)*.06,.16-i*.22,f,.6,.6,1.6)}});ears([1.0,-.1,-.1,1.5],(g,s)=>{for(let i=0;i<3;i++)B(.17,fur,(i-1)*.12,.2,0,g,.65,1.5,.35).rotation.z=-(i-1)*.4;B(.2,M(d),0,.4,-.02,g,1.2,.3,.25)});const t=G(0,.0,-.1,tail);for(let i=0;i<3;i++){const a=(i-1)*.55;B(.2,fur,0,sin(a)*.24,-.2-cos(a)*.1,t,.3,.7,1.6).rotation.x=a}B(.1,M(d),0,0,-.55,t,.4,3,.5)},
  badger(o={}){const w=o.w||'#fff6ea',d=o.d||'#4f4a54';ears([.62,.58,0,.35],(g,s)=>{B(.22,M(d),0,.04,0,g,1,1,.55);B(.14,M(w),0,.08,.08,g,1,1,.4)});B(.8,M(w),0,-.08,.21,head,1.0*HX,1.0*HY,.99*HZ);both(s=>{line('h',[[s*.58,1.2],[s*.46,.6],[s*.44,.1],[s*.36,-.34]],.17,d,-.55)});snout(.26,w,-.31,1,.75,.95);nose(dark,-.21,.22,.1);mouth(-.35,.17);wear(()=>{for(let i=0;i<4;i++)both(s=>{const c=cone(.12,.3,o.f||fur,s*(.16+i*.13)*bw,(.96-i*.07)*bh,.42*bd-i*.06,me,.2);c.rotation.x=PI-.35})});B(.2,fur,0,.02,-.1,tail,1,.9,1.4);B(.12,M(w),0,.04,-.34,tail)},
  mole(o={}){const p=o.p||'#ff9fa8';snout(.32,fur,-.26,1,.8,1.1,-.05);{const z=HZ+.28;B(.13,M(p),0,-.2,z,head,1.15,1,.9);for(let i=0;i<8;i++){const a=i/8*2*PI;B(.055,M(p),cos(a)*.17,-.2+sin(a)*.15,z-.02,head,1,1,1.2)}}mouth(-.42,.2,.9);both(s=>{for(const[y,r]of[[-.24,.2],[-.34,0]]){const w=B(.15,dark,s*.42,y,HZ+.02,head,1,.06,.06);w.rotation.set(0,-s*.6,s*r)}});if(!big)for(let i=0;i<3;i++)horn([[(i-1)*.08,.8,.1],[(i-1)*.16,1.02,.12],[(i-1)*.26,1.12,.18]],.05,fur,head);X.o.arms.forEach(g=>{B(.24,M(p),g.s*.18,-.42,.1,g,1.15,.9,.6);for(let i=0;i<4;i++){const c=cone(.05,.2,'#fff3dc',g.s*.18+(i-1.5)*.11,-.56,.14,g,.3);c.rotation.x=PI-.3}});tube([[0,0,.06],[.04,.04,-.14],[.12,.16,-.2]],.05,p,tail)},
  mushling(o={}){const c=o.c||'#ff7a66',s0=o.s||'#fff6e4';top(()=>{const g=G(0,.5,-.05,head);B(1.02,M(c),0,.02,0,g,1.24*kx,.72,1.2);cyl(1.1,.8,.12,o.u||'#ffe8cc',0,-.1,0,g,40).scale.x=1.06*kx;for(const[a,e,r]of[[.25,.55,.17],[-.6,.8,.13],[1.3,.6,.15],[2.4,.75,.17],[3.7,.5,.14],[4.7,.65,.16],[.9,1.15,.1]]){const p=B(r,M(s0),sin(a)*cos(e)*1.26*kx,.02+sin(e)*.73,cos(a)*cos(e)*1.22,g,1,1,.3);p.quaternion.setFromUnitVectors(FZ,V(sin(a)*cos(e)/1.26,sin(e)/.72,cos(a)*cos(e)/1.21).normalize())}});if(big)spots(c,8,.1);mouth(-.24,.03,1.2);both(s=>dot('h',s*.75,-.38,.05,o.f||'#ffb0a0',1,1,-.0,.4));wear(()=>{ringOf(12,(a,i)=>{const l=B(.16,M(o.k||'#ffe8cc'),sin(a)*.5*bw,.94*bh,cos(a)*.48*bd,me,.8,1.1,.5);l.rotation.y=a})});B(.08,M(s0),0,0,-.02,tail)},
  alien(o={}){const c=o.c||'#ffe066';ant(-1,c,.55);ant(1,c,.55);if(o.three)ant(0,c,.75,-.1);ears([1.04,.12,-.05,1.25],(g,s)=>{cone(.2,.6,fur,0,0,0,g,.12).scale.z=.5;cone(.12,.4,o.i||'#ffd0c0',0,.05,.08,g,.15).scale.z=.4});grin(.14,-.26,.03,.026);both(s=>dot('h',s*.16,.5,.05,o.d||c,1,1,-.0,.4));dot('h',0,.62,.07,o.d||c,1,1,-.0,.4);for(const[a,e,r]of[[1.5,.5,.09],[-1.6,.6,.07],[2.5,.3,.1],[-2.4,.1,.08],[PI,.8,.09]])dot('h',a,e,r,o.d||c,1,1,-.005,.4);belly(g=>{B(.15,glow(c,.45),0,-.06,0,g,1,1,.5);hoop(.2,.03,o.d||'#fff6d8',0,-.06,0,g,0)});taper([[0,0,.1],[.06,-.04,-.2],[.2,.12,-.42],[.16,.36,-.5]],u=>.11*(1-u*.6),fur,tail);B(.1,glow(c,.4),.15,.38,-.5,tail)},
  robot(o={}){const m=shiny(o.m||'#dfe8ec'),l=glow(o.l||'#6fe8f0',.6),a=shiny(o.a||'#ff9f5e');both(s=>{const g=G(s*(HX-.02),0,-.02,head),c=cyl(.26,.3,.18,a,0,0,0,g,24);c.rotation.z=PI/2;B(.13,l,s*.09,0,0,g,.5,1,1);tube([[s*.05,.2,0],[s*.1,.46,0]],.035,m,g);B(.07,a,s*.1,.52,0,g)});{const t=add(new T.TorusGeometry(1,.028,seg(8),seg(50)),m,0,.26,0,head);t.rotation.x=PI/2;t.scale.set(HX*.965,HZ*.965,1)}top(()=>{cyl(.2,.26,.14,a,0,HY,0,head,24);tube([[0,HY,0],[0,HY+.42,0]],.04,m,head);B(.13,l,0,HY+.5,0,head)});{const z=face(0,-.32)[2],g=G(0,-.32,z+.01,head);bx(.38,.16,.06,o.p||'#5f7480',0,0,0,g);for(let i=0;i<4;i++)bx(.045,.11,.03,l,(i-1.5)*.085,0,.03,g)}both(s=>{for(const[x,y]of[[.72,-.36],[.62,.44]])B(.04,m,...face(s*x*kx,y,.0),head,1,1,.5)});belly(g=>{B(.3,m,0,-.04,-.05,g,1.2,1,.35);[o.l||'#6fe8f0','#ffd45e','#ff8f7a'].forEach((c,i)=>B(.055,glow(c,.55),(i-1)*.15,.04,.06,g));bx(.3,.05,.03,o.p||'#5f7480',0,-.13,.05,g)});X.o.arms.forEach(g=>{hoop(.17,.05,a,g.s*.14,-.3,.05,g).rotation.set(PI/2,0,0)});tube([[0,.02,.06],[0,.06,-.2]],.06,m,tail);const w=cyl(.13,.13,.06,a,0,.08,-.26,tail,18);w.rotation.x=PI/2},
  moonhare(o={}){const i=o.i||'#ffd0c4';ears([.32,.66,-.12,.12],(g,s)=>{const k=big?.8:1;taper([[0,0,0],[s*.1,.6*k,-.06],[s*.26,1.05*k,-.36],[s*.36,1.12*k,-.8]],u=>.2*sin(PI*(.22+u*.72)),fur,g);taper([[s*.01,.14,.1],[s*.11,.58*k,.07],[s*.26,.96*k,-.2]],u=>.11*sin(PI*(.15+u*.8)),i,g)});nose(pink,-.2,.02,.06);mouth(-.3,.03);buck(.05,-.4);{const c=G(...face(0,.44,.0),head);c.rotation.x=-.5;const m=glow(o.c||'#ffe58a',.45),t=[];for(let j=0;j<=8;j++){const a=.7+j/8*4.9;t.push([cos(a)*.13,sin(a)*.13,0])}taper(t,u=>.05*sin(PI*(.06+u*.88)),m,c)}both(s=>B(.24,pale,s*.6*kx,-.34,.36,head,1,.8,.9));B(.27,pale,0,.02,-.12,tail)},
  corgi(o={}){const w=o.w||'#fff6e8';ears([.58,.56,0,.3],(g,s)=>{cone(.34,.74,fur,0,0,0,g,.34).scale.z=.5;cone(.21,.5,'#ffc9b8',0,.04,.12,g,.34).scale.z=.4});line('h',[[0,1.25],[0,.6],[0,.1]],.15,w,-.55);both(s=>B(.32,M(w),s*.5*kx,-.36,.4,head,1.05,.8,.95));snout(.29,w,-.3,1.05,.75,.95);nose(dark,-.19,.2,.09);mouth(-.34,.2);B(.09,M('#ff8f9c'),0,-.45,HZ+.1,head,.9,1.1,.5);wear(()=>{B(.36,M(w),0,.92*bh,.26*bd,me,1.1,.8,.8);both(s=>B(.27,fur,s*.2*bw,.34*bh,-.5*bd,me,1,1.05,.7))});B(.13,M(w),0,.06,-.06,tail,1.2,.9,1)},
  cat(o={}){const t=o.t;ears([.62,.52,0,.42],catEar(.36,.62,fur,o.i||'#ffc0b4'));catFace(o.m||'#fff6e8');if(t)both(s=>{line('h',[[s*.26,1.05],[s*.2,.6]],.05,t);for(const e of[.2,-.1])line('h',[[s*1.8,e+.05],[s*1.25,e]],.05,t)});if(t)line('h',[[0,1.15],[0,.55]],.055,t);longTail(fur,.1,t,o.tt||t)},
  phoenix(o={}){const c=o.c||['#ff7f4a','#ffb03f','#ffe27a'].map(q=>glow(q,.35));top(()=>{[[0,.75,0,.17],[.17,.55,.4,.14],[-.17,.55,-.4,.14],[.3,.36,.7,.1],[-.3,.36,-.7,.1]].forEach(([x,h,r,w],i)=>horn([[x*.7,.78,.02],[x+sin(r)*h*.5,.84+h*.6,-.04],[x+sin(r)*h*.7+.05,.86+h,-.2]],w,c[i%3],head))});beak(o.b||'#ffcf5c',.13,.13,.24,-.2,true);both(s=>{patch(s,.24,o.e||'#fff0c4',1,1.1,0,0)});wear(()=>ringOf(10,(a,i)=>{const q=leaf(me,sin(a)*.5*Math.sqrt(bw),.92*bh,cos(a)*.5*Math.sqrt(bd),.18,i%2?c[1]:c[0]);q.rotation.set(-.3*cos(a),0,.3*sin(a))}));wings((g,s)=>{feathers([c[0],c[1],c[0],c[2]],1.15)(g,s)});for(let i=0;i<5;i++){const x=(i-2)*.24;taper([[x*.2,0,.08],[x*.7,.16,-.4],[x*1.4,.5,-.78],[x*2.1,1.0-Math.abs(i-2)*.12,-.84]],u=>.15*sin(PI*(.12+u*.72)),c[i%3],tail,24);B(.09,c[2],x*2.1,1.0-Math.abs(i-2)*.12,-.84,tail,1,1.4,1)}}});
 const suitCoat=(c,t)=>{both(s=>{B(.47,M(c),s*.29*bw,.6*bh,.05*bd,me,.82*bw,1.1*bh,1.13*bd);for(let i=0;i<3;i++)B(.04,shiny(t),s*.13,(.82-i*.17)*bh,.6*bd,me)});hoop(.6,.06,'#5f4030',0,.42*bh,0,me).scale.set(bw*1.04,bd*1.02,1);const q=bx(.17,.14,.06,t,0,.42*bh,.64*bd,me);void q};

 // ==== the 120 skins of the five new boxes. R(box, name, recipe, rarity, [fur, scarf, tummy], look, extras) ====
 const KS={ // body, head, arm size, then paws and voice of every kind
  capybara:['Capybara',[1.14,.96,1.12],[1.02,.86,.98],1,{vox:['bear',1.1],paw:'nail'}],seal:['Seal',[1.12,.94,1.1],[1.06,.9,.94],1,{vox:['puppy',.75],paw:'flip',arm:'flip'}],duck:['Duck',[1.06,.94,1.06],[.98,.9,.92],1,{vox:['chick',.6],paw:'web',arm:'wing'}],hamster:['Hamster',[1.12,.9,1.08],[1.12,.9,.94],.82,{vox:['chick',1.15]}],
  babydragon:['Baby dragon',[1.12,.9,1.1],[1.12,.92,.95],.85,{vox:['fox',1.2],keepTail:1}],longneck:['Longneck',[1.18,1,1.18],[.86,.76,.86],1,{vox:['koala',.5],paw:'nail',neck:.72,keepTail:1}],ptero:['Pterodactyl',[.92,.96,.92],[.98,.84,.9],.95,{vox:['chick',.7],paw:'claw',arm:'claw'}],ankylo:['Ankylosaurus',[1.2,.94,1.16],[1.06,.82,.94],1,{vox:['pig',.5],paw:'nail',keepTail:1}],
  parasaur:['Parasaur',[1.06,1.02,1.06],[1,.86,.93],.95,{vox:['koala',1],paw:'nail',keepTail:1}],raptor:['Raptor',[.92,1.02,.94],[1,.82,.92],.88,{vox:['chick',.55],paw:'claw',arm:'claw',long:1}],spino:['Spinosaurus',[1.1,1.02,1.1],[1.02,.82,.93],.9,{vox:['lion',.7],paw:'claw',arm:'claw',keepTail:1}],pachy:['Pachy',[1.04,.98,1.04],[1,.86,.92],.95,{vox:['frog',.9],paw:'nail',keepTail:1}],mammoth:['Mammoth',[1.22,1.02,1.18],[1.04,.92,.95],1.1,{vox:['pig',.45],paw:'nail'}],
  seahorse:['Seahorse',[.9,1.02,.94],[.94,.9,.9],.8,{vox:['axo',1.3],paw:'none',arm:'flip',keepTail:1}],narwhal:['Narwhal',[1.16,.96,1.14],[1.14,.94,.99],1,{vox:['axo',.6],paw:'flip',arm:'flip',keepTail:1}],ray:['Manta ray',[1.02,.92,1],[1.18,.8,.94],.95,{vox:['axo',.7],paw:'flip',arm:'flip',long:1}],lobster:['Lobster',[1.04,1,1.02],[1.06,.86,.93],1.05,{vox:['frog',2],arm:'pinch',paw:'nail',keepTail:1}],clownfish:['Clownfish',[1.02,.94,1.02],[1.08,.96,.98],.85,{vox:['axo',1.6],paw:'flip',arm:'flip',keepTail:1}],
  badger:['Badger',[1.12,.98,1.08],[1.06,.84,.93],1.1,{vox:['bear',1.2],paw:'claw',arm:'claw'}],mole:['Mole',[1.1,.88,1.06],[1,.84,.92],1.1,{vox:['pig',1.6],paw:'paw'}],mushling:['Mushroom sprite',[.92,.9,.92],[.98,.84,.92],.8,{vox:['bunny',1.3]}],
  alien:['Alien',[.9,.94,.9],[1.14,.94,.93],.85,{vox:['axo',2.2],paw:'web',tipk:1}],robot:['Robot',[1.06,.96,1.02],[1.06,.86,.94],.95,{vox:['robot',1],eye:'#5fdcf0'}],moonhare:['Moon hare',[.92,1.02,.94],[.98,.9,.92],.9,{vox:['bunny',.9],paw:'long'}],corgi:['Corgi',[1.12,.94,1.14],[1.08,.86,.94],.95,{vox:['puppy',1.3]}],cat:['Cat',[.92,1,.92],[1.07,.86,.92],.92,{vox:['kitty',1.1],long:1}],phoenix:['Phoenix',[.98,1,.98],[.98,.9,.91],1.05,{vox:['chick',.8],paw:'bird',arm:'wing',keepTail:1}],
  otter:['Otter',[.95,1.02,.95],[1.08,.83,.92],1,{vox:['puppy',1.6]}],redpanda:['Red panda',[.98,.98,.98],[1.1,.85,.92],1,{vox:['kitty',.85],long:1}],hedgehog:['Hedgehog',[1.08,.92,1.02],[1,.86,.9],.92,{vox:['axo',1.1]}],raccoon:['Raccoon',[1,.98,.98],[1.09,.85,.93],1,{vox:['puppy',1.2],long:1}],deer:['Deer',[.95,1.02,.95],[.96,.88,.92],.9,{vox:['bunny',.8],...hoof}],sheep:['Sheep',[1.08,.98,1.05],[.98,.86,.92],1,{vox:['pig',1.4],paw:'hoof'}],turtle:['Turtle',[1.06,.94,1],[1,.88,.92],1.02,{vox:['frog',1.7]}],sloth:['Sloth',[1.02,1,1],[1.08,.88,.92],1.05,{vox:['koala',.6],...claw}],owl:['Owl',[1.12,.98,1.05],[1.08,.92,.93],1.1,{vox:['koala',1.6],...bird}],
  squirrel:['Squirrel',[.92,.96,.92],[1.02,.87,.9],.92,{vox:['chick',.8]}],octopus:['Octopus',[.92,.92,.92],[1.14,1,1],1,{vox:['axo',.8],paw:'none'}],unicorn:['Unicorn',[1,1.02,1],[.98,.88,.93],1,{vox:['bunny',1.1],...hoof,tip:'#ffcf5c'}],crab:['Crab',[1.2,.86,1.02],[1.2,.76,.9],1,{vox:['frog',2.2],arm:'pinch',paw:'none'}],penguin:['Penguin',[1.12,.98,1.08],[1.02,.92,.93],1.05,{vox:['chick',.75],paw:'web',arm:'flip'}],snail:['Snail',[.95,.95,.95],[1,.88,.92],.9,{vox:['koala',.8],paw:'none'}],jelly:['Jellyfish',[.92,.9,.92],[.98,.86,.92],.85,{vox:['axo',1.7],paw:'none'}],
  trex:['T-rex',[1.12,1.02,1.12],[1.03,.85,.95],.72,{vox:['lion',.8],...claw}],trike:['Triceratops',[1.14,.98,1.1],[1,.86,.93],1,{vox:['pig',.6],paw:'nail'}],stego:['Stegosaurus',[1.14,.98,1.12],[1,.84,.92],1,{vox:['frog',1.1],paw:'nail'}],dragon:['Dragon',[1.06,1,1.04],[1.02,.86,.93],1,{vox:['fox',.7],...claw}],mouse:['Mouse',[.86,.94,.88],[1,.86,.92],.85,{vox:['chick',1.4],long:1}],croc:['Crocodile',[1.05,.98,1],[1.02,.82,.92],1,{vox:['lion',.95],...claw}],monkey:['Monkey',[.9,.98,.9],[1.05,.86,.92],1.05,{vox:['puppy',1.5],long:1}]};
 const cnt={},R=(b,name,a,rar,c,f,o={})=>{const q=KS[a];cnt[b]=(cnt[b]||0)+1;row('y'+b+String(cnt[b]).padStart(2,'0'),name,q[0],rar,[c[0],c[1],c[2],q[1],q[2],q[3]],f,{...q[4],...o,box:b})};
 const gold=()=>shiny('#ffcf5c');

 // ---- Ocean Treasure ----
 R('o','Kelp','otter','c',['#b98058','#5fc4a0','#ffe9c8'],()=>{A.otter({noShell:1});for(let i=0;i<3;i++)onTop(g=>{const l=tube([[(i-1)*.2,.12,.2],[(i-1)*.45+.1,.3,.1],[(i-1)*.7,.12,.3],[(i-1)*.95,-.2,.35]],.055,i%2?'#4fae76':'#6fc98a',g);void l});vine('#4fae76','#7fd89a',11);belly(g=>shellFan(g,'#ffb9a0',.9),.5)});
 R('o','Pebble','seal','c',['#a9bfcc','#ff9f86','#e9f1f2'],()=>{A.seal();spots('#8aa5b4',9,.075);belly(g=>star(.13,'#ffb55e',0,-.02,0,g,.3),.5)});
 R('o','Paddles','duck','c',['#ffe27a','#4cc8dc','#fff3c4'],()=>{A.duck();wear(()=>{const t=hoop(.7,.17,'#ff8f7a',0,.44*bh,0,me);t.scale.set(bw,bd,1);ringOf(4,a=>B(.18,M('#fff6e6'),sin(a)*.72*bw,.44*bh,cos(a)*.72*bd,me,1,1.02,1),PI/4)})});
 R('o','Zesty','clownfish','c',['#ff9a4a','#4cc8dc','#ffb878'],()=>A.clownfish());
 R('o','Bobbin','seahorse','c',['#ffc06a','#4cc8dc','#ffe9b8'],()=>A.seahorse());
 R('o','Snippy','lobster','c',['#f2705c','#ffd45e','#ffb79a'],()=>A.lobster());
 R('o','Lagoon','turtle','c',['#8fdcc8','#ff9f6e','#f3f6c4'],()=>{A.turtle({s:'#5fbfae',sh:'#4aa7c4',rim:'#ffe3ae',pl:'#7fcfe0'});onTop(g=>shellFan(g,'#ffc4b0',1,.3,.16,.28).rotation.set(-.5,.3,-.3))});
 R('o','Skipper','hamster','c',['#f0b47a','#3f9be0','#fff3df'],()=>{A.hamster({st:'#c98048'});onTop(g=>{cyl(.42,.36,.26,'#fff6ea',0,.22,0,g);B(.42,M('#fff6ea'),0,.36,0,g,1.1,.4,1.1);hoop(.38,.045,'#3f9be0',0,.12,0,g);star(.08,'#3f9be0',0,.2,.4,g)});belly(g=>{both(s=>{const p=B(.13,M('#3f9be0'),s*.13,.1,0,g,1.2,.75,.4);p.rotation.z=s*.35})},.8)});
 R('o','Glide','ray','r',['#5fa8d0','#ffd45e','#f4f8f6'],()=>A.ray());
 R('o','Pearlina','octopus','r',['#c9b4e8','#4cc8dc','#efe4fa'],()=>{A.octopus({s:'#a98fd4'});onTop(g=>{ringOf(9,(a,i)=>pearl(g,.1,sin(a)*.6,.06,cos(a)*.56));shellFan(g,'#ffc9d0',1.2,0,.18,.56).rotation.x=-.3;pearl(g,.1,0,.1,.7)},.62)});
 R('o','Tusky','narwhal','r',['#8fb8cc','#ff8f7a','#f3f8f7'],()=>A.narwhal());
 R('o','Snorkel','capybara','r',['#c08a5c','#4cc8dc','#e8c698'],()=>{A.capybara();const z=face(.43,-.08)[2];if(!ph)both(s=>{const p=face(s*.43,-.06,.03),t=hoop(.27,.055,'#ff8f43',...p,head,0);t.rotation.y=s*.4;B(.25,glass('#bff0fa',.28),...p,head,1,1,.25)});tube([[-.17,-.02,z+.1],[0,.03,z+.12],[.17,-.02,z+.1]],.045,'#ff8f43',head);tube([[.6,-.42,.72],[1.0,-.3,.4],[1.1,.4,.2],[1.06,1.05,.16]],.07,'#ffd45e',head);cyl(.1,.09,.18,'#ff8f43',1.06,1.1,.16,head,14)});
 R('o','Puddles','penguin','r',['#4f9ab8','#ffd45e','#fff8ea'],()=>{A.penguin();const y=M('#ffd23f',{roughness:.35});onTop(g=>{B(.92,y,0,-.12,-.06,g,1.06,.66,1.04);cyl(.92,1.02,.06,y,0,-.13,.02,g,40)},.62);wear(()=>{B(.66,y,0,.62*bh,-.03,me,bw*1.02,.92*bh,.98*bd);for(let i=0;i<3;i++)B(.055,M('#ff8f43'),0,(.86-i*.2)*bh,(.6+[.0,.035,.03][i])*bd,me)})});
 R('o','Message','crab','r',['#ff9f7a','#4cc8dc','#ffe0c8'],()=>{A.crab();onTop(g=>{g.rotation.z=.25;const m=glass('#a8ecd8',.55);cyl(.2,.2,.5,m,0,.26,0,g);B(.2,m,0,.5,0,g,1,.8,1);cyl(.08,.08,.18,m,0,.7,0,g,16);cyl(.085,.075,.12,'#c98f5a',0,.83,0,g,14);const p=cyl(.09,.09,.4,'#fff3d0',0,.28,0,g,16);p.rotation.z=.2;hoop(.095,.02,'#ff7f6e',0,.28,0,g)})});
 R('o','Beacon','snail','r',['#ffe6c4','#ff8f7a','#fff4dc'],()=>{A.snail({sh:'#fff4e4',sw:'#ff8f7a'});back(g0=>{const g=G(0,-.5,-.5,g0);cyl(.2,.3,.62,'#fff4e4',0,.86,-.1,g);for(const y of[.72,1.0])cyl(.24-(y-.7)*.08,.27-(y-.7)*.08,.13,'#ff7f6e',0,y,-.1,g);cyl(.19,.19,.2,glow('#ffe89a',.8),0,1.27,-.1,g);cone(.27,.26,'#ff7f6e',0,1.42,-.1,g,.2)})});
 R('o','Captain Barnacle','seal','e',['#7f98a8','#ff7f6e','#dfe8ea'],()=>{A.seal({e:'#4f6a7a'});onTop(g=>{const h=M('#3f4f66');B(.62,h,0,.14,0,g,1.02,.62,.92);const b=cut([[-1,.12],[-.55,.0],[0,.1],[.55,.0],[1,.12],[.74,.52],[0,.8],[-.74,.52]],.08,h,g);b.position.set(0,.02,.46);b.rotation.x=-.16;const t=cut([[-.92,.17],[-.5,.07],[0,.17],[.5,.07],[.92,.17],[.5,.12],[0,.22],[-.5,.12]],.1,'#ffcf5c',g);t.position.set(0,.0,.48);t.rotation.x=-.16;const s=G(0,.42,.5,g);B(.14,M('#fff6ea'),0,.03,.06,s,1,.92,.6);both(q=>{B(.035,dark,q*.05,.03,.14,s);boneOf(s,.45,0,-.08,.05,q*1.1)})});if(!ph){const p=face(-.43,-.06,.05),e=B(.23,M('#3f4f66'),...p,head,1,1.05,.3);e.rotation.y=-.42;line('h',[[-1.2,.7],[-.4,.12],[.5,.55],[1.4,.4]],.03,'#3f4f66')}wear(()=>{suitCoat('#c9504c','#ffcf5c')});hand(1,g=>{g.rotation.set(1.2,0,0);cyl(.05,.05,.2,'#8a5a3e',0,.06,0,g,12);hoop(.1,.03,gold(),0,.18,0,g);cut([[-.05,.2],[.05,.2],[.1,.55],[.02,.95],[-.08,.6]],.03,'#dfe9ee',g)})});
 R('o','Coral Queen','seahorse','e',['#ff9fae','#ffd45e','#ffe0dc'],()=>{A.seahorse({c:'#ffd45e',f:'#ff7f8e'});onTop(g=>{hoop(.5,.09,gold(),0,.06,0,g);ringOf(7,(a,i)=>{coral(g,['#ff7f6e','#ffb04d','#4cc8dc'][i%3],.62+(i%2)*.2,sin(a)*.48,.08,cos(a)*.46);pearl(g,.065,sin(a+.45)*.52,.1,cos(a+.45)*.52)})},.68);wear(()=>ringOf(12,(a,i)=>shellFan(me,i%2?'#ffc9b8':'#ffb1c0',.8,sin(a)*.52*Math.sqrt(bw),.92*bh,cos(a)*.5*Math.sqrt(bd)).rotation.y=a))});
 R('o','Deep Nutkin','squirrel','e',['#d98a52','#ffb52e','#ffe3c0'],()=>{A.squirrel();const br=shiny('#e0a04a');suit('#5f93a8',br,null);if(!big&&!ph){const t=add(new T.TorusGeometry(.98,.12,seg(12),seg(44)),br,0,-.02,.34,head);t.scale.set(1.06,.94,1);ringOf(8,a=>B(.07,shiny('#c98436'),cos(a)*1.04,sin(a)*.92-.02,.46,head));both(s=>{const w=cyl(.24,.24,.14,br,s*1.22,.05,-.1,head);w.rotation.z=PI/2});cyl(.18,.22,.18,br,0,1.16,-.05,head)}pack('#8fa9b8','#e0a04a')},{});
 R('o','Chest Snap','turtle','e',['#7fc8a0','#ff7f6e','#f3f2b8'],()=>{A.turtle({s:'#57a884',bareShell:1,sh:'#6fb58f',rim:'#ffcf5c',pl:'#8fd0a8'});back(g=>{const w='#b5764a',gd=gold();bx(1.0,.5,.62,w,0,.0,-.3,g);both(s=>bx(.1,.54,.66,gd,s*.36,0,-.3,g));const l=G(0,.26,-.58,g);l.rotation.x=.75;cyl(.31,.31,1.0,w,0,0,.3,l,26).rotation.z=PI/2;both(s=>{const h=cyl(.325,.325,.1,gd,s*.36,0,.3,l,26);h.rotation.z=PI/2});for(let i=0;i<13;i++){const c=cyl(.11,.11,.035,gd,((i*7)%9-4)*.1,.27+(i%3)*.05,-.3+((i*5)%5-2)*.09,g,16);c.rotation.set(i,0,i*2)}B(.09,glow('#ff6f7a',.3),.22,.36,-.2,g);B(.08,glow('#5fdcf0',.3),-.24,.36,-.18,g)});onTop(g=>{for(let i=0;i<3;i++)cyl(.12,.12,.04,gold(),0,.2+i*.045,0,g,18)})});
 R('o','Glimmer','jelly','e',['#a8ecec','#ff9fb0','#e6fbf8'],()=>{const a=glow('#6ff0e0',.6),b=glow('#ffb1c8',.5);A.jelly({c:'#6fd8e4',c2:'#d8fbf6'});for(let i=0;i<14;i++){const u=i*2.4;dot('h',u,.35+(i%4)*.28,.05+(i%3)*.018,i%2?a:b,1,1,.03,.6)}wear(()=>ringOf(10,(q,i)=>B(.075,i%2?a:b,sin(q)*.6*bw,.5,cos(q)*.56*bd,me)));spin(.9,g=>ringOf(6,(q,i)=>B(.075,i%2?a:b,sin(q)*1.4,(i%3)*.5-.3,cos(q)*1.4,g)))});
 R('o','Wave Rider','otter','l',['#8f6446','#ffcf5c','#ffe6c4'],()=>{A.otter({noShell:1});const gd=gold(),w1=glow('#5fd0f0',.25),w2=M('#e8fbff');onTop(g=>{hoop(.52,.09,gd,0,.06,0,g);for(let i=0;i<5;i++){const a=(i-2)*.52,p=cone(.11,.44-Math.abs(i-2)*.07,gd,sin(a)*.5,.12,cos(a)*.48,g,.2);p.rotation.set(cos(a)*.15,0,-sin(a)*.15);B(.06,glow('#5fd0f0',.5),sin(a)*.53,.12,cos(a)*.53,g)}},.7);hand(1,g=>{tube([[0,-.75,0],[0,.95,0]],.05,gd,g);for(const s of[-1,0,1])horn([[s*.03,.85,0],[s*.2,1.0,0],[s*.2,1.42-Math.abs(s)*.1,0]],.06,gd,g);B(.09,glow('#5fd0f0',.6),0,.9,0,g)});back(g=>{for(let r=0;r<3;r++)for(const s of[-1,1]){taper([[s*.1,-.5,-.1-r*.1],[s*(.7+r*.12),-.42,-.2-r*.1],[s*(1.05-r*.04),.2+r*.24,-.24],[s*(.72-r*.1),.62+r*.22,-.1],[s*(.5-r*.08),.44+r*.22,.02]],u=>.22*(1-u*.7),r%2?'#8fe4f8':w1,g);B(.11,w2,s*(.5-r*.08),.44+r*.22,.02,g);B(.08,w2,s*(.68-r*.09),.66+r*.22,-.06,g)}});wear(()=>{for(let i=0;i<9;i++){const a=(i-4)*.28;pearl(me,.07,sin(a)*.6*bw,(.9-cos(a)*.14)*bh,cos(a)*.58*bd)}});spin(.5,g=>ringOf(10,(a,i)=>B(.1+(i%3)*.04,glass('#c8f4ff',.55),sin(a)*1.35,(i%4)*.38,cos(a)*1.35,g)))},{fx:['bubble',['#bff2fb','#ffffff']],dance:'Surf the swell'});
 R('o','Sir Pinchalot','lobster','l',['#4a7fc4','#ffd45e','#a8d0f0'],()=>{const gd=gold(),st=shiny('#c4d6e0');A.lobster({c:gd,t:gd});onTop(g=>{B(.78,st,0,.0,0,g,1.06,.72,1.0);hoop(.8,.07,gd,0,-.02,.0,g);for(let i=0;i<6;i++){const p=B(.18,M(i%2?'#ff7f6e':'#ff9f6e'),0,.66-i*.05+sin(i*.6)*.1,.24-i*.22,g,.5,1.3,1);p.rotation.x=-.4-i*.16}const v=cut([[-.12,-.2],[.12,-.2],[.08,.34],[0,.5],[-.08,.34]],.05,gd,g);v.position.set(0,.12,.68);v.rotation.x=-.45},.62);wear(()=>{B(.665,st,0,.6*bh,0,me,bw,.9*bh,.96*bd);for(const y of[.42,.72])hoop(.655,.04,gd,0,y*bh,0,me).scale.set(bw,bd*.96,1);belly(g=>{const s=cut([[-.2,.2],[0,.26],[.2,.2],[.18,-.08],[0,-.28],[-.18,-.08]],.06,gd,g);void s;star(.1,'#ff7f6e',0,.02,.1,g)},.66);both(s=>{B(.24,st,s*.56*bw,.98*bh,.02,me,1.1,.75,1.1);hoop(.23,.035,gd,s*.56*bw,.94*bh,.02,me).scale.set(1.1,1.1,1)})});back(g=>{const p=cut([[-.5,.3],[.5,.3],[.6,-.55],[.2,-.42],[0,-.6],[-.2,-.42],[-.6,-.55]],.05,'#ff7f6e',g);p.position.z=-.16;p.rotation.x=.18})},{fx:['star',['#ffe9a0','#8fd4ff']],dance:'Knight of claws'});
 R('o','Tidal','babydragon','m',['#4fc4cc','#ffd45e','#dffaf0'],()=>{const gd=gold(),a=glow('#7ff4e4',.5),p=glow('#ffa8c0',.35);A.babydragon({sp:a,b:'#f0fff4',h:gd,wing:(g,s)=>{for(let i=0;i<4;i++){const u=.95-i*.5,l=B(.42-i*.045,i%2?p:a,s*cos(u)*.62,sin(u)*.62+.1,-i*.03,g,1.55,.42,.14);l.rotation.z=s*u;B(.075,gd,s*cos(u)*1.2,sin(u)*1.2+.1,0,g)}}});top(()=>{both(s=>{coral(head,'#ff9fae',.95,s*.42,.78,-.05).rotation.z=-s*.3;taper([[s*.2,-.2,HZ+.1],[s*.62,-.16,HZ+.26],[s*1.02,.08,HZ+.1],[s*1.3,-.06,HZ-.1]],u=>.05*(1-u*.8),gd,head)});const g=G(0,.82,.18,head);pearl(g,.17,0,.12,0);hoop(.2,.045,gd,0,.03,0,g)});for(const[q,e,r]of[[.6,.8,.05],[-.7,.75,.05],[1.4,.4,.06],[-1.4,.45,.06],[2.2,.6,.06],[-2.2,.5,.05]])dot('h',q,e,r,a,1,1,.01,.6);spin(.9,g=>ringOf(9,(q,i)=>i%3?B(.09+(i%2)*.05,glass('#d0fbf6',.55),sin(q)*1.55,(i%4)*.42-.5,cos(q)*1.55,g):shellFan(g,i%2?'#ffc9b8':'#fff0c4',.9,sin(q)*1.55,.2,cos(q)*1.55)))},{fx:['bubble',['#a8f8ec','#ffffff','#ffd0dc']],dance:'Tidal twirl',world:'sea'});
 R('o','The Lost Pearl','seal','s',['#e6f3f6','#ffd98a','#ffffff'],()=>{const m=glow('#fff3dc',.35),g0=gold(),bl=glow('#a8e4ff',.45);A.seal({w:'#ffffff',e:bl});for(let i=0;i<16;i++)dot('h',(i*2.4+1)%6.28,.2+(i%5)*.24,.045+(i%3)*.015,i%2?bl:'#ffe3ee',1,1,.0,.5);onTop(g=>{for(let i=0;i<7;i++){const a=(i-3)*.34;const l=B(.2,M(i%2?'#ffe3dc':'#fff6ee'),sin(a)*.62,.24+cos(a)*.42,-.1,g,.6,2.1,.4);l.rotation.z=-a;pearl(g,.05,sin(a)*.96,.24+cos(a)*.8,-.08)}B(.24,m,0,.26,.1,g);hoop(.28,.05,g0,0,.12,.1,g)},.72);wear(()=>{for(let i=0;i<13;i++){const a=i/13*2*PI;B(.085,m,sin(a)*.54*Math.sqrt(bw),.95*bh,cos(a)*.53*Math.sqrt(bd),me)}belly(g=>{shellFan(g,'#ffd9d0',1.2);B(.085,m,0,-.02,.1,g)},.66)});back(g=>{for(let i=0;i<5;i++)taper([[(i-2)*.12,.1,0],[(i-2)*.34,-.2,-.34],[(i-2)*.42,-.62,-.5+Math.abs(i-2)*.06]],u=>.13*(1-u*.5),i%2?bl:'#f0fbff',g)});spin(1.0,g=>ringOf(10,(a,i)=>i%2?B(.11,m,sin(a)*1.55,sin(i*1.3)*.5+.1,cos(a)*1.55,g):star(.09,bl,sin(a)*1.55,cos(i)*.4,cos(a)*1.55,g,.3)))},{fx:['spark',['#fff6dc','#bfe9ff','#ffe0ea']],dance:'Moonlit pearl waltz',world:'pearl',eye:'#a8e4ff'});

 // ---- Magic Forest ----
 R('f','Bramble','hedgehog','c',['#ffe0bc','#e0607a','#fff0dc'],()=>{A.hedgehog({c:'#8a6a50',c2:'#a88464',cap:'#96745a'});top(()=>{for(const[a,e]of[[2.2,.8],[-2.3,.7],[2.9,1.1],[-1.8,1.05],[PI,.35]]){const p=at('h',a,e,.2).p;berry(head,a>0?'#e0506a':'#5f6fb4',.12,p.x,p.y,p.z)}})});
 R('f','Mossy','sloth','c',['#b0a078','#7fd07a','#e6dcb4'],()=>{A.sloth({f:'#fff0d0',d:'#7f6a4a'});top(()=>{for(let i=0;i<9;i++){const a=(i-4)*.36;B(.2,M(i%2?'#7fbf6a':'#98d07f'),sin(a)*.66,.72+cos(a)*.1,-.12+(i%3)*.12,head,1.1,.55,1)}sprig(head,'#5fae5a',4,.55,.12,.86,.05,-.2)})});
 R('f','Truffle','mole','c',['#6f6a78','#ffb84d','#b4aebc'],()=>{A.mole();onTop(g=>mush(g,'#c98a5a',1,.25,.14,.1,-.25))});
 R('f','Stripes','badger','c',['#8f8a94','#ff8f7a','#fff3e4'],()=>A.badger());
 R('f','Acorn','squirrel','c',['#c98a58','#7fbf6a','#ffe6c8'],()=>{A.squirrel({t:'#8f5a38'});onTop(g=>{B(.62,M('#9c6a40'),0,.08,0,g,1.08,.6,1.04);for(let r=0;r<2;r++)ringOf(r?7:12,a=>B(.11,M('#b58050'),sin(a)*(r?.38:.62),r?.3:.12,cos(a)*(r?.36:.6),g,1,.7,1));tube([[0,.4,0],[.04,.56,0],[.14,.64,0]],.05,'#7f5232',g)},.66)});
 R('f','Dewdrop','deer','c',['#d9a878','#8fd0e4','#fff3e0'],()=>{A.deer({h:'#a87f58'});top(()=>both(s=>{for(const[x,y]of[[.43,1.36],[.66,1.12]]){const g=G(s*x,y,.06,head);for(let i=0;i<5;i++){const a=i*1.257;B(.07,M('#bfe2ff'),sin(a)*.06,-.12,cos(a)*.06,g,.8,1.4,.8)}B(.035,glow('#fff0a0',.5),0,-.22,0,g)}}))});
 R('f','Toadstool','mushling','c',['#fff0dc','#7fd07a','#fff8ec'],()=>A.mushling());
 R('f','Rowan','owl','c',['#c08a5a','#ff8f5c','#ffe9c8'],()=>{A.owl({r:'#e0a468'});vine('#ff9f4a','#e86a4a',12,.62,.96);onTop(g=>{for(let i=0;i<3;i++){const l=leaf(g,(i-1)*.2,.2,.24,.2,['#ff9f4a','#ffd45e','#e86a4a'][i],-(i-1)*.6);l.rotation.x=-.3}})});
 R('f','Berrypaw','raccoon','r',['#9fa8a4','#e0607a','#eef0e4'],()=>{A.raccoon({m:'#566058'});onTop(g=>{const h=cyl(.44,.34,.3,'#d9a868',0,.16,0,g);void h;for(const y of[.06,.18,.3])hoop(.36+y*.28,.035,'#b9834a',0,y,0,g);for(let i=0;i<11;i++)berry(g,i%3?'#e0506a':'#5f70c0',.12,sin(i*2.4)*.24*(i?1:0),.36+(i%3)*.05,cos(i*2.4)*.24*(i?1:0))})});
 R('f','Fiddlehead','redpanda','r',['#d97a4a','#5fae5a','#6a4634'],()=>{A.redpanda({r:'#ffe0a0',tt:'#5fae5a'});top(()=>both(s=>{const p=[];for(let i=0;i<=16;i++){const u=i/16,a=u*7,r=.22*(1-u*.8);p.push([s*(.42+(u<.2?0:sin(a)*r)),.72+Math.min(u*4,1)*.62+(u<.2?0:cos(a)*r-.2),.02])}taper(p,u=>.075*(1-u*.4),'#7fc46a',head,36)}));vine('#5fae5a','#98d47a',10)},{limb:'#6a4634'});
 R('f','Old Log','capybara','r',['#a8845c','#7fbf6a','#d8bc90'],()=>{A.capybara({m:'#86623f'});onTop(g=>{const l=cyl(.3,.32,1.15,'#a8784c',0,.26,0,g,28);l.rotation.z=PI/2;both(s=>{const e=cyl(.27,.27,.03,'#f0cf9c',s*.585,.26,0,g,28);e.rotation.z=PI/2;const h=hoop(.15,.02,'#c99a60',s*.6,.26,0,g,0);h.rotation.y=PI/2});for(let i=0;i<5;i++)B(.15,M(i%2?'#7fbf6a':'#98d07f'),(i-2)*.2,.54,-.05+(i%2)*.1,g,1.2,.5,1);mush(g,'#ff8f6e',.8,.32,.54,.05);const b=G(-.28,.72,.05,g);B(.14,M('#6fc4e4'),0,0,0,b,1,.95,1.1);cone(.04,.1,'#ffb23e',0,0,.14,b,.2).rotation.x=PI/2;both(s=>B(.02,dark,s*.06,.04,.11,b))},.66)});
 R('f','Clover','sheep','r',['#d9c4a0','#5fae5a','#f0e4cc'],()=>{A.sheep({W:['#c8ecb0','#e4f8cc','#a8dc94']});onTop(g=>{ringOf(4,a=>{const h=add(shape('heart',.06),M('#5fb85a'),sin(a)*.17,.52+cos(a)*.17,.1,g);h.scale.setScalar(.14);h.rotation.z=-a+PI});tube([[0,.2,.08],[.03,.36,.1],[0,.5,.1]],.03,'#5fb85a',g)});for(const[a,e]of[[.9,.3],[-1,.0],[1.6,-.2]])flower(me,...at('b',a,e,.16).p.toArray(),.08,'#fff6ea')});
 R('f','Honeypot','hamster','r',['#ffc05a','#ff8f43','#fff0c0'],()=>{A.hamster({st:'#e08f34',w:'#fff3cc'});onTop(g=>{cyl(.36,.32,.36,'#e8965a',0,.2,0,g);hoop(.37,.06,'#d07f44',0,.38,0,g);const h=M('#ffc02e',{roughness:.15});B(.34,h,0,.4,0,g,1,.45,1);for(const[a,l]of[[.2,.3],[-.7,.2],[1.2,.24],[2.6,.3]])taper([[sin(a)*.36,.42,cos(a)*.36],[sin(a)*.42,.4-l*.5,cos(a)*.42],[sin(a)*.41,.4-l,cos(a)*.41]],u=>.06+.03*u,h,g);tube([[.08,.4,0],[.2,.72,-.04],[.26,.9,-.06]],.035,'#c98a50',g)});belly(g=>ringOf(3,a=>{const c=add(new T.CylinderGeometry(.1,.1,.05,6),M('#ff9f2e'),sin(a)*.11,cos(a)*.11,0,g);c.rotation.x=PI/2}),.62)});
 R('f','Lily','duck','r',['#a8dcb0','#ff9fb0','#e8f8dc'],()=>{A.duck({b:'#ffb84d'});onTop(g=>{const l=cyl(.72,.7,.05,'#5fb86a',0,.12,0,g,34);l.rotation.z=.05;for(let i=0;i<9;i++){const a=i*.698,p=B(.15,M(i%2?'#ffb1c4':'#ffd0dc'),sin(a)*.2,.26,cos(a)*.2,g,.6,1.5,.6);p.rotation.set(cos(a)*.55,0,-sin(a)*.55)}B(.11,M('#ffd45e'),0,.28,0,g)},.72)},{wing2:['#8fcfa0','#78bd8c']});
 R('f','Puff','mushling','r',['#e4f0f4','#ffd45e','#f8fcfa'],()=>{A.mushling({c:'#6fb8e0',s:'#e8f8ff',u:'#c8e8f4',k:'#c8e8f4',f:'#ffb8c4'});const gl=glow('#c8f8ff',.6);spin(1.1,g=>ringOf(7,(a,i)=>B(.05+(i%2)*.025,gl,sin(a)*1.4,(i%4)*.3-.3,cos(a)*1.4,g)))});
 R('f','Fairy Fawn','deer','e',['#ffd9b8','#9fe0b4','#fff8ec'],()=>{const gl=glow('#d0fff0',.35);A.deer({h:'#e8b88a',n:'#e07f8a'});wings((g,s)=>{for(const[x,y,r,a]of[[.62,.5,.52,.65],[.56,-.06,.38,-.25]]){B(r,glass('#c8fbea',.62),s*x,y,0,g,1.25,.62,.1).rotation.z=s*a;B(r*.5,gl,s*x*1.05,y*1.02,.03,g,1.2,.5,.1).rotation.z=s*a}B(.09,gl,s*1.12,.9,.02,g)});onTop(g=>ringOf(9,(a,i)=>flower(g,sin(a)*.56,.1,cos(a)*.53,.13,['#ffb1c4','#fff6ea','#ffe08a'][i%3],'#ffc445').rotation.y=a),.68);vine('#9fdc9a','#ffb1c4',11)});
 R('f','Druid Hoot','owl','e',['#7f9a78','#c98f5a','#e8f0cc'],()=>{A.owl({f:'#f3f6dc',r:'#a8c48a',b:'#ffc05a',t:'#5f7a5a'});onTop(g=>{const m=M('#5f8a5a');const c=add(petal(.62,1.0,.16),m,0,.12,-.02,g);c.rotation.x=-.12;cyl(.92,.92,.06,m,0,.06,0,g,40);ringOf(8,(a,i)=>leaf(g,sin(a)*.58,.16,cos(a)*.56,.15,i%2?'#a8dc7a':'#ffcf5c',0,a));mush(g,'#ff8f6e',.7,.38,.24,.36,-.3)},.66);hand(1,g=>{tube([[0,-.72,0],[.03,.3,0],[-.04,.85,0]],.05,'#9c6e46',g);for(let i=0;i<3;i++)tube([[-.04,.8,0],[sin(i*2.1)*.2,.98,cos(i*2.1)*.2],[sin(i*2.1)*.07,1.2,cos(i*2.1)*.07]],.03,'#9c6e46',g);B(.12,glow('#b8ff9a',.7),0,1.02,0,g)})},{wing2:['#98b48a','#6a8664']});
 R('f','Lord Toadstool','badger','e',['#a88f80','#ff7f6e','#fff3e0'],()=>{A.badger({d:'#7a4a3a',f:'#c9ab98'});onTop(g=>{B(.9,M('#f0604e'),0,.16,0,g,1.16,.62,1.12);cyl(.98,.8,.1,'#ffe8cc',0,.06,0,g,38);for(const[a,e,r]of[[.3,.5,.14],[-.7,.75,.12],[1.4,.6,.14],[2.6,.7,.15],[4,.5,.13]])B(r,M('#fff8ec'),sin(a)*cos(e)*1.02,.16+sin(e)*.56,cos(a)*cos(e)*.98,g,1,.6,1);hoop(.62,.05,gold(),0,.0,.0,g)},.62);wear(()=>{ringOf(10,(a,i)=>{const l=leaf(me,sin(a)*.62*bw,.36*bh,cos(a)*.6*bd,.24,i%2?'#6fb85a':'#98d47a');l.rotation.set(-.2*cos(a),a,.0)})});belly(g=>both(s=>{B(.12,M('#ff7f6e'),s*.11,.12,0,g,1.1,.8,.5).rotation.z=s*.35}),.84)});
 R('f','Pumpkin Prickle','hedgehog','e',['#ffdcb0','#7fbf5a','#fff0d4'],()=>{A.hedgehog({c:'#ff9f3a',c2:'#ffc05a',cap:'#f08a30'});onTop(g=>{for(let i=0;i<8;i++){const a=i*.785;B(.4,M(i%2?'#ff9438':'#ffa94f'),sin(a)*.24,.16,cos(a)*.24,g,.75,.85,.75)}tube([[0,.42,0],[.03,.62,0],[.16,.72,.02]],.065,'#6f9a4a',g);leaf(g,.24,.5,.06,.17,'#7fbf5a',-1);{const p=[];for(let i=0;i<=14;i++)p.push([-.1-i*.035,.5+sin(i*1.1)*.07,.14+cos(i*1.1)*.07]);taper(p,()=>.018,'#7fbf5a',g)}});belly(g=>{both(s=>{const c=cone(.07,.12,'#a85a20',s*.12,.02,0,g,.1);c.scale.z=.3});B(.13,M('#a85a20'),0,-.14,-.01,g,1.4,.45,.3)},.62)});
 R('f','Firefly Snooze','sloth','e',['#86a8a0','#ffd45e','#dcece0'],()=>{const gl=glow('#fff08a',.85);A.sloth({f:'#f3f8e4',d:'#4f706c'});onTop(g=>{const m=M('#5f8f9f');B(.68,m,0,.08,0,g,1.06,.66,1.0);taper([[0,.34,0],[-.3,.78,-.05],[-.74,.7,.02],[-.96,.3,.12]],u=>.32*(1-u*.78),m,g);hoop(.7,.1,'#e8f4e0',0,-.02,0,g);B(.13,gl,-.97,.2,.13,g)},.62);hand(-1,g=>{hoop(.12,.02,'#b9834a',0,-.02,.05,g,0);cyl(.17,.19,.32,glass('#e8fbff',.45),0,-.3,.05,g);cyl(.19,.19,.05,'#b9834a',0,-.12,.05,g);cyl(.2,.2,.05,'#b9834a',0,-.47,.05,g);for(let i=0;i<4;i++)B(.04,gl,sin(i*2)*.08,-.36+i*.05,.05+cos(i*2)*.08,g)});spin(1.0,g=>ringOf(8,(a,i)=>B(.055,gl,sin(a)*(1.3+(i%2)*.25),(i*5%7)*.2-.5,cos(a)*(1.3+(i%2)*.25),g)))},{fx:['spark',['#fff08a','#d8ffa0']]});
 R('f','Moss Golem','capybara','l',['#8fa08c','#98d47a','#b8c4ac'],()=>{const st=['#8a988c','#a4b0a0','#76867c'],gl=glow('#a8ff9a',.7);A.capybara({m:'#6f7f74',n:'#4f5f56',i:'#98d47a'});const rock=(r,c,x,y,z,to,q=0)=>{const o=add(new T.DodecahedronGeometry(r,0),M(c,{flatShading:true}),x,y,z,to);o.rotation.set(q,q*1.7,q*.6);return o};wear(()=>{both(s=>{rock(.34,st[0],s*.66*bw,.98*bh,0,me,s);rock(.22,st[1],s*.82*bw,1.16*bh,-.08,me,s*2);B(.18,M('#98d47a'),s*.68*bw,1.2*bh,.04,me,1.3,.4,1.1)});ringOf(9,(a,i)=>{if(cos(a)>.5)return;rock(.2,st[i%3],sin(a)*.62*bw,(.4+(i%3)*.2)*bh,cos(a)*.62*bd,me,i)})});back(g=>{rock(.46,st[2],-.12,.24,-.1,g,.5);rock(.36,st[0],.3,.12,-.16,g,1.4);const t=G(-.05,.6,-.1,g);tube([[0,0,0],[.05,.35,0],[-.03,.7,0]],.07,'#8f6a48',t);for(const[x,y,z,r]of[[0,.95,0,.36],[-.28,.76,.05,.26],[.28,.78,-.04,.28]])B(r,M(r>.3?'#7fc46a':'#98d88a'),x,y,z,t)});line('h',[[.6,1.2],[.9,.7],[.7,.4],[1.1,.1]],.035,gl,0);line('h',[[-.7,1.1],[-1,.75],[-.85,.4],[-1.2,.15]],.035,gl,0);onTop(g=>{for(const[x,z,r]of[[0,0,.34],[.34,.1,.22],[-.34,.05,.24]])B(r,M('#8fcf78'),x,.12,z,g,1.2,.5,1.1);flower(g,-.3,.3,.2,.13,'#fff0c0','#ff9f5c').rotation.x=-.7;mush(g,'#ff9f8a',.8,.3,.18,.1);sprig(g,'#5fae5a',5,.7,0,.22,0)},.68);belly(g=>{const q=[];for(let i=0;i<=14;i++){const a=i*.62,r=.2*(1-i/17);q.push([cos(a)*r,sin(a)*r,0])}taper(q,()=>.026,gl,g,40)},.6)},{fx:['leaf',['#a8dc7a','#d8f4a0']],dance:'Mountain stomp'});
 R('f','Autumn King','redpanda','l',['#e8743a','#ffcf5c','#6a3a28'],()=>{const gd=gold(),L=['#ff8a3a','#ffc04a','#e0503a','#ffd97a'];A.redpanda({w:'#fff0d4',i:'#6a3a28',r:gd,tt:'#e0503a'});onTop(g=>{ringOf(11,(a,i)=>{const l=leaf(g,sin(a)*.56,.14+(i%2)*.05,cos(a)*.53,.2,L[i%4],0,a);l.rotation.x=.4});both(s=>{tube([[s*.3,.1,0],[s*.52,.46,-.05],[s*.94,.72,-.05],[s*1.02,1.18,0]],.07,gd,g);tube([[s*.6,.54,-.05],[s*.55,.96,.02]],.055,gd,g);tube([[s*.95,.76,-.04],[s*1.24,.94,.05]],.05,gd,g);[[1.02,1.18],[.55,.96],[1.24,.94]].forEach(([x,y],i)=>leaf(g,s*x,y+.08,.02,.15,L[(i+(s>0))%4],-s*.3))});B(.11,glow('#ff8a5a',.5),0,.2,.6,g)},.68);back(g=>{for(let r=0;r<4;r++)for(let i=0;i<7-r;i++){const x=(i-(6-r)/2)*.24,l=leaf(g,x*(1.25-r*.12),-.6+r*.27,-.2-r*.02+Math.abs(x)*.12,.24,L[(i+r*2)%4],-x*.6);l.rotation.x=.25}});belly(g=>{hoop(.16,.035,gd,0,0,0,g,0);leaf(g,0,0,.03,.12,'#e0503a',.3)},.68);spin(1.1,g=>ringOf(9,(a,i)=>{const l=leaf(g,sin(a)*1.5,(i%4)*.42-.5,cos(a)*1.5,.17,L[i%4],i,a);l.rotation.x=i}))},{limb:'#6a3a28',fx:['leaf',['#ff9f4a','#ffd45e','#e8603f']],dance:'Falling leaves'});
 R('f','Moonpetal','unicorn','m',['#dfeef8','#ffd98a','#f8fcff'],()=>{const gd=shiny('#ffe08a'),P1=glow('#a8dcff',.35),P2=glow('#ffc4dc',.35),P3=glow('#c8ffe0',.35);A.unicorn({m:[P1,P2,P3,'#e8f6ff'],h:glow('#fff0b0',.5),mz:'#f6f0f4'});onTop(g=>{ringOf(8,(a,i)=>flower(g,sin(a)*.6,.04,cos(a)*.56,.16,i%2?P1:P2,'#ffe08a',6).rotation.y=a)},.66);wings((g,s)=>{for(let i=0;i<5;i++){const u=1.1-i*.44,l=B(.46-i*.05,[P1,P3,P2][i%3],s*cos(u)*.66,sin(u)*.7+.08,-i*.025,g,1.5,.4,.12);l.rotation.z=s*u;B(.06,gd,s*cos(u)*1.3,sin(u)*1.34+.08,0,g)}});wear(()=>{belly(g=>{const t=[];for(let j=0;j<=8;j++){const a=.7+j/8*4.9;t.push([cos(a)*.17,sin(a)*.17,0])}taper(t,u=>.06*sin(PI*(.06+u*.88)),glow('#fff0b0',.6),g)},.64);ringOf(12,(a,i)=>leaf(me,sin(a)*.56*Math.sqrt(bw),.93*bh,cos(a)*.54*Math.sqrt(bd),.15,i%2?P1:P3,0,a))});X.o.legs.forEach(g=>hoop(.22,.05,P2,0,.08,.03,g));spin(1.1,g=>ringOf(10,(a,i)=>i%2?star(.09,glow('#fff0b0',.7),sin(a)*1.6,sin(i)*.6,cos(a)*1.6,g,.3):leaf(g,sin(a)*1.6,cos(i)*.5,cos(a)*1.6,.14,[P1,P2,P3][i%3],i,a)))},{fx:['petal',['#bfe6ff','#ffd0e2','#d0ffe6']],dance:'Moonflower bloom',world:'grove'});
 R('f','Wisp','moonhare','s',['#5f8f8a','#c8fff0','#d8f8ec'],()=>{const gl=glow('#a8ffe0',.65),g2=glow('#fff4a8',.6),bk=M('#3f6a68');A.moonhare({i:gl,c:'#c8fff0'});both(s=>{line('h',[[s*.75,.5],[s*1.05,.2],[s*.95,-.15],[s*1.2,-.4]],.035,gl,.1)});onTop(g=>{const p=B(.3,M('#d8f4e4'),0,.02,.36,g,1.15,.9,.35);p.rotation.x=-.35;both(s=>B(.055,bk,s*.13,.04,.47,g,1,1.4,.5));both(s=>{tube([[s*.24,.18,.32],[s*.42,.5,.24],[s*.3,.78,.22]],.045,'#d8f4e4',g);tube([[s*.4,.44,.25],[s*.62,.58,.22]],.035,'#d8f4e4',g)})},.7);wear(()=>{for(let i=0;i<11;i++){const a=PI+(i-5)*.42,q=cone(.24,.8-Math.abs(i-5)*.03,i%2?bk:'#4f7f7a',sin(a)*.5*Math.sqrt(bw),.98*bh,cos(a)*.5*Math.sqrt(bd),me,.12);q.rotation.set(PI+cos(a)*-.35,0,sin(a)*.35);q.scale.z=.45}});hand(1,g=>{tube([[0,.1,.05],[0,-.1,.05]],.02,g2,g);cyl(.16,.12,.26,glass('#d8fff0',.4),0,-.26,.05,g,6);cone(.2,.14,bk,0,-.12,.05,g,.1);cyl(.14,.16,.05,bk,0,-.41,.05,g,6);cone(.08,.2,gl,0,-.36,.05,g,.1)});X.o.legs.forEach(g=>B(.12,gl,0,-.2,.3,g,1.6,.25,2));spin(1,g=>ringOf(6,(a,i)=>{const f=G(sin(a)*1.55,(i%3)*.5-.35,cos(a)*1.55,g);B(.12,gl,0,0,0,f);taper([[0,.05,0],[.03,.2,0],[-.04,.36,0]],u=>.09*(1-u),gl,f);both(s=>B(.022,bk,s*.045,.01,.11,f))}))},{fx:['spark',['#a8ffe0','#fff4a8']],dance:'Follow the lights',world:'grove',eye:'#8fffd8'});

 // ---- Space Explorers ----
 const ear4=c=>top(()=>both(s=>{const w=cyl(.2,.2,.12,c,s*(HX+.02),0,.05,head);w.rotation.z=PI/2}));
 R('s','Blip','alien','c',['#a8e07a','#4cc8dc','#e4f8b8'],()=>A.alien());
 R('s','Bolt','robot','c',['#a8dce8','#ff9f5e','#e8f6f8'],()=>A.robot());
 R('s','Comet','hamster','c',['#ffd08a','#4aa7e8','#fff3df'],()=>{A.hamster({st:'#ff9f5e'});dome();suit('#f1ecdf','#ff9f43',panel('#dfe6e8',['#ff7f6e','#ffd45e','#7fe0b0']))});
 R('s','Luna','moonhare','c',['#e8e4dc','#6fb8e0','#fffaf0'],()=>{A.moonhare();spots('#cfcabf',8,.075)});
 R('s','Cosmo','duck','c',['#fff0d4','#ff8f5c','#fffaf0'],()=>{A.duck();onTop(g=>{const m=M('#5fb0dc');B(.82,m,0,-.06,-.1,g,1.1,.66,1.0);const v=B(.62,glass('#ffd98a',.6),0,.06,.26,g,1.2,.42,.78);v.rotation.x=-.3;both(s=>star(.12,'#fff0b0',s*.88,.06,-.05,g,.2).rotation.y=s*1.4)},.6);belly(g=>star(.15,'#5fb0dc',0,0,0,g,.2),.6)},{wing2:['#ffe0b0','#ffcf98']});
 R('s','Orbit','turtle','c',['#8fc4e8','#ffb84d','#e8f4f4'],()=>{A.turtle({s:'#5f9fd0',bareShell:1,sh:'#ffb98a',rim:'#fff0c4',pl:'#ff9f7a'});back(g=>{const r=hoop(1.12,.09,'#ffe3a0',0,-.02,-.2,g,1.2);r.scale.y=.8;r.rotation.y=.25})});
 R('s','Crater','sheep','c',['#c8ccd4','#ffd45e','#e8e8ea'],()=>{A.sheep({W:['#e8e8e4','#d4d6da','#f4f2ec']});top(()=>{for(const[a,e]of[[0,1.1],[1.7,.9],[-1.8,.95]]){const p=at('h',a,e,.24);const r=hoop(.13,.045,'#b8bcc6',p.p.x,p.p.y,p.p.z,head,0);r.quaternion.setFromUnitVectors(FZ,p.n)}})});
 R('s','Radar','raccoon','c',['#a4b4c8','#ff8f7a','#e8f0f6'],()=>{A.raccoon({m:'#4f6484'});top(()=>{const t=add(new T.TorusGeometry(1,.06,seg(10),seg(40),PI),M('#fff0dc'),0,0,.02,head);t.scale.set(HX+.03,HY+.05,1);both(s=>{const w=cyl(.24,.24,.16,'#ff8f7a',s*(HX+.03),-.02,.04,head);w.rotation.z=PI/2});tube([[1.08,-.1,.1],[1.0,-.42,.5],[.5,-.52,.86]],.035,'#fff0dc',head);B(.07,M('#ff8f7a'),.46,-.52,.87,head);const g=G(-.3,HY+.02,0,head);tube([[0,0,0],[-.05,.3,0]],.035,'#fff0dc',g);const d=cone(.2,.16,'#fff0dc',-.06,.36,.04,g,.3);d.rotation.x=-2.2})});
 R('s','Jupiter','capybara','r',['#f0b98a','#4cc8dc','#ffe6cc'],()=>{A.capybara({m:'#d08f62',n:'#8a5a42'});for(const[e,c]of[[.95,'#fff0d8'],[.55,'#d9885f'],[-.55,'#fff0d8']])line('h',Array.from({length:11},(_,i)=>[1.0+i*.43,e]),.055,c,.3);dot('h',2.1,.2,.2,'#e0604f',1.3,.8,.0,.3);top(()=>{const r=hoop(1.42,.08,'#ffe3a8',0,.32,-.05,head,1.42);r.rotation.y=.16;const q=hoop(1.24,.05,'#ffb98a',0,.32,-.05,head,1.42);q.rotation.y=.16})});
 R('s','Gizmo','robot','r',['#ffb55e','#4cc8dc','#ffe0b0'],()=>{A.robot({a:'#4cb0c8',l:'#8affc0',m:'#fff0dc'});back(g=>{const k=G(0,.05,-.14,g);cyl(.3,.3,.18,'#fff0dc',0,0,0,k).rotation.x=PI/2;ringOf(8,a=>bx(.13,.13,.16,'#4cb0c8',sin(a)*.34,cos(a)*.34,0,k).rotation.z=-a)})},{paw:'wheel',tip:'#4cb0c8',eye:'#8affc0'});
 R('s','Zorp','alien','r',['#ff9fb4','#ffe066','#ffdce4'],()=>A.alien({c:'#7ff0e0',three:1,d:'#fff0a8',i:'#ffd8e0'}));
 R('s','Uplink','owl','r',['#7f9ac0','#ffb84d','#e8eef6'],()=>{A.owl({f:'#f0f4fa',r:'#a8bcd8',b:'#ffb84d'});rear(()=>both(s=>{const g=G(s*.52*bw,.86*bh,-.44*bd,me);tube([[0,0,0],[s*.4,.1,-.05]],.045,'#dfe6ec',g);const p=G(s*.86,.16,-.06,g);p.rotation.z=s*.12;bx(.86,.52,.06,'#fff0dc',0,0,0,p);for(let i=0;i<3;i++)for(let j=0;j<2;j++)bx(.24,.2,.08,(i+j)%2?'#3f7fc0':'#5f9fdc',(i-1)*.27,(j-.5)*.23,0,p)}));onTop(g=>{const d=cone(.34,.24,'#fff0dc',0,.42,.05,g,.4);d.rotation.x=-2.3;tube([[0,.1,0],[0,.36,.0]],.05,'#dfe6ec',g);B(.07,glow('#ff8f7a',.6),0,.58,.22,g)},.72)});
 R('s','Meteor','hedgehog','r',['#ffd0a8','#4aa7e8','#ffe8cc'],()=>{A.hedgehog({c:glow('#ff8a3a',.45),c2:glow('#ffcf4a',.5),cap:'#e86a3a'})});
 R('s','Astro Nut','squirrel','r',['#d9905a','#4cc8dc','#ffe8cc'],()=>{A.squirrel({t2:'#ffe0b8'});dome();suit('#f4efe4','#4cc8dc',g=>{panel('#dfe6e8',['#ffd45e','#ff8f7a','#7fe0b0'])(g);const a=G(.2,.22,.0,g);B(.08,M('#c98f5a'),0,0,0,a,1,1.2,.7);B(.09,M('#8a5a3a'),0,.07,0,a,1.05,.55,.8)})});
 R('s','Nebula','octopus','r',['#5f7fc4','#ffd45e','#b8dcf0'],()=>{A.octopus({s:'#8fb8f0'});const c=['#ffb1d0','#8fe8f0','#ffe08a'].map(q=>glow(q,.55));for(let i=0;i<18;i++)dot('h',(i*2.4+.9)%6.28,.1+(i%6)*.22,.035+(i%3)*.02,c[i%3],1,1,.02,.6);onTop(g=>{for(let i=0;i<3;i++)star(.13-i*.02,c[2],(i-1)*.34,.2-Math.abs(i-1)*.08,.2,g,.3)})});
 R('s','Commander Maple','redpanda','e',['#e88a52','#4a8fd0','#7a4632'],()=>{A.redpanda({r:'#fff0d8'});dome();const o=M('#ff9f43');suit('#fff4e4','#4a8fd0',g=>{panel('#cfdce4',['#7fe0b0','#ffd45e','#ff7f6e','#6fe8f0'])(g);star(.08,'#ffcf5c',.26,.24,-.03,g,.3)});both(s=>B(.2,o,s*.52*bw,.98*bh,.02,me,1.1,.7,1.1));pack('#e4ecf0','#4a8fd0','#ff9f43');hand(1,g=>{tube([[0,-.5,0],[0,.95,0]],.035,'#e4ecf0',g);const f=bx(.52,.34,.03,'#4a8fd0',.28,.76,0,g);void f;star(.1,'#ffe08a',.28,.76,.0,g,.3);star(.1,'#ffe08a',.28,.76,-.05,g,.3)})},{limb:'#f4e6d4'});
 R('s','Saucer','alien','e',['#7fd8c4','#ff8fa8','#dcf8ec'],()=>{A.alien({c:'#ffe066'});onTop(g=>{const m=shiny('#c8d8e4');B(1.0,m,0,.12,0,g,1.32,.26,1.32);hoop(1.26,.06,'#ff8fa8',0,.12,0,g);B(.5,glass('#b8f8ff',.5),0,.26,0,g,1,.85,1);ringOf(10,(a,i)=>B(.085,glow(['#ffd45e','#7fe0b0','#ff8fa8'][i%3],.7),sin(a)*1.02,.24,cos(a)*1.02,g));B(.17,M('#ffb1c0'),0,.42,0,g);both(s=>B(.03,dark,s*.06,.45,.16,g))},.74)});
 R('s','Rover','robot','e',['#f4ede0','#ff8f43','#fff8ec'],()=>{A.robot({a:'#ff8f43',l:'#5fd0ff',m:'#cfd8de',p:'#4a5f74'});back(g=>{bx(.7,.44,.4,'#dfe6ea',0,-.05,-.18,g);const d=G(-.22,.34,-.2,g);tube([[0,-.2,0],[0,.24,0]],.04,'#cfd8de',d);const c=cone(.32,.24,'#fff4e4',0,.36,.1,d,.4);c.rotation.x=-2.1;B(.06,glow('#ff8f43',.6),0,.5,.24,d);const p=bx(.5,.05,.46,'#3f7fc0',.2,.24,-.16,g);p.rotation.x=.4;tube([[.32,.0,-.36],[.5,.5,-.4],[.58,.92,-.3]],.025,'#cfd8de',g);B(.06,glow('#5fd0ff',.7),.58,.95,-.3,g)});both(s=>onTop(g=>{const w=cyl(.13,.16,.2,'#4a5f74',s*.3,.36,.3,g);w.rotation.x=PI/2;B(.1,glow('#5fd0ff',.5),s*.3,.36,.42,g,1,1,.4)},.66))},{paw:'wheel',tip:'#ff8f43',eye:'#5fd0ff'});
 R('s','Stargazer','deer','e',['#4f6fa8','#ffd98a','#c4d8f0'],()=>{const st=glow('#ffe9a0',.7);A.deer({noHorn:1,w:'#a8c8f0',n:'#2f4878'});top(()=>both(s=>{const P=[[.3,.72,0],[.5,1.12,-.02],[.4,1.52,.04],[.82,1.28,.08],[1.0,1.62,.02]].map(p=>[s*p[0],p[1],p[2]]);for(const[a,b]of[[0,1],[1,2],[1,3],[3,4]])tube([P[a],[(P[a][0]+P[b][0])/2,(P[a][1]+P[b][1])/2,P[a][2]],P[b]],.03,'#c8e0ff',head);P.slice(1).forEach((p,i)=>star(.12-(i%2)*.03,st,...p,head,.35))}));spots(st,9,.045,'b');spin(1.2,g=>ringOf(5,(a,i)=>planet(g,.11+(i%2)*.05,['#ffb98a','#8fe0c0','#ffb1c8'][i%3],i%2?'#fff0c4':null,sin(a)*1.5,(i%3)*.4-.4,cos(a)*1.5)))},{limb:'#3f5c94',tip:'#ffd98a'});
 R('s','Eclipse','sloth','e',['#5f5a78','#ffb84d','#a8a0bc'],()=>{const su=glow('#ffc44a',.6);A.sloth({f:'#f0e0c8',d:'#3f3a58'});rear(()=>{const g=G(0,1.3,-.7,me);B(.98,M('#3a3654'),0,0,0,g,1,1,.16);hoop(1.0,.08,su,0,0,0,g,0);for(let i=0;i<16;i++){const a=i*.3927,p=cone(.13,.4+(i%2)*.18,su,sin(a)*1.04,cos(a)*1.04,0,g,.12);p.rotation.z=-a;p.scale.z=.4}});onTop(g=>{const t=[];for(let j=0;j<=8;j++){const a=-2.4+j/8*4.9+PI/2;t.push([cos(a)*.2,.3+sin(a)*.2,.1])}taper(t,u=>.07*sin(PI*(.06+u*.88)),su,g)},.72)});
 R('s','Rocket Rascal','raccoon','l',['#e4e8ec','#ff6f5e','#ffffff'],()=>{const st=shiny('#d8e4ec'),r=M('#ff6f5e'),fl=glow('#ff9a3a',.7),fy=glow('#ffe58a',.8);A.raccoon({m:'#4a5a74',w:'#ffffff'});onTop(g=>{B(.86,r,0,-.1,-.08,g,1.08,.66,1.02);line('h',[[0,1.7],[0,.75]],.09,'#fff4e4',.6);const v=B(.7,glass('#6fd8ff',.6),0,.02,.24,g,1.18,.34,.86);v.rotation.x=-.25;for(const s of[-1,1])horn([[s*.8,.1,-.1],[s*1.1,.36,-.3],[s*1.2,.7,-.56]],.13,'#ffcf5c',g)},.62);suit('#4a5a74','#ff6f5e',g=>{star(.2,'#ffcf5c',0,0,.0,g,.3)});back(g=>{both(s=>{const q=G(s*.4,.16,-.22,g);cyl(.24,.27,.9,st,0,0,0,q);cone(.25,.5,r,0,.46,0,q,.14);hoop(.25,.045,'#ffcf5c',0,.2,0,q);cyl(.14,.24,.18,'#5f7080',0,-.52,0,q);cone(.2,.62,fl,0,-.6,0,q,.1).rotation.x=PI;cone(.11,.42,fy,0,-.6,.06,q,.1).rotation.x=PI;const f=cut([[0,.1],[s*.34,-.2],[s*.34,-.5],[0,-.36]].sort((a,b)=>0),.05,r,q);f.position.set(s*.2,0,0)});cyl(.2,.2,.5,'#ffcf5c',0,.1,-.14,g)});X.o.legs.forEach(g=>{B(.27,r,0,-.07,.09,g,1,.66,1.25)});spin(1,g=>ringOf(7,(a,i)=>star(.08+(i%2)*.04,fy,sin(a)*1.6,(i%4)*.35-.4,cos(a)*1.6,g,.3)))},{limb:'#4a5a74',fx:['spark',['#ffd45e','#ff9f5e','#fff0c4']],dance:'Three, two, one'});
 R('s','Prisma','alien','l',['#c8f0f4','#ffb1d0','#f4ffff'],()=>{const C=['#7fe8f8','#ffb1d8','#ffe58a','#a8ffd0'];A.alien({c:'#ffb1d8',d:glow('#8ff0ff',.5),i:'#ffd0e8'});top(()=>{[[0,.8,.1,.13,.62,.0,0],[.3,.74,.02,.11,.46,-.1,-.4],[-.3,.74,.02,.11,.46,-.1,.4],[.55,.55,-.1,.09,.36,-.2,-.75],[-.55,.55,-.1,.09,.36,-.2,.75]].forEach(([x,y,z,r,h,a,b],i)=>gem(head,r,h,C[i%4],x,y,z,a,b))});back(g=>{for(let i=0;i<7;i++){const a=(i-3)*.42;gem(g,.12-Math.abs(i-3)*.012,.72-Math.abs(i-3)*.08,C[i%4],sin(a)*.42,.12+cos(a)*.3,-.12,-.35,-a)}});wear(()=>{both(s=>{gem(me,.1,.26,C[0],s*.6*bw,.95*bh,.05,0,-s*.7);gem(me,.08,.2,C[1],s*.7*bw,.8*bh,.0,0,-s*1.1)});belly(g=>{const o=add(new T.OctahedronGeometry(.17,0),glow('#ffb1d8',.45),0,.0,.03,g);o.scale.y=1.3},.62)});spin(1.1,g=>ringOf(8,(a,i)=>{const o=add(new T.OctahedronGeometry(.1+(i%2)*.05,0),glow(C[i%4],.45),sin(a)*1.55,(i%4)*.4-.5,cos(a)*1.55,g);o.scale.y=1.6;o.rotation.y=i}))},{fx:['spark',['#8ff0ff','#ffc4e0','#fff0a8']],dance:'Crystal hum'});
 R('s','Galaxia','unicorn','m',['#3a4f8c','#ffd98a','#8fb0e8'],()=>{const P=['#ff9fc8','#8fd8ff','#ffe08a','#a8f0d8'].map(c=>glow(c,.5)),st=glow('#fff0b0',.8);A.unicorn({m:P,h:glow('#ffe9a0',.6),mz:'#7f9cd8'});for(let i=0;i<16;i++)dot('h',(i*2.4+.95)%6.28,.1+(i%5)*.26,.03+(i%3)*.014,st,1,1,.02,.6);wings((g,s)=>{for(let i=0;i<5;i++){const u=1.15-i*.42,l=B(.5-i*.055,P[i%4],s*cos(u)*.7,sin(u)*.74+.08,-i*.025,g,1.55,.36,.12);l.rotation.z=s*u;star(.07,st,s*cos(u)*1.42,sin(u)*1.46+.08,0,g,.3)}});onTop(g=>{const r=hoop(.92,.045,P[0],0,.36,-.2,g,1.25);r.rotation.y=.3;const q=hoop(1.04,.035,P[1],0,.36,-.2,g,1.25);q.rotation.y=.3},.5);wear(()=>{for(let i=0;i<12;i++)dot('b',i*2.4,-.4+(i%5)*.24,.04,st,1,1,.02,.6);belly(g=>{const p=[];for(let i=0;i<=22;i++){const a=i*.42,r=.2*(1-i/25);p.push([cos(a)*r,sin(a)*r*.8,0])}taper(p,u=>.035*(1-u*.4),P[0],g,44);B(.05,st,0,0,.02,g)},.62)});X.o.legs.forEach((g,i)=>hoop(.24,.04,P[i],0,.06,.03,g));spin(1.05,g=>ringOf(8,(a,i)=>i%2?planet(g,.13+(i%4)*.03,['#ffb98a','#8fe0c0','#8fb8ff','#ffb1c8'][i>>1],i%4===1?'#fff0c4':null,sin(a)*1.65,(i%3)*.45-.5,cos(a)*1.65):star(.1,st,sin(a)*1.65,sin(i)*.6,cos(a)*1.65,g,.3)))},{limb:'#34487f',fx:['star',['#ffb8d8','#a8e0ff','#fff0b0']],dance:'Milky Way gallop',world:'galaxy'});
 R('s','Visitor Zero','robot','s',['#f8f4e8','#3a4660','#ffffff'],()=>{const gd=gold(),l=glow('#7ffff0',.8),bk=shiny('#3a4660');A.robot({m:gd,l:'#7ffff0',a:'#3a4660',p:'#26304a'});onTop(g=>{for(let i=0;i<3;i++){const r=hoop(.55+i*.17,.04,i%2?l:gd,0,.52+i*.13,-.12,g,1.25+i*.12);r.rotation.y=(i-1)*.2}},.62);both(s=>{line('h',[[s*.5,.9],[s*.95,.55],[s*1.1,.0],[s*.9,-.45]],.03,l,.3)});wear(()=>{for(let i=0;i<9;i++){const a=PI+(i-4)*.36,p=G(sin(a)*.56*Math.sqrt(bw),1.0*bh,cos(a)*.55*Math.sqrt(bd),me);p.rotation.y=a;const q=cone(.24,.72,i%2?bk:gd,0,0,0,p,.2);q.scale.z=.25;q.rotation.x=.9}belly(g=>{const o=add(new T.OctahedronGeometry(.19,0),l,0,.02,.1,g);o.scale.y=1.25;hoop(.27,.035,gd,0,.02,.05,g,0)},.62);hoop(.62,.05,gd,0,.36*bh,0,me).scale.set(bw,bd*.95,1)});back(g=>{for(let i=0;i<6;i++){const s=i%2?1:-1,k=i>>1,q=G(s*(.42+k*.3),.2+k*.34,-.24-k*.06,g);q.rotation.z=-s*(.5+k*.22);bx(.13,.62-k*.08,.07,k%2?gd:bk,0,0,0,q);bx(.045,.46-k*.08,.085,l,0,0,0,q)}});spin(1.0,g=>ringOf(6,(a,i)=>{const q=G(sin(a)*1.65,(i%2)*.7-.35,cos(a)*1.65,g);q.rotation.y=a;const o=add(new T.BoxGeometry(.2,.2,.2),i%2?gd:bk,0,0,0,q);o.rotation.set(.6,.6,0);hoop(.2,.02,l,0,0,0,q,.4)}))},{tip:'#ffcf5c',fx:['spark',['#8ffff0','#ffe9a0']],dance:'First contact',world:'galaxy',eye:'#7ffff0'});

 // ---- Sweet Bakery ----
 const toast=(g,w,h,x,y,z,c='#e0a060',c2='#ffe8c0')=>{const q=G(x,y,z,g),p=k=>[[-.5,-.5],[.5,-.5],[.5,.18],[.6,.36],[.4,.56],[0,.6],[-.4,.56],[-.6,.36],[-.5,.18]].map(([a,b])=>[a*w*k,b*h*k]);cut(p(1),.12,c,q).position.z=-.06;cut(p(.8),.15,c2,q).position.z=-.075;return q},cakeT=(g,r,h,y,c,ic,n=9)=>{cyl(r,r*1.02,h,c,0,y+h/2,0,g,34);const i=M(ic,{roughness:.35});cyl(r*1.03,r*1.03,h*.3,i,0,y+h*.9,0,g,34);ringOf(n,(a,j)=>B(r*.2,i,sin(a)*r*.96,y+h*(.72-(j%3)*.1),cos(a)*r*.96,g,1,1.5,.5).rotation.y=a)};
 R('b','Crumb','hamster','c',['#e8b27a','#ff8f7a','#fff3df'],()=>{A.hamster({st:'#b5763f'});onTop(g=>{const c=cookie(g,.4,.05,.3,.02);c.rotation.set(-.35,.1,.12)})});
 R('b','Loaf','corgi','c',['#e8a55e','#ff7f6e','#fff3df'],()=>{A.corgi();back(g=>{const l=M('#d98f48');B(.6,l,0,-.06,-.12,g,1.15,.85,.8);for(let i=0;i<3;i++){const s=B(.2,M('#ffe0a8'),(i-1)*.34,.3-Math.abs(i-1)*.04,-.34,g,.35,.7,1.2);s.rotation.set(.7,0,.3)}})});
 R('b','Muffin','cat','c',['#ffe0b8','#4cc8dc','#fff6e8'],()=>{A.cat({t:'#e0a868'});onTop(g=>{for(let i=0;i<14;i++){const a=i*.449;cyl(.05,.045,.26,i%2?'#ffb1a0':'#ff9f8e',sin(a)*.42,.06,cos(a)*.42,g,8)}cyl(.4,.36,.26,'#ffb1a0',0,.06,0,g);B(.52,M('#c98a50'),0,.26,0,g,1,.62,1);for(let i=0;i<9;i++)B(.06,M('#5f3a28'),sin(i*2.4)*.34,.42-(i%3)*.08+(i%2)*.06,cos(i*2.4)*.34,g)},.7)});
 R('b','Pancake','capybara','c',['#c9905e','#ffd45e','#f0d0a4'],()=>{A.capybara();onTop(g=>{for(let i=0;i<4;i++)cyl(.5-(i%2)*.03,.5-(i%2)*.03,.11,i%2?'#ffd99a':'#e8ab62',(i%2)*.03,.1+i*.12,0,g,32);const s=M('#c9742e',{roughness:.12});B(.42,s,0,.54,0,g,1.05,.16,1.05);for(const[a,l]of[[.3,.3],[-.8,.22],[1.4,.26],[2.8,.3]])taper([[sin(a)*.4,.54,cos(a)*.4],[sin(a)*.53,.44,cos(a)*.53],[sin(a)*.54,.48-l,cos(a)*.54]],u=>.06,s,g);bx(.17,.08,.17,'#fff0a0',0,.62,0,g).rotation.y=.5})});
 R('b','Sprinkles','sheep','c',['#ffe0c8','#ff9fb0','#fff0e0'],()=>{A.sheep({w:'#fff4f0'});for(let i=0;i<26;i++){const h=i%2,a=(1+i*2.4)%6.28;if((a<1||a>5.28)&&h)continue;const p=at(h?'h':'b',a,h?.4+(i%5)*.2:-.4+(i%5)*.2,.22).p,b=B(.045,M(['#ff7f8e','#ffd45e','#4cc8dc','#7fd07a'][i%4]),p.x,p.y,p.z,h?head:me,.6,1.7,.6);b.rotation.set(i,0,i*2)}});
 R('b','Jam','duck','c',['#ffd0a8','#ff6f7a','#fff0dc'],()=>{A.duck({b:'#ff9f3a'});onTop(g=>{const j=M('#f0505f',{roughness:.15});cyl(.32,.32,.36,glass('#ffd0d0',.4),0,.24,0,g);cyl(.29,.29,.3,j,0,.22,0,g);cyl(.35,.35,.09,'#fff0dc',0,.46,0,g);ringOf(12,a=>B(.05,M('#ff8f9c'),sin(a)*.36,.42,cos(a)*.36,g));bx(.24,.16,.02,'#fff6e8',0,.22,.325,g)},.72)},{wing2:['#ffbf8e','#ffb07a']});
 R('b','Toasty','mouse','c',['#d9a470','#4cc8dc','#ffeccc'],()=>{A.mouse();back(g=>{const t=toast(g,.95,1.0,0,.08,-.16);bx(.22,.2,.08,'#fff08a',.05,.05,-.12,t);void t})});
 R('b','Donut','otter','c',['#b07a50','#ff9fb0','#ffe8cc'],()=>{A.otter({noShell:1});wear(()=>{const t=hoop(.68,.19,'#e0a566',0,.44*bh,0,me);t.scale.set(bw,bd,1);const i=hoop(.68,.175,M('#ff9fb8',{roughness:.3}),0,.5*bh,0,me);i.scale.set(bw,bd,1);for(let j=0;j<16;j++){const a=j*.393,b=B(.045,M(['#fff6ea','#ffd45e','#4cc8dc'][j%3]),sin(a)*.72*bw,.5*bh+.16,cos(a)*.72*bd,me,.6,.6,1.6);b.rotation.y=a*3}});onTop(g=>donut(g,.22,'#ff9fb8',.3,.2,.2).rotation.set(-.9,.2,0))});
 R('b','Macaron','turtle','r',['#ffd9c0','#7fd8c0','#fff4e0'],()=>{A.turtle({s:'#ffb8a0',bareShell:1,sh:'#ffb1c0',rim:'#fff6e4',pl:'#ffc4d0'});onTop(g=>{for(const[i,c]of[[0,'#a8e0d0'],[1,'#ffe08a']]){const q=G(i?-.24:.2,.16+i*.04,.1-i*.12,g);q.rotation.z=i?.3:-.2;B(.23,M(c),0,.1,0,q,1,.5,1);B(.23,M(c),0,-.06,0,q,1,.5,1);cyl(.21,.21,.07,'#fff6e4',0,.02,0,q)}})});
 R('b','Croissant','lobster','r',['#e8a04e','#ff8f7a','#ffdca0'],()=>{A.lobster({c:'#ffcf8a',t:'#c97f34'});onTop(g=>{const p=[];for(let i=0;i<=10;i++){const a=-1.25+i*.25;p.push([sin(a)*.62,.3-cos(a)*.3+.16,cos(a)*.1])}taper(p,u=>.26*sin(PI*(.1+u*.8)),'#e8a04e',g,40);for(let i=1;i<8;i++){const a=-1.25+i*.3125,r=hoop(.27*sin(PI*(.1+i/8*.8)),.028,'#b9742c',sin(a)*.62,.46-cos(a)*.3,cos(a)*.1,g,0);r.rotation.set(0,PI/2,0);r.rotation.z=0;r.rotation.y=PI/2-a*.4}},.7)});
 R('b','Cherry Tart','redpanda','r',['#ff9f86','#ffe08a','#a8504a'],()=>{A.redpanda({r:'#ffe8d0',tt:'#e0505a',t:'#e0605a',i:'#a8504a'});onTop(g=>{cyl(.5,.4,.2,'#e0a05a',0,.12,0,g);ringOf(14,a=>B(.09,M('#d08f48'),sin(a)*.5,.22,cos(a)*.5,g));B(.45,M('#fff0c4'),0,.2,0,g,1,.25,1);for(let i=0;i<7;i++)B(.13,M('#f0404f',{roughness:.15}),i?sin(i*1.047)*.27:0,i?.32:.38,i?cos(i*1.047)*.27:0,g)})},{limb:'#a8504a'});
 R('b','Chef Baguette','raccoon','r',['#c4b4a4','#ff7f6e','#f8efe0'],()=>{A.raccoon({m:'#7a6658'});onTop(g=>{const w=M('#fff8ec');cyl(.44,.4,.34,w,0,.16,0,g);ringOf(7,a=>B(.24,w,sin(a)*.3,.46,cos(a)*.3,g));B(.3,w,0,.56,0,g)});back(g=>{both(s=>{const q=G(s*.1,.16,-.2-(s>0?.16:0),g);q.rotation.z=s*.62;B(.17,M('#d9954e'),0,0,0,q,1,5,1);for(let i=0;i<4;i++){const l=B(.1,M('#ffe0a8'),0,(i-1.5)*.34,-.12,q,1.3,.5,.7);l.rotation.z=.6}})});belly(g=>both(s=>{B(.12,M('#ff7f6e'),s*.11,0,0,g,1.1,.8,.5).rotation.z=s*.35}),.86)});
 R('b','Pretzel','monkey','r',['#b5774a','#ffd45e','#ffe4c0'],()=>{A.monkey();back(g=>{const c=M('#a8602c',{roughness:.3}),p=[];for(let i=0;i<=30;i++){const a=i/30*2*PI;p.push([.72*sin(a)*(1-.25*cos(2*a)),.1+.6*(cos(a)*.8-.32*cos(2*a)),-.2+.05*sin(3*a)])}tube(p,.12,c,g);both(s=>tube([[s*.1,-.05,-.18],[s*-.2,.1,-.1],[s*-.42,.5,-.2]],.1,c,g));for(let i=0;i<14;i++){const a=i*.449;B(.035,M('#fff8f0'),.72*sin(a)*(1-.25*cos(2*a)),.1+.6*(cos(a)*.8-.32*cos(2*a)),-.33,g)}});onTop(g=>{const w=M('#fff0dc');B(.5,w,0,.1,0,g,1,.6,1);B(.5,M('#ff7f6e'),0,.06,0,g,1.03,.3,1.03)})});
 R('b','Waffles','ankylo','r',['#f0c078','#ff8f9c','#fff0cc'],()=>{A.ankylo({a:'#e09f50',b:'#fff0b0',bareShell:1});rear(()=>{const g=G(0,.7*bh,-.52*bd,me),w=bx(1.25*bw,1.15,.26,'#e8ab5a',0,0,0,g);void w;for(let i=0;i<5;i++){bx(.08,1.17,.34,'#c9823a',(i-2)*.29*bw,0,0,g);bx(1.27*bw,.08,.34,'#c9823a',0,(i-2)*.27,0,g)}bx(.3,.3,.12,'#fff3a0',.05,.1,-.22,g).rotation.z=.2;const s=M('#b5622a',{roughness:.12});for(const[x,l]of[[-.3,.5],[.1,.7],[.4,.42]])taper([[x,.55,-.2],[x+.03,.3,-.24],[x,.55-l,-.24]],u=>.08,s,g)})});
 R('b','Meringue','seal','r',['#fff4e4','#7fd8e0','#ffffff'],()=>{A.seal({w:'#fffdf8',e:'#e0b88a'});onTop(g=>{cream(g,'#fffaf0',1.05,0,.06,0);for(let i=0;i<5;i++)B(.05,M('#ffb1c0'),sin(i*1.257)*.36,.3,cos(i*1.257)*.36,g)});back(g=>{for(const[x,y,k]of[[0,.12,.62],[.3,-.24,.5],[-.3,-.24,.5]]){const c=cream(g,'#fffaf0',k,x,y,-.06);c.rotation.x=-1.4}})});
 R('b','Cupcake Fawn','deer','e',['#e8b088','#ff9fb0','#fff3e4'],()=>{A.deer({h:'#8a5a40',n:'#ff7f8e'});const ic=M('#ff9fb8',{roughness:.35});wear(()=>{for(let i=0;i<20;i++){const a=i*.314;cyl(.085,.06,.42,i%2?'#fff0dc':'#ffd45e',sin(a)*.62*bw,.3*bh,cos(a)*.6*bd,me,8)}for(const[y,r,n]of[[.58,.64,14],[.76,.58,12]])ringOf(n,a=>B(.14,ic,sin(a)*r*bw,y*bh,cos(a)*r*.96*bd,me),y);sprink(me,14,.68,.6,.3)});onTop(g=>{cream(g,ic,.86,0,.02,0);cherry(g,1,0,.62,0);sprink(g,9,.36,.08,.3)},.66)});
 R('b','Eclair','corgi','e',['#f0b878','#7fd8c0','#fff6e8'],()=>{A.corgi();const ch=M('#6b3f2a',{roughness:.2});wear(()=>{B(.68,M('#e8a860'),0,.6*bh,-.02,me,bw*1.03,.8*bh,1.02*bd);B(.69,ch,0,.72*bh,-.06,me,bw*1.02,.6*bh,1.0*bd);ringOf(9,(a,i)=>B(.1,ch,sin(a)*.68*bw,(.5-(i%3)*.05)*bh,cos(a)*.66*bd,me,1,1.6,.6));B(.4,M('#fff6e4'),0,.66*bh,.36*bd,me,1,1.1,.85);for(let i=0;i<5;i++)line('b',[[1.6+i*.8,.95],[1.8+i*.8,.62]],.03,'#fff0dc',2)});onTop(g=>{B(.56,ch,0,.08,0,g,1.1,.42,1.05);ringOf(8,(a,i)=>B(.1,ch,sin(a)*.56,-.02-(i%2)*.06,cos(a)*.52,g,1,1.5,.7));cream(g,'#fff6e4',.5,0,.24,0);star(.12,gold(),0,.62,.03,g,.3)})});
 R('b','Gumdrop','hedgehog','e',['#ffe4cc','#4cc8dc','#fff4e4'],()=>{A.hedgehog({c:'#ffd8c4',c2:'#ffe4d4',cap:'#ffc4b0'});const C=['#ff7f8e','#ffd45e','#7fd07a','#4cc8dc','#ff9f5e'];top(()=>{for(let r=0;r<5;r++)ringOf([5,9,11,11,9][r],(a,i)=>{const q=a>PI?2*PI-a:a;if(q<[.4,.8,1.2,1.35,1.5][r])return;out('h',a,[1.3,.9,.5,.1,-.3][r],.02,g=>{const m=M(C[(i+r)%5],{roughness:.35});B(.15,m,0,.07,0,g,1,1.25,1);cyl(.15,.16,.06,m,0,0,0,g,14)})},r*.35)})});
 R('b','Boba','cat','e',['#c99a70','#7fd8c0','#fff3e0'],()=>{A.cat({t:'#8f5f40'});onTop(g=>{const q=G(0,.02,0,g);cyl(.42,.34,.66,glass('#fff0dc',.42),0,.34,0,q);cyl(.38,.335,.46,'#e0b088',0,.26,0,q);for(let i=0;i<14;i++)B(.06,M('#4a2f28'),sin(i*2.4)*.3,.08+(i%3)*.07,cos(i*2.4)*.3,q);const d=add(new T.SphereGeometry(.43,seg(26),seg(10),0,2*PI,0,PI/2),glass('#f0fbff',.4),0,.66,0,q);void d;hoop(.42,.03,'#7fd8c0',0,.67,0,q);const s=cyl(.07,.07,.9,'#ff8f9c',.1,.86,0,q,14);s.rotation.z=-.2;for(let i=0;i<3;i++){const h=hoop(.072,.018,'#fff6ea',.06+i*.05,.72+i*.22,0,q);h.rotation.y=-.2}});belly(g=>{B(.13,M('#fff3e0'),0,0,0,g,1,1,.4);both(s=>B(.02,dark,s*.05,.02,.05,g));for(let i=0;i<3;i++)B(.04,M('#4a2f28'),(i-1)*.1,-.17,.0,g)},.6)});
 R('b','Tiered Hoot','owl','e',['#fff0dc','#ff9fb0','#fffaf0'],()=>{A.owl({f:'#fffaf0',r:'#ffc4b0',b:'#ffb84d',t:'#ffd0b8'});onTop(g=>{cakeT(g,.52,.26,.02,'#ffe0c0','#ff9fb8',12);cakeT(g,.38,.24,.28,'#ffe0c0','#fff6ea',10);cakeT(g,.24,.22,.52,'#ffe0c0','#a8e4e8',8);cherry(g,.8,0,.86,0);ringOf(5,(a,i)=>{B(.055,M(['#f0505a','#ffd45e'][i%2]),sin(a)*.44,.34,cos(a)*.44,g)})});wear(()=>{for(let i=0;i<13;i++){const a=(i-6)*.24;B(.07,M('#fffaf4'),sin(a)*.62*bw,(.72-Math.abs(sin(i*PI/4))*.1)*bh,cos(a)*.6*bd,me)}})},{wing2:['#ffe0d0','#ffc4b0']});
 R('b','Fondue Dragon','dragon','l',['#8a5238','#ffcf5c','#ffe8c8'],()=>{const ch=M('#5f3324',{roughness:.15}),w=M('#fff3e0',{roughness:.25}),gd=gold();A.dragon({sp:'#ff6f7a',h:'#fff0d8',b:'#ffe8c8',w:'#ffd0a0'});top(()=>{B(.86,ch,0,.18,-.1,head,1.1,.84,1.0);ringOf(13,(a,i)=>{const p=at('h',a,.42-(i%3)*.1,.0).p;if(p.z>.5&&Math.abs(p.x)<.75)return;B(.13,ch,p.x,p.y,p.z,head,1,1.5+(i%2)*.4,1)});const g=G(0,.88,-.05,head);const s=M('#f0404f',{roughness:.2});B(.26,s,0,.16,0,g,1,1.15,1);ringOf(5,a=>{const l=leaf(g,sin(a)*.14,.42,cos(a)*.14,.12,'#6fc76a',0,a);l.rotation.x=1.1});for(let i=0;i<8;i++)B(.022,M('#ffe08a'),sin(i*2.4)*.22,.1+(i%3)*.08,cos(i*2.4)*.22,g)});wear(()=>{ringOf(10,(a,i)=>{if(cos(a)>.75)return;B(.2,ch,sin(a)*.56*bw,(.86-(i%3)*.08)*bh,cos(a)*.54*bd,me,1,1.7,.7)});for(let i=0;i<8;i++)line('b',[[1.1+i*.55,.7],[1.35+i*.55,.35]],.03,w,2.5)});hand(1,g=>{tube([[0,-.3,0],[0,.8,0]],.03,gd,g);B(.16,M('#ffe0a0'),0,.86,0,g);B(.165,ch,0,.92,0,g,1,.85,1)});spin(1.0,g=>ringOf(8,(a,i)=>i%2?B(.11,M(['#fff3e0','#ff9fb0'][(i>>1)%2]),sin(a)*1.55,(i%3)*.4-.4,cos(a)*1.55,g,1,.85,1):bx(.2,.2,.1,i%4?ch:'#c98a5a',sin(a)*1.55,sin(i)*.5,cos(a)*1.55,g).rotation.set(i,i,0)))},{limb:'#7a4630',claw:'#fff0d8',fx:['spark',['#ffd98a','#ff9f7a','#fff0dc']],dance:'Chocolate swirl'});
 R('b','Royal Icing','unicorn','l',['#fff8f0','#ff8fa8','#fffdf8'],()=>{const gd=gold(),C=['#ffb1c4','#a8e4e8','#ffe6a0','#c8f0c8'];A.unicorn({m:C,h:gd,mz:'#ffe8dc'});onTop(g=>{cakeT(g,.44,.24,.0,'#fff3e0','#ffb1c4',11);cakeT(g,.28,.22,.24,'#fff3e0','#a8e4e8',8);hoop(.2,.05,gd,0,.5,0,g);ringOf(5,a=>{cone(.055,.2,gd,sin(a)*.19,.52,cos(a)*.19,g,.2)});B(.09,M('#f0505f',{roughness:.2}),0,.6,0,g)},.7);wear(()=>{for(let r=0;r<3;r++)ringOf(17,(a,i)=>{const b=B(.19,M(C[(r+(i%2))%4]),sin(a)*(.62+r*.12)*bw,(.52-r*.13)*bh,cos(a)*(.6+r*.12)*bd,me,.8,.42,1.2);b.rotation.y=a});ringOf(14,a=>B(.06,shiny('#ffe08a'),sin(a)*.63*bw,.62*bh,cos(a)*.61*bd,me));both(s=>B(.2,M('#ffb1c4'),s*.52*bw,.96*bh,.03,me,1.1,.85,1.1))});back(g=>{both(s=>{const b=G(s*.34,.08,-.12,g);b.rotation.z=s*.35;B(.34,M('#ff8fa8'),0,0,0,b,1.1,.72,.4);taper([[0,-.1,0],[s*-.05,-.46,-.05],[s*.1,-.82,-.12]],u=>.12*(1-u*.2),'#ff8fa8',b)});B(.14,gd,0,.08,-.16,g)});spin(1,g=>ringOf(8,(a,i)=>i%2?cream(g,C[i>>1],.32,sin(a)*1.6,(i%3)*.4-.4,cos(a)*1.6):star(.1,gd,sin(a)*1.6,sin(i)*.5,cos(a)*1.6,g,.3)))},{fx:['heart',['#ffb1c4','#ffe6a0','#a8e4e8']],dance:'Piping parade'});
 R('b','Caramel Phoenix','phoenix','m',['#ffb04a','#ff7f5e','#ffe8b0'],()=>{const am=M('#e8842a',{roughness:.08,emissive:Pals.col('#ff9f3a'),emissiveIntensity:.35}),gd=gold(),sg=glow('#fff0a8',.6);A.phoenix({c:[am,glow('#ffc24a',.4),glow('#fff0b0',.45)],e:'#fff3d0'});onTop(g=>{hoop(.5,.06,gd,0,.0,0,g);ringOf(9,(a,i)=>B(.07,i%2?M('#fffaf0'):am,sin(a)*.51,.04,cos(a)*.48,g))},.7);wear(()=>{for(let i=0;i<9;i++){const a=i*.698;taper([[sin(a)*.5*bw,.86*bh,cos(a)*.5*bd],[sin(a)*.64*bw,.62*bh,cos(a)*.62*bd],[sin(a)*.65*bw,(.4-(i%3)*.07)*bh,cos(a)*.63*bd]],u=>.09*(.7+.5*u),am,me)}belly(g=>donut(g,.13,'#ffe08a',0,0,-.02,'#e8842a'),.6)});rear(()=>{const g=G(0,1.0*bh,-.62*bd,me),p=[];for(let i=0;i<=40;i++){const a=i*.45,r=.16+i*.019;p.push([cos(a)*r,sin(a)*r,-.18])}taper(p,u=>.035+.02*sin(u*20),sg,g,90)});spin(1.1,g=>ringOf(10,(a,i)=>i%2?B(.1,am,sin(a)*1.7,(i%4)*.35-.4,cos(a)*1.7,g,1,1.3,1):star(.1,sg,sin(a)*1.7,sin(i)*.6,cos(a)*1.7,g,.3)))},{tip:'#ffcf5c',armC:'#ff9a3f',wing2:['#ffcf5a','#ffe9a0'],fx:['spark',['#ffd45e','#ff9f4a','#fff3c0']],dance:'Caramel blaze',world:'oven'});
 R('b','Midnight Snack','cat','s',['#4a4a6a','#ffe08a','#8a8ab0'],()=>{const st=glow('#fff0a0',.7),bl=glow('#8fd8ff',.5),gd=gold();A.cat({t:'#6f6f9a',m:'#c8c8e4',i:'#ffc4b0',tt:st});for(let i=0;i<12;i++)dot('h',(i*2.4+1)%6.28,.2+(i%5)*.24,.035+(i%3)*.012,i%3?st:bl,1,1,.02,.6);onTop(g=>{const c=M('#6f7fc0');B(.6,c,0,.04,0,g,1.06,.6,1.02);taper([[0,.3,0],[.34,.72,-.04],[.8,.62,.02],[1.0,.2,.1]],u=>.3*(1-u*.78),c,g);hoop(.62,.1,'#fff3dc',0,-.03,0,g);const k=cookie(g,.17,1.0,.08,.12,'#ffe08a');void k;for(const[a,e]of[[.5,.6],[-.6,.7],[1.6,.5],[3,.8]])star(.07,st,sin(a)*cos(e)*.63,.04+sin(e)*.38,cos(a)*cos(e)*.62,g,.2)},.68);wear(()=>{for(let i=0;i<9;i++){const a=PI+(i-4)*.38,q=cone(.27,.84,i%2?'#5f6fae':'#6f7fc0',sin(a)*.52*Math.sqrt(bw),.98*bh,cos(a)*.52*Math.sqrt(bd),me,.14);q.rotation.set(PI+cos(a)*-.4,0,sin(a)*.4);q.scale.z=.45}belly(g=>{const t=[];for(let j=0;j<=8;j++){const a=.7+j/8*4.9;t.push([cos(a)*.17,sin(a)*.17,0])}taper(t,u=>.07*sin(PI*(.06+u*.88)),st,g)},.6)});hand(1,g=>{cyl(.17,.15,.3,glass('#f0fbff',.55),0,.04,.06,g);cyl(.155,.14,.22,'#ffffff',0,.02,.06,g)});hand(-1,g=>{cookie(g,.2,0,.0,.12)});spin(1.0,g=>ringOf(8,(a,i)=>{const x=sin(a)*1.6,z=cos(a)*1.6,y=(i%4)*.38-.5;if(i%4===0)donut(g,.13,'#ff9fb8',x,y,z).rotation.y=a;else if(i%4===2)cookie(g,.16,x,y,z).rotation.y=a;else star(.1,i%4===1?st:bl,x,y,z,g,.3)}))},{fx:['star',['#fff0a0','#a8e0ff']],dance:'Tiptoe to the kitchen',world:'oven',eye:'#ffe58a'});

 // ---- Dino Island ----
 R('d','Rumble','longneck','c',['#8fc4e0','#ffd45e','#e8f4e8'],()=>A.longneck());
 R('d','Swoop','ptero','c',['#ffb07a','#4cc8dc','#ffe8cc'],()=>A.ptero());
 R('d','Clubby','ankylo','c',['#a8d08a','#ff8f7a','#f3f4cc'],()=>A.ankylo());
 R('d','Toot','parasaur','c',['#8fd8c0','#ff7f6e','#e8f8dc'],()=>A.parasaur());
 R('d','Zoom','raptor','c',['#a8d86a','#ff8f5c','#f3f8c0'],()=>A.raptor());
 R('d','Bonk','pachy','c',['#c4a8d8','#ffd45e','#f0e4f4'],()=>A.pachy({c:'#ff9fb0'}));
 R('d','Hatchy','trex','c',['#9fdc7a','#ff9fa8','#f8f4c0'],()=>{A.trex({sp:'#ffd45e',st:'#7fbf5a'});eggHat('#fff6e4','#ffcf8a');wear(()=>{const m=M('#fff6e4',{side:T.DoubleSide}),s=add(new T.SphereGeometry(.72,seg(30),seg(12),0,2*PI,PI*.56,PI*.44),m,0,.66*bh,0,me);s.scale.set(bw,1.0*bh,bd);ringOf(11,(a,i)=>{const p=cone(.15,.22+(i%2)*.07,'#fff6e4',sin(a)*.7*bw,.5*bh,cos(a)*.69*bd,me,.12);p.rotation.y=a;p.scale.z=.4})})});
 R('d','Sails','spino','c',['#7fb8e0','#ffb84d','#e8f0f0'],()=>A.spino());
 R('d','Leafy','longneck','r',['#8fcf7a','#ff9f5e','#f0f8cc'],()=>{A.longneck({c:'#5fa85a'});for(let i=0;i<5;i++){const q=G(i%2?.24:-.24,1.18*bh+i*.17,.12-(i%2)*.2,me);leaf(q,0,0,0,.16,i%2?'#5fb85a':'#a8e07a',i%2?-1:1,.4)}onTop(g=>{for(let i=0;i<6;i++){const a=i*1.047,p=[[0,.1,0],[sin(a)*.4,.36,cos(a)*.4],[sin(a)*.76,.16,cos(a)*.76]];taper(p,u=>.09*(1-u*.7),i%2?'#5fb85a':'#7fd06a',g)}both(s=>B(.11,M('#b5764a'),s*.12,.08,.1,g))},.62)});
 R('d','Sunset Swoop','ptero','r',['#ff8f7a','#ffd45e','#ffd9b0'],()=>{A.ptero({c:'#ffd45e',b:'#ffb03f',b2:'#e8923a',w:'#ffc05a'});onTop(g=>{const t=hoop(.76,.09,'#8a5a42',0,-.06,.0,g,1.42);t.scale.set(1.06,1,1);both(s=>{const p=hoop(.2,.06,'#c98a5a',s*.27,.24,.62,g,0);p.rotation.x=-.5;B(.17,glass('#a8ecff',.6),s*.27,.24,.62,g,1,1,.35).rotation.x=-.5})},.6);wear(()=>{for(let i=0;i<5;i++)taper([[.2,1.0*bh,.44],[.42+i*.02,.8-i*.02,.62-i*.05],[.5+i*.05,.5,.56-i*.06]],u=>.06,'#ff6f5e',me)})});
 R('d','Tarpit','trex','r',['#7a6470','#ffb84d','#d8c4bc'],()=>{const t=M('#4a3844',{roughness:.08});A.trex({sp:'#4a3844',st:'#5f4c58'});onTop(g=>{B(.72,t,0,.0,0,g,1.1,.5,1.05);ringOf(10,(a,i)=>{taper([[sin(a)*.7,.0,cos(a)*.66],[sin(a)*.84,-.12,cos(a)*.78],[sin(a)*.86,-.26-(i%3)*.1,cos(a)*.79]],u=>.1*(.7+.5*u),t,g)});B(.08,t,.3,.42,.1,g);boneOf(g,.7,-.12,.4,.05,.9)})});
 R('d','Bracken','trike','r',['#a8dc9a','#ff8f7a','#f0f8d4'],()=>{A.trike({f:'#7fc46a'});onTop(g=>{for(let i=0;i<5;i++)sprig(g,i%2?'#4f9f5a':'#6fc46a',5,.85,(i-2)*.14,.02,.0,-(i-2)*.42)},.76);vine('#5fae5a','#a8e07a',12)});
 R('d','Boulder','ankylo','r',['#c4b8a8','#4cc8dc','#ece4d8'],()=>{A.ankylo({a:'#8f9aa4',b:'#dfe6e4'});rear(()=>{for(let i=0;i<5;i++){const o=add(new T.DodecahedronGeometry(.2+(i%2)*.05,0),M(i%2?'#a4b0b8':'#7f8c96',{flatShading:true}),(i-2)*.28,.72+(i%2)*.24,-.92+Math.abs(i-2)*.08,me);o.rotation.set(i,i*2,0)}});onTop(g=>{for(const[x,k,c]of[[0,.26,'#8f9aa4'],[.32,.18,'#a4b0b8'],[-.3,.19,'#7f8c96']]){const o=add(new T.DodecahedronGeometry(k,0),M(c,{flatShading:true}),x,.2,.08,g);o.rotation.set(x*3,1,0)}},.76)});
 R('d','Rainbow Dash','raptor','r',['#5fc8c0','#ffd45e','#dcf8e8'],()=>{const C=['#ff7f6e','#ffb04a','#ffe06a','#7fd07a','#4aa7e8','#ff9fc0'];A.raptor({c:C,st:'#3f9fa8'});back(g=>{for(let i=0;i<6;i++){const l=B(.17,M(C[i]),(i-2.5)*.17,-.02-Math.abs(i-2.5)*.05,-.12,g,.55,2.2,.35);l.rotation.set(-.7,0,-(i-2.5)*.26)}})});
 R('d','Party Spike','stego','r',['#ffb8a0','#4cc8dc','#fff0dc'],()=>{const C=['#ff7f6e','#ffd45e','#7fe0b0','#6bcfe8'];A.stego({pl:C,s:'#ff9f86'});onTop(g=>{cone(.32,.72,'#4cc8dc',.08,.1,0,g,.12).rotation.z=-.12;for(let i=0;i<7;i++)B(.05,M('#fff6ea'),.08+sin(i*2.4)*(.26-i*.025),.16+i*.07,cos(i*2.4)*(.26-i*.025),g);ringOf(7,a=>B(.07,M('#ffd45e'),.2+sin(a)*.07,.84+cos(a)*.07,0,g))},.72)});
 R('d','Ug','sloth','e',['#c9905e','#ff9f43','#ffe0b8'],()=>{A.sloth({d:'#7a4f38'});wear(()=>{B(.66,M('#ffb04a'),0,.52*bh,0,me,bw*1.02,.82*bh,.99*bd);for(let i=0;i<13;i++)dot('b',i*2.4+.4,-.55+(i%5)*.17,.09,'#8a4f2a',1.2,.8,.05,.4);const s=add(new T.TorusGeometry(.6,.14,seg(10),seg(36)),M('#ffb04a'),0,.78*bh,0,me);s.rotation.set(PI/2,.55,0);s.scale.set(bw*.96,bd*.92,1.2);ringOf(12,a=>{const c=cone(.11,.2,'#ffb04a',sin(a)*.6*bw,.24*bh,cos(a)*.58*bd,me,.15);c.rotation.x=PI})});onTop(g=>{for(let i=0;i<9;i++){const a=i*.698;cone(.17,.5,'#6f4530',sin(a)*.4,.04,cos(a)*.3-.05,g,.15).rotation.set(cos(a)*.7,0,-sin(a)*.7)}boneOf(g,1.15,0,.3,.24,PI/2)});hand(1,g=>{taper([[0,-.3,0],[0,.3,0],[.03,.9,0]],u=>.07+.17*u*u,'#a8744a',g);for(let i=0;i<5;i++)cone(.05,.12,'#fff3d8',sin(i*2.1)*.17,.62+i*.06,cos(i*2.1)*.17,g,.2).rotation.set(cos(i*2.1)*1.4,0,-sin(i*2.1)*1.4)})});
 R('d','Fossil Rex','trex','e',['#5f7484','#ffb84d','#8fa4b0'],()=>{const b=M('#fff3dc');A.trex({sp:'#fff3dc',st:'#fff3dc',j:'#fff3dc'});top(()=>{const s=B(.84,b,0,.22,-.02,head,1.12,.86,1.02);void s;both(q=>{B(.3,b,q*.62,.18,.5,head,1.2,.5,.8);B(.14,M('#4a5c6a'),q*.6,.52,.46,head,1,.8,.6)})});wear(()=>{for(let i=0;i<4;i++){const y=(.36+i*.17)*bh,k=Math.sqrt(1-((y/bh-.63)/.63)**2);const t=add(new T.TorusGeometry(.64*k,.055,seg(10),seg(34),PI*1.55),b,0,y,0,me);t.rotation.set(PI/2,0,PI*.725+PI/2-PI/2);t.scale.set(bw,bd*.95,1)}for(let i=0;i<5;i++)B(.08,b,0,(.32+i*.15)*bh,-.6*bd,me,1.2,.8,1.2)});hand(1,g=>boneOf(g,1.2,0,.12,.1,.6))},{limb:'#fff3dc'});
 R('d','Volcano Spike','stego','e',['#8a7468','#ff8f5c','#e8d0b8'],()=>{const l=glow('#ff7a2e',.7),y=glow('#ffc93f',.7);A.stego({pl:[l,y],s:'#6f5a50'});for(let i=0;i<5;i++)line('h',[[1.3+i*.75,.75],[1.5+i*.75,.4],[1.35+i*.75,.1]],.035,l,.1);onTop(g=>{taper([[0,-.1,0],[0,.28,0],[0,.62,0]],u=>.56-u*.34,'#7a6458',g);cyl(.22,.2,.06,l,0,.6,0,g);for(const[a,k]of[[.3,.5],[-1.2,.36],[1.9,.42],[3.4,.4]])taper([[sin(a)*.18,.62,cos(a)*.18],[sin(a)*.34,.62-k*.5,cos(a)*.34],[sin(a)*.5,.62-k,cos(a)*.5]],u=>.07+.02*u,l,g);[[.0,.86,.12],[.16,1.04,.08],[-.13,1.0,.07]].forEach(([x,q,r],i)=>B(r,i%2?l:y,x,q,0,g))},.68)},{fx:['spark',['#ff9a4a','#ffd45e']]});
 R('d','Kite Swoop','ptero','e',['#5fb8c8','#ff8f5c','#dcf4ec'],()=>{const C=['#ff7f6e','#ffd45e','#fff3dc','#7fd07a'];A.ptero({c:'#ff9f5e',w:'#ffcf7a'});back(g=>{const k=G(0,.42,-.2,g);k.rotation.x=.12;[[[0,1.0],[0,0],[-.72,.2]],[[0,1.0],[.72,.2],[0,0]],[[0,-.95],[-.72,.2],[0,0]],[[0,-.95],[0,0],[.72,.2]]].forEach((p,i)=>cut(p,.03,C[i],k,true));tube([[0,-.95,.02],[0,0,-.04],[0,1,.02]],.035,'#a8704a',k);tube([[-.72,.2,.02],[0,.2,-.05],[.72,.2,.02]],.035,'#a8704a',k);tube([[0,-.95,0],[.24,-1.15,-.2],[.06,-1.25,-.5],[.36,-1.12,-.8]],.02,'#a8704a',k);[[.2,-1.12,-.17],[.1,-1.23,-.46],[.32,-1.14,-.74]].forEach(([x,y,z],i)=>both(q=>{const b=B(.1,M(C[i%4]),x+q*.1,y,z,k,1.2,.8,.4);b.rotation.z=q*.4}))});onTop(g=>{const b=G(.3,.16,.24,g);b.rotation.set(-.5,.2,-.3);both(q=>{B(.2,M('#ff7f6e'),q*.2,0,0,b,1.1,.85,.5).rotation.z=q*.35});B(.1,M('#ffd45e'),0,0,.07,b)})});
 R('d','Woolly Mo','mammoth','e',['#b5805c','#4cc8dc','#e8c8a4'],()=>A.mammoth());
 R('d','Amber Raptor','raptor','l',['#ffb545','#8a5a3a','#ffe6a0'],()=>{const am=M('#ff9f2a',{roughness:.05,emissive:Pals.col('#ff9a2a'),emissiveIntensity:.35}),y=glow('#ffe07a',.5),gd=gold();A.raptor({c:[am,y,'#fff0c0'],st:am});top(()=>{const g=G(0,.62,.34,head);g.rotation.x=-.5;const o=add(new T.OctahedronGeometry(.17,0),am,0,.02,.1,g);o.scale.set(1,1.3,.7);hoop(.2,.04,gd,0,.02,.06,g,0).scale.y=1.25;both(s=>gem(head,.1,.4,'#ffb03a',s*.62,.6,-.06,-.1,-s*.55))});back(g=>{for(let i=0;i<7;i++){const a=(i-3)*.36;gem(g,.12,.6-Math.abs(i-3)*.07,i%2?'#ffd45e':'#ff9f2a',sin(a)*.46,-.05+cos(a)*.34,-.12,-.5,-a)}});wear(()=>{both(s=>{const q=B(.26,am,s*.56*bw,.98*bh,.02,me,1.15,.7,1.1);void q;hoop(.25,.035,gd,s*.56*bw,.93*bh,.02,me).scale.set(1.15,1.1,1)});belly(g=>{B(.19,am,0,0,.0,g,1,1.15,.5);{const m=M('#6b3f2a');B(.05,m,0,.0,.09,g,.8,1.5,.6);both(s=>{for(let i=0;i<3;i++)tube([[0,(i-1)*.04,.1],[s*.09,(i-1)*.08,.08]],.012,m,g)})}hoop(.21,.035,gd,0,0,0,g,0)},.6)});spin(1.05,g=>ringOf(8,(a,i)=>{const o=add(new T.DodecahedronGeometry(.1+(i%2)*.05,0),i%2?am:y,sin(a)*1.55,(i%4)*.4-.5,cos(a)*1.55,g);o.rotation.set(i,i,0)}))},{claw:'#8a5a3a',fx:['spark',['#ffd45e','#ffb03a','#fff0b8']],dance:'Amber dash'});
 R('d','Jungle King','spino','l',['#4fae86','#ffcf5c','#f0f4c0'],()=>{const gd=gold();A.spino({c:'#ff8f43',c2:gd});for(let i=0;i<4;i++)both(s=>line('h',[[s*(1.3+i*.45),.7],[s*(1.4+i*.45),.2]],.06,'#2f7f64',.2));onTop(g=>{hoop(.56,.1,gd,0,.04,.12,g);for(let i=0;i<7;i++){const a=(i-3)*.42;const f=B(.15,M(['#7fd06a','#b0e87a','#5fb85a'][i%3]),sin(a)*.58,.36+cos(a)*.06,.12+cos(a)*.5,g,.75,2.3,.3);f.rotation.set(-.2,0,-a*.35);B(.07,gd,sin(a)*.58,.08,.12+cos(a)*.56,g)}B(.1,glow('#ff6f7a',.4),0,.08,.72,g)},.68);collar(13,.12,[gd,'#4cc8dc',gd,'#ff6f5e'],.62,.94,1);wear(()=>{ringOf(13,(a,i)=>{const l=leaf(me,sin(a)*.62*bw,.3*bh,cos(a)*.6*bd,.24,i%2?'#7fd06a':'#b0e87a');l.rotation.set(-.2*cos(a),a,0)});hoop(.63,.07,gd,0,.44*bh,0,me).scale.set(bw,bd*.95,1);X.o.arms.forEach(g=>hoop(.15,.055,gd,g.s*.13,-.28,.05,g))});hand(1,g=>{tube([[0,-.5,0],[0,.8,0]],.045,'#8a5a3e',g);ringOf(5,(a,i)=>{const l=leaf(g,sin(a)*.2,.94,cos(a)*.2,.2,i%2?'#7fd06a':'#b0e87a');l.rotation.set(cos(a)*.7,0,-sin(a)*.7)});B(.13,gd,0,.88,0,g)})},{fx:['leaf',['#7fd06a','#ffd45e','#ff9f5e']],dance:'King of the jungle'});
 R('d','Meteor Rex','trex','m',['#5f4a5c','#ffb03a','#ffb878'],()=>{const l=glow('#ff7a2e',.75),y=glow('#ffd04a',.75),rk=c=>M(c,{flatShading:true}),st=glow('#fff0b0',.8);A.trex({sp:l,j:'#ffb878',st:l});for(let i=0;i<7;i++)line('h',[[1.1+i*.62,1.0],[1.32+i*.62,.65],[1.12+i*.62,.35],[1.34+i*.62,.0]],.035,i%2?l:y,.0);onTop(g=>{for(let i=0;i<9;i++){const a=i*.698,o=add(new T.DodecahedronGeometry(.2,0),rk(i%2?'#7a6070':'#4f3c4c'),sin(a)*.56,.02,cos(a)*.5,g);o.rotation.set(i,i,0)}for(let i=0;i<7;i++){const a=i*.9;horn([[sin(a)*.34,.05,cos(a)*.3],[sin(a)*.42,.46,cos(a)*.3-.12],[sin(a)*.28,.86+(i%2)*.24,cos(a)*.2-.5]],.17,i%2?l:y,g)}},.68);wings((g,s)=>{for(let i=0;i<5;i++){const u=1.1-i*.42;taper([[0,0,0],[s*cos(u)*.6,sin(u)*.6+.12,-.05],[s*cos(u+.15)*(1.42-i*.1),sin(u+.15)*(1.4-i*.1)+.1,-.2]],w=>.2*sin(PI*(.15+w*.8)),i%2?y:l,g)}},.86);wear(()=>{both(s=>{const o=add(new T.DodecahedronGeometry(.3,0),rk('#7a6070'),s*.62*bw,.98*bh,.02,me);o.rotation.set(s,1,0);B(.1,y,s*.66*bw,1.02*bh,.27,me)});belly(g=>{B(.17,y,0,0,0,g,1,1,.5);ringOf(8,a=>{const p=cone(.06,.16,l,sin(a)*.18,cos(a)*.18,0,g,.2);p.rotation.z=-a})},.6)});X.o.legs.forEach(g=>hoop(.24,.05,l,0,.05,.04,g));spin(1.1,g=>ringOf(9,(a,i)=>{if(i%3){const o=add(new T.DodecahedronGeometry(.12+(i%2)*.06,0),rk('#7a6070'),sin(a)*1.7,(i%4)*.42-.5,cos(a)*1.7,g);o.rotation.set(i,i,0);B(.06,l,sin(a)*1.7,(i%4)*.42-.38,cos(a)*1.72,g)}else star(.13,st,sin(a)*1.7,.5,cos(a)*1.7,g,.3)}))},{limb:'#4f3c4c',claw:'#ffd98a',fx:['spark',['#ff9a3a','#ffe07a','#ff7f5e']],dance:'Meteor shower',world:'volcano'});
 R('d','First Hatchling','babydragon','s',['#fff0c8','#ffcf5c','#fffaf0'],()=>{const gd=gold(),C=['#ffb1c4','#a8f0d8','#a8d8ff','#ffe08a'].map(c=>glow(c,.4)),lt=glow('#fff3b0',.75);A.babydragon({sp:C[0],b:'#ffffff',h:gd,m:'#fff8e4',wing:(g,s)=>{for(let i=0;i<4;i++){const u=1.05-i*.48,l=B(.4-i*.04,C[i],s*cos(u)*.6,sin(u)*.62+.1,-i*.03,g,1.5,.42,.14);l.rotation.z=s*u}B(.12,gd,s*.08,.1,0,g)}});eggHat('#fffaf0',gd);wear(()=>{const m=M('#fffaf0',{side:T.DoubleSide,roughness:.4}),s=add(new T.SphereGeometry(.75,seg(32),seg(12),0,2*PI,PI*.55,PI*.45),m,0,.66*bh,0,me);s.scale.set(bw,1.0*bh,bd);ringOf(12,(a,i)=>{const p=cone(.15,.24+(i%2)*.07,'#fffaf0',sin(a)*.73*bw,.52*bh,cos(a)*.72*bd,me,.12);p.rotation.y=a;p.scale.z=.4});for(let i=0;i<9;i++){const a=i*.698+.2;star(.1,i%2?gd:C[(i>>1)%4],sin(a)*.72*bw,(.28+(i%2)*.1)*bh,cos(a)*.71*bd,me,.2).rotation.y=a}});onTop(g=>{const s=star(.17,lt,0,.66,-.02,g,.3);void s;hoop(.3,.035,gd,0,.62,-.02,g,1.3)},.6);for(let i=0;i<8;i++)dot('h',(i*2.4+1.2)%6.28,-.1+(i%3)*.16,.045,C[i%4],1,1,.01,.6);spin(1.0,g=>ringOf(9,(a,i)=>i%3?B(.085,C[i%4],sin(a)*1.55,(i%4)*.4-.5,cos(a)*1.55,g):star(.12,lt,sin(a)*1.55,.35,cos(a)*1.55,g,.3)))},{claw:'#ffcf5c',fx:['star',['#fff0b0','#ffd0dc','#c8f4e4','#c8e4ff']],dance:'The very first steps',world:'volcano',eye:'#ffe58a'});
 // ==== the 10 looks of the Spring Pass. how: ['spr',n] is on the free side, ['sprm',n] is a Membership gift. They are never in a box ====
 const SP=(n,name,kind,rar,how,k,f,o={})=>row('sp'+String(n).padStart(2,'0'),name,kind,rar,k,f,{...o,pass:2,how}),
  bloom=(g,k,c,x,y,z,mid='#ffd45e',n=5)=>{const q=G(x,y,z,g);q.scale.setScalar(k);for(let i=0;i<n;i++){const a=i/n*2*PI;B(.2,M(c),sin(a)*.2,.03,cos(a)*.2,q,1,.42,1)}B(.13,M(mid),0,.08,0,q,1,.7,1);return q},
  tulip=(g,k,c,x,y,z,rz=0,st='#5fb868')=>{const q=G(x,y,z,g);q.scale.setScalar(k);q.rotation.z=rz;tube([[0,0,0],[.02,.2,0],[0,.4,0]],.035,st,q);leaf(q,-.13,.17,0,.12,st,.55);leaf(q,.13,.14,.02,.11,st,-.55);const m=M(c);B(.17,m,0,.5,0,q,1,1,1);for(let i=0;i<3;i++){const a=i/3*2*PI+.5;cone(.12,.3,m,sin(a)*.09,.6,cos(a)*.09,q,.4)}return q},
  clover=(g,k,c,x,y,z,n=4)=>{const q=G(x,y,z,g);q.scale.setScalar(k);for(let i=0;i<n;i++){const a=i/n*2*PI+PI/4;const h=G(0,0,0,q);h.rotation.z=a;both(s=>B(.1,M(c),s*.06,.17,0,h,1,1.15,.4));B(.09,M(c),0,.08,0,h,.9,1,.4)}B(.045,M('#dff5b0'),0,0,.04,q);return q},
  crownOf=(cs,y=.6,R=.63,n=8,k=.62)=>onTop(g=>{g.rotation.x=-.08;ringOf(24,(a,i)=>{const q=leaf(g,sin(a)*R*kx,.0,cos(a)*R,.12,i%2?'#7fcf74':'#5fb868',0,a+PI/2);q.rotation.z=.9});ringOf(n,(a,i)=>{const q=bloom(g,k*(i%2?.78:1),cs[i%cs.length],sin(a)*R*1.03*kx,.05,cos(a)*R*1.03);q.rotation.set(cos(a)*1.0,0,-sin(a)*1.0)})},y);
 SP(1,'Blossom Bunny','Rabbit','r',['spr',8],['#ffe3e6','#8fd68a','#fffaf4',[.92,1.03,.94],[.98,.92,.92],.95],()=>{
  ears([.4,.62,-.05,.2],(g,s)=>{taper([[0,-.02,0],[s*.02,.5,-.02],[s*.07,1.05,-.06],[s*.1,1.36,-.08]],u=>.24*sin(PI*(.2+u*.72)),fur,g);taper([[0,.12,.13],[s*.02,.5,.13],[s*.06,.98,.08]],u=>.13*sin(PI*(.15+u*.75)),'#ff9fb4',g);if(!big)bloom(g,.44,'#ff9fb4',s*.03,.2,.22).rotation.x=PI/2});
  nose('#ff7f95',-.2,.03,.065);mouth(-.3,.03);buck(.052,-.4);both(s=>{B(.25,pale,s*.62*kx,-.34,.36,head,1,.8,.9);dot('h',s*.95,-.1,.1,'#ffb1c0',1.2,.8,-.02,.3)});crownOf(['#ffb1c0','#fff6f0','#ff9fb4']);
  for(const [a,e] of[[.75,.35],[-.85,.1],[1.9,.3],[-2,.2],[2.6,-.2],[-1.5,-.35],[1.35,-.3]])out('b',a,e,.0,g=>bloom(g,.4,(a>0)?'#ffb1c0':'#ffffff',0,0,0));B(.29,M('#fffaf4'),0,.02,-.12,tail)},{vox:['bunny',1.05],paw:'long',fx:['petal',['#ffb1c0','#ffd3dc','#ffffff']]});
 SP(2,'Ladybug Kitty','Cat','r',['sprm',10],['#5a4d52','#ff6f61','#8a7c80',[.94,1,.94],[1.07,.86,.92],.92],()=>{const r='#ff6558',d='#4a3f45';
  A.cat({m:'#efe2dc',i:'#ff9f98'});onTop(g=>{const m=M(r,{roughness:.3});B(.98,m,0,-.12,-.08,g,1.08,.72,1.02);for(const[a,e]of[[.45,.75],[-.45,.75],[1.35,.45],[-1.35,.45],[2.4,.75],[-2.4,.75],[2.1,.25],[-2.1,.25]])B(.14,M(d),sin(a)*cos(e)*1.03,-.12+sin(e)*.69,-.08+cos(a)*cos(e)*.98,g,1,.8,1);both(s=>{tube([[s*.18,.5,.35],[s*.3,.86,.42],[s*.44,.98,.5]],.032,d,g);B(.09,M(r),s*.45,1.0,.5,g)})},.52);
  back(g=>{both(s=>{const w=G(s*.05,.12,-.05,g);w.rotation.set(.1,0,s*.16);B(.5,M(r,{roughness:.3}),s*.24,-.12,-.1,w,.78,1.12,.5);for(const[x,y]of[[.16,.2],[.36,-.02],[.16,-.3]])B(.1,M(d),s*x,y,-.31+(x-.16)*.22,w,1,1,.6)});B(.05,M(d),0,-.02,-.33,g,.5,9,1)})},{vox:['kitty',1.15],long:1,limb:'#5a4d52'});
 SP(3,'Daisy Sheep','Sheep','r',['spr',18],['#ffeccb','#8fd8f0','#fff6e2',[1.08,.98,1.05],[.98,.86,.92]],()=>{A.sheep({w:'#fffdf4'});const f=(g,k)=>bloom(g,k,'#ffffff',0,0,0,'#ffc93c',8);
  for(const [a,e] of[[0,1.12],[.9,.95],[-.95,.9],[2.1,.8],[-2.2,.75],[3.1,.5],[1.6,.35],[-1.65,.3]])out('h',a,e,.2,g=>f(g,.5));wear(()=>{for(const [a,e] of[[.95,.3],[-1,.05],[1.8,.15],[-1.9,.35],[2.7,.3],[-2.7,-.15],[1.4,-.4],[-1.35,-.45]])out('b',a,e,.13,g=>f(g,.42))});for(let i=0;i<10;i++){const a=(1+i*.55)%6.28;if(a<.9||a>5.4)continue;const p=at('h',a,.1+(i%3)*.35,.22).p;B(.06,M('#a8e08a'),p.x,p.y,p.z,head)}},{vox:['pig',1.4],paw:'hoof',fx:['petal',['#ffffff','#fff3c4']]});
 SP(4,'Tulip Fox','Fox','e',['sprm',20],['#ff9d5c','#5fb868','#fff3e0',[.94,1,.94],[1.04,.88,.93],.95],()=>{const w='#fff6e8';
  ears([.58,.52,0,.34],(g,s)=>{const m=['#ff7f8e','#ffd45e'][s>0?1:0];cone(.33,.66,fur,0,0,0,g,.28).scale.z=.6;cone(.2,.44,'#ffd9c4',0,.03,.14,g,.28).scale.z=.5;void m});both(s=>{const c=B(.36,M(w),s*.56*kx,-.34,.36,head,1.1,.72,.95);c.rotation.z=s*.35});snout(.27,w,-.3,1.05,.72,1);nose(dark,-.21,.22,.085);mouth(-.34,.2);
  onTop(g=>{for(const[x,z,c,r,k]of[[0,.1,'#ff6f80',0,.95],[-.28,.02,'#ffd45e',.24,.82],[.28,.02,'#ff9fc0',-.24,.82],[-.14,-.2,'#ff8f5e',.1,.8],[.15,-.2,'#fff0c4',-.1,.8]])tulip(g,k,c,x,.1,z,r)},.66);
  bigTail(.25,fur,null,w);wear(()=>{ringOf(12,(a,i)=>{const q=leaf(me,sin(a)*.6*Math.sqrt(bw),.98*bh,cos(a)*.58*Math.sqrt(bd),.17,i%2?'#7fcf74':'#5fb868',0,a);q.rotation.x=1.05});belly(g=>{const q=tulip(g,.62,'#ff6f80',0,-.24,.02);q.scale.z*=.6},.6)});back(g=>{for(const[x,c,r]of[[-.22,'#ff9fc0',.3],[0,'#ffd45e',0],[.22,'#ff6f80',-.3]])tulip(g,1.25,c,x,-.1,-.12,r)})},{vox:['fox',1.1],long:1,fx:['petal',['#ff8f9c','#ffd45e','#ffb1c0']]});
 SP(5,'Bumblebee Bear','Bear','e',['sprm',40],['#ffcf4f','#6b4a34','#fff0b8',[1.16,1.02,1.12],[1.07,.9,.95],1.1],()=>{const d='#6b4a34';ears([.64,.6,0,.3],roundEar(.27,fur,d));snout(.31,'#fff3d8',-.3,1.15,.78,.85);nose(d,-.19,.17,.1);mouth(-.34,.16);
  line('h',[[-1.5,.62],[-.8,.82],[0,.95],[.8,.82],[1.5,.62]],.1,d,-.55);both(s=>line('h',[[s*2.9,.35],[s*2.2,.3],[s*1.55,.22]],.1,d,-.55));
  top(()=>both(s=>{tube([[s*.18,.8,.2],[s*.28,1.16,.28],[s*.46,1.28,.36]],.04,d,head);B(.11,glow('#ffd45e',.35),s*.47,1.29,.37,head)}));wear(()=>{for(const y of[.3,.58,.86]){const k=Math.sqrt(Math.max(.1,1-((y-.63)/.63)**2)),t=add(new T.TorusGeometry(.6*k,.085,seg(12),seg(40)),M(d),0,y*bh,0,me);t.rotation.x=PI/2;t.scale.set(bw,.96*bd,.9)}});
  wings((g,s)=>{const m=glass('#dff6fb',.7),v=M('#ffffff');B(.52,m,s*.52,.42,0,g,1,.74,.14).rotation.z=s*.5;B(.36,m,s*.46,-.06,-.02,g,1,.72,.14).rotation.z=-s*.2;B(.09,v,s*.72,.58,.05,g,1.6,.7,.4)});B(.2,M(d),0,.04,-.1,tail,1,1,1.1);cone(.09,.2,'#fff0b8',0,.04,-.26,tail).rotation.x=-PI/2},{vox:['bear',1.25],limb:'#6b4a34',fx:['spark',['#ffe08a','#fff3c4']],dance:'Bumble bounce'});
 SP(6,'Clover Puppy','Puppy','r',['spr',28],['#f3e2b8','#5fc46a','#fffaea',[1,1,1],[1.02,.9,.95]],()=>{const gr='#74cf74',dg='#4fae5a';
  ears([.84,.36,-.03,1.85],(g,s)=>{B(.24,M(gr),0,.32,0,g,.95,1.75,.5);clover(g,.72,dg,0,.4,.15).rotation.z=s*.3});patch(1,.3,'#b8e4a0',1,1.1,.02,.02,-.09);snout(.3,'#fffaea',-.3,1.1,.78,.9);nose(dark,-.19,.18,.095);mouth(-.34,.16);B(.09,M('#ff8f9c'),0,-.45,HZ+.06,head,.9,1.15,.5);
  onTop(g=>{for(const[x,z,k,r]of[[-.18,.12,1,.3],[.2,.05,1.15,-.25],[0,-.18,.9,0]]){tube([[x*.4,0,z],[x*.8,.2,z],[x,.42,z]],.03,dg,g);const q=clover(g,k*1.15,gr,x,.5,z+.04);q.rotation.set(-.3,0,r)}},.7);for(const [a,e] of[[1.4,.15],[-1.45,.2],[2.3,.3],[-2.4,-.05],[1.6,-.35]])out('b',a,e,-.0,g=>{const q=clover(g,.68,gr,0,0,0);q.rotation.x=-PI/2});wear(()=>{const t=hoop(.5,.085,'#5fc46a',0,1.0*bh,.03,me);t.scale.set(Math.sqrt(bw),Math.sqrt(bd),1);const p=G(0,.86*bh,.6*bd,me);B(.16,shiny('#ffcf5c'),0,0,0,p,1,1,.4);clover(p,.42,dg,0,0,.07)});tube([[0,0,.08],[.04,.14,-.16],[.12,.38,-.2]],.11,gr,tail)},{vox:['puppy',1],fx:['leaf',['#8fd98a','#6fcf6a','#c8f0a0']]});
 SP(7,'Butterfly Axolotl','Axolotl','e',['sprm',30],['#bff0e0','#ff9fc0','#f4fff8',[.9,1,.9],[1.13,.86,.9],.88],()=>{const P=['#ff9fc0','#ffd45e','#8fdcff'];
  ears([.92,.12,-.1,1.25],(g,s)=>{for(let i=0;i<3;i++){const q=G(0,0,-.03*i,g);q.rotation.z=s*(i-1)*.62;tube([[0,0,0],[0,.24,0],[s*.03,.48,0]],.06,P[i],q);both(e=>{B(.17,M(P[i]),e*.13,.56,0,q,.85,1.15,.22);B(.09,M('#fff6e8'),e*.14,.58,.035,q,.8,1.1,.2);B(.12,M(P[(i+1)%3]),e*.1,.36,0,q,.85,1,.22)})}});grin(.15,-.24,.03);both(s=>dot('h',s*.92,-.12,.11,'#ffb1c8',1.2,.8,-.02,.3));
  top(()=>both(s=>{tube([[s*.14,.76,.24],[s*.26,1.08,.3],[s*.42,1.16,.34]],.03,'#ff9fc0',head);B(.075,M('#ffd45e'),s*.44,1.16,.34,head)}));for(const [a,e] of[[.6,.85],[-.7,.8],[2.4,.6],[-2.5,.5]])dot('h',a,e,.075,'#8fdcc8',1,1,-.005,.4);
  wings((g,s)=>{B(.56,M(P[0]),s*.68,.5,0,g,.95,1.05,.12).rotation.z=-s*.35;B(.38,M('#ffc8dc'),s*.7,.52,.02,g,.9,1.05,.17).rotation.z=-s*.35;B(.2,M(P[1]),s*.74,.58,.03,g,1,1,.36);B(.4,M(P[2]),s*.55,-.22,-.02,g,1,1,.13);B(.22,M('#fffbe8'),s*.56,-.24,-.01,g,1,1,.26);for(const[x,y]of[[1.06,.74],[1.12,.44]])B(.07,M('#fffbe8'),s*x,y,.02,g)},.85,.18);
  B(.2,fur,0,0,-.22,tail,.5,.95,2);B(.17,M('#ff9fc0'),0,.12,-.3,tail,.22,1.25,2.1)},{vox:['axo',1.2],keepTail:1,fx:['petal',['#ff9fc0','#ffd45e','#8fdcff']],dance:'Flutter float'});
 SP(8,'Raincoat Duck','Duck','e',['spr',38],['#ffe27a','#ffc93c','#fff6cc',[1.06,.94,1.06],[.98,.9,.92]],()=>{A.duck();const y=M('#4cb8e0',{roughness:.3}),w='#fff6e0';
  onTop(g=>{B(.9,y,0,-.16,-.06,g,1.08,.74,1.06);const br=cyl(.9,1.08,.07,y,0,-.17,.06,g,40);br.rotation.x=.08;hoop(.88,.045,w,0,-.1,.0,g);for(let i=0;i<5;i++){const a=i*1.25+.3;dot('h',a,.95,.001,w);B(.09,M(w),sin(a)*.62,.32,cos(a)*.62-.06,g,1,.6,1)}},.62);
  wear(()=>{B(.665,y,0,.63*bh,-.02,me,bw*1.03,.94*bh,1.0*bd);const h=hoop(.6,.05,w,0,.24*bh,-.01,me);h.scale.set(bw*1.02,bd,1);const c=hoop(.5,.1,w,0,1.02*bh,.02,me);c.scale.set(Math.sqrt(bw),Math.sqrt(bd),1);for(let i=0;i<3;i++)B(.06,shiny('#ffcf5c'),0,(.88-i*.2)*bh,(.6+[0,.045,.045][i])*bd,me);both(s=>{const p=face(0,0);void p;const q=bx(.24,.16,.05,w,s*.34*bw,.42*bh,.575*bd,me);q.rotation.y=s*.55})})},{vox:['chick',.65],paw:'web',tip:'#ff8f5e',arm:'wing',armC:'#4cb8e0',fx:['drop',['#8fdcff','#bfeefb']]});
 SP(9,'Strawberry Hedgehog','Hedgehog','l',['spr',45],['#fff0dc','#7fcf74','#fff8ec',[1.1,.94,1.04],[1.02,.88,.92],.92],()=>{const r='#ff5f6b',sd='#ffe38a';A.hedgehog({c:'#ff5561',c2:'#ff7480',cap:'#f04a58'});
  if(!big){const cap=G(0,.66*ky,-.08,head);ringOf(8,(a,i)=>{const q=G(0,.18,0,cap);q.rotation.y=a;const l=leaf(q,0,-.02,.34,.24,i%2?'#7fcf74':'#5fb868');l.rotation.set(1.25,0,0)});tube([[0,.16,0],[.03,.36,0],[.12,.52,.02]],.055,'#5fb868',cap);bloom(cap,.62,'#ffffff',.34,.2,.42).rotation.set(.7,0,-.4)}
  for(const [a,e] of[[1.75,.75],[-1.75,.75],[2.5,.5],[-2.5,.5],[PI,.75],[2,.2],[-2,.2],[PI,.15],[2.6,-.1],[-2.6,-.1]])if(!big)dot('h',a,e,.055,sd,.8,1.3,.24,.5);wear(()=>rear(()=>{for(const [a,e] of[[1.9,.3],[-1.9,.3],[2.6,.1],[-2.6,.1],[PI,.35],[PI,-.15]])dot('b',a,e,.045,sd,.8,1.3,.17,.5)}));
  both(s=>dot('h',s*.8,-.22,.1,'#ff9f9a',1.2,.8,-.02,.3));belly(g=>{B(.17,M(r,{roughness:.3}),0,-.02,.0,g,1,1.1,.7);ringOf(5,(a,i)=>{const l=leaf(g,sin(a)*.08,.17+cos(a)*.02,.05,.07,'#5fb868',-a)});for(const[x,y]of[[-.06,.02],[.06,.02],[0,-.08]])B(.02,M(sd),x,y,.12,g)},.6)},{vox:['axo',1.15],fx:['petal',['#ff8f9c','#ffffff','#8fd98a']],dance:'Berry roll'});
 SP(10,'Bloom Dragon','Dragon','m',['sprm',50],['#a8e39a','#ff9fb4','#fff8dc',[1.1,1.02,1.08],[1.03,.87,.94]],()=>{const P=['#ffb1c4','#ff8fae','#fff0f2'],gd=shiny('#ffdf7a'),lf='#5fb868';
  A.dragon({noHorn:1,sp:'#ff9fb8',b:'#fff3cc',wing:(g,s)=>{ // wings made of big petals that open and close
   [[.82,1.05,.56,.8],[1.12,.6,.6,.42],[1.12,.12,.54,.05],[.86,-.26,.44,-.4]].forEach(([x,y,r,a],i)=>{B(r,M(P[i%2]),s*x*.62,y*.78,-i*.03,g,1.55,.62,.16).rotation.z=s*a;B(r*.6,M(P[2]),s*x*.7,y*.8,-i*.03+.05,g,1.5,.4,.14).rotation.z=s*a;B(.075,gd,s*x*1.42,y*1.3,0,g)});tube([[0,0,0],[s*.4,.5,.05],[s*.95,1.08,.02]],.06,lf,g)}});
  top(()=>{both(s=>{const h=[[s*.4,.64,-.02],[s*.62,1.0,-.08],[s*.56,1.42,-.22]];horn(h,.13,'#a87a54',head);tube([[s*.6,1.04,-.08],[s*.84,1.18,-.02]],.045,'#a87a54',head);for(const[x,y,z,k]of[[.55,1.44,-.22,.55],[.86,1.2,-.02,.48],[.6,1.02,.04,.42]])bloom(head,k,P[Math.round(k*10)%2],s*x,y,z).rotation.set(.9,0,-s*.5)})});
  crownOf(['#ffb1c4','#fff6f0','#ffd98a'],.58,.64,7,.7);for(const [a,e] of[[.95,-.05],[-.95,-.05]])dot('h',a,e,.1,'#ff9fb0',1.2,.8,-.02,.3);wear(()=>{vine('#7fcf74',lf,12,.6,.98);belly(g=>{const q=bloom(g,.8,'#ff9fb8',0,.02,.0,'#ffdf7a');q.rotation.x=PI/2},.82)});for(const [a,e] of[[1.5,.2],[-1.5,.2],[2.4,.35],[-2.4,.35],[1.9,-.3],[-1.9,-.3]])out('b',a,e,.01,g=>bloom(g,.4,P[a>0?0:2],0,0,0));
  // petals that turn slowly round the dragon
  spin(.9,g=>ringOf(10,(a,i)=>{const R=1.45+(i%2)*.18,q=B(.15,M(P[i%3],{roughness:.4}),sin(a)*R,(i%5)*.3-.35,cos(a)*R,g,1,1.35,.22);q.rotation.set(i,a,i*1.3)}))},{vox:['lion',1],...claw,claw:'#fff6d0',limb:'#a8e39a',grow:1,fx:['petal',['#ffb1c4','#ff8fae','#ffffff']],dance:'Garden waltz',world:'dream'});

 // how rare each look is, from everyday to secret
 const start=(x,z,t)=>{X=x;Z=z;cache={};({add,seg}=x);G=x.group;
  // The wide ellipsoids need their old tessellation. Small details in a
  // match can share the compact sphere set without changing their dimensions.
  B=x.low?x.round:x.detail;me=x.me;fur=x.fur;pale=x.pale;dark=x.dark;pink=x.pink;scarf=x.scarf;HX=x.HX;HY=x.HY;HZ=x.HZ;bw=x.bw;bh=x.bh;bd=x.bd;kx=x.kx;ky=x.ky};
 // Standalone Market skins stay outside the box odds and pass rewards.
 const visitor=(i,name,animal,coat,trim,cream,body,face,voice,build,opt={})=>
  row('dv'+i,name,animal,i%2?'e':'r',[coat,trim,cream,body,face],build,{daily:true,vox:voice,...opt});
 visitor(1,'Mango Monkey','Monkey','#b06039','#62c882','#ffddac',[.94,.99,.92],[1.06,.89,.94],['puppy',1.36],()=>{
  A.monkey({c:'#ffe3b7'});
  top(()=>{leaf(head,-.14,.91,.15,.16,'#78c973',.98);leaf(head,.11,.94,.1,.14,'#319874',-.82)});
  both(s=>dot('h',s*.79,-.26,.061,'#ff977b',1.4,.76,.01));
  belly(g=>flower(g,.03,.04,0,.085,'#fff9ce','#ffc443'))
 },{long:1});
 visitor(2,'Cider Panda','Red panda','#cf573a','#80ccba','#fff2d4',[1,.97,.96],[1.1,.87,.93],['kitty',.92],()=>{
  A.redpanda({r:'#ffc982',tt:'#77352f'});top(()=>flower(head,.46,.65,.47,.1,'#ffdd67','#ff8452'))
 },{long:1,limb:'#743c36'});
 visitor(3,'Pebble Otter','Otter','#916650','#5acddd','#ffe8c6',[.98,1,.97],[1.08,.88,.94],['puppy',1.54],()=>{
  A.otter({noShell:1});belly(g=>{for(let i=-2;i<=2;i++)B(.1,M(i%2?'#ffa8ae':'#ffd5c0'),i*.075,0,0,g,.55,1.65,.65).rotation.z=-i*.31})
 });
 visitor(4,'Dusk Raccoon','Raccoon','#918bb2','#ffcb73','#fff2e4',[1,.97,1],[1.08,.86,.94],['puppy',1.14],()=>{
  A.raccoon({m:'#514367'});both(s=>dot('h',s*.67,.42,.08,'#ffe7a0',.65,1.5,.005))
 },{long:1,limb:'#574b69'});
 visitor(5,'Mint Koala','Koala','#a1c8cc','#f58576','#fff5df',[1.12,.99,1.03],[1.06,.92,.9],['koala',1.08],()=>{
  ears([.84,.4,-.03,.5],roundEar(.43,fur,'#ffccc1',.64));
  both(s=>{for(let i=-1;i<=1;i++)B(.145,fur,s*(1.15-.055*i*i),.49+i*.19,0,head)});
  nose(dark,-.14,.085,.16,.9,1.35);mouth(-.39,.045);
  top(()=>{leaf(head,.5,.77,.46,.19,'#319578',-.96);leaf(head,.41,.8,.44,.13,'#80d197',.37)});
  B(.14,fur,0,0,0,tail)
 });
 visitor(6,'Yuzu Capy','Capybara','#c88a50','#83c9c4','#fff0b8',[1.11,.98,1.13],[1.1,.89,.96],['bear',1.12],()=>{
  A.capybara({m:'#ac6e42'});top(()=>{B(.205,M('#ff9d29'),0,1.08,.02,head,1,.9,1);leaf(head,.09,1.25,.02,.105,'#64b36a',-.99)})
 });
 visitor(7,'Mochi Hamster','Hamster','#ffe2ce','#ff89a6','#fffaf3',[1.02,.93,.97],[1.12,.88,.94],['chick',1.1],()=>{
  A.hamster({st:'#e89c83'});both(s=>dot('h',s*.81,-.28,.09,'#ff99a2',1.38,.72,.035));top(()=>flower(head,-.45,.73,.45,.09,'#fa819d'))
 });
 visitor(8,'Bluebell Bear','Panda','#fff7e6','#8288db','#fef6e0',[1.12,.98,1.07],[1.09,.93,.94],['bear',1.23],()=>{
  A.panda();top(()=>{for(let i=-1;i<=1;i++)flower(head,i*.22,.81-Math.abs(i)*.045,.42,.078,i?'#94b9ff':'#a88df4')})
 },{limb:'#5b5971'});
 return{def,list,extra,daily,start,limbs,build(h,t,b,p){head=h;tail=t;big=b;ph=p;Z.build()},A};
})();
// ==== Icons: one matching set. Each one is a small 3D model, photographed with the same light and angle ====
const Icons=(()=>{
 const P=Pals,PI=Math.PI,TAU=PI*2,C={cream:'#fff0cc',red:'#ff7f73',coral:'#ff9a7f',yel:'#ffc94a',org:'#ffa24a',mint:'#5fd6ac',sky:'#5cc8ea',pale:'#bfeaf8',blue:'#4a9fdc',pink:'#ff9fb4',brown:'#7a4a28',dark:'#4a2c18',snow:'#f3fbff',grey:'#a9bfcb'};
 const m=(c,r=.42)=>P.mat(C[c]||c,{roughness:r}),grp=(x,y,z,to,rz=0)=>{const g=P.group(x,y,z,to);g.rotation.z=rz;return g},ball=(r,c,x,y,z,to,a=1,b=1,d=1)=>P.ball(r,m(c),x,y,z,to,a,b,d);
 const cyl=(a,b,h,c,x,y,z,to,flat)=>{const o=P.add(new T.CylinderGeometry(a,b,h,40),m(c),x,y,z,to);if(flat)o.rotation.x=PI/2;return o},tor=(r,w,c,x,y,z,to,arc=TAU)=>P.add(new T.TorusGeometry(r,w,14,48,arc),m(c),x,y,z,to);
 // a plate with round corners and soft edges, facing you
 const pad=(w,h,d,r,c,x,y,z,to)=>{const s=new T.Shape(),e=Math.min(.09,d*.3),a=w/2-e,b=h/2-e;r=Math.min(r,a,b);s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.absarc(a-r,-b+r,r,-PI/2,0);s.lineTo(a,b-r);s.absarc(a-r,b-r,r,0,PI/2);s.lineTo(-a+r,b);s.absarc(-a+r,b-r,r,PI/2,PI);s.lineTo(-a,-b+r);s.absarc(-a+r,-b+r,r,PI,PI*1.5);return P.add(new T.ExtrudeGeometry(s,{depth:Math.max(.01,d-e*2),bevelEnabled:true,bevelSize:e,bevelThickness:e,bevelSegments:5,curveSegments:10}).translate(0,0,-d/2+e),m(c),x,y,z,to)};
 const star=(q,c,x,y,z,to,d=.3)=>{const o=P.add(P.shape('star',d),m(c,.3),x,y,z,to);o.scale.setScalar(q);return o},heart=(q,c,x,y,z,to,d=.3)=>{const o=P.add(P.shape('heart',d),m(c,.3),x,y,z,to);o.scale.setScalar(q);return o},tube=(p,r,c,to)=>P.tube(p,r,m(c),to);
 const paw=(q,c,x,y,z,to)=>{const g=grp(x,y,z,to);g.scale.setScalar(q);ball(.42,c,0,-.18,0,g,1.15,.95,.4);for(const[a,b,r]of[[-.52,.22,-.3],[-.18,.5,0],[.18,.5,0],[.52,.22,.3]])ball(.18,c,a,b,0,g,.9,1.2,.7);return g};
 const face=(g,c,z=.9)=>{for(const s of[-1,1]){ball(.13,'dark',s*.34,.02,z,g,.95,1.2,.5);ball(.045,'#ffffff',s*.34-.04,.08,z+.06,g);ball(.13,'pink',s*.6,-.2,z-.12,g,1.1,.7,.4)}P.arc(.1,.035,m('dark'),0,-.16,z+.04,g,true)};
 const MD=(g,a,b)=>{for(const q of[-1,1]){const r=pad(.42,1,.16,.05,q<0?'red':'sky',q*.3,.7,-.12,g);r.rotation.z=q*-.32}cyl(.78,.78,.28,b,0,-.4,0,g).rotation.x=PI/2;cyl(.62,.62,.34,a,0,-.4,0,g).rotation.x=PI/2;star(.36,'cream',0,-.4,.2,g,.25)};
 const D={
  market:g=>{pad(2.1,.8,.8,.12,'org',0,-.62,0,g);pad(2.3,.18,1,.08,'cream',0,-.2,.02,g);for(const x of[-.95,.95])cyl(.07,.07,1.2,'cream',x,.3,-.3,g);for(let i=0;i<5;i++){const h=grp((i-2)*.5,.92,.05,g),c=i%2?'cream':'red';const q=pad(.5,.95,.16,.05,c,0,0,0,h);q.rotation.x=-.85;ball(.25,c,0,-.34,.42,h,1,.75,.45)}pad(2.6,.2,.5,.1,'snow',0,1.24,-.3,g);ball(.2,'mint',-.55,.02,.15,g);ball(.2,'yel',0,.02,.15,g);ball(.2,'pink',.55,.02,.15,g)},
  style:g=>{const s=new T.Shape();s.moveTo(-.36,.95);s.quadraticCurveTo(0,.62,.36,.95);s.lineTo(.72,.86);s.lineTo(1.22,.3);s.lineTo(.86,-.02);s.lineTo(.68,.14);s.lineTo(.7,-.95);s.lineTo(-.7,-.95);s.lineTo(-.68,.14);s.lineTo(-.86,-.02);s.lineTo(-1.22,.3);s.lineTo(-.72,.86);s.closePath();P.add(new T.ExtrudeGeometry(s,{depth:.34,bevelEnabled:true,bevelSize:.1,bevelThickness:.12,bevelSegments:5,curveSegments:14}).translate(0,0,-.17),m('sky'),0,0,0,g);for(const f of[-1,1])pad(1.5,.26,.62,.08,'yel',0,-.88,0,g);star(.42,'yel',0,.02,.24,g)},
  quest:g=>{pad(1.7,2.1,.3,.24,'org',0,0,0,g);pad(1.36,1.66,.16,.12,'cream',0,-.1,.16,g);pad(.8,.36,.3,.14,'brown',0,1,.16,g);for(let i=0;i<3;i++){ball(.13,['mint','sky','pink'][i],-.42,.42-i*.48,.27,g);pad(.68,.14,.1,.06,'#e9c98a',.2,.42-i*.48,.24,g)}tube([[.15,-.5,.45],[.45,-.82,.45],[1.05,.05,.45]],.13,'mint',g)},
  reward:g=>{pad(1.9,1.3,1.5,.18,'pink',0,-.45,0,g);pad(2.12,.5,1.7,.16,'red',0,.36,0,g);pad(.4,1.34,1.56,.06,'yel',0,-.44,.01,g);pad(.42,.54,1.76,.06,'yel',0,.36,.01,g);for(const s of[-1,1]){const r=tor(.32,.13,'yel',s*.36,.88,.1,g);r.rotation.z=s*.5;r.scale.set(1.15,.8,1)}ball(.2,'org',0,.78,.14,g)},
  gear:g=>{for(let i=0;i<8;i++){const h=grp(0,0,0,g,i*PI/4);pad(.44,.5,.5,.12,'org',0,.92,0,h)}cyl(.86,.86,.5,'org',0,0,0,g,true);cyl(.62,.62,.6,'yel',0,0,0,g,true);cyl(.32,.32,.66,'brown',0,0,0,g,true)},
  mail:g=>{cyl(.13,.15,1.1,'brown',0,-.95,0,g);const b=cyl(.6,.6,1.5,'sky',0,.35,0,g);b.rotation.x=PI/2;pad(1.2,.66,1.5,.05,'sky',0,.05,0,g);cyl(.47,.47,.1,'pale',0,.35,.76,g,true);pad(.94,.6,.1,.05,'pale',0,.08,.76,g);pad(.66,.44,.1,.06,'cream',0,.22,.86,g);tube([[-.28,.38,.93],[0,.17,.94],[.28,.38,.93]],.035,'org',g);pad(.1,.8,.1,.04,'brown',.72,.72,.1,g);pad(.44,.32,.12,.06,'red',.92,1.02,.1,g);const s=ball(.62,'snow',0,.88,.0,g,1,.25,1.15);void s},
  coin:g=>{cyl(1.05,1.05,.36,'#f09a22',0,0,0,g,true);cyl(.86,.86,.42,'#ffc23d',0,0,0,g,true);tor(.97,.1,'#ffb02e',0,0,.17,g);heart(.54,'#fff3c4',0,.02,.16,g,.3);const h=heart(.62,'#e88a1c',0,.02,.13,g,.3);void h},
  gem:g=>{const q=(a,b,h,y,c)=>{const o=P.add(new T.CylinderGeometry(a,b,h,8),m(c,.2),0,y,0,g);o.geometry=o.geometry.toNonIndexed();o.geometry.computeVertexNormals();return o};q(.66,1.12,.5,.55,'#46c6ee');q(1.12,.01,1.35,-.375,'#178fc9');star(.2,'#ffffff',-.42,.5,.9,g)},
  bt:g=>{pad(1.7,1.05,.8,.16,'org',0,-.28,0,g);for(const x of[-.42,.42])cyl(.27,.27,.32,'cream',x,.36,0,g);star(.34,'cream',0,-.28,.44,g,.2)},
  token:g=>{cyl(1.05,1.05,.36,'#2fa9c0',0,0,0,g,true);cyl(.88,.88,.42,'#7fdcee',0,0,0,g,true);tor(.98,.1,'#a5ebf6',0,0,.17,g);paw(.82,'#23879e',0,-.03,.24,g)},
  wheel:g=>{const cs=['red','yel','mint','sky','org','pink','cream','blue'];for(let i=0;i<8;i++){const a=P.add(new T.CylinderGeometry(1,1,.3,10,1,false,i*PI/4,PI/4),m(cs[i]),0,.15,0,g);a.rotation.x=PI/2}tor(1,.12,'brown',0,.15,0,g);for(let i=0;i<8;i++)ball(.075,'yel',Math.sin(i*PI/4)*1,.15+Math.cos(i*PI/4)*1,.13,g);ball(.24,'cream',0,.15,.2,g);const p=P.add(P.petal(.2,.5,.3),m('red'),0,1.4,.2,g);p.rotation.z=PI;for(const s of[-1,1])tube([[s*.2,-.3,-.25],[s*.75,-1.2,-.1]],.11,'org',g)},
  dig:g=>{ball(1.15,'#ffd08a',0,-.95,0,g,1,.55,.8);for(const[x,y,z]of[[-.7,-.5,.35],[.55,-.55,.5],[0,-.36,.3]])ball(.2,'#ffbe6a',x,y,z,g,1.3,.6,1);const h=grp(.25,.35,.1,g,-.5);cyl(.1,.1,1.4,'brown',0,.35,0,h);const t=tor(.24,.09,'red',0,1.14,0,h);t.scale.set(1.25,.85,1);pad(.72,.8,.16,.26,'grey',0,-.55,0,h);const x=grp(-.6,-.28,.62,g);for(const s of[-1,1]){const q=pad(.6,.17,.14,.07,'red',0,0,0,x);q.rotation.z=s*PI/4}},
  day:g=>{pad(1.9,1.8,.36,.24,'cream',0,-.1,0,g);pad(1.94,.6,.42,.22,'red',0,.62,0,g);for(const x of[-.5,.5])cyl(.09,.09,.5,'brown',x,1.02,.1,g);star(.54,'yel',0,-.32,.2,g)},
  move:g=>{for(const[x,y]of[[-.62,-.72],[.62,-.52]]){const b=ball(.38,'sky',x,y,0,g,1.15,.9,.8);b.rotation.z=.3}cyl(.09,.09,1.5,'blue',-.3,.05,0,g);cyl(.09,.09,1.5,'blue',.94,.25,0,g);const b=pad(1.42,.38,.26,.08,'blue',.32,.9,0,g);b.rotation.z=.16;star(.24,'yel',-.95,.65,.1,g)},
  fx:g=>{star(.8,'yel',-.15,-.15,0,g,.35);star(.34,'pink',.85,.75,.1,g);star(.26,'sky',-.95,.85,.1,g);for(const[x,y,c]of[[.95,-.75,'mint'],[-1.05,-.75,'org'],[.2,1.1,'mint']])ball(.12,c,x,y,.1,g)},
  book:g=>{pad(1.7,2.1,.6,.16,'blue',0,0,0,g);pad(1.5,1.94,.44,.06,'cream',.13,-.02,0,g);pad(.3,2.1,.64,.12,'sky',-.74,0,0,g);pad(1.5,2.06,.1,.12,'blue',.1,0,.3,g);star(.5,'yel',.12,.12,.34,g);pad(.24,.7,.14,.03,'red',.5,-.95,.1,g)},
  looks:g=>{pad(2,2.1,.6,.2,'org',0,0,0,g);pad(1.7,1.8,.3,.12,'brown',0,0,.2,g);for(const[x,c]of[[-.48,'pink'],[0,'mint'],[.48,'sky']]){pad(.4,.95,.3,.16,c,x,-.2,.35,g);tor(.09,.035,'cream',x,.42,.35,g)}cyl(.05,.05,1.7,'cream',0,.56,.35,g).rotation.z=PI/2;for(const s of[-1,1])ball(.16,'brown',s*.75,-1.08,.1,g)},
  photo:g=>{pad(2.2,1.5,.7,.3,'sky',0,-.15,0,g);pad(.8,.4,.5,.14,'blue',-.35,.68,0,g);cyl(.6,.6,.3,'cream',.12,-.18,.36,g,true);cyl(.45,.45,.36,'dark',.12,-.18,.4,g,true);ball(.36,'blue',.12,-.18,.52,g,1,1,.35);ball(.09,'#ffffff',-.02,-.02,.66,g);ball(.13,'red',.75,.6,.1,g);pad(.36,.22,.12,.06,'yel',-.75,.32,.34,g)},
  box:g=>{pad(1.9,1.4,1.5,.2,'coral',0,-.4,0,g);pad(2.12,.5,1.72,.18,'yel',0,.45,0,g);for(const s of[-1,1]){const e=P.add(P.petal(.32,.6,.3),m('coral'),s*.62,.62,.1,g);e.scale.z=.6;const i=P.add(P.petal(.18,.38,.3),m('pink'),s*.62,.68,.26,g);i.scale.z=.5}paw(.6,'cream',0,-.42,.78,g)},
  acc:g=>{ball(.95,'red',0,.0,-.1,g,1.06,.86,1);pad(1.4,.18,1.1,.09,'blue',.0,-.22,.95,g).rotation.x=.1;const q=tor(.98,.1,'yel',0,-.16,-.1,g);q.rotation.x=PI/2;ball(.14,'yel',0,.84,-.1,g);star(.32,'cream',0,.26,.86,g);for(const s of[-1,1]){const l=ball(.4,'dark',s*.46,-.86,.6,g,1,.78,.3);void l}tube([[-.12,-.8,.66],[0,-.76,.7],[.12,-.8,.66]],.06,'dark',g)},
  pals:g=>{ball(1,'#ffcf9a',0,-.05,0,g,1.08,.92,.92);for(const s of[-1,1]){ball(.36,'#ffcf9a',s*.72,.76,-.05,g,1,1,.7);ball(.2,'pink',s*.72,.78,.14,g,1,1,.6)}ball(.32,'cream',0,-.28,.78,g,1.2,.85,.6);ball(.1,'dark',0,-.18,1.02,g,1.3,.9,.7);for(const s of[-1,1]){ball(.14,'dark',s*.42,.06,.84,g,.95,1.2,.5);ball(.05,'#ffffff',s*.42-.04,.13,.92,g);ball(.15,'red',s*.72,-.22,.68,g,1.1,.7,.4)}},
  feat:g=>{cyl(.95,1.1,.4,'red',0,-.95,0,g);cyl(.78,.9,.34,'yel',0,-.62,0,g);star(.85,'yel',0,.35,0,g,.4);for(const s of[-1,1])ball(.09,'dark',s*.18,.38,.34,g,1,1.3,.5);P.arc(.08,.03,m('dark'),0,.2,.36,g,true);for(const s of[-1,1])ball(.13,'sky',s*1.05,.95,0,g)},
  week:g=>{pad(1.9,1.8,.36,.24,'cream',0,-.1,0,g);pad(1.94,.6,.42,.22,'sky',0,.62,0,g);for(const x of[-.5,.5])cyl(.09,.09,.5,'brown',x,1.02,.1,g);for(let i=0;i<8;i++)ball(.13,i<5?'mint':'#f0d9a6',(i%4-1.5)*.42,.02-Math.floor(i/4)*.45,.2,g,1,1,.5)},
  crown:g=>{const w=P.add(new T.CylinderGeometry(1,.86,.62,48,1,true),P.mat('#ffc94a',{roughness:.3,side:T.DoubleSide}),0,-.4,0,g);void w;tor(.87,.12,'org',0,-.7,0,g).rotation.x=PI/2;for(let i=0;i<7;i++){const a=i/7*TAU+.0,p=P.add(P.petal(.4,.78,.3),m('yel',.3),Math.sin(a)*.92,-.16,Math.cos(a)*.92,g);p.rotation.y=a;p.scale.z=.35;ball(.13,i%2?'red':'sky',Math.sin(a)*.94,.68,Math.cos(a)*.94,g);ball(.12,i%2?'sky':'red',Math.sin(a)*.98,-.4,Math.cos(a)*.98,g)}},
  shield:g=>{const s=new T.Shape();s.moveTo(0,1.15);s.bezierCurveTo(.35,.95,.7,.85,1,.82);s.bezierCurveTo(1.06,-.2,.66,-.8,0,-1.2);s.bezierCurveTo(-.66,-.8,-1.06,-.2,-1,.82);s.bezierCurveTo(-.7,.85,-.35,.95,0,1.15);const ex=(k,d,c)=>{const o=P.add(new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:.08,bevelThickness:.1,bevelSegments:5,curveSegments:18}).translate(0,0,-d/2),m(c),0,0,0,g);o.scale.set(k,k,1)};ex(1,.3,'blue');ex(.78,.46,'pale');star(.5,'yel',0,.02,.32,g)},
  mini:g=>{pad(2.3,1.3,.6,.6,'mint',0,0,0,g);for(const s of[-1,1])ball(.5,'mint',s*.8,-.4,0,g,.8,1.1,.65);pad(.6,.2,.24,.06,'cream',-.62,.12,.3,g);pad(.2,.6,.24,.06,'cream',-.62,.12,.3,g);ball(.15,'red',.82,.16,.32,g);ball(.15,'yel',.52,-.1,.32,g);for(const x of[-.12,.12])ball(.07,'brown',x,.3,.31,g)},
  chart:g=>{pad(2.2,.3,.8,.12,'brown',0,-1,0,g);for(const[x,h,c]of[[-.66,.8,'sky'],[0,1.3,'mint'],[.66,1.8,'red']])pad(.5,h,.5,.12,c,x,-.88+h/2,0,g)},
  badge:g=>{for(const s of[-1,1]){const q=pad(.42,1.1,.14,.05,s>0?'red':'coral',s*.3,-.75,-.1,g);q.rotation.z=s*.28}for(let i=0;i<10;i++){const a=i/10*TAU;ball(.24,'yel',Math.sin(a)*.72,.28+Math.cos(a)*.72,0,g,1,1,.8)}cyl(.78,.78,.4,'yel',0,.28,.03,g,true);cyl(.6,.6,.46,'cream',0,.28,.04,g,true);star(.42,'org',0,.28,.3,g)},
  pwbanana:g=>{for(const a of[0,2.1,4.2]){const h=grp(0,-.2,0,g,0);h.rotation.set(.25,a,0);tube([[0,.62,0],[.55,.6,0],[.98,.02,0],[1.02,-.45,0]],.24,'yel',h);ball(.12,'brown',1.03,-.55,0,h)}cyl(.12,.2,.5,'brown',0,.62,0,g)},
  pwshield:g=>{const b=P.add(new T.SphereGeometry(1.1,40,28),P.mat('#8fdcf5',{roughness:.08}),0,0,0,g);void b;star(.6,'yel',0,-.05,.95,g);ball(.2,'#ffffff',-.5,.6,.72,g,1.3,.8,.6);ball(.1,'#ffffff',-.72,.3,.8,g)},
  pwmush:g=>{cyl(.4,.52,.95,'cream',0,-.6,0,g);ball(1.1,'red',0,.2,0,g,1.1,.74,1.05);for(const[x,y,z,r]of[[0,.72,.75,.26],[-.7,.38,.72,.2],[.72,.36,.72,.2],[.2,1,.1,.2]])ball(r,'cream',x,y,z,g,1,.8,.5);for(const s of[-1,1])ball(.08,'dark',s*.16,-.55,.47,g,1,1.3,.5)},
  pwspring:g=>{for(let i=0;i<4;i++){const r=tor(.55,.13,'grey',0,-1+i*.3,0,g);r.rotation.x=PI/2+.18}ball(.62,'sky',0,.45,.05,g,1.15,.75,1);ball(.42,'sky',.1,.32,.55,g,1.3,.7,1);pad(1.5,.2,1.3,.1,'cream',0,.02,.2,g);star(.28,'yel',.1,.62,.78,g)},
  spass:g=>{tube([[0,-1.35,0],[.05,-.6,0],[0,.1,0]],.12,'mint',g);for(const q of[-1,1]){const l=ball(.36,'mint',q*.5,-.85,0,g,1.4,.45,.6);l.rotation.z=q*.5}for(let i=0;i<6;i++){const a=i/6*TAU+.52,b=ball(.46,'pink',Math.sin(a)*.68,.45+Math.cos(a)*.68,0,g,.85,1.15,.45);b.rotation.z=-a}ball(.46,'yel',0,.45,.2,g,1,1,.7);for(const s of[-1,1])ball(.075,'dark',s*.16,.5,.5,g,.9,1.2,.5);P.arc(.08,.028,m('dark'),0,.36,.53,g,true)},
  pass:g=>{const k=(r,h,x,y,z,c)=>P.add(P.petal(r,h,.12),m(c),x,y,z,g);k(1.05,1.9,-.15,-.75,0,'blue');k(.62,.85,-.15,.32,.02,'snow');k(.72,1.15,.78,-.85,.25,'sky');k(.38,.5,.78,-.18,.27,'snow');for(const[x,y,z,r]of[[-.9,-.95,.4,.4],[-.1,-1,.6,.46],[.75,-1,.6,.4]])ball(r,'snow',x,y,z,g,1.2,.7,1);cyl(.045,.045,.8,'brown',-.15,1.35,0,g);const f=pad(.62,.4,.1,.05,'red',.2,1.52,0,g);f.rotation.z=-.06},
  ticket:g=>{const b=grp(0,0,0,g,-.22);pad(2.2,1.25,.3,.2,'yel',0,0,0,b);pad(1.7,.85,.2,.12,'cream',0,0,.12,b);star(.36,'red',0,0,.25,b);for(const s of[-1,1])ball(.17,'org',s*1.08,0,.02,b,1,1,1.05)},
  clock:g=>{cyl(1.05,1.05,.44,'red',0,-.05,0,g,true);cyl(.82,.82,.5,'cream',0,-.05,0,g,true);for(let i=0;i<12;i+=3)ball(.07,'brown',Math.sin(i/6*PI)*.64,-.05+Math.cos(i/6*PI)*.64,.27,g);tube([[0,.42,.32],[0,-.05,.32],[.36,-.22,.32]],.07,'dark',g);for(const s of[-1,1])ball(.26,'yel',s*.62,.95,0,g,1,.8,.8)},
  house:g=>{pad(1.7,1.15,1.3,.06,'cream',0,-.45,0,g);for(const s of[-1,1]){const r=pad(1.45,.2,1.6,.06,'org',s*.52,.5,0,g);r.rotation.z=-s*.72}pad(.46,.72,.1,.06,'brown',0,-.66,.66,g);ball(.05,'yel',.13,-.64,.74,g);for(const s of[-1,1])ball(.17,'sky',s*.55,-.32,.64,g,1,1,.4);pad(.24,.5,.24,.06,'red',.55,.9,-.2,g);ball(.15,'yel',0,.38,.66,g,1,1,.4)},
  flag:g=>{cyl(.08,.08,2.4,'brown',-.8,0,0,g);ball(.15,'yel',-.8,1.25,0,g);for(let x=0;x<4;x++)for(let y=0;y<3;y++)pad(.41,.41,.18,.02,(x+y)%2?'dark':'cream',-.52+x*.4,.86-y*.4,Math.sin(x*1.1)*.08,g)},
  sound:g=>{pad(.6,.8,.6,.12,'red',-.72,0,0,g);const k=P.add(new T.CylinderGeometry(.95,.4,.8,40),m('coral'),-.12,0,0,g);k.rotation.z=-PI/2;cyl(.78,.78,.1,'brown',.3,0,0,g).rotation.z=PI/2;for(const r of[.55,.9]){const a=tor(r,.09,'yel',.35,0,0,g,1.5);a.rotation.z=-.75}},
  gfx:g=>{const s=new T.Shape();s.absellipse(0,0,1.15,.95,0,TAU);const h=new T.Path();h.absarc(.5,-.38,.22,0,TAU);s.holes.push(h);P.add(new T.ExtrudeGeometry(s,{depth:.2,bevelEnabled:true,bevelSize:.08,bevelThickness:.08,bevelSegments:4,curveSegments:26}).translate(0,0,-.1),m('#e8b070'),0,0,0,g);for(const[x,y,c]of[[-.65,-.1,'red'],[-.38,.45,'yel'],[.18,.56,'mint'],[.66,.24,'sky'],[-.3,-.5,'pink']])ball(.22,c,x,y,.2,g,1,1,.5)},
  ctrl:g=>{pad(1.9,.6,1.3,.26,'blue',0,-.8,0,g);ball(.5,'sky',-.25,-.5,0,g,1,.5,1);cyl(.12,.14,1.1,'cream',-.25,.05,0,g).rotation.z=.18;ball(.42,'red',-.36,.68,0,g);ball(.2,'yel',.58,-.48,.2,g,1,.6,1)},
  acct:g=>{const k=grp(0,0,0,g,.7);tor(.52,.19,'yel',0,.62,0,k);cyl(.15,.15,1.5,'yel',0,-.55,0,k);pad(.5,.2,.26,.06,'yel',.3,-.8,0,k);pad(.4,.2,.26,.06,'yel',.26,-1.16,0,k);ball(.2,'red',0,.62,0,k)},
  find:g=>{const k=grp(0,0,0,g,.7);tor(.66,.17,'org',0,.42,0,k);cyl(.6,.6,.1,'pale',0,.42,0,k,true);cyl(.15,.17,.95,'brown',0,-.8,0,k);ball(.13,'#ffffff',-.2,.66,.1,k,1.4,.8,.5)},
  friends:g=>{for(const[x,y,z,q,c]of[[-.62,-.1,-.1,.74,'sky'],[.62,-.1,.1,.74,'#ffcf9a']]){const h=grp(x,y,z,g);h.scale.setScalar(q);ball(1,c,0,0,0,h,1.05,.95,.9);for(const s of[-1,1]){ball(.34,c,s*.68,.78,-.05,h,1,1,.7);ball(.13,'dark',s*.36,.06,.85,h,.95,1.2,.5);ball(.14,'pink',s*.66,-.2,.7,h,1.1,.7,.4)}P.arc(.1,.035,m('dark'),0,-.14,.93,h,true)}heart(.34,'red',0,.98,.2,g,.35)},
  heart:g=>heart(1.05,'red',0,0,0,g,.45),
  lock:g=>{tor(.5,.15,'grey',0,.42,0,g,PI);for(const s of[-1,1])cyl(.15,.15,.4,'grey',s*.5,.26,0,g);pad(1.6,1.3,.7,.26,'yel',0,-.45,0,g);ball(.2,'brown',0,-.34,.36,g,1,1,.5);pad(.16,.44,.12,.05,'brown',0,-.6,.37,g)},
  bug:g=>{ball(.85,'red',0,-.12,0,g,1,1,.75);pad(.1,1.6,.1,.04,'dark',0,-.12,.63,g);ball(.46,'dark',0,.78,.05,g,1.15,.8,.9);for(const s of[-1,1]){for(const[x,y]of[[.45,.2],[.42,-.42]])ball(.16,'dark',s*x,y,.5,g,1,1,.5);tube([[s*.18,1.05,.1],[s*.36,1.36,.1],[s*.56,1.36,.1]],.05,'dark',g);ball(.09,'dark',s*.56,1.36,.1,g);ball(.1,'#ffffff',s*.2,.86,.42,g)}},
  map:g=>{for(let i=0;i<3;i++){const q=pad(.76,1.6,.12,.05,['#ffe6b0','#ffd68c','#ffe6b0'][i],(i-1)*.7,(i%2)*.12,0,g);q.rotation.y=i%2?-.4:.4}tube([[-.95,-.45,.24],[-.5,.1,.24],[0,-.2,.24],[.35,.35,.24]],.06,'org',g);const x=grp(.72,.42,.28,g);for(const s of[-1,1])pad(.44,.13,.1,.05,'red',0,0,0,x).rotation.z=s*PI/4},
  other:g=>{pad(2.2,1.5,.5,.5,'mint',0,.2,0,g);const t=P.add(P.petal(.3,.7,.3),m('mint'),-.45,-.5,0,g);t.rotation.z=PI-.35;for(const x of[-.55,0,.55])ball(.17,'cream',x,.2,.26,g,1,1,.6)},
  snow:g=>{for(let i=0;i<6;i++){const h=grp(0,0,0,g,i*PI/3);cyl(.1,.11,1,'pale',0,.56,0,h);ball(.15,'snow',0,1.08,0,h);for(const s of[-1,1]){const q=cyl(.07,.08,.36,'pale',s*.14,.74,0,h);q.rotation.z=-s*.85}}ball(.26,'snow',0,0,.04,g)},
  blocks:g=>{for(const[c,x,y,z,r]of[['coral',-.56,-.5,0,.12],['yel',.56,-.5,0,-.1],['mint',.02,.55,0,.2]]){const h=grp(x,y,z,g,1);h.rotation.y=r+.35;pad(1.02,1.02,1.02,.18,c,0,0,0,h);star(.26,'cream',0,0,.54,h,.12)}},
  care:g=>{ball(.62,'pink',0,-.35,0,g,1.15,.9,.6);for(const[x,y,r]of[[-.78,.2,.27],[-.3,.62,.3],[.3,.62,.3],[.78,.2,.27]])ball(r,'pink',x,y,0,g,1,1.15,.6);heart(.34,'cream',0,-.36,.4,g,.2)},
  ball:g=>{ball(1.05,'org',0,0,0,g);tor(1.03,.11,'cream',0,0,0,g);star(.42,'cream',.1,.1,.98,g,.15)},
  moon:g=>{const s=new T.Shape();s.absarc(0,0,1.05,.9,PI*2-.5,false);s.absarc(.5,.18,.82,PI*2-1.05,1.35,true);P.add(new T.ExtrudeGeometry(s,{depth:.3,bevelEnabled:true,bevelSize:.07,bevelThickness:.07,bevelSegments:4,curveSegments:26}),m('yel'),-.1,0,-.15,g);star(.24,'sky',.62,.55,.1,g,.3);star(.15,'sky',.95,.05,.1,g,.3)},
  horn:g=>{const h=grp(0,0,0,g,.5);const c=P.add(new T.ConeGeometry(.75,1.4,36),m('yel'),.35,0,0,h);c.rotation.z=PI/2;tor(.72,.1,'org',1.05,0,0,h).rotation.y=PI/2;ball(.42,'red',-.75,0,0,h);cyl(.14,.14,.4,'org',-.3,0,0,h).rotation.z=PI/2},
  cake:g=>{cyl(1,1,.62,'pink',0,-.65,0,g);cyl(.66,.66,.5,'cream',0,-.08,0,g);for(let i=0;i<14;i++){const a=i/14*TAU;ball(.13,'cream',Math.sin(a)*1,-.34,Math.cos(a)*1,g)}for(let i=0;i<9;i++){const a=i/9*TAU;ball(.12,'red',Math.sin(a)*.66,.18,Math.cos(a)*.66,g)}for(const[x,c]of[[-.3,'sky'],[0,'mint'],[.3,'org']]){cyl(.07,.07,.5,c,x,.42,0,g);ball(.1,'yel',x,.76,0,g,1,1.6,1)}},
  mhide:g=>{ball(1.05,'mint',0,-.55,0,g,1.25,.75,.8);ball(.6,'mint',-.75,-.15,.1,g);ball(.6,'mint',.75,-.15,.1,g);ball(.72,'mint',0,.1,.05,g);for(const s of[-1,1]){ball(.24,'cream',s*.3,-.1,.68,g);ball(.13,'dark',s*.3,-.1,.88,g,1,1.2,.6)}ball(.13,'red',-.95,.2,.55,g);ball(.13,'red',.8,.3,.5,g)},
  mheart:g=>{heart(1.1,'red',0,0,0,g,.5);const n=pad(.26,.95,.2,.08,'cream',0,.05,.55,g);void n;const m1=pad(.3,.2,.2,.07,'cream',-.13,.42,.55,g);m1.rotation.z=.6},
  mgiant:g=>{ball(.95,'org',-.25,-.15,0,g,1,1.05,.85);for(const s of[-1,1]){ball(.26,'org',-.25+s*.6,.75,0,g);ball(.1,'dark',-.25+s*.3,0,.8,g,1,1.3,.5)}ball(.15,'brown',-.25,-.22,.85,g,1.3,.8,.5);ball(.36,'sky',.92,-.75,.35,g);for(const s of[-1,1]){ball(.12,'sky',.92+s*.23,-.42,.35,g);ball(.05,'dark',.92+s*.12,-.72,.68,g)}},
  mrelay:g=>{const h=grp(0,0,0,g,-.7);cyl(.26,.26,1.9,'red',0,0,0,h);for(const y of[-.92,.92])cyl(.3,.3,.2,'yel',0,y,0,h);cyl(.275,.275,.22,'cream',0,0,0,h);for(const[x,y,w]of[[-.95,.15,.5],[-.85,-.35,.7],[-.45,-.85,.5]])pad(w,.12,.12,.05,'sky',x,y,-.2,g)},
  mmirror:g=>{pad(.12,2.2,.3,.05,'cream',0,0,0,g);for(const s of[-1,1]){const t=P.add(new T.ConeGeometry(.62,.95,3),m(s<0?'red':'sky'),s*.72,0,0,g);t.rotation.z=s*PI/2;t.scale.z=.5}},
  mcup:g=>{cyl(.75,.42,1,'yel',0,.42,0,g);tor(.74,.09,'org',0,.92,0,g).rotation.x=PI/2;for(const s of[-1,1])tor(.34,.09,'yel',s*.82,.45,0,g);cyl(.13,.16,.5,'org',0,-.3,0,g);cyl(.5,.6,.3,'blue',0,-.68,0,g);star(.34,'cream',0,.4,.62,g,.3)},
  mspeed:g=>{cyl(.98,.98,.42,'sky',0,-.15,0,g).rotation.x=PI/2;cyl(.78,.78,.46,'cream',0,-.15,0,g).rotation.x=PI/2;cyl(.16,.16,.34,'org',0,.95,0,g);pad(.5,.22,.36,.08,'org',0,1.15,0,g);const h=pad(.13,.62,.1,.05,'red',.18,.05,.28,g);h.rotation.z=-.7;ball(.13,'red',0,-.15,.28,g)},
  mnojump:g=>{pad(2.1,.4,1,.18,'mint',0,-.95,0,g);const a=P.add(new T.ConeGeometry(.62,.8,28),m('org'),0,.62,0,g);a.scale.z=.55;pad(.5,.75,.4,.12,'org',0,-.05,0,g);const s=pad(2.1,.24,.24,.1,'red',0,.15,.5,g);s.rotation.z=.75},
  mlock:g=>{tor(.62,.17,'sky',0,.45,0,g,PI);for(const s of[-1,1])cyl(.17,.17,.45,'sky',s*.62,.26,0,g);pad(2,1.6,.8,.36,'yel',0,-.5,0,g);pad(1.6,1.2,.16,.26,'#fff0b0',0,-.5,.36,g);const q=(a,b,h,y,c)=>{const o=P.add(new T.CylinderGeometry(a,b,h,8),m(c,.2),0,y,.5,g);o.scale.z=.35};q(.27,.46,.2,-.28,'#7be0ff');q(.46,.02,.56,-.66,'#1c9bd6');star(.13,'#ffffff',-.62,-.02,.42,g);star(.09,'#ffffff',.68,-.9,.42,g)},
  mdaily:g=>{pad(2,1.75,.4,.2,'cream',0,-.1,0,g);pad(2,.55,.46,.16,'red',0,.6,.01,g);for(const s of[-1,1])cyl(.1,.1,.45,'yel',s*.55,.95,.05,g);star(.55,'yel',0,-.35,.26,g,.3)},
  mweekly:g=>{cyl(1.05,1.05,.4,'mint',0,0,0,g).rotation.x=PI/2;cyl(.82,.82,.46,'cream',0,0,0,g).rotation.x=PI/2;for(let i=0;i<7;i++){const a=i/7*TAU;ball(.1,i?'sky':'red',Math.sin(a)*.62,Math.cos(a)*.62,.26,g)}const h=pad(.12,.5,.1,.05,'org',0,.2,.3,g);void h;const k=pad(.36,.12,.1,.05,'org',.14,0,.3,g);void k;ball(.12,'org',0,0,.32,g)},
  mtiny:g=>{ball(.42,'mint',-.2,-.75,.3,g);for(const s of[-1,1]){ball(.14,'mint',-.2+s*.28,-.4,.3,g);ball(.055,'dark',-.2+s*.14,-.7,.7,g,1,1.3,.5)}for(let i=0;i<3;i++){const x=.75;pad(.16,.5,.12,.05,i===1?'yel':'cream',x,-.75+i*.68,0,g)}pad(.12,2.2,.1,.04,'org',1,0,-.05,g);ball(.3,'pink',-.75,.65,-.2,g);ball(.2,'pink',-.35,.85,-.2,g)},
  mbig:g=>{ball(1.1,'org',0,-.1,0,g,1.05,1,.85);for(const s of[-1,1]){ball(.32,'org',s*.72,.85,0,g);ball(.17,'cream',s*.72,.87,.2,g);ball(.11,'dark',s*.36,.05,.9,g,1,1.3,.5);ball(.15,'red',s*.66,-.2,.78,g,1.1,.7,.4)}ball(.22,'cream',0,-.25,.9,g,1.4,.9,.5);ball(.09,'brown',0,-.14,1.02,g)},
  mcupcake:g=>{const c=P.add(new T.CylinderGeometry(.78,.55,.85,20),m('cream'),0,-.6,0,g);void c;for(let i=0;i<9;i++){const a=i/9*TAU;pad(.12,.8,.08,.04,'pink',Math.sin(a)*.69,-.6,Math.cos(a)*.69,g)}ball(.88,'pink',0,.05,0,g,1,.62,1);ball(.62,'pink',0,.48,0,g,1,.66,1);ball(.34,'pink',0,.86,0,g,1,.8,1);ball(.2,'red',0,1.15,0,g);for(const[x,y,z,k]of[[-.5,.2,.62,'yel'],[.35,.15,.72,'sky'],[0,.55,.55,'mint'],[.4,.6,.35,'yel']])ball(.08,k,x,y,z,g)},
  mking:g=>{cyl(.85,.78,.3,'yel',0,-.05,0,g);for(let i=0;i<5;i++){const a=i/5*TAU+.6;const c=P.add(new T.ConeGeometry(.26,.8,14),m('yel'),Math.sin(a)*.7,.42,Math.cos(a)*.7,g);void c;ball(.13,i%2?'red':'sky',Math.sin(a)*.7,.88,Math.cos(a)*.7,g)}ball(.5,'cream',-.6,-.75,0,g,1.1,.8,.9);ball(.6,'cream',0,-.65,.1,g,1.1,.8,.9);ball(.5,'cream',.65,-.75,0,g,1.1,.8,.9)},
  mobst:g=>{for(const s of[-1,1]){cyl(.13,.13,2,s<0?'red':'mint',s*.85,-.1,0,g);ball(.2,'yel',s*.85,.98,0,g)}for(let i=0;i<6;i++)for(let j=0;j<2;j++)pad(.28,.27,.1,.02,(i+j)%2?'cream':'dark',(i-2.5)*.28,.5+j*.27,0,g);pad(1.5,.26,.26,.1,'org',0,-.65,.2,g)},
  mreven:g=>{P.add(new T.CylinderGeometry(.72,1.12,1.25,26),m('yel'),0,-.15,0,g);P.add(new T.CylinderGeometry(.8,.74,.26,26),m('org'),0,.55,0,g);ball(.26,'red',0,.9,0,g);for(const s of[-1,1]){ball(.15,'brown',s*.34,.02,.98,g,1,1.2,.5);const w=P.add(new T.BoxGeometry(.36,.1,.1),m('brown'),s*.35,.32,.92,g);w.rotation.z=s*.4}},
  mboss:g=>{ball(1.05,'red',0,-.2,0,g,1.1,.95,.9);for(const s of[-1,1]){const c=P.add(new T.ConeGeometry(.24,.7,16),m('yel'),s*.62,.85,0,g);c.rotation.z=-s*.4;ball(.17,'cream',s*.38,-.02,.85,g,1,1.1,.6);ball(.09,'dark',s*.36,-.04,.97,g);const w=pad(.5,.13,.14,.05,'brown',s*.38,.28,.88,g);w.rotation.z=s*.4}pad(.6,.2,.12,.08,'dark',0,-.62,.82,g);for(const s of[-1,1])pad(.13,.16,.12,.03,'cream',s*.15,-.56,.88,g)},
  mrev:g=>{const a=tor(.72,.19,'sky',0,0,0,g,PI*1.45);a.rotation.z=-.35;const c=P.add(new T.ConeGeometry(.42,.7,20),m('org'),.72,-.42,0,g);c.rotation.z=PI+.25;star(.3,'yel',0,0,.1,g,.3)},
  mlow:g=>{ball(1,'cream',0,-.3,0,g);for(const[x,y,r]of[[-.4,0,.22],[.35,-.45,.28],[.1,.25,.14]])cyl(r,r,.1,'#e8dcc0',x,y,Math.sqrt(1-x*x-(y+.3)*(y+.3))-.02,g).rotation.x=PI/2-(y+.3)*.8;for(const s of[-1,1]){const a=P.add(new T.ConeGeometry(.3,.45,20),m('sky'),s*1,.75,.2,g);void a;pad(.2,.5,.2,.06,'sky',s*1,.3,.2,g)}star(.24,'yel',0,1.05,.2,g,.3)},
  mswap:g=>{for(const s of[-1,1]){const c=s<0?'org':'blue';pad(1.5,.32,.4,.12,c,s*-.12,s*.5,0,g);const a=P.add(new T.ConeGeometry(.45,.6,24),m(c),s*.9,s*.5,0,g);a.rotation.z=-s*PI/2;a.scale.z=.6}ball(.24,'yel',-1,.5,0,g);ball(.24,'pink',1,-.5,0,g)},
  mfoggy:g=>{for(const[x,y,r]of[[-.55,.35,.5],[.1,.6,.62],[.7,.3,.46]])ball(r,'cream',x,y,0,g,1,.9,.8);for(let i=0;i<3;i++)pad(1.9-i*.3,.22,.34,.1,i%2?'cream':'sky',(i%2?.2:-.1),-.3-i*.38,.1,g)},
  mmyst:g=>{pad(1.8,1.5,1.4,.2,'yel',0,-.4,0,g);pad(2.05,.42,1.6,.14,'org',0,.45,0,g);pad(.3,1.5,1.44,.06,'red',0,-.4,.02,g);const q=tor(.3,.1,'cream',0,1.05,.1,g,PI*1.35);q.rotation.z=-.7;pad(.18,.3,.18,.06,'cream',.02,.66,.1,g);star(.2,'cream',-.75,1,.1,g,.3)},
  mlights:g=>{ball(.78,'yel',0,.3,0,g,1,1.05,1);cyl(.4,.36,.34,'grey',0,-.6,0,g);cyl(.32,.26,.2,'pale',0,-.86,0,g);const z=pad(2.5,.24,.24,.1,'red',0,.05,.75,g);z.rotation.z=.75},
  medalg:g=>MD(g,'yel','org'),medals:g=>MD(g,'pale','grey'),medalb:g=>MD(g,'#d98a55','brown'),
  gift2:g=>{const e=grp(0,0,0,g);pad(1.9,1.3,.3,.2,'sky',0,0,0,e);const k=grp(.0,0,.3,e,.6);tor(.3,.12,'yel',0,.42,0,k);cyl(.09,.09,.9,'yel',0,-.25,0,k);for(const y of[-.45,-.65])pad(.3,.12,.16,.04,'yel',.18,y,0,k)},
  cloud:g=>{for(const[x,y,r]of[[0,.1,.78],[-.75,-.18,.55],[.75,-.18,.55],[-.32,-.3,.5],[.32,-.3,.5]])ball(r,'cream',x,y,0,g);for(const s of[-1,1]){ball(.09,'dark',s*.24,.08,.76,g,1,1.25,.5);ball(.09,'pink',s*.44,-.08,.7,g,1.2,.7,.5)}P.arc(.08,.028,m('dark'),0,-.04,.78,g,true)}
 };
 const got=Object.create(null);
 let sc=null,cam=null;
 function original(k){
  if(got[k])return got[k];
  if(!T||!Object.prototype.hasOwnProperty.call(D,k)||!Lobby.shooter)return '';
  if(!sc){sc=new T.Scene();sc.add(new T.HemisphereLight(0xffffff,0xffd9c4,.74));const l=new T.DirectionalLight(0xfff2dc,.62),b=new T.DirectionalLight(0xdff4ff,.25);l.position.set(-4,7,8);b.position.set(6,1,3);sc.add(l,b);cam=new T.PerspectiveCamera(18,1,.1,40)}
  const g=new T.Group(),h=P.group(0,0,0,g);D[k](h);h.rotation.set(.2,-.42,0);sc.add(g);g.updateMatrixWorld(true);const q=new T.Box3().setFromObject(g),c=q.getCenter(new T.Vector3()),s=q.getSize(new T.Vector3());g.position.set(-c.x,-c.y,-c.z);const z=Math.max(s.x,s.y)/2/Math.tan(PI/20)*1.05+s.z/2;cam.position.set(0,0,z);cam.lookAt(0,0,0);
  try{const r=Lobby.shooter(144,144);r.setClearColor(0,0);r.render(sc,cam);got[k]=r.domElement.toDataURL();return got[k]}finally{sc.remove(g);P.free(g)}
 }

 const get=k=>CloudMarks.src(k)||original(k)||NOPIC;
 const img=(k,c='')=>{
  const url=CloudMarks.src(k)||got[k];
  return `<img class="ic ${c}" alt="" data-ic="${k}" ${url?'data-ok="1" ':''}src="${url||NOPIC}">`
 };
 // Reuse the lobby renderer. Only one uncached icon is drawn per frame.
 let pending=false;
 function fill(){
  let drew=false,more=false;
  for(const i of document.querySelectorAll('img[data-ic]:not([data-ok])')){
   const k=i.dataset.ic;
   let url=CloudMarks.src(k)||got[k];
   if(!url&&Object.prototype.hasOwnProperty.call(D,k)){
    if(drew){more=true;continue}
    url=original(k);drew=!!url;
   }
   if(url){i.src=url;i.dataset.ok='1'}
  }
  if(more&&!pending){
   pending=true;
   requestAnimationFrame(()=>{pending=false;fill()})
  }
 }
 function money(){for(const k of['coin','gem']){const e=$(k);if(e)e.innerHTML=`<image href="${get(k)}" width="40" height="40"/>`}}
 return{get,img,fill,money,keys:CloudMarks.keys}
})();
// ==== Usernames: a safe-word checker and a maker of friendly names ====
const Names=(()=>{
 // blocked words, lightly scrambled so nobody reads them by accident
 const BAD="nqvqnf nany nagvsn nahf nevnan nefr nelna nff nffubyr oneovr onfgneq oqfz ornare orre orlbapr ovqra ovrore ovgpu oybbq oyhrl obyybpx obzo obare obat obbo ohgg puvax pvtne pbpnpbyn pbpnvar pbpx pbzzhavf pbaqbz pbba pbecfr penpx penc phz phag qnza qnzavg qrnq qrngu qrzbpeng qrivy qvpx qvr qvyqb qvfarl qenxr qeht qehax qhzo qlxr rpfgnfl ryfn rzvarz rebgvp rfpbeg snprobbx snt snttbg snyythlf snfpvf sragnaly srgvfu sbegavgr shpx tnawn trabpvqr tbqqnza tbbtyr tbbx tber tha tlcfl unat ungr uryy uryybxvggl urebva uvgyre ubr ubbxre ubeal vqvbg vaprfg vafgntenz vfvf vfenry wvunq wvmm xnalr xneqnfuvna xvxr xvyy xvyyre xvaxl xveol xvgxng xxx xzf xavsr xlf yroeba yrtb yvoreny yzsnb ybfre yfq yhvtv ylapu zntn znevwhnan znevb znffnper znfgheo zpqbanyq zrffv zrgu zvpxrl zvys zvarpensg zvaavr zbyrfg zbeba zeornfg zheqre zhfx anxrq anmv arteb avtn avttn avttre avxr avagraqb avccyr ahqr ahgryyn bonzn bcvhz berb betnfz betl cnrqb cnxv cnyrfgva crqb cravf crccn crcfv cvxnpuh cvff cbxrzba cbyvgvp cbbu cbbc cbea cevpx chffl chgva enpvfg encr encvfg erchoyvpna ergneq evsyr evunaan eboybk ebanyqb fnaevb fngna fpebghz frzra frk frkl fuvg fubbg fxvggyr fynir fyhg favpxre fbavp fcnfgvp fcrez fgno fgneohpx fgsh fgbare fgenatyr fgevccre fghzoyr fghcvq fhvpvqr fhcerznp fjvsg gnyvona grdhvyn greebe grfgvpyr gubg gvxgbx gvg gvgf gvggl gbegher genaal gehzc gheq gjng htyl intvan incr ibqxn ibgr ihyin jnax jrncba jrrq jrgonpx juvfxl juber jvar jgs lbfuv lbhghor mraqnln mvba obob gnatn tntb chgn chgb chgnatvan gnatvan hyby xhcny xvxv shx sipx ovngpu".replace(/[a-z]/g,c=>String.fromCharCode((c.charCodeAt(0)-84)%26+97)).split(' ');
 // ordinary words that happen to contain a blocked one
 const FINE=(w=>new RegExp([w,w.replace(/i/g,'l'),w.replace(/(.)\1+/g,'$1'),w.replace(/i/g,'l').replace(/(.)\1+/g,'$1')].join('|'),'g'))('grass|glass|class|brass|bass|pass|sassy|compass|assist|butter|button|title|titan|kitten|cucumber|document|shoe|hello|shell|begun|study|studio|diet|cockatoo|peacock|hancock|analog|canal|skill|sweet(?!y)|swine|twine|voted|devote|change|raccoon|cocoon|deadline|ladies|buddies|puddies|goodies|birdie|sussex|scrap|sexton|dragon|gunn|begonia|hangout|cass|essex|grape|titus|dickson|dickens|mass|lass|hassan|jurass|drape|trape|therap|analy|reputa|computa|amputa|disputa|tangara');
 // what nobody may use in a username or password, in English and Filipino: anywhere, as a whole word, or spelled backwards
 const un=s=>s.replace(/[a-z]/g,c=>String.fromCharCode((c.charCodeAt(0)-84)%26+97)).split(' ');
 const ANY=un("shpx shx spx shd shkx cuhpx cuhx fuvg fulg furvg ovgpu ovngpu phag avttre avttn avtthu snttbg sntrg chffl chffv cravf crayf intvan cbea ceba juber fyhg qvpx pbpx nffubyr nefrubyr nffung nffjvcr nffsnpr qhzonff wnpxnff onqnff sngnff fznegnff ovtnff zlnff henff lbhenff nffyvpx yvpxnff nffshpx xvffnff nmmubyr onfgneq encvfg zbyrfg zbyrfgre uragnv obbo gvgf gvggl gvggvrf phzfubg phzzvat wvmm fcrez frzra qvyqb oybjwbo unaqwbo obbowbo betnfz znfgheo ubeal ubearr anxrq frkl frk jnax gjng obyybpx cevpx pyvgbevf avccyr zvys oqfz srgvfu rebgvp fgevccre rwnphy grfgvpyr fpebghz uvgyre ergneq fhvpvqr xvyylbhefrys xvyyhefrys xlfabj pbpnvar urebva znevwhnan zrguurnq qnza cvff penc tbqqnz zbgures fgsh tgsb vqvbg fghcvq zbeba qbhpur wrexbss wnpxbss fxnax genaal jrgonpx ornare gbjryurnq chgnatvan chgnatvanzb gnatvan gnran gnatan chgn tntb tntbat obob gnatn hyby gnenagnqb yrpur yrgfr chalrgn cnxlh cnxfurg xhcny xnagbg xnaghg wnxby crxcrx cbxcbx oheng onlnt uvaqbg uvanlhcnx vahgvy ojvfvg ohjvfvg ojvfrg fvenhyb gnzbq puhcn hgbat fnyfny yvobt yvagvx hatnf chgentvf chxvatvan xvatvan xvanatvan tntnat ovyng crcrx"),RISK=un("encr ahqr ahqrf crqb anmv chgn gvgf"),TOK=un("nff nffrf nefr nmm phz phzz gvg gvgv gvgr nany nahf encr encrq encre snt sntf qlxr xvxr fcvp pbba puvax avtt avtn arteb ubr ubrf gubg betl cvzc ubbxre rfpbeg pyvg xxx xlf shp chfl ohgg ohggubyr sneg cbbc cbb gheq chxr chxv xvxv vlbg xvssl fhfb jrrq zrgu anmv anmvf crqb ahqr ahqrf frkb gnr tntn hyhy byby ratbg ynaqv znynaqv xnsve tbbx jgs afsj kkk ybfre htyl qhzo"),BACK=un("shpx fuvg ovgpu phag avttre avttn snttbg chffl cravf intvan cbea juber fyhg qvpx pbpx nffubyr onfgneq obbof frkl chgn tntb obob gnatvan xnagbg cbxcbx xhcny cnxlh gnenagnqb chgnatvan uvgyre");
 const OKAY=new RegExp("weathercock|shuttlecock|mississipp|tanganyika|sweetwater|matsushita|scunthorpe|amusement|saltwater|dickerson|hitchcock|retardant|cockatiel|morishita|maverdick|pedometer|kinoshita|meltwater|middlesex|yamashita|fukushima|cockroach|dickinson|easement|woodcock|cockatoo|bobolink|pissarro|cummings|cockerel|benedick|gamecock|cocktail|basement|casement|cockrell|cockburn|milford|therape|crappie|rappers|sextant|cockpit|tangara|cockney|torpedo|dickens|babcock|dickson|peacock|heroine|stagnat|disputa|fukuoka|hancock|riddick|shitake|pronoun|computa|sexagen|sexton|deputa|scrape|nazish|reputa|nazifa|tangan|phuket|twater|amputa|snaked|burata|rapper|sextet|pronto|sprong|petits|magnat|imputa|trapez|fukuda|thorny|sussex|tangal|parape|dickie|wankel|wessex|bobong|denude|unisex|prickl|cockle|sextup|prong|nazir|swank|essex|grape|crape|drape|fukui|apron|twank|nazia|adobo|nazim|bobot|scrap|fuku",'g');
 // letters from other alphabets, symbols and numbers that are used to look like plain letters
 const TWIN={'\u0430':'a','\u0435':'e','\u043e':'o','\u0440':'p','\u0441':'c','\u0443':'y','\u0445':'x','\u0456':'i','\u0458':'j','\u0455':'s','\u043a':'k','\u043c':'m','\u0442':'t','\u043d':'h','\u0432':'b','\u0433':'r','\u0438':'u','\u03b1':'a','\u03b2':'b','\u03b5':'e','\u03b9':'i','\u03ba':'k','\u03bd':'v','\u03bf':'o','\u03c1':'p','\u03c4':'t','\u03c5':'u','\u03c7':'x','\u03c9':'w','\u0131':'i','\u0142':'l','\u00f8':'o','\u00df':'b','\u00e6':'ae','\u20ac':'e','\u00a2':'c','\u00a3':'l','\u00a1':'i','\u00a5':'y','\u00b5':'u','\u0251':'a','\u0261':'g','\u026a':'i','\u1d1c':'u','\u1d04':'c','\u1d0b':'k','\ua730':'f'},
  LEET={'0':'o','1':'i','2':'z','3':'e','4':'a','5':'s','6':'g','7':'t','8':'b','9':'g','@':'a','$':'s','!':'i','|':'i','+':'t','(':'c','<':'c','{':'c','&':'a'};
 const low=s=>s.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f]/g,'').replace(/[^\x00-\x7f]/g,c=>TWIN[c]||'').replace(/\|</g,'k').replace(/\\\/\\\//g,'w').replace(/\\\//g,'v').replace(/\(\)|\[\]/g,'o').replace(/vv/g,'w');
 const leet=s=>s.replace(/[^a-z]/g,c=>LEET[c]||''),only=s=>s.replace(/[^a-z]/g,'');
 // one letter may be stretched (fuuun); a doubled letter in the word stays at least double
 const CLS={i:'[il]',l:'[il]',u:'[uv]',c:'[ck]'},rx=(w,tight)=>w.replace(/(.)\1*/g,(m,c)=>(CLS[c]||c)+(m.length>1?`{${m.length},}`:tight?`(?:|${CLS[c]||c}{2,})`:'+')),
  back=w=>[...w].reverse().join('');
 const HIT=new RegExp([...ANY.filter(w=>!RISK.includes(w)).map(w=>rx(w)),...RISK.map(w=>rx(w,true))].join('|')),WHOLE=new RegExp('^(?:'+TOK.map(w=>rx(w,true)).join('|')+')$'),TURN=new RegExp(BACK.map(w=>rx(back(w))).join('|')),
  // one letter swapped for a number or symbol that looks like nothing: only for the worst ones
  HOLE=new RegExp(BACK.slice(0,8).flatMap(w=>[...w].slice(1,-1).map((_,i)=>w.slice(0,i+1)+'[^a-z]'+w.slice(i+2))).join('|'));
 const rude=raw=>{const s=low(raw),cut=x=>x.replace(OKAY,'-');
  if(HOLE.test(s))return true;
  for(const f of[only(s),leet(s),leet(s).replace(/^(?:xx|ii)|(?:xx|ii)$/g,'')]){const g=cut(f);if(HIT.test(g)||TURN.test(f.replace(OKAY,'-')))return true}
  const parts=[...raw.replace(/([a-z])([A-Z])/g,'$1 $2').split(/[^A-Za-z0-9@$!+|]+/),...raw.split(/[^A-Za-z]+/),raw,raw.replace(/^[xX]+|[xX]+$/g,'')];
  return parts.some(p=>{const q=low(p).replace(/\d+$/,'');return WHOLE.test(leet(q))||WHOLE.test(only(q))||WHOLE.test(leet(low(p))) && /\D\d\D*\d$|^\d/.test(p)})};
 // the pals of the game and the things they wear also stay away from brands and other touchy words
 const plain=s=>s.toLowerCase().replace(/[@4]/g,'a').replace(/3/g,'e').replace(/[1!|]/g,'i').replace(/0/g,'o').replace(/[$5]/g,'s').replace(/7/g,'t').replace(/8/g,'b').replace(/9/g,'g');
 const forms=s=>{const a=s.toLowerCase().replace(/[^a-z]/g,''),b=plain(s).replace(/[^a-z]/g,''),c=b.replace(/i/g,'l'),q=x=>x.replace(/(.)\1+/g,'$1');return[a,b,c,q(a),q(b)]};
 const touchy=s=>rude(s)||forms(s).some(f=>{const g=f.replace(FINE,'-');return BAD.some(w=>g.includes(w))});
 // returns '' when a name is fine, or a short reason
 const FIRST='james john robert michael david william mary patricia jennifer linda maria jose juan carlos miguel anna emma olivia noah liam sophia ava lucas ethan mason logan daniel joshua matthew andrew sarah jessica ashley emily hannah chris kevin brian jason ryan jacob nicole laura karen angela'.split(' '),LAST='smith johnson williams brown jones garcia miller davis rodriguez martinez hernandez lopez gonzalez wilson anderson thomas taylor moore jackson martin perez thompson white harris sanchez clark lewis robinson walker young allen king wright scott torres nguyen hill flores green adams nelson baker hall rivera campbell mitchell carter roberts santos reyes cruz'.split(' ');
 function check(s){
  if(!/^[A-Za-z0-9_]*$/.test(s))return rude(s)?'Please pick a friendlier username':'Use only letters, numbers and _';if(rude(s))return'Please pick a friendlier username';if(s.length<5)return'Use at least 5 characters';if(s.length>20)return'Use 20 characters or fewer';if(!/[A-Za-z]/.test(s))return'Add at least one letter';
  const l=s.toLowerCase().replace(/_/g,'');if(/\d{5,}/.test(l)||/(19|20)\d\d/.test(l)||/(gmail|yahoo|hotmail|dotcom|www|http|insta|snapchat|discord|whatsapp|telegram|street|school|phone|address)/.test(l)||FIRST.some(f=>l.startsWith(f)&&LAST.some(n=>l===f+n||l.replace(/\d+$/,'')===f+n)))return'Keep your real name, birthday and contacts private';
  return''}
 const ADJ='tiny sleepy happy fluffy bouncy sunny cozy giggly jolly silly zippy dizzy speedy lucky merry snowy breezy dreamy cheery bubbly fuzzy wiggly snuggly toasty minty lemony crispy crunchy swift shiny sparkly twinkly gentle brave clever curious perky peppy plucky quirky rosy misty dewy frosty golden royal mellow nimble chirpy squeaky wobbly hoppy puffy round little mighty super turbo cosmic lunar solar starry rainy windy humble jazzy funky groovy smiley dapper bold calm cool kind neat quick witty'.split(' ').filter(w=>w!=='swift'),
  NOUN='otter panda bunny koala fox puppy kitten duckling penguin hedgehog hamster squirrel badger beagle corgi llama alpaca turtle gecko newt froggy tadpole dolphin narwhal seal walrus whale puffin robin sparrow finch owl parrot toucan falcon ladybug beetle cricket firefly bumble moth lamb pony foal fawn moose bison yak lynx cub waffle mochi biscuit bean toast pancake cupcake crumpet scone bagel pretzel cookie donut truffle toffee fudge caramel nougat pudding custard sorbet gelato mango kiwi papaya lychee plum apricot berry pear lemon lime fig clementine turnip radish parsnip carrot pumpkin squash potato noodle dumpling ravioli tofu miso acorn clover daisy tulip fern maple willow pebble river brook meadow cloud comet star moon sprout petal leaf breeze pocket mitten sock teapot kettle lantern marble kazoo banjo ukulele rocket robot wizard'.split(' '),
  PET='Pip Bibi Momo Coco Toto Nibbles Pogo Zuzu Lulu Fifi Mimi Nono Popo Tiko Zizi Dodo Wiz Boop Bim Taz Niko Yuki Suki Moka Pico Tango Ziggy Bingo Dot Fizz Jinx Mox Nim Quill Rux Sprig Tuft Wren'.split(' ').filter(w=>w!=='Taz');
 const up=w=>w[0].toUpperCase()+w.slice(1),pick=a=>a[Math.floor(Math.random()*a.length)],num=()=>pick([()=>String(2+Math.floor(Math.random()*8)),()=>String(10+Math.floor(Math.random()*89))])();
 const STYLE=[()=>up(pick(ADJ))+up(pick(NOUN)),()=>up(pick(ADJ))+up(pick(NOUN)),()=>pick(ADJ)+'_'+pick(NOUN),()=>up(pick(NOUN))+up(pick(NOUN)),()=>pick(PET)+num(),()=>up(pick(NOUN))+num(),()=>pick(PET)+up(pick(NOUN)),()=>pick(NOUN)+'_'+num(),()=>pick(ADJ)+pick(NOUN),()=>pick(PET).toLowerCase()+'_'+pick(NOUN),()=>up(pick(ADJ))+pick(PET)];
 const ok=n=>!check(n)&&!touchy(n)&&n.length<=14&&!/69|420|666|88$|14$|13$/.test(n)&&!/(.)\1\1/.test(n.toLowerCase());
 // one new name that isn't in the given set (compared without case or underscores)
 const key=n=>n.toLowerCase().replace(/_/g,'');
 function make(taken){for(let i=0;i<400;i++){const n=pick(STYLE)();if(ok(n)&&!taken.has(key(n))){taken.add(key(n));return n}}let i=2;while(taken.has('cloudpal'+i))i++;taken.add('cloudpal'+i);return'CloudPal'+i}
 return{check,make,key,rude,touchy};
})();
// ==== Accounts ====
// Everything about usernames, passwords and whose save is whose lives here.
// Cloud is the online service: the server checks every login, name and save. Local keeps accounts in this browser only:
// it holds the accounts from before, and helps out when there is no internet. A Local account moves online after one login.
// The real password never leaves this device: it is scrambled here first, and the server scrambles it again with its own salt.
const Account=(()=>{
 const enc=new TextEncoder(),hex=b=>[...b].map(x=>x.toString(16).padStart(2,'0')).join(''),unhex=h=>Uint8Array.from((String(h).match(/../g)||[]).map(x=>parseInt(x,16)));
 const random=n=>crypto.getRandomValues(new Uint8Array(n));
 // ---- storage, or plain memory when the browser blocks saving ----
 const ram={};let solid=true;try{localStorage.setItem('cp_test','1');solid=localStorage.getItem('cp_test')==='1';localStorage.removeItem('cp_test')}catch(e){solid=false}
 const disk={get:k=>{if(!solid)return ram[k]===undefined?null:ram[k];try{return localStorage.getItem(k)}catch(e){return null}},
  set:(k,v)=>{if(!solid){ram[k]=v;return true}try{localStorage.setItem(k,v);return localStorage.getItem(k)===v}catch(e){return false}},
  del:k=>{delete ram[k];try{localStorage.removeItem(k)}catch(e){}}};
 // ---- PBKDF2 with SHA-256: the browser's own when it has one, else the same sums written out ----
 const K=new Uint32Array(64),H0=new Uint32Array(8);{let n=0;for(let p=2;n<64;p++){let q=true;for(let d=2;d*d<=p;d++)if(p%d===0){q=false;break}if(!q)continue;const f=x=>(x-Math.floor(x))*4294967296;if(n<8)H0[n]=f(Math.sqrt(p));K[n++]=f(Math.cbrt(p))}}
 const w=new Uint32Array(64);
 function mixIn(h,m){for(let i=0;i<16;i++)w[i]=m[i];for(let i=16;i<64;i++){const a=w[i-15],b=w[i-2];w[i]=w[i-16]+((a>>>7|a<<25)^(a>>>18|a<<14)^a>>>3)+w[i-7]+((b>>>17|b<<15)^(b>>>19|b<<13)^b>>>10)}
  let a=h[0],b=h[1],c=h[2],d=h[3],e=h[4],f=h[5],g=h[6],j=h[7];for(let i=0;i<64;i++){const t=j+((e>>>6|e<<26)^(e>>>11|e<<21)^(e>>>25|e<<7))+(e&f^~e&g)+K[i]+w[i]|0,u=((a>>>2|a<<30)^(a>>>13|a<<19)^(a>>>22|a<<10))+(a&b^a&c^b&c)|0;j=g;g=f;f=e;e=d+t|0;d=c;c=b;b=a;a=t+u|0}
  h[0]+=a;h[1]+=b;h[2]+=c;h[3]+=d;h[4]+=e;h[5]+=f;h[6]+=g;h[7]+=j;return h}
 const words=b=>{const o=new Uint32Array(b.length>>2);for(let i=0;i<o.length;i++)o[i]=b[i*4]<<24|b[i*4+1]<<16|b[i*4+2]<<8|b[i*4+3];return o};
 function digest(h,bytes,before){const n=bytes.length,p=new Uint8Array(Math.ceil((n+9)/64)*64);p.set(bytes);p[n]=128;const bits=(before+n)*8,v=new DataView(p.buffer);v.setUint32(p.length-8,Math.floor(bits/4294967296));v.setUint32(p.length-4,bits>>>0);const q=words(p);for(let i=0;i<q.length;i+=16)mixIn(h,q.subarray(i,i+16));return h}
 const bytes=h=>{const o=new Uint8Array(32),v=new DataView(o.buffer);h.forEach((x,i)=>v.setUint32(i*4,x));return o};
 async function slowJS(pass,salt,rounds){let k=enc.encode(pass);if(k.length>64)k=bytes(digest(H0.slice(),k,0));const pad=x=>{const b=new Uint8Array(64).fill(x);k.forEach((v,i)=>b[i]^=v);return mixIn(H0.slice(),words(b))},I=pad(54),O=pad(92),s=new Uint8Array(salt.length+4);s.set(salt);s[s.length-1]=1;
  let u=digest(O.slice(),bytes(digest(I.slice(),s,64)),64);const out=u.slice(),m=new Uint32Array(16),h=new Uint32Array(8);m[8]=0x80000000;m[15]=768;let at=Date.now();
  for(let i=1;i<rounds;i++){m.set(u);h.set(I);mixIn(h,m);m.set(h);u.set(O);mixIn(u,m);for(let j=0;j<8;j++)out[j]^=u[j];if(i%2000===0&&Date.now()-at>40){await new Promise(r=>setTimeout(r));at=Date.now()}}return hex(bytes(out))}
 async function slow(pass,saltHex,rounds){const salt=unhex(saltHex),t=pass.normalize('NFKC');const c=typeof crypto!=='undefined'&&crypto.subtle;if(c&&!Account.plainJS)try{const k=await c.importKey('raw',enc.encode(t),'PBKDF2',false,['deriveBits']);return hex(new Uint8Array(await c.deriveBits({name:'PBKDF2',hash:'SHA-256',salt,iterations:rounds},k,256)))}catch(e){}return slowJS(t,salt,rounds)}
 const same=(a,b)=>{let d=a.length^b.length;for(let i=0;i<a.length;i++)d|=a.charCodeAt(i)^b.charCodeAt(i%(b.length||1));return d===0};
 const seal=async t=>{const salt=hex(random(16)),n=crypto.subtle&&!Account.plainJS?310000:100000;return{salt,n,hash:await slow(t,salt,n)}},opens=async(t,l)=>!!l&&same(await slow(t,l.salt,l.n),l.hash);
 const endsAt=t=>new Date(t).toLocaleString(undefined,{weekday:'short',day:'numeric',month:'short',hour:'numeric',minute:'2-digit'});
 // ---- the rules ----
 const RESERVED=/^(admin|administrator|moderator|mod|support|official|system|staff|owner|developer|cloudpals?|player)_*\d*$/i,FROG=/[ckxq]+r+[ou]+h*[ae]+h*[ckxq]|[ck]rowak|s*[ckxq]+a+o+r+[ckxq]|m(iste)?r+[ckxq]+r+[oua]+[ckxq]/,plain=v=>v.toLowerCase().replace(/_/g,'').replace(/[01345789]/g,c=>'oieastbg'['01345789'.indexOf(c)]);
 const nameSays=v=>Names.check(v)||(RESERVED.test(v)||FROG.test(plain(v))?'That username is kept for the game':'');
 const len=p=>[...p].length;
 const passSays=(p,name)=>{if(len(p)<8)return'Use at least 8 characters';if(/^(.)\1*$/.test(p)||/^(12345678|123456789|1234567890|password\d*|qwertyuiop?|abcdefgh\w?|iloveyou\d*)$/i.test(p))return'That one is too easy to guess';if(name&&p.toLowerCase()===name.toLowerCase())return'Don\u2019t use your username as your password';for(let i=0;i<p.length;i+=1900)if(Names.rude(p.slice(i,i+2000)))return'Please pick a friendlier password';return''};
 const ABC='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',code=()=>{for(;;){const s=[...random(16)].map(b=>ABC[b%32]).join('');if(!Names.rude(s))return s.match(/..../g).join('-')}},tidy=c=>String(c).toUpperCase().replace(/[^A-Z0-9]/g,'').replace(/0/g,'O').replace(/1/g,'I');
 // ---- accounts on this device ----
 const Local=(()=>{
  const all=()=>{try{const x=JSON.parse(disk.get('cp_accounts')||'{}');return x&&typeof x==='object'&&!Array.isArray(x)?x:{}}catch(e){return{}}},put=a=>disk.set('cp_accounts',JSON.stringify(a)),key=n=>n.toLowerCase(),user=n=>{const a=all(),k=key(n);const u=Object.prototype.hasOwnProperty.call(a,k)?a[k]:null;return u&&!u.moved?u:null};
  const edit=(n,f)=>{const a=all(),u=a[key(n)];if(!u)return false;f(u);return put(a)};
  const TRIES=5,REST=30000;
  // counts wrong tries before checking, so closing the page in the middle doesn't give a free one
  const wait=u=>{const l=(u.until||0)-Date.now();return l>0?Math.ceil(Math.min(l,REST)/1000):0};
  async function guarded(n,test,bad){const u=user(n);if(!u)return{ok:false,why:'There is no account with that username on this device',field:'name'};let l=wait(u);if(l)return{ok:false,wait:l};
   edit(n,q=>{if(q.until&&q.until<=Date.now()){q.until=0;q.wrong=0}q.wrong=(q.wrong||0)+1;if(q.wrong>=TRIES)q.until=Date.now()+REST});
   if(await test(u)){edit(n,q=>{q.wrong=0;q.until=0});return{ok:true,id:u.id,name:u.name}}
   const v=user(n);l=v?wait(v):0;return l?{ok:false,wait:l}:{ok:false,why:bad+(TRIES-v.wrong===1?'. One try left':''),left:TRIES-v.wrong}}
  return{has:user,moved:(n,id)=>edit(n,u=>{u.moved=id}),
   async signUp(n,pass){if(user(n))return{ok:false,taken:true};const c=code(),[p,r]=await Promise.all([seal(pass),seal(tidy(c))]);const a=all();if(user(n))return{ok:false,taken:true};const id=hex(random(8));a[key(n)]={id,name:n,pass:p,code:r,made:Date.now(),wrong:0,until:0};if(!put(a))return{ok:false,why:'This browser is out of space for saves'};return{ok:true,id,name:n,code:c}},
   logIn:(n,pass)=>guarded(n,u=>opens(pass,u.pass),'That password is not right'),
   async reset(n,c,pass){
    const before=user(n);
    const r=await guarded(n,u=>opens(tidy(c),u.code),'That recovery code is not right');
    if(!r.ok)return r;
    const k=code(),[p,q]=await Promise.all([seal(pass),seal(tidy(k))]);
    // A different tab may have reset, renamed or moved this save during verification.
    const latest=user(n);
    if(!latest||latest.id!==r.id||latest.code.hash!==before.code.hash)return{ok:false,why:'This account changed. Start again.'};
    if(!edit(n,u=>{u.pass=p;u.code=q}))return FULL;
    return{...r,code:k}
   },
   async change(n,old,pass){const r=await guarded(n,u=>opens(old,u.pass),'That is not your password now');if(!r.ok)return r;const p=await seal(pass);edit(n,u=>{u.pass=p});return r},
   async newCode(n,pass){const r=await guarded(n,u=>opens(pass,u.pass),'That password is not right');if(!r.ok)return r;const c=code(),q=await seal(tidy(c));edit(n,u=>{u.code=q});return{...r,code:c}},
   async rename(n,to){const a=all(),u=a[key(n)];if(!u)return{ok:false};if(key(n)!==key(to)&&user(to))return{ok:false,taken:true};delete a[key(n)];u.name=to;a[key(to)]=u;return{ok:put(a)}},
   byId:id=>Object.values(all()).find(u=>u&&u.id===id&&!u.moved)||null}})();
 // ---- the online service ----
 const URL0='https://roooybcogubkwndyxzkq.supabase.co',KEY='sb_publishable_A7OtFF3tcaVRRYzpNJodkQ_3-8YYiU4';
 let skew=+disk.get('cp_skew')||0;const stamp=r=>{if(r&&typeof r.now==='string'){const n=Date.parse(r.now);if(n){skew=n-Date.now();disk.set('cp_skew',String(skew));disk.set('cp_seen',String(n))}}return r};
 async function rpc(f,a,quick){const c=typeof AbortController!=='undefined'?new AbortController():null,t=c&&setTimeout(()=>c.abort(),quick?5000:12000),body=JSON.stringify(a);try{const r=await fetch(`${URL0}/rest/v1/rpc/ca_${f}`,{method:'POST',signal:c&&c.signal,keepalive:!!quick&&body.length<60000,headers:{apikey:KEY,'content-type':'application/json'},body});if(!r.ok)return{e:'down'};const j=await r.json();return j&&typeof j==='object'?stamp(j):{e:'down'}}catch(e){return{e:'down'}}finally{clearTimeout(t)}}
 // Recovery mail uses a separate, short-lived Auth session.
 async function mail(action,body,bearer){
  const path={send:'auth/v1/otp',verify:'auth/v1/verify',confirm:'rest/v1/rpc/ca_mail_confirm',logout:'auth/v1/logout?scope=local'}[action];
  if(!path)return {e:'bad'};
  const headers={apikey:KEY,'content-type':'application/json'};
  if(bearer)headers.Authorization='Bearer '+bearer;
  const c=new AbortController(),timer=setTimeout(()=>c.abort(),15000);
  try{
   const r=await fetch(URL0+'/'+path,{method:'POST',signal:c.signal,headers,body:JSON.stringify(body),cache:'no-store',credentials:'omit',redirect:'error'});
   if(!r.ok)return {e:r.status===429?'slow':'down'};
   if(action==='logout'||action==='send')return {ok:true};
   const data=await r.json();
   return action==='verify'?{access_token:data.access_token}:data
  }catch{return {e:'down'}}finally{clearTimeout(timer)}
 }
 const pre=p=>slow(p,'436c6f75642050616c732062792074686520736b79',20000);
 const WHY={down:'Can\u2019t reach the game server. Check your internet and try again',slow:'That was a lot at once. Try again later',rude:'Please pick a friendlier username',private:'Keep your real name, birthday and contacts private',kept:'That username is kept for the game',name:'Use 5 to 20 letters, numbers or _',bad:'That didn\u2019t work. Try again',who:'Please log in again',off:'This account is taking a break right now',unclaimed:'This account is not ready yet'};
 const says=(r,wrong)=>r.e==='wait'?{ok:false,wait:r.w}:r.e==='taken'?{ok:false,taken:true}:{ok:false,e:r.e,why:r.e==='wrong'?wrong:r.e==='off'&&r.why?`This account is taking a break: ${r.why}. ${r.till?`It ends ${endsAt(r.till)}`:'It has no end date'}. Your progress is safe`:WHY[r.e]||WHY.bad,field:['rude','private','kept','name','none'].includes(r.e)?'name':''};
 // what this device knows about each online account: its session, and which online save it saw last
 const recs=()=>{try{const x=JSON.parse(disk.get('cp_online')||'{}');return x&&typeof x==='object'&&!Array.isArray(x)?x:{}}catch(e){return{}}},rec=id=>{const a=recs();return Object.prototype.hasOwnProperty.call(a,id)?a[id]:null},note=(id,o)=>{const a=recs();a[id]={...a[id],...o};disk.set('cp_online',JSON.stringify(a))};
 // a short summary of how far a save is. Two saves with the same summary are the same game
 const sum=t=>{try{const o=JSON.parse(t);return[o.xp,o.coins,o.dia,o.tdia,(o.own||[]).length,o.wins,o.races,o.trophies,o.tickets,o.tok,o.rollN,o.tut].map(x=>+x||0).join(',')}catch(e){return''}};
 // ---- who is playing here ----
 let me=null;{const id=disk.get('cp_who'),r=id&&rec(id),u=id&&!r&&Local.byId(id);if(r&&r.s)me={id,name:r.n,s:r.s,official:!!r.official};else if(u)me={id:u.id,name:u.name}}
 const slot=()=>me?'lobby@'+me.id:'lobby';
 const FULL={ok:false,why:'This browser is out of space for saves'};
 // after a login the online save comes to this device, unless this device has progress the server hasn't seen
 function seat(r){const id=r.id,k='lobby@'+id,had=disk.get(k),old=rec(id),mine=had&&old&&sum(had)!==old.mark;if(!mine){if(r.save&&!disk.set(k,r.save))return false;note(id,{rev:r.rev,mark:r.save?sum(r.save):''})}note(id,{n:r.n,s:r.s,official:!!r.official});disk.set('cp_who',id);return true}
 // a device account becomes an online one. The old copy stays behind as a spare
 let held=null;
 async function move(u,p,name){const k='lobby@'+u.id;let save=disk.get(k)||'{}',t=null;
  if(JSON.parse(save).dia>0){
   if(!window.confirm('Local Diamonds cannot transfer to a new online account. Continue with a zero Diamond balance?'))return {ok:false,why:'Your local save is unchanged.'};
   save=JSON.stringify({...JSON.parse(save),dia:0})
  }try{t=JSON.parse(save).net.t}catch(e){}const r=await rpc('signup',{n:name||u.name,p,t:/^[0-9a-f]{64}$/.test(t||'')?t:null,save});
  if(r.e){if(['taken','rude','private','kept','name'].includes(r.e)){held={u,p};return{ok:true,pick:true,why:r.e==='taken'?'':WHY[r.e]}}return says(r)}
  if(!disk.set('lobby@'+r.id,save))return FULL;note(r.id,{n:r.n,s:r.s,rev:r.rev,mark:sum(save)});try{for(const q of Object.keys(localStorage))if(q.startsWith(k+':'))disk.set('lobby@'+r.id+q.slice(k.length),localStorage.getItem(q))}catch(e){}
  Local.moved(u.name,r.id);disk.set('cp_who',r.id);held=null;if(me)me={id:r.id,name:r.n,s:r.s};return{ok:true,code:r.code,name:r.n}}
 // ---- keeping the save online ----
 let frozen=false,sent=null,timer=0,going=null,state='',again=0;
 const hear=[];const tell=k=>{state=k;for(const f of hear)f(k)};
 const later=ms=>{clearTimeout(timer);timer=setTimeout(()=>push(),ms||20000)};
 function put(t){if(frozen)return true;const ok=me?disk.set(slot(),t):false;if(ok&&me.s&&t!==sent&&!timer)later();return ok}
 let buyingVisitor=false;
 async function buyVisitor(id,price){
  if(buyingVisitor||!me?.s||frozen||state==='two'||S.own.includes(id)||S.coins<price)return false;
  const user=me,session=me.s;
  buyingVisitor=true;
  try{
   keep();
   if(!(await push()).ok||me!==user||me.s!==session||going||frozen||state==='two')return false;
   const rev=rec(user.id)?.rev,prev=sent;
   if(!Number.isInteger(rev)||!prev||prev!==disk.get(slot()))return false;
   const original=JSON.parse(prev);
   if(original.own.includes(id)||original.coins<price)return false;
   const order=async()=>{
    const r=await rpc('shop',{s:session,act:'coins:'+rev+':'+price,id:'item:'+id});
    if(user!==me||session!==me.s||frozen)return {ok:false};
    if(!r.ok||r.rev!==rev+1||r.item!==id||r.coins!==original.coins-price){
     if(r.e==='down'||r.e==='rev'||r.e==='owned')later(1500);
     return {ok:false}
    }
    original.own.push(id);original.coins=r.coins;
    sent=JSON.stringify(original);note(user.id,{rev:r.rev,mark:sum(sent),tried:[]});
    if(!S.own.includes(id)){S.own.push(id);S.coins=Math.max(0,S.coins-price)}
    keep();tell('ok');return {ok:true}
   };
   going=order().finally(()=>{going=null});
   return (await going).ok
  }finally{buyingVisitor=false}
 }
 const push=q=>going?q?going:going.then(()=>push()):(going=push1(q).finally(()=>{going=null}));
 async function push1(quick,mine){clearTimeout(timer);timer=0;if(!me||!me.s||frozen||state==='two')return{ok:false};const id=me.id,t=disk.get(slot());if(!t||t===sent&&!mine)return{ok:true};const w=rec(id)||{};if(!(w.rev>=0)&&!mine)return check();
  note(id,{tried:[...new Set([...(Array.isArray(w.tried)?w.tried:[]),sum(t)])].slice(-6)});const r=await rpc('save',{s:me.s,rev:w.rev||0,save:t,mine:!!mine},quick);if(!me||me.id!==id)return{ok:false};if(!r.e){
   sent=t;again=0;
   if(Number.isSafeInteger(r.wallet)&&r.wallet>=0){
    const submitted=JSON.parse(t).dia||0;
    S.dia=Math.max(0,S.dia+r.wallet-submitted);
    sent=JSON.stringify({...JSON.parse(t),dia:r.wallet});keep();paint();
    if(Number.isSafeInteger(r.refund)&&r.refund>0)toast('Accessory refund: +'+r.refund.toLocaleString()+' Diamonds');
   }
   note(id,{rev:r.rev,mark:sum(sent),tried:[]});if(Number.isFinite(r.lx)){Account.lx=r.lx;tell('lx')}tell('ok');const n=disk.get(slot());if(n!==t)later();return{ok:true}}
  return met(r,t)}
 // the answer was not a plain yes
 function met(r,t){if(r.e==='down'||r.e==='slow'){tell('away');later(Math.min(300000,30000*++again));return{ok:false,e:r.e}}if(r.e==='who'||r.e==='off'){note(me.id,{s:null});disk.del('cp_who');frozen=true;Account.reason=r.why?r.why+(r.till?`. It ends ${endsAt(r.till)}`:'. It has no end date'):'';tell(r.e==='off'?'off':'who');return{ok:false,e:r.e}}
  if(r.e==='rev'){if(typeof Game!=='undefined'&&Game.on&&!Game.demo){later(15000);return{ok:false,e:'busy'}}const w=rec(me.id)||{};if(!r.save)return push1(false,true);
   // nothing new there: it is what we saw last, or our own upload whose answer got lost when the page closed
   {const q=sum(r.save);if(q===w.mark||Array.isArray(w.tried)&&w.tried.includes(q)){if(q===sum(t)){take(r);return{ok:false,e:'new'}}note(me.id,{rev:r.rev,mark:q});tell('ok');return push1()}}if(sum(t)===w.mark||sum(t)===sum(r.save)){take(r);return{ok:false,e:'new'}}Account.two={here:t,there:r.save,rev:r.rev,at:r.at};tell('two');return{ok:false,e:'two'}}return{ok:false,e:r.e}}
 const take=r=>{if(!disk.set(slot(),r.save))return;note(me.id,{rev:r.rev,mark:sum(r.save)});frozen=true;tell('new')};
 // asks the server for news when the game opens
 async function check(){if(!me||!me.s||frozen)return'';const w=rec(me.id)||{},r=await rpc('load',{s:me.s,rev:Number.isFinite(w.rev)?w.rev:-1});if(r.e){met(r,disk.get(slot()));return state}
  me.official=!!r.official;me.must=!!r.must;note(me.id,{n:r.n,official:me.official});if(r.n!==me.name){me.name=r.n;tell('name')}
  if(r.rev===w.rev||!r.save){if(!r.save)note(me.id,{rev:r.rev});tell('ok');later(1500);return'ok'}
  met({e:'rev',rev:r.rev,save:r.save,at:r.at},disk.get(slot())||'{}');return state}
 if(typeof document!=='undefined'){document.addEventListener('visibilitychange',()=>{if(document.hidden)push(true);else if(me&&me.s&&state==='away')push()});addEventListener('pagehide',()=>push(true));addEventListener('online',()=>push())}
 return{plainJS:false,solid,nameSays,passSays,pre,slow,code,rpc,mail,sum,two:null,reason:'',on:f=>hear.push(f),get state(){return state},get online(){return!!(me&&me.s)},get session(){return me&&me.s||null},
  // the time on the server, so changing the clock of the phone doesn't help. Never earlier than a time we already saw
  now:()=>Math.max(Date.now()+skew,+disk.get('cp_seen')||0),
  get me(){return me},
  async free(n){if(Local.has(n))return false;const r=await rpc('free',{n,t:S.net&&S.net.t||null},true);return r.e==='taken'?false:!(r.e&&r.e!=='down'&&r.e!=='slow')||{why:WHY[r.e]}},
  // the save of whoever is logged in; before that, the save from before accounts, if there is one
  read:()=>disk.get(slot()),write:put,old:()=>!me&&!!disk.get('lobby'),push,check,buyVisitor,get buyingVisitor(){return buyingVisitor},
  freeze(){frozen=true},
  // two saves: keep the one on this device, or the one from the server. The other one is put aside, not thrown away
  async keepOne(k){const x=Account.two;if(!x)return false;if(k==='here'){state='';note(me.id,{rev:x.rev});const r=await push1(false,true);if(!r.ok){Account.two=x;state='two';return false}Account.two=null;return true}disk.set(slot()+':spare',x.here);take({save:x.there,rev:x.rev});Account.two=null;return true},
  // bigger things that may be thrown away, kept beside the save
  side:(k,v)=>!me?null:v===undefined?disk.get(slot()+':'+k):disk.set(slot()+':'+k,v),
  // a new account takes over the old save. It is copied and checked first, and a spare copy stays behind
  async signUp(n,p,save){if(Local.has(n))return{ok:false,taken:true};let r=await rpc('signup',{n,p:await pre(p),t:S.net&&S.net.t||null,save}),home=false;if(r.e==='down'){home=true;r=await Local.signUp(n,p);if(!r.ok)return r}else if(r.e)return says(r);
   if(!home)save=JSON.stringify({...JSON.parse(save),dia:0});const had=disk.get('lobby'),was=me;me={id:r.id,name:r.n||r.name,...(home?{}:{s:r.s})};if(!disk.set(slot(),save)){me=was;return FULL}if(!home){note(r.id,{n:r.n,s:r.s,rev:r.rev,mark:sum(save)});sent=save}if(had){disk.set('cp_oldsave',had);disk.del('lobby')}disk.set('cp_who',r.id);return{ok:true,code:r.code,home}},
  async logIn(n,p){const h=await pre(p),r=await rpc('login',{n,p:h}),u=Local.has(n);
   if(!r.e){if(!r.save&&r.rev===0)r.save='';if(!seat(r))return FULL;
    // the same player also has an account on this device from before: if that save is another one, the player picks
    if(u&&(await Local.logIn(n,p)).ok){const old=disk.get('lobby@'+u.id);if(old&&sum(old)!==sum(r.save||'{}')){disk.set('lobby@'+r.id,old);note(r.id,{rev:-1,mark:'x'})}Local.moved(u.name,r.id)}return{ok:true}}
   if(u){const l=await Local.logIn(n,p);if(l.ok){if(r.e==='down'||r.e==='slow'){disk.set('cp_who',u.id);return l}return move(u,h)}if(r.e!=='wait')return l}
   return r.e==='none'?{ok:false,why:'There is no account with that username',field:'name'}:says(r,'That password is not right')},
  // the official account is set up once, with a code that only works one time
seal1:p=>pre(p),async claim(c,p){const r=await rpc('claim',{c,p:await pre(p)});return r.e?says(r,'That code is not right, or it is too old'):seat(r)?{ok:true,code:r.code}:FULL},
  hasDeviceAccount:n=>!!Local.has(n),
  async recoverDevice(n,c,p){
   if(!solid)return{ok:false,why:'Allow this browser to save data, then try again.'};
   const r=await Local.reset(n,c,p);
   if(!r.ok)return r;
   // Keep the original save key. Recovery must never sign up or migrate an account.
   return {...r,signedIn:disk.set('cp_who',r.id)}
  },
  async recoverVerified(n,ticket,p){
   const h=await pre(p),r=await rpc('safety',{s:null,act:'finish',x:{...ticket,p:h}});
   if(r.e)return {ok:false,e:r.e};
   if(!r.id||!r.s||!r.code||r.n?.toLowerCase()!==n.toLowerCase())return{ok:false,e:'down'};
   // Preserve an unsynced save for the normal conflict resolver, as on sign-in.
   const signedIn=seat(r)&&disk.get('cp_who')===r.id&&rec(r.id)?.s===r.s;
   return {ok:true,code:r.code,signedIn}
  },
  async reset(n,c,p){const h=await pre(p),r=await rpc('reset',{n,c,p:h}),u=Local.has(n);if(!r.e)return seat(r)?{ok:true,code:r.code}:FULL;if(u){const l=await Local.reset(n,c,p);if(l.ok){if(r.e==='down'||r.e==='slow'){disk.set('cp_who',u.id);return l}return move(u,h)}if(r.e!=='wait')return l}return r.e==='none'?{ok:false,why:'There is no account with that username',field:'name'}:says(r,'That recovery code is not right')},
  // the player who is already in with a device account types the password once, and it moves online
  async lift(p){const u=me&&!me.s&&Local.has(me.name);if(!u)return{ok:false,why:WHY.bad};const l=await Local.logIn(u.name,p);return l.ok?move(u,await pre(p)):l},
  async liftAs(name){if(!held)return{ok:false,why:WHY.bad};if(Local.has(name)&&name.toLowerCase()!==held.u.name.toLowerCase())return{ok:false,taken:true};const k=held,r=await move(k.u,k.p,name);return r.pick?{ok:false,taken:!r.why,why:r.why}:r},
  async change(old,p){if(!me.s)return Local.change(me.name,old,p);const r=await rpc('secret',{s:me.s,old:await pre(old),p:await pre(p)});return r.e?says(r,'That is not your password now'):{ok:true}},
  async newCode(p){if(!me.s)return Local.newCode(me.name,p);const r=await rpc('secret',{s:me.s,old:await pre(p)});return r.e?says(r,'That password is not right'):{ok:true,code:r.code}},
  async rename(to){if(!me.s){if(Local.has(to)&&to.toLowerCase()!==me.name.toLowerCase())return{ok:false,taken:true};const r=await Local.rename(me.name,to);if(r.ok)me.name=to;return r}const r=await rpc('rename',{s:me.s,n:to});if(r.e)return says(r);me.name=r.n;me.must=false;note(me.id,{n:r.n});return{ok:true}},
  // saves first, then ends the session. every: on all devices
  async logOut(every){let safe=true;if(me&&me.s){if(going)await going;const p=await push1();safe=p.ok;const r=await rpc('out',{s:me.s,every:!!every});if(every&&r.e)return{ok:false,why:WHY.down};note(me.id,{s:null})}frozen=true;disk.del('cp_who');me=null;return{ok:true,safe}},
  // three free names close to what was typed
  async ideas(v){const b=(v||'').replace(/[^A-Za-z0-9_]/g,'').replace(/_+$/,'').slice(0,15),out=[],seen=new Set([v.toLowerCase()]),add=async n=>{const k=n.toLowerCase();if(out.length<3&&!seen.has(k)&&!nameSays(n)&&await Account.free(n)===true){seen.add(k);out.push(n)}};
   if(b&&!Names.rude(b))for(let i=0;i<14&&out.length<3;i++)await add([()=>b+(2+Math.floor(Math.random()*97)),()=>b+'_'+['Star','Cloud','Pal','Puff'][i%4],()=>['Happy','Lucky','Super','Jolly'][i%4]+b[0].toUpperCase()+b.slice(1)][i%3]());
   for(let i=0;i<60&&out.length<3;i++)await add(Names.make(new Set()));return out}};
})();
// ==== Sound: page music, layered effects, pal voices and game songs ====
const Snd=(()=>{
 // Page scores share this context, music slider, ducking and visibility handling.
 let pageKey='',pages;
 function syncPage(){
  if(pages)pages.select(S.pageMusic&&!S.mute&&S.music>0&&!document.hidden?pageKey:'')
 }
 function page(key){pageKey=key;syncPage()}
 let ac,out,musBus,duck,fxBus,wet,noiseBuf,live=0,steps=0,quietAll=false;
 const mtof=m=>440*Math.pow(2,(m-69)/12),rnd=(a,b)=>a+Math.random()*(b-a);
 function build(c){ac=c;out=ac.createDynamicsCompressor();out.threshold.value=-14;out.ratio.value=5;out.attack.value=.004;out.release.value=.18;const master=ac.createGain();master.gain.value=.95;out.connect(master).connect(ac.destination);
  musBus=ac.createGain();duck=ac.createGain();fxBus=ac.createGain();musBus.connect(duck).connect(out);fxBus.connect(out);
  noiseBuf=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  // a small, light room
  const n=Math.floor(ac.sampleRate*1.1),ir=ac.createBuffer(2,n,ac.sampleRate);for(let k=0;k<2;k++){const b=ir.getChannelData(k);let lp=0;for(let i=0;i<n;i++){lp+=(Math.random()*2-1-lp)*.45;b[i]=lp*Math.pow(1-i/n,3.2)}}
  const cv=ac.createConvolver();cv.buffer=ir;wet=ac.createGain();wet.gain.value=.55;const ret=ac.createGain();ret.gain.value=.5;wet.connect(cv).connect(ret).connect(fxBus);levels()}
 let softK=1;const soft=k=>{if(k===softK)return;softK=k;if(ac)musBus.gain.setTargetAtTime((S.mute?0:1)*Math.pow(S.music/100,1.5)*1.3*k,ac.currentTime,.12)};
 const levels=()=>{if(!ac)return;const m=S.mute?0:1;musBus.gain.cancelScheduledValues(0);musBus.gain.value=softK*m*Math.pow(S.music/100,1.5)*1.3;fxBus.gain.value=m*Math.pow(S.fx/100,1.5)*2.1;syncPage();window.dispatchEvent(new Event('soundlevels'))};
 const wake=()=>{if(ac){if(ac.state==='suspended'&&!document.hidden)ac.resume();return}try{build(new(window.AudioContext||window.webkitAudioContext)());next=ac.currentTime+.15;
  if(typeof PageMusic!=='undefined'){
   pages=PageMusic.create(ac,musBus,()=>retire(.32));
   syncPage()
  }}catch(e){}};
 // ---- layers ----
 const end=(src,when,n)=>{live++;src.onended=()=>{live--}};
 // o: f start, to end pitch, t length, v volume, type, at delay, a attack, pan, wet amount, fm
 function tone(o){if(!ac||live>46&&!o.keep||!Number.isFinite(o.f))return;const n=o.abs||ac.currentTime+(o.at||0),t=o.t||.2,q=ac.createOscillator(),g=ac.createGain();q.type=o.type||'sine';q.frequency.setValueAtTime(o.f,n);if(o.mid){q.frequency.exponentialRampToValueAtTime(o.mid,n+t*.4);q.frequency.exponentialRampToValueAtTime(o.to||o.f,n+t)}else if(o.to)q.frequency.exponentialRampToValueAtTime(o.to,n+t);
  if(o.vib){const l=ac.createOscillator(),lg=ac.createGain();l.frequency.value=o.vib;lg.gain.value=o.f*(o.dep||.05);l.connect(lg).connect(q.frequency);l.start(n);l.stop(n+t+.05)}
  g.gain.setValueAtTime(.0001,n);g.gain.exponentialRampToValueAtTime(Math.max(.0002,o.v||.2),n+(o.a||.005));if(o.hold)g.gain.setValueAtTime(o.v,n+o.hold);g.gain.exponentialRampToValueAtTime(.0001,n+t);
  let e=q;if(o.lp){const f=ac.createBiquadFilter();f.type=o.ft||'lowpass';f.frequency.setValueAtTime(o.lp,n);if(o.lp2)f.frequency.exponentialRampToValueAtTime(o.lp2,n+t);f.Q.value=o.q||.7;e.connect(f);e=f}e.connect(g);place(g,o);end(q);q.start(n);q.stop(n+t+.03)}
 function hiss(o){if(!ac||live>46&&!o.keep)return;const n=o.abs||ac.currentTime+(o.at||0),t=o.t||.1,s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noiseBuf;s.loop=true;f.type=o.type||'bandpass';f.frequency.setValueAtTime(o.f||1000,n);if(o.to)f.frequency.exponentialRampToValueAtTime(o.to,n+t);f.Q.value=o.q||.8;g.gain.setValueAtTime(.0001,n);g.gain.exponentialRampToValueAtTime(o.v||.2,n+(o.a||.004));g.gain.exponentialRampToValueAtTime(.0001,n+t);s.connect(f).connect(g);place(g,o);end(s);s.start(n,Math.random()*.6);s.stop(n+t+.03)}
 function place(g,o){let e=g;if(o.pan&&ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,o.pan));g.connect(p);e=p}e.connect(o.out||fxBus);if(o.wet){const w=ac.createGain();w.gain.value=o.wet;e.connect(w).connect(wet)}}
 const runUp=(a,gap,o,p=1)=>a.forEach((f,i)=>tone({t:.3,v:.16,wet:.5,...o,f:f*p,at:(o&&o.at||0)+i*gap}));
 const lower=(amt=.35,t=.9)=>{if(!ac)return;const n=ac.currentTime,g=duck.gain;g.cancelScheduledValues(n);g.setValueAtTime(g.value,n);g.linearRampToValueAtTime(amt,n+.05);g.setValueAtTime(amt,n+t*.5);g.linearRampToValueAtTime(1,n+t)};
 // ---- effects: p has pan, v (volume) and k (pitch) already mixed in ----
 const FX={
  tap:p=>{hiss({t:.03,f:2600,v:.12*p.v,pan:p.pan});tone({f:520*p.k,to:760*p.k,t:.09,v:.26*p.v,pan:p.pan});tone({f:1900*p.k,t:.06,v:.05,at:.03,wet:.4})},
  open:p=>{hiss({t:.16,f:600,to:2600,v:.09});tone({f:392*p.k,to:784*p.k,t:.16,v:.2});runUp([1047,1568],.06,{v:.08,t:.22},p.k)},
  close:p=>{hiss({t:.12,f:1800,to:500,v:.08});tone({f:620*p.k,to:300*p.k,t:.14,v:.24})},
  buy:p=>{hiss({t:.05,f:3500,v:.12});runUp([784,988,1319,1976],.07,{v:.14,t:.34,type:'triangle'},p.k);tone({f:196,t:.2,v:.2})},
  no:p=>{tone({f:240*p.k,to:180,t:.15,v:.25,type:'triangle',lp:900});tone({f:200*p.k,to:140,t:.2,v:.25,type:'triangle',lp:800,at:.14})},
  coin:p=>{hiss({t:.03,f:6000,v:.07*p.v,pan:p.pan});tone({f:1319*p.k,t:.08,v:.12*p.v,pan:p.pan,type:'triangle'});tone({f:1976*p.k,t:.26,v:.13*p.v,at:.06,pan:p.pan,wet:.5})},
  win:p=>{lower(.4,1.2);runUp([523,659,784,1047,1319],.075,{v:.16,t:.4,type:'triangle'},1);runUp([1568,2093,2637],.08,{v:.06,t:.5,at:.35});tone({f:131,t:.5,v:.25})},
  level:p=>{lower(.3,1.6);runUp([523,659,784,988,1175,1568],.085,{v:.16,t:.5,type:'triangle'});hiss({t:.7,f:3000,to:9000,v:.05,at:.2});tone({f:98,t:.6,v:.28})},
  rankup:p=>{lower(.15,3);hiss({t:1.1,f:400,to:6000,v:.14,a:.7});runUp([392,523,659,784,1047,1319,1568],.09,{v:.17,t:.8,type:'triangle',at:.85});[262,330,392,523].forEach(f=>tone({f,t:1.5,v:.1,at:1.5,type:'sawtooth',lp:1800,wet:.6}));tone({f:65,t:.9,v:.4,at:1.45})},
  rankdown:p=>{lower(.4,1.4);runUp([659,587,494,392],.16,{v:.15,t:.4,type:'triangle'})},
  step:p=>{const s=p.surf;if(s==='grass'){hiss({t:.07,f:3200,v:.09*p.v,pan:p.pan,q:.5});hiss({t:.05,f:900,v:.08*p.v})}else if(s==='sand'){hiss({t:.11,f:1500,to:700,v:.13*p.v,pan:p.pan,q:.4,a:.015})}else if(s==='wood'){tone({f:230*p.k,to:150,t:.07,v:.17*p.v,type:'triangle',pan:p.pan});tone({f:510*p.k,to:400,t:.03,v:.06*p.v,type:'triangle'})}else if(s==='metal'){tone({f:880*p.k,t:.09,v:.035*p.v,type:'triangle',pan:p.pan,wet:.3});tone({f:300*p.k,to:230,t:.05,v:.1*p.v,type:'triangle'})}else if(s==='stone'){hiss({t:.03,f:2400,v:.1*p.v,pan:p.pan,q:1.2});tone({f:330*p.k,to:210,t:.04,v:.09*p.v,type:'triangle'})}else if(s==='mud'||s==='wet'){tone({f:300*p.k,to:520,t:.08,v:.09*p.v,pan:p.pan});hiss({t:.09,f:650,to:1300,v:.13*p.v,pan:p.pan,q:.7})}else if(s==='pillow'){hiss({t:.1,f:300,v:.18*p.v,pan:p.pan,q:.4})}else if(s==='snow'){hiss({t:.06,f:2300,v:.12*p.v,pan:p.pan,q:1.3});hiss({t:.04,f:1200,v:.1*p.v,at:.03})}else if(s==='ice'){hiss({t:.05,f:5200,v:.05*p.v,pan:p.pan});tone({f:1400*p.k,to:1200,t:.04,v:.03*p.v})}else if(s==='cloud'){hiss({t:.09,f:420,v:.16*p.v,pan:p.pan,q:.5})}else if(s==='tile'){tone({f:620*p.k,to:480,t:.05,v:.07*p.v,type:'triangle',pan:p.pan});hiss({t:.025,f:2600,v:.05*p.v})}else if(s==='crunch'){hiss({t:.05,f:2100,v:.13*p.v,pan:p.pan,q:1.4});hiss({t:.03,f:3600,v:.07*p.v,at:.025})}else{hiss({t:.05,f:800,v:.13*p.v,pan:p.pan});tone({f:170*p.k,to:110,t:.06,v:.12*p.v})}},
  jump:p=>{hiss({t:.12,f:700,to:2000,v:.1*p.v,pan:p.pan});tone({f:260*p.k,to:620*p.k,t:.15,v:.19*p.v,pan:p.pan});tone({f:1250*p.k,to:1700*p.k,t:.08,v:.03*p.v,at:.05,wet:.4})},
  dive:p=>{hiss({t:.3,f:2200,to:380,v:.26*p.v,pan:p.pan,q:.6,a:.03});tone({f:520*p.k,to:190*p.k,t:.24,v:.14*p.v,pan:p.pan,type:'triangle'})},
  land:p=>{hiss({t:.11,f:480,v:.26*p.v,pan:p.pan,q:.5});tone({f:150*p.k,to:70,t:.13,v:.3*p.v,pan:p.pan})},
  bump:p=>{hiss({t:.05,f:1500,v:.22*p.v,pan:p.pan});tone({f:210*p.k,to:85,t:.19,v:.42*p.v,pan:p.pan});tone({f:640*p.k,mid:460*p.k,to:560*p.k,t:.17,v:.09*p.v,pan:p.pan,type:'triangle',wet:.3})},
  boing:p=>{tone({f:150*p.k,to:480*p.k,t:.26,v:.3*p.v,pan:p.pan,vib:22,dep:.12});tone({f:470*p.k,to:900*p.k,t:.18,v:.09*p.v,at:.05,pan:p.pan});hiss({t:.05,f:900,v:.14*p.v,pan:p.pan})},
  check:p=>{runUp([784,1175,1568],.07,{v:.14,t:.35,type:'triangle',pan:p.pan});hiss({t:.3,f:5000,to:9000,v:.035})},
  join:p=>{hiss({t:.05,f:1300,v:.12*p.v,pan:p.pan});tone({f:380*p.k,to:980*p.k,t:.11,v:.2*p.v,pan:p.pan});tone({f:1760*p.k,t:.15,v:.05*p.v,at:.08,wet:.6})},
  found:p=>{lower(.25,1.5);runUp([523,784,1047,1568],.1,{v:.18,t:.5,type:'triangle'});tone({f:131,t:.4,v:.3});tone({f:196,t:.5,v:.25,at:.3});hiss({t:.5,f:2500,to:8000,v:.05,at:.2})},
  count:p=>{lower(.45,.6);tone({f:587,t:.22,v:.26,type:'triangle',wet:.4});tone({f:147,t:.16,v:.3});hiss({t:.04,f:2400,v:.12})},
  go:p=>{lower(.3,1);[784,988,1175,1568].forEach(f=>tone({f,t:.6,v:.12,type:'triangle',wet:.5}));tone({f:196,to:98,t:.35,v:.38});hiss({t:.4,f:1500,to:7000,v:.13})},
  hurry:p=>{tone({f:988,t:.08,v:.16,type:'triangle'});tone({f:988,t:.08,v:.16,type:'triangle',at:.13})},
  tick:p=>{tone({f:1350*p.k,to:950,t:.03,v:.13*p.v,type:'triangle'});hiss({t:.02,f:4000,v:.05*p.v})},
  out:p=>{lower(.5,.8);tone({f:760*p.k,to:170,t:.5,v:.17*p.v,pan:p.pan,vib:9,dep:.05});hiss({t:.2,f:900,v:.16*p.v,at:.4,pan:p.pan});tone({f:1200,to:1800,t:.12,v:.05*p.v,at:.55,wet:.7})},
  cheer:p=>{for(let i=0;i<9;i++){const f=rnd(420,900),a=rnd(0,.35);tone({f,mid:f*1.35,to:f*1.1,t:rnd(.5,.95),v:.028,at:a,type:'sawtooth',lp:1500,ft:'bandpass',q:1.2,pan:rnd(-.8,.8),wet:.7,vib:6,dep:.03})}hiss({t:1.4,f:1700,v:.07,a:.25,q:.4,wet:.5});for(let i=0;i<12;i++)hiss({t:.03,f:rnd(1200,2400),v:.07,at:rnd(.1,1.3),pan:rnd(-1,1)})},
  crack:p=>{hiss({t:.06,f:2600,v:.13*p.v,pan:p.pan,q:1.5});hiss({t:.1,f:900,v:.12*p.v,at:.04,pan:p.pan})},
  crumble:p=>{for(let i=0;i<3;i++)hiss({t:.07,f:rnd(700,2200),v:.13*p.v,at:i*.045,pan:p.pan});tone({f:200,to:80,t:.18,v:.14*p.v,pan:p.pan})},
  whoosh:p=>{hiss({t:.34,f:350,to:1500,v:.2*p.v,pan:p.pan,a:.12,q:.7})},
  ding:p=>{tone({f:1568*p.k,t:.6,v:.17,wet:.7});tone({f:3136*p.k,t:.3,v:.05});tone({f:784,t:.2,v:.12,type:'triangle'})},
  splat:p=>{hiss({t:.14,f:600,v:.3*p.v,pan:p.pan,q:.6});tone({f:300*p.k,to:90,t:.16,v:.24*p.v,pan:p.pan})},
  splash:p=>{hiss({t:.35,f:900,to:3200,v:.3*p.v,pan:p.pan,q:.5,a:.02});for(let i=0;i<4;i++)tone({f:rnd(500,1100),to:rnd(1200,1900),t:.07,v:.07*p.v,at:.08+i*.05,pan:p.pan})},
  kick:p=>{tone({f:230*p.k,to:70,t:.13,v:.42*p.v,pan:p.pan});hiss({t:.04,f:1200,v:.2*p.v,pan:p.pan})},
  whistle:p=>{for(const at of[0,.16])tone({f:2350,t:at?.42:.12,v:.13*p.v,at,vib:34,dep:.035,type:'triangle',wet:.3})},
  goal:p=>{lower(.3,1.6);runUp([523,659,784,1047,1319],.08,{v:.16,t:.5,type:'triangle'});tone({f:98,t:.5,v:.3});hiss({t:1.2,f:1700,v:.09,a:.2,q:.4,wet:.5})},
  pop:p=>{hiss({t:.05,f:2200,v:.2*p.v,pan:p.pan});tone({f:420*p.k,to:1100*p.k,t:.08,v:.24*p.v,pan:p.pan})},
  boom:p=>{lower(.35,1);tone({f:150,to:38,t:.55,v:.6*p.v,pan:p.pan});hiss({t:.5,f:900,to:200,v:.4*p.v,pan:p.pan,q:.4});for(let i=0;i<5;i++)hiss({t:.04,f:rnd(1500,3500),v:.14*p.v,at:.08+i*.06,pan:p.pan})},
  bonk:p=>{tone({f:720*p.k,to:300*p.k,t:.09,v:.3*p.v,pan:p.pan,type:'triangle'});tone({f:1500*p.k,to:2100*p.k,t:.14,v:.09*p.v,at:.05,pan:p.pan});hiss({t:.03,f:1600,v:.2*p.v,pan:p.pan})},
  cuckoo:p=>{tone({f:784,t:.2,v:.2*p.v,wet:.5});tone({f:622,t:.34,v:.2*p.v,at:.24,wet:.5})},
  slidey:p=>{hiss({t:.28,f:1200,to:2600,v:.1*p.v,pan:p.pan,q:.5,a:.06})},
  cupmove:p=>{hiss({t:.14,f:1500,to:900,v:.12*p.v,q:.7,a:.02});tone({f:300*p.k,to:360*p.k,t:.08,v:.08*p.v,type:'triangle'})},
  crown:p=>{lower(.5,.8);runUp([1047,1319,1568,2093],.05,{v:.11*p.v,t:.4,pan:p.pan})},
  door:p=>{hiss({t:.14,f:900,to:300,v:.24*p.v,pan:p.pan});tone({f:300*p.k,to:760*p.k,t:.16,v:.2*p.v,pan:p.pan});tone({f:1568*p.k,t:.3,v:.07*p.v,at:.1,wet:.5})},
  fly:p=>{lower(.45,1.6);hiss({t:1.5,f:250,to:2200,v:.26,a:.6,q:.5});runUp([392,494,587,784,988,1175],.13,{v:.1,t:.5,at:.15})},
  burst:p=>{hiss({t:.07,f:1800,v:.3,q:.5});tone({f:700,to:140,t:.1,v:.3});runUp([1319,1760],.07,{v:.09,at:.05})},
  lever:p=>{for(let i=0;i<5;i++)hiss({t:.03,f:1500+i*250,v:.16,at:i*.045,q:2});tone({f:180,to:90,t:.2,v:.4,at:.24});hiss({t:.06,f:900,v:.3,at:.24})},
  toastup:p=>{hiss({t:.05,f:1100,v:.24*p.v,pan:p.pan});tone({f:240*p.k,to:900*p.k,t:.2,v:.24*p.v,pan:p.pan,vib:18,dep:.06});tone({f:2093*p.k,t:.22,v:.08*p.v,at:.04,pan:p.pan,wet:.5})},
  twang:p=>{tone({f:196*p.k,to:178*p.k,t:.42,v:.24*p.v,pan:p.pan,type:'sawtooth',lp:1100,vib:15,dep:.05});tone({f:392*p.k,to:370*p.k,t:.24,v:.1*p.v,pan:p.pan,type:'triangle',vib:15,dep:.05})},
  slurp:p=>{hiss({t:.7,f:420*p.k,to:2600*p.k,v:.24*p.v,pan:p.pan,q:2.4,a:.06});tone({f:180*p.k,to:760*p.k,t:.66,v:.12*p.v,pan:p.pan,vib:24,dep:.09})},
  slosh:p=>{hiss({t:.5,f:500,to:1300,v:.26*p.v,pan:p.pan,q:.5,a:.12});hiss({t:.4,f:1300,to:420,v:.2*p.v,pan:p.pan,q:.5,a:.05,at:.3});for(let i=0;i<4;i++)tone({f:rnd(340,760),to:rnd(800,1300),t:.07,v:.06*p.v,at:.1+i*.12,pan:p.pan})},
  bumper:p=>{tone({f:880*p.k,t:.3,v:.16*p.v,pan:p.pan,type:'triangle',wet:.4});tone({f:1760*p.k,t:.16,v:.07*p.v,pan:p.pan});tone({f:170,to:80,t:.09,v:.3*p.v,pan:p.pan});hiss({t:.03,f:2600,v:.14*p.v,pan:p.pan})},
  flip:p=>{hiss({t:.04,f:900,v:.28*p.v,pan:p.pan,q:1.2});tone({f:130,to:60,t:.1,v:.34*p.v,pan:p.pan});tone({f:300*p.k,to:640*p.k,t:.1,v:.12*p.v,pan:p.pan,type:'triangle'})},
  boo:p=>{tone({f:520*p.k,mid:760*p.k,to:430*p.k,t:.55,v:.17*p.v,pan:p.pan,vib:7,dep:.05,wet:.5});tone({f:780*p.k,mid:1100*p.k,to:640*p.k,t:.5,v:.07*p.v,pan:p.pan,vib:7,dep:.05,at:.04,wet:.5})},
  buzz:p=>{for(const at of[0,.2])tone({f:150*p.k,to:130*p.k,t:.16,v:.17*p.v,at,pan:p.pan,type:'square',lp:700})},
  creak:p=>{tone({f:210*p.k,mid:340*p.k,to:250*p.k,t:.3,v:.15*p.v,pan:p.pan,type:'sawtooth',lp:1300,vib:28,dep:.12});hiss({t:.08,f:1500,v:.06*p.v,pan:p.pan,q:2})},
  shush:p=>{lower(.35,1.4);hiss({t:.26,f:5200,v:.24*p.v,q:.8,a:.03});hiss({t:.8,f:4300,to:3400,v:.27*p.v,q:.8,a:.05,at:.24})},
  vacuum:p=>{tone({f:92*p.k,to:104*p.k,t:1.1,v:.15*p.v,pan:p.pan,type:'sawtooth',lp:520,vib:32,dep:.02});hiss({t:1.1,f:900*p.k,to:1100,v:.12*p.v,pan:p.pan,q:.4,a:.14})},
  switchoff:p=>{hiss({t:.04,f:1900,v:.26*p.v});tone({f:420,to:60,t:.7,v:.24*p.v,type:'sawtooth',lp:900});tone({f:1175,t:.2,v:.13*p.v,at:.05,type:'triangle',wet:.4})},
  munch:p=>{for(let i=0;i<3;i++){hiss({t:.05,f:1300-i*150,v:.2*p.v,at:i*.085,pan:p.pan,q:.8});tone({f:240*p.k,to:160,t:.05,v:.12*p.v,at:i*.085,pan:p.pan})}},
  wasabi:p=>{tone({f:500*p.k,to:1700*p.k,t:.4,v:.2*p.v,pan:p.pan,vib:26,dep:.1});hiss({t:.5,f:1500,to:5200,v:.17*p.v,pan:p.pan,at:.18,a:.05})},
  blow:p=>{hiss({t:.16,f:900,to:1900,v:.13*p.v,pan:p.pan,q:.8,a:.03});tone({f:420*p.k,to:760*p.k,t:.15,v:.12*p.v,pan:p.pan})},
  bubble:p=>{tone({f:320*p.k,to:960*p.k,t:.2,v:.22*p.v,pan:p.pan});tone({f:640*p.k,to:1500*p.k,t:.14,v:.08*p.v,at:.1,pan:p.pan,wet:.4})},
  peg:p=>{tone({f:1050*p.k,to:760*p.k,t:.045,v:.17*p.v,type:'triangle'});hiss({t:.02,f:3200,v:.09*p.v,q:1.5})},
  roll:p=>{hiss({t:.055,f:1700,v:.16*p.v,q:.5});tone({f:190,to:150,t:.05,v:.09*p.v,type:'triangle'})},
  stopped:p=>{tone({f:784,t:.5,v:.13,wet:.6});tone({f:110,to:60,t:.35,v:.35});hiss({t:.5,f:5000,v:.05,a:.01})},
  prize:p=>{lower(.2,2);hiss({t:.5,f:700,to:7000,v:.14,a:.05});runUp([523,659,784,1047,1319,1568],.07,{v:.17,t:.6,type:'triangle',at:.05});[262,330,392,523].forEach(f=>tone({f,t:1.2,v:.08,at:.45,type:'sawtooth',lp:1700,wet:.6}));tone({f:98,t:.6,v:.34,at:.42})},
  jackpot:p=>{lower(.12,3.4);hiss({t:2,f:300,to:6500,v:.15,a:1.7});runUp([392,494,587,784,988,1175,1568],.24,{v:.13,t:.5,type:'triangle'});[262,392,523,659,784].forEach(f=>tone({f,t:2.2,v:.1,at:2.05,type:'sawtooth',lp:2200,wet:.7}));runUp([1047,1319,1568,2093,2637],.09,{v:.12,t:.8,type:'triangle',at:2.1});tone({f:65,t:1.2,v:.45,at:2.03})},
  drums:p=>{lower(.35,1.4);for(let i=0;i<16;i++){tone({f:190+i*3,to:120,t:.07,v:.1+i*.012,at:i*.045,type:'triangle'});hiss({t:.04,f:1500,v:.05+i*.006,at:i*.045})}tone({f:98,to:55,t:.4,v:.5,at:.76});hiss({t:.5,f:5200,v:.09,at:.76})},sleigh:p=>{for(let i=0;i<10;i++){hiss({t:.05,f:7200,v:.05,at:i*.13,q:3});tone({f:2637*(i%2?1.02:1),t:.12,v:.025,at:i*.13,wet:.4})}},
  snap:p=>{hiss({t:.04,f:3500,v:.3});hiss({t:.05,f:2000,v:.24,at:.09})},flick:p=>{hiss({t:.05,f:2400,v:.12});tone({f:520*p.k,to:760*p.k,t:.07,v:.18})},pair:p=>runUp([784,988,1319],.09,{v:.14,t:.4,type:'triangle'}),
 };
 // Short recorded effects use the same volume and positional panning as the original cues.
 const cues={
  sweep:'whoosh',kick:'kick',plop:'plop',snap:'flick',splash:'splash',
  catch:'boing',bump:'bump',boost:'whoosh',berry:'coin',stomp:'thud'
 };
 const roundCues={
  rope:['sweep'],ropes:['sweep'],soccer:['kick'],slide:['boost'],boat:['bump'],
  blanket:['catch'],mixlab:['plop'],pipes:['snap','splash'],giant:['stomp','berry']
 };
 // A game may replace one of its own action sounds. Menu and tutorial cues
 // with the same name continue to use the original mixer.
 const actionCues={
  dash:'dive', doors:'door', cookie:'crack', sumo:'bump', crown:'crown',
  paint:'splat', clock:'tick', picture:'ding', coins:'coin', fruit:'splat',
  wall:'whoosh', potato:'pop', stack:'land', cups:'cupmove', mole:'bonk',
  roll:'splat', sled:'slidey', icicle:'crack', gifts:'pop', snowman:'pop',
  penguin:'slidey', lake:'splash', chimney:'whoosh', toast:'toastup', noodle:'twang',
  laundry:'slosh', pinball:'bumper', shush:'creak', vacuum:'vacuum', sushi:'munch',
  bubbles:'pop', toybox:'boo', lifts:'ding', jelly:'boing', umbrella:'whoosh',
  domino:'peg', rockets:'burst', snails:'munch', flume:'splash', balloons:'boing',
  planes:'whoosh', trains:'whoosh', lava:'bubble', brooms:'whoosh', bees:'buzz',
  kites:'snap', sharks:'munch', plates:'creak', signal:'go', fishing:'slurp',
  pizzas:'pop', starfall:'pop', bugs:'buzz', hoops:'pop', cannons:'boom',
  tiles:'peg', pearls:'bubble', tug:'drum', forts:'splat', eggs:'pop',
  jigsaw:'snap', copycat:'pair', blend:'whoosh', bowling:'pins', golf:'putt',
  karts:'vroom', maze:'whoosh', chairs:'pop', shadow:'ghost', floorm:'ding',
  says:'ding', napgiant:'snore', nightl:'crown', windup:'wind', magnet:'clank',
  paintway:'whoosh', bigsmall:'enlarge', bubble:'boing', bigball:'crisp', soup:'plop',
  mail:'letter', helper:'plop', flip:'flup', pgolf:'putt', pillow:'fwump',
  bpop:'pop', marble:'bumper', tricks:'carve', sling:'twang', belly:'slidey',
  popcorn:'popc', pies:'splat', tramp:'boing', carts:'whoosh', glide:'whoosh',
  deliver:'plop', memory:'flick', spot:'ding', oddone:'ding', quiz:'flick',
  mazekeys:'ding', escroom:'pop', hide:'pop', relay:'pair', cupcake:'found',
  king:'boing', boss:'thud', revenge:'splat', tdash:'jump', tfruit:'splat',
  tcoins:'coin', tboss:'boing', tied:'boing', carry:'jump', tower:'check',
  buttons:'ding', twotwo:'pair', bigpal:'step', guide:'ding', climb30:'jump'
 };
 let activeRound=null,roundRequest=null,roundBuffer=null,retryAt=0,lastAction=-1;
 function selectRound(id){
  if(activeRound===id)return;
  roundRequest?.abort();
  activeRound=id;roundRequest=roundBuffer=null;lastAction=-1;retryAt=0
 }
 async function loadAction(){
  if(!ac||S.mute||!S.fx||roundBuffer||roundRequest||!Object.prototype.hasOwnProperty.call(actionCues,activeRound)||performance.now()<retryAt)return;
  const request=roundRequest=new AbortController();
  try{
   const buffer=await loadClip('effects/rounds/'+activeRound+'.wav?v=1',request.signal);
   // Decoding can finish after a new round has already started.
   if(request===roundRequest)roundBuffer=buffer
  }catch{
   if(request===roundRequest)retryAt=performance.now()+15000
  }finally{if(request===roundRequest)roundRequest=null}
 }
 function action(p){
  if(!roundBuffer){loadAction();return false}
  const now=ac.currentTime;
  // Avoid stacking dozens of identical sounds from nearby players.
  const gap=Math.max(.09,Math.min(.23,roundBuffer.duration*.52));
  if(live>40||now-lastAction<gap)return true;
  p.k=Math.max(.72,Math.min(1.5,p.k));
  startSample(roundBuffer,p);
  lastAction=now;return true
 }
 const samples=new Map(),pending=new Map(),lastSample=new Map();
 async function loadClip(url,signal){
  const context=ac;
  if(!context)return null;
  const response=await fetch(url,{signal});
  if(!response.ok)throw Error('Audio unavailable');
  return context.decodeAudioData(await response.arrayBuffer())
 }
 function loadSample(name){
  if(!ac||S.mute||!S.fx||samples.has(name))return;
  if(!pending.has(name)){
   const request=loadClip('effects/'+name+'.wav?v=1')
    .then(buffer=>{samples.set(name,buffer)})
    .catch(()=>{}).finally(()=>pending.delete(name));
   pending.set(name,request)
  }
  return pending.get(name)
 }
 function warmGame(id){
  selectRound(id);
  if(id)loadAction();
  for(const name of roundCues[id]||[])loadSample(name)
 }
 function sample(name,p){
  const buffer=samples.get(name);
  if(!buffer){loadSample(name);return false}
  const now=ac.currentTime;
  if(live>46||now-(lastSample.get(name)??-1)<.045)return true;
  startSample(buffer,p);
  lastSample.set(name,now);return true
 }
 function startSample(buffer,p){
  const src=ac.createBufferSource(),gain=ac.createGain();
  src.buffer=buffer;src.playbackRate.value=p.k;gain.gain.value=.58*p.v;
  src.connect(gain);place(gain,p);end(src);src.start();
  if(p.market)return {src,gain}
 }
 // Share the effects bus and decoded sample cache. Keep only one pack cue active.
 const marketBanks={
  currency:['coin','gem','vip'],pals:['pals','mango','pup'],boxes:['boxes','reveal'],
  feat:['feat'],acc:['acc'],made:['made'],tokens:['tokens']
 };
 let marketVoice=null,lastPreview=-1,previewId=0;
 function warmMarket(bank='currency'){
  if(!document.hidden)for(const key of marketBanks[bank])loadSample('market-'+key)
 }
 function stopMarket(){
  previewId++;
  if(!marketVoice)return;
  const {src,gain}=marketVoice,now=ac.currentTime;
  marketVoice=null;
  gain.gain.setTargetAtTime(0,now,.004);
  src.stop(document.hidden?now:now+.02)
 }
 const canPreview=()=>ac&&!S.mute&&S.fx&&!quietAll&&!document.hidden&&live<=46;
 function market(key,tier=3,fallback='ding'){
  if(!canPreview()||ac.currentTime-lastPreview<.1)return;
  lastPreview=ac.currentTime;
  stopMarket();
  const id=previewId,name='market-'+key;
  function playCue(){
   if(id!==previewId||!canPreview())return;
   const buffer=samples.get(name);
   if(!buffer){play(key==='coin'?'coin':fallback,{v:.45});return}
   marketVoice=startSample(buffer,{market:true,v:key==='coin' ? .7 : .43,k:1+(tier-3)*.022});
   marketVoice.src.addEventListener('ended',e=>{
    if(marketVoice?.src===e.target)marketVoice=null
   },{once:true})
  }
  if(samples.has(name)){playCue();return}
  // Give a cold shelf a short deadline. Slow downloads only warm the cache.
  const timer=setTimeout(()=>{
   if(id===previewId){previewId++;if(canPreview())play(key==='coin'?'coin':fallback,{v:.45})}
  },160);
  loadSample(name).then(()=>{clearTimeout(timer);playCue()})
 }
 function play(k,o={}){
  if(!ac||quietAll||!FX[k])return;
  if(k==='step'){if(steps>3||live>26)return;steps++;setTimeout(()=>steps--,70)}
  const p={v:o.v===undefined?1:o.v,pan:o.pan||0,k:(o.k||1)*rnd(.955,1.045),surf:o.surf};
  if(o.round&&o.round===activeRound&&actionCues[o.round]===k){
   if(S.mute||!S.fx)return;
   try{if(action(p))return}catch{} // Use the original synth while loading or offline.
  }
  if(o.sample&&(cues[o.sample]===k||(o.sample==='sweep'&&k==='swoosh'))&&!S.mute&&S.fx){
   try{if(sample(o.sample,p))return}catch{}
  }
  try{FX[k](p)}catch(e){console.error(e)}
 }
 // When the browser disallows audible video autoplay, use the already unlocked game mixer.
 function filmSource(buffer,offset,volume){
  if(!ac||ac.state!=='running'||!buffer||offset>=buffer.duration)return;
  const src=ac.createBufferSource(),g=ac.createGain(),start=ac.currentTime;
  src.buffer=buffer;src.connect(g).connect(out);g.gain.value=volume;
  src.onended=()=>{g.disconnect();src.disconnect()};
  src.start(start,offset);
  return {stop(){src.stop()},get time(){return offset+ac.currentTime-start}}
 }
 // ---- voices: each pal has its own pitch, wave, mouth shape and wobble ----
 const VOX={bunny:[640,'triangle',1500,0,0],kitty:[560,'sawtooth',1700,7,.05],bear:[210,'triangle',620,5,.03],puppy:[380,'sawtooth',1000,0,0],chick:[1150,'triangle',2800,24,.1],axo:[720,'sine',1500,11,.08],pig:[290,'sawtooth',780,26,.07],frog:[175,'square',640,31,.12],koala:[330,'triangle',850,4,.04],fox:[500,'sawtooth',1350,14,.05],lion:[165,'sawtooth',560,17,.09]};
 const SAY={jump:[[1,1.45,1.6,.15,0]],fall:[[1.7,1.3,.6,.62,0]],bump:[[1.25,1.0,.75,.15,0]],win:[[1,1.3,1.4,.15,0],[1.25,1.5,1.6,.15,.17],[1.5,2,1.9,.34,.34]],sad:[[1.2,1.1,.95,.28,0],[.95,.85,.7,.42,.3]],hi:[[1,1.3,1.2,.14,0],[1.4,1.5,1.2,.2,.16]]};
 function voice(kind,say,o={}){const V=VOX[kind];if(!V||!ac||quietAll)return;const vp=byId(o.vx!==undefined?o.vx:window.myVoice?window.myVoice(kind):''),Q=vp&&Extra.VOX[vp.v];if(Q){const p=clamp(V[0],260,620)*Q[0],v=(o.v===undefined?1:o.v)*(Q[1]==='sine'?.26:Q[1]==='triangle'?.24:.15);for(const[a,b,c,t,at]of SAY[say])tone({f:p*a,mid:p*b,to:p*c,t:t*Q[5],v,at:at*Q[5],type:Q[1],lp:1500*Q[2],lp2:1500*Q[2]*(say==='sad'?.6:1.3),ft:'lowpass',q:3.5,a:.018,vib:Q[3],dep:Q[4],pan:o.pan,wet:.3});return}const k=rnd(.95,1.06),v=(o.v===undefined?1:o.v)*(V[1]==='sine'?.26:V[1]==='triangle'?.24:.2);for(const [a,b,c,t,at] of SAY[say]){tone({f:V[0]*a*k,mid:V[0]*b*k,to:V[0]*c*k,t,v,at,type:V[1],lp:V[2],lp2:V[2]*(say==='sad'?.6:1.35),ft:'lowpass',q:3.5,a:.018,vib:V[3],dep:V[4],pan:o.pan,wet:.25});tone({f:V[0]*a*2*k,mid:V[0]*b*2*k,to:V[0]*c*2*k,t:t*.8,v:v*.22,at,a:.02,pan:o.pan})}}
 // ---- songs. Lead: 8 half-beats a bar, 1-7 are scale notes, 8 9 a b c carry on upwards ----
 const SONGS={
  ...MenuRadio.songs,
  menu11:{vol:.55,bpm:106,key:65,ch:[1,6,4,5,1,6,4,5],lead:['5.3.5.8.','6.5.3.1.','4.6.8.6.','5.4.2...','5.3.5.8.','a.9.8.6.','4.5.6.8.','8.......'],inst:'mallet',drum:'soft',bass:'walk'},
  menu1:{bpm:122,key:60,ch:[1,1,4,5,1,6,4,5],lead:['3.35.5.3','1.3.5...','6.64.4.6','5.2.5...','8.87.7.5','6.8.6.3.','4.6.8.6.','7.6.5...'],inst:'pluck',drum:'pop',bass:'bounce'},
  menu2:{bpm:82,key:62,ch:[1,3,4,4,1,6,2,5],lead:['5...3...','7...5...','6..8..6.','4.......','3...5...','8...6...','4..6..4.','2.......'],inst:'bell',drum:'soft',bass:'long'},
  pick:{bpm:116,key:67,ch:[4,5,3,6,4,5,1,1],lead:['8.8.6.8.','9.9.7.9.','7.5.7...','8.6.3...','4.6.8.a.','9.7.5.7.','8.5.3.5.','8.......'],inst:'mallet',drum:'pop',bass:'bounce',oct:-12},
  find:{bpm:124,key:58,ch:[1,1,4,4,2,2,5,5],lead:['1.5.1.5.','3.5.3.1.','4.8.4.8.','6.8.6.4.','2.6.2.6.','4.6.4.2.','5.7.9.7.','5.5.5...'],inst:'pluck',drum:'tick',bass:'bounce',oct:12},
  race:{bpm:148,key:60,ch:[1,5,6,4,1,5,4,5],lead:['55.5.6.5','7.9.7.5.','8.8.a.8.','6.8.6.4.','55.8.9.a','9.7.5.7.','6.6.8.6.','7.8.9...'],inst:'brass',drum:'drive',bass:'drive'},
  arena:{bpm:134,key:63,ch:[6,6,4,5,6,6,2,3],lead:['6.6.8.6.','3.6.8.a.','a.8.6.4.','5.7.9.7.','6.6.8.9.','a.9.8.6.','4.6.8.6.','7.5.3...'],inst:'brass',drum:'stomp',bass:'drive'},
  brain:{bpm:102,key:67,ch:[1,2,5,1,1,2,5,1],lead:['1.3.5.3.','2.4.6.4.','5.7.5.2.','1...1...','3.5.8.5.','6.4.2.4.','7.5.2.5.','1.......'],inst:'pluck',drum:'tick',bass:'walk'},
  final:{bpm:158,key:62,ch:[6,4,1,5,6,4,5,5],lead:['a.a.9.8.','8.6.8.a.','8.5.8.a.','9.7.9.b.','a.a.b.c.','b.a.8.6.','7.9.7.5.','9.9.b...'],inst:'brass',drum:'drive',bass:'drive'},
  win:{bpm:138,key:60,ch:[4,5,1,6,4,5,1,1],lead:['8.8.a.8.','9.9.b.9.','c.a.8.a.','c...a...','8.8.a.8.','9.b.9.7.','8.8.8...','8.......'],inst:'brass',drum:'pop',bass:'bounce'},
  springpass:{bpm:104,key:67,ch:[1,4,5,1,6,4,2,5],lead:['5.6.5.3.','6.5.4...','5.4.2.5.','3...1...','8.7.6.5.','6.4.6.8.','6.5.4.2.','5.......'],inst:'mallet',drum:'soft',bass:'bounce',vol:.85},
  menuspring:{bpm:100,key:65,ch:[1,5,6,3,4,1,4,5],lead:['3.5.8.5.','7.5.2...','8.6.3...','5.3.7...','6.4.8.6.','5.3.5...','6.5.4.6.','5.2.....'],inst:'pluck',drum:'soft',bass:'walk',vol:.6},
  pass:{bpm:96,key:60,ch:[1,5,6,4,1,5,4,5],lead:['5.3.5.8.','7.5.2...','6.8.a.8.','6.5.4...','5.3.5.8.','9.7.5...','6.4.6.8.','7.8.9...'],inst:'bell',drum:'soft',bass:'bounce',vol:.9,oct:1},
  show:{bpm:112,key:65,ch:[1,4,5,1,6,4,5,5],lead:['5.5.6.5.','8.6.4...','7.7.8.9.','5.3.1...','8.8.9.8.','a.8.6...','7.9.b.9.','5.5.5...'],inst:'bell',drum:'tick',bass:'walk'},
  lose:{bpm:88,key:65,ch:[6,4,1,5,6,4,1,1],lead:['8...6...','6...4...','5...3...','2.......','3...6...','8...6...','5...3...','1.......'],inst:'bell',drum:'soft',bass:'long'},
 };
 const SC=[0,2,4,5,7,9,11],deg=(key,d)=>key+SC[(d-1)%7]+12*Math.floor((d-1)/7);
 let cur=null,next=0,rate=1,want='',hot=0,airN=null;
 // music grows in the last seconds: a little faster, a little fuller
 const heat=x=>{hot=x;rate=1+.2*x;if(cur&&ac&&x>0)cur.g.gain.setTargetAtTime((cur.s.vol||1)*(1+.22*x),ac.currentTime,.3)};
 // two quiet loops behind a match: wind and a crowd far away
 function air(w,c){if(!ac||ac.state!=='running'){return}if(!airN){if(!w&&!c)return;const mk=(f,q)=>{const s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noiseBuf;s.loop=true;s.playbackRate.value=f<600?.7:1;b.type='bandpass';b.frequency.value=f;b.Q.value=q;g.gain.value=0;s.connect(b).connect(g).connect(fxBus);s.start();return{b,g}};airN={ac,w:mk(420,.7),c:mk(760,1.6),c2:mk(1150,2.2)}}if(airN.ac!==ac)return;const n=ac.currentTime,q=1+.25*Math.sin(n*1.7)+.15*Math.sin(n*4.3);airN.w.g.gain.setTargetAtTime(.05*w*w,n,.18);airN.w.b.frequency.setTargetAtTime(340+520*w,n,.2);airN.c.g.gain.setTargetAtTime(.02*c*q,n,.12);airN.c2.g.gain.setTargetAtTime(.012*c*(2-q),n,.12)}
 function retire(duration){
  if(!cur)return;
  const n=ac.currentTime,g=cur.g,level=g.gain.value;cur=null;
  g.gain.cancelScheduledValues(n);g.gain.setValueAtTime(level,n);g.gain.linearRampToValueAtTime(0,n+duration);
  setTimeout(()=>g.disconnect(),duration*1000+300)
 }
 function song(id){want=id;if(!ac||pages?.playing||cur?.id===id)return;const n=ac.currentTime;retire(1.1);
  if(!SONGS[id]){cur=null;return}const g=ac.createGain();g.gain.setValueAtTime(0,n);g.gain.linearRampToValueAtTime(SONGS[id].vol||1,n+.7);g.connect(musBus);cur={id,s:SONGS[id],g,i:0};next=n+.08;rate=1;hot=0}
 const DR={soft:['x.......x.......','........x.......','..x...x...x...x.',.5],pop:['x.....x.x.......','....x.......x...','x.x.x.x.x.x.x.x.',.8],tick:['x.......x.......','............x...','x..xx..xx..xx..x',.6],drive:['x...x...x...x...','....x.......x..x','..x...x...x...x.',1],stomp:['x..x..x.x..x....','....x.......x...','x.xxx.xxx.xxx.xx',1]};
 const BS={walk:[[0,1],[4,3],[8,5],[12,3]],bounce:[[0,1],[3,1],[6,5],[8,1],[12,5]],long:[[0,1],[8,5]],drive:[[0,1],[2,1],[4,1],[6,1],[8,1],[10,5],[12,1],[14,5]]};
 function beat(at,k){ // one sixteenth note
  const {s,g}=cur,i=cur.i++,bar=Math.floor(i/16)%8,st=i%16,loop=Math.floor(i/128)%4,ch=s.ch[bar],o={abs:at,out:g,keep:1},six=60/s.bpm/4/k,D=DR[s.drum],lv=D[3],fill=bar===7&&st>=12;
  if(D[0][st]==='x'){tone({...o,f:135,to:44,t:.17,v:.62*lv});hiss({...o,t:.02,f:1800,v:.1*lv})}
  if(D[1][st]==='x'||fill&&loop%2){hiss({...o,t:.13,f:1900,q:.6,v:.2*lv,pan:.08});tone({...o,f:220,to:150,t:.09,v:.16*lv,type:'triangle'})}
  if(D[2][st]==='x')hiss({...o,t:st%8===6?.09:.035,type:'highpass',f:7200,v:(st%4?.045:.065)*lv,pan:-.25});
  for(const [q,d] of BS[s.bass])if(q===st){const f=mtof(deg(s.key-24,ch+(d-1))),len=s.bass==='long'?six*7.5:six*1.9;tone({...o,f,t:len,v:.4,type:'triangle',lp:520});tone({...o,f:f*2,t:len*.7,v:.1})}
  if(hot>0){if(st%2===1||hot>.6)hiss({...o,t:.03,type:'highpass',f:8200,v:.03*hot,pan:.3});if(hot>.35&&st%4===0){const f=mtof(deg(s.key,[ch,ch+2,ch+4,ch+7][(st>>2)%4]));tone({...o,f,t:.16,v:.07*hot,type:'triangle',lp:2600,pan:-.3})}if(hot>.7&&bar%2&&st>=8)hiss({...o,t:.05,f:1700+st*90,q:.7,v:.07*hot})}
  // chords: soft pads on the beat, off-beat plucks when lively
  const tri=[ch,ch+2,ch+4].map(d=>mtof(deg(s.key-12+(ch>4?-0:0),d)));
  if(st===0)tri.forEach((f,j)=>tone({...o,f,t:six*15.5,v:.05,a:.12,type:'sawtooth',lp:760,pan:(j-1)*.4}));
  if(s.drum!=='soft'&&st%4===2||s.drum==='soft'&&(st===4||st===10))tri.forEach((f,j)=>tone({...o,f:f*2,t:.16,v:.055,type:'triangle',pan:(j-1)*.35}));
  // melody rests every fourth loop so it doesn't get tiring
  const c=s.lead[bar][st>>1];if(!(st&1)&&c&&/[0-9a-f]/i.test(c)&&loop!==2){const f=mtof(deg(s.key+(s.oct||0),parseInt(c,16)));
   if(s.inst==='mallet'){tone({...o,f,t:.42,v:.26});tone({...o,f:f*4,t:.1,v:.05});tone({...o,f:f*2,t:.2,v:.05})}
   else if(s.inst==='pluck'){tone({...o,f,t:.26,v:.24,type:'triangle',lp:3200,lp2:700});tone({...o,f:f*2,t:.08,v:.05})}
   else if(s.inst==='bell'){tone({...o,f,t:1.1,v:.19});tone({...o,f:f*2.76,t:.35,v:.035});tone({...o,f:f*2,t:.7,v:.05})}
   else{tone({...o,f,t:.24,v:.16,a:.014,type:'sawtooth',lp:1500,lp2:2600});tone({...o,f:f*1.006,t:.24,v:.11,a:.014,type:'square',lp:1300,pan:.2});tone({...o,f,t:.2,v:.12})}}
  if(loop===2&&st%2===0){const d=[ch,ch+2,ch+4,ch+7][(st>>1)%4];tone({...o,f:mtof(deg(s.key+(s.oct||0),d)),t:.2,v:.12,type:'triangle',lp:2400,pan:st%4?.4:-.4})}
  return six}
 // every song has 8 chords and 8 lines of 8 notes. Used by the tests
 const checkSongs=()=>Object.keys(SONGS).filter(k=>{const s=SONGS[k];return!s.ch||s.ch.length!==8||!s.ch.every(Number.isFinite)||!s.lead||s.lead.length!==8||!s.lead.every(l=>/^[0-9a-f.]{8}$/i.test(l))||!DR[s.drum]||!BS[s.bass]||!(s.bpm>40)||!(s.key>30)});
 const pump=()=>{if(pages?.playing||!ac||ac.state!=='running'||document.hidden)return;if(want&&(!cur||cur.id!==want))song(want);if(!cur)return;if(next<ac.currentTime-.3)next=ac.currentTime+.06;let n=0;while(next<ac.currentTime+.26&&n++<12)next+=beat(next,rate)};
 setInterval(pump,80);
 document.addEventListener('visibilitychange',()=>{if(ac){document.hidden?ac.suspend():ac.resume();if(!document.hidden)syncPage()}});addEventListener('pointerdown',wake,true);addEventListener('keydown',wake,true);
 // offline check of loudness (used while testing)
 async function measure(fn,sec){const keepAc=[ac,out,musBus,duck,fxBus,wet,noiseBuf,cur,next,live];const c=new OfflineAudioContext(2,Math.floor(44100*sec),44100);live=-9999;build(c);fn({song:id=>{const g=c.createGain();g.gain.value=SONGS[id].vol||1;g.connect(musBus);cur={id,s:SONGS[id],g,i:0};let t=.05;while(t<sec-.1)t+=beat(t,1)},play,voice});const b=await c.startRendering();[ac,out,musBus,duck,fxBus,wet,noiseBuf,cur,next,live]=keepAc;const d=b.getChannelData(0);let s=0,pk=0,win=0,best=0;const W=4410;for(let i=0;i<d.length;i++){s+=d[i]*d[i];win+=d[i]*d[i];pk=Math.max(pk,Math.abs(d[i]));if(i%W===W-1){best=Math.max(best,win/W);win=0}}const db=x=>+(10*Math.log10(x+1e-9)).toFixed(1);return{avg:db(s/d.length),loud:db(best),peak:+pk.toFixed(2)}}
 return{checkSongs,play,voice,song,page,warmGame,warmMarket,market,stopMarket,loadClip,filmSource,levels,soft,wake,lower,tone,hiss,runUp,measure,FX,SONGS,VOX,speed:r=>rate=r,heat,air,hush:q=>quietAll=q,still:v=>{if(pageKey||!v)pages?.still(v);if(cur&&ac){const g=cur.g.gain,t=ac.currentTime,vol=g.value;g.cancelScheduledValues(t);g.setValueAtTime(vol,t);g.setTargetAtTime(v?.0001:cur.s.vol||1,t,v?.03:.12)}},get cur(){return pages?.playing||cur?.id||null}};
})();
// ==== Comfort: bigger text, shapes next to colours, less shaking and flashing, and where the buttons sit ====
const Comfort=(()=>{
 // the buttons belong to this phone or tablet, the rest is saved with the account
 const KEY='cp_btn',B={left:false,size:100,see:0,jump:1,pos:{}};try{const o=JSON.parse(localStorage.getItem(KEY)||'{}');B.left=o.left===true;if(Number.isFinite(o.size))B.size=Math.max(80,Math.min(140,o.size));if(Number.isFinite(o.see))B.see=Math.max(0,Math.min(70,o.see));if([1,1.35,1.7].includes(o.jump))B.jump=o.jump;for(const k of['jump','dive','usepw','hbtns']){const p=o.pos&&o.pos[k];if(p&&[p.x,p.y,p.k].every(Number.isFinite))B.pos[k]={x:Math.max(0,Math.min(1,p.x)),y:Math.max(0,Math.min(1,p.y)),k:Math.max(.7,Math.min(1.8,p.k))}}}catch(e){}
 const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(B))}catch(e){}apply()};
 function apply(){const h=document.documentElement,s=h.style;h.classList.toggle('lefty',B.left);s.setProperty('--bs',B.size/100);s.setProperty('--js',B.jump);s.setProperty('--bo',1-B.see/100);if(typeof S!=='object')return;s.setProperty('--tx',[1,1.12,1.24][S.txt]||1);h.classList.toggle('bigt',S.txt>0);h.classList.toggle('shapes',!!S.cb);h.classList.toggle('kidsColors',!!S.kidsColors);h.classList.toggle('soft',!!S.soft)}
 const side=run=>run!==B.left?'left':'right',Side=run=>run!==B.left?'Left side':'Right side';
 // each team has its own shape: circle, triangle, square and star
 const PTS=[null,[[0,1.12],[1,-.62],[-1,-.62]],[[-.8,-.8],[.8,-.8],[.8,.8],[-.8,.8]],Array.from({length:10},(_,i)=>{const a=i*Math.PI/5,r=i%2?.52:1.15;return[Math.sin(a)*r,Math.cos(a)*r]})];
 const svg=(i,c,s=18)=>`<svg class="tmark" viewBox="-1.500 -1.500 3 3" width="${s}" height="${s}" aria-hidden="true">${i%4?`<path d="M${PTS[i%4].map(p=>p[0]+' '+-p[1]).join('L')}z"`:'<circle r=".95"'} fill="${c}" stroke="#6b3f1d" stroke-width=".32" stroke-linejoin="round"/></svg>`;
 function shape(i,k=1){const s=new T.Shape();if(!(i%4))s.absarc(0,0,k,0,Math.PI*2);else PTS[i%4].forEach((p,j)=>s[j?'lineTo':'moveTo'](p[0]*k,p[1]*k));return s}
 // a flat outline that lies around a pal's feet
 function ring(i){const s=shape(i,.8);s.holes.push(new T.Path(shape(i,.55).getPoints(24)));const g=new T.ExtrudeGeometry(s,{depth:.08,bevelEnabled:false,curveSegments:24});g.rotateX(-Math.PI/2);return g}
 const flat=(i,k)=>new T.ShapeGeometry(shape(i,k),20).rotateX(-Math.PI/2);
 // a sign with the team's shape that floats over its side
 function sign(i,c){const g=new T.Group(),m=(x,k,z)=>{const q=new T.Mesh(new T.ShapeGeometry(shape(i,k),24),new T.MeshBasicMaterial({color:new T.Color(x).convertSRGBToLinear(),side:T.DoubleSide}));q.position.z=z;q.rec=1;g.add(q)};m('#6b3f1d',1.05,0);m('#fffdf2',.93,.02);m(c,.74,.04);return g}
 return{B,save,apply,side,Side,svg,ring,flat,sign}})();
