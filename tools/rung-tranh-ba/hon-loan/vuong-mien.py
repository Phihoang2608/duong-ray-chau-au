"""Dựng vương miện của Chim bằng Blender (pip: bpy). Dùng: python vuong-mien.py <thư mục ra> <cỡ ảnh> <mẫu> <góc,góc,...>
Góc là độ quay quanh trục đứng; mũ đối xứng 90 độ nên quay 0 đến 90 là lặp liền mạch."""
import bpy, sys, math, os
from mathutils import Matrix, Vector
RA, CO, MAU, GOC = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), [float(x) for x in sys.argv[4].split(',')]
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; PI = math.pi
def vl(ten, **k):
    m = bpy.data.materials.new(ten); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    for a, v in k.items(): b.inputs[a.replace('_', ' ')].default_value = v
    return m
VANG = vl('vang', Base_Color=(1.0, .50, .055, 1), Metallic=1, Roughness=.17); SANG = vl('sang', Base_Color=(1.0, .66, .17, 1), Metallic=1, Roughness=.11); SAM = vl('sam', Base_Color=(.62, .22, .02, 1), Metallic=1, Roughness=.32)
NHUNG = vl('nhung', Base_Color=(.003, .030, .36, 1), Roughness=.8, Sheen_Weight=.3, Sheen_Tint=(.15, .4, 1, 1), Sheen_Roughness=.3)
DA = vl('da', Base_Color=(.004, .06, .75, 1), Roughness=.28, Coat_Weight=.25, Coat_Roughness=.12, Emission_Color=(.0, .10, 1, 1), Emission_Strength=.22, Specular_IOR_Level=.7); NGOC = vl('ngoc', Base_Color=(.92, .90, .84, 1), Roughness=.12, Coat_Weight=1.0)
goc = bpy.data.objects.new('goc', None); S.collection.objects.link(goc)
def luoi(ten, v, f, m, muot=True, bo=0):
    me = bpy.data.meshes.new(ten); me.from_pydata(v, [], f); me.update(); o = bpy.data.objects.new(ten, me); S.collection.objects.link(o); o.data.materials.append(m); o.parent = goc
    if muot:
        for p in me.polygons: p.use_smooth = True
    if bo: q = o.modifiers.new('b', 'BEVEL'); q.width = bo; q.segments = 3; q.limit_method = 'ANGLE'; q.angle_limit = .6
    return o
def tien(ten, P, m, N=160):      # khối tròn xoay từ đường viền (r, z)
    v = [(r * math.cos(2 * PI * i / N), r * math.sin(2 * PI * i / N), z) for i in range(N) for r, z in P]; k = len(P); f = [(i * k + j, ((i + 1) % N) * k + j, ((i + 1) % N) * k + (j + 1) % k, i * k + (j + 1) % k) for i in range(N) for j in range(k)]; return luoi(ten, v, f, m)
def cau(x, y, z, r, m, sz=1): bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=18, radius=r, location=(x, y, z)); o = bpy.context.object; o.scale.z = sz; o.data.materials.append(m); bpy.ops.object.shade_smooth(); o.parent = goc; return o
def vanh(z, R, r, m): return tien('vanh', [(R + r * math.cos(a), z + r * math.sin(a)) for a in [2 * PI * i / 14 for i in range(14)]], m)
def tai(t, R, z): return Vector((R * math.cos(t), R * math.sin(t), z))
def vien(t, R, z, rong, cao, day, ngang=8, xoay=0, nghieng=0):      # viên đá cắt mặt đặt trên thành mũ, có ổ vàng bao quanh
    for he, m, d, kieu in ((1.30, SAM, .55, 0), (1.18, SANG, .8, 0), (1.0, DA, 1.7, 1)):
        T = [2 * PI * i / ngang + xoay for i in range(ngang)]; v = []; tang = ((1, 0), (1, .45), (.62, 1)) if kieu else ((1, 0), (1, .75), (.93, 1))
        for s, h in tang: v += [(day * d * h, rong * he * s * math.cos(a), cao * he * s * math.sin(a)) for a in T]
        n = ngang; f = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(2) for i in range(n)] + [tuple(range(2 * n, 3 * n))]
        o = luoi('da', v, f, m, muot=False, bo=.006 if not kieu else 0); o.matrix_local = Matrix.Translation(tai(t, R, z)) @ Matrix.Rotation(t, 4, 'Z') @ Matrix.Rotation(nghieng, 4, 'Y')
