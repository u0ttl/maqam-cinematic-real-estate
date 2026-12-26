import os
import glob
from PIL import Image, ImageEnhance, ImageFilter

SRC_DIR = '/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/bd8bda38-612e-421c-8789-2510b3267a0d'
OUT_DIR = '/home/antigravity/cinematic-real-estate/public/images'
os.makedirs(OUT_DIR, exist_ok=True)

MAPPING = {
    'hero_golden_hour': 'hero-golden-hour',
    'hero_twilight_blue': 'hero-twilight-blue',
    'hero_dawn_aerial': 'hero-dawn-aerial',
    'ext_entrance_approach': 'ext-entrance-approach',
    'ext_light_terraces': 'ext-light-terraces',
    'ext_panorama_crown': 'ext-panorama-crown',
    'ext_pool_reflection_noon': 'ext-pool-noon',
    'ext_night_sanctuary': 'ext-night-sanctuary',
    'ext_cliff_profile': 'ext-cliff-profile',
    'int_living_gallery': 'int-living-gallery',
    'int_kitchen_dining': 'int-kitchen-dining',
    'int_master_suite': 'int-master-suite',
    'int_spa_bathroom': 'int-spa-bathroom',
}

def save_variants(im, base_name, max_w=1600, quality=84):
    w, h = im.size
    if w > max_w:
        nh = int(h * (max_w / w))
        full = im.resize((max_w, nh), Image.Resampling.LANCZOS)
    else:
        full = im
    full.save(os.path.join(OUT_DIR, f'{base_name}.webp'), 'WEBP', quality=quality, method=6)
    mw = 800
    if full.size[0] > mw:
        mh = int(full.size[1] * (mw / full.size[0]))
        mob = full.resize((mw, mh), Image.Resampling.LANCZOS)
        mob.save(os.path.join(OUT_DIR, f'{base_name}-800.webp'), 'WEBP', quality=80, method=6)
    else:
        full.save(os.path.join(OUT_DIR, f'{base_name}-800.webp'), 'WEBP', quality=80, method=6)
    print(f'Saved {base_name}.webp ({full.size[0]}x{full.size[1]})')

loaded = {}
for prefix, out_name in MAPPING.items():
    matches = sorted(glob.glob(os.path.join(SRC_DIR, f'{prefix}_*.jpg')))
    if not matches:
        print('MISSING:', prefix)
        continue
    im = Image.open(matches[-1]).convert('RGB')
    loaded[out_name] = im
    save_variants(im, out_name, max_w=1600, quality=85)

# Authentic cohesive material & architectural detail macro crops derived from master renders
def crop_detail(src_key, box_pct, out_name):
    im = loaded[src_key]
    w, h = im.size
    box = (int(box_pct[0]*w), int(box_pct[1]*h), int(box_pct[2]*w), int(box_pct[3]*h))
    cropped = im.crop(box)
    # Resize gently to editorial plate 960x720 (4:3)
    target = (960, 720)
    cw, ch = cropped.size
    tr = target[0] / target[1]
    cr = cw / ch
    if cr > tr:
        nw = int(ch * tr)
        left = (cw - nw) // 2
        cropped = cropped.crop((left, 0, left + nw, ch))
    else:
        nh = int(cw / tr)
        top = (ch - nh) // 2
        cropped = cropped.crop((0, top, cw, top + nh))
    cropped = cropped.resize(target, Image.Resampling.LANCZOS)
    cropped = ImageEnhance.Sharpness(cropped).enhance(1.12)
    cropped.save(os.path.join(OUT_DIR, f'{out_name}.webp'), 'WEBP', quality=86, method=6)
    print(f'Saved material/detail plate {out_name}.webp')

# 4 Tactile Material Plates cropped directly from the MAQAM building
crop_detail('hero-golden-hour', (0.10, 0.16, 0.44, 0.46), 'mat-travertine-detail')
crop_detail('hero-twilight-blue', (0.50, 0.22, 0.80, 0.56), 'mat-bronze-louvers')
crop_detail('ext-entrance-approach', (0.28, 0.44, 0.62, 0.86), 'mat-smoked-oak')
crop_detail('hero-twilight-blue', (0.30, 0.52, 0.66, 0.90), 'mat-basalt-water')

# Additional cohesive architectural vignettes / amenity plates
crop_detail('hero-dawn-aerial', (0.18, 0.28, 0.68, 0.82), 'amenity-estate-promenade')
crop_detail('ext-pool-noon', (0.04, 0.52, 0.96, 0.98), 'amenity-infinity-pool')
crop_detail('int-spa-bathroom', (0.06, 0.34, 0.72, 0.96), 'amenity-private-spa')
crop_detail('int-living-gallery', (0.02, 0.22, 0.56, 0.86), 'amenity-lounge-terrace')

print('Total webp files:', len(glob.glob(os.path.join(OUT_DIR, '*.webp'))))
