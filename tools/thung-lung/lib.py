import bpy,math,random
from mathutils import Vector
D=bpy.data
def reset(rx,ry,sm=48,transp=True):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.samples=sm; s.cycles.use_denoising=True
    s.render.resolution_x=rx; s.render.resolution_y=ry; s.render.film_transparent=transp
    s.view_settings.view_transform='Standard'; s.view_settings.look='None'; s.cycles.max_bounces=5
    w=D.worlds.new('w'); s.world=w; w.use_nodes=True; b=w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground')
    b.inputs[0].default_value=(.75,.88,1,1); b.inputs[1].default_value=.55
    light('SUN',(4,-5,9),(math.radians(38),math.radians(18),math.radians(25)),3.0,(1,.95,.84),ang=.12)
    return s
def light(t,loc,rot,e,c,ang=None,size=None):
    l=D.lights.new('l',t); l.energy=e; l.color=c
    if ang: l.angle=ang
    if size: l.size=size
    o=D.objects.new('l',l); o.location=loc; o.rotation_euler=rot; bpy.context.scene.collection.objects.link(o); return o
def cam(loc,tgt,ortho=None,lens=50):
    c=D.cameras.new('c'); o=D.objects.new('c',c); o.location=loc
    o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    if ortho: c.type='ORTHO'; c.ortho_scale=ortho
    else: c.lens=lens
    s=bpy.context.scene; s.collection.objects.link(o); s.camera=o
def lin(h):
    h=h.lstrip('#'); return tuple(((int(h[i:i+2],16)/255)/12.92 if int(h[i:i+2],16)/255<=.04045 else ((int(h[i:i+2],16)/255+.055)/1.055)**2.4) for i in (0,2,4))+(1,)
M={}
def mat(h,rough=.32,coat=.5,img=None):
    k=(h,rough,coat,img)
    try:
        if k in M: M[k].name; return M[k]
    except ReferenceError: pass
    m=D.materials.new('m'); m.use_nodes=True; p=[n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'][0]
    p.inputs['Base Color'].default_value=lin(h); p.inputs['Roughness'].default_value=rough; p.inputs['Coat Weight'].default_value=coat
    if img:
        t=m.node_tree.nodes.new('ShaderNodeTexImage'); t.image=D.images.load(img); m.node_tree.links.new(t.outputs['Color'],p.inputs['Base Color'])
    M[k]=m; return m
def fin(o,m,smooth=True,bev=0,seg=3):
    o.data.materials.clear(); o.data.materials.append(m)
    if bev:
        b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=seg; b.limit_method='ANGLE'
    if smooth:
        for p in o.data.polygons: p.use_smooth=True
        if bev: o.modifiers.new('n','WEIGHTED_NORMAL').keep_sharp=False
    return o
def cyl(loc,r,h,m,v=64,bev=.05,rot=(0,0,0),r2=None,smooth=True):
    if r2 is None: bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=h,vertices=v,location=loc,rotation=rot)
    else: bpy.ops.mesh.primitive_cone_add(radius1=r,radius2=r2,depth=h,vertices=v,location=loc,rotation=rot)
    return fin(bpy.context.object,m,smooth,bev)
def ball(loc,s,m,rot=(0,0,0)):
    if not hasattr(s,'__len__'): s=(s,s,s)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=40,ring_count=24,radius=1,location=loc,rotation=rot); o=bpy.context.object; o.scale=s; return fin(o,m)
