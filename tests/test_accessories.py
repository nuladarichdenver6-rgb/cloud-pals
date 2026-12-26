"""Offline checks for wearable transforms, motion, and rendering budgets."""
from shutil import which

from playwright.sync_api import sync_playwright

from test_cloud_pals import local_only


def test_accessories():
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=which('chromium'),
                                     args=['--enable-unsafe-swiftshader'])
        page = browser.new_page(viewport={'width': 844, 'height': 390},
                                has_touch=True, is_mobile=True)
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.route('**/*', local_only)
        page.add_init_script('window.requestAnimationFrame=()=>1')
        page.goto('http://localhost/')
        result = page.evaluate("""() => {
          const {Pals:X,S,look,ALL} = gameCheck;
          const check=(ok,msg)=>{if (!ok) throw Error(msg)};
          const kinds=['hat','back','suit','specs','shoes','held'];
          const items=ALL.filter(x=>kinds.includes(x.kind)&&x.v!=='none');
          const types=new Map(items.map(x=>[x.kind+'/'+x.v,x]));
          S.calm=false;
          const stats = o => {
            let triangles=0, meshes=0;
            o.root.traverseVisible(m=>{
              if(!m.isMesh)return;
              meshes++;
              const g=m.geometry;
              triangles+=(g.index||g.attributes.position).count/3;
            });
            return {triangles,meshes};
          };
          const totals={};
          const builders=[l=>X.make(l),l=>X.racer(l),l=>X.racer(l,X.quick,false)];
          for(const [i,build] of builders.entries()){
            const plain=build(look()),base=stats(plain);
            X.free(plain.root);
            let triangles=0, meshes=0;
            for(const [id,item] of types){
              const o=build({...look(),[item.kind]:item.id});
              const cost=stats(o);
              triangles+=cost.triangles-base.triangles;
              meshes+=cost.meshes-base.meshes;
              const arms=o.arms;
              for(const [t,speed,vy] of [[0,0,0],[.05,1,5],[.1,.7,-4],[.15,0,0]]){
                for(let j=0;j<2;j++){
                  arms[j].rotation.set(.33,.17,j?2.21:-2.21);
                  arms[j].scale.y=1.16;
                }
                o.head.rotation.z=.13*Math.cos(t*20);
                X.sway(o,t,speed,vy);
                check(arms[1].rotation.z===2.21,id+' changed arm pose');
                for(const [node,j,x,z] of [[o.hold,1,.17,.1],[o.kite,0,-.17,.09]]){
                  if(!node)continue;
                  const grip=new THREE.Vector3(x,-.42,z).multiply(arms[j].scale)
                    .applyEuler(arms[j].rotation).add(arms[j].position);
                  check(grip.distanceTo(node.position)<1e-6,id+' detached grip');
                }
                o.root.updateMatrixWorld(true);
                o.root.traverseVisible(m=>check(m.matrixWorld.elements.every(Number.isFinite),id));
                for(const l of o.sockets||[]){
                  let g=l.node;
                  while(g&&g!==o.root)g=g.parent;
                  check(g===o.root,id+' missing moving part');
                }
              }
              if(i===1 && item.v==='prop')check(o.prop.parent===o.hat,'race propeller');
              if(i===1 && item.v==='hrtails')check(o.sockets.length===2,'race pigtails');
              if(o.cape){
                const p=o.cape.m.geometry.attributes.position;
                const top=p.getZ(0),bottom=p.getZ(p.count-1);
                X.sway(o,.2,1,-5);
                check(top===p.getZ(0)&&bottom!==p.getZ(p.count-1),'cape seam');
              }
              S.calm=true;
              const freeze=t=>{
                X.sway(o,t,1,4);
                const poses=[];
                o.root.updateMatrixWorld(true);
                for(const g of [o.kite,o.hold,o.fan,...o.flap||[],...(o.sockets||[]).map(l=>l.node)])
                  if(g)poses.push(...g.matrixWorld.elements);
                for(const b of [o.cape?.m.geometry,o.banner?.geometry])
                  if(b)poses.push(...b.attributes.position.array);
                return poses;
              };
              const a=freeze(2),b=freeze(3);
              check(a.every((x,i)=>Math.abs(x-b[i])<1e-6),id+' reduced motion');
              S.calm=false;
              X.free(o.root);
            }
            totals[['close','race','crowd'][i]]={triangles,meshes};
          }
          check(totals.close.meshes/types.size<7,'close-up mesh budget');
          check(totals.close.triangles/types.size<11000,'close-up geometry budget');
          check(totals.race.triangles/types.size<3000,'race geometry budget');
          check(totals.crowd.meshes<=totals.race.meshes,'crowd mesh budget');
          // Verify that motion responds to the player's pose, even in an
          // emote where the physics character has no horizontal velocity.
          const costume={...look(),pal:'s1',hat:'h4',back:'b67',held:'k61'};
          const still=X.racer(costume), moving=X.racer(costume);
          for(let i=0;i<=30;i++){
            moving.root.position.y=i/20;
            moving.root.rotation.y=i/10;
            for(const o of [still,moving])X.sway(o,i/60,0,0);
          }
          check(Math.abs(still.prop.rotation.y-moving.prop.rotation.y)>.25,'propeller response');
          check(Math.abs(still.flap[0].rotation.z-moving.flap[0].rotation.z)>.01,'wing response');
          const stage=new THREE.Group();
          stage.add(moving.hat);
          moving.hat.rotation.z=.81;
          X.sway(moving,.51,1,4);
          check(moving.hat.rotation.z===.81 && moving.prop.parent===moving.hat,'loose hat');
          moving.head.add(moving.hat);
          X.free(still.root);
          X.free(moving.root);
          const phases=[];
          for(const hz of [30,60,120]){
            const o=X.racer({...look(),pal:'s3',back:'b67',held:'k61',hat:'h4'});
            for(let i=0;i<=hz*2;i++){
              const t=i/hz;
              o.arms[1].rotation.x=.3*Math.sin(t*3);
              X.sway(o,t,.5+.4*Math.sin(t*4),0);
            }
            phases.push(o.prop.rotation.y);
            X.free(o.root);
          }
          check(Math.max(...phases)-Math.min(...phases)<.2,'propeller timing');
          return {items:items.length,designs:types.size,totals};
        }""")
        browser.close()
        assert not errors, errors
        print(result)


if __name__ == '__main__':
    test_accessories()
