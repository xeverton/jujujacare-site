"""Juju Jacaré em 3D (Blender/bpy) — modelo procedural estilo animação de cinema.
uso: python3 juju3d.py still out.png [samples] [res%]"""
import bpy, math, sys
from mathutils import Vector

C = bpy.context; D = bpy.data


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def mat(name, col, rough=.45, sss=0.0, emit=0.0, spec=.4, coat=0.0):
    m = D.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1)
    b.inputs['Roughness'].default_value = rough
    if sss:
        b.inputs['Subsurface Weight'].default_value = sss
        b.inputs['Subsurface Radius'].default_value = (.3, .15, .08)
        b.inputs['Subsurface Scale'].default_value = .08
    b.inputs['Specular IOR Level'].default_value = spec
    if coat: b.inputs['Coat Weight'].default_value = coat
    if emit:
        b.inputs['Emission Color'].default_value = (*col, 1); b.inputs['Emission Strength'].default_value = emit
    return m


def smooth(o, lv=2):
    for p in o.data.polygons: p.use_smooth = True
    md = o.modifiers.new('sub', 'SUBSURF'); md.levels = lv; md.render_levels = lv


def sphere(name, loc, r, scale=(1, 1, 1), m=None, seg=48, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=seg // 2, radius=r, location=loc, rotation=rot)
    o = C.active_object; o.name = name; o.scale = scale
    for p in o.data.polygons: p.use_smooth = True
    if m: o.data.materials.append(m)
    return o


def ell(loc, r, m=None):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=40, ring_count=20, radius=1, location=loc)
    o = C.active_object; o.scale = r; return o


def capsule(p0, p1, r):
    p0, p1 = Vector(p0), Vector(p1); d = p1 - p0
    bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=r, depth=d.length, location=(p0 + p1) / 2)
    o = C.active_object; o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler(); return o


