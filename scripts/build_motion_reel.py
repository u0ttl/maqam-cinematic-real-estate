"""
Generates a smooth 12-second H.264 MP4 architectural motion reel from our
cohesive MAQAM renders using slow Ken Burns dolly + cosine cross-fades.
Uses pure Pillow + PyAV (no numpy required).
Explicitly labeled inside the UI as a photographic architectural motion reel
(NOT live-action drone footage).
"""
import os, math
import av
from PIL import Image

OUT = '/home/antigravity/cinematic-real-estate/public/videos/maqam-motion-reel.mp4'
IMG_DIR = '/home/antigravity/cinematic-real-estate/public/images'
os.makedirs(os.path.dirname(OUT), exist_ok=True)

W, H = 1280, 720
FPS = 24
SHOTS = [
    ('hero-golden-hour.webp', 1.00, 1.09, 0.0, -0.02),
    ('ext-cliff-profile.webp', 1.08, 1.00, -0.02, 0.01),
    ('ext-entrance-approach.webp', 1.00, 1.08, 0.02, -0.01),
    ('int-living-gallery.webp', 1.07, 1.00, 0.0, 0.02),
    ('hero-twilight-blue.webp', 1.00, 1.08, -0.015, -0.015),
]
SHOT_SEC = 2.8
FADE_SEC = 0.6
shot_frames = int(SHOT_SEC * FPS)
fade_frames = int(FADE_SEC * FPS)

loaded = []
for name, z0, z1, px, py in SHOTS:
    im = Image.open(os.path.join(IMG_DIR, name)).convert('RGB')
    tw, th = int(W * 1.14), int(H * 1.14)
    im = im.resize((tw, th), Image.Resampling.LANCZOS)
    loaded.append((im, z0, z1, px, py))

def render_shot_frame(im, t, z0, z1, px, py):
    s = t * t * (3 - 2 * t)
    z = z0 + (z1 - z0) * s
    cw = im.width / z
    ch = cw * (H / W)
    if ch > im.height:
        ch = im.height / z
        cw = ch * (W / H)
    cx = im.width / 2 + px * im.width * s
    cy = im.height / 2 + py * im.height * s
    x0 = max(0, min(im.width - cw, cx - cw / 2))
    y0 = max(0, min(im.height - ch, cy - ch / 2))
    return im.crop((x0, y0, x0 + cw, y0 + ch)).resize((W, H), Image.Resampling.BILINEAR)

container = av.open(OUT, mode='w', options={'movflags': 'faststart'})
stream = container.add_stream('libx264', rate=FPS)
stream.width = W
stream.height = H
stream.pix_fmt = 'yuv420p'
stream.options = {'crf': '26', 'preset': 'medium'}

for i, (im, z0, z1, px, py) in enumerate(loaded):
    start_f = fade_frames if i > 0 else 0
    for f in range(start_f, shot_frames):
        t = f / max(1, shot_frames - 1)
        frame_img = render_shot_frame(im, t, z0, z1, px, py)
        if i < len(loaded) - 1 and f >= shot_frames - fade_frames:
            alpha = (f - (shot_frames - fade_frames)) / fade_frames
            alpha = 0.5 - 0.5 * math.cos(alpha * math.pi)
            nim, nz0, nz1, npx, npy = loaded[i + 1]
            nt = (f - (shot_frames - fade_frames)) / max(1, shot_frames - 1)
            next_img = render_shot_frame(nim, nt, nz0, nz1, npx, npy)
            frame_img = Image.blend(frame_img, next_img, alpha)
        vf = av.VideoFrame.from_image(frame_img)
        for packet in stream.encode(vf):
            container.mux(packet)

for packet in stream.encode():
    container.mux(packet)
container.close()
print('Encoded MP4 OK:', OUT, os.path.getsize(OUT) // 1024, 'KB')
