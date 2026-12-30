# Klatki kuli ognia z warkoczem do sceny meteorytu: atlas 2 × 4 po 512 × 256, czarne tło (mieszanie addytywne).
# Uruchomienie: pip install bpy pillow && python narzedzia/bolid_blender.py miasto/tex/bolid.jpg
import bpy, sys, os, random, tempfile
from PIL import Image

bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
S.render.engine = 'CYCLES'
S.cycles.samples = 48
S.cycles.volume_step_rate = .5
S.render.resolution_x, S.render.resolution_y = 512, 256
S.view_settings.view_transform = 'Standard'
S.world = bpy.data.worlds.new('noc'); S.world.use_nodes = True
S.world.node_tree.nodes['Background'].inputs[0].default_value = (0, 0, 0, 1)

kam = bpy.data.cameras.new('k'); kam.type = 'ORTHO'; kam.ortho_scale = 8
ko = bpy.data.objects.new('k', kam); ko.location = (0, -10, 0); ko.rotation_euler = (1.5707963, 0, 0)
S.collection.objects.link(ko); S.camera = ko

def wezel(nt, typ, **kw):
    n = nt.nodes.new(typ)
    for k, v in kw.items(): setattr(n, k, v)
    return n

# warkocz: pudło z emisją objętościową; głowa w x = 2.7, ogon w lewo
bpy.ops.mesh.primitive_cube_add(size=1); pud = bpy.context.object; pud.scale = (8, 2, 3)
bpy.ops.object.transform_apply(scale=True)
m = bpy.data.materials.new('ogien'); m.use_nodes = True; pud.data.materials.append(m)
nt = m.node_tree; nt.nodes.clear()
L = nt.links.new
out = wezel(nt, 'ShaderNodeOutputMaterial'); em = wezel(nt, 'ShaderNodeEmission')
wsp = wezel(nt, 'ShaderNodeTexCoord'); xyz = wezel(nt, 'ShaderNodeSeparateXYZ'); L(wsp.outputs['Object'], xyz.inputs[0])
def math(op, a, b=None):
    n = wezel(nt, 'ShaderNodeMath', operation=op)
    for i, v in enumerate((a, b)):
        if v is None: continue
        if isinstance(v, (int, float)): n.inputs[i].default_value = v
        else: L(v, n.inputs[i])
    return n.outputs[0]
x, y, z = xyz.outputs
za = math('SUBTRACT', 2.7, x)                       # odległość za głową
za0 = math('MAXIMUM', za, 0)
r = math('SQRT', math('ADD', math('MULTIPLY', y, y), math('MULTIPLY', z, z)))
# szum przesuwany wzdłuż warkocza daje języki ognia
przes = wezel(nt, 'ShaderNodeMapping'); L(wsp.outputs['Object'], przes.inputs[0])
przes.inputs['Scale'].default_value = (.8, 2.2, 2.2)
szum = wezel(nt, 'ShaderNodeTexNoise'); L(przes.outputs[0], szum.inputs['Vector'])
szum.inputs['Scale'].default_value = 1.6; szum.inputs['Detail'].default_value = 7; szum.inputs['Roughness'].default_value = .68
prom = math('ADD', .16, math('MULTIPLY', za0, .1))  # warkocz rozszerza się ku tyłowi
rr = math('ADD', r, math('MULTIPLY', math('SUBTRACT', szum.outputs['Fac'], .5), math('ADD', .25, math('MULTIPLY', za0, .55))))
rdzen = math('MAXIMUM', math('SUBTRACT', 1, math('DIVIDE', rr, prom)), 0)
gasn = math('POWER', math('MAXIMUM', math('SUBTRACT', 1, math('DIVIDE', za0, 6.4)), 0), 1.8)
ogon = math('MULTIPLY', math('MULTIPLY', rdzen, gasn), math('GREATER_THAN', za, 0))
# głowa: nierówna, rozpalona kula
dx = math('MULTIPLY', za, .8)
dg = math('SQRT', math('ADD', math('MULTIPLY', dx, dx), math('MULTIPLY', r, r)))
dg = math('ADD', dg, math('MULTIPLY', math('SUBTRACT', szum.outputs['Fac'], .5), .35))
glowa = math('POWER', math('MAXIMUM', math('SUBTRACT', 1, math('DIVIDE', dg, .5)), 0), 1.6)
suma = math('ADD', math('MULTIPLY', ogon, 4.5), math('MULTIPLY', glowa, 28))
barwa = wezel(nt, 'ShaderNodeValToRGB'); L(math('ADD', math('MULTIPLY', ogon, .55), math('MULTIPLY', glowa, 1.4)), barwa.inputs[0])
e = barwa.color_ramp.elements
e[0].position, e[0].color = 0, (.35, .03, .005, 1); e[1].position, e[1].color = .95, (1, .97, .85, 1)
for p, k in ((.22, (.9, .18, .02, 1)), (.5, (1, .55, .12, 1))):
    q = barwa.color_ramp.elements.new(p); q.color = k
L(barwa.outputs[0], em.inputs['Color']); L(suma, em.inputs['Strength']); L(em.outputs[0], out.inputs['Volume'])

# iskry odrywające się od warkocza
random.seed(3)
isk = bpy.data.materials.new('iskra'); isk.use_nodes = True; n = isk.node_tree; n.nodes.clear()
o = n.nodes.new('ShaderNodeOutputMaterial'); ie = n.nodes.new('ShaderNodeEmission'); ie.inputs[0].default_value = (1, .55, .18, 1); ie.inputs[1].default_value = 3
n.links.new(ie.outputs[0], o.inputs[0])
bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=.016); wzor = bpy.context.object; wzor.data.materials.append(isk); wzor.hide_render = True
iskry = []
for i in range(110):
    q = wzor.copy(); q.hide_render = False; S.collection.objects.link(q)
    iskry.append((q, random.random(), random.gauss(0, 1), random.uniform(.5, 1.4)))

atlas = Image.new('RGB', (1024, 1024))
tmp = tempfile.mkdtemp()
for k in range(8):
    przes.inputs['Location'].default_value = (k * .42, k * .07, 0)
    for q, faza, bok, sk in iskry:
        t = (faza + k / 8) % 1
        q.location = (2.5 - t * 5.8, 0, bok * (.08 + t * .42))
        q.scale = (sk * (1.6 - t), sk * (1 - t * .8), sk * (1 - t * .8))
    S.render.filepath = os.path.join(tmp, f'{k}.png'); bpy.ops.render.render(write_still=True)
    atlas.paste(Image.open(S.render.filepath).convert('RGB'), ((k % 2) * 512, (k // 2) * 256))
atlas.save(sys.argv[-1], quality=88)
