import os
from PIL import Image, ImageDraw

OUT_DIR = "public/icons"
os.makedirs(OUT_DIR, exist_ok=True)

BG = (14, 14, 13, 255)          # #0E0E0D basalt
BG_INNER = (18, 17, 15, 255)    # subtle dark matte depth
BRONZE = (184, 147, 90, 255)    # #B8935A aged bronze
BRONZE_SOFT = (184, 147, 90, 96)  # ~38% opacity outer frame
BRONZE_GLOW = (216, 188, 142, 42) # subtle champagne highlight border

def draw_maqam_icon(size: int, maskable: bool = False) -> Image.Image:
    ss = 4
    s = size * ss
    img = Image.new("RGBA", (s, s), BG)
    draw = ImageDraw.Draw(img, "RGBA")

    # Maskable safe zone scales the architectural mark down so nothing clips in circular masks
    scale = 0.62 if maskable else 0.78
    origin = (s * (1.0 - scale)) / 2.0
    unit = (s * scale) / 64.0

    def pt(x, y):
        return (origin + x * unit, origin + y * unit)

    # Subtle architectural inner plate
    p0 = pt(6, 6)
    p1 = pt(58, 58)
    draw.rectangle([p0, p1], fill=BG_INNER)

    # Outer hairline frame matching favicon.svg
    frame_w = max(1, round(1.5 * unit))
    draw.rectangle([pt(10, 10), pt(54, 54)], outline=BRONZE_SOFT, width=frame_w)

    # Subtle inner top highlight line
    draw.line([pt(10, 10), pt(54, 10)], fill=BRONZE_GLOW, width=max(1, round(1.0 * unit)))

    # MAQAM stepped cantilever monogram
    stroke_w = max(2, round(2.8 * unit))
    lines = [
        ((14, 44), (50, 44)),
        ((18, 34), (46, 34)),
        ((22, 24), (42, 24)),
        ((32, 13), (32, 45.4)),
    ]
    for a, b in lines:
        draw.line([pt(*a), pt(*b)], fill=BRONZE, width=stroke_w)

    # Small keystone square at apex
    kw = 1.8 * unit
    cx, cy = pt(32, 13)
    draw.rectangle([cx - kw, cy - kw, cx + kw, cy + kw], fill=BRONZE)

    return img.resize((size, size), Image.Resampling.LANCZOS)

targets = [
    ("favicon-32.png", 32, False),
    ("apple-touch-icon.png", 180, False),
    ("icon-192.png", 192, False),
    ("icon-512.png", 512, False),
    ("maskable-512.png", 512, True),
]

for filename, size, maskable in targets:
    icon = draw_maqam_icon(size, maskable=maskable)
    path = os.path.join(OUT_DIR, filename)
    icon.save(path, format="PNG", optimize=True)
    print(f"Generated {path} ({size}x{size}, maskable={maskable}, {os.path.getsize(path)} bytes)")
