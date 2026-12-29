// Dot's shell and feelers use the same shapes and colours as the guide's snail.
const DotModel=(()=>{
 const pi=Math.PI,sin=Math.sin,clamp=n=>Math.max(0,Math.min(1,n));
 function build(o,base,material){
  const {group:G,mat:M,ball:B,tube,add}=Pals;
  const gold=M('#ffbe39'),sky=M('#55cce0'),mint=M('#329e87'),leather=M('#ad5937'),cream=M('#fff1c0'),pink=M('#ff6395');
  const joints=[];
  function solid(g){joints.push(Pals.bakeIndexed(g,material||Pals.paint))}
  const body=G(0,0,0,base),shell=G(-.08,.3,0,base),feelers=[];
  const flesh=M('#ffd9a8'),dark=M('#33241c');
  B(.2,flesh,.02,.02,0,body,1.9,.6,.85);
  B(.17,flesh,.36,.16,0,body,.9,1.15,.9);
  for(const sign of [-1,1]){
   const stalk=G(.4,.28,sign*.08,base);
   tube([[0,0,0],[.06,.18,sign*.024]],.026,flesh,stalk);
   B(.055,dark,.065,.21,sign*.024,stalk);
   B(.014,cream,.098,.23,sign*.057,stalk);
   B(.035,M('#ff9fa0'),.48,.13,sign*.136,body);
   solid(stalk);feelers.push(stalk);
   const spiral=[];
   for(let i=0;i<16;i++){
    const a=i*.55,r=.03+i*.0135;
    spiral.push([Math.cos(a)*r,Math.sin(a)*r,sign*(.215-i*.004)])
   }
   tube(spiral,.028,M('#fff6e0'),shell);
  }
  B(.3,M('#ff9fb4'),0,0,0,shell,1,1,.7);
  solid(shell);
  // Trail hat with a gold pin, bedroll and two buckled pockets.
  const gear=G(0,0,0,base),hat=G(.284,.318,0,gear);
  hat.rotation.z=.19;
  B(.125,leather,0,-.007,0,hat,1,.14,1.25);
  B(.122,gold,0,0,0,hat,1,.13,1.25);
  B(.098,M('#fed383'),0,.031,0,hat,.88,.85,1.06);
  B(.102,mint,0,.029,0,hat,.92,.24,1.08);
  B(.022,gold,0,.031,.108,hat);
  const bag=G(-.365,.257,0,gear);
  bag.rotation.z=.26;
  B(.10,mint,0,0,0,bag,.89,1.35,1.38);
  B(.074,leather,.012,-.035,.098,bag,.92,.86,.51);
  B(.052,gold,.012,-.023,.137,bag,.56,.56,.17);
  B(.06,cream,0,.118,0,bag,1.08,1,2.6);
  for(const z of [-.08,.08])B(.068,leather,0,.118,z,bag,1,1,.3);
  solid(gear);solid(body);
  o.dot={base,body,shell,feelers,gear,joints};
  o.repaint=m=>{for(const joint of joints)joint.material=m};
 }
 function prop(o,name){
  const {group:G,mat:M,bit:B,add}=Pals,g=G(0,0,0,o.dot.base);
  const cream=M('#fff5d4'),gold=M('#ffbe39'),pink=M('#ff5c92'),blue=M('#98def7');
  if(name==='light'){
   const glow=new T.MeshBasicMaterial({color:0xffea78});
   for(const z of [-.104,.104])B(.068,glow,0,0,z,g);
  }else if(name==='cloud'){
   B(.33,blue,0,-.05,0,g,1.6,.36,.92);
   for(let i=0;i<7;i++)B(.15,cream,Math.cos(i*.898)*.39,0,Math.sin(i*.898)*.2,g,1,.69,1);
  }else if(name==='lens'){
   add(new T.TorusGeometry(.12,.018,7,22),gold,0,0,0,g);
   B(.111,blue,0,0,0,g,1,1,.12);B(.04,cream,-.04,.04,.02,g,1,.48,.3);
   B(.03,M('#965132'),0,-.2,0,g,1,3.6,1);
  }else if(name==='heart'){
   for(const s of [-1,1])B(.06,pink,s*.035,0,0,g,1,1.5,.7).rotation.z=-s*.69;
  }else if(name==='bug'){
   B(.02,M('#754328'),0,0,0,g,1,2.2,1);
   for(const s of [-1,1]){
    const wing=G(0,0,0,g);
    B(.045,blue,s*.048,.033,0,wing,1.2,1.25,.3);
    B(.032,pink,s*.04,-.026,0,wing,1.1,1,.35);
    B(.017,cream,s*.062,.045,.012,wing);Pals.pack(wing)
   }
  }else if(name==='sleep'){
   for(let i=0;i<3;i++){
    const z=G(i*.048,i*.105,0,g);z.scale.setScalar(.8+i*.25);
    Pals.tube([[-.028,.03,0],[.028,.03,0],[-.028,-.03,0],[.028,-.03,0]],.011,M('#5597d9'),z)
   }
  }else if(name==='parcel'){
   for(const [x,y,z,m] of [[.25,.202,.205,pink],[.265,.052,.22,gold],[.054,.215,.221,gold]])
    add(new T.BoxGeometry(x,y,z),m,0,0,0,g);
   for(const s of [-1,1])B(.045,gold,s*.04,.13,0,g,1.2,.7,.8);
  }else if(name==='burst'){
   for(let i=0;i<12;i++)B(.022,[gold,blue,pink,cream][i%4],0,0,0,g,.7,1.65,.7);
  }
  if(!['bug','burst'].includes(name))Pals.pack(g);
  return g
 }
 function effect(o,key,visible,x,y,z){
  const d=o.dot;
  if(!visible){if(d[key]){d[key].visible=false;d[key].position.set(0,0,0);d[key].scale.setScalar(.001)}return}
  const g=d[key]||(d[key]=prop(o,key));g.visible=true;g.scale.setScalar(1);g.position.set(x,y,z);return g
 }
 function pose(o,t,v,still){
  const d=o.dot,{base,body,shell,feelers,gear}=d;
  let action=d.action||'',u=d.u||0;
  if(!action&&d.home&&v<.25){
   const slot=Math.floor(t/6)%6;
   action=['','bug','think','','sleep','happy'][slot];u=t%6/6
  }
  if(still){t=0;u=.5;if(!d.action)action=''}
  const beat=sin(pi*u),roll=(action==='roll'||!action&&v>.74)&&!d.ride;
  const hide=roll?1:action==='sleep'||action==='shield'?clamp(beat*2.8):
    action==='scared'?clamp(Math.min(u*10,(1-u)*1.9)):action==='wow'?clamp((u-.27)*10)*clamp((1-u)*3):0;
  const size=1-.985*hide;
  body.scale.setScalar(size);body.position.set(-.08*hide,.28*hide,0);
  gear.scale.setScalar(size);gear.position.copy(body.position);
  base.position.y=-.98-.10*hide+(d.ride?.59:0);
  if(!still&&(action==='happy'||action==='win'))base.position.y+=Math.abs(sin(u*pi*3))*beat*.62;
  if(action==='enter'&&!still)base.position.y+=Math.pow(1-u,3)*2;
  const spin=action==='win'?u*4*pi:0;
  base.rotation.y=-.46+spin;
  shell.rotation.z=roll&&!still?-t*9:action==='win'?spin:0;
  for(const [i,a] of feelers.entries()){
   a.position.set(.4-.48*hide,.28,(i?1:-1)*.08*size);
   const stretch=action==='wow'&&u<.3?1+sin(u/.3*pi)*.8:1;
   a.scale.set(size,size*stretch,size);
   a.rotation.z=still||action==='sniff'?0:sin(t*4+i)*.075+(action==='hello'||action==='happy'?sin(u*25+i)*.53*beat:0);
  }
  effect(o,'light',action==='sniff',.47,.49,.002);
  effect(o,'cloud',d.ride,0,-.165+sin(t*3)*.012,0);
  const lens=effect(o,'lens',action==='think'||action==='sniff',.62,.33+sin(t*3)*.035,.16);if(lens)lens.rotation.z=.42;
  effect(o,'heart',action==='hello',.39,.63+u*.15,.07);
  effect(o,'sleep',action==='sleep',.18,.39+u*.11,.06);
  effect(o,'parcel',action==='deliver',.59,.14+sin(t*5)*.033,.05);
  const bug=effect(o,'bug',action==='bug',-.08+Math.pow(1-beat,2)*.4,.63+(1-beat)*.18,.02);
  if(bug){bug.children[1].rotation.y=sin(t*16)*.95;bug.children[2].rotation.y=-sin(t*16)*.95}
  const bits=effect(o,'burst',!still&&['enter','win'].includes(action),0,0,0);
  if(bits)bits.children.forEach((b,i)=>{
   b.position.set(sin(i*2.4)*u*.8,.18+u*(2.3+i%4*.22)-u*u*2.7,Math.cos(i*2.4)*u*.56);
   b.rotation.z=i+t*6;b.visible=u<.94
  });
 }
 // A fixed pool of footprints. World positions keep each print still as Dot turns.
 function prints(o,t,on,rainbow,bloom){
  const d=o.dot;if(!d.track&&!on)return;
  if(!d.track)d.track=[];
  if(!on||S.less||S.calm||!rainbow&&!bloom){for(const f of d.track)f.visible=false;d.last=null;return}
  o.root.updateWorldMatrix(true,false);
  const p=d.point||(d.point=new T.Vector3()),inv=d.inv||(d.inv=new T.Matrix4());
  p.setFromMatrixPosition(o.root.matrixWorld);inv.copy(o.root.matrixWorld).invert();
  if(!d.last||d.last.distanceToSquared(p)>.14){
   d.last=p.clone();d.index=((d.index??-1)+1)%8;
   let f=d.track[d.index];
   if(!f){
    f=d.track[d.index]=new T.Group();o.root.add(f);
    const m=Pals.mat(['#fa6687','#ffab46','#ffe051','#6cdf90','#44daca','#5baafa','#a384ff','#ff9fda'][d.index]);
    Pals.bit(.32,m,0,0,0,f,1,.063,1);
    const petals=new T.Group();f.add(petals);
    for(let j=0;j<5;j++)Pals.bit(.09,m,sin(j*1.257)*.12,.08,Math.cos(j*1.257)*.12,petals);
    Pals.bit(.08,Pals.mat('#fff8cd'),0,.125,0,petals);Pals.pack(petals)
   }
   f.origin=p.clone();f.born=t
  }
  for(const f of d.track){
   const age=(t-f.born)/1.18;f.visible=age>=0&&age<1&&f.origin.distanceToSquared(p)<36;
   if(!f.visible)continue;
   f.position.copy(f.origin).applyMatrix4(inv);f.position.y+=.05;
   f.scale.setScalar(1-age*age);f.children[0].visible=rainbow;f.children[1].visible=bloom;
   f.children[1].scale.setScalar(.1+clamp(age*6))
  }
 }
 return {build,pose,prints}
})();
