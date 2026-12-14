"""Manual acceptance helper: requires playwright and its Chromium browser."""
from pathlib import Path
from playwright.sync_api import sync_playwright
OUT=Path('/tmp/rpc-merch-review'); OUT.mkdir(exist_ok=True)
with sync_playwright() as p:
    browser=p.chromium.launch()
    for width in (1440,390):
        page=browser.new_page(viewport={'width':width,'height':1000},device_scale_factor=1)
        errors=[]
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.on('console',lambda m: errors.append(m.text) if m.type=='error' else None)
        page.add_init_script("localStorage.setItem('rpc-v6-tour-invite', '1')")
        page.goto('http://127.0.0.1:5185/#/merch')
        page.get_by_text('Drop bloqueado',exact=True).wait_for()
        assert page.get_by_role('button',name='Reservar',exact=True).count()==12
        assert page.get_by_role('button',name='Reservar',exact=True).first.is_disabled()
        page.goto('http://127.0.0.1:5185/#/tribu')
        page.get_by_role('button',name='Entrar como raver demo',exact=True).click()
        page.goto('http://127.0.0.1:5185/#/merch')
        page.get_by_role('button',name='Reservar',exact=True).first.wait_for()
        page.get_by_role('button',name='Reservar',exact=True).first.click()
        assert page.get_by_role('button',name='Reservado',exact=True).first.is_disabled()
        page.reload()
        page.get_by_role('button',name='Reservado',exact=True).first.wait_for()
        for img in page.locator('img[src*="merch/"]').all():
            img.scroll_into_view_if_needed()
            img.evaluate('(img) => img.decode()')
            assert img.evaluate('(img) => img.naturalWidth')==1200
        page.evaluate('window.scrollTo(0,0)'); page.wait_for_timeout(500)
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), 'horizontal overflow'
        page.screenshot(path=str(OUT/f'merch-{width}.png'),full_page=True)
        print(width, '12 images loaded; lock, reserve, persistence, overflow OK; errors:',errors)
        assert not errors
        page.close()
    browser.close()
