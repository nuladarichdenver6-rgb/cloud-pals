"""Check actual Web Audio playback with local files and no player account."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright
from test_cloud_pals import local_only

ROOT = Path(__file__).resolve().parents[1]


def check_music(browser, mobile):
    p = browser.new_page(viewport={'width': 844 if mobile else 1366,
                                   'height': 390 if mobile else 768},
                         has_touch=mobile, is_mobile=mobile)
    errors, requests = [], []
    p.on('pageerror', lambda e: errors.append(str(e)))

    def serve(route):
        if '/music/' in route.request.url:
            requests.append(route.request.url)
        local_only(route)
    p.route('**/*', serve)
    p.add_init_script("""
        const raf=window.requestAnimationFrame.bind(window);
        window.requestAnimationFrame=f=>['loop','draw'].includes(f.name)?0:raf(f);
        window.clips=[];
        const start=AudioBufferSourceNode.prototype.start;
        AudioBufferSourceNode.prototype.start=function(...args){
            if(this.loop && this.buffer.duration>5) clips.push([this.buffer.duration,args[1],this.loopEnd-this.loopStart]);
            return start.apply(this,args);
        };
    """)
    p.goto('http://localhost/')
    assert not requests, 'No music downloads before a gesture'
    p.evaluate("""()=>{document.getElementById('gate').hidden=true;go('home')}""")
    p.mouse.click(2, 2)

    def hear(name):
        try:
            p.wait_for_function('name=>Snd.cur===name', arg=name, timeout=8000, polling=80)
        except Exception:
            print('Expected', name, 'observed', p.evaluate('[Snd.cur,clips,view,open,S.pageMusic]'),
                  'recent requests', requests[-3:], 'errors', errors)
            raise

    hear('home')
    assert len(requests) == 1
    assert p.evaluate('Math.abs(clips[0][2]-38.4)<.0001'), 'loop includes padding'
    assert not p.evaluate("Snd.checkSongs().filter(k=>k.startsWith('menu'))")
    assert p.evaluate('MenuRadio.names.every((_,i)=>!!Snd.SONGS["menu"+i])')
    assert not p.evaluate("Object.keys(HUE).filter(k=>!PageMusic.resolve('p:'+k))")
    p.evaluate("show('style')")
    hear('style')
    p.evaluate("draw();draw();draw()")
    p.wait_for_timeout(250)
    assert p.evaluate('clips.length') == 2
    p.evaluate("gameCheck.close(true)")
    hear('home')
    assert len(requests) == 2, 'Use the cached home loop'
    p.evaluate("show('who')")
    hear('profile')
    p.evaluate("document.querySelector('#body [data-t=badges]').click()")
    hear('rewards')
    p.evaluate("gameCheck.close(true);Market.open('currency')")
    hear('currency')
    p.evaluate("Market.tabTo(0); Market.tabTo(1); Market.tabTo(4)")
    hear('tokens')
    assert all('/market.mp3' not in path and '/boxes.mp3' not in path for path in requests)
    p.evaluate("Market.leave(true);go('home');show('gear')")
    hear('settings')
    p.evaluate("$('u-1').click()")
    hear('menu1')
    assert p.evaluate('!S.pageMusic && S.tune===1')
    p.evaluate("$('u-pages').click()")
    hear('settings')
    p.evaluate("$('mt-off').click()")
    count = len(requests)
    p.evaluate("gameCheck.close(true);show('quest')")
    p.wait_for_timeout(400)
    assert len(requests) == count
    p.evaluate("flipMute()")
    hear('quest')
    p.evaluate("gameCheck.close(true);go('match');Snd.song('final')")
    hear('final')
    p.wait_for_timeout(350)
    assert p.evaluate("Snd.cur==='final'")
    # A missing track returns to the original synth, even after an active score.
    p.route('**/music/garden.mp3*',lambda route:route.abort())
    p.evaluate("go('home');Snd.song('menu'+S.tune)")
    hear('home')
    p.evaluate("Snd.page('p:garden')")
    hear('menu1')
    p.evaluate("Snd.page('p:gift');Snd.still(true)")
    hear('gifts')
    p.evaluate("Snd.still(false)")
    count=len(requests)
    p.evaluate("S.music=0;Snd.levels();Snd.page('market:feat')")
    p.wait_for_timeout(400)
    assert len(requests)==count
    p.evaluate("S.music=70;Snd.levels()")
    hear('market')
    # Verify every installed MP3 on this browser's real decoder, one at a time.
    names=sorted(f.name for f in (ROOT/'music').glob('*.mp3'))
    p.unroute('**/music/garden.mp3*')
    p.evaluate("""async names=>{
      const context=new (window.AudioContext||window.webkitAudioContext)();
      for(const file of names){
        const data=await (await fetch('music/'+file+'?v=1')).arrayBuffer();
        const sound=await context.decodeAudioData(data);
        if(sound.duration<12||sound.numberOfChannels!==1) throw Error(file);
      }
      await context.close();
    }""", names)
    print('Decoded', len(names), 'music loops')
    assert not errors, errors
    print('Page transitions passed', p.evaluate("clips.length"), 'starts,', len(requests), 'requests')
    p.close()


def test_page_music():
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=which('chromium'),
                             args=['--enable-unsafe-swiftshader'])
        check_music(b, False)
        b.close()


if __name__ == '__main__':
    test_page_music()
