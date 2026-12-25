# phụ kiện 4 thủ lĩnh Chim: python3 tl.py <0-3> <truoc|sau> <px> <samples> <out>
import bpy,sys,math,random
from mathutils import Vector,Euler
K=int(sys.argv[1]); LOP=sys.argv[2]; PX=int(sys.argv[3]); SPP=int(sys.argv[4]); OUT=sys.argv[5]
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; R=random.Random(4)
def M(c,r=.55,m=0):
    x=bpy.data.materials.new('m'); x.use_nodes=True; b=x.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*[((int(c[i:i+2],16)/255)**2.2) for i in (1,3,5)],1); b.inputs['Roughness'].default_value=r; b.inputs['Metallic'].default_value=m; return x
def fin(m,rot=(0,0,0),bev=0):
    o=bpy.context.object; o.rotation_euler=rot; o.data.materials.append(m)
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=3
    for p in o.data.polygons: p.use_smooth=True
    if bev: o.modifiers.new('w','WEIGHTED_NORMAL')
    return o
def ball(p,s,m,rot=(0,0,0)): bpy.ops.mesh.primitive_uv_sphere_add(segments=40,ring_count=20,location=p,scale=s); return fin(m,rot)
def cyl(p,r,h,m,rot=(0,0,0),r2=None,bev=.03): bpy.ops.mesh.primitive_cone_add(vertices=40,radius1=r,radius2=r if r2 is None else r2,depth=h,location=p); return fin(m,rot,bev)
def box(p,s,m,rot=(0,0,0),bev=.05): bpy.ops.mesh.primitive_cube_add(size=1,location=p); o=bpy.context.object; o.scale=s; bpy.ops.object.transform_apply(location=False,rotation=False); return fin(m,rot,bev)
def tor(p,a,b,m,rot=(0,0,0),s=(1,1,1)): bpy.ops.mesh.primitive_torus_add(major_radius=a,minor_radius=b,location=p,major_segments=60,minor_segments=16); bpy.context.object.scale=s; return fin(m,rot)
def ong(P,r,m):
    c=bpy.data.curves.new('c','CURVE'); c.dimensions='3D'; c.bevel_depth=1; c.bevel_resolution=8; c.use_fill_caps=True; s=c.splines.new('BEZIER'); s.bezier_points.add(len(P)-1)
    for b,p,q in zip(s.bezier_points,P,r): b.co=p; b.radius=q; b.handle_left_type=b.handle_right_type='AUTO'
    o=bpy.data.objects.new('o',c); sc.collection.objects.link(o); o.data.materials.append(m); return o
def long_vu(p,L,w,m,goc,m2=None,y=0):   # lông vũ: thân dẹt nhọn đầu, có sống giữa; goc tính từ trục đứng
    d=Vector((math.sin(goc),0,math.cos(goc))); c=Vector(p)+d*L*.5; bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=24,location=c); o=bpy.context.object
    for v in o.data.vertices: t=(v.co.z+1)/2; k=(1.25-t*.75) if t>.4 else .95; v.co=Vector((v.co.x*w*k,v.co.y*.09,v.co.z*L*.5))
    fin(m,(0,goc,0)); ong([Vector(p)+Vector((0,-.1,0)),Vector(p)+d*L*.8+Vector((0,-.1,0))],[.035,.015],m2 or m)
