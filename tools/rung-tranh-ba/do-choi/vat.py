MJ=os.environ.get('MJ',os.path.join(os.path.dirname(os.path.abspath(__file__)),'mau'))
FC=dict(cat='#f08a2e',bird='#3b82f6',wood='#4fb23a',vag='#8f949e') if not DEM else dict(cat='#f0802a',bird='#3b7df0',wood='#46a83a',vag='#9aa0ad')
st=mat('#dde3e9',.45,.25); dk=mat('#3b3f47',.45,.6); stone=mat('#b9b2a5' if not DEM else '#8d8a86',.9); stone2=mat('#8f8a80' if not DEM else '#6e6c6c',.9); cream=mat('#fff0d2',.8); red=mat('#e2452f',.7); goldm=mat('#f2b63c',.35,.6); black=mat('#1d1512',.9); moss=mat('#7fae48' if not DEM else '#4f7a3a',.9)
lava=mat('#ff8a2a',.5,0,9 if DEM else 4)
def disc_img(f,p,r,par,rot=(math.pi/2-EL,0,0),rim=None):
    k='im'+f
    if k not in MATS:
        m=bpy.data.materials.new(f); m.use_nodes=True; N=m.node_tree; b=N.nodes['Principled BSDF']; t=N.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(IMG+f if os.path.exists(IMG+f) else os.path.join(HERE,f)); N.links.new(t.outputs[0],b.inputs['Base Color']); N.links.new(t.outputs[1],b.inputs['Alpha']); b.inputs['Roughness'].default_value=.8
        if DEM: N.links.new(t.outputs[0],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=.55
        MATS[k]=m
    me=bpy.data.meshes.new('q'); me.from_pydata([(-r,-r,0),(r,-r,0),(r,r,0),(-r,r,0)],[],[(0,1,2,3)]); uv=me.uv_layers.new(); 
    for i,c in enumerate(((0,0),(1,0),(1,1),(0,1))): uv.data[i].uv=c
    o=add(me,'anh',MATS[k],p,rot,par=par); return o
def prism(M,p,w,d,h,par,rot=0):   # mái dốc: sống mái theo trục y
    def f(b):
        v=[b.verts.new(q) for q in ((-w/2,-d/2,0),(w/2,-d/2,0),(0,-d/2,h),(-w/2,d/2,0),(w/2,d/2,0),(0,d/2,h))]
        for q in ((0,1,2),(5,4,3),(0,2,5,3),(1,4,5,2),(0,3,4,1)): b.faces.new([v[i] for i in q])
        bmesh.ops.recalc_face_normals(b,faces=b.faces)
    return add(bm_mesh(f,.07),'mai',M,p,(0,0,rot),par=par)
def slab(e,f): box(mat(FC[f],.55),(0,0,.16),(4.3,3.5,.42),bev=.16,par=e)
def saw(e):
    slab(e,'cat'); w=mat('#d9651a',.65); w2=mat('#f58a2c',.65); lw=mat('#b8793f',.8); lw2=mat('#f3d3a0',.8)
    for x in (-1.25,1.25): box(w,(x,.25,1.1),(.34,1.7,1.6),par=e)
    box(w2,(0,.25,1.75),(3.5,1.9,.26),par=e)
    def f(b):
        n=18; vs=[]
        for y in (-.09,.09):
            r=[]
            for i in range(n*2): a=math.pi*i/n; q=1.75 if i%2 else 1.42; r.append(b.verts.new((math.cos(a+(.09 if i%2 else 0))*q,y,math.sin(a+(.09 if i%2 else 0))*q)))
            vs.append(r)
        b.faces.new(vs[0]); b.faces.new(vs[1][::-1])
        for i in range(n*2): b.faces.new((vs[0][i],vs[1][i],vs[1][(i+1)%(n*2)],vs[0][(i+1)%(n*2)]))
        bmesh.ops.recalc_face_normals(b,faces=b.faces)
    add(bm_mesh(f,.03,1),'luoi',st,(0,.25,2.75),par=e); cyl(w,(0,.05,2.75),.42,.42,.3,(math.pi/2,0,0),par=e); cyl(goldm,(0,-.12,2.75),.17,.17,.2,(math.pi/2,0,0),par=e)
    for i,(x,z) in enumerate(((-1.1,.72),(-.35,.72),(.4,.72),(-.72,1.3),(.03,1.3))): cyl(lw,(x+.3,-1.15,z),.36,.36,1.5,(math.pi/2,0,0),par=e); cyl(lw2,(x+.3,-1.9,z),.29,.29,.06,(math.pi/2,0,0),bev=0,par=e)
def forge(e):
    slab(e,'cat'); wl=mat('#ffe6bd',.8); rf=mat('#f5821f',.6); stone=mat('#d9651a',.7); stone2=mat('#f5821f',.7)
    box(stone,(0,.55,.75),(3.5,2.0,1.0),bev=.14,par=e); box(wl,(0,.55,1.85),(3.2,1.8,1.4),par=e); prism(rf,(0,.55,2.5),4.2,2.6,1.6,e); box(wl,(1.15,1.05,3.6),(.85,.85,2.6),bev=.1,par=e); box(stone,(1.15,1.05,4.95),(1.1,1.1,.3),par=e)
    cyl(stone,(-.75,-.4,1.35),.72,.72,.2,(math.pi/2,0,0),par=e); cyl(lava,(-.75,-.48,1.2),.5,.4,.12,(math.pi/2,0,0),par=e)
    cyl(rf,(.75,-1.1,.72),.6,.52,.75,par=e); box(st,(.75,-1.1,1.2),(.7,.5,.35),par=e); box(st,(.8,-1.1,1.55),(1.9,.8,.5),bev=.12,par=e); cyl(st,(-.35,-1.1,1.56),.2,.02,.6,(0,-math.pi/2,0),par=e)
    box(mat('#a8622c',.7),(1.0,-1.1,2.2),(.14,.14,1.2),(0,.6,0),par=e); box(st,(1.35,-1.1,2.7),(.42,.42,.75),(0,.6+math.pi/2,0),par=e)
def tent(e):
    slab(e,'cat')
    n=6; 
    for i in range(n):
        d=2.9/n; M=mat('#f5821f',.6) if i%2==0 else mat('#ffe6bd',.75); prism(M,(0,-1.3+d*(i+.5),.35),3.6,d*1.02,3.5,e)
    prism(black,(0,-1.36,.36),1.7,.12,2.1,e); cyl(goldm,(0,-1.2,3.95),.13,.13,.7,par=e); cyl(mat('#7a4a26',.8),(0,1.1,4.4),.08,.08,2.6,par=e); box(mat('#f5821f',.6),(.72,1.1,5.2),(1.4,.08,.85),par=e)
    cyl(mat('#d9651a',.6),(1.35,-1.62,.95),.66,.66,.16,(math.pi/2-.25,0,0),par=e); cyl(goldm,(1.35,-1.75,.98),.28,.2,.16,(math.pi/2-.25,0,0),par=e)
    for x in (-1.75,-1.45): cyl(mat('#7a4a26',.8),(x,-1.35,1.5),.07,.07,3,(0,.1,0),par=e); cyl(st,(x+.15,-1.35,3.1),.17,0,.5,(0,.1,0),par=e)
def hut(e,su):
    cyl(mat(FC['wood'],.55),(0,0,.16),2.15,2.15,.42,n=40,bev=.14,par=e); cyl(mat('#e4f3c6',.8),(0,.2,1.15),1.35,1.35,1.7,par=e)
    for k,(r,z) in enumerate(((2.1,2.1),(1.65,2.75),(1.15,3.4))): cyl(mat(('#3f9a3c','#58b648','#7ccf58')[k],.8),(0,.2,z+.25),r,.35 if k<2 else .05,1.25,n=12,bev=.1,par=e)
    box(black,(-.55,-1.12,.9),(.7,.2,1.1),par=e); disc_img('nv-%s.webp'%su,(.35,-1.75,1.75),1.05,e)
def ruin(e):
    for x,h in ((-1.4,2.6),(-.1,3.7),(1.35,1.7)):
        cyl(stone2,(x,.3,.2),.62,.62,.4,par=e); cyl(stone,(x,.3,h/2+.3),.45,.42,h,n=10,par=e); box(stone2,(x,.3,h+.35),(1.05,1.05,.28),(.05,.08,x),par=e); ball(moss,(x+.15,.2,h+.5),.42,(1.2,1.1,.5),e)
    box(stone,(.6,.5,.35),(1.2,.7,.5),(0,0,.3),par=e); box(stone2,(-1.0,-1,.25),(.9,.6,.45),(0,0,.7),par=e)
    box(mat('#8f7a60',.8),(.75,-1.15,.5),(1.35,.85,.65),par=e); cyl(mat('#a08a6c',.8),(.75,-1.15,.83),.43,.43,1.35,(0,math.pi/2,0),par=e); box(goldm,(.75,-1.62,.75),(.3,.12,.36),par=e)
def jmesh(t,sz):
    k='j'+t
    if k not in MATS:
        d=json.load(open(os.path.join(MJ,'m-%s.json'%t))); P=np.array(d['p']); P=np.stack([P[:,0],-P[:,2],P[:,1]],-1); Cc=np.array(d['c']); lo,hi=P.min(0),P.max(0); s=sz/max(hi[0]-lo[0],hi[1]-lo[1]); P=(P-[(lo[0]+hi[0])/2,(lo[1]+hi[1])/2,lo[2]])*s
        me=bpy.data.meshes.new(k); me.from_pydata(P.tolist(),[],np.arange(len(P)).reshape(-1,3).tolist()); a=me.color_attributes.new('mau','FLOAT_COLOR','POINT'); a.data.foreach_set('color',np.concatenate([Cc,np.ones((len(Cc),1))],1).reshape(-1))
        bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.0008); bm.to_mesh(me); bm.free(); me.shade_smooth_by_angle(angle=.6) if hasattr(me,'shade_smooth_by_angle') else None
        m=bpy.data.materials.new(k); m.use_nodes=True; q=m.node_tree.nodes.new('ShaderNodeAttribute'); q.attribute_name='mau'; m.node_tree.links.new(q.outputs['Color'],m.node_tree.nodes['Principled BSDF'].inputs['Base Color']); m.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=.65; me.materials.append(m); MATS[k]=me
    return MATS[k]
