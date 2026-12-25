# Khối cơ bản, máy quay, ánh sáng
import bmesh
def add(meob,name,M,loc=(0,0,0),rot=(0,0,0),sc_=(1,1,1),par=None):
    o=bpy.data.objects.new(name,meob); o.location=loc; o.rotation_euler=rot; o.scale=sc_; col.objects.link(o)
    if M is not None and not meob.materials: meob.materials.append(M)
    if par: o.parent=par
    return o
def bm_mesh(fn,bev=0,seg=2,smooth=True,goc=.7):
    bm=bmesh.new(); fn(bm)
    if bev: bmesh.ops.bevel(bm,geom=[e for e in bm.edges if e.is_manifold and e.calc_face_angle(0)>.6],offset=bev,segments=seg,affect='EDGES',profile=.5)
    me=bpy.data.meshes.new('k'); bm.to_mesh(me); bm.free()
    if smooth: me.shade_smooth(); me.set_sharp_from_angle(angle=goc)
    return me
def lech(b,k,sd=0):   # méo nhẹ cho giống làm tay
    for v in b.verts: x,y,z=v.co; v.co+=Vector((math.sin(y*2.1+z*1.7+sd),math.sin(z*2.3+x*1.9+sd*2),math.sin(x*2.2+y*1.6+sd*3)))*k
def box(M,p,s,rot=(0,0,0),bev=.07,par=None,meo=.02):
    sd=random.random()*9
    def f(b): bmesh.ops.create_cube(b,size=1,matrix=Matrix.Diagonal((*s,1))); lech(b,min(meo,min(s)*.12),sd)
    return add(bm_mesh(f,min(bev,min(s)*.35)),'h',M,p,rot,par=par)
def cyl(M,p,r1,r2,h,rot=(0,0,0),n=20,bev=.05,par=None):
    return add(bm_mesh(lambda b:bmesh.ops.create_cone(b,cap_ends=True,segments=n,radius1=r1,radius2=max(r2,.001),depth=h),bev),'t',M,p,rot,par=par)
def ball(M,p,r,s=(1,1,1),par=None,meo=0):
    def f(b):
        bmesh.ops.create_icosphere(b,subdivisions=3,radius=r)
        if meo: lech(b,meo,random.random()*9)
    return add(bm_mesh(f),'c',M,p,(0,0,0),s,par)
def emp(p,rz=0,s=1,par=None):
    e=bpy.data.objects.new('e',None); e.location=p; e.rotation_euler=(0,0,rz); e.scale=(s,)*3; col.objects.link(e); e.parent=par; return e
def luoi(M,V,F,par=None,p=(0,0,0),goc=.7):   # lưới từ danh sách điểm
    me=bpy.data.meshes.new('l'); me.from_pydata([tuple(v) for v in V],[],F); me.validate(); me.shade_smooth(); me.set_sharp_from_angle(angle=goc); return add(me,'l',M,p,par=par)
def ong(M,P,R,n=10,par=None,meo=0):   # ống uốn theo đường P, bán kính R từng điểm
    P=[Vector(p) for p in P]; V=[];F=[]; up=Vector((.13,1,.21))
    for i,p in enumerate(P):
        t=(P[min(i+1,len(P)-1)]-P[max(i-1,0)]).normalized(); a=t.cross(up).normalized(); b=t.cross(a)
        for k in range(n):
            an=2*math.pi*k/n; r=R[i]*(1+meo*math.sin(an*3+i*.9)); V.append(p+a*math.cos(an)*r+b*math.sin(an)*r)
    for i in range(len(P)-1):
        for k in range(n): F.append((i*n+k,i*n+(k+1)%n,(i+1)*n+(k+1)%n,(i+1)*n+k))
    F.append(tuple(range(n))[::-1]); F.append(tuple((len(P)-1)*n+k for k in range(n))); return luoi(M,V,F,par,goc=1.0)
def may(uw,ox=0,oy=0,x=0,y=0):   # máy quay thẳng song song, nghiêng 48 độ, giống hệt góc nhìn trong game
    global co
    c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.ortho_scale=uw; c.clip_end=900; co=bpy.data.objects.new('c',c); col.objects.link(co); D=300
    co.location=(x,y-D*CE,D*SE); co.rotation_euler=(math.pi/2-EL,0,0); c.shift_x=ox/uw; c.shift_y=oy/uw; sc.camera=co
def nen_sang(k=1):
    global bg
    wd=bpy.data.worlds.new('w'); sc.world=wd; wd.use_nodes=True; bg=wd.node_tree.nodes['Background']; bg.inputs[0].default_value=(.66,.80,1,1); bg.inputs[1].default_value=.72*k
    l=bpy.data.lights.new('s','SUN'); l.energy=4.7*k; l.color=(1,.88,.68); l.angle=.16; o=bpy.data.objects.new('s',l); o.rotation_euler=(math.radians(42),0,math.radians(-38)); col.objects.link(o)
    sc.view_settings.view_transform='Khronos PBR Neutral'; sc.view_settings.exposure=-.35
def xuat(f,w,h,spp,trong=False):
    sc.render.engine='CYCLES'; sc.cycles.samples=spp; sc.cycles.use_denoising=KIEU!='nuoc'; sc.cycles.max_bounces=4; sc.cycles.diffuse_bounces=2; sc.cycles.use_adaptive_sampling=True; sc.cycles.adaptive_threshold=.04
    sc.render.film_transparent=trong; sc.render.resolution_x=w; sc.render.resolution_y=h; sc.render.filepath=f; sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA' if trong else 'RGB'; bpy.ops.render.render(write_still=True)
