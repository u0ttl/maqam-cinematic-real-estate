import os
import shutil
from PIL import Image, ImageDraw, ImageFont

OUT = "store-assets/google-play"
os.makedirs(OUT, exist_ok=True)

# Copy official 512x512 icon
if os.path.exists("public/icons/icon-512.png"):
    shutil.copy2("public/icons/icon-512.png", os.path.join(OUT, "icon-512.png"))

# Build Google Play Feature Graphic (1024x500)
W, H = 1024, 500
hero_path = "public/images/hero-golden-hour.webp"
base = Image.open(hero_path).convert("RGBA")
# Cover-fit crop
bw, bh = base.size
scale = max(W / bw, H / bh)
nw, nh = int(bw * scale), int(bh * scale)
base = base.resize((nw, nh), Image.Resampling.LANCZOS)
left = (nw - W) // 2
top = (nh - H) // 2
canvas = base.crop((left, top, left + W, top + H))

# Architectural dark basalt gradient scrim on the left side
overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
od = ImageDraw.Draw(overlay)
for x in range(W):
    t = max(0.0, min(1.0, 1.0 - (x / (W * 0.78))))
    alpha = int(230 * (t ** 1.15) + 32)
    od.line([(x, 0), (x, H)], fill=(14, 14, 13, min(245, alpha)))
# Top & bottom subtle hairline bands
od.rectangle([0, 0, W, 3], fill=(184, 147, 90, 190))
od.rectangle([0, H - 3, W, H], fill=(184, 147, 90, 130))
canvas = Image.alpha_composite(canvas, overlay)

# Embed MAQAM architectural mark on left
draw = ImageDraw.Draw(canvas, "RGBA")
mark_path = "public/icons/icon-192.png"
if os.path.exists(mark_path):
    mark = Image.open(mark_path).convert("RGBA").resize((76, 76), Image.Resampling.LANCZOS)
    canvas.paste(mark, (68, 128), mark)

serif = None
sans = None
for p in [
    "/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf",
    "/usr/share/fonts/truetype/liberation/LiberationSerif-Regular.ttf",
]:
    if os.path.exists(p):
        serif = ImageFont.truetype(p, 74)
        break
for p in [
    "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
]:
    if os.path.exists(p):
        sans = ImageFont.truetype(p, 24)
        small = ImageFont.truetype(p, 17)
        break

if serif is None:
    serif = ImageFont.load_default()
if sans is None:
    sans = ImageFont.load_default()
    small = sans

draw.text((68, 224), "MAQAM", font=serif, fill=(243, 239, 232, 255))
draw.line([(68, 314), (240, 314)], fill=(184, 147, 90, 220), width=2)
draw.text((68, 330), "Cinematic Architectural Real Estate", font=sans, fill=(216, 188, 142, 245))
draw.text((68, 372), "Interactive 3D  ·  RTL/LTR  ·  Conceptual Showcase", font=small, fill=(198, 191, 178, 220))

out_fg = os.path.join(OUT, "feature-graphic-1024x500.png")
canvas.convert("RGB").save(out_fg, format="PNG", optimize=True)
print(f"Generated {out_fg} ({os.path.getsize(out_fg)} bytes)")
