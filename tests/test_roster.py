"""Check the playable rigs and race geometry offline in mobile Chromium."""
from shutil import which

from playwright.sync_api import sync_playwright

from test_cloud_pals import local_only


def test_roster():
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
          const {Pals, ALL, S, look, byId, Moves, Menus, show, go} = gameCheck;
          const roster = [...ALL.filter(x=>x.kind==='pal'), byId('croaks'), byId('facet')];
          const check = (ok, message) => { if(!ok) throw Error(message) };
          const seen = new Set();
          let detailedMeshes=0, crowdMeshes=0;
          S.calm=false;
          for (const x of roster) {
            const outfit = {...look(),pal:x.id};
            const hero = Pals.make(outfit);
            const runner = Pals.racer(outfit);
            const crowd = Pals.racer(outfit,Pals.quick,false);
            const validate = o => {
              o.root.updateMatrixWorld(true);
              o.root.traverseVisible(m=>{
                check(m.matrixWorld.elements.every(Number.isFinite),x.name+' invalid joint');
              });
            };
            const count = o => {
              let meshes=0, indices=0;
              o.root.traverseVisible(m=>{
                if (!m.isMesh) return;
                const {index,attributes} = m.geometry;
                check(index && index.count%3===0,x.name+' race index');
                for(const n of index.array) check(n<attributes.position.count,x.name+' invalid vertex');
                indices+=index.count;
                meshes++;
              });
              return {meshes,indices};
            };
            const a=count(runner), b=count(crowd);
            check(b.meshes<=a.meshes && a.indices===b.indices,x.name+' crowd geometry');
            if (x.v!=='bunny' && ALL.includes(x)){
              detailedMeshes+=a.meshes;
              crowdMeshes+=b.meshes;
            }
            if (x.v==='frog'||x.v==='croaks') check(!runner.ears.length,'frog eye sockets');
            if (x.v==='puppy') check(runner.ears.length===2 && runner.tail,'puppy pivots');
            for (const o of [runner,crowd]) {
              const cycle=6.5+(o.kind.length*7+o.kind.charCodeAt(o.kind.length-1))%4;
              o.head.scale.setScalar(1.32);
              Moves.idle(o,cycle-1.15);
              Pals.sway(o,cycle-1.15,0,0);
              validate(o);
              Moves.resetIdle(o);
              check(o.head.scale.x===1.32 && o.pivot.position.y===1.15,x.name+' idle reset');
              Moves.walk(o,-.7,1,1);
              Pals.sway(o,cycle-1.1,1,4);
              validate(o);
            }
            const reset = () => {
              hero.root.position.set(0,0,0);
              hero.root.scale.setScalar(1);
              for (const g of [hero.root,hero.pivot,hero.head,...hero.arms,...hero.legs])
                g.rotation.set(0,0,0);
            };
            const play = hero.bunny ? Pals.bunnyHop : Pals.palMove;
            const type = hero.bunny?'bunny':hero.rig.type;
            const heights=[];
            for(const hz of (seen.has(type)?[30]:[30,60,120])){
              let peak=0;
              for(let f=0; f<=2.8*hz; f++){
                reset();
                const t=f/hz;
                const speed=play(hero,t,false);
                Pals.sway(hero,t,.12,speed);
                if(f%14===0) validate(hero);
                peak=Math.max(peak,hero.root.position.y);
              }
              heights.push(peak);
              check(hero.root.position.length()<.001,x.name+' failed to settle');
            }
            check(Math.max(...heights)-Math.min(...heights)<.01,x.name+' fps-dependent jump');
            seen.add(type);
            reset();
            S.calm=true;
            play(hero,1.4,true);
            Pals.sway(hero,1.4,1,5);
            check(hero.root.position.length()===0 && hero.root.rotation.y===0,x.name+' reduced motion');
            S.calm=false;
            for (const o of [hero,runner,crowd]) Pals.free(o.root);
          }
          for (const pal of ['s1','s3','s5','s7','s9']) {
            const outfit={...look(),pal,hat:'h1',suit:'ws10',specs:'g1'};
            const o=Pals.make(outfit);
            const arm=o.arms[1], z=arm.position.z, scale=arm.scale.y;
            Pals.wave(o,1,1);
            Pals.wave(o,2,0);
            check(arm.position.z===z && arm.scale.y===scale,pal+' wave rest pose');
            Pals.free(o.root);
          }
          const held=ALL.find(x=>x.kind==='held' && x.v!=='none');
          const waving=Pals.make({...look(),pal:'s3',held:held.id});
          Pals.wave(waving,1,1);
          Pals.sway(waving,1,0,0);
          const arm=waving.arms[1];
          const grip=new THREE.Vector3(.17,-.42,.1).multiply(arm.scale)
                .applyEuler(arm.rotation).add(arm.position);
          check(waving.hold.position.distanceTo(grip)<.001,'held item grip');
          Pals.free(waving.root);
          document.querySelector('#gate').hidden=true;
          S.pal='s1';
          go('home');
          Menus.styleTab='moves';
          show('style');
          const button=document.querySelector('#m-palplay');
          check(button.textContent.includes(Pals.moveName(byId(S.pal).v)),'move label');
          button.click();
          check(crowdMeshes<detailedMeshes,'crowd budget');
          return {models:roster.length, moves:Array.from(seen), detailedMeshes, crowdMeshes};
        }""")
        browser.close()
        assert not errors, errors
        print(result)


if __name__ == '__main__':
    test_roster()
