"""Película de la plantilla teclado-piezas.html: un interruptor de teclado que se desarma en el aire y vuelve a armarse.

  python3 teclado-piezas.py salida/ [--prueba]

No usa ningún modelo descargado: todas las piezas se construyen aquí con cajas, cilindros y una espiral.
Medidas en centímetros. Cada pieza tiene un lugar armado y un alto al que sube cuando se separa.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rodar import *
import bmesh

args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
SALIDA = args[0]


def nodo(m): return next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')


def plastico(nombre, color, rugoso=.34, deja=0):
    """deja: cuánta luz pasa. Con un poco de volumen se lee como policarbonato y no como vidrio."""
    m = material(nombre, color, rugoso); b = nodo(m); b.inputs['IOR'].default_value = 1.5
    if deja: b.inputs['Transmission Weight'].default_value = deja
    else: b.inputs['Subsurface Weight'].default_value = .12; b.inputs['Subsurface Radius'].default_value = (.05, .05, .05); b.inputs['Subsurface Scale'].default_value = .6
    return m


def bloque(nombre, lado, alto, mat, arriba=None, z=0, canto=.05, pasos=4, esquina=.12):
    """Prisma de esquinas redondas que puede angostarse hacia arriba."""
    ax, ay = lado; bx, by = arriba or lado; bm = bmesh.new(); aros = []
    for (x, y), h in (((ax, ay), z), ((bx, by), z + alto)):
        aro = []
        for cx, cy, a0 in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)):
            for k in range(7):
                a = math.radians(a0 + k * 15); aro.append(bm.verts.new((cx * (x / 2 - esquina) + esquina * math.cos(a), cy * (y / 2 - esquina) + esquina * math.sin(a), h)))
        aros.append(aro)
    n = len(aros[0]); bm.faces.new(aros[0][::-1]); bm.faces.new(aros[1])
    for i in range(n): bm.faces.new((aros[0][i], aros[0][(i + 1) % n], aros[1][(i + 1) % n], aros[1][i]))
    return terminar(nombre, bm, mat, canto, pasos)


def terminar(nombre, bm, mat, canto=0, pasos=3):
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); me = bpy.data.meshes.new(nombre); bm.to_mesh(me); bm.free(); me.materials.append(mat)
    for p in me.polygons: p.use_smooth = True
    o = bpy.data.objects.new(nombre, me); bpy.context.collection.objects.link(o)
    if canto: k = o.modifiers.new('canto', 'BEVEL'); k.width = canto; k.segments = pasos; k.limit_method = 'ANGLE'; k.angle_limit = math.radians(40); k.harden_normals = True
    return o


def quitar(o, *huecos):
    for h in huecos: k = o.modifiers.new('hueco', 'BOOLEAN'); k.operation = 'DIFFERENCE'; k.object = h; k.solver = 'EXACT'; o.modifiers.move(len(o.modifiers) - 1, 0); h.hide_render = True
    return o


def unir(nombre, *partes):
    """Las partes siguen a un punto vacío: se mueve uno y se mueven todas."""
    v = bpy.data.objects.new(nombre, None); bpy.context.collection.objects.link(v)
    for p in partes:
        p.parent = v
        for k in p.modifiers:
            if k.type == 'BOOLEAN': k.object.parent = v
    return v


def tecla(mat):
    """Tapa hueca, más angosta arriba y con el hundido donde apoya el dedo."""
    t = bloque('tapa', (1.80, 1.80), .92, mat, (1.28, 1.36), 0, .10, 6, .16)
    dentro = bloque('dentro', (1.56, 1.56), .78, mat, (1.06, 1.12), -.03, .03, 2, .1)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=96, ring_count=64, radius=4, location=(0, 0, 4.80)); dedo = bpy.context.object
    for p in dedo.data.polygons: p.use_smooth = True
    dedo.data.materials.append(mat); quitar(t, dentro, dedo)
    poste = bloque('poste', (.56, .56), .60, mat, None, .10, .02, 2, .2); quitar(poste, bloque('c1', (.42, .13), .5, mat, None, .02, 0, 1, .01), bloque('c2', (.13, .42), .5, mat, None, .02, 0, 1, .01))
    return unir('tecla', t, poste)


def vastago(mat):
    base = bloque('base', (.72, .56), .34, mat, None, 0, .025, 3, .05)
    cruz = [bloque('x1', (.40, .11), .38, mat, None, .33, .012, 2, .01), bloque('x2', (.11, .40), .38, mat, None, .33, .012, 2, .01)]
    guia = bloque('guia', (.24, .24), .50, mat, (.15, .15), -.48, .02, 3, .07)
    alas = [bloque(f'ala{s}', (.10, .30), .26, mat, None, .02, .015, 2, .02) for s in (-1, 1)]
    for a, s in zip(alas, (-1, 1)): a.location.x = s * .40
    return unir('vastago', base, *cruz, guia, *alas)


def resorte(mat, vueltas=8.5, r=.205, g=.021):
    c = bpy.data.curves.new('resorte', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = g; c.bevel_resolution = 5; c.use_fill_caps = True
    o = bpy.data.objects.new('resorte', c); bpy.context.collection.objects.link(o); c.materials.append(mat); n = 420
    s = c.splines.new('POLY'); s.points.add(n - 1)
    def estirar(alto):
        for i in range(n):
            u = i / (n - 1); a = u * vueltas * 2 * math.pi; q = min(1, max(0, (u - .1) / .8)); s.points[i].co = (r * math.cos(a), r * math.sin(a), g + q * (alto - 2 * g) + (u - q) * .32, 1)
    estirar(.8); return o, estirar


def lamina(mat):
    """Contacto: una tira de cobre doblada."""
    perfil = [(-.10, 0), (-.10, .50), (-.04, .60), (.05, .52), (.10, .40), (.03, .30), (.03, .12)]; bm = bmesh.new(); ancho = .16
    v = [[bm.verts.new((x, y, z)) for x, z in perfil] for y in (-ancho, ancho)]
    for i in range(len(perfil) - 1): bm.faces.new((v[0][i], v[0][i + 1], v[1][i + 1], v[1][i]))
    o = terminar('lamina', bm, mat); k = o.modifiers.new('grueso', 'SOLIDIFY'); k.thickness = .022; k = o.modifiers.new('canto', 'BEVEL'); k.width = .006; k.segments = 2
    return o


def montar():
    s = limpio((.62, .84, .72), .55); s.cycles.max_bounces = 10; s.cycles.transmission_bounces = 8
    coral, amarillo = plastico('coral', (.80, .055, .022), .42), plastico('amarillo', (.98, .60, .03), .26)
    humo, negro = plastico('humo', (.60, .72, .74), .10, .92), plastico('negro', (.022, .026, .030), .36)
    acero, cobre = material('acero', (.86, .87, .88), .17, 1), material('cobre', (.93, .50, .24), .20, 1)

    # Caja de arriba: transparente, con la ventana por donde asoma el vástago
    arriba = bloque('arriba', (1.42, 1.42), .52, humo, (1.10, 1.02), 0, .035, 4, .10)
    quitar(arriba, bloque('vacio', (1.26, 1.26), .46, humo, (.96, .88), -.02, .01, 2, .08), bloque('ventana', (.80, .64), .4, humo, None, .3, .01, 2, .05))
    # Caja de abajo: negra, con tubo guía, patas y clips
    abajo = bloque('abajo', (1.40, 1.40), .54, negro, None, 0, .03, 3, .08); quitar(abajo, bloque('hueco', (1.18, 1.18), .60, negro, None, .10, .01, 2, .06))
    labio = bloque('labio', (1.56, 1.56), .10, negro, None, .44, .02, 3, .09); quitar(labio, bloque('hueco2', (1.18, 1.18), .4, negro, None, .3, .01, 2, .06))
    bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=.15, depth=.36, location=(0, 0, .26)); tubo = bpy.context.object; tubo.data.materials.append(negro)
    bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=.20, depth=.34, location=(0, 0, -.16)); centro = bpy.context.object; centro.data.materials.append(negro)
    for o in (tubo, centro):
        for p in o.data.polygons: p.use_smooth = len(p.vertices) == 4
        k = o.modifiers.new('canto', 'BEVEL'); k.width = .02; k.segments = 3; k.limit_method = 'ANGLE'
    patas = [bloque(f'pata{i}', (.13, .035), .36, cobre, (.09, .03), -.34, .008, 2, .012) for i in (0, 1)]
    for p, x, y in zip(patas, (-.38, .26), (.26, .50)): p.location = (x, y, 0)
    for p in patas: p.rotation_euler.x = 0
    muelle, estirar = resorte(acero); hoja = lamina(cobre); hoja.location = (.42, 0, 0)
    piezas = {'abajo': unir('caja_abajo', abajo, labio, tubo, centro, *patas), 'lamina': unir('contacto', hoja), 'resorte': unir('muelle', muelle), 'vastago': vastago(amarillo), 'arriba': unir('caja_arriba', arriba), 'tecla': tecla(coral)}

    fondo = material('fondo', (.30, .62, .46), .85) # telón curvo: no se ve dónde termina el piso
    perfil = [(-30, 0)] + [(12 + 8 * math.sin(a), 8 - 8 * math.cos(a)) for a in np.linspace(0, math.pi / 2, 16)] + [(20, 40)]
    malla('telon', [(x, y, z) for y, z in perfil for x in (-40, 40)], [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(len(perfil) - 1)], fondo, True)
    luces = {'clave': area('clave', (-5.5, -4, 8.5), (0, 0, 2), 4, 900, (1, .95, .88)), 'filo': area('filo', (6, 4.5, 5), (0, 0, 2), 2, 760, (.90, 1, .96), 6), 'frente': area('frente', (2.5, -8, 3), (0, 0, 2), 3, 130, (1, 1, 1), 5), 'telon': area('telon', (0, 2, 11), (0, 14, 3), 8, 900, (.96, 1, .93))}
    return camara(60, 2), luces, piezas, estirar


#              armado  separado
ALTOS = {'abajo': (.36, .50), 'lamina': (.47, 1.32), 'resorte': (.47, 1.98), 'vastago': (.98, 3.36), 'arriba': (.90, 3.90), 'tecla': (1.20, 4.62)}
#         armado            separado ...................... macro del resorte ............ armado          se presiona       tecla de frente
TIEMPO = [0,                .26,               .40,               .54,               .64,               .80,              .90,               1]
OJO    = [(-3.9, -6.6, 4.1), (-6.4, -14.2, 5.2), (-1.6, -15.6, 4.6), (2.0, -3.9, 2.9), (2.9, -3.5, 3.1), (2.9, -6.0, 3.9), (1.0, -3.2, 5.4), (0, -.25, 3.5)]
MIRA   = [(-1.05, 0, 1.12), (-2.0, 0, 2.98),  (-2.1, 0, 2.98),  (.42, 0, 2.55),   (.42, 0, 2.60),    (-.95, 0, 1.20), (0, 0, 1.9),       (0, 0, 2.0)]
FOCO   = [(0, -.7, 1.4),    (0, 0, 2.9),        (0, 0, 2.9),       (0, -.15, 2.5),    (0, -.15, 2.6),    (0, -.7, 1.4),    (0, -.2, 2.0),     (0, 0, 2.05)]


def colocar(estudio, t, vertical):
    cam, luces, piezas, estirar = estudio
    ojo, mira, foco = curva(TIEMPO, OJO, t), curva(TIEMPO, MIRA, t), curva(TIEMPO, FOCO, t)
    if vertical: # centrado y más lejos; el texto va abajo
        k = 1 - suave((t - .84) / .12); cerca = suave((t - .44) / .1) * (1 - suave((t - .66) / .1)); d = (ojo - mira) * (1 + (.62 - .42 * cerca) * k)
        mira = V((mira.x * (1 - k) + (.12 * cerca) * k, 0, mira.z - (.95 - .45 * cerca) * k)); ojo = mira + d
    cam.location = ojo; apunta(cam, mira); cam.data.dof.focus_distance = (foco - ojo).length
    cam.data.dof.aperture_fstop = 2.4 - 1.3 * suave((t - .42) / .1) * (1 - suave((t - .66) / .1))

    # Se separan de arriba hacia abajo y se juntan al revés, cada pieza un poco después de la otra
    orden = ['tecla', 'arriba', 'vastago', 'resorte', 'lamina', 'abajo']; hunde = .20 * suave((t - .795) / .035) * (1 - suave((t - .85) / .04))
    for i, n in enumerate(orden):
        sale = suave((t - .05 - i * .014) / .17); vuelve = suave((t - .655 - (5 - i) * .010) / .10); a, b = ALTOS[n]
        z = a + (b - a) * sale * (1 - vuelve)
        if n in ('tecla', 'vastago'): z -= hunde
        piezas[n].location = (0, 0, z); piezas[n].rotation_euler.z = math.radians({'tecla': 16, 'arriba': 0, 'vastago': 22, 'resorte': 150, 'lamina': 24, 'abajo': 0}[n]) * sale * (1 - vuelve)
    libre = suave((t - .08) / .17) * (1 - suave((t - .67) / .1)); estirar(.56 + .56 * libre - hunde)


if __name__ == '__main__':
    estudio = montar()
    rodar(lambda t, vertical: colocar(estudio, t, vertical), SALIDA, [('h', 76, 1600, 900), ('v', 48, 630, 1120)], muestras=24,
          solo=[0, .14, .3, .42, .54, .64, .82, 1] if '--prueba' in args else None)
