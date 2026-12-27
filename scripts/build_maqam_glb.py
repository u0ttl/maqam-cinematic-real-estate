"""
MAQAM V5.1 — Custom Architectural Blender Model Builder
Generates:
  - assets/models/maqam-estate.blend  (Full editable source)
  - assets/models/maqam-estate.glb    (Embedded PBR textures, named floor/zone hierarchy for Filament)
  - reports/blender_renders/*.png     (Cycles verification renders)
"""
import math
import os
import random
import bpy
import bmesh
from mathutils import Vector, Matrix

ROOT = os.path.abspath(".")
TEX_DIR = os.path.join(ROOT, "assets", "models", "textures")
OUT_BLEND = os.path.join(ROOT, "assets", "models", "maqam-estate.blend")
OUT_GLB = os.path.join(ROOT, "assets", "models", "maqam-estate.glb")
RENDER_DIR = os.path.join(ROOT, "reports", "blender_renders")
os.makedirs(RENDER_DIR, exist_ok=True)
os.makedirs(os.path.dirname(OUT_GLB), exist_ok=True)

# Clean scene
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.unit_settings.system = 'METRIC'

# Helper: create named collection
def make_collection(name, parent=None):
    col = bpy.data.collections.new(name)
    if parent is None:
        scene.collection.children.link(col)
    else:
        parent.children.link(col)
    return col

COL_ROOT = make_collection("MAQAM_ESTATE")

def link_obj(obj, col):
    for c in list(obj.users_collection):
        c.objects.unlink(obj)
    col.objects.link(obj)
    return obj

# Helper: make group Empty for Filament node transforms (exploded floors / selection)
def make_group(name, location=(0, 0, 0)):
    empty = bpy.data.objects.new(name, None)
    empty.location = location
    COL_ROOT.objects.link(empty)
    return empty

# PBR Material Builder (glTF 2.0 compliant Principled BSDF)
def load_image(filename, colorspace='sRGB'):
    path = os.path.join(TEX_DIR, filename)
    img = bpy.data.images.load(path, check_existing=True)
    img.colorspace_settings.name = colorspace
    try:
        img.pack()
    except Exception:
        pass
    return img

def make_pbr_mat(name, albedo_file=None, normal_file=None, roughness_file=None,
                 base_color=(0.75, 0.72, 0.66, 1.0), metallic=0.0, roughness=0.65,
                 alpha=1.0, emission_color=None, emission_strength=0.0, uv_scale=1.0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    bsdf.inputs["Base Color"].default_value = base_color
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Alpha"].default_value = alpha

    tex_coord = nt.nodes.new("ShaderNodeTexCoord")
    mapping = nt.nodes.new("ShaderNodeMapping")
    mapping.inputs["Scale"].default_value = (uv_scale, uv_scale, 1.0)
    nt.links.new(tex_coord.outputs["UV"], mapping.inputs["Vector"])

    if albedo_file and os.path.exists(os.path.join(TEX_DIR, albedo_file)):
        tex = nt.nodes.new("ShaderNodeTexImage")
        tex.image = load_image(albedo_file, 'sRGB')
        nt.links.new(mapping.outputs["Vector"], tex.inputs["Vector"])
        nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])

    if roughness_file and os.path.exists(os.path.join(TEX_DIR, roughness_file)):
        tex_r = nt.nodes.new("ShaderNodeTexImage")
        tex_r.image = load_image(roughness_file, 'Non-Color')
        nt.links.new(mapping.outputs["Vector"], tex_r.inputs["Vector"])
        nt.links.new(tex_r.outputs["Color"], bsdf.inputs["Roughness"])

    if normal_file and os.path.exists(os.path.join(TEX_DIR, normal_file)):
        tex_n = nt.nodes.new("ShaderNodeTexImage")
        tex_n.image = load_image(normal_file, 'Non-Color')
        nmap = nt.nodes.new("ShaderNodeNormalMap")
        nmap.inputs["Strength"].default_value = 0.85
        nt.links.new(mapping.outputs["Vector"], tex_n.inputs["Vector"])
        nt.links.new(tex_n.outputs["Color"], nmap.inputs["Color"])
        nt.links.new(nmap.outputs["Normal"], bsdf.inputs["Normal"])

    if emission_color is not None:
        bsdf.inputs["Emission Color"].default_value = (*emission_color, 1.0)
        bsdf.inputs["Emission Strength"].default_value = emission_strength

    if alpha < 1.0:
        mat.blend_method = 'BLEND'
        try:
            mat.shadow_method = 'NONE'
        except Exception:
            pass
    return mat