VANG=M('#e8b030',.25,.9); SAT=M('#aeb6c0',.3,.9); SATD=M('#4a4f5c',.38,.85); GO=M('#8a5528',.6); DA=M('#5b3a22',.7)
AO=[('#d08a22','#8a5410'),('#2f8a4a','#e8d9a0'),('#c22f28','#f0b43a'),('#5a3a92','#c9ccd6')][K]; VAI=M(AO[0],.78); VIEN=M(AO[1],.5,.35 if K in(2,3) else .1)
if LOP=='truoc':
    for s in (-1,1):                     # áo choàng phủ hai vai, chừa ngực
        ball((s*1.95,.1,-1.75),(1.15,.62,.98),VAI,(0,s*.62,0)); ball((s*1.42,-.05,-1.25),(.62,.5,.5),VAI,(0,s*.7,0))
        ong([(s*1.12,-.35,-.86),(s*.98,-.62,-1.35),(s*.62,-.72,-1.9),(s*.12,-.78,-2.35)],[.15,.17,.17,.15],VIEN)
    ball((0,-.95,-2.33),(.3,.16,.3),VANG); ball((0,-1.08,-2.33),(.17,.12,.17),M(['#fff0c0','#7fe0a0','#ff6a4a','#b08cff'][K],.15))
    if K==0:       # người thợ: kính bảo hộ trên mũ, bút chì cài tai
        ong([(-1.27,-.3,.62),(-.8,-.95,.92),(0,-1.2,1.0),(.8,-.95,.92),(1.27,-.3,.62)],[.1,.12,.12,.12,.1],DA)
        for s in (-1,1): tor((s*.42,-1.3,1.02),.34,.085,VANG,(math.pi/2,0,0)); ball((s*.42,-1.22,1.02),(.3,.1,.3),M('#7fd6ff',.06))
        ong([(-.1,-1.36,1.02),(.1,-1.36,1.02)],[.06,.06],VANG)
        cyl((1.42,-.7,.72),.1,1.15,M('#f3c32c',.5),(0,.42,0)); cyl((1.68,-.7,1.32),.1,.24,M('#f3dfbd',.7),(0,.42,0),.02,.0); cyl((1.165,-.7,.13),.105,.14,M('#e8757a',.6),(0,.42,0))
    if K==1:       # người gọi đàn: tù và
        ong([(2.3,-1.0,-.85),(1.95,-1.15,-1.55),(1.2,-1.25,-1.95),(.42,-1.3,-1.75)],[.44,.32,.2,.1],M('#f1e2be',.4)); tor((2.33,-1.0,-.78),.45,.07,VANG,(.25,.35,0)); ball((2.33,-1.02,-.8),(.38,.32,.12),M('#4a2f18',.9),(.25,.35,0))
        ong([(1.62,-1.2,-1.8),(1.55,-1.22,-1.74)],[.31,.3],VANG); ong([(.95,-1.3,-1.98),(.86,-1.3,-1.95)],[.2,.19],VANG)
        for s in (-1,1): ball((s*1.16,-.75,.55),(.2,.12,.2),VANG)
    if K==2:       # mũi tiên phong: mào chổi đỏ chạy giữa mũ
        for i in range(9): t=i/8; a=(t-.5)*.5; ball((0,-1.18+t*1.2,1.32+.48*math.sin(t*2.2)),(.17,.2,.52-.1*abs(t-.3)),M('#d8322a' if i%2 else '#ee5138',.8),(.5-t*.9,0,0))
        ong([(0,-1.25,.62),(0,-1.2,1.05),(0,-.8,1.45)],[.1,.12,.12],VANG)
    if K==3:       # kẻ phá thành: sừng sắt trên mũ, vòng đinh
        for s in (-1,1): ong([(s*1.02,-.55,.92),(s*1.62,-.6,1.1),(s*1.98,-.6,1.62),(s*1.86,-.6,2.2)],[.27,.24,.15,.02],M('#e9e2d2',.45)); tor((s*1.12,-.55,.95),.28,.07,SATD,(0,s*1.25,0))
        ong([(-1.27,-.3,.6),(-.8,-.98,.86),(0,-1.22,.92),(.8,-.98,.86),(1.27,-.3,.6)],[.12,.15,.15,.15,.12],SATD)
        for x in (-.8,-.4,0,.4,.8): cyl((x,-1.32+abs(x)*.3,.9),.08,.2,VANG,(math.pi/2,0,0),.02,0)
else:
    for s in (-1,1): ball((s*1.5,.6,-1.5),(1.5,.4,1.35),VAI,(0,s*.5,0))
    if K==0: ong([(1.15,.8,-1.8),(2.0,.8,.55)],[.12,.12],GO); box((2.1,.8,.86),(1.15,.42,.5),SAT,(0,.35,0)); box((1.62,.8,1.03),(.12,.44,.52),VANG,(0,.35,0))
    if K==1:
        for i,(g,L,c) in enumerate(((-.95,1.7,'#2f8a4a'),(-.55,2.0,'#58b36a'),(.55,2.0,'#58b36a'),(.95,1.7,'#2f8a4a'),(-.2,2.1,'#f1e8c8'),(.2,2.1,'#f1e8c8'))): long_vu((math.sin(g)*.7,.5+i*.05,.62),L*.92,.3,M(c,.7),g*.8,M('#e8d9a0'))
    if K==2:
        for s in (-1,1):
            d=Vector((s*.62,0,.78)); p=Vector((-s*1.15,.9+s*.1,-1.7)); g=math.atan2(d.x,d.z); a=p+d*3.1; box(a,(.3,.09,2.3),SAT,(0,g,0),.04); q=p+d*4.33; cyl(q,.15,.35,SAT,(0,g,0),.0,0)
    if K==3: ong([(1.3,.9,-1.9),(1.9,.9,.2)],[.15,.15],GO); cyl((2.02,.9,.62),.5,1.15,M('#8d9099',.85),(0,math.pi/2+.28,0),None,.1); tor((1.62,.9,.73),.5,.07,SATD,(0,math.pi/2+.28,0)); tor((2.42,.9,.51),.5,.07,SATD,(0,math.pi/2+.28,0))
cam=bpy.data.cameras.new('c'); cam.type='ORTHO'; cam.ortho_scale=5.12; c=bpy.data.objects.new('c',cam); sc.collection.objects.link(c); sc.camera=c; c.location=(0,-12,0); c.rotation_euler=(math.pi/2,0,0)
def light(loc,e,s,col):
    l=bpy.data.lights.new('l','AREA'); l.energy=e; l.size=s; l.color=col; o=bpy.data.objects.new('l',l); sc.collection.objects.link(o); o.location=loc; o.rotation_euler=(-Vector(loc)).to_track_quat('-Z','Y').to_euler()
light((-4.5,-6.5,6),760,4,(1,.95,.86)); light((6,-3,2),230,4,(.82,.89,1)); light((0,6,6),420,3,(1,.95,.85))
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.72,.78,.88,1); w.node_tree.nodes['Background'].inputs[1].default_value=.6
sc.render.engine='CYCLES'; sc.cycles.samples=SPP; sc.cycles.use_denoising=True; sc.render.resolution_x=sc.render.resolution_y=PX; sc.render.film_transparent=True; sc.view_settings.view_transform='Standard'; sc.render.filepath=OUT; bpy.ops.render.render(write_still=True); print('XONG',K,LOP)
