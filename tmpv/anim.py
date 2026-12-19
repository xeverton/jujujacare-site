"""História curta do Juju 3D: 'A bola do Juju' (~25 s, 24 fps).
uso local:  python3 anim.py <saida_dir> <frame_ini> <frame_fim> <samples> <res%> [cpu|gpu]
no Blender: blender -b -P anim.py -- <saida_dir> <ini> <fim> <samples> <res%> gpu"""
import sys, math, os
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
HERE = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(HERE, 'juju3d.py')).read().split("if __name__")[0]
exec(src)
import bpy
from mathutils import Vector, Euler
try:
    sys.stdout.reconfigure(line_buffering=True)
except Exception:
    pass

FPS = 24
T = lambda s: int(round(s * FPS)) + 1      # segundos -> frame


def key(o, path, f, val, interp='BEZIER'):
    setattr(o, path, val) if not isinstance(val, tuple) else setattr(o, path, val)
    o.keyframe_insert(data_path=path, frame=f)
    if o.animation_data and o.animation_data.action:
        try:
            for fc in o.animation_data.action.fcurves:
                for kp in fc.keyframe_points:
                    if kp.co[0] == f: kp.interpolation = interp
        except AttributeError:
            pass


def group(name, objs, pivot, parent):
    e = D.objects.new(name, None); C.collection.objects.link(e); e.location = pivot; e.parent = parent
    for o in objs:
        mw = o.matrix_world.copy(); o.parent = e; o.matrix_world = mw
    return e


reset()
root = build_juju()
scene_set(int(argv[3]) if len(argv) > 3 else 32, int(argv[4]) if len(argv) > 4 else 50)
C.view_layer.update()
# aplica os modificadores uma vez só (o corpo não muda de forma; evita recalcular a cada quadro)
dg = C.evaluated_depsgraph_get()
for o in list(D.objects):
    if o.type == 'MESH' and len(o.modifiers):
        me = D.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); o.data = me
ob = {o.name: o for o in D.objects}
sc = C.scene; sc.render.fps = FPS; sc.frame_start = 1; sc.frame_end = T(25)

# --- olhos: grupos para piscar e olhar
eyes = {}
for side, sx in (('d', 1), ('e', -1)):
    parts = [o for o in D.objects if o.parent == root and o.type == 'MESH' and (o.name.endswith('_' + side) or o.name.startswith(('olho', 'palpebra_' + side)))
             and abs(o.location.x - sx * .22) < .08 and o.location.z > 1.9]
    look = [o for o in parts if o.name.startswith(('iris', 'pupila', 'brilho'))]
    lk = group('olhar_' + side, look, (sx * .22, -.4, 2.1), root)
    eyes[side] = group('olho_' + side, [o for o in parts if o not in look] + [lk], (sx * .22, -.26, 2.1), root)
    eyes[side + 'L'] = lk

# --- corpo: pivô no pé para pulos e squash
body = group('corpo', [o for o in list(root.children) if not o.name.startswith(('olho_',))] + [eyes['d'], eyes['e']], (0, 0, 0), root)
armR, armL = ob['braco_d'], ob['braco_e']

# --- bola
ball_m = mat('bola', (0.95, 0.15, 0.15), rough=.35, coat=.5)
nt = ball_m.node_tree; bs = nt.nodes['Principled BSDF']
wv = nt.nodes.new('ShaderNodeTexWave'); wv.inputs['Scale'].default_value = 1.2
rp = nt.nodes.new('ShaderNodeValToRGB'); rp.color_ramp.interpolation = 'CONSTANT'
rp.color_ramp.elements[0].color = (.95, .15, .15, 1); rp.color_ramp.elements[1].position = .5; rp.color_ramp.elements[1].color = (1, 1, 1, 1)
nt.links.new(wv.outputs['Fac'], rp.inputs['Fac']); nt.links.new(rp.outputs['Color'], bs.inputs['Base Color'])
ball = sphere('bola', (6, -1.2, .22), .22, (1, 1, 1), ball_m, seg=48)
smooth(ball, 1)

cam = sc.camera; tgt = D.objects.new('alvo', None); C.collection.objects.link(tgt)
tc = cam.constraints.new('TRACK_TO'); tc.target = tgt; tc.track_axis = 'TRACK_NEGATIVE_Z'; tc.up_axis = 'UP_Y'
cam.data.dof.focus_object = tgt

