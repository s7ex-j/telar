"""Estudio de rodaje sobre Blender (Cycles): luces, cámara con recorrido y render de una secuencia de cuadros.

Es una biblioteca. Cada película es un archivo aparte que la importa: ver taller-camaras.py.

  pip install bpy                     Blender como módulo de Python, no hace falta tenerlo instalado
  python3 mi-pelicula.py salida/      desde Python
  blender -b -P mi-pelicula.py -- salida/

Ejes de Blender: x derecha, y hacia el fondo, z arriba.
"""
import math, os, time
import bpy, mathutils
import numpy as np
V = mathutils.Vector


def tarjeta():
    """Usa la tarjeta gráfica si Cycles la reconoce (NVIDIA, AMD, Apple, Intel Arc). Si no, procesador. TELAR_CPU=1 la evita."""
    if os.environ.get('TELAR_CPU'): return 'CPU'
    try: p = bpy.context.preferences.addons['cycles'].preferences
    except KeyError: return 'CPU'
    for tipo in ('OPTIX', 'CUDA', 'HIP', 'METAL', 'ONEAPI'):
        try: p.compute_device_type = tipo; p.get_devices()
        except TypeError: continue # esta versión de Blender no trae ese tipo
        placas = [d for d in p.devices if d.type == tipo]
        if placas:
            for d in p.devices: d.use = d.type == tipo
            print(f'Render con {placas[0].name} ({tipo})', flush=True); return 'GPU'
    return 'CPU'


def limpio(fondo=(.01, .012, .016), fuerza=.3):
    """Escena vacía con Cycles, ruido limpiado por OIDN y color AgX (los brillos se van a blanco sin quemarse)."""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles; c.device = tarjeta()
    c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.use_adaptive_sampling = True
    c.max_bounces = 6; c.diffuse_bounces = 3; c.glossy_bounces = 4
    c.caustics_reflective = c.caustics_refractive = False
    s.render.use_persistent_data = True # reutiliza geometría y texturas entre cuadros
    w = bpy.data.worlds.new('fondo'); s.world = w; w.use_nodes = True
    n = w.node_tree.nodes['Background']; n.inputs[0].default_value = (*fondo, 1); n.inputs[1].default_value = fuerza
    s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'
    return s


def apunta(o, m): o.rotation_euler = (V(m) - o.location).to_track_quat('-Z', 'Y').to_euler()


def area(nombre, pos, mira, ancho, fuerza, color=(1, 1, 1), alto=None):
    """Panel de luz. Grande y cerca: sombras suaves. En metal y vidrio se ve su reflejo: su forma importa."""
    l = bpy.data.lights.new(nombre, 'AREA'); l.energy = fuerza; l.color = color; l.shape = 'RECTANGLE'; l.size = ancho; l.size_y = alto or ancho
    o = bpy.data.objects.new(nombre, l); bpy.context.collection.objects.link(o); o.location = pos; apunta(o, mira)
    return o


def camara(mm=60, f=.4):
    """f: diafragma. Depende de la escala del modelo: bajar hasta que el fondo se ablande y el objeto siga entero."""
    c = bpy.data.cameras.new('camara'); o = bpy.data.objects.new('camara', c); bpy.context.collection.objects.link(o); bpy.context.scene.camera = o
    c.lens = mm; c.dof.use_dof = True; c.dof.aperture_fstop = f; c.clip_start = .01
    return o


def material(nombre, color, rugoso=.5, metal=0, emite=0):
    m = bpy.data.materials.new(nombre); m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = (*color, 1); b.inputs['Roughness'].default_value = rugoso; b.inputs['Metallic'].default_value = metal
    if emite: b.inputs['Emission Color'].default_value = (*color, 1); b.inputs['Emission Strength'].default_value = emite
    return m


def malla(nombre, puntos, caras, mat, suaves=False):
    me = bpy.data.meshes.new(nombre); me.from_pydata(puntos, [], caras); me.materials.append(mat)
    for p in me.polygons: p.use_smooth = suaves
    o = bpy.data.objects.new(nombre, me); bpy.context.collection.objects.link(o)
    return o


def suave(x): x = min(1, max(0, x)); return x * x * (3 - 2 * x)


def curva(tiempos, puntos, t):
    """Pasa por cada punto en su tiempo, sin quiebres. Sirve para el ojo, la mirada y el foco."""
    p = np.array(puntos, float); n = len(tiempos); i = max(0, min(n - 2, int(np.searchsorted(tiempos, t, side='right')) - 1))
    h = tiempos[i + 1] - tiempos[i]; u = min(1, max(0, (t - tiempos[i]) / h))
    m = lambda k: (p[k + 1] - p[k - 1]) / (tiempos[k + 1] - tiempos[k - 1]) if 0 < k < n - 1 else np.zeros_like(p[0])
    return V((2*u**3 - 3*u*u + 1) * p[i] + (u**3 - 2*u*u + u) * h * m(i) + (3*u*u - 2*u**3) * p[i + 1] + (u**3 - u*u) * h * m(i + 1))


def rodar(colocar, salida, tomas, muestras=28, solo=None):
    """colocar(t, vertical) deja la escena lista para el momento t (0 a 1).

    tomas: [(carpeta, cuadros, ancho, alto)]. Rinde de lo grueso a lo fino, así pronto se ve la película completa
    aunque a saltos. Si se corta, al volver a lanzarlo sigue donde quedó.
    solo: lista de momentos, para una hoja de prueba a un cuarto de tamaño antes de gastar horas.
    """
    s = bpy.context.scene; s.cycles.samples = muestras; s.render.image_settings.file_format = 'PNG'
    for carpeta, total, w, h in tomas:
        d = os.path.abspath(os.path.join(salida, 'prueba-' + carpeta if solo else carpeta)); os.makedirs(d, exist_ok=True)
        s.render.resolution_x, s.render.resolution_y = (w // 2, h // 2) if solo else (w, h)
        orden = dict.fromkeys(i for paso in (8, 4, 2, 1) for i in range(0, total, paso))
        for i in [round(t * (total - 1)) for t in solo] if solo else orden:
            f = os.path.join(d, f'{i:03d}.png')
            if os.path.exists(f) and not solo: continue
            t0 = time.time(); colocar(i / (total - 1), h > w)
            s.render.filepath = f; bpy.ops.render.render(write_still=True)
            print(f'{carpeta}/{i:03d}  {time.time() - t0:.0f} s', flush=True)
