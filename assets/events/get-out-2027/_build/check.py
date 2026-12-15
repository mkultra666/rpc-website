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
        page.get_by_role('button',name='Ver flyer del evento').click()
        page.get_by_role('dialog').wait_for()
        img=page.locator('img[src*="flyer.webp"]'); img.evaluate('(im)=>im.decode()')
        assert img.evaluate('(im)=>im.naturalWidth')==1080
        page.keyboard.press('Escape')
        page.get_by_role('dialog').wait_for(state='detached')
        print(width,'hero, assets, modal, keyboard, overflow OK; errors:',errors)
        assert not errors
        page.close()
    browser.close()
