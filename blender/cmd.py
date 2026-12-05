"""Juju Jacaré – teste de personagem no Blender 5.3 (toon + contorno suave).
Roda:  python3 juju3d.py [preview|anim]   (ou dentro do Blender: Scripting > Run)
"""
import bpy, math, sys
from mathutils import Vector

ARG = 'gui'

def hexc(h, k=1.0):
    h = h.lstrip('#'); c = [int(h[i:i+2], 16)/255 for i in (0, 2, 4)]
    c = [min(1, x*k) for x in c]
    return [((x/12.92) if x <= 0.04045 else ((x+0.055)/1.055)**2.4) for x in c] + [1]

# ---------- cena limpa ----------
sc = bpy.context.scene or bpy.data.scenes[0]
for ob in list(sc.objects): bpy.data.objects.remove(ob, do_unlink=True)
for coll in (bpy.data.meshes, bpy.data.materials, bpy.data.cameras, bpy.data.lights, bpy.data.worlds):
    for d in list(coll):
        if d.users == 0: coll.remove(d)
sc.render.fps = 24; sc.frame_start = 1; sc.frame_end = 96
sc.view_settings.view_transform = 'Standard'
world = bpy.data.worlds.new('Ceu'); sc.world = world
world.use_nodes = True
world.node_tree.nodes['Background'].inputs[0].default_value = hexc('#cdefff')

LIGHT = Vector((-0.45, -0.65, 0.65)).normalized()
MATS = {}

def toon(name, col, stripes=None, outline_k=0.5):
    """Material chapado: cor base + 1 sombra + brilho, igual ao desenho."""
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; N = nt.nodes; L = nt.links; N.clear()
    out = N.new('ShaderNodeOutputMaterial')
    geo = N.new('ShaderNodeNewGeometry')
    dot = N.new('ShaderNodeVectorMath'); dot.operation = 'DOT_PRODUCT'
    dot.inputs[1].default_value = LIGHT
    L.new(geo.outputs['Normal'], dot.inputs[0])
    ramp = N.new('ShaderNodeValToRGB'); r = ramp.color_ramp
    r.interpolation = 'EASE'
    r.elements[0].position = 0.15; r.elements[0].color = (0.70, 0.74, 0.80, 1)
    r.elements[1].position = 0.6; r.elements[1].color = (1, 1, 1, 1)
    e = r.elements.new(0.95); e.color = (1.18, 1.18, 1.12, 1)
    mp = N.new('ShaderNodeMapRange'); mp.inputs[1].default_value = -1
    L.new(dot.outputs['Value'], mp.inputs[0]); L.new(mp.outputs[0], ramp.inputs[0])
    base = N.new('ShaderNodeRGB'); base.outputs[0].default_value = hexc(col)
    src = base.outputs[0]
    if stripes:                       # listras da barriga
        tc = N.new('ShaderNodeTexCoord'); sep = N.new('ShaderNodeSeparateXYZ')
        L.new(tc.outputs['Object'], sep.inputs[0])
        sn = N.new('ShaderNodeMath'); sn.operation = 'SINE'
        mul = N.new('ShaderNodeMath'); mul.operation = 'MULTIPLY'; mul.inputs[1].default_value = 24
        sq = N.new('ShaderNodeMath'); sq.operation = 'MULTIPLY'; L.new(sep.outputs['X'], sq.inputs[0]); L.new(sep.outputs['X'], sq.inputs[1])
        ad = N.new('ShaderNodeMath'); ad.operation = 'MULTIPLY_ADD'; L.new(sq.outputs[0], ad.inputs[0]); ad.inputs[1].default_value = 0.9
        L.new(sep.outputs['Z'], ad.inputs[2])
        L.new(ad.outputs[0], mul.inputs[0]); L.new(mul.outputs[0], sn.inputs[0])
        gt = N.new('ShaderNodeMath'); gt.operation = 'GREATER_THAN'; gt.inputs[1].default_value = 0.9
        L.new(sn.outputs[0], gt.inputs[0])
        mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'
        L.new(gt.outputs[0], mx.inputs['Factor']); L.new(src, mx.inputs['A'])
        mx.inputs['B'].default_value = hexc(stripes); src = mx.outputs['Result']
    mul = N.new('ShaderNodeMix'); mul.data_type = 'RGBA'; mul.blend_type = 'MULTIPLY'
    mul.inputs['Factor'].default_value = 1
    L.new(src, mul.inputs['A']); L.new(ramp.outputs['Color'], mul.inputs['B'])
    em = N.new('ShaderNodeEmission'); L.new(mul.outputs['Result'], em.inputs[0])
    L.new(em.outputs[0], out.inputs[0])
    # contorno: mesma cor, mais escura (padrão aprovado)
    o = bpy.data.materials.new(name + '_linha'); o.use_nodes = True
    o.use_backface_culling = True
    nt = o.node_tree; N = nt.nodes; L = nt.links; N.clear()
    out = N.new('ShaderNodeOutputMaterial'); geo = N.new('ShaderNodeNewGeometry')
    em = N.new('ShaderNodeEmission'); em.inputs[0].default_value = hexc(col, outline_k)
    tr = N.new('ShaderNodeBsdfTransparent'); mix = N.new('ShaderNodeMixShader')
    L.new(geo.outputs['Backfacing'], mix.inputs[0])
    L.new(em.outputs[0], mix.inputs[1]); L.new(tr.outputs[0], mix.inputs[2])
    L.new(mix.outputs[0], out.inputs[0])
    MATS[name] = (m, o); return m, o

