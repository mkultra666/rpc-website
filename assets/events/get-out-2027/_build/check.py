from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path('/tmp/rpc-getout-review'); out.mkdir(exist_ok=True)
with sync_playwright() as p:
    browser=p.chromium.launch()
    for width in (1440,390,768):
        page=browser.new_page(viewport={'width':width,'height':1000},device_scale_factor=1)
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
        page.add_init_script("localStorage.setItem('rpc-v6-tour-invite','1')")
        page.goto('http://127.0.0.1:5185/')
        for img in page.locator('.getout-hero img').all(): img.evaluate('(im)=>im.decode()')
        page.wait_for_timeout(1200)
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        page.locator('.getout-hero').screenshot(path=str(out/f'hero-{width}.png'))
        page.get_by_role('link',name='Ver landing del evento').click()
        page.wait_for_url('**/#/evento/get-out-of-the-city-2027')
        page.get_by_role('heading',name='Fuera de la ciudad. Dentro de la música.').wait_for()
        for link in page.get_by_role('link',name='Comprar entradas').all():
            assert link.get_attribute('href')=='https://centralticket.net/event/getoutofthecityfestival'
        assert page.get_by_role('link',name='Entradas',exact=True).get_attribute('href')=='https://centralticket.net/event/getoutofthecityfestival'
        for img in page.locator('main img').all():
            img.scroll_into_view_if_needed()
            img.evaluate('(im)=>im.decode()')
        page.locator('summary').filter(has_text='¿Dónde compro mi entrada?').click()
        assert page.locator('details[open]').count()==1
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        page.evaluate('window.scrollTo(0,0)')
        page.wait_for_timeout(500)
        page.screenshot(path=str(out/f'landing-{width}.png'),full_page=True)
        page.get_by_role('button',name='Ver flyer oficial').click()
        page.get_by_role('dialog').wait_for()
        img=page.locator('img[src*="flyer.webp"]'); img.evaluate('(im)=>im.decode()')
        assert img.evaluate('(im)=>im.naturalWidth')==1080
        page.keyboard.press('Escape')
        page.get_by_role('dialog').wait_for(state='detached')
        page.reload()
        page.get_by_role('heading',name='Fuera de la ciudad. Dentro de la música.').wait_for()
        print(width,'hero → landing, real ticket links, assets, FAQ, modal, reload, overflow OK; errors:',errors)
        assert not errors
        page.close()
    browser.close()
