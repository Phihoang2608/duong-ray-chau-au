# -*- coding: utf-8 -*-
"""Bộ 8 nhân vật thú chibi cho Cờ Tỷ Phú: dựng, rig, animation, xuất GLB, render thử (Blender bpy).
   python3 zoo.py <ten|all> [render]
"""
import bpy, bmesh, math, sys, os
from mathutils import Vector, Euler

OUT = '/tmp/cat'; os.makedirs(OUT, exist_ok=True)
ARGS = sys.argv[1:]; WHO = ARGS[0] if ARGS else 'all'; RENDER = 'render' in ARGS or 'all' in ARGS
S_ = math.sin; C_ = math.cos; TAU = math.pi*2

def hex2lin(h):
    h = h.lstrip('#'); c = [int(h[i:i+2], 16)/255 for i in (0, 2, 4)]
    return tuple((v/12.92) if v <= .04045 else ((v+.055)/1.055)**2.4 for v in c)

def boost(h, sk=1.55, vk=.93):
    """màu áo bị ánh sáng làm nhạt khi render: tăng bão hoà, giảm sáng để lên hình trùng màu nhà"""
    import colorsys
    r,g,b=[int(h[i:i+2],16)/255 for i in (1,3,5)]; hh,ss,vv=colorsys.rgb_to_hsv(r,g,b); ss=min(1,ss*sk); vv=vv*vk
    r,g,b=colorsys.hsv_to_rgb(hh,ss,vv); return '#%02x%02x%02x'%(int(r*255),int(g*255),int(b*255))