def finish(ob, mat, line=0.04, outline=True):
    m, o = mat
    ob.data.materials.append(m); ob.data.materials.append(o)
    for p in ob.data.polygons: p.use_smooth = True
    if outline and line > 0:
        s = ob.modifiers.new('Contorno', 'SOLIDIFY')
        s.thickness = line; s.offset = 1; s.use_flip_normals = True
        s.use_rim = False; s.material_offset = 1
    return ob

def link(ob, parent=None):
    sc.collection.objects.link(ob)
    if parent: ob.parent = parent
    return ob

def ball(name, loc, scale, mat, parent=None, rot=(0, 0, 0), line=0.022, seg=40):
    import bmesh
    me = bpy.data.meshes.new(name); bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=seg//2, radius=1)
    for v in bm.verts: v.co = Vector((v.co.x*scale[0], v.co.y*scale[1], v.co.z*scale[2]))
    bm.to_mesh(me); bm.free()
    ob = link(bpy.data.objects.new(name, me), parent)
    ob.location = loc; ob.rotation_euler = rot
    return finish(ob, mat, line)

def blob(name, parts, mat, parent=None, loc=(0, 0, 0), line=0.022, voxel=0.02):
    """Várias esferas fundidas numa peça só (sem linha de costura)."""
    import bmesh
    bm = bmesh.new()
    for p in parts:
        c, sz = Vector(p[0]), p[1]
        rot = p[2] if len(p) > 2 else None
        tmp = bmesh.new(); bmesh.ops.create_uvsphere(tmp, u_segments=32, v_segments=16, radius=1)
        from mathutils import Euler
        for v in tmp.verts:
            q = Vector((v.co.x*sz[0], v.co.y*sz[1], v.co.z*sz[2]))
            if rot: q.rotate(Euler(rot))
            v.co = q + c
        me_t = bpy.data.meshes.new('t'); tmp.to_mesh(me_t); tmp.free(); bm.from_mesh(me_t); bpy.data.meshes.remove(me_t)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    ob = link(bpy.data.objects.new(name, me), parent); ob.location = loc
    rm = ob.modifiers.new('Fundir', 'REMESH'); rm.mode = 'VOXEL'; rm.voxel_size = voxel
    sm = ob.modifiers.new('Suavizar', 'CORRECTIVE_SMOOTH'); sm.iterations = 25; sm.factor = 0.8; sm.use_only_smooth = True
    return finish(ob, mat, line)

def cone(name, loc, r, h, mat, parent=None, rot=(0, 0, 0), line=0.0):
    import bmesh
    me = bpy.data.meshes.new(name); bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=16, radius1=r, radius2=0.0, depth=h)
    bm.to_mesh(me); bm.free()
    ob = link(bpy.data.objects.new(name, me), parent)
    ob.location = loc; ob.rotation_euler = rot
    return finish(ob, mat, line, outline=line > 0)