MAT_TRAVERTINE = make_pbr_mat("Mat_Travertine", "travertine_albedo.png", "travertine_normal.png", "travertine_roughness.png", uv_scale=0.35)
MAT_BASALT = make_pbr_mat("Mat_Basalt", "basalt_albedo.png", "basalt_normal.png", "basalt_roughness.png", uv_scale=0.35)
MAT_DRYSTONE = make_pbr_mat("Mat_DryStone", "drystone_albedo.png", "drystone_normal.png", "drystone_roughness.png", uv_scale=0.45)
MAT_OAK = make_pbr_mat("Mat_SmokedOak", "oak_albedo.png", "oak_normal.png", "oak_roughness.png", uv_scale=0.6)
MAT_BRONZE = make_pbr_mat("Mat_AgedBronze", "bronze_albedo.png", "bronze_normal.png", "bronze_roughness.png", metallic=0.88, uv_scale=1.0)
MAT_ROCK = make_pbr_mat("Mat_CliffRock", "rock_albedo.png", "rock_normal.png", "rock_roughness.png", uv_scale=0.14)
MAT_GLASS = make_pbr_mat("Mat_ArchGlass", base_color=(0.06, 0.08, 0.10, 1.0), metallic=0.35, roughness=0.06, alpha=0.52)
MAT_BALUSTRADE = make_pbr_mat("Mat_Balustrade", base_color=(0.24, 0.34, 0.38, 1.0), metallic=0.18, roughness=0.07, alpha=0.30)
MAT_POOL_WATER = make_pbr_mat("Mat_PoolWater", normal_file="water_normal.png", base_color=(0.04, 0.21, 0.27, 1.0), metallic=0.22, roughness=0.04, alpha=0.90, uv_scale=0.35)
MAT_OCEAN = make_pbr_mat("Mat_Ocean", normal_file="water_normal.png", base_color=(0.03, 0.11, 0.17, 1.0), metallic=0.28, roughness=0.10, uv_scale=0.08)
MAT_GRAVEL = make_pbr_mat("Mat_Gravel", base_color=(0.24, 0.22, 0.19, 1.0), roughness=0.94)
MAT_OLIVE_BARK = make_pbr_mat("Mat_OliveBark", base_color=(0.14, 0.11, 0.08, 1.0), roughness=0.95)
MAT_OLIVE_LEAF = make_pbr_mat("Mat_OliveLeaf", base_color=(0.13, 0.18, 0.11, 1.0), roughness=0.76)
MAT_SHRUB = make_pbr_mat("Mat_Shrub", base_color=(0.16, 0.19, 0.11, 1.0), roughness=0.86)
MAT_INTERIOR_GLOW = make_pbr_mat("Mat_InteriorGlow", base_color=(0.98, 0.72, 0.38, 1.0), roughness=0.45, emission_color=(1.0, 0.70, 0.34), emission_strength=1.8)
MAT_BOLLARD_GLOW = make_pbr_mat("Mat_BollardGlow", base_color=(1.0, 0.80, 0.48, 1.0), roughness=0.2, emission_color=(1.0, 0.74, 0.38), emission_strength=4.5)
MAT_LINEN = make_pbr_mat("Mat_Linen", base_color=(0.64, 0.59, 0.52, 1.0), roughness=0.88)

# Fast box-projected UV helper for architectural meshes
def box_uv(mesh):
    bm = bmesh.new()
    bm.from_mesh(mesh)
    uv_layer = bm.loops.layers.uv.verify()
    for face in bm.faces:
        n = face.normal
        ax, ay, az = abs(n.x), abs(n.y), abs(n.z)
        for loop in face.loops:
            co = loop.vert.co
            if az >= ax and az >= ay:
                loop[uv_layer].uv = (co.x, co.y)
            elif ax >= ay:
                loop[uv_layer].uv = (co.y, co.z)
            else:
                loop[uv_layer].uv = (co.x, co.z)
    bm.to_mesh(mesh)
    bm.free()

# Architectural primitive helpers
def add_box(name, center, size, mat, parent=None, bevel=0.04, rot=(0, 0, 0)):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0, matrix=Matrix.Diagonal((size[0], size[1], size[2], 1.0)))
    if bevel > 0.0:
        bmesh.ops.bevel(bm, geom=list(bm.edges), offset=min(bevel, min(size) * 0.18), segments=2, affect='EDGES', clamp_overlap=True)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    box_uv(mesh)
    obj = bpy.data.objects.new(name, mesh)
    obj.location = center
    obj.rotation_euler = rot
    obj.data.materials.append(mat)
    link_obj(obj, COL_ROOT)
    if parent:
        obj.parent = parent
    return obj

def add_louvers(prefix, x0, x1, y, z0, z1, count, mat, parent, depth=0.18, thick=0.045, along_x=True):
    bm = bmesh.new()
    for i in range(count):
        t = i / max(1, count - 1)
        if along_x:
            cx = x0 + (x1 - x0) * t
            cy = y
            sx, sy = thick, depth
        else:
            cx = y
            cy = x0 + (x1 - x0) * t
            sx, sy = depth, thick
        cz = (z0 + z1) * 0.5
        sz = z1 - z0
        m = Matrix.Translation((cx, cy, cz)) @ Matrix.Diagonal((sx, sy, sz, 1.0))
        bmesh.ops.create_cube(bm, size=1.0, matrix=m)
    mesh = bpy.data.meshes.new(prefix)
    bm.to_mesh(mesh)
    bm.free()
    box_uv(mesh)
    obj = bpy.data.objects.new(prefix, mesh)
    obj.data.materials.append(mat)
    link_obj(obj, COL_ROOT)
    obj.parent = parent
    return obj

