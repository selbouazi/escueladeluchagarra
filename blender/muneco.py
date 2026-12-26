# Muñeco de entreno de cuero negro; en rojo, con qué se golpea en cada disciplina. Uso: blender -b -P blender/muneco.py -- <pose|todas> <lado> <muestras>
import bpy, math, sys, os
from mathutils import Vector
q_, LADO, N = sys.argv[-3], int(sys.argv[-2]), int(sys.argv[-1]); D = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'salida')
# cabeza, cuello, cadera, codo/mano de delante, codo/mano de detrás, rodilla/pie de delante, rodilla/pie de detrás (px; suelo en 442)
P = {'boxeo': ([212, 92, 196, 138, 178, 255, 268, 142, 344, 128, 214, 196, 246, 132, 236, 330, 246, 424, 146, 334, 88, 420], 'mano'),
 'muaythai': ([168, 88, 170, 134, 192, 254, 236, 176, 262, 108, 236, 118, 178, 160, 296, 232, 268, 330, 180, 340, 166, 426], 'mano codo rodilla tibia'),
 'k1': ([112, 118, 136, 154, 186, 252, 176, 196, 172, 128, 98, 210, 62, 262, 272, 190, 362, 108, 194, 340, 182, 426], 'mano rodilla tibia'),
 'mma': ([262, 178, 228, 206, 136, 268, 290, 256, 352, 238, 240, 286, 306, 306, 232, 330, 216, 424, 104, 352, 34, 420], 'mano codo rodilla tibia'),
 'bjj': ([70, 380, 112, 392, 218, 408, 172, 330, 236, 300, 146, 316, 212, 264, 284, 312, 356, 262, 268, 292, 318, 214], 'mano'),
 'musculacion': ([200, 112, 200, 158, 200, 270, 268, 122, 256, 52, 132, 122, 144, 52, 238, 346, 246, 424, 162, 346, 154, 424], 'mano')}