def meta(name, elems, mat, parent=None, loc=(0, 0, 0), line=0.022):
    """Metaballs = partes que se fundem sem costura (pedido do canal)."""
    mb = bpy.data.metaballs.new(name); mb.resolution = 0.035; mb.render_resolution = 0.035
    for e in elems:
        el = mb.elements.new(); el.co = e[0]; el.radius = e[1]
        if len(e) > 2:
            el.type = 'ELLIPSOID'; el.size_x, el.size_y, el.size_z = e[2]
    ob = link(bpy.data.objects.new(name, mb))
    ob.location = loc
    bpy.context.view_layer.update() if bpy.context.view_layer else None
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg))
    bpy.data.objects.remove(ob)
    obm = link(bpy.data.objects.new(name, me), parent); obm.location = loc
    return finish(obm, mat, line)

def empty(name, loc, parent=None):
    e = link(bpy.data.objects.new(name, None), parent); e.location = loc
    e.empty_display_size = 0.2; return e

# ---------- cores do canal ----------
GREEN = toon('Verde', '#5cc93b'); GREEN_D = toon('VerdeEscuro', '#2f9a37')
LIGHTG = toon('VerdeClaro', '#9be27a')
BELLY = toon('Barriga', '#fff0a0', stripes='#e3c98a', outline_k=0.62)
SCARF = toon('Cachecol', '#ff4d5e'); YEL = toon('Amarelo', '#ffd43b')
WHITE = toon('Branco', '#ffffff', outline_k=0.55); IRIS = toon('Iris', '#6b3f22')
BLACK = toon('Pupila', '#1d1020'); MOUTH = toon('Boca', '#c0263a')
CREAM = toon('Unha', '#fff3c4'); PINK = toon('Bochecha', '#ff9aa0')
FLOOR = toon('Chao', '#8ee06a', outline_k=0.8)

# ---------- montagem (proporções do desenho oficial de frente) ----------
root = empty('Juju', (0, 0, 0))
ball('Chao', (0, 0.8, -0.05), (12, 8, 0.05), FLOOR, line=0)
ball('Sombra', (-0.3, 0.2, 0.005), (1.5, 0.6, 0.01), toon('Sombra', '#6cbf4c'), line=0)
hip = empty('Quadril', (0, 0, 0), root)
for sx, nm in ((-1, 'E'), (1, 'D')):
    ball('Pe' + nm, (sx*0.4, -0.12, 0.12), (0.36, 0.42, 0.13), GREEN, hip)
    for i, dx in enumerate((-0.14, 0, 0.14)):
        ball(f'Dedo{nm}{i}', (sx*0.4 + dx, -0.5, 0.08), (0.07, 0.06, 0.055), CREAM, hip, line=0.014)
# corpo em pera + pescoço visível + rabo para a ESQUERDA (peça única)
blob('Corpo', [((0, 0, 0.75), (0.72, 0.58, 0.66)), ((0, 0.02, 1.22), (0.52, 0.46, 0.42)),
               ((0, 0, 1.68), (0.32, 0.3, 0.4)),
               ((-0.55, 0.35, 0.36), (0.38, 0.34, 0.26)), ((-1.0, 0.45, 0.26), (0.4, 0.3, 0.22)),
               ((-1.45, 0.52, 0.18), (0.34, 0.24, 0.16)), ((-1.85, 0.56, 0.12), (0.26, 0.18, 0.1)),
               ((-2.2, 0.58, 0.08), (0.16, 0.08, 0.05))], GREEN, hip)
ball('Barriga', (0, -0.42, 0.78), (0.47, 0.2, 0.6), BELLY, hip, line=0.02)
for i, (x, z) in enumerate(((-0.8, 0.6), (-1.2, 0.48), (-1.6, 0.36))):
    cone(f'Espinho{i}', (x, 0.42 + i*0.04, z), 0.11 - i*0.015, 0.2, GREEN_D, hip, rot=(0, -0.15, 0), line=0.014)
# braços caídos ao lado do corpo
arms = {}
for sx, nm in ((-1, 'E'), (1, 'D')):
    sh_ = empty('Ombro' + nm, (sx*0.6, -0.08, 1.28), hip)
    blob('Braco' + nm, [((0, 0, 0), (0.15, 0.15, 0.15)), ((sx*0.08, -0.03, -0.3), (0.14, 0.14, 0.3)),
                        ((sx*0.15, -0.06, -0.66), (0.2, 0.17, 0.18))], GREEN, sh_)
    for i, dx in enumerate((-0.12, 0, 0.12)):
        ball(f'Dedinho{nm}{i}', (sx*0.15 + dx, -0.16, -0.8), (0.065, 0.06, 0.06), LIGHTG, sh_, line=0.014)
    arms[nm] = sh_