def add_pergola(prefix, center, w, d, z_top, h_cols, slats, parent):
    cx, cy = center
    # Columns
    for sx in (-w * 0.46, w * 0.46):
        for sy in (-d * 0.44, d * 0.44):
            add_box(f"{prefix}_col", (cx + sx, cy + sy, z_top - h_cols * 0.5), (0.16, 0.16, h_cols), MAT_BRONZE, parent, bevel=0.015)
    # Perimeter beams
    add_box(f"{prefix}_bf", (cx, cy - d * 0.46, z_top), (w, 0.18, 0.24), MAT_BRONZE, parent, bevel=0.02)
    add_box(f"{prefix}_bb", (cx, cy + d * 0.46, z_top), (w, 0.18, 0.24), MAT_BRONZE, parent, bevel=0.02)
    add_box(f"{prefix}_bl", (cx - w * 0.48, cy, z_top), (0.18, d, 0.24), MAT_BRONZE, parent, bevel=0.02)
    add_box(f"{prefix}_br", (cx + w * 0.48, cy, z_top), (0.18, d, 0.24), MAT_BRONZE, parent, bevel=0.02)
    # Timber slats
    bm = bmesh.new()
    for i in range(slats):
        t = (i + 0.5) / slats
        sx = cx - w * 0.45 + (w * 0.90) * t
        m = Matrix.Translation((sx, cy, z_top + 0.06)) @ Matrix.Diagonal((0.08, d * 0.92, 0.14, 1.0))
        bmesh.ops.create_cube(bm, size=1.0, matrix=m)
    mesh = bpy.data.meshes.new(f"{prefix}_slats")
    bm.to_mesh(mesh)
    bm.free()
    box_uv(mesh)
    obj = bpy.data.objects.new(f"{prefix}_slats", mesh)
    obj.data.materials.append(MAT_OAK)
    link_obj(obj, COL_ROOT)
    obj.parent = parent

def add_stairs(prefix, start, step_count, width, step_depth, step_rise, mat, parent, axis='y', dir_sign=1):
    bm = bmesh.new()
    for i in range(step_count):
        if axis == 'y':
            cx = start[0]
            cy = start[1] + i * step_depth * dir_sign
            sx, sy = width, step_depth * 1.05
        else:
            cx = start[0] + i * step_depth * dir_sign
            cy = start[1]
            sx, sy = step_depth * 1.05, width
        cz = start[2] + (i + 0.5) * step_rise
        m = Matrix.Translation((cx, cy, cz)) @ Matrix.Diagonal((sx, sy, step_rise * 1.05, 1.0))
        bmesh.ops.create_cube(bm, size=1.0, matrix=m)
    mesh = bpy.data.meshes.new(prefix)
    bm.to_mesh(mesh)
    bm.free()
    box_uv(mesh)
    obj = bpy.data.objects.new(prefix, mesh)
    obj.data.materials.append(mat)
    link_obj(obj, COL_ROOT)
    obj.parent = parent

def add_balustrade(prefix, x0, x1, y, z_base, height, parent, along_x=True):
    length = abs(x1 - x0)
    mid = (x0 + x1) * 0.5
    if along_x:
        add_box(f"{prefix}_gl", (mid, y, z_base + height * 0.5), (length, 0.04, height), MAT_BALUSTRADE, parent, bevel=0.0)
        add_box(f"{prefix}_rail", (mid, y, z_base + height + 0.025), (length, 0.06, 0.04), MAT_BRONZE, parent, bevel=0.008)
        add_box(f"{prefix}_shoe", (mid, y, z_base + 0.04), (length, 0.07, 0.08), MAT_BRONZE, parent, bevel=0.008)
    else:
        add_box(f"{prefix}_gl", (y, mid, z_base + height * 0.5), (0.04, length, height), MAT_BALUSTRADE, parent, bevel=0.0)
        add_box(f"{prefix}_rail", (y, mid, z_base + height + 0.025), (0.06, length, 0.04), MAT_BRONZE, parent, bevel=0.008)
        add_box(f"{prefix}_shoe", (y, mid, z_base + 0.04), (0.07, length, 0.08), MAT_BRONZE, parent, bevel=0.008)

def add_curtain_wall(prefix, x0, x1, y, z0, z1, panels, parent, along_x=True):
    length = abs(x1 - x0)
    mid = (x0 + x1) * 0.5
    h = z1 - z0
    zc = (z0 + z1) * 0.5
    if along_x:
        add_box(f"{prefix}_glass", (mid, y, zc), (length, 0.06, h), MAT_GLASS, parent, bevel=0.0)
        add_box(f"{prefix}_ft", (mid, y, z1 - 0.05), (length, 0.14, 0.10), MAT_BRONZE, parent, bevel=0.01)
        add_box(f"{prefix}_fb", (mid, y, z0 + 0.05), (length, 0.14, 0.10), MAT_BRONZE, parent, bevel=0.01)
    else:
        add_box(f"{prefix}_glass", (y, mid, zc), (0.06, length, h), MAT_GLASS, parent, bevel=0.0)
        add_box(f"{prefix}_ft", (y, mid, z1 - 0.05), (0.14, length, 0.10), MAT_BRONZE, parent, bevel=0.01)
        add_box(f"{prefix}_fb", (y, mid, z0 + 0.05), (0.14, length, 0.10), MAT_BRONZE, parent, bevel=0.01)
    add_louvers(f"{prefix}_mul", x0, x1, y, z0, z1, panels + 1, MAT_BRONZE, parent, depth=0.14, thick=0.065, along_x=along_x)

