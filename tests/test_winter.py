"""Offline checks for winter update. Never call player services."""
from test_cloud_pals import local_only, which, sync_playwright

def test_winter():
 with sync_playwright() as pw:
  browser=pw.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader'])
  page=browser.new_page(viewport={'width':844,'height':390},has_touch=True,is_mobile=True)
  errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.on('console',lambda e: print(e.text[:260],flush=True) if '3D lesson' in e.text else None)
  page.route('**/*',local_only)
  page.add_init_script("""const raf=requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>{if(f.name==='loop'){if(f.length===1&&String(f).includes('renderHome'))window.homeLoop=f;return 0}return f.name==='draw'?0:raf(f)}""")
  page.goto('http://localhost/',timeout=100000)
  print(page.evaluate("""()=>{
   S.tut=Tutor.DONE;S.mute=true;S.calm=false;$('gate').hidden=true;go('home');
   const check=(v,m)=>{if(!v)throw Error(m)};
   check(!document.querySelector('#evpot'),'weekly');
   check(PlayerSearch.decorated({mk2:{v:true}})&&PlayerSearch.decorated({bd:[{}]})&&!PlayerSearch.decorated({pn:[]}), 'badges');
   check(Chat.answer('my password is EXAMPLE')[0].includes('private'),'private');
   show('gear');check(!$('hb-on')&&$('nd-open'),'settings');
   const oldRender=Gfx.gl.render,pose=CloudIdle.pose;
   const angles=new Set();let frames=0;
   Gfx.gl.render=()=>{frames++};
   CloudIdle.pose=(actor,...args)=>{pose(actor,...args);angles.add(actor.head.rotation.y)};
   const start=performance.now();
   try{
    for(let i=0;i<120;i++)homeLoop(start+i*16.667);
    check(angles.size>60&&frames>30&&frames<100,'home motion '+angles.size+' '+frames);
    check(Frog.g.visible,'frog behind menu')
   }finally{Gfx.gl.render=oldRender;CloudIdle.pose=pose}
   $('nd-open').click();check(S.clearDots,'notification preference');close(true);
   S.member=false;S.pass.k='snow';S.pass.xp=0;S.pass.m=[];S.pass.r=[];
   Pass.open();Pass.frame(.02);
   check($('pscard').querySelectorAll('.pcell').length===2,'two paths');
   check(!$('pscard').querySelector('[data-o="1"]'),'locked');
   check(Pass.MEM.every(r=>!r.d)&&Pass.MEM.length===50,'gift types');
   S.member=true;Pass.leave();Pass.open();Pass.frame(.02);
   check($('pscard').querySelector('[data-o="1"]'),'legacy member');
   Pass.leave();
   go('modes');$('lessonShelf').click();
   return [$('lessonList').children.length,typeof Gfx.gl]
  }"""),flush=True)
  print(page.evaluate("""()=>{
    const available=[...$('lessonList').children].map(el=>el.firstChild.textContent);
    const bad=[],gl=Gfx.gl,render=gl.render,ctx=CanvasRenderingContext2D.prototype;
    // Exercise the actual simulation for each title without rasterizing thousands of frames.
    const original=ctx.drawImage,real=requestAnimationFrame;
    let tick;window.requestAnimationFrame=fn=>{if(fn.name==='frame'){tick=fn;return -1}return 0};
    ctx.drawImage=()=>{};gl.render=()=>{};
    try{
     for(const [i,name] of available.entries()){
      tick=null;
      try{
       $('lessonList').children[i].click();
       if(!$('lesson').classList.contains('lessonStage')||!tick)throw Error('no stage');
       for(let j=0;j<6;j++)tick(200+j*50);
       if(!$('lesson').classList.contains('lessonStage'))throw Error('playback');
       if(Game.demo){Game.skim(180);tick(550)}
      }catch(e){bad.push([name,e.message])}
      finally{$('lessonClose').click()}
     }
    }finally{gl.render=render;ctx.drawImage=original;window.requestAnimationFrame=real}
    if(bad.length)throw Error(JSON.stringify(bad));
    return available.length+' continuous demonstrations'
  }"""),flush=True)
  assert not errors,errors[:5]
  browser.close()
if __name__=='__main__':test_winter()