# cachecol grosso + ponta caída na frente com listras amarelas
import bmesh
me = bpy.data.meshes.new('Cachecol'); bm = bmesh.new()
bmesh.ops.create_cone(bm, cap_ends=False, segments=48, radius1=0.55, radius2=0.42, depth=0.34)
bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=0.1)
bm.to_mesh(me); bm.free()
scarf = link(bpy.data.objects.new('Cachecol', me), hip); scarf.location = (0, 0, 1.55)
s_ = scarf.modifiers.new('Sub', 'SUBSURF'); s_.levels = 2; s_.render_levels = 2
finish(scarf, SCARF, 0.025)
me = bpy.data.meshes.new('PontaCachecol'); bm = bmesh.new()
bmesh.ops.create_cube(bm, size=1)
for v in bm.verts:
    w = 0.13 if v.co.z > 0 else 0.17
    v.co = Vector((v.co.x*2*w, v.co.y*0.08, v.co.z*0.62))
bm.to_mesh(me); bm.free()
pt = link(bpy.data.objects.new('PontaCachecol', me), hip); pt.location = (0.24, -0.58, 1.16); pt.rotation_euler = (0.12, 0.28, 0)
bv = pt.modifiers.new('Bevel', 'BEVEL'); bv.width = 0.02; bv.segments = 2
finish(pt, SCARF, 0.025)
for i, z in enumerate((0.12, -0.02)):
    st = ball(f'Listra{i}', (0, -0.05, z), (0.12, 0.012, 0.028), YEL, pt, line=0)
# cabeça grande, focinho largo virado para a direita
neck = empty('Pescoco', (0, 0, 1.92), hip)
head = empty('Cabeca', (0, 0, 0), neck); head.rotation_euler = (0, 0, math.radians(68))
blob('Cranio', [((0, 0.2, 0.32), (0.62, 0.58, 0.5)), ((0, -0.45, 0.3), (0.52, 0.6, 0.36)),
                ((0, -0.95, 0.26), (0.45, 0.5, 0.28)), ((0, -1.35, 0.27), (0.38, 0.3, 0.24))], GREEN, head)
ball('Mandibula', (0, -0.72, -0.12), (0.42, 0.88, 0.14), LIGHTG, head)
ball('Boca', (0, -0.78, 0.0), (0.4, 0.78, 0.1), MOUTH, head, line=0.014)
for i in range(5):
    y = -0.75 - i*0.16
    cone(f'DenteC{i}', (-0.4 + i*0.01, y, 0.02), 0.045, 0.1, WHITE, head, rot=(math.pi, 0, 0), line=0.008)
    cone(f'DenteB{i}', (-0.39, y - 0.08, -0.02), 0.04, 0.09, WHITE, head, line=0.008)
for sx in (-1, 1):
    ball(f'Narina{sx}', (sx*0.13, -1.45, 0.47), (0.06, 0.08, 0.04), GREEN_D, head, line=0)

# olhos: grandes, juntinhos, em cima da cabeça, com anel verde (ficam virados p/ câmera)
eyes = []
for nm, pos, r in (('A', (-0.18, -0.22, 0.88), 0.37), ('B', (0.45, 0.0, 0.83), 0.33)):
    ball('Calombo' + nm, pos, (r, r*0.8, r), GREEN, neck)
    ey = empty('Olho' + nm, Vector(pos) + Vector((0, -r*0.42, 0.01)), neck)
    w = r*0.8
    ball('Branco' + nm, (0, 0, 0), (w, w*0.6, w), WHITE, ey, line=0.024)
    ball('Iris' + nm, (w*0.18, -w*0.5, -w*0.05), (w*0.55, w*0.2, w*0.58), IRIS, ey, line=0)
    ball('Pupila' + nm, (w*0.22, -w*0.62, -w*0.05), (w*0.33, w*0.1, w*0.35), BLACK, ey, line=0)
    ball('Brilho' + nm, (w*0.05, -w*0.72, w*0.15), (w*0.13, w*0.05, w*0.13), WHITE, ey, line=0)
    ball('Brilho2' + nm, (w*0.38, -w*0.72, -w*0.2), (w*0.06, w*0.04, w*0.06), WHITE, ey, line=0)
    eyes.append(ey)
