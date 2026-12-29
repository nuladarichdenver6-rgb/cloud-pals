"""Local-only tests for recorded gameplay cues and automatic tutorial playback."""
from shutil import which
from urllib.parse import urlsplit
import re

from playwright.sync_api import sync_playwright
from test_cloud_pals import ROOT, local_only


def check_audio(browser, mobile=False):
    page = browser.new_page(viewport={'width': 844 if mobile else 1366,
                                      'height': 390 if mobile else 768},
                            is_mobile=mobile, has_touch=mobile)
    errors, files = [], []
    page.on('pageerror', lambda e: errors.append(str(e)))

    def serve(route):
        url=urlsplit(route.request.url)
        path=(ROOT/url.path[1:]).resolve()
        if url.hostname=='localhost' and ROOT in path.parents and path.is_file():
            files.append(path.name)
            if path.suffix=='.mp4':
                data=path.read_bytes()
                r=re.match(r'bytes=(\d+)-(\d*)',route.request.headers.get('range',''))
                if r:
                    i=int(r[1])
                    j=min(int(r[2] or len(data)-1),len(data)-1)
                    return route.fulfill(status=206,body=data[i:j+1],content_type='video/mp4',
                        headers={'Accept-Ranges':'bytes','Content-Range':f'bytes {i}-{j}/{len(data)}'})
        return local_only(route)

    page.route('**/*',serve)
    page.add_init_script("""
        const raf=window.requestAnimationFrame.bind(window);
        window.requestAnimationFrame=f=>['loop','draw'].includes(f.name)?0:raf(f);
        const realPlay=HTMLMediaElement.prototype.play;
        HTMLMediaElement.prototype.play=function(){
          if(window.denySound && !this.muted)return Promise.reject(new DOMException('blocked','NotAllowedError'));
          return realPlay.call(this);
        };
        const start=AudioBufferSourceNode.prototype.start;
        const stop=AudioBufferSourceNode.prototype.stop;
        AudioBufferSourceNode.prototype.stop=function(...args){
          this.stoppedByPlayer=true;
          return stop.apply(this,args)
        };
        window.fxCount=0;window.mixes=[];
        AudioBufferSourceNode.prototype.start=function(...args){
          if(!this.loop && this.buffer.duration>17 && this.buffer.duration<19)mixes.push(this);
          if(!this.loop && this.buffer.duration<.98)window.fxCount++;
          return start.apply(this,args)
        };
    """)
    page.goto('http://localhost/')
    ev=page.evaluate
    wait=lambda f:page.wait_for_function(f,timeout=12000,polling=75)
    ev("""()=>{document.getElementById('gate').hidden=true;S.calm=false;go('modes');
       window.movie=()=>document.querySelector('#lesson video');
       window.buttons=()=>Array.from(document.querySelectorAll('#lesson header button:not([hidden])'),b=>b.textContent);
       window.steps=()=>document.querySelector('#lesson header button:not([id])');
    }""")
    page.mouse.click(2,2)
    assert not any(f.endswith(('.wav','.m4a')) for f in files)
    ev("""()=>{for(const id of ['rope','ropes','soccer','slide','boat','blanket','mixlab','pipes','giant'])Snd.warmGame(id)}""")
    wait("performance.getEntriesByType('resource').filter(x=>x.name.includes('/effects/')).length===10")
    page.wait_for_timeout(500)
    ev("""()=>{window.fxCount=0;for(const [sample,key] of Object.entries({
       sweep:'whoosh',kick:'kick',boost:'whoosh',bump:'bump',catch:'boing',plop:'plop',
       snap:'flick',splash:'splash',berry:'coin',stomp:'thud'
    }))Snd.play(key,{sample,v:.05})}""")
    assert ev('fxCount')==10,ev('fxCount')
    ev("Lessons.detail('rope');$('lessonDetail').click()")
    wait('movie()?.currentTime>.1')
    assert ev('buttons()')==['Steps','Done']
    assert ev('movie().playsInline && !movie().controls && !movie().muted')
    ev('steps().click()')
    assert ev("movie().paused && steps().textContent==='Video'")
    ev('steps().click()')
    wait('!movie().paused')
    ev('movie().currentTime=17.75')
    wait('movie()?.ended')
    assert ev("buttons().includes('Replay')")
    ev("$('lessonPlay').click()")
    wait('!movie().paused && movie().currentTime<2')
    ev("$('lessonClose').click()")
    assert not ev('movie()')
    print('Native sound, Steps, Replay and ten samples passed')
    ev("""()=>{window.denySound=true;Lessons.intro(gameOf('rope'));}""")
    wait("movie()?.currentTime>.15 && mixes.length>0")
    assert ev('buttons()')==['Steps','Skip']
    assert ev("movie().muted && !Lessons.introDone(9)")
    assert 'track0.m4a' in files
    ev("Lessons.pause(true,gameOf('rope'))")
    assert ev('movie().paused && mixes[mixes.length-1].stoppedByPlayer')
    ev("Lessons.pause(false,gameOf('rope'))")
    wait('!movie().paused && mixes.length>1')
    ev("movie().currentTime=17.75")
    wait('Lessons.introDone(18)')
    ev('Lessons.endIntro()')
    assert not ev('movie()')
    print('Blocked autoplay fallback and completion passed')
    for setting in ('mute','music','fx'):
        ev("""key=>{window.denySound=false; S.mute=false;S.music=70;S.fx=80;
            S[key]=key==='mute'?true:0;Snd.levels();Lessons.detail('dash');$('lessonDetail').click()}""",setting)
        wait('movie()?.currentTime>.1')
        assert ev('movie().muted')
        ev("$('lessonClose').click()")
    assert not any(f.endswith('.m4a') and f!='track0.m4a' for f in files)
    for n, game in enumerate(('dash','blanket','soccer','boat'), 1):
        ev("""id=>{S.mute=false;S.music=75;S.fx=75;Snd.levels();
          window.denySound=true;window.mixes=[];Lessons.detail(id);$('lessonDetail').click()}""",game)
        wait("movie()?.currentTime>.1 && mixes.length>0")
        assert f'track{n}.m4a' in files
        ev("$('lessonClose').click()")
        assert ev("!movie() && mixes.every(source=>source.stoppedByPlayer)")
    print('All five alternate mixes decoded and stopped on exit')
    ev("S.calm=true;Lessons.climb()")
    assert not ev('movie()') and ev("buttons()")==['Done']
    ev("$('lessonClose').click()")
    assert not errors, errors
    print('Mute, zero volume and reduced motion passed')
    page.close()


def test_game_audio():
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader'])
        check_audio(b)
        b.close()


if __name__ == '__main__':
    test_game_audio()
