"""Client contract with fictional members only, no requests to a game service."""
from test_cloud_pals import local_only, which, sync_playwright
import sys

def run(web):
    with sync_playwright() as pw:
        browser=pw.webkit.launch() if web else pw.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader'])
        page=browser.new_page(viewport={'width':667,'height':375} if web else {'width':1280,'height':720},is_mobile=web,has_touch=web)
        page.route('**/*',local_only)
        errors=[]
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.add_init_script("""const raf=requestAnimationFrame.bind(window);
          window.requestAnimationFrame=f=>['loop','draw'].includes(f.name)?0:raf(f)""")
        page.goto('http://localhost/')
        page.evaluate("""async()=>{
          const check=(cond,why)=>{if(!cond)throw Error(why)};
          const {go,S,Tutor,show,Account,News,Panels,Marks,Net,Talk,Market,Modes,Parent}=gameCheck;
          S.tut=Tutor.DONE;document.querySelector('#gate').hidden=true;go('home');
          const fake={id:'sky',name:'skypal',s:'mock'};
          Object.defineProperties(Account,{session:{get:()=>fake.s},online:{get:()=>true},me:{get:()=>fake}});
          let v=true,blocked=false,grant=false,calls=0;
          Account.rpc=async(f,{act,x})=>{
            if(f==='mine')return {mk2:{v},panels:[]};
            if(f==='shop'){calls++;return grant?{have:{'item:dv1':28}}:{e:'price'}}
            if(act==='profile_public')return {v:1,medals:['Sky medal'],clubs:['Moon Club']};
            if(act==='text_send'){
              check(x.key.length===32,'retry key');
              if(blocked)return {e:'suspended',remaining:600};
              return {v:1,remaining:0,lines:[{id:'1',player:'sky',n:'Sky',text:'####',mine:true}],warning:1,sent:true}
            }
            if(act==='text_read')return {v:1,remaining:blocked?600:0,lines:[{id:'1',player:'blue',n:'Blue',text:'<img src=x onerror=alert(1)>'}]};
            return {e:'no'}
          };
          await News.mine();
          check(Panels.has('creator')&&!Panels.has('admin')&&!Panels.has('mod'),'verified creator');
          show('panels');check(document.querySelector('#body').textContent.includes('Creator'),'panel');
          v=false;await News.mine();check(!Panels.has('creator'),'revoke');
          show('who');check(document.querySelector('#body').textContent.includes('Profile sharing'),'privacy');
          check(!PalSocial.directory({n:'Cloud HQ'},' ')&&PalSocial.directory({n:'Cloud HQ'},'Cloud'),'directory');
          const pal={id:'blue',n:'Bluepal',pn:[],w:110,lv:25,ms2:{}};
          Net.D.friends.push(pal);await PalSocial.profile(pal);
          const {q}=PalSheet;
          check(q('.skyProfile').textContent.includes('Sky medal')&&q('.skyAwards').textContent.includes('Champion'),'medal');
          await PalSocial.profile(pal,'clubs');check(q('.skyProfile').textContent.includes('Moon Club'),'clubs');
          Net.D.party={id:'cloud1',who:[]};
          check(S.typedChat===false&&!PalSocial.enabled(),'typed chat starts private');
          S.typedChat=true;S.par={h:'test'};
          check(!PalSocial.enabled(),'PIN requires opt-in');
          S.par.typed=true;check(PalSocial.enabled(),'parent allows');
          S.par=null;
          for(const k of ['party','club','house','group']){
            await PalSocial.chat(k,'cloud1','Sky chat');
            check(q('.skyLog')&&!q('.skyLog img')&&q('.skyLog').textContent.includes('<img'),'escaped');
            check(q('.skySend').scrollWidth<=q('.skySend').clientWidth,'form fits');
          }
          const input=q('[name=words]'),send=async()=>{input.value='test';await q('form').onsubmit({preventDefault(){}})};
          await send();check(q('[role=status]').textContent.includes('1 of 3')&&q('.skyLog').textContent.includes('####'),'warning');
          blocked=true;await send();check(input.disabled&&PalSocial.suspended().includes('10 min'),'suspension');
          check(!await Talk.say('party',0),'quick lock');
          PalSheet.close();fake.s='second';check(!PalSocial.suspended(),'session scope');
          S.nochat=true;await PalSocial.chat('party','cloud1','Restricted');check(!q('.skyLog'),'controls');
          S.nochat=false;
          S.dia=90;const balance=S.coins;Account.push=async()=>({ok:true});Parent.allow=async()=>true;
          const x=gameCheck.byId('dv1'),b=document.createElement('button');
          Modes.diaBtn(b,x,()=>{});
          await b.onclick();await b.onclick();
          check(!S.own.includes('dv1')&&S.dia===90,'no debit on rejection');
          grant=true;await b.onclick();await b.onclick();await b.onclick();
          check(S.own.includes('dv1')&&S.dia===62&&balance===S.coins&&calls===2,'diamond confirmation');
        }""")
        assert not errors,errors[:3]
        browser.close()
        print('Profile, Creator, chat safeguards and simulated Diamond purchases passed.')
if __name__=='__main__':run('--webkit' in sys.argv)
