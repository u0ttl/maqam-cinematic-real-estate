import json, time, statistics
from playwright.sync_api import sync_playwright

BASE = 'http://127.0.0.1:3001'

def profile_viewport(browser, label, width, height, scroll_3d=False):
    ctx = browser.new_context(viewport={'width': width, 'height': height})
    page = ctx.new_page()
    cdp = ctx.new_cdp_session(page)
    cdp.send('Performance.enable')

    t0 = time.time()
    page.goto(BASE + ('/masterplan' if scroll_3d else '/'), wait_until='networkidle')
    load_ms = round((time.time() - t0) * 1000, 1)
    page.wait_for_timeout(600)

    if scroll_3d:
        btn = page.locator('#btn-mode-maquette')
        if btn.count() > 0:
            btn.click()
            page.wait_for_timeout(1200)

    # Measure scroll FPS, frame deltas, long tasks via PerformanceObserver + rAF
    metrics = page.evaluate("""
    async () => {
      const deltas = [];
      let longTasks = 0;
      let po;
      try {
        po = new PerformanceObserver((list) => { longTasks += list.getEntries().length; });
        po.observe({ type: 'longtask', buffered: false });
      } catch {}

      const nav = performance.getEntriesByType('navigation')[0];
      const resources = performance.getEntriesByType('resource');
      const totalTransfer = resources.reduce((a, r) => a + (r.transferSize || 0), 0);

      await new Promise((resolve) => {
        let last = performance.now();
        let start = last;
        let frames = 0;
        const maxY = Math.max(0, document.body.scrollHeight - window.innerHeight);
        function step(now) {
          const dt = now - last;
          last = now;
          if (frames > 0) deltas.push(dt);
          frames++;
          const progress = Math.min(1, (now - start) / 2200);
          window.scrollTo(0, progress * maxY * 0.85);
          if (now - start < 2400) {
            requestAnimationFrame(step);
          } else {
            resolve();
          }
        }
        requestAnimationFrame(step);
      });
      try { po?.disconnect(); } catch {}

      const avgDt = deltas.length ? deltas.reduce((a,b)=>a+b,0) / deltas.length : 16.67;
      const maxDt = deltas.length ? Math.max(...deltas) : 16.67;
      const p95Dt = deltas.length ? deltas.slice().sort((a,b)=>a-b)[Math.floor(deltas.length * 0.95)] : 16.67;
      const fps = Math.round((1000 / Math.max(1, avgDt)) * 10) / 10;
      const mem = performance.memory ? Math.round(performance.memory.usedJSHeapSize / (1024*1024) * 10) / 10 : null;

      return {
        fps,
        avgFrameMs: Math.round(avgDt * 100) / 100,
        p95FrameMs: Math.round(p95Dt * 100) / 100,
        maxFrameMs: Math.round(maxDt * 100) / 100,
        framesSampled: deltas.length,
        longTasks,
        jsHeapMB: mem,
        domInteractiveMs: nav ? Math.round(nav.domInteractive) : null,
        totalTransferKB: Math.round(totalTransfer / 1024),
        resourceCount: resources.length,
      };
    }
    """)

    # Repeated route navigation memory delta check
    js_heap_after_nav = page.evaluate("""
    () => performance.memory ? Math.round(performance.memory.usedJSHeapSize / (1024*1024) * 10) / 10 : null
    """)
    for r in ['/projects', '/units', '/virtual-tour', '/amenities', '/masterplan', '/']:
        page.goto(BASE + r, wait_until='networkidle')
        page.wait_for_timeout(200)
    js_heap_after_cycle = page.evaluate("""
    () => performance.memory ? Math.round(performance.memory.usedJSHeapSize / (1024*1024) * 10) / 10 : null
    """)

    ctx.close()
    return {
        'label': label,
        'viewport': f'{width}x{height}',
        'wallLoadMs': load_ms,
        **metrics,
        'heapBeforeCycleMB': js_heap_after_nav,
        'heapAfterCycleMB': js_heap_after_cycle,
    }

import sys
tag = sys.argv[1] if len(sys.argv) > 1 else 'v3_before'
out_path = f'/home/antigravity/cinematic-real-estate/reports/perf_profile_{tag}.json'

with sync_playwright() as p:
    browser = p.chromium.launch(
        args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
    )
    results = [
        profile_viewport(browser, 'desktop_home', 1440, 900, False),
        profile_viewport(browser, 'mobile_home', 390, 844, False),
        profile_viewport(browser, 'desktop_masterplan_3d', 1440, 900, True),
    ]
    browser.close()

with open(out_path, 'w') as f:
    json.dump({'tag': tag, 'note': 'Headless Chromium + SwiftShader software GL; lab comparison only', 'profiles': results}, f, indent=2)

print(json.dumps(results, indent=2))
