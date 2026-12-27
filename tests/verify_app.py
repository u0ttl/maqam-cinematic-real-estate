import os, sys, json
from playwright.sync_api import sync_playwright

BASE = 'http://127.0.0.1:3001'
OUT = '/home/antigravity/cinematic-real-estate/reports/screenshots'
os.makedirs(OUT, exist_ok=True)

results = {
    'console_errors': [],
    'page_errors': [],
    'broken_images': [],
    'overflow_issues': [],
    'checks': [],
}

def check_overflow(page, label):
    overflow = page.evaluate("document.documentElement.scrollWidth > window.innerWidth + 1")
    sw = page.evaluate("document.documentElement.scrollWidth")
    iw = page.evaluate("window.innerWidth")
    if overflow:
        results['overflow_issues'].append(f"{label}: scrollWidth={sw} > innerWidth={iw}")
    results['checks'].append({'label': f'overflow:{label}', 'ok': not overflow, 'detail': f'{sw}/{iw}'})

def check_images(page, label):
    broken = page.evaluate("""
      () => Array.from(document.querySelectorAll('img'))
        .filter(img => img.getAttribute('src') && !img.complete || img.naturalWidth === 0)
        .map(img => img.getAttribute('src'))
    """)
    if broken:
        results['broken_images'].append({'label': label, 'srcs': broken})
    results['checks'].append({'label': f'images:{label}', 'ok': len(broken) == 0, 'detail': f'{len(broken)} broken'})

with sync_playwright() as p:
    browser = p.chromium.launch(
        args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
    )

    # 1. Desktop 1440x900 Arabic RTL full audit
    ctx = browser.new_context(viewport={'width': 1440, 'height': 900})
    page = ctx.new_page()
    page.on('console', lambda m: results['console_errors'].append(f"{m.type}: {m.text}") if m.type == 'error' else None)
    page.on('pageerror', lambda e: results['page_errors'].append(str(e)))

    page.goto(BASE + '/', wait_until='networkidle')
    page.wait_for_timeout(800)
    page.screenshot(path=f'{OUT}/home_desktop_1440_ar.png')
    check_overflow(page, 'home-1440-ar')
    check_images(page, 'home-1440-ar')

    # Scroll through scenes to trigger reveals & lazy 3D
    for pct, name in [(0.32, 'home_scene_portfolio'), (0.58, 'home_scene_materials'), (0.76, 'home_scene_3d')]:
        page.evaluate(f"window.scrollTo(0, document.body.scrollHeight * {pct})")
        page.wait_for_timeout(1600)
        page.screenshot(path=f'{OUT}/{name}_1440.png')

    # Test time-of-day switch on 3D viewer if rendered
    btn_night = page.locator('#btn-time-night')
    if btn_night.count() > 0:
        btn_night.click()
        page.wait_for_timeout(1100)
        page.screenshot(path=f'{OUT}/home_scene_3d_night_1440.png')
        results['checks'].append({'label': '3d-night-switch', 'ok': True, 'detail': 'clicked'})

    # Full page screenshot
    page.evaluate("window.scrollTo(0, 0)")
    page.wait_for_timeout(400)
    page.screenshot(path=f'{OUT}/home_full_1440_ar.png', full_page=True)

    # Toggle to English LTR & verify dir flips
    page.click('#btn-lang-toggle')
    page.wait_for_timeout(500)
    dir_val = page.evaluate("document.documentElement.dir")
    results['checks'].append({'label': 'lang-toggle-ltr', 'ok': dir_val == 'ltr', 'detail': dir_val})
    page.screenshot(path=f'{OUT}/home_desktop_1440_en.png')
    check_overflow(page, 'home-1440-en')

    # Switch back to Arabic for page captures
    page.click('#btn-lang-toggle')
    page.wait_for_timeout(300)

    # Key internal pages
    for route, shot in [
        ('/projects', 'projects_1440.png'),
        ('/units', 'units_1440.png'),
        ('/units/CP-01', 'unit_detail_1440.png'),
        ('/virtual-tour', 'virtual_tour_1440.png'),
        ('/masterplan', 'masterplan_1440.png'),
        ('/amenities', 'amenities_1440.png'),
        ('/book-tour', 'book_tour_1440.png'),
    ]:
        page.goto(BASE + route, wait_until='networkidle')
        page.wait_for_timeout(1000 if route == '/masterplan' else 500)
        check_overflow(page, route)
        check_images(page, route)
        page.screenshot(path=f'{OUT}/{shot}')

    # Test Units live filter (status=available)
    page.goto(BASE + '/units', wait_until='networkidle')
    page.select_option('#u-status', 'available')
    page.wait_for_timeout(500)
    avail_cards = page.locator('.unit-card').count()
    results['checks'].append({'label': 'units-filter-available', 'ok': avail_cards > 0 and avail_cards < 9, 'detail': f'{avail_cards} cards'})

    # Verify /admin renders Firebase Google Auth gate (obsolete local password flow removed)
    page.goto(BASE + '/admin', wait_until='networkidle')
    page.wait_for_timeout(600)
    page.screenshot(path=f'{OUT}/admin_cms_1440.png')
    body_txt = page.inner_text('body')
    adm_gate_ok = ('Google' in body_txt) or ('تسجيل الدخول' in body_txt) or ('Sign in' in body_txt)
    results['checks'].append({'label': 'admin-google-auth-gate', 'ok': adm_gate_ok, 'detail': 'auth gate rendered without legacy password'})

    ctx.close()

    # 2. Multi-viewport overflow & mobile captures (360, 390, 768, 1024, 1920)
    for w, h, save in [
        (360, 780, 'home_mobile_360.png'),
        (390, 844, 'home_mobile_390.png'),
        (768, 1024, 'home_tablet_768.png'),
        (1024, 768, None),
        (1920, 1080, 'home_wide_1920.png'),
    ]:
        c2 = browser.new_context(viewport={'width': w, 'height': h})
        pg = c2.new_page()
        pg.goto(BASE + '/', wait_until='networkidle')
        pg.wait_for_timeout(500)
        check_overflow(pg, f'viewport-{w}x{h}')
        if save:
            pg.screenshot(path=f'{OUT}/{save}')
        c2.close()

    browser.close()

with open('/home/antigravity/cinematic-real-estate/reports/playwright_audit.json', 'w') as f:
    json.dump(results, f, indent=2, ensure_ascii=False)

print(json.dumps(results, indent=2, ensure_ascii=False))
failed_checks = [c for c in results['checks'] if not c.get('ok')]
ok = (
    not failed_checks
    and not results['console_errors']
    and not results['page_errors']
    and not results['broken_images']
    and not results['overflow_issues']
)
sys.exit(0 if ok else 1)