# bochecha suave
bl = ball('Bochecha', (-0.32, -0.55, 0.3), (0.18, 0.03, 0.14), toon('BochechaSuave', '#e8907a'), neck, line=0)
bm_ = bl.data.materials[0]; bm_.blend_method = 'BLEND' if hasattr(bm_, 'blend_method') else None
nt = bm_.node_tree; N = nt.nodes; L = nt.links
outn = [n for n in N if n.type == 'OUTPUT_MATERIAL'][0]; emn = [n for n in N if n.type == 'EMISSION'][0]
tc = N.new('ShaderNodeTexCoord'); gr = N.new('ShaderNodeTexGradient'); gr.gradient_type = 'SPHERICAL'
L.new(tc.outputs['Generated'], gr.inputs[0])
tc2 = N.new('ShaderNodeTexCoord'); vm = N.new('ShaderNodeVectorMath'); vm.operation = 'LENGTH'
L.new(tc2.outputs['Object'], vm.inputs[0])
mr = N.new('ShaderNodeMapRange'); mr.inputs[1].default_value = 0.05; mr.inputs[2].default_value = 0.18
mr.inputs[3].default_value = 0.6; mr.inputs[4].default_value = 1.0
L.new(vm.outputs['Value'], mr.inputs[0])
tr = N.new('ShaderNodeBsdfTransparent'); mx = N.new('ShaderNodeMixShader')
L.new(mr.outputs[0], mx.inputs[0]); L.new(emn.outputs[0], mx.inputs[1]); L.new(tr.outputs[0], mx.inputs[2])
L.new(mx.outputs[0], outn.inputs[0])

# ---------- animação de teste (4 s): balanço, tchauzinho, piscada ----------
def key(ob, path, f, val):
    setattr(ob, path, val); ob.keyframe_insert(path, frame=f)
for f in range(1, 97, 6):
    t = (f - 1) / 24
    key(hip, 'location', f, (0, 0, abs(math.sin(t*math.pi*1.5))*0.07))
    key(hip, 'scale', f, (1 + math.cos(t*math.pi*3)*0.012, 1, 1 - math.cos(t*math.pi*3)*0.012))
    key(neck, 'rotation_euler', f, (0, math.sin(t*math.pi*1.5)*0.05, math.sin(t*math.pi*0.75)*0.06))
    wave = 0.6 < t < 3.4
    key(arms['E'], 'rotation_euler', f, (-0.35 if wave else 0, math.radians(125 + math.sin(t*math.pi*4)*25) if wave else 0, 0))
    key(arms['D'], 'rotation_euler', f, (0, math.sin(t*math.pi*1.5)*0.08, 0))
for ey in eyes:
    for f, z in ((1, 1), (40, 1), (43, 0.08), (46, 1), (80, 1), (83, 0.08), (86, 1)):
        key(ey, 'scale', f, (1, 1, z))

# ---------- câmera ----------
cam = bpy.data.objects.new('Camera', bpy.data.cameras.new('Camera')); link(cam)
cam.location = (-0.9, -10.5, 2.0); cam.data.lens = 70
tr = cam.constraints.new('TRACK_TO'); tgt = empty('Alvo', (0.0, 0, 1.6)); tr.target = tgt
sc.camera = cam

# ---------- render ----------
r = sc.render
r.resolution_x = r.resolution_y = 1080
if ARG in ('preview', 'anim'):
    sc.render.engine = 'CYCLES'; sc.cycles.samples = 12; sc.cycles.use_denoising = False
    sc.cycles.max_bounces = 0; sc.cycles.transparent_max_bounces = 16
    sc.cycles.device = 'CPU'
    if ARG == 'preview':
        r.filepath = '/home/claude/blender/out/juju_preview.png'; sc.frame_set(60)
        bpy.ops.render.render(write_still=True)
    else:
        r.resolution_x = r.resolution_y = 720
        r.filepath = '/home/claude/blender/out/frames/f_'
        bpy.ops.render.render(animation=True)
else:
    sc.render.engine = 'BLENDER_EEVEE'
    for win in bpy.context.window_manager.windows:
        for a in win.screen.areas:
            if a.type == 'VIEW_3D':
                for sp in a.spaces:
                    if sp.type == 'VIEW_3D':
                        sp.shading.type = 'RENDERED'; sp.region_3d.view_perspective = 'CAMERA'
    sc.frame_set(1)
print('OK', ARG)
