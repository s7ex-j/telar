"""Película de la plantilla pescado-sal.html: un pescado entero que se cubre de sal gruesa, grano por grano.

  python3 pescado-sal.py BarramundiFish.glb salida/ [--prueba]

Modelo: Barramundi Fish, de Microsoft, CC0. github.com/KhronosGroup/glTF-Sample-Assets
Muestra cómo mover miles de piezas sin simular: cada grano sabe dónde termina y a qué hora cae.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rodar import *
import bmesh
from mathutils.bvhtree import BVHTree

args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
MODELO, SALIDA = args[0], args[1]
GRANOS, CAE, TAPA = 85000, .42, .92 # cantidad, y tramo de la película en que cae la sal
azar = np.random.default_rng(7)


def mesa():
    """Tablas pintadas de azul y gastadas: la pintura falta donde la veta sobresale, y cada tabla tiene su tono."""
    m = material('mesa', (.012, .045, .30), .5); t = m.node_tree; b = next(n for n in t.nodes if n.type == 'BSDF_PRINCIPLED'); N, U = t.nodes.new, t.links.new
    co, tabla = N('ShaderNodeTexCoord'), N('ShaderNodeObjectInfo')
    def ruido(escala, detalle, tamano, corre=False):
        e, n = N('ShaderNodeMapping'), N('ShaderNodeTexNoise'); e.inputs['Scale'].default_value = escala; n.inputs['Scale'].default_value = tamano; n.inputs['Detail'].default_value = detalle; n.inputs['Roughness'].default_value = .62
        U(co.outputs['Object'], e.inputs[0]); U(tabla.outputs['Location'], e.inputs['Location']); U(e.outputs[0], n.inputs[0]); return n
    def rampa(entrada, *puntos):
        r = N('ShaderNodeValToRGB'); U(entrada, r.inputs[0])
        for k, (x, c) in enumerate(puntos): r.color_ramp.elements[k].position = x; r.color_ramp.elements[k].color = (*c, 1) if isinstance(c, tuple) else (c, c, c, 1)
        return r
    def cuenta(op, x, y): n = N('ShaderNodeMath'); n.operation = op; U(x, n.inputs[0]); n.inputs[1].default_value = y if isinstance(y, (int, float)) else 0; isinstance(y, (int, float)) or U(y, n.inputs[1]); return n
    veta, golpe, polvo = ruido((1.6, 26, 1), 9, 3), ruido((1, 2.2, 1), 7, 3.2), ruido((1, 1, 1), 5, 60)
    falta = rampa(cuenta('ADD', cuenta('MULTIPLY', veta.outputs[0], .55).outputs[0], cuenta('MULTIPLY', golpe.outputs[0], .5).outputs[0]).outputs[0], (.615, 0.), (.645, 1.))
    tono = rampa(tabla.outputs['Random'], (0, (.010, .040, .27)), (1, (.018, .062, .36))); madera = rampa(veta.outputs[0], (.3, (.075, .045, .028)), (.7, (.30, .20, .13)))
    mezcla = N('ShaderNodeMix'); mezcla.data_type = 'RGBA'; U(falta.outputs[0], mezcla.inputs[0]); U(tono.outputs[0], mezcla.inputs[6]); U(madera.outputs[0], mezcla.inputs[7]); U(mezcla.outputs[2], b.inputs['Base Color'])
    U(rampa(polvo.outputs[0], (.3, .44), (.7, .62)).outputs[0], b.inputs['Roughness'])
    alto = cuenta('SUBTRACT', cuenta('MULTIPLY', veta.outputs[0], .5).outputs[0], falta.outputs[0]); bulto = N('ShaderNodeBump'); bulto.inputs['Strength'].default_value = .5; bulto.inputs['Distance'].default_value = .0012; U(alto.outputs[0], bulto.inputs['Height']); U(bulto.outputs[0], b.inputs['Normal'])
    for i in range(-9, 14):
        bpy.ops.mesh.primitive_cube_add(size=1, location=(azar.uniform(-.4, .4), i * .17 + .06, -.02 + azar.uniform(-.0012, 0))); o = bpy.context.object
        o.scale = (5, .1675, .04); bpy.ops.object.transform_apply(location=False, scale=True); o.data.materials.append(m)
        k = o.modifiers.new('canto', 'BEVEL'); k.width = .003; k.segments = 3


def limon(pos, r, giro):
    m = material('limon', (.16, .33, .018), .34); t = m.node_tree; b = next(n for n in t.nodes if n.type == 'BSDF_PRINCIPLED')
    poros, bulto, mancha, mezcla = (t.nodes.new('ShaderNode' + n) for n in ('TexVoronoi', 'Bump', 'TexNoise', 'ValToRGB'))
    co = t.nodes.new('ShaderNodeTexCoord'); poros.inputs['Scale'].default_value = 34; bulto.inputs['Strength'].default_value = .16; bulto.inputs['Distance'].default_value = .02; mancha.inputs['Scale'].default_value = 2.2
    mezcla.color_ramp.elements[0].position = .38; mezcla.color_ramp.elements[0].color = (.07, .20, .012, 1); mezcla.color_ramp.elements[1].position = .7; mezcla.color_ramp.elements[1].color = (.36, .46, .04, 1)
    for a, z in ((co.outputs['Object'], poros.inputs[0]), (co.outputs['Object'], mancha.inputs[0]), (poros.outputs[0], bulto.inputs['Height']), (bulto.outputs[0], b.inputs['Normal']), (mancha.outputs[0], mezcla.inputs[0]), (mezcla.outputs[0], b.inputs['Base Color'])): t.links.new(a, z)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=40, radius=1); o = bpy.context.object; o.data.materials.append(m)
    for v in o.data.vertices: v.co *= 1 + .16 * max(0, abs(v.co.z) - .9) * 10 * (1 if v.co.z > 0 else .5) # la punta
    for p in o.data.polygons: p.use_smooth = True
    o.scale = (r, r, r * 1.12); o.rotation_euler = giro; o.location = pos


def grano():
    """Cristal irregular: un cubo de esquinas cortadas y movidas."""
    p = np.array([(x * a, y * b, z * c) for x in (-1, 1) for y in (-1, 1) for z in (-1, 1) for a, b, c in ((1, .62, .62), (.62, 1, .62), (.62, .62, 1))]) * .5 + azar.uniform(-.09, .09, (24, 3))
    m = material('sal', (.97, .91, .88), .2); b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['IOR'].default_value = 1.54 # sin transparencia: con miles de granos alarga el render y casi no se nota
    bm = bmesh.new()
    for x in p: bm.verts.new(x)
    bmesh.ops.convex_hull(bm, input=bm.verts)
    me = bpy.data.meshes.new('grano'); bm.to_mesh(me); bm.free(); me.materials.append(m)
    o = bpy.data.objects.new('grano', me); bpy.context.collection.objects.link(o); o.hide_render = True
    return o, m


def repartir(puntos, pieza):
    """Nodos de geometría: una copia de la pieza en cada punto, con su giro y su tamaño."""
    o = malla('sal', [tuple(p) for p in puntos], [], pieza.data.materials[0]); n = len(puntos)
    for nombre, tipo, dato in (('giro', 'FLOAT_VECTOR', azar.uniform(0, 6.28, (n, 3))), ('tam', 'FLOAT', azar.uniform(.55, 1.3, n) ** 1.7 * .0056)):
        a = o.data.attributes.new(nombre, tipo, 'POINT'); a.data.foreach_set('vector' if dato.ndim == 2 else 'value', dato.astype(np.float32).ravel())
    g = bpy.data.node_groups.new('repartir', 'GeometryNodeTree'); N, U = g.nodes.new, g.links.new
    for lado in ('INPUT', 'OUTPUT'): g.interface.new_socket('Geometry', in_out=lado, socket_type='NodeSocketGeometry')
    e, s, copia, cosa = N('NodeGroupInput'), N('NodeGroupOutput'), N('GeometryNodeInstanceOnPoints'), N('GeometryNodeObjectInfo'); cosa.inputs[0].default_value = pieza
    giro, tam = N('GeometryNodeInputNamedAttribute'), N('GeometryNodeInputNamedAttribute'); giro.data_type = 'FLOAT_VECTOR'; giro.inputs[0].default_value = 'giro'; tam.data_type = 'FLOAT'; tam.inputs[0].default_value = 'tam'
    U(e.outputs[0], copia.inputs['Points']); U(cosa.outputs['Geometry'], copia.inputs['Instance']); U(giro.outputs[0], copia.inputs['Rotation']); U(tam.outputs[0], copia.inputs['Scale']); U(copia.outputs[0], s.inputs[0])
    o.modifiers.new('repartir', 'NODES').node_group = g
    return o


def montar():
    limpio((.30, .42, .60), .22); bpy.ops.import_scene.gltf(filepath=MODELO)
    pez = next(o for o in bpy.data.objects if o.type == 'MESH')
    for n in pez.data.materials[0].node_tree.nodes:
        if n.type == 'BSDF_PRINCIPLED':
            for k in ('Metallic', 'Roughness'): # el mapa original refleja como metal y tapa el ojo
                for e in list(n.inputs[k].links): pez.data.materials[0].node_tree.links.remove(e)
            n.inputs['Metallic'].default_value = .25; n.inputs['Roughness'].default_value = .5; n.inputs['Specular IOR Level'].default_value = .22; n.inputs['Coat Weight'].default_value = .15; n.inputs['Coat Roughness'].default_value = .2
    # Echado de lado, cabeza a la izquierda, apoyado en la mesa
    pez.matrix_world = mathutils.Matrix.Rotation(math.radians(-90), 4, 'Z') @ mathutils.Matrix.Rotation(math.radians(-90), 4, 'Y') @ pez.matrix_world
    pez.data.transform(pez.matrix_world); pez.matrix_world.identity()
    c = np.array([v.co for v in pez.data.vertices]); centro = (c.min(0) + c.max(0)) / 2
    for v in pez.data.vertices: v.co -= V((centro[0], centro[1], c[:, 2].min() + .012))
    pez.data.update(); mesa()
    limon((.17, -.245, .035), .034, (1.2, .3, .5)); limon((.255, -.215, .034), .033, (1.5, .2, 2.2))

    # Alturas: el pescado visto desde arriba, y la forma final del montículo
    N = 150; X, Y = np.linspace(-.52, .52, N), np.linspace(-.30, .30, int(N * .6)); arbol = BVHTree.FromPolygons([v.co for v in pez.data.vertices], [p.vertices for p in pez.data.polygons])
    def piso(x, y): h = arbol.ray_cast(V((x, y, 1)), V((0, 0, -1)))[0]; return max(0, h.z) if h else 0
    fondo = np.array([[piso(x, y) for x in X] for y in Y])
    gx, gy = np.meshgrid(X, Y); d = (gx / .44) ** 2 + (gy / .225) ** 2
    ondas = .010 * np.sin(gx * 21 + 1) * np.cos(gy * 26) + .006 * np.sin(gx * 47 + gy * 31)
    cima = np.maximum(np.clip(1 - d, 0, None) ** .55 * (.150 + ondas), 0); cima = np.where(cima > .004, np.maximum(cima, (fondo + .014) * (fondo > .004)), 0)

    p = []; # posiciones finales, más densas donde el montículo es más alto
    while len(p) < GRANOS:
        x, y = azar.uniform(X[0], X[-1]), azar.uniform(Y[0], Y[-1]); i, j = int((y - Y[0]) / (Y[-1] - Y[0]) * (len(Y) - 1)), int((x - X[0]) / (X[-1] - X[0]) * (N - 1))
        if cima[i, j] > 0: p.append((x, y, piso(x, y), cima[i, j])) # altura exacta: con la de la cuadrícula se verían filas
        elif d[i, j] < 1.9 and azar.random() < .035: p.append((x, y, .0, .004)) # granos sueltos alrededor
    p = np.array(p); lleno = azar.random(len(p)) # a qué altura del montículo queda cada grano
    alto = p[:, 3] * lleno; encima = alto < p[:, 2] + .004 # los que caerían dentro del pescado se quedan sobre él
    lleno = np.where(encima, np.minimum((p[:, 2] + .004) / np.maximum(p[:, 3], .004), 1) * azar.uniform(.35, 1, len(p)), lleno); alto = np.where(encima, p[:, 2] + .003, alto + .002)
    final = np.c_[p[:, :2], alto]
    lugar = (p[:, 0] - X[0]) / (X[-1] - X[0]) # la mano va y viene de la cabeza a la cola
    hora = CAE + (TAPA - CAE) * np.clip(.04 + .84 * lleno + .07 * np.sin(lugar * 5 + lleno * 9) + azar.normal(0, .02, len(p)), 0, .985)
    pieza, _ = grano(); puntos = repartir(final, pieza)
    # Relleno bajo los granos, para que no se vea el pescado entre ellos
    caras = [(i * N + j, i * N + j + 1, (i + 1) * N + j + 1, (i + 1) * N + j) for i in range(len(Y) - 1) for j in range(N - 1) if cima[i, j] > .01 and cima[i + 1, j + 1] > .01 and cima[i, j + 1] > .01 and cima[i + 1, j] > .01]
    relleno = material('masa', (.90, .83, .80), .6); t = relleno.node_tree; celdas, bulto = t.nodes.new('ShaderNodeTexVoronoi'), t.nodes.new('ShaderNodeBump')
    celdas.inputs['Scale'].default_value = 190; bulto.inputs['Distance'].default_value = .006; t.links.new(t.nodes.new('ShaderNodeTexCoord').outputs['Object'], celdas.inputs[0]); t.links.new(celdas.outputs['Color'], bulto.inputs['Height'])
    t.links.new(bulto.outputs[0], next(n for n in t.nodes if n.type == 'BSDF_PRINCIPLED').inputs['Normal'])
    masa = malla('masa', [(x, y, 0) for y in Y for x in X], caras, relleno, True)

    luces = {'sol': area('sol', (-1.1, .9, 1.25), (0, 0, .05), .5, 62, (1, .93, .82)), 'cielo': area('cielo', (.9, -.7, 1.3), (0, 0, 0), 1.6, 13, (.70, .83, 1)), 'raso': area('raso', (.2, 1.5, .35), (0, 0, .06), 1.3, 12, (1, .96, .9), .3)}
    cam = camara(62, 5.6); cam.data.clip_start = .005
    return cam, luces, puntos, final, hora, masa, (gx, gy, fondo, cima)


#         entero              escamas a ras ......................       cae la sal ....................................  blanco
TIEMPO = [0,                 .20,                  .34,                   .46,               .70,               .88,               1]
OJO    = [(-.22, -.36, 1.02), (-.16, -.30, .42),    (.08, -.32, .32),     (.00, -.56, .44), (.03, -.68, .58), (0, -.40, .44), (0, -.05, .26)]
MIRA   = [(-.25, .04, 0),   (-.12, .03, .035),    (.07, .04, .045),     (-.02, .02, .06),  (0, .02, .06),      (0, .01, .12),      (0, .0, .13)]


def colocar(estudio, t, vertical):
    cam, luces, puntos, final, hora, masa, (gx, gy, fondo, cima) = estudio
    ojo, mira = curva(TIEMPO, OJO, t), curva(TIEMPO, MIRA, t)
    if vertical: # en el celular se mira desde la cabeza: el pescado sube por la pantalla y el texto queda abajo
        k = 1 - suave((t - .74) / .2); g = math.radians(-58) * k; d = (ojo - mira) * (1 + .12 * k)
        d = V((d.x * math.cos(g) - d.y * math.sin(g), d.x * math.sin(g) + d.y * math.cos(g), d.z * (1 + .25 * k)))
        mira = mira + V((-.10 + .12 * (1 - suave((t - .05) / .12)), -.07, 0)) * k; ojo = mira + d
    cam.location = ojo; apunta(cam, mira); cam.data.dof.focus_distance = (mira - ojo).length * .97
    cam.data.dof.aperture_fstop = 8.5
    # Cada grano: escondido, cayendo o en su sitio
    dura = .035; q = (t - hora) / dura
    z = np.where(q < 0, -5, final[:, 2] + np.clip(1 - q, 0, 1) * .55)
    p = final.copy(); p[:, 2] = z; p[:, 0] += np.clip(1 - q, 0, 1) * .05 * np.sin(final[:, 1] * 90)
    puntos.data.vertices.foreach_set('co', p.astype(np.float32).ravel()); puntos.data.update()
    nivel = np.clip((t - CAE - .07) / (TAPA - CAE - .05), 0, 1)
    h = cima * nivel - .018
    masa.data.vertices.foreach_set('co', np.dstack([gx, gy, h]).astype(np.float32).ravel()); masa.data.update()
    sal, fin = suave((t - .5) / .2), suave((t - .88) / .12); luces['cielo'].data.energy = 13 + 16 * sal + 50 * fin; luces['sol'].data.energy = 62 + 22 * sal + 30 * fin


if __name__ == '__main__':
    estudio = montar()
    rodar(lambda t, vertical: colocar(estudio, t, vertical), SALIDA, [('h', 72, 1600, 900), ('v', 48, 630, 1120)], muestras=14,
          solo=[0, .2, .32, .5, .62, .75, .88, 1] if '--prueba' in args else None)
