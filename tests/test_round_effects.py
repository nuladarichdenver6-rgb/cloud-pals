"""Local round audio routing and pointer checks. Use --webkit for mobile WebKit."""
import hashlib
import re
import sys
from shutil import which
from playwright.sync_api import sync_playwright
from test_cloud_pals import ROOT, local_only


def check(browser, mobile):
    cues = dict(re.findall(r"(\w+):'(\w+)'", (ROOT/'pals.js').read_text().split('const actionCues={')[1].split('};')[0]))
    clips = [(ROOT/'effects/rounds'/f'{game}.wav').read_bytes() for game in cues]
    assert len(set(hashlib.sha256(b).digest() for b in clips)) == len(cues) == 120
    page = browser.new_page(viewport={'width':844 if mobile else 1366,'height':390 if mobile else 768},
                            has_touch=mobile,is_mobile=mobile)
    errors = []
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.route('**/*',local_only)
    page.add_init_script("""
      const raf=window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame=f=>['loop','draw'].includes(f.name)?0:raf(f);
      const decode=AudioContext.prototype.decodeAudioData, start=AudioBufferSourceNode.prototype.start;
      window.decoded=new Set();window.started=[];window.loaded=[];
      const realFetch=window.fetch;
      window.fetch=(url,...args)=>{
        if(String(url).includes('/rounds/'))loaded.push(url);
        return realFetch(url,...args)
      };
      AudioContext.prototype.decodeAudioData=async function(data,...args){
        const result=await decode.call(this,data,...args);
        if(result.duration<1)decoded.add(result);return result
      };
      AudioBufferSourceNode.prototype.start=function(...args){
        if(decoded.has(this.buffer)&&this.buffer.duration<1)started.push(this.buffer);
        return start.apply(this,args)
      };
    """)
    page.goto('http://localhost/')
    ev=page.evaluate
    page.mouse.click(2,2)
    ev("()=>{S.pageMusic=false;Snd.wake();S.fx=80;S.mute=false;S.camFix=false;S.camV=50;S.calm=false}")
    assert not ev("loaded.length")
    ev("""async cues=>{
      const wait=()=>new Promise(r=>setTimeout(r,10));
      const check=(v,msg)=>{if(!v)throw Error(msg)};
      S.mute=true;Snd.warmGame('dash');check(!loaded.length,'muted load');S.mute=false;
      for(const [round,key] of Object.entries(cues)){
        const count=loaded.length,before=decoded.size;
        check(Snd.FX[key],round+' missing '+key);
        Snd.warmGame(round);Snd.warmGame(round);
        check(loaded.length===count+1&&loaded[count].includes('/'+round+'.wav'),round+' requests');
        for(let i=0;i<250&&decoded.size===before;i++)await wait();
        check(decoded.size>before,round+' decode');
        await wait();const n=started.length;
        S.fx=0;Snd.play(key,{round});S.fx=80;
        S.mute=true;Snd.play(key,{round});S.mute=false;
        check(n===started.length,round+' muted');
        for(let i=0;i<4;i++)Snd.play(key,{round,v:.1});
        check(started.length===n+1&&started[n]===Array.from(decoded).at(-1),round+' playback '+started.length+' '+n);
      }
      Snd.warmGame(null);
      const old=Snd.FX.dive;
      let fallback=0;
      Snd.FX.dive=()=>fallback++;
      const load=window.fetch;
      window.fetch=()=>Promise.reject(Error('offline'));
      Snd.warmGame('dash');await wait();
      Snd.play('dive',{round:'dash'});
      check(fallback===1,'original effect missing while offline');
      Snd.FX.dive=old;window.fetch=load;
      Snd.warmGame(null)
    }""",cues)
    print('120 distinct clips loaded and played, mute and overlap checks passed',flush=True)
    ev("""async mobile=>{
      const {Game,look,cast,gameOf}=gameCheck;
      const g=gameOf('dash');
      const initial=decoded.size;
      Game.start({mode:'solo',seed:123,rounds:['dash'],
        players:[{look:look(),name:'Player',you:true},...cast(g.n-1,'solo',g)],done:()=>{}});
      Lessons.endRound();Game.check.go();
      const state=Game.check.state,frame=(n,hz=60)=>{while(n--)Game.frame(1/hz,1/hz)};
      const point=(type,id,x,y,t=mobile?'touch':'mouse')=>document.body.dispatchEvent(
        new PointerEvent('pointer'+type,{bubbles:true,pointerId:id,pointerType:t,
        buttons:type==='up'?0:1,clientX:x,clientY:y}));
      const check=(ok,msg)=>{if(!ok)throw Error(msg+' '+JSON.stringify(state()))};
      frame(3);
      const previous=started.length;
      for(let i=0;i<300&&decoded.size===initial;i++)await new Promise(r=>setTimeout(r,20));
      check(decoded.size>initial,'dash load missing '+loaded.slice(-2));
      await new Promise(r=>setTimeout(r,30));
      Game.W.say(Game.W.me,'dive');
      check(started.length>previous,'round event did not play');

      point('down',2,740,135);
      if(mobile){point('down',1,120,245);point('move',1,145,196);check(state().tid===1,'stick')}
      point('move',2,630,156);frame(3);
      check(state().yaw>.4&&state().pitch>.04,'rotation');
      const target=state().ty;
      point('up',2,630,156);frame(18);
      check(state().cid===null&&Math.abs(state().yaw-target)<(mobile?.32:.005),'overshoot');
      if(mobile){
        check(state().tid===1,'lost joystick');point('up',1,145,196);
        point('down',5,540,166);point('down',6,640,166);
        point('move',6,668,166);frame(6);check(state().zoom>1.05,'pinch');
        point('up',5,540,166);check(state().cid===6,'pinch handoff');point('cancel',6,668,166)
      }
      window.dispatchEvent(new Event('blur'));
      check(state().tid===null&&state().cid===null,'stuck control');
      S.camFix=true;point('down',8,640,130);point('move',8,520,136);frame(24);
      check(Math.abs(state().yaw)<.01,'fixed camera');
      point('up',8,520,136);Game.stop();
    }""", mobile)
    assert not errors,errors
    print('Touch' if mobile else 'Mouse','camera passed')
    page.close()


if __name__=='__main__':
    with sync_playwright() as pw:
        wk='--webkit' in sys.argv
        browser=pw.webkit.launch() if wk else pw.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader'])
        check(browser,wk or '--touch' in sys.argv)
        browser.close()