def escena(k):
    bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; p, usa = P[k]
    def V(i, z=0): return Vector(((p[i * 2] - 205) / 230, z, (442 - p[i * 2 + 1]) / 230))
    def cuero(n, c, r):
        m = bpy.data.materials.new(n); m.use_nodes = True; t = m.node_tree; b = t.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*c, 1); b.inputs['Roughness'].default_value = r; b.inputs['Coat Weight'].default_value = .15; b.inputs['Coat Roughness'].default_value = .3
        g = t.nodes.new('ShaderNodeTexCoord'); v = t.nodes.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value = 90; x = t.nodes.new('ShaderNodeTexNoise'); x.inputs['Scale'].default_value = 9; a = t.nodes.new('ShaderNodeMath'); a.operation = 'MULTIPLY_ADD'; a.inputs[1].default_value = 4
        for w in (v, x): t.links.new(g.outputs['Object'], w.inputs['Vector'])
        t.links.new(x.outputs[0], a.inputs[0]); t.links.new(v.outputs[0], a.inputs[2]); u = t.nodes.new('ShaderNodeBump'); u.inputs['Strength'].default_value = .3; u.inputs['Distance'].default_value = .006; t.links.new(a.outputs[0], u.inputs['Height']); t.links.new(u.outputs[0], b.inputs['Normal']); return m
    NEG, ROJ, HIL = cuero('n', (.016, .015, .016), .42), cuero('r', (.60, .004, .014), .38), cuero('h', (.6, .58, .55), .8)
    piezas = []
    def bola(c, r, e=(1, 1, 1), rot=None):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=40, ring_count=24, radius=r, location=c); o = bpy.context.object; o.scale = e
        if rot: o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = rot
        return o
    def cono(a, b, r1, r2):
        d = b - a; bpy.ops.mesh.primitive_cone_add(vertices=40, radius1=r1, radius2=r2, depth=d.length, location=(a + b) / 2); o = bpy.context.object; o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = d.to_track_quat('Z', 'Y'); return o
    def funde(obs, m, vox=.012, lis=10):
        bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in obs]; bpy.context.view_layer.objects.active = obs[0]; bpy.ops.object.join(); o = bpy.context.object; bpy.ops.object.transform_apply(location=False, rotation=True, scale=True); r = o.modifiers.new('r', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = vox; r.use_smooth_shade = True; s = o.modifiers.new('s', 'SMOOTH'); s.factor = .5; s.iterations = lis; o.data.materials.clear(); o.data.materials.append(m); return o
    def seg(a, b, ra, rm, rb):
        c = a.lerp(b, .38); return [bola(a, ra), bola(b, rb), cono(a, c, ra, rm), cono(c, b, rm, rb), bola(c, rm)]
    ZH, ZC = .17, .10; cab, cue, cad = V(0), V(1), V(2); cab = cue + (cab - cue) * .8; eje = (cue - cad).normalized(); der = eje.to_track_quat('Z', 'Y')
    h1, h2 = cue + Vector((0, -ZH, 0)) - eje * .05, cue + Vector((0, ZH, 0)) - eje * .05; c1, c2 = cad + Vector((0, -ZC, 0)), cad + Vector((0, ZC, 0))
    e1, m1, e2, m2 = V(3, -.24), V(4, -.16), V(5, .24), V(6, .16); r1, t1, r2, t2 = V(7, -.14), V(8, -.13), V(9, .14), V(10, .13)
    pecho, cint = cad.lerp(cue, .72), cad.lerp(cue, .3)
    cuerpo = [bola(pecho, .17, (.78, 1.15, 1.0), der), bola(cint, .135, (.82, 1.08, 1.1), der), bola(cad, .14, (.9, 1.15, .9), der), cono(cad, pecho, .12, .15), bola(h1, .082), bola(h2, .082), cono(cue - eje * .06, cab, .075, .062)]
    cuerpo += seg(h1, e1, .075, .07, .052) + seg(e1, m1, .054, .058, .04) + seg(h2, e2, .075, .07, .052) + seg(e2, m2, .054, .058, .04)
    for a, b, c in ((c1, r1, t1), (c2, r2, t2)): cuerpo += seg(a, b, .105, .102, .068) + seg(b, c, .07, .075, .045) + [bola(c + Vector((.05, 0, -.02)), .05, (1.7, .9, .72))]
    funde(cuerpo, NEG); dc = (cab - cue).normalized().to_track_quat('Z', 'Y'); funde([bola(cab, .105, (1.0, .84, 1.22), dc), bola(cab - (cab - cue).normalized() * .05 + Vector((.02, 0, 0)), .08, (1, .85, 1), dc)], NEG)
    def guante(c, v): d = (c - v).normalized(); r = d.to_track_quat('Z', 'Y'); funde([bola(c + d * .03, .088, (.92, .9, 1.12), r), bola(c + d * .01 + Vector((0, 0, .055)), .045, (.9, .8, 1.3), r)], ROJ, .009, 8); cono(c - d * .13, c - d * .04, .052, .06).data.materials.append(HIL if False else ROJ)
    def malla(ob): ob.data.materials.clear(); ob.data.materials.append(ROJ); bpy.context.view_layer.objects.active = ob; [setattr(f, 'use_smooth', True) for f in ob.data.polygons]
    if k == 'musculacion':
        for c in (m1, m2): malla(bola(c, .062))
        z = m1.z + .01; x = (m1.x + m2.x) / 2
        hier = bpy.data.materials.new('hi'); hier.use_nodes = True; hb = hier.node_tree.nodes['Principled BSDF']; hb.inputs['Metallic'].default_value = 1; hb.inputs['Base Color'].default_value = (.55, .55, .56, 1); hb.inputs['Roughness'].default_value = .28
        cono(Vector((x - .75, 0, z)), Vector((x + .75, 0, z)), .016, .016).data.materials.append(hier)
        for s in (-1, 1):
            for dx, r in ((.52, .2), (.58, .2), (.635, .15)): o = cono(Vector((x + s * dx, 0, z)), Vector((x + s * (dx + .045), 0, z)), r, r); o.data.materials.append(NEG); b = o.modifiers.new('b', 'BEVEL'); b.width = .012; b.segments = 4
    elif k == 'bjj': [malla(bola(c, .062, (1, .8, 1.15))) for c in (m1, m2)]
    else: guante(m1, e1); guante(m2, e2)
    if 'codo' in usa: [malla(bola(c, .068)) for c in (e1, e2)]
    if 'rodilla' in usa: [malla(bola(c, .092)) for c in (r1, r2)]
    if 'tibia' in usa:
        for a, b in ((r1, t1), (r2, t2)): funde(seg(a.lerp(b, .2), a.lerp(b, .86), .083, .088, .06), ROJ, .009, 8)
    if k == 'bjj': [malla(o) for o in ()]
    bpy.ops.mesh.primitive_plane_add(size=30, location=(0, 0, min(t1.z, t2.z, cad.z - .07) - .06 if k == 'bjj' else -.005)); suelo = bpy.context.object; suelo.is_shadow_catcher = True
    if k == 'bjj': suelo.location.z = cad.z - .15
    def luz(l, e, t, c, h=(0, 0, .9)):
        d = bpy.data.lights.new('a', 'AREA'); d.energy = e; d.size = t; d.color = c; o = bpy.data.objects.new('a', d); o.location = l; S.collection.objects.link(o); o.rotation_euler = (Vector(h) - Vector(l)).to_track_quat('-Z', 'Y').to_euler()
    luz((-2.2, -3, 3.2), 190, 1.4, (1, .97, .93)); luz((2.8, .8, 2.4), 210, .9, (.9, .95, 1)); luz((-2.6, 1.6, 1.8), 150, .8, (1, .95, .9)); luz((.6, -3.5, .6), 40, 2, (1, 1, 1))
    w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.8, .8, .82, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .22
    c = bpy.data.cameras.new('c'); c.lens = 62; o = bpy.data.objects.new('c', c); o.location = (1.35, -4.6, 1.35); o.rotation_euler = (Vector((0, 0, .93)) - o.location).to_track_quat('-Z', 'Y').to_euler(); S.collection.objects.link(o); S.camera = o; c.sensor_fit = 'VERTICAL'; c.sensor_height = 30
    if 'cycles' not in bpy.context.preferences.addons: bpy.ops.preferences.addon_enable(module='cycles')
    q = bpy.context.preferences.addons['cycles'].preferences; q.compute_device_type = 'OPTIX'; q.get_devices(); [setattr(d, 'use', True) for d in q.devices]
    S.render.engine = 'CYCLES'; S.cycles.samples = N; S.cycles.use_denoising = True; S.cycles.device = 'GPU'; S.render.film_transparent = True; S.view_settings.view_transform = 'Standard'; S.view_settings.exposure = -1.15
    S.render.resolution_x = S.render.resolution_y = LADO; S.render.filepath = os.path.join(D, f'm-{k}.png'); bpy.ops.render.render(write_still=True)
for k in (P if q_ == 'todas' else [q_]): escena(k)
