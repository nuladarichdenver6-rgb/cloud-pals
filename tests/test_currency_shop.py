"""Preview-only Currency shop. Run directly with Python Playwright and Chromium."""
from shutil import which
from playwright.sync_api import sync_playwright
from test_cloud_pals import local_only


def check_shop(browser, width, height, zone):
    mobile = height < 500
    page = browser.new_page(viewport={'width': width, 'height': height},
                            has_touch=mobile, is_mobile=mobile, locale='en-US',
                            timezone_id=zone)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.route('**/*', local_only)
    page.goto('http://localhost/')
    page.evaluate("""() => {
        document.getElementById('gate').hidden=true;
        gameCheck.go('home');
        gameCheck.Market.open('currency');
    }""")
    page.wait_for_selector('#vipDetails')
    page.evaluate("""php => {
        const {S}=gameCheck;
        const check=(v,key)=>{if(!v)throw Error(key)};
        const el=id=>document.getElementById(id);
        const body=el('mkbody'), vip=el('vipDetails'), total=el('packtotal');
        const coins=S.coins, diamonds=S.dia;
        const fits=()=>body.scrollWidth<=body.clientWidth;
        const cards=Array.from(body.querySelectorAll('[data-bank="coin"][data-tier]'));
        const prices=cards.map(c=>c.querySelector('.packPrice').innerText);
        check(fits() && cards.length===7 && body.querySelectorAll('[data-bank="gem"][data-tier]').length===7,'pack count');
        check(!el('vipToggle') && total.offsetHeight===0,'no idle header');
        check(!/Prices in |Preview only|Purchases are off/i.test(body.innerText),'removed notices');
        check(vip.offsetHeight && vip.offsetTop>cards[6].offsetTop+cards[6].offsetHeight,'inline VIP');
        body.querySelector('[data-jump="coin"]').click();
        check(Math.abs(body.scrollTop-body.querySelector('.coinRow').offsetTop)<2,'jump to Coins');
        if(php)check(prices.join('|')==='₱49|₱99|₱249|₱499|₱999|₱2,499|₱4,999','PHP tiers');
        else check(prices[3]==='$10','USD tier');
        check(cards[6].querySelector('strong') && cards[6].textContent.includes('1,500,000'),'best value');
        [6000,15000,45000,105000,240000,675000,1500000].forEach((qty,i)=>{
            cards[i].click();
            check(total.innerText.includes((coins+qty).toLocaleString()), 'pack '+i);
        });
        cards[6].click();
        body.scrollTop=cards[6].offsetTop;
        cards[6].click();
        check(total.getBoundingClientRect().bottom<=cards[6].getBoundingClientRect().top,'pack title visible');
        body.scrollTop=body.scrollHeight;
        check(fits() && total.getBoundingClientRect().bottom<=vip.getBoundingClientRect().top,'no overlap');
        const offer=vip.innerText;
        for(const t of [prices[3],'/ month','60,000','600','Cancel','payment fails'])
            check(offer.includes(t),t);
        el('vipPreview').click();
        const balance=el('vipBalance').innerText;
        check(balance.includes((coins+60000).toLocaleString()) && balance.includes((diamonds+600).toLocaleString()),'VIP rewards');
        check(coins===S.coins && diamonds===S.dia,'read-only');
        el('vipPreview').click();
        check(el('vipBalance').hidden && cards[6].ariaPressed==='false','clear pack when previewing VIP');
        check(!total.offsetHeight && !total.textContent,'deselect pack');
        body.querySelector('[data-jump="gem"]').click();
        check(body.scrollTop===0,'jump to Diamonds');
        S.coins=9999998;
        cards[1].click();
        check(total.textContent.includes('limit'),'pack limit');
        el('vipPreview').click();
        check(el('vipBalance').innerText.includes('limit') && S.coins===9999998,'VIP limit');
        S.coins=coins;
    }""", zone == 'Asia/Manila')
    assert not errors, errors
    page.close()


def test_currency_shop():
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=which('chromium'),
                                     args=['--enable-unsafe-swiftshader'])
        check_shop(browser, 1366, 768, 'America/New_York')
        check_shop(browser, 667, 375, 'Asia/Manila')
        browser.close()


if __name__ == '__main__':
    test_currency_shop()
    print('Currency shop passed')