DAY, TREN = 0.0, .46; loe = lambda z: 1.0 + .05 * z + .10 * max(0, z - .4) ** 1.3
# đai mũ
tien('dai', [(.99, DAY), (1.03, DAY), (1.045, .23), (1.03, TREN), (.99, TREN)], VANG); tien('long', [(.95, DAY + .01), (.985, DAY + .01), (.985, TREN), (.95, TREN)], SAM)
for z in (DAY + .015, TREN): vanh(z, 1.045, .058, SANG)
for z in (DAY + .105, TREN - .09): vanh(z, 1.045, .018, SANG)
for z in (DAY + .015, TREN):
    for i in range(56): t = 2 * PI * (i + .5) / 56; cau(*tai(t, 1.098, z), .026, NGOC if z > .1 else SANG)
# thành mũ: tám đỉnh nhọn lượn cong, bốn cao bốn thấp
N = 960; H = lambda t: TREN + .10 + (.70 if math.cos(4 * t) > 0 else .40) * (1 - abs(math.sin(4 * t)) ** .62) ** 1.05
def dinh(t): return H(t)
v = []; f = []; K = 14
for i in range(N):
    t = 2 * PI * i / N; h = dinh(t)
    for ngoai in (1, 0):
        for j in range(K): z = TREN - .03 + (h - TREN + .03) * j / (K - 1); R = loe(z) + (.028 if ngoai else -.028) + .035 * math.sin(PI * j / (K - 1)) * (1 if ngoai else 0); v.append((R * math.cos(t), R * math.sin(t), z))
for i in range(N):
    a, b = i * 2 * K, ((i + 1) % N) * 2 * K
    for j in range(K - 1): f += [(a + j, b + j, b + j + 1, a + j + 1), (a + K + j + 1, b + K + j + 1, b + K + j, a + K + j)]
    f += [(a + K - 1, b + K - 1, b + 2 * K - 1, a + 2 * K - 1)]