class B:
    """bộ dựng một nhân vật"""
    def __init__(self, name, col):
        bpy.ops.wm.read_factory_settings(use_empty=True)
        SK={'tho':2.1,'hamster':2.0,'cho':1.25,'gau':1.2,'meo':1.8,'gautruc':1.7,'cao':1.6,'canhcut':1.55}
        self.name = name; self.col = dict(col); self.col['vest'] = boost(col['vest'], SK.get(name,1.55)); self.mats = {}; self.parts = []
        bpy.context.scene.render.fps = 24
    # --- vật liệu ---
    def mat(self, key):
        if key in self.mats: return self.mats[key]
        m = bpy.data.materials.new(key); m.use_nodes = True
        b = m.node_tree.nodes['Principled BSDF']
        b.inputs['Base Color'].default_value = (*hex2lin(self.col[key]), 1); b.inputs['Roughness'].default_value = .9 if key=='vest' else .78; b.inputs['Specular IOR Level'].default_value = .12 if key=='vest' else .22
        self.mats[key] = m; return m
    LB=.06; LH=.10   # nâng thân / nâng đầu để chân dài, đứng thẳng (không còn cảm giác ngồi)
    def add(self, o, bone, key, subsurf=1):
        dz = 0 if bone.startswith('leg') else (self.LH if (bone=='head' or bone.startswith('ear')) else self.LB)
        o.location = (o.location.x, o.location.y, o.location.z + dz)
        o.data.materials.append(self.mat(key))
        for p in o.data.polygons: p.use_smooth = True
        if subsurf:
            md = o.modifiers.new('ss', 'SUBSURF'); md.levels = subsurf; md.render_levels = subsurf
        self.parts.append((o, bone)); return o
    # --- khối cơ bản ---
    def sph(self, loc, r, scale=(1,1,1), seg=18, ring=12):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=ring, radius=r, location=loc); o = bpy.context.object; o.scale = scale; return o
    def cone(self, loc, r, h, rot=(0,0,0), r2=0):
        bpy.ops.mesh.primitive_cone_add(vertices=24, radius1=r, radius2=r2, depth=h, location=loc, rotation=rot); return bpy.context.object
    def cyl(self, loc, r, h, rot=(0,0,0)):
        bpy.ops.mesh.primitive_cylinder_add(vertices=28, radius=r, depth=h, location=loc, rotation=rot); return bpy.context.object
    def box(self, loc, sc, rot=(0,0,0)):
        bpy.ops.mesh.primitive_cube_add(location=loc, rotation=rot); o = bpy.context.object; o.scale = sc
        md = o.modifiers.new('bv', 'BEVEL'); md.width = min(sc)*.35; md.segments = 3; return o
    def torus(self, loc, R, r, rot=(0,0,0)):
        bpy.ops.mesh.primitive_torus_add(location=loc, major_radius=R, minor_radius=r, rotation=rot, major_segments=20, minor_segments=8); return bpy.context.object
    def cap(self, a, b, r, r2=None):
        a, b = Vector(a), Vector(b); d = b - a; L = d.length; r2 = r2 or r
        bpy.ops.mesh.primitive_cylinder_add(vertices=14, radius=1, depth=1, location=(0,0,0)); o = bpy.context.object
        bm = bmesh.new(); bm.from_mesh(o.data)
        for v in bm.verts:
            t = v.co.z + .5; rr = r*(1-t) + r2*t; v.co = Vector((v.co.x*rr, v.co.y*rr, t*L))
        bm.to_mesh(o.data); bm.free()
        s1 = self.sph((0,0,0), r); s2 = self.sph((0,0,L), r2)
        bpy.ops.object.select_all(action='DESELECT')
        for x in (o, s1, s2): x.select_set(True)
        bpy.context.view_layer.objects.active = o; bpy.ops.object.join()
        o.location = a; o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = Vector((0,0,1)).rotation_difference(d.normalized()); return o
    def shell_cut(self, loc, scale, key, bone='spine', cutw=.16, cuty=-.25, thick=.022):
        """vỏ áo (vest/áo khoác) khoét trước ngực"""
        o = self.sph(loc, 1, scale, seg=24, ring=16)
        bm = bmesh.new(); bm.from_mesh(o.data)
        kill = [f for f in bm.faces if f.calc_center_median().y < cuty and abs(f.calc_center_median().x) < (cutw + .35*max(0, f.calc_center_median().z)) and f.calc_center_median().z > -.55]
        bmesh.ops.delete(bm, geom=kill, context='FACES'); bm.to_mesh(o.data); bm.free()
        so = o.modifiers.new('sol', 'SOLIDIFY'); so.thickness = thick; so.offset = 1
        return self.add(o, bone, key)

    # --- thân chung ---
    def body(self, fur='fur', belly='cream', outfit='vest', sleeve=None, shoe='shoe', bodyscale=(.27,.24,.31), armcol=None, legcol=None, feet=True):
        self.add(self.sph((0,0,.60), 1, bodyscale), 'spine', fur)
        if belly: self.add(self.sph((0,-.13,.56), 1, (.17,.12,.2)), 'spine', belly)
        bs = bodyscale
        if outfit == 'vest':
            self.shell_cut((0,0,.60), (bs[0]+.03, bs[1]+.03, bs[2]+.02), 'vest')
            self.add(self.sph((0,0,.60), 1, (bs[0]+.005, bs[1]+.005, bs[2]+.005)), 'spine', 'shirt')
        elif outfit == 'coat':
            self.shell_cut((0,0,.58), (bs[0]+.035, bs[1]+.035, bs[2]+.06), 'vest', cutw=.12)
            self.add(self.sph((0,0,.60), 1, (bs[0]+.005, bs[1]+.005, bs[2]+.005)), 'spine', 'shirt')
        elif outfit == 'dress':
            self.add(self.sph((0,0,.62), 1, (bs[0]+.015, bs[1]+.015, bs[2]-.02)), 'spine', 'vest')  # thân váy
            self.add(self.cone((0,0,.40), bs[0]+.14, .30, r2=bs[0]-.02), 'hips', 'vest')             # chân váy xoè
            self.add(self.torus((0,0,.78), .22, .03), 'spine', 'shirt', subsurf=0)                   # cổ áo trắng
        elif outfit == 'onesie':
            self.add(self.sph((0,0,.60), 1, (bs[0]+.02, bs[1]+.02, bs[2]+.01)), 'spine', 'vest')
            self.add(self.sph((0,-.17,.62), 1, (.14,.08,.17)), 'spine', 'shirt')                     # yếm
        elif outfit == 'tuxedo':
            self.shell_cut((0,0,.60), (bs[0]+.03, bs[1]+.03, bs[2]+.02), 'vest', cutw=.11)
            self.add(self.sph((0,0,.60), 1, (bs[0]+.005, bs[1]+.005, bs[2]+.005)), 'spine', 'shirt')
        elif outfit == 'shirt':
            self.add(self.sph((0,0,.60), 1, (bs[0]+.02, bs[1]+.02, bs[2]+.01)), 'spine', 'vest')
            self.add(self.torus((0,0,.80), .2, .025), 'spine', 'shirt', subsurf=0)
        sl = sleeve or ('vest' if outfit in ('vest','coat','tuxedo','onesie','shirt') else fur)
        ac = armcol or fur; lc = legcol or fur
        for sx, side in ((-1,'L'), (1,'R')):
            self.add(self.cap((sx*(bs[0]-.03),0,.76), (sx*(bs[0]+.13),-.06,.50), .065, .06), 'arm.'+side, sl)
            self.add(self.sph((sx*(bs[0]+.13),-.06,.49), .075), 'arm.'+side, ac)
            self.add(self.cap((sx*.12,0,.34+self.LB), (sx*.13,-.01,.10), .088, .08), 'leg.'+side, lc)
            if feet: self.add(self.sph((sx*.13,-.025,.06), 1, (.085,.105,.06)), 'leg.'+side, shoe)
    def bowtie(self, key='bow', z=.84, y=-.295):
        for sx in (-1, 1): self.add(self.cone((sx*.055,y,z), .045, .09, (0, sx*math.pi/2, 0)), 'spine', key)
        self.add(self.sph((0,y-.005,z), .028), 'spine', key, subsurf=0)
    def buttons(self, key='button', zs=(.66,.56), y=-.30):
        for z in zs: self.add(self.sph((0,y,z), .018), 'spine', key, subsurf=0)
    def tie(self, key='tie'):
        self.add(self.box((0,-.29,.72), (.035,.012,.11)), 'spine', key)
        self.add(self.box((0,-.295,.82), (.045,.014,.03)), 'spine', key)
    def eyes(self, x=.145, y=-.285, z=1.09, s=(.085,.05,.105), ps=(.055,.02,.08), lid=None):
        for sx in (-1, 1):
            self.add(self.sph((sx*x,y,z), 1, s), 'head', 'eye')
            self.add(self.sph((sx*x,y-.04,z-.005), 1, ps), 'head', 'pupil')
            self.add(self.sph((sx*x-.02*sx,y-.06,z+.03), .016), 'head', 'eye', subsurf=0)
            self.add(self.sph((sx*x+.015*sx,y-.06,z-.03), .008), 'head', 'eye', subsurf=0)
            if lid: self.add(self.sph((sx*x,y+.005,z+s[2]*.55), 1, (s[0]+.01,s[1]+.01,s[2]*.5)), 'head', lid, subsurf=0)
    def blush(self, x=.27, y=-.24, z=.99):
        for sx in (-1,1): self.add(self.sph((sx*x,y,z), 1, (.05,.02,.03)), 'head', 'inner', subsurf=0)
    def whiskers(self, x=.36, y=-.30, z=.985, key='whisk'):
        for sx in (-1,1):
            for dz, ang in ((.02,12),(0,0),(-.02,-12)):
                w = self.cyl((sx*x,y,z+dz), .005, .22, (0, math.radians(90), math.radians(sx*ang))); self.add(w, 'head', key, subsurf=0)
    def tail_chain(self, pts, r=.058, key='fur', rings=None):
        for i in range(len(pts)-1):
            self.add(self.cap(pts[i], pts[i+1], r-.006*i, r-.006*(i+1)), 'tail%d'%min(i,2), key)
        if rings:
            for i in rings:
                m = tuple((pts[i][k]+pts[i+1][k])/2 for k in range(3)); self.add(self.sph(m, r, (1,1,.45)), 'tail%d'%min(i,2), 'stripe', subsurf=0)
        self.tail_pts = pts

    # --- rig + gộp ---
    def rig(self, tail=None, earL=((-.2,0,1.3),(-.28,0,1.5)), earR=((.2,0,1.3),(.28,0,1.5))):
        bpy.ops.object.armature_add(location=(0,0,0)); arm = bpy.context.object; arm.name = 'Rig'; self.arm = arm
        bpy.ops.object.mode_set(mode='EDIT'); eb = arm.data.edit_bones
        root = eb[0]; root.name = 'root'; root.head = (0,0,0); root.tail = (0,.15,0)
        def bone(name, h, t, parent):
            b = eb.new(name); b.head = h; b.tail = t; b.parent = eb[parent]; return b
        LB, LH = self.LB, self.LH; up = lambda p, d: (p[0], p[1], p[2]+d)
        bone('hips', (0,0,.33+LB), (0,0,.45+LB), 'root'); bone('spine', (0,0,.45+LB), (0,0,.85+LB), 'hips'); bone('head', (0,0,.85+LB), (0,0,1.40+LH), 'spine')
        bone('ear.L', up(earL[0],LH), up(earL[1],LH), 'head'); bone('ear.R', up(earR[0],LH), up(earR[1],LH), 'head')
        for sx, side in ((-1,'L'), (1,'R')):
            bone('arm.'+side, (sx*.24,0,.76+LB), (sx*.40,-.06,.49+LB), 'spine'); bone('leg.'+side, (sx*.12,0,.34+LB), (sx*.13,-.02,.06), 'hips')
        tp = tail or [(0,.22,.38),(0,.3,.45),(0,.34,.55),(0,.36,.62)]
        for i in range(3): bone('tail%d'%i, up(tp[i],LB), up(tp[i+1],LB), 'hips' if i==0 else 'tail%d'%(i-1))
        bpy.ops.object.mode_set(mode='OBJECT')
        bpy.ops.object.select_all(action='DESELECT')
        for o, b in self.parts:
            vg = o.vertex_groups.new(name=b); vg.add(range(len(o.data.vertices)), 1.0, 'REPLACE'); o.select_set(True)
        bpy.context.view_layer.objects.active = self.parts[0][0]; bpy.ops.object.join(); mesh = bpy.context.object; mesh.name = self.name; self.mesh = mesh
        mesh.parent = arm; md = mesh.modifiers.new('arm', 'ARMATURE'); md.object = arm
        while mesh.modifiers.find('arm') > 0: bpy.ops.object.modifier_move_up(modifier='arm')
        self.pb = arm.pose.bones
        for b in self.pb: b.rotation_mode = 'XYZ'

    # --- animation ---
    def clear(self):
        for b in self.pb: b.rotation_euler = (0,0,0); b.location = (0,0,0); b.scale = (1,1,1)
    def key(self, f, **rot):
        for name, v in rot.items():
            if name == '_hips':
                self.pb['hips'].location = v; self.pb['hips'].keyframe_insert('location', frame=f); continue
            b = self.pb[name]; b.rotation_euler = tuple(math.radians(x) for x in v); b.keyframe_insert('rotation_euler', frame=f)
    def action(self, name, n, fn):
        self.clear(); arm = self.arm
        act = bpy.data.actions.new(name); arm.animation_data_create(); arm.animation_data.action = act
        for f in range(n+1): fn(f, f/n)
        tr = arm.animation_data.nla_tracks.new(); tr.name = name; tr.strips.new(name, 0, act); arm.animation_data.action = None
    def animations(self, hop=False, waddle=False, earflop=False, heavy=False):
        k = self.key
        tailw = (lambda u, a, ph=0: {'tail0': (0,0,a*S_(u*TAU+ph)), 'tail1': (0,0,a*S_(u*TAU+ph-.6)), 'tail2': (0,0,a*S_(u*TAU+ph-1.2))})
        earm = (lambda a: {'ear.L': (-a,0,0), 'ear.R': (-a,0,0)}) if earflop else (lambda a: {'ear.L': (0,0,-a), 'ear.R': (0,0,a)})
        def idle(f, u):
            br = S_(u*TAU); k(f, spine=(1.5*br,0,0), head=(2*br,0,3*S_(u*TAU*.5)), _hips=(0,0,.006*br), **{'arm.L':(3*br,0,-4),'arm.R':(3*br,0,4)}, **tailw(u,20), **earm(4*S_(u*TAU*2)))
        def idle2(f, u):
            k(f, spine=(1.5*S_(u*TAU),0,0), head=(0,10*S_(u*TAU),25*S_(u*TAU)), _hips=(0,0,0), **{'arm.L':(0,0,-6),'arm.R':(0,0,6)}, **tailw(u,30), **earm(8*S_(u*TAU)))
        def gait(amp, lean, bob, ta, cyc=1):
            def g(f, u):
                p = u*TAU*cyc
                if hop:   # thỏ: hai chân cùng nhịp, nhảy nhỏ
                    h = max(0, S_(p)); k(f, spine=(lean+4*h,0,0), head=(-lean*.6-3*h,0,0), _hips=(0,0,bob*3*h), **{'leg.L':(-25*h,0,0),'leg.R':(-25*h,0,0),'arm.L':(-30*h,0,-10),'arm.R':(-30*h,0,10)}, **tailw(u,ta), **{'ear.L':(18*h,0,0),'ear.R':(18*h,0,0)})
                    return
                roll = 12*S_(p) if waddle else 0
                k(f, spine=(lean+2*S_(2*p),0,roll), hips=(0,0,-roll*.5), head=(-lean*.6+2*S_(2*p),0,-roll*.3), _hips=(0,0,bob*abs(S_(p))),
                  **{'leg.L':(amp*S_(p),0,0),'leg.R':(-amp*S_(p),0,0),'arm.L':(-amp*.8*S_(p),0,-8-roll*.5),'arm.R':(amp*.8*S_(p),0,8-roll*.5)}, **tailw(u,ta,0), **earm(6*abs(S_(p))))
            return g
        def cheer(f, u):
            h = max(0, S_(u*TAU)); up = -150*min(1,u*3)
            k(f, spine=(-6*h,0,0), head=(-10*h,0,0), _hips=(0,0,.12*h), **{'arm.L':(up,0,-25),'arm.R':(up,0,25)}, **tailw(u*2,35), **earm(10*h))
        def hit(f, u):
            d = S_(min(1,u*1.3)*math.pi); k(f, spine=(14*d,0,0), head=(22*d,0,0), _hips=(0,0,-.03*d), **{'arm.L':(10*d,0,-4),'arm.R':(10*d,0,4),'ear.L':(25*d,0,0),'ear.R':(25*d,0,0),'tail0':(-25*d,0,0),'tail1':(-20*d,0,0),'tail2':(-15*d,0,0)})
        def pickup(f, u):
            d = S_(min(1,u*2)*math.pi) if u<.5 else 0; r = max(0, S_((u-.5)*TAU)) if u>=.5 else 0
            k(f, spine=(25*d,0,0), head=(10*d-10*r,0,0), _hips=(0,0,-.04*d+.05*r), **{'arm.L':(60*d-120*r,0,-10),'arm.R':(60*d-120*r,0,10)}, **tailw(u*2,20))
        def jump(f, u):
            h = S_(u*math.pi); k(f, spine=(-4*h,0,0), head=(-6*h,0,0), _hips=(0,0,.18*h), **{'leg.L':(-20*h,0,0),'leg.R':(-20*h,0,0),'arm.L':(-40*h,0,-20),'arm.R':(-40*h,0,20),'ear.L':(12*h,0,0),'ear.R':(12*h,0,0),'tail0':(-20*h,0,0),'tail1':(-15*h,0,0),'tail2':(-10*h,0,0)})
        def land(f, u):
            d = S_(u*math.pi); k(f, spine=(6*d,0,0), head=(4*d,0,0), _hips=(0,0,-.05*d), **{'arm.L':(-10*d,0,-10),'arm.R':(-10*d,0,10)})
        SIT = dict(_hips=(0,0,-.26), **{'leg.L':(-80,0,-12),'leg.R':(-80,0,12),'arm.L':(-10,0,-6),'arm.R':(-10,0,6),'spine':(6,0,0),'tail0':(0,0,40),'tail1':(0,0,30),'tail2':(0,0,20)})
        ZERO = {kk:(0,0,0) for kk in SIT}
        def lerp(a, b, t): return {kk: tuple(a.get(kk,(0,0,0))[i]+(b.get(kk,(0,0,0))[i]-a.get(kk,(0,0,0))[i])*t for i in range(3)) for kk in set(a)|set(b)}
        def sitdown(f, u): k(f, **lerp(ZERO, SIT, S_(u*math.pi/2)))
        def sitidle(f, u):
            p = dict(SIT); p['spine'] = (6+1.5*S_(u*TAU),0,0); p['head'] = (8,0,6*S_(u*TAU*.5)); p['tail0'] = (0,0,40+15*S_(u*TAU)); k(f, **p)
        def standup(f, u): k(f, **lerp(SIT, ZERO, S_(u*math.pi/2)))
        def interact(f, u):
            d = S_(min(1,u*1.5)*math.pi); k(f, head=(10*d,0,-8*d), spine=(4*d,0,0), **{'arm.R':(-80*d,0,20),'arm.L':(-20*d,0,-6)}, **earm(6*d), **tailw(u,25))
        A = self.action
        A('Idle', 72, idle); A('Unarmed_Idle', 72, idle2)
        A('Walking_A', 24, gait(22 if heavy else 28, 2 if heavy else 3, .015, 25))
        A('Running_A', 16, gait(38 if heavy else 45, 8 if heavy else 10, .045, 35))
        A('Cheer', 36, cheer); A('Hit_A', 24, hit); A('PickUp', 24, pickup); A('Jump_Full_Short', 18, jump); A('Jump_Land', 8, land)
        A('Sit_Floor_Down', 14, sitdown); A('Sit_Floor_Idle', 72, sitidle); A('Sit_Floor_StandUp', 14, standup); A('Interact', 30, interact)
        self.clear()

    # --- xuất + render ---
    def export(self):
        if self.name == 'tho': self.arm.scale = (1.15,1.15,1.15)
        bpy.ops.object.select_all(action='DESELECT'); self.arm.select_set(True); self.mesh.select_set(True)
        lv = [(m, m.levels) for m in self.mesh.modifiers if m.type == 'SUBSURF']
        for m, l in lv: m.levels = 0
        p = OUT+'/'+self.name+'.glb'
        bpy.ops.export_scene.gltf(filepath=p, export_format='GLB', use_selection=True, export_apply=True, export_animations=True, export_animation_mode='ACTIONS', export_skins=True, export_yup=True, export_materials='EXPORT')
        for m, l in lv: m.levels = l
        print('GLB', self.name, os.path.getsize(p)//1024, 'KB')
    def render(self, views=(('a', 25, 22, 4.2), ('b', 90, 15, 4.2))):
        sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 32; sc.cycles.use_denoising = False; sc.cycles.device = 'CPU'
        sc.render.resolution_x = 440; sc.render.resolution_y = 520
        w = bpy.data.worlds.new('W'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs['Color'].default_value = (.80,.86,.92,1); w.node_tree.nodes['Background'].inputs['Strength'].default_value = .9
        bpy.ops.mesh.primitive_plane_add(size=6); fl = bpy.context.object; mm = bpy.data.materials.new('floor'); mm.use_nodes = True; mm.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.85,.80,.70,1); fl.data.materials.append(mm)
        bpy.ops.object.light_add(type='SUN', location=(-3,3,6)); sun = bpy.context.object; sun.data.energy = 3.0; sun.data.angle = math.radians(12); sun.rotation_euler = Euler((math.radians(40), math.radians(-25), math.radians(140)))
        bpy.ops.object.light_add(type='AREA', location=(3,-4,3)); fill = bpy.context.object; fill.data.energy = 250; fill.data.size = 4; fill.rotation_euler = Euler((math.radians(55),0,math.radians(35)))
        bpy.ops.object.camera_add(); cam = bpy.context.object; sc.camera = cam; cam.data.lens = 60
        self.arm.animation_data.action = None
        for tr in self.arm.animation_data.nla_tracks: tr.mute = True
        self.clear(); sc.frame_set(0)
        for tag, az, el, dist in views:
            a = math.radians(az); e = math.radians(el)
            cam.location = (dist*C_(e)*S_(a), -dist*C_(e)*C_(a), .75+dist*S_(e)); cam.rotation_euler = (Vector((0,0,.75)) - Vector(cam.location)).to_track_quat('-Z','Y').to_euler()
            sc.render.filepath = OUT+'/r_'+self.name+'_'+tag+'.png'; bpy.ops.render.render(write_still=True)

# ===================== 8 NHÂN VẬT =====================
def meo():
    b = B('meo', dict(fur='#efa24d', fur2='#f6cf9a', cream='#fff1dc', vest='#ED8B35', shirt='#f7f3ea', bow='#223564', hat='#2a2b38', hatband='#f3c43a', eye='#ffffff', pupil='#2a1d16', nose='#e2708a', inner='#f0a1a8', button='#f3c43a', shoe='#3a2f2a', stripe='#c86f27', mouth='#5a3a2a', whisk='#f9f1e4'))
    b.body(); b.bowtie(); b.buttons()
    b.add(b.sph((0,0,1.05), 1, (.37,.33,.31), seg=24, ring=16), 'head', 'fur')
    for sx in (-1,1):
        b.add(b.sph((sx*.30,-.08,.97), 1, (.12,.11,.10)), 'head', 'fur'); b.add(b.sph((sx*.06,-.30,.985), 1, (.085,.065,.065)), 'head', 'cream')
    b.add(b.sph((0,-.28,.93), 1, (.07,.05,.045)), 'head', 'cream')
    b.add(b.cone((0,-.375,1.015), .03, .035, (math.radians(-100),0,0)), 'head', 'nose', subsurf=0)
    for sx in (-1,1): b.add(b.torus((sx*.03,-.352,.975), .02, .005, (math.radians(90),0,0)), 'head', 'mouth', subsurf=0)
    b.eyes(); b.blush(); b.whiskers()
    for sx in (-1,1):
        b.add(b.cone((sx*.25,0,1.33), .13, .30, (math.radians(-8), sx*math.radians(22), 0)), 'ear.'+('L' if sx<0 else 'R'), 'fur')
        b.add(b.cone((sx*.245,-.025,1.33), .075, .20, (math.radians(-8), sx*math.radians(22), 0)), 'ear.'+('L' if sx<0 else 'R'), 'inner')
        b.add(b.sph((sx*.085,-.16,1.29), 1, (.02,.06,.06)), 'head', 'stripe', subsurf=0); b.add(b.sph((sx*.33,-.02,1.06), 1, (.03,.06,.025)), 'head', 'stripe', subsurf=0)
    b.add(b.sph((0,-.17,1.30), 1, (.022,.07,.07)), 'head', 'stripe', subsurf=0)
    hr = (math.radians(6), math.radians(18), 0)
    b.add(b.cyl((.13,.03,1.345), .15, .022, hr), 'head', 'hat'); b.add(b.cyl((.16,.03,1.43), .105, .17, hr), 'head', 'hat'); b.add(b.cyl((.14,.03,1.375), .11, .035, hr), 'head', 'hatband')
    tp = [(0,.22,.38),(0,.42,.42),(0,.55,.60),(0,.50,.82)]; b.tail_chain(tp, rings=(1,2)); b.add(b.sph(tp[3], .045), 'tail2', 'fur2')
    b.rig(tail=tp, earL=((-.25,0,1.3),(-.33,0,1.55)), earR=((.25,0,1.3),(.33,0,1.55))); b.animations(); return b

def cho():
    b = B('cho', dict(fur='#d9a35c', cream='#f6e6c9', vest='#367BC9', shirt='#f7f3ea', tie='#f3c43a', eye='#ffffff', pupil='#2a1d16', nose='#2b2320', inner='#b97b45', button='#e8c98a', shoe='#3a2f2a', case='#8a5a2b', caseb='#e8c98a', tongue='#e87a8a', brow='#b8803f'))
    b.body(outfit='vest'); b.tie(); b.buttons(zs=(.6,.52))
    b.add(b.sph((0,0,1.05), 1, (.36,.33,.32), seg=24, ring=16), 'head', 'fur')
    b.add(b.sph((0,-.27,.98), 1, (.17,.12,.12)), 'head', 'cream')                       # mõm to
    b.add(b.sph((0,-.385,1.02), 1, (.045,.03,.035)), 'head', 'nose', subsurf=0)
    b.add(b.sph((0,-.36,.935), 1, (.035,.02,.03)), 'head', 'tongue', subsurf=0)          # lưỡi thè nhẹ
    b.eyes(x=.14, z=1.11); b.blush(x=.26, z=1.0)
    for sx in (-1,1):
        b.add(b.sph((sx*.14,-.29,1.21), 1, (.045,.02,.025)), 'head', 'brow', subsurf=0)   # chấm lông mày
        # tai cụp: giọt dài rủ hai bên
        e = b.sph((sx*.34,.02,1.12), 1, (.09,.07,.19)); e.rotation_euler = (0, sx*math.radians(-12), 0); b.add(e, 'ear.'+('L' if sx<0 else 'R'), 'inner')
    # cặp tài liệu tay phải
    b.add(b.box((.47,-.08,.42), (.025,.11,.085)), 'arm.R', 'case'); b.add(b.box((.47,-.08,.52), (.012,.03,.012)), 'arm.R', 'caseb')
    tp = [(0,.22,.40),(0,.33,.50),(0,.36,.62),(0,.32,.72)]; b.tail_chain(tp, r=.05)
    b.rig(tail=tp, earL=((-.3,0,1.25),(-.38,0,.95)), earR=((.3,0,1.25),(.38,0,.95))); b.animations(earflop=True); return b

def tho():
    b = B('tho', dict(fur='#fbf7f2', cream='#fbf7f2', vest='#ED82AE', shirt='#ffffff', bow='#e2628e', eye='#ffffff', pupil='#3a2a3a', nose='#f08aa6', inner='#f7c3d2', shoe='#d96b8f', teeth='#ffffff', mouth='#9a5d6a'))
    b.body(outfit='dress', sleeve='vest', shoe='shoe', bodyscale=(.26,.23,.30))
    b.add(b.sph((0,0,1.05), 1, (.35,.32,.32), seg=24, ring=16), 'head', 'fur')
    for sx in (-1,1): b.add(b.sph((sx*.055,-.30,.985), 1, (.075,.06,.06)), 'head', 'cream')
    b.add(b.sph((0,-.365,1.015), 1, (.03,.02,.022)), 'head', 'nose', subsurf=0)
    for sx in (-1,1): b.add(b.box((sx*.022,-.355,.94), (.018,.008,.028)), 'head', 'teeth')   # răng cửa
    b.eyes(x=.14, z=1.1, s=(.085,.05,.11)); b.blush(x=.26, z=.99)
    for sx in (-1,1):
        side = 'ear.'+('L' if sx<0 else 'R')
        e = b.sph((sx*.14,.02,1.55), 1, (.075,.06,.26)); e.rotation_euler = (0, sx*math.radians(8), 0); b.add(e, side, 'fur')
        ei = b.sph((sx*.14,-.025,1.55), 1, (.045,.035,.2)); ei.rotation_euler = (0, sx*math.radians(8), 0); b.add(ei, side, 'inner')
    # nơ trên tai phải
    for sx in (-1,1): b.add(b.cone((.14+sx*.05,-.04,1.36), .04, .08, (0, sx*math.pi/2, 0)), 'ear.R', 'bow')
    b.add(b.sph((.14,-.045,1.36), .025), 'ear.R', 'bow', subsurf=0)
    b.add(b.sph((0,.24,.45), .08), 'tail0', 'fur')   # đuôi bông
    b.rig(earL=((-.14,0,1.3),(-.16,0,1.8)), earR=((.14,0,1.3),(.16,0,1.8))); b.animations(hop=True, earflop=True); return b

def gau():
    b = B('gau', dict(fur='#8b5a3c', cream='#d9b48c', vest='#39895B', shirt='#f7f3ea', tie='#f3c43a', eye='#ffffff', pupil='#2a1d16', nose='#2b2320', inner='#b07a55', button='#c9a86a', shoe='#2a2320', glass='#3b2f2a', lid='#8b5a3c'))
    b.body(outfit='vest', bodyscale=(.29,.26,.32)); b.tie(); b.buttons(zs=(.6,.52), key='button')
    b.add(b.sph((0,0,1.05), 1, (.37,.34,.33), seg=24, ring=16), 'head', 'fur')
    b.add(b.sph((0,-.28,.985), 1, (.15,.1,.11)), 'head', 'cream'); b.add(b.sph((0,-.385,1.02), 1, (.05,.03,.04)), 'head', 'nose', subsurf=0)
    b.eyes(x=.13, z=1.1, s=(.07,.045,.08), ps=(.045,.02,.055), lid='lid')
    for sx in (-1,1):
        b.add(b.torus((sx*.13,-.33,1.1), .085, .009, (math.radians(90),0,0)), 'head', 'glass', subsurf=0)   # kính tròn
        b.add(b.sph((sx*.27,.0,1.33), 1, (.1,.08,.1)), 'ear.'+('L' if sx<0 else 'R'), 'fur'); b.add(b.sph((sx*.27,-.03,1.33), 1, (.06,.05,.06)), 'ear.'+('L' if sx<0 else 'R'), 'inner')
    b.add(b.cyl((0,-.345,1.1), .008, .09, (0, math.radians(90), 0)), 'head', 'glass', subsurf=0)    # cầu kính
    b.add(b.box((.17,-.3,.78), (.035,.01,.025)), 'spine', 'tie')     # khăn túi ngực
    b.add(b.sph((0,.25,.42), .055), 'tail0', 'fur')
    b.rig(earL=((-.27,0,1.3),(-.3,0,1.5)), earR=((.27,0,1.3),(.3,0,1.5))); b.animations(heavy=True); return b

def cao():
    b = B('cao', dict(fur='#e3762f', cream='#fff3e4', vest='#D84945', shirt='#fff3e4', eye='#ffffff', pupil='#2a1d16', nose='#2b2320', inner='#2b2320', shoe='#2b2320', bag='#d9b26a', bagk='#8a6a2a', coin='#f3c43a', stripe='#c25d1c'))
    b.body(outfit='coat', belly='cream', armcol='cream')
    b.add(b.sph((0,0,1.05), 1, (.36,.33,.31), seg=24, ring=16), 'head', 'fur')
    for sx in (-1,1): b.add(b.sph((sx*.2,-.18,.98), 1, (.17,.12,.12)), 'head', 'cream')       # má trắng
    b.add(b.sph((0,-.3,.975), 1, (.11,.14,.08)), 'head', 'fur')                                # mõm nhọn
    b.add(b.sph((0,-.44,.99), 1, (.035,.03,.03)), 'head', 'nose', subsurf=0)
    b.eyes(x=.14, z=1.1, s=(.08,.045,.095), ps=(.05,.02,.07))
    for sx in (-1,1):
        side = 'ear.'+('L' if sx<0 else 'R')
        b.add(b.cone((sx*.26,0,1.36), .13, .32, (math.radians(-6), sx*math.radians(20), 0)), side, 'fur')
        b.add(b.cone((sx*.255,-.025,1.36), .075, .22, (math.radians(-6), sx*math.radians(20), 0)), side, 'cream')
    # túi tiền tay phải
    b.add(b.sph((.47,-.08,.42), 1, (.08,.08,.09)), 'arm.R', 'bag'); b.add(b.torus((.47,-.08,.52), .03, .012), 'arm.R', 'bagk', subsurf=0)
    tp = [(0,.24,.40),(0,.48,.46),(0,.62,.62),(0,.58,.80)]
    for i in range(3): b.add(b.cap(tp[i], tp[i+1], .1-.01*i, .1-.01*i), 'tail%d'%i, 'fur')
    b.add(b.sph(tp[3], .1, (1,1,1.1)), 'tail2', 'cream'); b.tail_pts = tp
    b.rig(tail=tp, earL=((-.26,0,1.32),(-.34,0,1.58)), earR=((.26,0,1.32),(.34,0,1.58))); b.animations(); return b

def gautruc():
    b = B('gautruc', dict(fur='#f7f5f0', black='#2a2a30', cream='#f7f5f0', vest='#26AA9C', shirt='#f7f5f0', eye='#ffffff', pupil='#1a1a1e', nose='#2a2a30', inner='#2a2a30', shoe='#2a2a30', fan='#f2d9a6', fanr='#c94c4c', button='#f3c43a'))
    b.body(outfit='shirt', belly=None, sleeve='black', armcol='black', legcol='black', shoe='black'); b.buttons(zs=(.68,.6,.52), y=-.285)
    b.add(b.sph((0,0,1.05), 1, (.37,.34,.32), seg=24, ring=16), 'head', 'fur')
    for sx in (-1,1):
        p = b.sph((sx*.15,-.26,1.08), 1, (.11,.06,.13)); p.rotation_euler = (0, sx*math.radians(-20), 0); b.add(p, 'head', 'black')   # quầng mắt
        b.add(b.sph((sx*.27,.02,1.33), 1, (.1,.08,.1)), 'ear.'+('L' if sx<0 else 'R'), 'black')
    b.add(b.sph((0,-.3,.97), 1, (.12,.09,.08)), 'head', 'cream'); b.add(b.sph((0,-.385,1.0), 1, (.04,.025,.03)), 'head', 'nose', subsurf=0)
    b.eyes(x=.15, y=-.31, z=1.08, s=(.065,.04,.075), ps=(.04,.02,.05)); b.blush(x=.28, y=-.22, z=.98)
    # quạt xếp tay phải (hình quạt dẹt)
    f = b.cone((.5,-.1,.5), .16, .02, (0,0,0), r2=.0); f.scale = (1,.08,1); f.rotation_euler = (math.radians(90), 0, math.radians(-30)); b.add(f, 'arm.R', 'fan', subsurf=0)
    b.add(b.sph((0,.25,.42), .055), 'tail0', 'black')
    b.rig(earL=((-.27,0,1.3),(-.3,0,1.5)), earR=((.27,0,1.3),(.3,0,1.5))); b.animations(heavy=True); return b

def hamster():
    b = B('hamster', dict(fur='#e7b36a', cream='#fff2d6', vest='#E9B82E', shirt='#fff2d6', eye='#ffffff', pupil='#2a1d16', nose='#e2708a', inner='#f0a1a8', shoe='#c98a2e', coin='#f3c43a', coind='#c9931a', whisk='#fff2d6'))
    b.body(outfit='onesie', bodyscale=(.30,.27,.30), shoe='shoe')
    b.add(b.sph((0,0,1.02), 1, (.38,.35,.31), seg=24, ring=16), 'head', 'fur')
    for sx in (-1,1):
        b.add(b.sph((sx*.3,-.12,.95), 1, (.15,.13,.12)), 'head', 'fur')                      # má phồng
        b.add(b.sph((sx*.05,-.31,.975), 1, (.07,.055,.055)), 'head', 'cream')
        b.add(b.sph((sx*.22,.02,1.28), 1, (.07,.05,.07)), 'ear.'+('L' if sx<0 else 'R'), 'fur'); b.add(b.sph((sx*.22,-.02,1.28), 1, (.04,.03,.045)), 'ear.'+('L' if sx<0 else 'R'), 'inner')
    b.add(b.sph((0,-.37,1.0), 1, (.028,.02,.022)), 'head', 'nose', subsurf=0)
    b.eyes(x=.14, z=1.07, s=(.075,.045,.09)); b.blush(x=.27, y=-.26, z=.97); b.whiskers(x=.4, y=-.26, z=.96)
    # đồng xu ôm trước ngực (2 tay)
    c = b.cyl((0,-.36,.62), .13, .03, (math.radians(90),0,0)); b.add(c, 'spine', 'coin')
    b.add(b.torus((0,-.375,.62), .09, .008, (math.radians(90),0,0)), 'spine', 'coind', subsurf=0)
    b.add(b.sph((0,.28,.42), .035), 'tail0', 'fur')
    b.rig(earL=((-.22,0,1.25),(-.26,0,1.4)), earR=((.22,0,1.25),(.26,0,1.4))); b.animations(); return b

def canhcut():
    b = B('canhcut', dict(fur='#2a2d3a', cream='#f7f5f0', vest='#8054C7', shirt='#f7f5f0', bow='#f3c43a', eye='#ffffff', pupil='#1a1a1e', beak='#f0932b', shoe='#f0932b', button='#2a2d3a', inner='#f7f5f0'))
    b.body(outfit='tuxedo', belly=None, sleeve='fur', armcol='fur', legcol='fur', shoe='shoe', bodyscale=(.27,.25,.32)); b.add(b.sph((0,-.1,.57), 1, (.21,.22,.28)), 'spine', 'shirt'); b.bowtie(z=.77, y=-.31)
    b.add(b.sph((0,0,1.06), 1, (.34,.32,.32), seg=24, ring=16), 'head', 'fur')
    b.add(b.sph((0,-.17,1.04), 1, (.3,.2,.28)), 'head', 'cream')                                # mặt trắng
    b.add(b.cone((0,-.36,1.0), .06, .14, (math.radians(-90),0,0)), 'head', 'beak', subsurf=0)   # mỏ
    b.eyes(x=.12, y=-.31, z=1.1, s=(.07,.04,.085), ps=(.045,.02,.06)); b.blush(x=.24, y=-.27, z=1.0)
    for sx in (-1,1):   # cánh dẹt thay tay: phủ thêm cánh
        w = b.sph((sx*.33,-.02,.62), 1, (.05,.11,.2)); w.rotation_euler = (0, sx*math.radians(20), 0); b.add(w, 'arm.'+('L' if sx<0 else 'R'), 'fur')
    b.add(b.sph((0,.26,.36), 1, (.08,.09,.04)), 'tail0', 'fur')
    b.rig(earL=((-.1,0,1.3),(-.1,0,1.45)), earR=((.1,0,1.3),(.1,0,1.45))); b.animations(waddle=True); return b

def portrait(b):
    if b.name == 'tho': b.arm.scale = (1.15,1.15,1.15)
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 48; sc.cycles.use_denoising = False; sc.cycles.device = 'CPU'
    sc.render.resolution_x = 480; sc.render.resolution_y = 736; sc.render.film_transparent = True
    w = bpy.data.worlds.new('W'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs['Color'].default_value = (.85,.9,.95,1); w.node_tree.nodes['Background'].inputs['Strength'].default_value = 1.0
    bpy.ops.object.light_add(type='SUN', location=(-3,3,6)); sun = bpy.context.object; sun.data.energy = 3.2; sun.data.angle = math.radians(12); sun.rotation_euler = Euler((math.radians(40), math.radians(-25), math.radians(140)))
    bpy.ops.object.light_add(type='AREA', location=(3,-4,3)); fill = bpy.context.object; fill.data.energy = 300; fill.data.size = 4; fill.rotation_euler = Euler((math.radians(55),0,math.radians(35)))
    bpy.ops.object.camera_add(); cam = bpy.context.object; sc.camera = cam; cam.data.lens = 75
    b.arm.animation_data.action = None
    for tr in b.arm.animation_data.nla_tracks: tr.mute = True
    b.clear(); sc.frame_set(0)
    a = math.radians(22); e = math.radians(10); dist = 4.6
    cam.location = (dist*C_(e)*S_(a), -dist*C_(e)*C_(a), .78+dist*S_(e)); cam.rotation_euler = (Vector((0,0,.78)) - Vector(cam.location)).to_track_quat('-Z','Y').to_euler()
    sc.render.filepath = OUT+'/p_'+b.name+'.png'; bpy.ops.render.render(write_still=True)

def face(b):
    """ảnh khuôn mặt cho thẻ người chơi: đúng mô hình trên bàn, chỉ giữ phần đầu, hơi nghiêng cho sinh động"""
    import bmesh
    if b.name=='tho': pass
    sc = bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.samples=64; sc.cycles.use_denoising=False; sc.cycles.device='CPU'
    sc.render.resolution_x=320; sc.render.resolution_y=320; sc.render.film_transparent=True
    w=bpy.data.worlds.new('W'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs['Color'].default_value=(.9,.93,.97,1); w.node_tree.nodes['Background'].inputs['Strength'].default_value=.62
    bpy.ops.object.light_add(type='SUN', location=(-3,3,6)); sun=bpy.context.object; sun.data.energy=2.3; sun.data.angle=math.radians(14); sun.rotation_euler=Euler((math.radians(48),math.radians(-18),math.radians(-20)))
    bpy.ops.object.light_add(type='AREA', location=(2.2,-3.4,2.2)); fill=bpy.context.object; fill.data.energy=45; fill.data.size=3; fill.rotation_euler=Euler((math.radians(65),0,math.radians(33)))
    b.arm.animation_data.action=None
    for tr in b.arm.animation_data.nla_tracks: tr.mute=True
    b.clear(); sc.frame_set(0)
    lo=[9,9,9]; hi=[-9,-9,-9]
    for o in [o for o in sc.objects if o.type=='MESH']:
        keep={g.index for g in o.vertex_groups if g.name=='head' or g.name.startswith('ear')}
        bm=bmesh.new(); bm.from_mesh(o.data); dl=bm.verts.layers.deform.verify()
        bmesh.ops.delete(bm, geom=[v for v in bm.verts if not any(i in keep and wt>.5 for i,wt in v[dl].items())], context='VERTS')
        for v in bm.verts:
            p=o.matrix_world@v.co
            for i in range(3): lo[i]=min(lo[i],p[i]); hi[i]=max(hi[i],p[i])
        bm.to_mesh(o.data); bm.free()
    print('BB',b.name,[round(x,2) for x in lo+hi])
    # nụ cười: dán sát bề mặt mõm (chỉ có ở ảnh avatar, không đổi quân cờ)
    L=b.LH; dg=bpy.context.evaluated_depsgraph_get(); dg.update()
    def surf(x,z):
        ok,p,*_=sc.ray_cast(dg,Vector((x,-2,z+L)),Vector((0,1,0))); return (x,(p.y if ok else -.3)-.004,z+L)
    def mat(h,r=.5):
        m=bpy.data.materials.new('s'); m.use_nodes=True; q=m.node_tree.nodes['Principled BSDF']; q.inputs['Base Color'].default_value=hex2lin(h) if len(hex2lin(h))==4 else (*hex2lin(h),1); q.inputs['Roughness'].default_value=r; return m
    def sheet(zc,w,d,h,off=0,lo=0.):
        N=16;M=6;vs=[];fs=[]
        for a in range(N+1):
            t=-1+2*a/N; zt=zc+.28*d*t*t; zb=zc-d*(1-t*t)*.98+.28*d*t*t
            for c in range(M+1):
                u=lo+(1-lo)*c/M; x,y,z=surf(w*t,zt+(zb-zt)*u); vs.append((x,y-off,z))
        for a in range(N):
            for c in range(M): k=a*(M+1)+c; fs.append((k,k+1,k+M+2,k+M+1))
        me=bpy.data.meshes.new('m'); me.from_pydata(vs,[],fs); ob=bpy.data.objects.new('m',me); sc.collection.objects.link(ob); me.materials.append(mat(h))
    def arc(zc,w,d,h,r=.0055):
        cu=bpy.data.curves.new('c','CURVE'); cu.dimensions='3D'; cu.bevel_depth=r; cu.use_fill_caps=True; sp=cu.splines.new('POLY'); sp.points.add(20)
        for a in range(21): t=-1+a/10; sp.points[a].co=(*surf(w*t,zc-d*(1-t*t)),1)
        ob=bpy.data.objects.new('c',cu); sc.collection.objects.link(ob); cu.materials.append(mat(h))
    MO={'gau':(.952,.055,.05),'cao':(.935,.055,.045),'gautruc':(.945,.05,.045),'hamster':(.945,.038,.042),'cho':(.955,.062,.055)}
    if b.name=='cho':
        for o in [o for o in sc.objects if o.type=='MESH']:
            ks=[k for k,m in enumerate(o.data.materials) if m and 'tongue' in m.name]
            if ks:
                bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.delete(bm,geom=[f for f in bm.faces if f.material_index in ks],context='FACES'); bm.to_mesh(o.data); bm.free()
        dg=bpy.context.evaluated_depsgraph_get(); dg.update()
    if b.name in MO:
        zc,w,d=MO[b.name]; sheet(zc,w,d,'#7a2430'); sheet(zc,w*.72,d*.9,'#f0808a',off=.004,lo=.52)
    if b.name=='tho': arc(.968,.05,.016,'#9a5d6a')
    sc.view_settings.view_transform='Standard'
    bpy.ops.object.camera_add(); cam=bpy.context.object; sc.camera=cam; cam.data.lens=95
    # khung: khuôn mặt chiếm gần hết hình tròn
    zc,d={'meo':(1.20,2.62),'cho':(1.155,2.55),'tho':(1.27,2.78),'gau':(1.185,2.55),'cao':(1.21,2.62),'gautruc':(1.185,2.55),'hamster':(1.13,2.62),'canhcut':(1.16,2.35)}[b.name]
    a=math.radians(11); e=math.radians(4)
    cam.location=(d*C_(e)*S_(a),-d*C_(e)*C_(a),zc+d*S_(e)); q=(Vector((0,0,zc))-Vector(cam.location)).to_track_quat('-Z','Y'); cam.rotation_euler=(q@Euler((0,0,math.radians(-5))).to_quaternion()).to_euler()
    sc.render.filepath='/tmp/face/f_'+b.name+'.png'; bpy.ops.render.render(write_still=True)

ALL = dict(meo=meo, cho=cho, tho=tho, gau=gau, cao=cao, gautruc=gautruc, hamster=hamster, canhcut=canhcut)
for n, fn in ALL.items():
    if WHO not in ('all', n): continue
    b = fn()
    if 'face' in ARGS: face(b); continue
    if 'portrait' in ARGS: portrait(b); continue
    b.export()
    if RENDER: b.render()
