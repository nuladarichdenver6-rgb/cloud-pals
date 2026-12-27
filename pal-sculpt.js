// Parametric coat. Both colours meet on a common row so the bib follows
// the cheeks at any viewing angle, including the back of a turning pal.
const PalSculpt = (()=>{
 const T=window.THREE, {sin,cos,PI,abs,pow,exp}=Math;
 const bell=(a,r)=>exp(-(a*a)/(r*r));
 const shapes={
  pear:[.08,.04,-.053], kitten:[.055,.1,-.036], cub:[.15,.02,.026],
  bean:[.13,.1,-.06], chick:[.025,-.04,.018]
 };
 const coats={
  heart:a=>.79*bell(a-.52,.49)+.23*bell(a,.82)-.57,
  blaze:a=>1.09*bell(a,.283)+.19*bell(a-1.12,.48)-.49,
  petal:a=>.54*bell(a,.35)+.23*bell(a-.77,.33)+.16*bell(a-1.36,.35)-.49,
  bib:a=>.34*bell(a,.5)+.16*bell(a-1.25,.42)-.45,
  low:a=>.22*bell(a,.7)-.58,
  wave:a=>.31*bell(a,.54)+.33*bell(a-1.32,.39)-.5,
  honey:a=>.34*bell(a,.3)+.31*bell(a-.7,.34)-.43,
  glacier:a=>.67*bell(a,.25)+.32*bell(a-1.25,.22)-.45,
  scallop:a=>.26*bell(a,.38)+.14*cos(8*a)*bell(a,1.5)-.43
 };
 function face(X,d){
  const {low,HX,HY,HZ,fur,col}=X, [square,hip,taper]=shapes[d.outline];
  const sides=low?20:44, above=low?7:14, below=low?4:8;
  const pos=[],normal=[],colors=[],idx=[],accent=col(d.accent),light=col(d.bib),base=fur.color;
  const vertex=new T.Vector3(),n=new T.Vector3(),tone=new T.Color();
  for(let j=0;j<sides;j++){
   // Concentrate edges around the muzzle and spend fewer behind the ears.
   const angle=2*PI*j/sides, a=angle-.36*sin(angle), longitude=Math.min(a,2*PI-a);
   const edge=coats[d.coat](longitude)-.19*(1-cos(a));
   for(let i=0;i<=above+below+1;i++){
    const bib=i<=below, t=bib?i/below:(i-below-1)/above;
    const v=bib?-PI/2+(edge+PI/2)*t:edge+(PI/2-edge)*t;
    const y=sin(v),r=cos(v),x=sin(a)*r,z=cos(a)*r;
    // Keep the bridge of the nose, eye line and fitted headwear in place.
    const bump=bell(y+.35,.34),side=x*x;
    const w=1+side*(d.width*bump+square*y*y+hip*Math.max(0,-y)+taper*Math.max(0,y));
    vertex.set(x*w*HX,y*HY*(1+square*side),z*HZ);
    n.set(x/(w*HX),y/HY,z/HZ).normalize();
    const gradient=1+.13*y-.075*side;
    tone.copy(bib?light:base).multiplyScalar(gradient);
    if(!bib){
     tone.lerp(light,.12*bell(y-.72,.23));
     if(z>0){
      let stain=0;
      if(X.P==='puppy')stain=bell((x+.47)+.15*y,.375)*bell(y-.065,.55)*.92;
      if(X.P==='bear')stain=bell(x-.66,.29)*bell(y-.35,.294)*.68;
      if(X.P==='bunny')stain=bell(x,.65)*bell(y-.86,.38)*.27;
      if(X.P==='pig')stain=bell(x+.39,.31)*bell(y-.57,.29)*.48;
      if(X.P==='z03'||X.P==='z64')stain=bell(abs(x)-.44,.35)*bell(y+.086,.427);
      if(stain)tone.lerp(accent,Math.min(.91,stain*1.44))
     }
    }
    pos.push(vertex.x,vertex.y,vertex.z);normal.push(n.x,n.y,n.z);colors.push(tone.r,tone.g*(1+.06*y),tone.b*(1-.04*y));
    if(i===below||i===above+below+1)continue;
    const stride=above+below+2,l=j*stride+i,h=(j+1)%sides*stride+i;
    if(i>0)idx.push(l,h,l+1);
    if(i!==above+below)idx.push(h,h+1,l+1);
   }
  }
  const g=new T.BufferGeometry();
  for(const [key,v] of [['position',pos],['normal',normal],['color',colors]])g.setAttribute(key,new T.Float32BufferAttribute(v,3));
  g.setIndex(idx);g.coat=true;
  return g
 }
 // Small curved locks, feathers and fins share a handful of indexed templates.
 function petal(X,sharp){
  return X.shared('lock:'+X.low+':'+sharp,()=>{
   const g=new T.SphereGeometry(1,X.low?6:12,X.low?4:8),p=g.attributes.position;
   for(let i=0;i<p.count;i++){
    const y=p.getY(i),w=sharp?1-.46*y:1-.18*y;
    p.setXYZ(i,p.getX(i)*w+.18*y*y,y,p.getZ(i)*w)
   }
   g.computeVertexNormals();return g
  })
 }
 function sculpt(X,d,hat,phones,glasses){
  const {head,low,HX,HY,HZ,add,fur,pale,mat,shared,o}=X;
  const sky=mat(d.bib),ink=mat(d.accent),butter=mat('#ffca54');
  const bead=shared('button'+low,()=>new T.SphereGeometry(1,low?6:10,low?4:6));
  function part(m,x,y,z,w,h,depth,angle=0,style=0,to=head){
   const a=add(style?petal(X,style===2):bead,m,x,y,z,to);
   a.scale.set(w,h,depth);a.rotation.z=angle;return a
  }
  const pair=f=>{f(-1);f(1)};
  function stamp(x,y,w,h,m,a=0,k=0){
   const z=Math.sqrt(Math.max(.04,1-x*x-y*y));
   const obj=part(m,x*HX,y*HY,z*HZ,w,h,.036,a,k);
   obj.quaternion.premultiply(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),new T.Vector3(x/HX,y/HY,z/HZ).normalize()))
  }
  const diamond=(x,y,m,k=1)=>{stamp(x,y,.065*k,.122*k,m);stamp(x,y,.099*k,.043*k,m)};
  const spray=(m,fan=1)=>pair(s=>stamp(s*.204,.39,.053,.087,m,s*fan));
  const dots=(m,h=.42)=>{stamp(0,h+.105,.073,.074,m);pair(s=>stamp(.172*s,h,.041,.047,m))};
  const lock=(m,size=1)=>{part(m,-.038,.91*HY,.264,.137*size,.243*size,.099,-.66,2);
    part(m,.126,.88*HY,.318,.098*size,.17*size,.084,-.92,2)};
  function blossom(x,y,r,m){
   for(let j=0;j<5;j++){
    const a=j*PI*.4;stamp(x+.096*r*sin(a),y+.096*r*cos(a),.071*r,.103*r,m,-a,1)
   }
   stamp(x,y,.081*r,.079*r,butter)
  }
  const marks={
   none(){},brow(){pair(s=>stamp(.395*s,.31,.113,.044,sky,.19*s))},
   dew(){dots(sky)}, scale(){dots(ink,.5);spray(sky,.62)},
   honey(){spray(sky,1.31);lock(fur,.85)},
   tabby(){for(const i of [-1,0,1])stamp(i*.22,.59+abs(i)*.08,.064,i?.157:.235,ink,-.21*i,2)},
   curl(){lock(fur,1.38);spray(sky,1.1)},
   dash(){spray(sky,1.33)},flame(){stamp(0,.54,.105,.238,sky,.07,2);spray(ink,.66)},
   pools(){pair(s=>{stamp(.6*s,.38,.094,.066,ink,-s*.5);stamp(.74*s,.24,.041,.035,ink)})},
   lock(){lock(ink)},speck(){dots(ink)},leaf(){spray(sky,.78)},
   frost(){diamond(0,.36,sky,.94)},sugar(){dots(sky,.35)},
   bud(){spray(ink,.59);stamp(0,.47,.064,.1,sky,0,1)},
   sprig(){blossom(-.57,.51,.79,ink)},bamboo(){pair(s=>stamp(.62+s*.052,.46+.07*s,.061,.16,ink,.24-s*.69,2))},
   petal(){blossom(.57,.5,.8,sky)},jewel(){diamond(0,.49,ink,1.25);spray(sky,.63)},
   comet(){diamond(-.32,.44,ink);diamond(-.136,.568,sky,.64)},
   crest(){stamp(0,.41,.098,.103,ink);spray(sky,1.22)}
  };
  if(!hat&&!glasses&&(!low||['flame','tabby','jewel','lock','bud','comet','frost'].includes(d.mark)))marks[d.mark]();
  pair(s=>{
   const y=d.height*HY;
   function side(m,x,dy,w,l,turn,kind=2,z=.275,thick=.124){
    const a=part(m,s*x*HX,y+dy,z,w,l,thick,-s*turn,kind);
    if(s<0&&kind)a.rotateY(PI);
    return a
   }
   const fan=(m,n,width,len,angle,spread,style=2)=>{
    for(let j=0;j<n;j++){
     const a=angle+(j-(n-1)*.5)*spread;
     side(m,.885+.073*sin(a),.18*cos(a),width*1.08,len*.94*(1-.115*j),a,style,.235+j*.019)
    }
   };
   const fleck=(x,h,m,r=.049)=>!low&&stamp(s*x,h,r,r*.96,m);
   const petalFan=(m,c)=>{fan(m,2,.11,.282,1.89,.65);side(c,1.016,.038,.047,.137,1.54,1,.36,.05)};
   const accents={
    berry(){fleck(.802,.146,ink,.079);fleck(.69,.318,ink,.047);fleck(.86,.32,ink,.036)},
    down(){side(sky,.88,.014,.173,.224,2.21,1,.29);side(sky,.94,-.051,.144,.184,2.08,1,.28)},
    bolt(){side(ink,.946,.035,.074,.186,1.12,2);side(ink,1.034,.184,.085,.137,2,2)},
    pearl(){side(sky,.941,.042,.118,.132,1.02,0,.344);side(ink,.98,-.081,.085,.089,0,0,.321)},
    ears(){side(ink,.912,.085,.119,.157,2.3,1,.21);fleck(.79,.14,sky,.058)},
    crest(){fan(ink,2,.083,.21,1.74,.66,1)},
    tuft(){fan(sky,3,.114,.319,1.85,.61)},
    mane(){fan(ink,3,.149,.366,1.98,.67,1)},
    puff(){fan(sky,2,.14,.246,1.96,.81,1)},
    wool(){side(sky,1,.065,.15,.183,1.77,0);side(sky,.93,-.097,.142,.162,2.1,0)},
    fringe(){fan(fur,2,.107,.279,1.83,.74);side(ink,.961,.036,.043,.165,1.44,2,.421,.049)},
    fin(){side(ink,1,.045,.174,.326,1.17);side(sky,1.042,.054,.08,.186,1.14,1,.36,.045)},
    wing(){fan(sky,3,.095,.261,1.62,.53,1)},
    plume(){fan(ink,3,.094,.36,1.4,.51);side(sky,1,.032,.056,.212,1.21,1,.351,.042)},
    points(){fan(ink,2,.112,.301,1.5,.66)},
    plates(){fan(ink,2,.131,.231,1.38,.84,1);fleck(.821,.062,sky,.068)},
    lobe(){side(sky,.95,.01,.143,.172,1.6,1);fleck(.79,.1,ink,.065)},
    calf(){side(sky,.94,0,.116,.19,2,1);fleck(.815,.125,ink);fleck(.887,.012,ink,.033)},
    teddy(){fleck(.826,.065,sky,.074);fleck(.9,.182,sky,.041)},
    dew(){side(sky,.975,-.018,.097,.134,2.12,1);fleck(.828,.12,sky,.068)},
    gills(){if(low)return;for(let j=0;j<3;j++)side(ink,.925,.047-j*.1,.026,.12-j*.021,1.64,1,.404,.038)},
    frog(){fleck(.724,.107,ink,.085);fleck(.866,.014,ink,.053)},
    piglet(){side(sky,.956,.032,.11,.18,2.2,1);fleck(.8,.095,ink)},
    floppy(){fleck(.799,.118,sky,.061)},
    frost(){petalFan(sky,ink)},bloom(){petalFan(ink,sky)},
    leaf(){petalFan(ink,butter)},bamboo(){fan(ink,2,.095,.269,1.77,.86)},
    tulip(){fan(ink,3,.084,.219,1.8,.47,1)},seed(){fan(ink,2,.092,.225,1.94,.63);fleck(.825,.12,sky)},
    piped(){fan(sky,3,.065,.186,1.66,.52,1)},
    lady(){side(ink,.978,.036,.139,.212,1.67,0);side(X.dark,1.057,.024,.041,.047,0,0,.392,.029)},
    clover(){for(const a of [-1,0,1])side(ink,1+.065*cos(a*2),.079*sin(a*2),.087,.091,0,0)},
    ribbon(){fan(ink,2,.14,.354,1.45,.94,1);side(sky,1.08,.1,.066,.123,1.04,1,.355,.056)},
    frill(){if(X.P!=='axo')petalFan(ink,sky)}
   };
   if(!phones)accents[d.sides]();
  })
 }
 function gill(X,g,i){
  const coral=X.mat('#eb517c'),rose=X.mat('#ff83a0');
  const l=.37-.024*i;
  X.add(petal(X,true),coral,0,l,0,g).scale.set(.104,l+.098,.103);
  for(const s of [-1,1])for(let j=0;j<3;j++){
   const a=X.add(petal(X,true),j===2?X.pale:rose,s*.089,.277+j*.134,.016,g);
   a.scale.set(.069,.18-j*.021,.065);a.rotation.z=-s*(.85-.095*j)
  }
 }
 function flop(X,g,s,brown){
  const outer=X.add(petal(X,false),brown,s*.196,-.39,.057,g);
  outer.scale.set(.336,.797,.315);outer.rotation.z=s*.292;
  const inside=X.add(petal(X,false),X.pink,s*.261,-.588,.258,g);
  inside.scale.set(.171,.373,.113);inside.rotation.z=s*.29;
 }
 // Forepaws end in soft mitts, with the colour break built into a ring.
 // Each leg remains on its own rig bone. Suits and held items retain their fits.
 function limbs(X,d,Z,shoes,held){
  const {o,shared,low,pale}=X;
  const animal=o.rig.animal;
  const paws=!Z?.arm||Z.arm==='paw';
  if(X.noSuit&&paws&&!held&&X.P!=='chick'&&!Z?.bare){
   const mitten=shared('mitt'+low,()=>{
    const cols=low?8:16,rows=low?6:12;
    const g=new T.SphereGeometry(1,cols,rows),p=g.attributes.position;
    for(let i=0;i<p.count;i++){
     const y=p.getY(i),w=1-.21*y+.11*bell(y+.48,.36);
     p.setXYZ(i,p.getX(i)*w,y,p.getZ(i)*w)
    }
    g.computeVertexNormals();return g
   });
   const sock=['Rabbit','bunny','Cat','Puppy','Fox','Wolf','Red panda','Raccoon','Panda','Corgi','Otter','Tiger','Bear','Squirrel','Mouse'].includes(animal);
   for(const arm of o.arms){
    const a=arm.children[0];if(!a?.isMesh)continue;
    a.geometry=mitten;
    if(sock&&!low){
     const pad=X.add(shared('mittenEnd'+low,()=>new T.SphereGeometry(1,low?8:12,low?5:8)),pale,arm.s*.157,-.335,.05,arm);
     pad.scale.set(.173,.142,.181).multiplyScalar(X.armK||1);
     pad.rotation.z=arm.s*.3
    }
   }
  }
  if(!shoes&&!Z?.paw&&X.P!=='chick'&&X.P!=='frog'){
   const puff=d.outline==='cub'?1.105:1.055;
   for(const leg of o.legs)if(leg.children[0]?.isMesh)leg.children[0].scale.x*=puff
  }
 }
 function tails(X,d){
  const {tail}=X.o;
  if(!tail.visible||X.low)return;
  const ivory=X.mat(d.bib);
  if(X.P==='bunny'){
   const t=tail.children[0];t.scale.multiplyScalar(1.15);
   for(const a of [0,2.094,4.189])X.bit(.123,ivory,.141*sin(a),.141*cos(a),-.169,tail)
  }
  if(X.P==='kitty'){
   const tips=[[.423,.08,-.28],[.527,.32,-.246],[.46,.597,-.208]];
   for(const [i,p] of tips.entries())X.bit(.104,i===2?ivory:X.mat(d.accent),...p,tail)
  }
  if(X.P==='puppy'||X.P==='lion'){
   const small=X.P==='puppy';
   const tip=X.add(petal(X,true),ivory,small?.076:.547,small?.318:.58,small?-.194:-.225,tail);
   tip.scale.set(.104,small?.19:.223,.111);tip.rotation.z=-.35
  }
  if(X.P==='axo'){
   const fin=X.add(petal(X,false),X.pink,0,.121,-.345,tail);
   fin.scale.set(.05,.327,.16);fin.rotation.x=-1.28
  }
 }
 function eye(X,to){
  const geo=X.shared('irisOmbre'+X.low,()=>{
   const g=new T.SphereGeometry(1,X.low?10:20,X.low?7:13),p=g.attributes.position;
   const cocoa=X.col('#351d1c'),warm=X.col('#a75a37'),c=new T.Color(),rgb=[];
   for(let i=0;i<p.count;i++){
    const y=p.getY(i),light=bell(y+.68,.294)*Math.max(0,p.getZ(i));
    c.copy(cocoa).lerp(warm,light);rgb.push(c.r,c.g,c.b)
   }
   g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));return g
  });
  X.add(geo,X.mat('#ffffff',{vertexColors:true,roughness:.16}),0,0,0,to).scale.set(.192,.249,.087)
 }
 return {face,sculpt,gill,flop,limbs,tails,eye};})();
