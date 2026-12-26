#!/usr/bin/env bash
set -euo pipefail
TAG="${1:-v3_before}"
OUT_DIR="/home/antigravity/cinematic-real-estate/reports/lh_${TAG}"
mkdir -p "$OUT_DIR"

for MODE in desktop mobile; do
  FLAG=""
  if [ "$MODE" = "desktop" ]; then FLAG="--preset=desktop"; fi
  for i in 1 2 3; do
    timeout 90 npx --yes lighthouse http://127.0.0.1:3001 \
      --chrome-flags="--headless=new --no-sandbox --disable-gpu" \
      --only-categories=performance,accessibility,best-practices,seo \
      --output=json --output-path="${OUT_DIR}/${MODE}_run${i}.json" \
      $FLAG --quiet >/dev/null 2>&1 || echo "Run ${MODE}#${i} failed"
  done
done

python3 - "$OUT_DIR" "$TAG" <<'EOF'
import json, os, statistics, sys
out_dir, tag = sys.argv[1], sys.argv[2]
summary = {'tag': tag, 'modes': {}}
for mode in ['desktop', 'mobile']:
    runs = []
    for i in (1, 2, 3):
        p = os.path.join(out_dir, f'{mode}_run{i}.json')
        if os.path.exists(p) and os.path.getsize(p) > 200:
            d = json.load(open(p))
            aud = d.get('audits', {})
            runs.append({
                'perf': round((d['categories']['performance']['score'] or 0) * 100),
                'a11y': round((d['categories']['accessibility']['score'] or 0) * 100),
                'bp': round((d['categories']['best-practices']['score'] or 0) * 100),
                'seo': round((d['categories']['seo']['score'] or 0) * 100),
                'fcp_ms': round(aud.get('first-contentful-paint', {}).get('numericValue', 0)),
                'lcp_ms': round(aud.get('largest-contentful-paint', {}).get('numericValue', 0)),
                'cls': round(aud.get('cumulative-layout-shift', {}).get('numericValue', 0), 4),
                'tbt_ms': round(aud.get('total-blocking-time', {}).get('numericValue', 0)),
            })
    if runs:
        summary['modes'][mode] = {
            'runs': runs,
            'median': {k: statistics.median(r[k] for r in runs) for k in runs[0].keys()}
        }
with open(os.path.join(out_dir, 'summary.json'), 'w') as f:
    json.dump(summary, f, indent=2)
print(json.dumps(summary, indent=2))
EOF
