import os
from PIL import Image, ImageDraw, ImageFont

BG = (14, 14, 13, 255)            # #0E0E0D basalt
BG_INNER = (18, 17, 15, 255)
BRONZE = (184, 147, 90, 255)      # #B8935A aged bronze
BRONZE_SOFT = (184, 147, 90, 102)
CHAMPAGNE = (216, 188, 142, 230)


def draw_mark(draw: ImageDraw.ImageDraw, cx: float, cy: float, mark_size: float):
    unit = mark_size / 64.0
    ox = cx - mark_size / 2.0
    oy = cy - mark_size / 2.0

    def pt(x, y):
        return (ox + x * unit, oy + y * unit)

    frame_w = max(1, round(1.5 * unit))
    draw.rectangle([pt(10, 10), pt(54, 54)], outline=BRONZE_SOFT, width=frame_w)

    stroke_w = max(2, round(2.8 * unit))
    for a, b in [
        ((14, 44), (50, 44)),
        ((18, 34), (46, 34)),
        ((22, 24), (42, 24)),
        ((32, 13), (32, 45.4)),
    ]:
        draw.line([pt(*a), pt(*b)], fill=BRONZE, width=stroke_w)

    kw = 1.8 * unit
    kx, ky = pt(32, 13)
    draw.rectangle([kx - kw, ky - kw, kx + kw, ky + kw], fill=BRONZE)


def make_icon(size: int, round_mask: bool = False, foreground_only: bool = False) -> Image.Image:
    ss = 4
    s = size * ss
    if foreground_only:
        img = Image.new("RGBA", (s, s), (0, 0, 0, 0))
        draw = ImageDraw.Draw(img, "RGBA")
        draw_mark(draw, s / 2.0, s / 2.0, s * 0.56)
        return img.resize((size, size), Image.Resampling.LANCZOS)

    img = Image.new("RGBA", (s, s), BG)
    draw = ImageDraw.Draw(img, "RGBA")
    draw.rectangle([s * 0.06, s * 0.06, s * 0.94, s * 0.94], fill=BG_INNER)
    draw_mark(draw, s / 2.0, s / 2.0, s * 0.72)

    if round_mask:
        mask = Image.new("L", (s, s), 0)
        md = ImageDraw.Draw(mask)
        md.ellipse([0, 0, s - 1, s - 1], fill=255)
        out = Image.new("RGBA", (s, s), (0, 0, 0, 0))
        out.paste(img, (0, 0), mask)
        img = out

    return img.resize((size, size), Image.Resampling.LANCZOS)


def make_splash(w: int, h: int) -> Image.Image:
    img = Image.new("RGB", (w, h), BG[:3])
    draw = ImageDraw.Draw(img, "RGBA")
    min_dim = min(w, h)
    mark_size = max(110, int(min_dim * 0.24))
    draw_mark(draw, w / 2.0, h * 0.46, mark_size)

    # Subtle bronze hairline rule & Latin wordmark below mark
    rule_w = int(mark_size * 0.8)
    rule_y = int(h * 0.46 + mark_size * 0.62)
    draw.line(
        [(w / 2.0 - rule_w / 2.0, rule_y), (w / 2.0 + rule_w / 2.0, rule_y)],
        fill=(184, 147, 90, 90),
        width=max(1, int(min_dim * 0.0025)),
    )
    font_size = max(18, int(min_dim * 0.048))
    font = None
    for candidate in [
        "/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSerif-Regular.ttf",
    ]:
        if os.path.exists(candidate):
            font = ImageFont.truetype(candidate, font_size)
            break
    if font is None:
        font = ImageFont.load_default()
    label = "M A Q A M"
    bbox = draw.textbbox((0, 0), label, font=font)
    tw = bbox[2] - bbox[0]
    draw.text((w / 2.0 - tw / 2.0, rule_y + int(font_size * 0.7)), label, font=font, fill=CHAMPAGNE)
    return img


def generate_android():
    res = "android/app/src/main/res"
    if not os.path.isdir(res):
        print("Skipping Android assets (folder missing)")
        return

    densities = {
        "mdpi": (48, 108),
        "hdpi": (72, 162),
        "xhdpi": (96, 216),
        "xxhdpi": (144, 324),
        "xxxhdpi": (192, 432),
    }
    for d, (legacy, adaptive) in densities.items():
        d_dir = os.path.join(res, f"mipmap-{d}")
        os.makedirs(d_dir, exist_ok=True)
        make_icon(legacy, round_mask=False).save(os.path.join(d_dir, "ic_launcher.png"), optimize=True)
        make_icon(legacy, round_mask=True).save(os.path.join(d_dir, "ic_launcher_round.png"), optimize=True)
        make_icon(adaptive, foreground_only=True).save(os.path.join(d_dir, "ic_launcher_foreground.png"), optimize=True)

    # Update adaptive icon background color to MAQAM basalt #0E0E0D
    bg_xml = os.path.join(res, "values", "ic_launcher_background.xml")
    os.makedirs(os.path.dirname(bg_xml), exist_ok=True)
    with open(bg_xml, "w", encoding="utf-8") as f:
        f.write(
            '<?xml version="1.0" encoding="utf-8"?>\n'
            "<resources>\n"
            '    <color name="ic_launcher_background">#0E0E0D</color>\n'
            "</resources>\n"
        )

    splashes = {
        "drawable": (480, 320),
        "drawable-port-mdpi": (320, 480),
        "drawable-port-hdpi": (480, 800),
        "drawable-port-xhdpi": (720, 1280),
        "drawable-port-xxhdpi": (960, 1600),
        "drawable-port-xxxhdpi": (1280, 1920),
        "drawable-land-mdpi": (480, 320),
        "drawable-land-hdpi": (800, 480),
        "drawable-land-xhdpi": (1280, 720),
        "drawable-land-xxhdpi": (1600, 960),
        "drawable-land-xxxhdpi": (1920, 1280),
    }
    for folder, (w, h) in splashes.items():
        s_dir = os.path.join(res, folder)
        os.makedirs(s_dir, exist_ok=True)
        make_splash(w, h).save(os.path.join(s_dir, "splash.png"), optimize=True)

    print("Generated Android launcher icons (legacy, round, adaptive) & splash screens")


def generate_ios():
    assets = "ios/App/App/Assets.xcassets"
    if not os.path.isdir(assets):
        print("Skipping iOS assets (folder missing)")
        return

    icon_dir = os.path.join(assets, "AppIcon.appiconset")
    if os.path.isdir(icon_dir):
        # iOS requires RGB (no alpha channel) for App Store icons
        icon_1024 = make_icon(1024).convert("RGB")
        icon_1024.save(os.path.join(icon_dir, "AppIcon-512@2x.png"), optimize=True)

    splash_dir = os.path.join(assets, "Splash.imageset")
    if os.path.isdir(splash_dir):
        splash = make_splash(2732, 2732)
        for name in [
            "splash-2732x2732.png",
            "splash-2732x2732-1.png",
            "splash-2732x2732-2.png",
        ]:
            splash.save(os.path.join(splash_dir, name), optimize=True)

    print("Generated iOS AppIcon (1024x1024 RGB) & Splash imageset (2732x2732)")


if __name__ == "__main__":
    generate_android()
    generate_ios()