def roost(e): add(jmesh('roost',4.3),'to',None,(0,0,.05),par=e)
def may(uw,ox=0,oy=0,x=0,y=0):   # máy quay thẳng song song, nghiêng 48 độ, giống hệt góc nhìn trong game
    global co
    c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.ortho_scale=uw; c.clip_end=900; co=bpy.data.objects.new('c',c); col.objects.link(co); D=300
    co.location=(x,y-D*CE,D*SE); co.rotation_euler=(math.pi/2-EL,0,0); c.shift_x=ox/uw; c.shift_y=oy/uw; sc.camera=co
def nen_sang(k=1):
    global bg
    wd=bpy.data.worlds.new('w'); sc.world=wd; wd.use_nodes=True; bg=wd.node_tree.nodes['Background']; bg.inputs[0].default_value=(.62,.82,1,1); bg.inputs[1].default_value=.85*k
    l=bpy.data.lights.new('s','SUN'); l.energy=4.2*k; l.color=(1,.91,.74); l.angle=.12; o=bpy.data.objects.new('s',l); o.rotation_euler=(math.radians(42),0,math.radians(-38)); col.objects.link(o)
    sc.view_settings.view_transform='Khronos PBR Neutral'; sc.view_settings.exposure=-.45
def xuat(f,w,h,spp,trong=False):
    sc.render.engine='CYCLES'; sc.cycles.samples=spp; sc.cycles.use_denoising=KIEU!='nuoc'; sc.cycles.max_bounces=4; sc.cycles.diffuse_bounces=2; sc.cycles.use_adaptive_sampling=True; sc.cycles.adaptive_threshold=.05
    sc.render.film_transparent=trong; sc.render.resolution_x=w; sc.render.resolution_y=h; sc.render.filepath=f; sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA' if trong else 'RGB'; bpy.ops.render.render(write_still=True)