def box(loc,s,m,bev=.03,rot=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc,rotation=rot); o=bpy.context.object; o.scale=s; bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); return fin(o,m,True,bev)
def tube(pts,r,m,taper=None):
    if len(pts)<8:
        T=taper or [1]*len(pts); Q=[(*p,t) for p,t in zip(pts,T)]; Q=[Q[0]]+Q+[Q[-1]]; o2=[]
        for i in range(1,len(Q)-2):
            for k in range(10):
                t=k/10; o2.append(tuple(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3) for a,b,c,d in zip(Q[i-1],Q[i],Q[i+1],Q[i+2])))
        o2.append(Q[-1]); pts=[q[:3] for q in o2]; taper=[max(.05,q[3]) for q in o2]
    c=D.curves.new('c','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=8; c.use_fill_caps=True
    s=c.splines.new('POLY'); s.points.add(len(pts)-1)
    for i,p in enumerate(pts): s.points[i].co=(*p,1); s.points[i].radius=taper[i] if taper else 1
    o=D.objects.new('c',c); bpy.context.scene.collection.objects.link(o); c.materials.append(m); return o
COL=dict(b='#2f9be6',g='#a3adbd',n='#8a5028',v='#3fae3a',y='#f6bf26',r='#e2523a')
LT=dict(b='#a5dcff',g='#c3cad6',n='#c98b56',v='#86dc62',y='#ffe388',r='#ff8a6b')
DK=dict(b='#1c6fb4',g='#6c7688',n='#6f4122',v='#2f8a2a',y='#d18f0c',r='#a92f1f')
TH=.42  # do day dia: day hon de dem duoc chong cao
def disc(t,x,y,z,R=.76,pat=True):
    cyl((x,y,z+TH/2+.035),R,TH-.07,mat(COL[t]),bev=.07); q=z+TH
    cyl((x,y,z+.035),R*.985,.075,mat(DK[t]),bev=.0)   # ranh toi o chan dia, tach ro tung tang
    if not pat: return q
    l=mat(LT[t],.3); k=R/.76
    if t=='b':
        for dy in (-.3,0,.3):
            w=math.sqrt(.36-dy*dy)-.03; tube([(x+k*(-w+2*w*i/24),y+k*(dy+.07*math.sin(i/24*2*w*7)),q+.004) for i in range(25)],.035*k,l)
    elif t=='n':
        for r in (.18,.36,.54): tube([(x+k*r*math.cos(a/36*6.2832)*(1+.04*math.sin(a/6)),y+k*r*math.sin(a/36*6.2832),q) for a in range(37)],.022*k,l)
    elif t=='y':
        for dx in (-.3,0,.3):
            h=.44 if dx==0 else .32; tube([(x+k*dx,y-k*h,q),(x+k*dx,y+k*h*.5,q)],.02*k,mat(DK[t]))
            for j in range(4):
                for sg in (-1,1): ball((x+k*(dx+sg*.065),y+k*(h*.85-j*.14),q+.01),(.05*k,.085*k,.035),l,(0,0,-sg*.5))
            ball((x+k*dx,y+k*h,q+.01),(.045*k,.09*k,.035),l)
    elif t=='g':
        random.seed(int(x*31+y*17+z*7))
        for a in range(6):
            r=0 if a==0 else .42; an=a*1.2566+.4; s=.2+random.random()*.05
            bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=s*k,location=(x+k*r*math.cos(an),y+k*r*math.sin(an),q)); o=bpy.context.object; o.scale=(1,1,.35); o.rotation_euler=(0,0,random.random()*6); fin(o,l,False)
    elif t=='r':
        for j in range(6):
            for i in range(-3,4):
                px=(i+(j%2)*.5)*.26; py=.42-j*.17
                if px*px+(py+.02)**2<.34: cyl((x+k*px,y+k*py,q+.004+j*.012),.145*k,.05,l if (i+j)%2 else mat('#f26c50',.3),v=24,bev=.015,rot=(.16,0,0))
    elif t=='v':
        for a in range(5):
            an=a*1.2566+1.57; ball((x+k*.3*math.cos(an),y+k*.3*math.sin(an),q),(.27*k,.13*k,.04),l,(0,0,an))
    return q
def canopy(x,y,z,s=1):
    for (a,b,c,r) in [(0,0,.3,.4),(.34,.1,.12,.27),(-.33,.12,.14,.28),(.05,-.36,.1,.27),(.02,.36,.12,.26),(.1,-.08,.58,.24)]:
        ball((x+a*s,y+b*s,z+c*s),r*s,mat(['#57c043','#4db13b','#66cf50'][int(r*100)%3],.45,.2))
def house(x,y,z):
    box((x,y,z+.2),(.74,.6,.4),mat('#f7e3bd',.5,.2),.03)
    for sg in (-1,1): box((x+sg*.24,y,z+.55),(.68,.86,.09),mat('#e2523a',.3),.03,(0,sg*.72,0))
    bpy.ops.mesh.primitive_cylinder_add(vertices=3,radius=.36,depth=.58,location=(x,y,z+.5),rotation=(math.pi/2,0,0)); fin(bpy.context.object,mat('#f7e3bd',.5,.2),False)
    box((x-.1,y-.31,z+.15),(.18,.04,.3),mat('#8a5230'),.01); box((x+.2,y-.31,z+.23),(.16,.04,.16),mat('#6fc3ee',.1),.01)
def peak(x,y,z,s=1):
    random.seed(int(x*13+y*7))
    for (a,b,h,r) in [(0,.05,.75,.42),(.3,-.1,.45,.28),(-.3,-.08,.5,.3)]:
        bpy.ops.mesh.primitive_cone_add(vertices=7,radius1=r*s,radius2=.07*s,depth=h*s,location=(x+a*s,y+b*s,z+h*s/2),rotation=(0,0,random.random()*3)); fin(bpy.context.object,mat('#aab4c4',.5,.1),False,.04,2)
        bpy.ops.mesh.primitive_cone_add(vertices=7,radius1=r*s*.45,radius2=.06*s,depth=h*s*.36,location=(x+a*s,y+b*s,z+h*s*.86),rotation=(0,0,random.random()*3)); fin(bpy.context.object,mat('#ffffff',.5,.1),False,.03,2)
def render(p):
    s=bpy.context.scene; s.render.filepath=p; bpy.ops.render.render(write_still=True)
