import os, sys, json, glob, shutil
from playwright.sync_api import sync_playwright

BASE = 'http://127.0.0.1:3001'
OUT = '/home/antigravity/cinematic-real-estate/reports/screenshots_v3'
REC = '/home/antigravity/cinematic-real-estate/reports/recordings'
os.makedirs(OUT, exist_ok=True)
os.makedirs(REC, exist_ok=True)

results = {
    'console_errors': [],
    'page_errors': [],
    'checks': [],
}

def check_overflow(page, label):
    sw = page.evaluate("document.documentElement.scrollWidth")
    iw = page.evaluate("window.innerWidth")
    ok = sw <= iw + 1
    results['checks'].append({'check': f'overflow:{label}', 'ok': ok, 'detail': f'{sw}/{iw}'})

with sync_playwright() as p:
    browser = p.chromium.launch(
        args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
    )

    # 1. RECORD VIDEO #1 — Cinematic Scroll Journey (1280x720)
    vctx1 = browser.new_context(
        viewport={'width': 1280, 'height': 720},
        record_video_dir=REC,
        record_video_size={'width': 1280, 'height': 720},
    )
    vp1 = vctx1.new_page()
    vp1.goto(BASE + '/', wait_until='networkidle')
    vp1.wait_for_timeout(1100)
    for y_pct in [0.16, 0.30, 0.45, 0.60, 0.72, 0.85, 0.96]:
        vp1.evaluate(f"window.scrollTo({{top: document.body.scrollHeight * {y_pct}, behavior: 'smooth'}})")
        vp1.wait_for_timeout(950)
    # Scrub DaylightStage solar buttons during recording
    vp1.evaluate("document.querySelector('#btn-solar-dawn')?.scrollIntoView({block:'center'})")
    vp1.wait_for_timeout(700)
    for s_id in ['#btn-solar-dawn', '#btn-solar-noon', '#btn-solar-night', '#btn-solar-golden']:
        if vp1.locator(s_id).count() > 0:
            vp1.click(s_id)
            vp1.wait_for_timeout(750)
    vpath1 = vp1.video.path()
    vctx1.close()
    if vpath1 and os.path.exists(vpath1):
        shutil.move(vpath1, os.path.join(REC, 'cinematic_scroll_journey.webm'))

    # 2. RECORD VIDEO #2 — Interactive 3D Study Maquette (1280x720)
    vctx2 = browser.new_context(
        viewport={'width': 1280, 'height': 720},
        record_video_dir=REC,
        record_video_size={'width': 1280, 'height': 720},
    )
    vp2 = vctx2.new_page()
    vp2.goto(BASE + '/masterplan', wait_until='networkidle')
    vp2.wait_for_timeout(900)
    vp2.click('#btn-mode-maquette')
    vp2.wait_for_timeout(1600)
    vp2.evaluate("document.querySelector('.viewer-3d-shell')?.scrollIntoView({block:'center'})")
    vp2.wait_for_timeout(800)
    # Smooth orbit drag
    box = vp2.locator('.viewer-3d-canvas').bounding_box()
    if box:
        cx, cy = box['x'] + box['width']/2, box['y'] + box['height']/2
        vp2.mouse.move(cx, cy)
        vp2.mouse.down()
        vp2.mouse.move(cx - 120, cy + 25, steps=18)
        vp2.mouse.up()
        vp2.wait_for_timeout(700)
    for tid in ['#btn-time-noon', '#btn-time-night', '#btn-exploded-view', '#btn-time-sunset']:
        if vp2.locator(tid).count() > 0:
            vp2.click(tid)
            vp2.wait_for_timeout(1000)
    vpath2 = vp2.video.path()
    vctx2.close()
    if vpath2 and os.path.exists(vpath2):
        shutil.move(vpath2, os.path.join(REC, 'interactive_3d_maquette.webm'))

    # 3. DESKTOP 1440x900 SCREENSHOTS + FUNCTIONAL CHECKS
    ctx = browser.new_context(viewport={'width': 1440, 'height': 900})
    page = ctx.new_page()
    page.on('console', lambda m: results['console_errors'].append(m.text) if m.type == 'error' else None)
    page.on('pageerror', lambda e: results['page_errors'].append(str(e)))

    page.goto(BASE + '/', wait_until='networkidle')
    page.wait_for_timeout(800)
    check_overflow(page, 'home-desktop')
    # Verify Amiri self-hosted font ACTUALLY loaded!
    loaded_fonts = page.evaluate("""
      async () => {
        await document.fonts.ready;
        return [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family);
      }
    """)
    uniq_fonts = sorted(set(loaded_fonts))
    results['checks'].append({'check': 'self-hosted-fonts-loaded', 'ok': any('Amiri' in f for f in uniq_fonts), 'detail': ', '.join(uniq_fonts)})
    page.screenshot(path=f'{OUT}/home_desktop_1440_ar.png')

    # Verify KPI metrics band below hero
    page.evaluate("document.querySelector('.hero-metrics-band')?.scrollIntoView({block:'center'})")
    page.wait_for_timeout(400)
    page.screenshot(path=f'{OUT}/home_metrics_band_1440.png')

    # Verify DaylightStage Scene 07
    page.evaluate("document.querySelector('.daylight-stage')?.scrollIntoView({block:'center'})")
    page.wait_for_timeout(600)
    page.click('#btn-solar-night')
    page.wait_for_timeout(500)
    page.screenshot(path=f'{OUT}/home_daylight_night_1440.png')
    page.click('#btn-solar-golden')
    page.wait_for_timeout(400)
    page.screenshot(path=f'{OUT}/home_daylight_golden_1440.png')

    # Verify Video reel opens cleanly
    page.evaluate("window.scrollTo(0, 0)")
    page.wait_for_timeout(300)
    page.click('#hero-film-cta')
    page.wait_for_timeout(600)
    has_video = page.locator('video').count() > 0
    results['checks'].append({'check': 'hero-motion-reel-modal', 'ok': has_video, 'detail': str(has_video)})
    page.screenshot(path=f'{OUT}/home_film_modal_1440.png')
    page.keyboard.press('Escape')
    if page.locator('.reel-modal button').count() > 0:
        page.locator('.reel-modal button').first.click()

    # English Hero
    page.click('#btn-lang-toggle')
    page.wait_for_timeout(500)
    page.screenshot(path=f'{OUT}/home_desktop_1440_en.png')
    page.click('#btn-lang-toggle')
    page.wait_for_timeout(300)

    # All key pages desktop
    for route, shot in [
        ('/projects', 'projects_1440.png'),
        ('/units', 'units_1440.png'),
        ('/units/CP-01', 'unit_detail_1440.png'),
        ('/virtual-tour', 'virtual_tour_1440.png'),
        ('/masterplan', 'masterplan_aerial_1440.png'),
        ('/amenities', 'amenities_1440.png'),
        ('/investment', 'investment_1440.png'),
        ('/about', 'about_1440.png'),
        ('/book-tour', 'book_tour_1440.png'),
        ('/contact', 'contact_1440.png'),
        ('/favorites', 'favorites_1440.png'),
    ]:
        page.goto(BASE + route, wait_until='networkidle')
        page.wait_for_timeout(450)
        check_overflow(page, f'desktop:{route}')
        page.screenshot(path=f'{OUT}/{shot}')

    # Verify Virtual Tour hotspot positions on Living room
    page.goto(BASE + '/virtual-tour', wait_until='networkidle')
    page.wait_for_timeout(400)
    page.evaluate("document.querySelector('.tour-stage')?.scrollIntoView({block:'center'})")
    page.wait_for_timeout(400)
    page.screenshot(path=f'{OUT}/virtual_tour_hotspots_1440.png')

    # Verify Favorites + Compare flow
    page.goto(BASE + '/units', wait_until='networkidle')
    page.wait_for_timeout(400)
    page.locator('.unit-card-action').nth(0).click()
    page.locator('.unit-card-action').nth(1).click()
    page.goto(BASE + '/favorites', wait_until='networkidle')
    page.wait_for_timeout(400)
    fav_count = page.locator('.unit-card').count()
    results['checks'].append({'check': 'favorites-and-compare-persist', 'ok': fav_count >= 1, 'detail': f'favs={fav_count}'})

    ctx.close()

    # 4. MOBILE 390x844 FULL AUDIT (incl. 3D controls below canvas!)
    mctx = browser.new_context(viewport={'width': 390, 'height': 844})
    mp = mctx.new_page()
    mp.goto(BASE + '/', wait_until='networkidle')
    mp.wait_for_timeout(600)
    check_overflow(mp, 'mobile:home')
    mp.screenshot(path=f'{OUT}/home_mobile_390.png')
    mp.evaluate("document.querySelector('.hero-metrics-band')?.scrollIntoView({block:'center'})")
    mp.wait_for_timeout(350)
    mp.screenshot(path=f'{OUT}/home_mobile_metrics_390.png')
    mp.evaluate("document.querySelector('.daylight-stage')?.scrollIntoView({block:'center'})")
    mp.wait_for_timeout(450)
    mp.screenshot(path=f'{OUT}/home_mobile_daylight_390.png')

    for route, shot in [
        ('/units', 'units_mobile_390.png'),
        ('/masterplan', 'masterplan_mobile_390.png'),
        ('/virtual-tour', 'virtual_tour_mobile_390.png'),
        ('/book-tour', 'book_tour_mobile_390.png'),
    ]:
        mp.goto(BASE + route, wait_until='networkidle')
        mp.wait_for_timeout(500)
        check_overflow(mp, f'mobile:{route}')
        mp.screenshot(path=f'{OUT}/{shot}')

    # Verify Mobile 3D controls sit cleanly BELOW canvas
    mp.goto(BASE + '/masterplan', wait_until='networkidle')
    mp.wait_for_timeout(500)
    mp.click('#btn-mode-maquette')
    mp.wait_for_timeout(1200)
    mp.evaluate("document.querySelector('.viewer-3d-shell')?.scrollIntoView({block:'start'})")
    mp.wait_for_timeout(400)
    mp.screenshot(path=f'{OUT}/masterplan_3d_mobile_390.png')
    mctx.close()

    browser.close()

with open('/home/antigravity/cinematic-real-estate/reports/final_audit_v3.json', 'w') as f:
    json.dump(results, f, indent=2, ensure_ascii=False)

print(json.dumps(results, indent=2, ensure_ascii=False))
failed_checks = [c for c in results['checks'] if not c.get('ok')]
sys.exit(1 if failed_checks or results['console_errors'] or results['page_errors'] else 0)