def add_sofa_set(prefix, cx, cy, z, parent):
    add_box(f"{prefix}_base", (cx, cy, z + 0.22), (2.4, 0.95, 0.44), MAT_OAK, parent, bevel=0.04)
    add_box(f"{prefix}_cush", (cx, cy, z + 0.52), (2.25, 0.85, 0.18), MAT_LINEN, parent, bevel=0.05)
    add_box(f"{prefix}_back", (cx, cy + 0.36, z + 0.72), (2.25, 0.18, 0.38), MAT_LINEN, parent, bevel=0.05)
    add_box(f"{prefix}_tbl", (cx, cy - 1.05, z + 0.20), (1.35, 0.75, 0.38), MAT_TRAVERTINE, parent, bevel=0.03)

def add_lounger(prefix, cx, cy, z, parent, rot_z=0.0):
    add_box(f"{prefix}_fr", (cx, cy, z + 0.18), (0.78, 1.95, 0.14), MAT_OAK, parent, bevel=0.02, rot=(0, 0, rot_z))
    add_box(f"{prefix}_pad", (cx, cy, z + 0.28), (0.72, 1.85, 0.10), MAT_LINEN, parent, bevel=0.03, rot=(0, 0, rot_z))

# ==============================================================================
# 1. SCULPTED COASTAL BASALT CLIFF TERRAIN & OCEAN
# ==============================================================================
G_TERRAIN = make_group("terrain_cliff")

def cliff_height(x, y):
    # Main ridge runs back-left to upper-right; drop cleanly below both infinity pools
    if y < -5.2 and -17.0 < x < 12.5:
        drop = (-5.2 - y)
        return max(-4.8, -1.6 - drop * 0.65 + 0.18 * math.sin(x * 0.55) + 0.14 * math.cos(y * 0.8))
    base = 0.0
    if y < -5.8:
        drop = (-5.8 - y)
        base = -drop * 0.95 - 0.18 * math.sin(x * 0.45) - 0.12 * math.cos(y * 0.7)
    elif y < 4.0:
        base = (y + 5.8) * 0.22
    else:
        base = 2.15 + (y - 4.0) * 0.38
    if x > 5.0:
        base += min(2.4, (x - 5.0) * 0.18)
    edge_dist = max(0.0, abs(x) - 21.0)
    base -= edge_dist * 0.55
    dist_flat = 0.06 if (-15.5 < x < 16.5 and -4.5 < y < 14.5) else 1.0
    rock = (
        math.sin(x * 0.37 + y * 0.21) * 0.55 +
        math.cos(x * 0.79 - y * 0.63) * 0.32 +
        math.sin(x * 1.6 + y * 1.1) * 0.16
    ) * dist_flat
    return max(-4.8, base + rock)

def build_terrain():
    bm = bmesh.new()
    nx, ny = 64, 52
    x0, x1 = -28.0, 28.0
    y0, y1 = -19.0, 22.0
    verts = []
    for j in range(ny):
        row = []
        y = y0 + (y1 - y0) * j / (ny - 1)
        for i in range(nx):
            x = x0 + (x1 - x0) * i / (nx - 1)
            z = cliff_height(x, y)
            row.append(bm.verts.new((x, y, z)))
        verts.append(row)
    for j in range(ny - 1):
        for i in range(nx - 1):
            bm.faces.new((verts[j][i], verts[j][i + 1], verts[j + 1][i + 1], verts[j + 1][i]))
    mesh = bpy.data.meshes.new("CliffTerrain")
    bm.to_mesh(mesh)
    bm.free()
    box_uv(mesh)
    obj = bpy.data.objects.new("CliffTerrain", mesh)
    obj.data.materials.append(MAT_ROCK)
    link_obj(obj, COL_ROOT)
    obj.parent = G_TERRAIN
    for p in obj.data.polygons:
        p.use_smooth = True

build_terrain()

# Ocean slab
G_OCEAN = make_group("ocean_water")
add_box("OceanSurface", (0.0, -2.0, -3.55), (120.0, 90.0, 0.25), MAT_OCEAN, G_OCEAN, bevel=0.0)

# Dry-stone terraced retaining walls matching hero-golden-hour.webp
add_box("RetainWall_Left1", (-12.5, -5.0, 0.25), (9.0, 0.9, 2.3), MAT_DRYSTONE, G_TERRAIN, bevel=0.06)
add_box("RetainWall_Left2", (-14.2, -2.2, 1.35), (7.5, 0.85, 1.8), MAT_DRYSTONE, G_TERRAIN, bevel=0.06)
add_box("RetainWall_Center", (-1.5, -5.4, 0.15), (15.5, 0.95, 2.4), MAT_DRYSTONE, G_TERRAIN, bevel=0.06)
add_box("RetainWall_Right", (11.5, -4.4, 0.65), (12.0, 0.9, 2.8), MAT_DRYSTONE, G_TERRAIN, bevel=0.06)
add_box("RetainWall_Mid", (2.0, 4.2, 2.65), (22.0, 0.8, 1.6), MAT_DRYSTONE, G_TERRAIN, bevel=0.05)

