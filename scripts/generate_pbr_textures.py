#!/usr/bin/env python3
"""Generate crisp seamless 1024x1024 PBR texture sets (albedo, normal, roughness) for MAQAM Blender model."""
import os
import numpy as np
from PIL import Image

OUT = "assets/models/textures"
os.makedirs(OUT, exist_ok=True)
SIZE = 512  # crisp yet mobile-friendly inside GLB


def fbm(h, w, freqs=(4, 8, 16, 32), seed=42):
    rng = np.random.default_rng(seed)
    acc = np.zeros((h, w), dtype=np.float32)
    amp = 1.0
    total = 0.0
    for f in freqs:
        grid = rng.random((f, f), dtype=np.float32)
        up = np.array(Image.fromarray((grid * 255).astype(np.uint8)).resize((w, h), Image.Resampling.BICUBIC), dtype=np.float32) / 255.0
        acc += up * amp
        total += amp
        amp *= 0.5
    return acc / total


def height_to_normal(height, strength=3.0):
    gy, gx = np.gradient(height.astype(np.float32))
    nx = -gx * strength
    ny = gy * strength
    nz = np.ones_like(nx)
    norm = np.sqrt(nx * nx + ny * ny + nz * nz) + 1e-6
    rgb = np.stack([(nx / norm * 0.5 + 0.5), (ny / norm * 0.5 + 0.5), (nz / norm * 0.5 + 0.5)], axis=-1)
    return (np.clip(rgb, 0, 1) * 255).astype(np.uint8)


def save_rgb(name, arr):
    Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), mode="RGB").save(os.path.join(OUT, name), optimize=True)


def save_gray(name, arr):
    Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), mode="L").save(os.path.join(OUT, name), optimize=True)


# 1. Roman Travertine (linear horizontal veining + ashlar course seams)
y = np.linspace(0, 1, SIZE, endpoint=False)[:, None]
x = np.linspace(0, 1, SIZE, endpoint=False)[None, :]
n1 = fbm(SIZE, SIZE, (4, 8, 16, 32), seed=1)
vein = np.sin((y * 28.0 + n1 * 3.2) * np.pi) * 0.5 + 0.5
vein2 = fbm(SIZE, SIZE, (8, 32, 64), seed=2)
h_trav = 0.55 * n1 + 0.30 * vein + 0.15 * vein2
# Ashlar horizontal seams + staggered vertical joints
row_id = np.floor(y * 6).astype(int)
row_f = (y * 6) % 1.0
col_f = ((x * 3) + (row_id % 2) * 0.5) % 1.0
joint = ((row_f < 0.025) | (col_f < 0.014)).astype(np.float32)
h_trav = h_trav * (1.0 - joint * 0.45)
base_trav = np.stack([
    210 + (h_trav - 0.5) * 38 - joint * 40,
    194 + (h_trav - 0.5) * 36 - joint * 38,
    170 + (h_trav - 0.5) * 32 - joint * 32,
], axis=-1)
save_rgb("travertine_albedo.png", base_trav)
save_rgb("travertine_normal.png", height_to_normal(h_trav, 4.5))
save_gray("travertine_roughness.png", 165 + (1.0 - h_trav) * 55)

# 2. Honed Charcoal Basalt
n_bas = fbm(SIZE, SIZE, (6, 12, 24, 48), seed=7)
speck = fbm(SIZE, SIZE, (32, 64, 128), seed=8)
h_bas = 0.65 * n_bas + 0.35 * speck
row_b = (y * 8) % 1.0
col_b = ((x * 4) + (np.floor(y * 8) % 2) * 0.5) % 1.0
jb = ((row_b < 0.02) | (col_b < 0.012)).astype(np.float32)
h_bas = h_bas * (1.0 - jb * 0.4)
base_bas = np.stack([
    46 + (h_bas - 0.5) * 26 - jb * 14,
    45 + (h_bas - 0.5) * 24 - jb * 14,
    43 + (h_bas - 0.5) * 22 - jb * 13,
], axis=-1)
save_rgb("basalt_albedo.png", base_bas)
save_rgb("basalt_normal.png", height_to_normal(h_bas, 5.5))
save_gray("basalt_roughness.png", 145 + (1.0 - h_bas) * 65)

