"""Exercise a full tutorial over an active demo, without contacting live services."""
from shutil import which
from playwright.sync_api import sync_playwright
from test_cloud_pals import local_only


def test_tutorial_playback():
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=which('chromium'),
                                     args=['--enable-unsafe-swiftshader'])
        page = browser.new_page(viewport={'width': 1200, 'height': 720})
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.route('**/*', local_only)
        page.goto('http://localhost/',timeout=120000)
        page.evaluate("""() => {
          S.calm=false;
          go('modes');
          openDetail('rope');
          const gl=Gfx.gl,render=gl.render.bind(gl);
          window.previewFrames=0;
          gl.render=(...args)=>{previewFrames++;return render(...args)};
        }""")
        page.wait_for_function('previewFrames>0')
        page.evaluate("""() => {
          $('lessonDetail').click();
          if(!$('lesson').classList.contains('lessonStage'))throw Error('3D detail');
          [...$('lesson').querySelectorAll('button')].find(b=>b.textContent==='Video').click();
          if(!Game.demo||Game.W.G.id!=='rope')throw Error('preview missing');
          window.previewFrames=0;
          window.stalls=0;
          const v=document.querySelector('#lesson video');
          v.onwaiting=()=>{if(v.currentTime>.1)stalls++};
        }""")
        page.wait_for_function("document.querySelector('#lesson video')?.ended", timeout=45000)
        metrics = page.evaluate("""() => {
          const v=document.querySelector('#lesson video'),q=v.getVideoPlaybackQuality();
          return {frames:q.totalVideoFrames,dropped:q.droppedVideoFrames,
            previewFrames,stalls,inline:v.playsInline};
        }""")
        print('Giant Jump Rope',metrics)
        assert metrics['frames']>0 and metrics['inline']
        assert metrics['previewFrames']==0 and not errors, (metrics,errors)
        page.evaluate("$('lessonClose').click()")
        page.wait_for_function('previewFrames>0')
        assert page.locator('#lesson video').count()==0
        browser.close()


if __name__ == '__main__':
    test_tutorial_playback()
