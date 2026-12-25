"""Hornea la luz que rebota en una escena y la guarda como imagen, para usarla en three.js como lightMap.

  python3 hornear.py escena.glb salida/ --tam 1024 --muestras 256      (con: pip install bpy)
  blender -b -P hornear.py -- escena.glb salida/ --tam 1024            (con Blender instalado)

La escena trae sus luces dentro del GLB. Salen dos archivos:
  escena.glb    la misma geometría con un segundo juego de UV, sin luces
  luz.png       la luz por superficie; el valor de "intensidad" que se imprime va en material.lightMapIntensity
                (convertir a WebP antes de publicar)

Por defecto hornea solo la luz indirecta: las luces en vivo siguen dando brillos y sombras. Con --toda incluye la
directa, y entonces hay que quitar las luces en vivo o se suman dos veces.
"""
import argparse, math, os, sys
import bpy
import numpy as np

args = argparse.ArgumentParser()
args.add_argument('glb'); args.add_argument('salida')
args.add_argument('--tam', type=int, default=1024); args.add_argument('--muestras', type=int, default=256)
args.add_argument('--toda', action='store_true')
a = args.parse_args(sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:])
os.makedirs(a.salida, exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)
# COMPAT conserva las candelas de three.js; el modo por defecto las divide entre 683.
bpy.ops.import_scene.gltf(filepath=a.glb, export_import_convert_lighting_mode='COMPAT', merge_vertices=True)
escena = bpy.context.scene
escena.render.engine = 'CYCLES'
escena.cycles.samples = a.muestras; escena.cycles.use_denoising = False
escena.cycles.caustics_reflective = escena.cycles.caustics_refractive = False; escena.cycles.blur_glossy = 1 # menos puntos sueltos
escena.cycles.max_bounces = 8; escena.cycles.diffuse_bounces = 6
escena.world = bpy.data.worlds.new('negro')
mallas = [o for o in escena.objects if o.type == 'MESH']
if not mallas or not any(o.type == 'LIGHT' for o in escena.objects): sys.exit('El GLB necesita mallas y al menos una luz.')

# Un solo desplegado para toda la escena: una imagen, una descarga.
def sirve(o):
    """El UV original vale si no se pisa: cabe en el cuadro y sus caras no suman más que él."""
    capa = o.data.uv_layers.active
    if not capa: return False
    uv = np.empty(len(o.data.loops) * 2, np.float32); capa.data.foreach_get('uv', uv); uv = uv.reshape(-1, 2)
    if uv.min() < -.001 or uv.max() > 1.001: return False
    o.data.calc_loop_triangles()
    t = np.empty(len(o.data.loop_triangles) * 3, np.int32); o.data.loop_triangles.foreach_get('loops', t)
    p = uv[t].reshape(-1, 3, 2); b, c = p[:, 1] - p[:, 0], p[:, 2] - p[:, 0]
    area = np.abs(b[:, 0] * c[:, 1] - b[:, 1] * c[:, 0]).sum() / 2
    return .05 < area < 1.01

bpy.ops.object.select_all(action='DESELECT')
desplegar = []
for o in mallas:
    if not sirve(o): desplegar.append(o)
    if o.data.users > 1: o.data = o.data.copy()
    while len(o.data.uv_layers) < 1: o.data.uv_layers.new(name='UVMap')
    while len(o.data.uv_layers) > 1: o.data.uv_layers.remove(o.data.uv_layers[-1])
    o.data.uv_layers.active = o.data.uv_layers.new(name='Luz') # copia el UV original

def editar(objetos):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objetos: o.select_set(True)
    bpy.context.view_layer.objects.active = objetos[0]
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')

if desplegar:
    editar(desplegar)
    bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=4 / a.tam, area_weight=0, scale_to_bounds=False)
    bpy.ops.object.mode_set(mode='OBJECT')
editar(mallas)
bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.average_islands_scale()
bpy.ops.uv.pack_islands(margin=4 / a.tam)
bpy.ops.object.mode_set(mode='OBJECT')

luz = bpy.data.images.new('luz', a.tam, a.tam, float_buffer=True, alpha=False)
for m in {s.material for o in mallas for s in o.material_slots if s.material}:
    m.use_nodes = True
    n = m.node_tree.nodes.new('ShaderNodeTexImage'); n.image = luz; m.node_tree.nodes.active = n
filtro = {'INDIRECT'} | ({'DIRECT'} if a.toda else set())
bpy.ops.object.bake(type='DIFFUSE', pass_filter=filtro, margin=6, use_clear=True)

px = np.empty(a.tam * a.tam * 4, np.float32); luz.pixels.foreach_get(px)
px = px.reshape(a.tam, a.tam, 4)[..., :3]
# Suavizado que respeta bordes: la luz indirecta cambia despacio y el ruido no.
lleno = (px.sum(2) > 0).astype(np.float32)
for salto in (1, 2, 1, 2, 1):
    s = np.zeros_like(px); w = np.zeros(px.shape[:2], np.float32); l = px.mean(2)
    for dy in (-salto, 0, salto):
        for dx in (-salto, 0, salto):
            q = np.roll(px, (dy, dx), (0, 1)); k = np.roll(lleno, (dy, dx), (0, 1)) * np.exp(-np.abs(q.mean(2) - l) / (l * .6 + 1e-3))
            s += q * k[..., None]; w += k
    px = np.where(w[..., None] > 0, s / np.maximum(w, 1e-6)[..., None], px)
tope = float(np.percentile(px[lleno > 0], 99.8)); v = np.clip(px / tope, 0, 1)
v = np.where(v <= .0031308, v * 12.92, 1.055 * np.power(np.maximum(v, 1e-8), 1 / 2.4) - .055)  # sRGB: más detalle en lo oscuro
png = bpy.data.images.new('png', a.tam, a.tam, alpha=False); png.colorspace_settings.name = 'Non-Color'
png.pixels.foreach_set(np.dstack([v, np.ones(v.shape[:2], np.float32)]).astype(np.float32).ravel())
png.filepath_raw = os.path.join(a.salida, 'luz.png'); png.file_format = 'PNG'; png.save()

for m in bpy.data.materials:
    if m.node_tree:
        for n in [n for n in m.node_tree.nodes if n.type == 'TEX_IMAGE' and n.image == luz]: m.node_tree.nodes.remove(n)
bpy.ops.export_scene.gltf(filepath=os.path.join(a.salida, 'escena.glb'), export_lights=False, export_yup=True)
# Blender guarda luz ya dividida entre pi y three.js divide otra vez: por eso se multiplica.
print(f'intensidad: {tope * math.pi:.3f}')
