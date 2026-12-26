"""Película de la plantilla taller-camaras.html. Sirve de ejemplo de una escena para rodar.py.

  python3 taller-camaras.py AntiqueCamera.glb salida/            la película completa (varias horas sin tarjeta gráfica)
  python3 taller-camaras.py AntiqueCamera.glb salida/ --prueba   ocho momentos en chico, para revisar luz y encuadre

Cambios al modelo: se retira el lente y en su lugar va un diafragma de nueve hojas que se abre, con vidrio delante y luz detrás.

Modelo: Antique Camera, de Maximillan Kamps para UX3D, CC0. github.com/KhronosGroup/glTF-Sample-Assets
Una pata del trípode lleva el logo de UX3D, que es marca y no es CC0: mantenerla fuera de cuadro.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rodar import *
import bmesh

args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
MODELO, SALIDA = args[0], args[1]

LENTE, RADIO = V((0, -.715, 6.18)), .157  # centro y radio del vidrio, medidos sobre el modelo
VUELTA = 48


def aro(r=RADIO, y=0): return [(r * math.cos(a * 2 * math.pi / VUELTA), y, LENTE.z + r * math.sin(a * 2 * math.pi / VUELTA)) for a in range(VUELTA)]
def tiras(anillos): return [(r * VUELTA + a, r * VUELTA + (a + 1) % VUELTA, (r + 1) * VUELTA + (a + 1) % VUELTA, (r + 1) * VUELTA + a) for r in range(anillos - 1) for a in range(VUELTA)]


def vidrio():
    """Transparente con reflejo violeta en los bordes, como un lente con recubrimiento. Sin refracción: más rápido y no se nota."""
    m = bpy.data.materials.new('vidrio'); m.use_nodes = True; t = m.node_tree; t.nodes.clear()
    salida, mezcla, pasa, refleja, borde = (t.nodes.new('ShaderNode' + n) for n in ('OutputMaterial', 'MixShader', 'BsdfTransparent', 'BsdfGlossy', 'Fresnel'))
    pasa.inputs['Color'].default_value = (.93, .95, 1, 1); refleja.inputs['Color'].default_value = (.75, .62, 1, 1); refleja.inputs['Roughness'].default_value = .02
    borde.inputs['IOR'].default_value = 2
    for a, b in ((borde, mezcla.inputs[0]), (pasa, mezcla.inputs[1]), (refleja, mezcla.inputs[2]), (mezcla, salida.inputs[0])): t.links.new(a.outputs[0], b)
    return m


def montar():
    limpio(); bpy.ops.import_scene.gltf(filepath=MODELO)
    cuerpo = next(o for o in bpy.data.objects if o.type == 'MESH' and any(m.name == 'camera' for m in o.data.materials))
    bm = bmesh.new(); bm.from_mesh(cuerpo.data)
    def del_lente(cara):
        c = cuerpo.matrix_world @ cara.calc_center_median()
        return math.hypot(c.x, c.z - LENTE.z) < RADIO - .012 and -.76 < c.y < -.3
    bmesh.ops.delete(bm, geom=[c for c in bm.faces if del_lente(c)], context='FACES'); bm.to_mesh(cuerpo.data); bm.free()

    malla('tubo', aro(y=-.69) + aro(y=-.524), tiras(2), material('tubo', (.012, .012, .013), .45), True)
    luz = material('luz', (.70, .87, 1), 1, 0, 9) # blanco de mesa de luz: es el fondo de la página que sigue
    malla('luz', aro(RADIO * 1.02, -.528), [tuple(range(VUELTA))], luz)
    malla('vidrio', [p for r in range(17) for p in aro(r / 16 * RADIO, -.725 + .03 * (r / 16) ** 2)], tiras(17), vidrio(), True)
    acero = material('hoja', (.34, .35, .38), .3, .95)
    hojas = [malla(f'hoja-{i}', [(0, 0, 0)] * 3, [(0, 1, 2)], acero) for i in range(9)]
    malla('pared', [(-16, 6.5, -4), (16, 6.5, -4), (16, 6.5, 18), (-16, 6.5, 18)], [(0, 1, 2, 3)], material('pared', (.23, .21, .20), .92))

    luces = {
        'roja': area('roja', (-4.2, -1.5, 8.6), (0, 0, 6.3), 1.3, 1, (1, .035, .012)),
        'roja_pared': area('roja_pared', (2.5, 2.5, 9.8), (-.5, 6.5, 6.6), 1.6, 1, (1, .03, .01)),
        'clave': area('clave', (-3.0, -3.6, 9.2), (0, -.3, 6.3), 1.7, 1, (1, .80, .58)),
        'filo': area('filo', (3.6, 2.4, 8.0), (0, 0, 6.4), .8, 1, (.55, .78, 1), 2.6),
        'pared': area('pared', (-1.5, 2.6, 9.6), (1.2, 6.5, 6.4), 2.2, 1, (.16, .62, .60)),
        'frente': area('frente', (1.3, -4.4, 6.9), LENTE, .55, 1, (1, .92, .82), 1.5),
    }
    brillo = next(n for n in luz.node_tree.nodes if n.type == 'BSDF_PRINCIPLED').inputs['Emission Strength']
    return camara(60, .42), luces, hojas, brillo


def abrir(hojas, a):
    """Cada hoja tapa un segmento del círculo. a: radio de la abertura. Al abrirse, además giran."""
    r = RADIO + .002; a = min(a, r - .0005); medio = math.acos(a / r); giro = (1 - a / .155) * 1.35
    for i, o in enumerate(hojas):
        h = i * 2 * math.pi / len(hojas) + giro
        borde = [(r * math.cos(h + b), r * math.sin(h + b), math.cos(b)) for b in np.linspace(-medio, medio, 40)]
        o.data.clear_geometry()
        o.data.from_pydata([(x, -.60 - .0022 * i + .010 * (k - 1), LENTE.z + z) for x, z, k in borde], [], [tuple(range(40))]); o.data.update()


#           inicio            entra luz          fuelle ...........................  lente ...........................  adentro
TIEMPO = [  0,                .16,               .42,               .50,              .70,              .80,              .93,             1]
OJO    = [(2.3, -5.3, 6.95), (2.15, -4.75, 6.92), (2.35, -1.75, 7.05), (2.2, -1.9, 6.9), (.42, -2.35, 6.3), (.06, -1.65, 6.2), (0, -1.06, 6.18), (0, -.63, 6.18)]
MIRA   = [(-.85, 0, 6.3), (-.72, 0, 6.3), (.35, .12, 6.38), (.3, .1, 6.36), (-.13, -.7, 6.2), (0, -.7, 6.18), (0, -.7, 6.18), (0, -.4, 6.18)]
FOCO   = [(0, -.7, 6.2), (0, -.7, 6.2), (.42, -.1, 6.4), (.42, -.15, 6.4), (0, -.7, 6.2), (0, -.7, 6.2), (0, -.62, 6.18), (0, -.55, 6.18)]


def colocar(estudio, t, vertical):
    cam, luces, hojas, brillo = estudio
    ojo, mira, foco = curva(TIEMPO, OJO, t), curva(TIEMPO, MIRA, t), curva(TIEMPO, FOCO, t)
    if vertical: # en el celular: más lejos y el objeto arriba, para que el texto entre abajo
        k = 1 - suave((t - .62) / .2)
        centro = V((mira.x * (1 - k) + (.05 + .1 * suave((t - .2) / .2)) * k, mira.y, mira.z - .62 * k))
        ojo = centro + (ojo - mira) * (1 + .55 * k); mira = centro
    cam.location = ojo; apunta(cam, mira); cam.data.dof.focus_distance = max(.05, (foco - ojo).length)

    taller, adentro = suave((t - .14) / .2), 1 - suave((t - .84) / .09) # se prende el taller; al entrar al lente se apaga
    luces['roja'].data.energy = 430 * (1 - taller) + 22 * taller
    luces['roja_pared'].data.energy = 520 * (1 - taller)
    luces['clave'].data.energy = 300 * taller * (.12 + .88 * adentro)
    luces['filo'].data.energy = 60 * (1 - taller) + 260 * taller
    luces['pared'].data.energy = 330 * taller * (1 - .6 * suave((t - .72) / .12))
    luces['frente'].data.energy = (10 + 46 * taller) * adentro
    abrir(hojas, .003 + .152 * suave((t - .79) / .15)); brillo.default_value = 1.5 + 7 * suave((t - .8) / .18)


if __name__ == '__main__':
    estudio = montar()
    rodar(lambda t, vertical: colocar(estudio, t, vertical), SALIDA, [('h', 96, 1600, 900), ('v', 64, 720, 1280)],
          solo=[0, .14, .3, .45, .6, .72, .85, 1] if '--prueba' in args else None)