# 3. Dry-stone retaining cliff wall
n_ds = fbm(SIZE, SIZE, (8, 16, 32), seed=11)
ry = (y * 10 + (n_ds - 0.5) * 0.35) % 1.0
rx = (x * 6 + np.floor(y * 10) * 0.37 + (n_ds - 0.5) * 0.25) % 1.0
mortar = ((ry < 0.11) | (rx < 0.07)).astype(np.float32)
stone_var = fbm(SIZE, SIZE, (6, 12), seed=15)
h_ds = np.where(mortar > 0.5, 0.22 * n_ds, 0.65 + 0.35 * n_ds)
base_ds = np.stack([
    98 + (stone_var - 0.5) * 52 - mortar * 48,
    88 + (stone_var - 0.5) * 44 - mortar * 44,
    74 + (stone_var - 0.5) * 38 - mortar * 38,
], axis=-1)
save_rgb("drystone_albedo.png", base_ds)
save_rgb("drystone_normal.png", height_to_normal(h_ds, 9.0))
save_gray("drystone_roughness.png", 215 + (mortar * 30))

# 4. Smoked Oak Timber
grain = np.sin((x * 38.0 + fbm(SIZE, SIZE, (4, 16, 32), seed=21) * 4.2) * np.pi) * 0.5 + 0.5
plank = ((x * 8) % 1.0 < 0.025).astype(np.float32)
h_oak = 0.7 * grain * (1.0 - plank * 0.6)
base_oak = np.stack([
    86 + (grain - 0.5) * 36 - plank * 30,
    62 + (grain - 0.5) * 28 - plank * 22,
    44 + (grain - 0.5) * 20 - plank * 16,
], axis=-1)
save_rgb("oak_albedo.png", base_oak)
save_rgb("oak_normal.png", height_to_normal(h_oak, 4.0))
save_gray("oak_roughness.png", 140 + (1.0 - grain) * 48)

# 5. Aged Brushed Bronze
brush = fbm(SIZE, SIZE, (4, 32, 64), seed=31)
streak = np.sin((x * 90 + brush * 1.4) * np.pi) * 0.5 + 0.5
h_br = 0.6 * brush + 0.4 * streak
base_br = np.stack([
    132 + (h_br - 0.5) * 28,
    102 + (h_br - 0.5) * 22,
    68 + (h_br - 0.5) * 16,
], axis=-1)
save_rgb("bronze_albedo.png", base_br)
save_rgb("bronze_normal.png", height_to_normal(h_br, 2.2))
save_gray("bronze_roughness.png", 78 + (1.0 - h_br) * 36)

# 6. Coastal Cliff Rock
n_rk = fbm(SIZE, SIZE, (6, 12, 24, 48), seed=41)
strata = np.sin((y * 18.0 + n_rk * 4.5) * np.pi) * 0.5 + 0.5
h_rk = 0.6 * n_rk + 0.4 * strata
base_rk = np.stack([
    68 + (h_rk - 0.5) * 42,
    63 + (h_rk - 0.5) * 36,
    56 + (h_rk - 0.5) * 30,
], axis=-1)
save_rgb("rock_albedo.png", base_rk)
save_rgb("rock_normal.png", height_to_normal(h_rk, 8.5))
save_gray("rock_roughness.png", 215 + (1.0 - h_rk) * 35)

# 7. Infinity Pool Water Normal Ripples
n_w1 = fbm(SIZE, SIZE, (8, 16, 32), seed=55)
n_w2 = np.sin((x * 18 + y * 10 + n_w1 * 2.5) * np.pi) * 0.5 + 0.5
h_w = 0.55 * n_w1 + 0.45 * n_w2
save_rgb("water_normal.png", height_to_normal(h_w, 1.8))

print("Generated PBR textures in", OUT)