# Main stepped stone promenade stairs & bollard lights
add_stairs("MainStair_West", (-13.0, -4.6, 0.15), 10, 2.0, 0.48, 0.19, MAT_TRAVERTINE, G_TERRAIN, axis='y', dir_sign=1)
add_stairs("MainStair_Center", (-1.2, -0.8, 1.15), 9, 2.6, 0.48, 0.18, MAT_TRAVERTINE, G_TERRAIN, axis='y', dir_sign=1)
for bx, by, bz in [(-14.2, -4.2, 1.0), (-14.2, -2.0, 1.6), (-2.6, -1.2, 1.3), (0.2, 1.6, 2.2), (3.8, -1.6, 1.3), (-7.5, -4.5, 1.2), (8.2, -3.2, 1.4), (11.8, 1.2, 2.9)]:
    add_box("BollardPost", (bx, by, bz + 0.30), (0.12, 0.12, 0.60), MAT_BRONZE, G_TERRAIN, bevel=0.015)
    add_box("BollardLamp", (bx, by, bz + 0.56), (0.10, 0.10, 0.12), MAT_BOLLARD_GLOW, G_TERRAIN, bevel=0.01)

# ==============================================================================
# 2. INFINITY MIRROR POOLS (Curved Cliff-Edge Hero Pool + Courtyard Pool)
# ==============================================================================
G_POOLS = make_group("pools_infinity")

# Main deck around hero pool (Cliff Pavilions)
add_box("HeroPoolDeck", (-8.5, -2.8, 0.95), (14.5, 6.2, 0.55), MAT_TRAVERTINE, G_POOLS, bevel=0.05)
# Basalt cantilevered pool basin
add_box("HeroPoolBasin", (-8.5, -4.8, 0.25), (12.8, 3.6, 1.55), MAT_BASALT, G_POOLS, bevel=0.06)
add_box("HeroPoolWeir", (-8.5, -6.58, 0.72), (12.8, 0.18, 0.78), MAT_BASALT, G_POOLS, bevel=0.02)
add_box("HeroPoolWater", (-8.5, -4.75, 1.08), (12.2, 3.35, 0.12), MAT_POOL_WATER, G_POOLS, bevel=0.01)
# Pool loungers
add_lounger("Lounger1", -13.2, -3.2, 1.22, G_POOLS, rot_z=0.05)
add_lounger("Lounger2", -12.1, -3.2, 1.22, G_POOLS, rot_z=0.05)
add_lounger("Lounger3", -2.9, -3.2, 1.22, G_POOLS, rot_z=-0.04)

# Secondary reflecting pool (Light Terraces)
add_box("CourtyardPoolDeck", (3.2, -1.6, 1.15), (11.5, 5.2, 0.55), MAT_TRAVERTINE, G_POOLS, bevel=0.05)
add_box("CourtyardPoolBasin", (3.2, -3.2, 0.55), (9.8, 2.9, 1.35), MAT_BASALT, G_POOLS, bevel=0.05)
add_box("CourtyardPoolWater", (3.2, -3.2, 1.25), (9.2, 2.55, 0.12), MAT_POOL_WATER, G_POOLS, bevel=0.01)
add_lounger("Lounger4", 0.2, -1.1, 1.42, G_POOLS)
add_lounger("Lounger5", 1.3, -1.1, 1.42, G_POOLS)

# ==============================================================================
# 3. COLLECTION 1 — CLIFF PAVILIONS (أجنحة الجرف) — 3 Cantilevered Tiers
# ==============================================================================
CP_F0 = make_group("cliff_pavilions_f0")
CP_F1 = make_group("cliff_pavilions_f1")
CP_F2 = make_group("cliff_pavilions_f2")

# Ground tier (z = 1.22 -> 4.32)
add_box("CP_F0_Floor", (-8.8, 1.4, 1.22), (12.8, 7.6, 0.44), MAT_TRAVERTINE, CP_F0, bevel=0.04)
add_box("CP_F0_Core", (-11.6, 3.0, 2.85), (6.4, 4.2, 3.0), MAT_BASALT, CP_F0, bevel=0.04)
add_box("CP_F0_Glow", (-8.0, 2.2, 2.85), (6.8, 2.0, 2.1), MAT_INTERIOR_GLOW, CP_F0, bevel=0.0)
add_box("CP_F0_Hearth", (-7.6, 1.9, 2.35), (1.3, 0.7, 1.9), MAT_TRAVERTINE, CP_F0, bevel=0.03)
add_curtain_wall("CP_F0_Front", -13.0, -3.2, -1.35, 1.44, 4.18, 5, CP_F0, along_x=True)
add_curtain_wall("CP_F0_East", -1.35, 4.3, -3.2, 1.44, 4.18, 3, CP_F0, along_x=False)
add_sofa_set("CP_F0_Sofa", -7.8, 0.2, 1.44, CP_F0)

# Second cantilevered tier (z = 4.22 -> 7.45)
add_box("CP_F1_Slab", (-8.6, 1.2, 4.35), (15.4, 9.2, 0.62), MAT_TRAVERTINE, CP_F1, bevel=0.05)
add_box("CP_F1_Soffit", (-8.6, 1.0, 4.02), (15.0, 8.8, 0.09), MAT_OAK, CP_F1, bevel=0.01)
add_box("CP_F1_Core", (-12.5, 2.6, 6.0), (5.8, 5.2, 2.9), MAT_BASALT, CP_F1, bevel=0.04)
add_box("CP_F1_Glow", (-7.5, 1.6, 5.95), (6.4, 2.2, 2.1), MAT_INTERIOR_GLOW, CP_F1, bevel=0.0)
add_curtain_wall("CP_F1_Front", -11.0, -2.5, -1.25, 4.66, 7.36, 5, CP_F1, along_x=True)
add_louvers("CP_F1_Louver", -13.8, -10.8, -1.15, 4.66, 7.36, 18, MAT_BRONZE, CP_F1, depth=0.22, thick=0.05, along_x=True)
add_curtain_wall("CP_F1_East", -1.25, 4.4, -2.5, 4.66, 7.36, 3, CP_F1, along_x=False)
add_balustrade("CP_F1_BalF", -16.0, -1.2, -3.22, 4.66, 1.05, CP_F1, along_x=True)
add_balustrade("CP_F1_BalE", -3.22, 5.4, -1.15, 4.66, 1.05, CP_F1, along_x=False)