# ================= ANIMAÇÃO =================
# 1) 0-5s: oi! acena com o braço direito, pisca
key(cam, 'location', T(0), (4.4, -7.2, 2.6)); key(tgt, 'location', T(0), (0, -.3, 1.3))
key(cam, 'location', T(5), (3.6, -6.2, 2.3)); key(tgt, 'location', T(5), (0, -.3, 1.35))
for f, a in ((0, 0), (.6, -100), (1.0, -130), (1.4, -100), (1.8, -130), (2.2, -100), (2.8, 0)):
    key(armR, 'rotation_euler', T(.8 + f), (math.radians(-25 if a else 0), math.radians(a), 0))
key(armL, 'rotation_euler', T(0), (0, 0, 0))
for t0 in (3.2, 9.0, 20.5):     # piscadas
    for f, z in ((0, 1), (.08, .08), (.18, 1)):
        for s in 'de': key(eyes[s], 'scale', T(t0 + f), (1, 1, z))
for f in range(0, 120, 12):     # respiração leve
    key(body, 'scale', T(f / 24 * 2.5), (1, 1, 1 + .015 * (1 if (f // 12) % 2 else -1)))

# 2) 5-9s: bola entra rolando pela direita, olhos acompanham, Juju se vira
key(ball, 'location', T(5), (6.5, -1.4, .22)); key(ball, 'rotation_euler', T(5), (0, 0, 0))
key(ball, 'location', T(8.5), (1.5, -1.0, .22)); key(ball, 'rotation_euler', T(8.5), (0, -16, 0))
for s in 'de':
    key(eyes[s + 'L'], 'location', T(5), (eyes[s + 'L'].location.x, eyes[s + 'L'].location.y, eyes[s + 'L'].location.z))
    key(eyes[s + 'L'], 'location', T(6.5), (eyes[s + 'L'].location.x + .05, eyes[s + 'L'].location.y, eyes[s + 'L'].location.z - .015))
    key(eyes[s + 'L'], 'location', T(8.5), (eyes[s + 'L'].location.x + .02, eyes[s + 'L'].location.y, eyes[s + 'L'].location.z - .03))
key(root, 'rotation_euler', T(6), (0, 0, 0)); key(root, 'rotation_euler', T(8.5), (0, 0, math.radians(28)))
key(cam, 'location', T(9), (3.6, -7.0, 2.4)); key(tgt, 'location', T(9), (.6, -.6, 1.2))

# 3) 9-13s: pulos de alegria (squash & stretch) e a bola quica na barriga
def hop(t0, h=.7, d=.6):
    key(body, 'scale', T(t0), (1.08, 1.08, .86)); key(body, 'location', T(t0), (0, 0, 0))
    key(body, 'scale', T(t0 + .12), (.94, .94, 1.12)); key(body, 'location', T(t0 + d / 2), (0, 0, h))
    key(body, 'scale', T(t0 + d / 2), (1, 1, 1)); key(body, 'location', T(t0 + d), (0, 0, 0))
    key(body, 'scale', T(t0 + d), (1.1, 1.1, .85)); key(body, 'scale', T(t0 + d + .15), (1, 1, 1))
for t0 in (9.3, 10.1):
    hop(t0, .55, .65)
for s in (armR, armL):
    sg = -1 if s is armR else 1
    key(s, 'rotation_euler', T(9.2), (0, 0, 0)); key(s, 'rotation_euler', T(9.6), (0, math.radians(sg * 110), 0))
    key(s, 'rotation_euler', T(10.4), (0, math.radians(sg * 60), 0)); key(s, 'rotation_euler', T(11.2), (0, 0, 0))
key(ball, 'location', T(11.0), (1.0, -.9, .22))
key(ball, 'location', T(11.6), (.45, -1.05, .9))          # bate na barriga
key(ball, 'location', T(12.6), (.55, -1.6, 3.4)); key(ball, 'rotation_euler', T(12.6), (5, -20, 0))   # sobe
key(body, 'scale', T(11.55), (1, 1, 1)); key(body, 'scale', T(11.7), (1.06, .9, 1.0)); key(body, 'scale', T(12.0), (1, 1, 1))
key(cam, 'location', T(12.6), (4.0, -7.8, 3.0)); key(tgt, 'location', T(12.6), (.3, -.7, 2.1))

# 4) 13-16s: bola cai e o Juju abraça a bola na frente da barriga
key(ball, 'location', T(13.6), (.6, -1.9, 3.4))
key(ball, 'location', T(14.2), (.2, -1.75, 1.6)); key(ball, 'location', T(14.6), (0, -.74, 1.08)); key(ball, 'rotation_euler', T(14.6), (8, -24, 0))
key(body, 'scale', T(14.6), (1, 1, 1)); key(body, 'scale', T(14.75), (1.05, 1.05, .9)); key(body, 'scale', T(15.0), (1, 1, 1))
HUG = lambda sg: (math.radians(-40), math.radians(sg * 15), math.radians(sg * 60))
for s_ in (armR, armL):
    sg = -1 if s_ is armR else 1
    key(s_, 'rotation_euler', T(13.4), (0, 0, 0)); key(s_, 'rotation_euler', T(14.0), (0, math.radians(sg * 70), 0))
    key(s_, 'rotation_euler', T(14.6), HUG(sg))
key(cam, 'location', T(14.0), (3.6, -6.8, 2.6)); key(tgt, 'location', T(14.0), (.1, -.6, 1.6))
key(root, 'rotation_euler', T(15), (0, 0, math.radians(18)))

# 5) 15-25s: dança abraçado com a bola e tchau
for i in range(10):
    t0 = 15.3 + i * .55; sgn = 1 if i % 2 else -1
    key(root, 'rotation_euler', T(t0), (0, math.radians(sgn * 6), math.radians(18 + sgn * 12)))
    key(body, 'location', T(t0), (0, 0, 0)); key(body, 'location', T(t0 + .27), (0, 0, .16))
    key(ball, 'location', T(t0), (0, -.74, 1.08)); key(ball, 'location', T(t0 + .27), (0, -.74, 1.24))
for s_ in (armR, armL):
    sg = -1 if s_ is armR else 1
    key(s_, 'rotation_euler', T(20.8), HUG(sg))
key(root, 'rotation_euler', T(21.2), (0, 0, math.radians(8)))
key(ball, 'location', T(20.8), (0, -.74, 1.08)); key(ball, 'location', T(21.4), (-.4, -1.5, .22)); key(ball, 'rotation_euler', T(22.5), (10, -40, 0))
key(ball, 'location', T(22.5), (-1.4, -2.2, .22))
key(armL, 'rotation_euler', T(21.4), (0, 0, 0))
for f, a in ((0, -30), (.4, -100), (.8, -130), (1.2, -100), (1.6, -130), (2.0, -100), (2.4, -130), (3.0, -100)):
    key(armR, 'rotation_euler', T(21.2 + f), (math.radians(-25), math.radians(a), 0))
key(cam, 'location', T(18), (3.4, -6.6, 2.4)); key(tgt, 'location', T(18), (0, -.5, 1.4))
key(cam, 'location', T(25), (5.0, -9.2, 2.9)); key(tgt, 'location', T(25), (0, -.3, 1.4))

# saída
out = argv[0] if argv else '/tmp/anim'
os.makedirs(out, exist_ok=True)
if len(argv) > 5 and argv[5] == 'gpu':
    pr = C.preferences.addons['cycles'].preferences
    for dev in ('OPTIX', 'CUDA'):
        try:
            pr.compute_device_type = dev; pr.get_devices()
            if any(d.type == dev for d in pr.devices): break
        except Exception:
            pass
    for d in pr.devices: d.use = True
    sc.cycles.device = 'GPU'; sc.cycles.denoiser = 'OPTIX' if pr.compute_device_type == 'OPTIX' else 'OPENIMAGEDENOISE'
    sc.cycles.denoising_use_gpu = True
    print('GPU:', pr.compute_device_type, [d.name for d in pr.devices if d.use], flush=True)
sc.render.use_persistent_data = True
f0, f1 = int(argv[1]), int(argv[2])
fl = [int(x) for x in os.environ['FRAMES'].split(',')] if os.environ.get('FRAMES') else range(f0, f1 + 1)
for f in fl:
    sc.frame_set(f); sc.render.filepath = os.path.join(out, '%04d.png' % f)
    if not os.path.exists(sc.render.filepath):
        bpy.ops.render.render(write_still=True); print('Saved', f, flush=True)
