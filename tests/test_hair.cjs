// Run with node tests/test_hair.cjs. Exercise only hair and the equipment
// joints it uses, with the same Three.js build as the game. No browser needed.
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { runInNewContext } = require('node:vm');
const T = require('../three.js');
const source = file => readFileSync(__dirname + '/../' + file, 'utf8');
function section(text, from, to) {
  const i = text.indexOf(from), j = text.indexOf(to, i + from.length);
  assert(i >= 0 && j > i, from);
  return text.slice(i, j);
}
const rigs = source('pals.js');
const Gear = {hat: {}, tiny: []};
const mat = (color, opts) => new T.MeshStandardMaterial({
  color: new T.Color(color).convertSRGBToLinear(), ...opts
});
const {Hair, socket, equip, gearPose, joined, detachGear} = runInNewContext([
  section(source('season.js'), 'const Boutique=(()=>', '// Eight-bar themes').replace('CurrencyShop.packs','[]'),
  section(source('menus.js'), 'const Hair=(()=>', '// the row of colors'),
  'return {items,COL,reg}})();',
  section(rigs, 'function socket(o,node', 'function cloth('),
  section(rigs, 'function gearPose(', 'function sway(o,t,sp'),
  section(rigs, 'function joined(', 'function bakeJoint('),
  section(rigs, 'function detachGear(', 'function racer('),
  '({Hair,socket,equip,gearPose,joined,detachGear})'
].join('\n'), {T, Gear, Pals: {mat}, Extra: {MOVE: {}}});

function put(obj, x, y, z, parent) {
  obj.position.set(x,y,z);
  parent.add(obj);
  return obj;
}
const group = (...args) => put(new T.Group(), ...args);
function make(item, low, P = 'bunny') {
  const root = new T.Group(), pivot = group(0,0,0,root), head = group(0,0,0,pivot);
  const hat = group(0,.7,0,head);
  const ears = [-1,1].map(s=>Object.assign(group(.62*s,.52,0,head),{s}));
  const o = {root,pivot,head,hat,hatG:hat,hatV:item.v,ears,arms:[new T.Group(),new T.Group()]};
  const [HX,HY,HZ] = P==='frog'?[1.2,.8,.92]:P==='kitty'?[1.07,.84,.92]:[.98,.92,.92];
  Gear.hat[item.v]({
    o,hat,head,HX,HY,HZ,P,low,group,m:mat(item.w),
    add:(g,m,...args)=>put(new T.Mesh(g,m),...args),
    socket:(...args)=>socket(o,...args)
  });
  equip(o,hat,item.v,'none');
  return o;
}

const entries = new Map();
Hair.reg(entries);
assert.equal(entries.size,Hair.items.length*14);
const costs = [0,0];
for (const [index,style] of Hair.items.entries()) {
  for (const low of [false,true]) {
    const first = make(style,low);
    first.hat.traverse(m=>{
      if (!m.isMesh) return;
      const g=m.geometry, a=g.attributes;
      assert(g.keep && g.index && g.hairTint && m.material.vertexColors);
      for (const key of ['position','color','normal']) assert(a[key].array.every(Number.isFinite));
      assert(g.index.array.every(i=>i<a.position.count));
      costs[+low]+=g.index.count/3;
    });
    const g=first.hat.children[0].geometry;
    for (const [i,[color]] of Hair.COL.entries()) {
      const item=entries.get('hr'+(index+1)+'_'+i);
      assert.equal(item.w,color);
      const o=make(item,low,i%2?'frog':'kitty');
      assert.equal(o.hat.children[0].geometry,g);
      const rest=o.hat.children[0].material.color;
      assert(rest.equals(new T.Color(color).convertSRGBToLinear()));
      gearPose(o,0,0,0,true);
      for(let j=1;j<12;j++){
        o.head.rotation.z=.18*Math.sin(j);
        gearPose(o,j/60,.8,3,false);
      }
      o.root.updateMatrixWorld(true);
      o.hat.traverse(m=>assert(m.matrixWorld.elements.every(Number.isFinite)));
      gearPose(o,2,1,6,true);
      assert.equal(Math.abs(o.hat.rotation.z),0);
      if (item.v==='braids'||item.v==='hrtails') assert.equal(o.sockets.length,2);
      for (const {node} of o.sockets||[]) {
        assert.equal(node.parent,o.hat);
        assert.equal(Math.abs(node.rotation.x)+Math.abs(node.rotation.z),0);
      }
      if(!low)continue;
      const parts=detachGear(o,o.hat,i%3!==0);
      o.root.updateMatrixWorld(true);
      const meshes=[];
      o.hat.traverse(m=>{if(m.isMesh)meshes.push(m)});
      const paint=joined(o.hat,meshes).attributes.color;
      const shade=g.attributes.color.getX(0);
      for(const [axis,tint] of rest.toArray().entries()){
        assert(Math.abs(paint.array[axis]-shade*tint)<1e-5,'race dye '+item.id);
      }
      for(const [node,parent] of parts)assert.equal(parent,o.hat);
    }
  }
}
// Reproduce a turn, a jump and a stop at three frame rates. The two
// joints on the plaits should settle together with their attached ties.
function sampleMotion(hz) {
  const o=make(Hair.items.find(item=>item.v==='braids'),false);
  const samples=[];
  for(let frame=0;frame<=hz*3;frame++){
    const t=frame/hz;
    const running=t<2;
    o.head.rotation.z=running?.27*Math.sin(2*Math.PI*t):0;
    o.root.rotation.y=running?Math.PI*t:2*Math.PI;
    const velocity=t>.5 && t<1.5 ? 6*Math.sin(2*Math.PI*(t-.5)) : 0;
    gearPose(o,t,running?.75:0,velocity,false);
    if(frame%(hz/5)===0){
      const angles=o.sockets.flatMap(({node})=>[node.rotation.x,node.rotation.z]);
      samples.push(angles);
    }
  }
  assert(samples.some(row=>row.some(x=>Math.abs(x)>.1)),'motion response');
  assert(samples.at(-1).every(x=>Math.abs(x)<.035),'settle');
  return samples;
}
const reference=sampleMotion(120);
for(const hz of [30,60]){
  const other=sampleMotion(hz);
  for(let i=0;i<reference.length;i++){
    for(let j=0;j<reference[i].length;j++){
      assert(Math.abs(other[i][j]-reference[i][j])<.035,'motion drift at '+hz+' Hz');
    }
  }
}
assert(costs[0] < 110000 && costs[1] < 36000);
console.log(Hair.items.length,'cuts,',entries.size,'color variants, triangles by detail level',costs);