# Third crowning cantilever (z = 7.42 -> 10.65)
add_box("CP_F2_Floor", (-9.4, 1.8, 7.55), (14.4, 8.4, 0.56), MAT_TRAVERTINE, CP_F2, bevel=0.05)
add_box("CP_F2_Soffit", (-9.4, 1.5, 7.26), (14.0, 8.0, 0.09), MAT_OAK, CP_F2, bevel=0.01)
add_box("CP_F2_WestWall", (-15.8, 2.2, 9.05), (1.35, 7.2, 3.05), MAT_TRAVERTINE, CP_F2, bevel=0.05)
add_box("CP_F2_NorthWall", (-11.0, 5.4, 9.05), (10.6, 0.9, 3.05), MAT_TRAVERTINE, CP_F2, bevel=0.05)
add_box("CP_F2_Glow", (-9.8, 2.6, 8.95), (6.0, 1.8, 2.0), MAT_INTERIOR_GLOW, CP_F2, bevel=0.0)
add_curtain_wall("CP_F2_Front", -12.6, -5.0, -0.45, 7.83, 10.35, 4, CP_F2, along_x=True)
add_louvers("CP_F2_Louver", -15.1, -12.4, -0.35, 7.83, 10.35, 16, MAT_BRONZE, CP_F2, depth=0.22, thick=0.05, along_x=True)
add_box("CP_F2_Roof", (-9.0, 1.2, 10.65), (16.2, 9.6, 0.68), MAT_TRAVERTINE, CP_F2, bevel=0.06)
add_box("CP_F2_RoofGravel", (-9.0, 1.4, 11.02), (14.8, 8.2, 0.10), MAT_GRAVEL, CP_F2, bevel=0.01)
add_balustrade("CP_F2_BalF", -16.2, -2.5, -2.25, 7.83, 1.02, CP_F2, along_x=True)

# ==============================================================================
# 4. COLLECTION 2 — LIGHT TERRACES (تراسات الضوء) — Horizontal Courtyard Villas
# ==============================================================================
LT_F0 = make_group("light_terraces_f0")
LT_F1 = make_group("light_terraces_f1")

add_box("LT_F0_Base", (3.6, 2.6, 1.95), (13.8, 7.8, 1.15), MAT_BASALT, LT_F0, bevel=0.05)
add_box("LT_F0_Slab", (3.6, 2.4, 2.65), (14.4, 8.4, 0.44), MAT_TRAVERTINE, LT_F0, bevel=0.04)
add_box("LT_F0_Glow", (3.6, 3.4, 4.15), (9.0, 2.2, 2.1), MAT_INTERIOR_GLOW, LT_F0, bevel=0.0)
add_curtain_wall("LT_F0_Front", -1.6, 8.8, -0.35, 2.87, 5.42, 6, LT_F0, along_x=True)
add_pergola("LT_F0_Pergola", (3.6, -2.05), 11.2, 3.4, 5.48, 2.65, 24, LT_F0)
add_sofa_set("LT_F0_Lounge", 5.8, -1.7, 2.87, LT_F0)

add_box("LT_F1_Slab", (3.4, 3.2, 5.65), (14.8, 8.0, 0.56), MAT_TRAVERTINE, LT_F1, bevel=0.05)
add_box("LT_F1_Soffit", (3.4, 3.0, 5.33), (14.2, 7.6, 0.08), MAT_OAK, LT_F1, bevel=0.01)
add_box("LT_F1_BackWall", (3.4, 6.6, 7.15), (13.2, 0.85, 2.9), MAT_TRAVERTINE, LT_F1, bevel=0.04)
add_box("LT_F1_SideE", (10.1, 3.6, 7.15), (0.85, 6.6, 2.9), MAT_TRAVERTINE, LT_F1, bevel=0.04)
add_box("LT_F1_Glow", (3.2, 3.8, 7.05), (8.2, 2.0, 2.0), MAT_INTERIOR_GLOW, LT_F1, bevel=0.0)
add_curtain_wall("LT_F1_Front", -1.5, 8.6, 0.55, 5.93, 8.42, 6, LT_F1, along_x=True)
add_louvers("LT_F1_Louver", -3.4, -1.4, 0.65, 5.93, 8.42, 13, MAT_BRONZE, LT_F1, depth=0.2, thick=0.05, along_x=True)
add_box("LT_F1_Roof", (3.4, 3.2, 8.68), (15.4, 8.4, 0.58), MAT_TRAVERTINE, LT_F1, bevel=0.05)
add_box("LT_F1_Gravel", (3.4, 3.2, 9.00), (14.0, 7.2, 0.10), MAT_GRAVEL, LT_F1, bevel=0.01)
add_balustrade("LT_F1_BalF", -3.6, 10.4, -0.58, 5.93, 1.0, LT_F1, along_x=True)