def meta_body(green):
    """corpo único: partes unidas por remesh voxel e suavizadas (sem emendas)"""
    ps = [ell((0, 0, .85), (.56, .46, .64)),            # tronco
          ell((0, -.04, 1.68), (.5, .48, .44)),        # cabeça
          ell((0, -.72, 1.56), (.34, .78, .22)),       # focinho longo e chato
          ell((0, -1.32, 1.58), (.3, .26, .2)),        # ponta larga
          ell((.11, -1.42, 1.74), (.075, .08, .06)), ell((-.11, -1.42, 1.74), (.075, .08, .06)),   # calombos das narinas
          ell((.2, -.2, 2.02), (.2, .14, .1)), ell((-.2, -.2, 2.02), (.2, .14, .1)),             # sobrancelhas/arcadas
          ell((.22, -.14, 2.06), (.22, .22, .22)), ell((-.22, -.14, 2.06), (.22, .22, .22))]
    for sx in (1, -1):
        ps += [ell((sx * .3, -.04, .3), (.22, .22, .3)), ell((sx * .32, -.24, .08), (.2, .3, .1)),
               ell((sx * .22, -.5, .06), (.07, .09, .06)), ell((sx * .32, -.53, .06), (.07, .09, .06)), ell((sx * .42, -.5, .06), (.07, .09, .06)),
               ]
    # rabo: curva com afinamento
    cu = D.curves.new('rabo', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = .34; cu.bevel_resolution = 6; cu.use_fill_caps = True
    sp = cu.splines.new('POLY'); pts = [(0, .25, .55), (.25, .8, .32), (.75, 1.25, .18), (1.4, 1.45, .12)]
    sp.points.add(len(pts) - 1)
    for i, (pt, co) in enumerate(zip(sp.points, pts)):
        pt.co = (*co, 1); pt.radius = 1 - .8 * i / 3
    t = D.objects.new('rabo', cu); C.collection.objects.link(t)
    C.view_layer.objects.active = t; t.select_set(True); bpy.ops.object.convert(target='MESH'); ps.append(t)
    bpy.ops.object.select_all(action='DESELECT')
    for o in ps: o.select_set(True)
    C.view_layer.objects.active = ps[0]; bpy.ops.object.join()
    o = C.active_object; o.name = 'juju_body'
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    r = o.modifiers.new('remesh', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = .022
    bpy.ops.object.modifier_apply(modifier='remesh')
    sm = o.modifiers.new('smooth', 'CORRECTIVE_SMOOTH'); sm.factor = .9; sm.iterations = 25; sm.smooth_type = 'LENGTH_WEIGHTED'
    sm2 = o.modifiers.new('smooth2', 'SMOOTH'); sm2.factor = .6; sm2.iterations = 12
    for p in o.data.polygons: p.use_smooth = True
    o.data.materials.append(green)
    return o


def make_arm(sx, green):
    """braço com pivô no ombro: objeto próprio para animar"""
    ps = [capsule((0, 0, 0), (sx * .34, -.28, -.4), .115), ell((sx * .36, -.3, -.44), (.135, .135, .135)),
          ell((0, 0, 0), (.13, .13, .13))]
    bpy.ops.object.select_all(action='DESELECT')
    for o in ps: o.select_set(True)
    C.view_layer.objects.active = ps[0]; bpy.ops.object.join(); o = C.active_object
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)   # pivô = ombro (origem do mundo)
    r = o.modifiers.new('remesh', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = .02; bpy.ops.object.modifier_apply(modifier='remesh')
    sm = o.modifiers.new('smooth', 'SMOOTH'); sm.factor = .6; sm.iterations = 10
    for p in o.data.polygons: p.use_smooth = True
    o.data.materials.append(green); o.location = (sx * .47, -.1, 1.12); o.name = 'braco_' + ('d' if sx > 0 else 'e')
    return o


def build_juju(root_loc=(0, 0, 0)):
    green = mat('verde', (0.20, 0.62, 0.16), rough=.5, sss=.15, coat=.05)
    nt = green.node_tree; bs = nt.nodes['Principled BSDF']
    tc = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(tc.outputs['Object'], sep.inputs[0])
    mp = nt.nodes.new('ShaderNodeMapRange'); mp.inputs['From Min'].default_value = -.3; mp.inputs['From Max'].default_value = .5
    nt.links.new(sep.outputs['Y'], mp.inputs['Value'])
    cr = nt.nodes.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].color = (0.24, 0.7, 0.18, 1); cr.color_ramp.elements[1].color = (0.1, 0.42, 0.09, 1)
    nt.links.new(mp.outputs['Result'], cr.inputs['Fac']); nt.links.new(cr.outputs['Color'], bs.inputs['Base Color'])
    vo = nt.nodes.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value = 26; vo.feature = 'DISTANCE_TO_EDGE'
    bm = nt.nodes.new('ShaderNodeBump'); bm.inputs['Strength'].default_value = .18; bm.inputs['Distance'].default_value = .02
    nt.links.new(tc.outputs['Object'], vo.inputs['Vector']); nt.links.new(vo.outputs['Distance'], bm.inputs['Height']); nt.links.new(bm.outputs['Normal'], bs.inputs['Normal'])
    belly = mat('barriga', (0.98, 0.90, 0.62), rough=.55, sss=.1)
    nb = belly.node_tree; bb = nb.nodes['Principled BSDF']
    wv = nb.nodes.new('ShaderNodeTexWave'); wv.bands_direction = 'Z'; wv.inputs['Scale'].default_value = 3.2; wv.wave_profile = 'SIN'
    tcb = nb.nodes.new('ShaderNodeTexCoord'); nb.links.new(tcb.outputs['Object'], wv.inputs['Vector'])
    bmb = nb.nodes.new('ShaderNodeBump'); bmb.inputs['Strength'].default_value = .35; nb.links.new(wv.outputs['Fac'], bmb.inputs['Height']); nb.links.new(bmb.outputs['Normal'], bb.inputs['Normal'])
    white = mat('branco', (0.97, 0.97, 0.97), rough=.15, coat=.6)
    iris = mat('iris', (0.42, 0.22, 0.08), rough=.2, coat=.8)
    black = mat('pupila', (0.01, 0.01, 0.015), rough=.1, coat=1)
    red = mat('cachecol', (0.85, 0.08, 0.08), rough=.75, sss=.05)
    dark = mat('boca', (0.25, 0.05, 0.05), rough=.6)
    tooth = mat('dente', (1, 1, .97), rough=.2)
    lid = mat('palpebra', (0.17, 0.52, 0.13), rough=.5, sss=.1)

    parts = []
    body = meta_body(green); parts.append(body)
    arms = [make_arm(1, green), make_arm(-1, green)]; parts += arms
    # barriga creme (placas)
    b = sphere('barriga', (0, -.3, .85), .5, (.82, .42, 1.06), belly); parts.append(b)
    # olhos grandes
    for sx in (1, -1):
        e = sphere('olho', (sx * .22, -.26, 2.1), .22, (1, .9, 1.08), white); parts.append(e)
        i = sphere('iris_' + ('d' if sx > 0 else 'e'), (sx * .21, -.44, 2.08), .12, (1, .45, 1.05), iris); parts.append(i)
        p = sphere('pupila_' + ('d' if sx > 0 else 'e'), (sx * .21, -.495, 2.08), .07, (1, .4, 1.05), black); parts.append(p)
        h = sphere('brilho_' + ('d' if sx > 0 else 'e'), (sx * .21 + .04, -.53, 2.14), .026, (1, .5, 1), mat('brilho', (1, 1, 1), emit=6)); parts.append(h)
        l = sphere('palpebra_' + ('d' if sx > 0 else 'e'), (sx * .22, -.15, 2.34), .232, (1.02, .9, .3), lid); parts.append(l)
        n = sphere('narina', (sx * .11, -1.48, 1.79), .03, (1, 1, .6), dark); parts.append(n)
    # boca: sorriso (curva) + dentinhos
    cu = D.curves.new('boca', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = .017; cu.bevel_resolution = 4
    sp = cu.splines.new('BEZIER')
    pts = [(-.34, -.52, 1.57), (-.32, -.8, 1.49), (-.28, -1.25, 1.47), (0, -1.56, 1.48), (.28, -1.25, 1.47), (.32, -.8, 1.49), (.34, -.52, 1.57)]
    sp.bezier_points.add(len(pts) - 1)
    for bp, co in zip(sp.bezier_points, pts):
        bp.co = co; bp.handle_left_type = bp.handle_right_type = 'AUTO'
    mo = D.objects.new('boca', cu); C.collection.objects.link(mo); mo.data.materials.append(dark); parts.append(mo)
    for sx in (1, -1):
        for k in range(5):
            y = -.62 - k * .2; x = sx * (.33 - .02 * k) if k < 4 else sx * .24
            down = k % 2 == 0
            bpy.ops.mesh.primitive_cone_add(vertices=12, radius1=.032, depth=.075, location=(x, y, 1.465 if down else 1.5),
                                            rotation=(math.pi if down else 0, 0, 0))
            t = C.active_object; t.data.materials.append(tooth); smooth(t, 1); parts.append(t)
    # escamas pontudas nas costas e no rabo
    scute = mat('escama', (0.08, 0.4, 0.07), rough=.55)
    path = [(0, .3, 2.0), (0, .45, 1.6), (0, .52, 1.2), (0, .5, .85), (.08, .7, .62), (.25, .95, .5), (.48, 1.18, .4), (.75, 1.33, .32), (1.05, 1.42, .26), (1.3, 1.46, .2)]
    for i, (x, y, z) in enumerate(path):
        r = .09 * (1 - .5 * i / len(path))
        for off in ((-.09, 0), (.09, 0)) if i < 4 else ((0, 0),):
            bpy.ops.mesh.primitive_cone_add(vertices=16, radius1=r, depth=r * 1.6, location=(x + off[0], y, z + .02))
            t = C.active_object; d = Vector((x, y, z)) - Vector((0, -.1, 1.0)); d.z *= .3
            t.rotation_euler = (Vector((0, .6, 1)).normalized()).to_track_quat('Z', 'Y').to_euler()
            t.data.materials.append(scute); smooth(t, 1); parts.append(t)
    # cachecol vermelho com listras brancas
    bpy.ops.mesh.primitive_torus_add(major_radius=.43, minor_radius=.14, location=(0, -.03, 1.26), rotation=(math.radians(6), 0, 0))
    s = C.active_object; s.scale = (1.08, .98, .8); smooth(s); parts.append(s)
    sm = mat('cachecol2', (0.85, 0.08, 0.08), rough=.75)
    nt = sm.node_tree; bsdf = nt.nodes['Principled BSDF']
    wave = nt.nodes.new('ShaderNodeTexWave'); wave.inputs['Scale'].default_value = 2.6; wave.wave_profile = 'SAW'; wave.bands_direction = 'DIAGONAL'
    ramp = nt.nodes.new('ShaderNodeValToRGB'); ramp.color_ramp.interpolation = 'CONSTANT'
    ramp.color_ramp.elements[0].color = (.85, .08, .08, 1); ramp.color_ramp.elements[1].position = .62; ramp.color_ramp.elements[1].color = (.97, .97, .95, 1)
    nt.links.new(wave.outputs['Fac'], ramp.inputs['Fac']); nt.links.new(ramp.outputs['Color'], bsdf.inputs['Base Color'])
    s.data.materials.append(sm)
    k = sphere('no', (.27, -.38, 1.2), .11, (1.1, .8, .9), sm); parts.append(k)
    for (lx, rz, h) in ((.3, -14, .42), (.4, -30, .34)):
        bpy.ops.mesh.primitive_cube_add(size=1, location=(lx, -.4, 1.2 - h / 2 - .05), rotation=(math.radians(10), math.radians(rz * .5), math.radians(rz)))
        tl = C.active_object; tl.scale = (.15, .05, h); smooth(tl, 2); tl.data.materials.append(sm); parts.append(tl)
    # agrupa
    root = D.objects.new('JUJU', None); C.collection.objects.link(root); root.location = root_loc
    for p in parts: p.parent = root
    return root


def scene_set(samples=64, pct=50):
    sc = C.scene
    sc.render.engine = 'CYCLES'; sc.cycles.samples = samples; sc.cycles.use_denoising = True
    sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 1920, 1080, pct
    sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'Medium High Contrast'
    w = D.worlds.new('w'); sc.world = w; w.use_nodes = True
    bg = w.node_tree.nodes['Background']; bg.inputs['Color'].default_value = (.35, .62, 1.0, 1); bg.inputs['Strength'].default_value = .6
    # chão gramado e fundo
    bpy.ops.mesh.primitive_plane_add(size=40, location=(0, 0, 0)); g = C.active_object
    g.data.materials.append(mat('grama', (0.22, 0.55, 0.1), rough=.9))
    trunk = mat('tronco', (.35, .2, .1), rough=.8); leaf = mat('folha', (.12, .48, .12), rough=.8, sss=.1); leaf2 = mat('folha2', (.18, .58, .14), rough=.8, sss=.1)
    for (x, y, h) in [(-7, 3.5, 2.6), (6.5, 7, 3.0), (-7.5, 10, 3.4), (-3.5, 13, 3.2), (9, 12, 3.6)]:
        bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=.2 * h / 3, depth=h + .4, location=(x, y, h / 2 - .2)); t = C.active_object; t.data.materials.append(trunk)
        for p in t.data.polygons: p.use_smooth = True
        for (dx, dz, r, m) in ((0, h, .9, leaf), (-.55, h - .35, .65, leaf2), (.55, h - .3, .7, leaf2)):
            sphere('copa', (x + dx * h / 3, y, dz), r * h / 3, (1, 1, .9), m)
    for (x, y, r) in [(-12, 18, 7), (5, 22, 9), (16, 16, 6)]:
        sphere('morro', (x, y, -r * .55), r, (1.4, 1, 1), mat('morro', (.25, .6, .16), rough=.9))
    import random; random.seed(3)
    pet = [mat('flor%d' % i, c, rough=.6) for i, c in enumerate([(1, .35, .5), (1, .85, .2), (.6, .45, 1), (1, 1, 1)])]
    mid = mat('miolo', (1, .8, .1), rough=.6)
    for k in range(70):
        x, y = random.uniform(-9, 9), random.uniform(-2, 10)
        if abs(x) < 1.6 and y < 2.5: continue
        m = random.choice(pet)
        for a in range(5):
            sphere('pet', (x + .09 * math.cos(a * 1.257), y + .09 * math.sin(a * 1.257), .06), .065, (1, 1, .35), m, seg=12)
        sphere('miolo', (x, y, .08), .045, (1, 1, .6), mid, seg=12)
    # luzes: principal suave, preenchimento e contraluz
    def area(name, loc, rot, size, energy, col=(1, 1, 1)):
        l = D.lights.new(name, 'AREA'); l.size = size; l.energy = energy; l.color = col
        o = D.objects.new(name, l); C.collection.objects.link(o); o.location = loc; o.rotation_euler = rot
    area('key', (-3, -4, 5), (math.radians(50), 0, math.radians(-35)), 4, 450, (1, .96, .9))
    area('fill', (4, -3, 2.5), (math.radians(70), 0, math.radians(50)), 5, 120, (.85, .9, 1))
    area('rim', (1.5, 3.5, 4), (math.radians(-50), 0, math.radians(160)), 2, 500, (1, .95, .85))
    sun = D.lights.new('sun', 'SUN'); sun.energy = 1.4; so = D.objects.new('sun', sun); C.collection.objects.link(so)
    so.rotation_euler = (math.radians(40), math.radians(10), math.radians(-30))
    cam = D.cameras.new('cam'); cam.lens = 50; co = D.objects.new('cam', cam); C.collection.objects.link(co)
    co.location = (4.6, -5.8, 2.4)
    d = Vector((0, -.35, 1.25)) - co.location; co.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    sc.camera = co
    cam.dof.use_dof = True; cam.dof.focus_distance = d.length; cam.dof.aperture_fstop = 4


if __name__ == '__main__':
    reset()
    build_juju()
    smp = int(sys.argv[3]) if len(sys.argv) > 3 else 48
    pct = int(sys.argv[4]) if len(sys.argv) > 4 else 50
    scene_set(smp, pct)
    C.scene.render.filepath = sys.argv[2]
    bpy.ops.render.render(write_still=True)