luoi('thanh', v, f, VANG)
def ong(P, r, m, kin=False):      # sợi vàng chạy theo đường cong
    c = bpy.data.curves.new('ong', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 5; s = c.splines.new('POLY'); s.points.add(len(P) - 1)
    for p, q in zip(s.points, P): p.co = (*q, 1)
    s.use_cyclic_u = kin; s.use_smooth = True; o = bpy.data.objects.new('ong', c); S.collection.objects.link(o); c.materials.append(m); o.parent = goc; return o
ong([tai(2 * PI * i / N, loe(dinh(2 * PI * i / N)) + .004, dinh(2 * PI * i / N)) for i in range(N)], .034, SANG, True)
for i in range(8):
    t = 2 * PI * i / 8; cao = i % 2 == 0; h = dinh(t); R = loe(h)
    vien(t, 1.045, .232, .185 if cao else .125, .150 if cao else .125, .085, 8 if cao else 4, PI / 8 if cao else 0)
    for s in (-1, 1): cau(*tai(t + s * PI / 16 * 1.12, 1.075, .232), .052, NGOC)
    if cao: vien(t, loe(.72) + .055, .74, .10, .155, .06, 4, 0, -.10)
    else: cau(*tai(t, R + .01, h + .085), .098, SANG); cau(*tai(t, loe(.66) + .055, .66), .045, NGOC); vanh
    if cao:      # quai mũ vòng lên đỉnh
        P = []; A = tai(t, R, h - .02); 
        for k in range(41): u = k / 40; r = R * math.cos(u * PI / 2) ** .80 + .10 * math.sin(u * PI) ; z = h - .02 + (1.60 - h) * math.sin(u * PI / 2) + .13 * math.sin(PI * u) ** 2; P.append(tai(t, max(r, .03), z))
        ong(P, .078, VANG); [ong([q + Vector((-math.sin(t), math.cos(t), 0)) * s * .07 for q in P], .024, SANG) for s in (-1, 1)]
        for k in range(1, 40, 3): q = P[k]; n = Vector((math.cos(t) * math.cos(k / 40 * PI / 2), math.sin(t) * math.cos(k / 40 * PI / 2), math.sin(k / 40 * PI / 2))); g = .066 * (1 - .25 * k / 40); cau(*(q + n * .068), g, NGOC)
        cau(*tai(t, R + .015, h + .03), .125, SANG)
# mũ nhung có múi
v = []; f = []; A, B = 160, 40
for i in range(A):
    t = 2 * PI * i / A
    for j in range(B): u = j / (B - 1) * PI / 2; mu = 1 - .055 * abs(math.sin(4 * t)) ** .5 * math.sin(2 * u) ** .7 * 0 - .07 * (1 - abs(math.sin(4 * t))) ** 3 * math.sin(u) ** .5 * math.cos(u) ** .3; r = (1.0 * math.cos(u) ** .45 + .10 * math.sin(2 * u)) * mu; z = .40 + 1.10 * math.sin(u) ** .95 * (mu if u < 1.5 else 1); v.append((r * math.cos(t), r * math.sin(t), z))
for i in range(A):
    for j in range(B - 1): a, b = i * B + j, ((i + 1) % A) * B + j; f.append((a, b, b + 1, a + 1))
luoi('nhung', v, f, NHUNG)
# quả cầu và viên đá trên đỉnh
cau(0, 0, 1.63, .20, VANG, .45); cau(0, 0, 1.83, .20, SANG); vanh(1.83, .193, .032, VANG)
for i in range(10): cau(*tai(2 * PI * i / 10, .222, 1.83), .028, NGOC)
cau(0, 0, 2.05, .055, VANG)
for g in (1.25, 1.0):
    n = 6; r, h = .15 * g, .20 * g; m = SANG if g > 1 else DA; Z = 2.27
    if g > 1: continue
    luoi('dinh', [(r * math.cos(2 * PI * i / n), r * math.sin(2 * PI * i / n), Z) for i in range(n)] + [(0, 0, Z + h * 1.15), (0, 0, Z - h)], [(i, (i + 1) % n, n) for i in range(n)] + [((i + 1) % n, i, n + 1) for i in range(n)], m, muot=False)
# ánh sáng: phòng chụp với các tấm sáng để vàng có vệt sáng và vệt tối
w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; nt = w.node_tree; bg = nt.nodes['Background']; tc = nt.nodes.new('ShaderNodeTexCoord'); sp = nt.nodes.new('ShaderNodeSeparateXYZ'); cr = nt.nodes.new('ShaderNodeValToRGB'); mp = nt.nodes.new('ShaderNodeMapRange'); mp.inputs[1].default_value = -1
nt.links.new(tc.outputs['Generated'], sp.inputs[0]); nt.links.new(sp.outputs['Z'], mp.inputs[0]); nt.links.new(mp.outputs[0], cr.inputs[0]); nt.links.new(cr.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = .85
e = cr.color_ramp.elements; e[0].position = 0; e[0].color = (.30, .10, .015, 1); e[1].position = 1; e[1].color = (1, .95, .82, 1)
for p, c in ((.40, (.42, .16, .03, 1)), (.52, (.10, .04, .02, 1)), (.60, (1, .72, .34, 1)), (.78, (.75, .62, .45, 1))): q = cr.color_ramp.elements.new(p); q.color = c
def den(x, y, z, co, suc, mau=(1, 1, 1)):
    l = bpy.data.lights.new('d', 'AREA'); l.energy = suc; l.size = co; l.color = mau; o = bpy.data.objects.new('d', l); S.collection.objects.link(o); o.location = (x, y, z); o.rotation_euler = (Vector((0, 0, .9)) - Vector((x, y, z))).to_track_quat('-Z', 'Y').to_euler()
den(5, -4.2, 5.5, 2.6, 430, (1, .97, .9)); den(4.5, 5, 2.2, 2.0, 230, (1, .85, .6)); den(-4.5, 1.5, 4.5, 2.5, 420, (.65, .8, 1)); den(6, .5, .2, 1.6, 90, (1, .9, .75))
cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = 2.86; co = bpy.data.objects.new('c', cam); S.collection.objects.link(co); el = math.radians(9); T = Vector((0, 0, 1.20)); co.location = T + Vector((math.cos(el), 0, math.sin(el))) * 12; co.rotation_euler = (T - co.location).to_track_quat('-Z', 'Y').to_euler(); S.camera = co
r = S.render; r.engine = 'CYCLES'; S.cycles.samples = MAU; S.cycles.use_denoising = True; r.film_transparent = True; r.resolution_x = r.resolution_y = CO; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'; S.view_settings.view_transform = 'Standard'; S.view_settings.look = 'None'
os.makedirs(RA, exist_ok=True); tam = Vector((0, 0, 1.20))
for g in GOC:
    goc.matrix_world = Matrix.Translation(tam) @ Matrix.Rotation(math.radians(float(os.environ.get('NGA', 0))), 4, 'Y') @ Matrix.Rotation(math.radians(g), 4, 'Z') @ Matrix.Translation(-tam); r.filepath = f'{RA}/g{round(g * 10):04d}.png'; bpy.ops.render.render(write_still=True)