# ==============================================================================
# 5. COLLECTION 3 — PANORAMA CROWN (دار البانوراما) — Elevated Penthouse Tower
# ==============================================================================
PC_F0 = make_group("panorama_crown_f0")
PC_F1 = make_group("panorama_crown_f1")

add_box("PC_F0_Plinth", (13.4, 7.6, 4.15), (9.8, 8.6, 2.2), MAT_BASALT, PC_F0, bevel=0.05)
add_box("PC_F0_Slab", (13.4, 7.4, 5.45), (10.8, 9.2, 0.52), MAT_TRAVERTINE, PC_F0, bevel=0.05)
add_box("PC_F0_Glow", (13.4, 8.0, 6.95), (6.8, 2.8, 2.2), MAT_INTERIOR_GLOW, PC_F0, bevel=0.0)
add_curtain_wall("PC_F0_Front", 9.0, 17.8, 3.55, 5.71, 8.42, 5, PC_F0, along_x=True)
add_curtain_wall("PC_F0_West", 3.55, 11.2, 9.0, 5.71, 8.42, 4, PC_F0, along_x=False)
add_pergola("PC_F0_Pergola", (13.4, 1.55), 8.2, 3.0, 8.48, 2.75, 16, PC_F0)

add_box("PC_F1_Slab", (13.2, 7.4, 8.68), (12.2, 10.0, 0.58), MAT_TRAVERTINE, PC_F1, bevel=0.05)
add_box("PC_F1_Soffit", (13.2, 7.2, 8.36), (11.8, 9.6, 0.08), MAT_OAK, PC_F1, bevel=0.01)
add_box("PC_F1_EastCore", (17.8, 8.2, 10.3), (1.35, 7.6, 3.1), MAT_TRAVERTINE, PC_F1, bevel=0.05)
add_box("PC_F1_NorthCore", (13.6, 11.6, 10.3), (9.2, 0.9, 3.1), MAT_TRAVERTINE, PC_F1, bevel=0.05)
add_box("PC_F1_Glow", (12.6, 8.2, 10.25), (6.4, 2.2, 2.2), MAT_INTERIOR_GLOW, PC_F1, bevel=0.0)
add_curtain_wall("PC_F1_Front", 9.2, 16.8, 3.65, 8.97, 11.68, 5, PC_F1, along_x=True)
add_curtain_wall("PC_F1_West", 3.65, 11.0, 9.2, 8.97, 11.68, 4, PC_F1, along_x=False)
add_louvers("PC_F1_Fins", 7.8, 10.8, 8.55, 8.97, 11.68, 14, MAT_BRONZE, PC_F1, depth=0.22, thick=0.05, along_x=False)
add_box("PC_F1_CrownRoof", (12.6, 7.0, 11.98), (14.0, 11.2, 0.68), MAT_TRAVERTINE, PC_F1, bevel=0.06)
add_box("PC_F1_Skylight", (13.0, 7.4, 12.38), (4.6, 3.4, 0.16), MAT_GLASS, PC_F1, bevel=0.02)
add_balustrade("PC_F1_BalF", 7.8, 18.6, 2.55, 8.97, 1.05, PC_F1, along_x=True)
add_balustrade("PC_F1_BalW", 2.55, 11.8, 7.35, 8.97, 1.05, PC_F1, along_x=False)

# ==============================================================================
# 6. MEDITERRANEAN OLIVE TREES & COASTAL SHRUBS
# ==============================================================================
G_LAND = make_group("landscaping_trees")
rng = random.Random(42)

def add_olive_tree(x, y, z, scale=1.0):
    bm_trunk = bmesh.new()
    # Slightly bent trunk
    m = Matrix.Translation((x, y, z + 0.9 * scale)) @ Matrix.Rotation(rng.uniform(-0.18, 0.18), 4, 'X')
    bmesh.ops.create_cone(bm_trunk, cap_ends=True, segments=7, radius1=0.22 * scale, radius2=0.11 * scale, depth=1.9 * scale, matrix=m)
    mesh_t = bpy.data.meshes.new("OliveTrunk")
    bm_trunk.to_mesh(mesh_t)
    bm_trunk.free()
    obj_t = bpy.data.objects.new("OliveTrunk", mesh_t)
    obj_t.data.materials.append(MAT_OLIVE_BARK)
    link_obj(obj_t, COL_ROOT)
    obj_t.parent = G_LAND

    bm_leaf = bmesh.new()
    for i in range(8):
        ang = i * (2 * math.pi / 8) + rng.uniform(-0.35, 0.35)
        dist = rng.uniform(0.32, 0.92) * scale
        ox = x + math.cos(ang) * dist
        oy = y + math.sin(ang) * dist * 0.92
        oz = z + (1.85 + rng.uniform(-0.22, 0.52)) * scale
        r = (0.48 + rng.uniform(-0.10, 0.20)) * scale
        m2 = Matrix.Translation((ox, oy, oz)) @ Matrix.Diagonal((1.22, 1.02, 0.58, 1.0))
        bmesh.ops.create_icosphere(bm_leaf, subdivisions=1, radius=r, matrix=m2)
    mesh_l = bpy.data.meshes.new("OliveCanopy")
    bm_leaf.to_mesh(mesh_l)
    bm_leaf.free()
    obj_l = bpy.data.objects.new("OliveCanopy", mesh_l)
    obj_l.data.materials.append(MAT_OLIVE_LEAF)
    link_obj(obj_l, COL_ROOT)
    obj_l.parent = G_LAND
    for p in obj_l.data.polygons:
        p.use_smooth = False

tree_spots = [
    (-16.8, -1.6, 1.2), (-15.6, 2.8, 1.05), (-18.2, 5.2, 1.25),
    (-16.2, -3.9, 0.90), (-4.4, 7.6, 1.15), (1.2, 9.2, 1.2),
    (10.8, -1.6, 1.05), (12.6, -3.2, 0.88), (18.8, 4.0, 1.25),
    (19.6, 9.4, 1.15), (6.5, 11.4, 1.2), (-11.0, 9.8, 1.1),
    (15.2, -1.2, 0.92), (-17.8, 1.2, 0.95),
]
for tx, ty, sc in tree_spots:
    add_olive_tree(tx, ty, cliff_height(tx, ty), sc)

# Coastal shrubs along retaining walls
bm_sh = bmesh.new()
for _ in range(34):
    sx = rng.uniform(-19.5, 20.0)
    sy = rng.uniform(-5.4, 13.0)
    if -14.8 < sx < 17.0 and -2.2 < sy < 10.6:
        continue
    sz = cliff_height(sx, sy)
    sr = rng.uniform(0.35, 0.72)
    m = Matrix.Translation((sx, sy, sz + sr * 0.3)) @ Matrix.Diagonal((1.2, 1.1, 0.6, 1.0))
    bmesh.ops.create_icosphere(bm_sh, subdivisions=1, radius=sr, matrix=m)
mesh_sh = bpy.data.meshes.new("CoastalShrubs")
bm_sh.to_mesh(mesh_sh)
bm_sh.free()
obj_sh = bpy.data.objects.new("CoastalShrubs", mesh_sh)
obj_sh.data.materials.append(MAT_SHRUB)
link_obj(obj_sh, COL_ROOT)
obj_sh.parent = G_LAND

# ==============================================================================
# 7. SAVE .BLEND & EXPORT .GLB (Y-up for glTF/Filament)
# ==============================================================================
bpy.ops.wm.save_as_mainfile(filepath=OUT_BLEND)
print("Saved Blend:", OUT_BLEND)

bpy.ops.export_scene.gltf(
    filepath=OUT_GLB,
    export_format='GLB',
    export_yup=True,
    export_apply=True,
    export_materials='EXPORT',
    export_image_format='JPEG',
    export_jpeg_quality=84,
    export_texcoords=True,
    export_normals=True,
    export_lights=False,
    export_cameras=False,
)
print("Exported GLB:", OUT_GLB, os.path.getsize(OUT_GLB), "bytes")

# ==============================================================================
# 8. CYCLES GOLDEN-HOUR & AERIAL VERIFICATION RENDERS
# ==============================================================================
scene.render.engine = 'CYCLES'
scene.cycles.device = 'CPU'
scene.cycles.samples = 24
scene.cycles.use_denoising = False
scene.render.resolution_x = 960
scene.render.resolution_y = 540
scene.view_settings.view_transform = 'AgX' if 'AgX' in [i.identifier for i in scene.view_settings.bl_rna.properties['view_transform'].enum_items] else 'Filmic'
scene.view_settings.exposure = -1.55

# Sky background
world = bpy.data.worlds.new("MaqamWorld")
scene.world = world
world.use_nodes = True
wn = world.node_tree.nodes
wl = world.node_tree.links
wn.clear()
w_out = wn.new("ShaderNodeOutputWorld")
w_bg = wn.new("ShaderNodeBackground")
w_sky = wn.new("ShaderNodeTexSky")
w_sky.sky_type = 'NISHITA'
w_sky.sun_disc = True
w_sky.sun_elevation = math.radians(13)
w_sky.sun_rotation = math.radians(122)
w_bg.inputs["Strength"].default_value = 0.48
wl.new(w_sky.outputs["Color"], w_bg.inputs["Color"])
wl.new(w_bg.outputs["Background"], w_out.inputs["Surface"])

# Camera helper
def render_view(name, cam_pos, target_pos, lens=32):
    cam_data = bpy.data.cameras.new(name)
    cam_data.lens = lens
    cam_obj = bpy.data.objects.new(name, cam_data)
    scene.collection.objects.link(cam_obj)
    cam_obj.location = Vector(cam_pos)
    direction = Vector(target_pos) - cam_obj.location
    cam_obj.rotation_euler = direction.to_track_quat('-Z', 'Y').to_euler()
    scene.camera = cam_obj
    scene.render.filepath = os.path.join(RENDER_DIR, f"{name}.png")
    bpy.ops.render.render(write_still=True)

render_view("01_golden_hour", (-22.0, -24.0, 9.5), (-3.0, 2.0, 5.2), lens=34)
render_view("02_aerial_overview", (-18.0, -30.0, 24.0), (2.5, 2.5, 3.8), lens=30)

# Exploded tier verification render
CP_F1.location.z = 3.2
CP_F2.location.z = 6.4
LT_F1.location.z = 3.4
PC_F1.location.z = 3.8
render_view("03_exploded_tiers", (-22.0, -28.0, 17.0), (2.0, 2.5, 7.0), lens=28)
print("Blender verification renders saved in", RENDER_DIR)
