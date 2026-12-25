# Dựng nền bản đồ Rừng Tranh Bá kiểu đồ chơi. python3 ban_do.py <nen|nuoc> <rong> <cao> <mau> <tep ra>
import bpy, math, sys, json, random, os
import numpy as np
from mathutils import Vector, Matrix, Euler
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from bo_cuc import *
KIEU,W,H,SPP,OUT=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),sys.argv[5]
DEM=False; IMG=os.environ.get('IMG','/home/claude/duong-ray-chau-au/games/rung-tranh-ba/img/')
random.seed(7); rng=np.random.default_rng(7)
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; col=sc.collection
C=[g(x,y) for x,y,_,_ in S]; SU=[s[2] for s in S]
def smooth(P,n=14):
    P=[np.array(p,float) for p in P]; o=[]
    for i in range(len(P)-1):
        a,b,c,d=P[max(i-1,0)],P[i],P[i+1],P[min(i+2,len(P)-1)]
        for k in range(n):
            t=k/n; o.append(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3))
    o.append(P[-1]); return np.array(o)
RV=smooth([g(*p) for p in RVS])
def path(a,b,k):
    A,B=np.array(C[a]),np.array(C[b]); d=B-A; L=np.hypot(*d); n=np.array([-d[1],d[0]])/L; s=BEND.get((a,b),0)
    return smooth([A,A+d*.3+n*s*.84,A+d*.5+n*s,A+d*.7+n*s*.84,B],12)
PT=[path(a,b,k) for k,(a,b) in enumerate(E)]
def dseg(X,Y,P):
    m=np.full(X.shape,1e9)
    for (ax,ay),(bx,by) in zip(P[:-1],P[1:]):
        dx,dy=bx-ax,by-ay; l=dx*dx+dy*dy+1e-9; t=np.clip(((X-ax)*dx+(Y-ay)*dy)/l,0,1); m=np.minimum(m,np.hypot(X-ax-t*dx,Y-ay-t*dy))
    return m
def vn(X,Y,s,seed=0):
    r=np.random.default_rng(seed).random((256,256)); x,y=X*s+1000,Y*s+1000; xi,yi=np.floor(x).astype(int),np.floor(y).astype(int); fx,fy=x-xi,y-yi; fx=fx*fx*(3-2*fx); fy=fy*fy*(3-2*fy); q=lambda a,b:r[a%256,b%256]
    return (q(xi,yi)*(1-fx)+q(xi+1,yi)*fx)*(1-fy)+(q(xi,yi+1)*(1-fx)+q(xi+1,yi+1)*fx)*fy
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
RW=1.75
def fields(X,Y):
    w=(vn(X,Y,.55,3)-.5)*1.1
    dc=np.min([np.hypot(X-c[0],Y-c[1]) for c in C],0)-R; dp=np.min([dseg(X,Y,p) for p in PT],0); dr=dseg(X,Y,RV)-RW*(1+.25*(vn(X,Y,.12,5)-.5))
    return dc+w*.35,dp+w*.45,dr+w*.3
def height(X,Y):
    dc,dp,dr=fields(X,Y); ex=np.maximum(np.abs(X)-54,0)+np.maximum(np.abs(Y)*SE-30,0)
    h=(vn(X,Y,.16,1)-.4)*1.5+(vn(X,Y,.45,2)-.5)*.4; fl=np.maximum(ss(2.2,0,dc),ss(2.2,.9,dp)); h=h*(1-fl)+ex*.16*(1-fl)
    h=h*ss(.2,3,dr)-1.5*ss(.5,-1.1,dr); return h+.22*ss(.25,-.15,dc)
# ---- vật liệu
def lin(h): h=h.lstrip('#'); return tuple(((int(h[i:i+2],16)/255)/12.92 if int(h[i:i+2],16)/255<.04045 else ((int(h[i:i+2],16)/255+.055)/1.055)**2.4) for i in (0,2,4))+(1,)
MATS={}
def mat(hexc,rough=.65,metal=0,emit=0,var=0,name=None):
    k=(hexc,rough,metal,emit,var)
    if k in MATS: return MATS[k]
    m=bpy.data.materials.new(name or hexc); m.use_nodes=True; N=m.node_tree; b=N.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=lin(hexc); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    if emit: b.inputs['Emission Color'].default_value=lin(hexc); b.inputs['Emission Strength'].default_value=emit
    if var:
        oi=N.nodes.new('ShaderNodeObjectInfo'); hs=N.nodes.new('ShaderNodeHueSaturation'); hs.inputs['Color'].default_value=lin(hexc)
        mr=N.nodes.new('ShaderNodeMapRange'); mr.inputs['To Min'].default_value=.5-var*.12; mr.inputs['To Max'].default_value=.5+var*.12; mv=N.nodes.new('ShaderNodeMapRange'); mv.inputs['To Min'].default_value=1-var*.6; mv.inputs['To Max'].default_value=1+var*.6
        N.links.new(oi.outputs['Random'],mr.inputs['Value']); N.links.new(oi.outputs['Random'],mv.inputs['Value']); N.links.new(mr.outputs[0],hs.inputs['Hue']); N.links.new(mv.outputs[0],hs.inputs['Value'])
        tc=N.nodes.new('ShaderNodeTexCoord'); sp=N.nodes.new('ShaderNodeSeparateXYZ'); N.links.new(tc.outputs['Object'],sp.inputs[0]); gr=N.nodes.new('ShaderNodeMapRange'); gr.inputs['From Min'].default_value=.6; gr.inputs['From Max'].default_value=4.2; gr.inputs['To Min'].default_value=.55; gr.inputs['To Max'].default_value=1.25; N.links.new(sp.outputs['Z'],gr.inputs['Value'])
        mx=N.nodes.new('ShaderNodeVectorMath'); mx.operation='SCALE'; N.links.new(hs.outputs[0],mx.inputs[0]); N.links.new(gr.outputs[0],mx.inputs['Scale']); N.links.new(mx.outputs[0],b.inputs['Base Color'])
    MATS[k]=m; return m
PAL=dict(co1='#2f6b3f',co2='#3c7a45',dat='#c08a4c',dat2='#94622f',bo='#8f6a3f',nuoc='#1f6f8c',la=['#2c6b4a','#2f7a52','#3f7f48','#59803f'],thong=['#1d5a4c','#236652'],da='#7b8288') if DEM else dict(co1='#7db54a',co2='#9ccb5c',dat='#f3d9a0',dat2='#e6bf7d',bo='#e9cf95',nuoc='#2fa6d8',la=['#3c8f3c','#52a03c','#2f7f46','#86ad3c'],thong=['#1f7352','#2a855a'],da='#c9ccd2')
# ---- đất
xs=np.arange(-92,92.01,.27); ys=np.arange(-84,92.01,.3); X,Y=np.meshgrid(xs,ys); Z=height(X,Y); dc,dp,dr=fields(X,Y); nx,ny=len(xs),len(ys)
me=bpy.data.meshes.new('dat'); V=np.stack([X,Y,Z],-1).reshape(-1,3); I=np.arange(nx*ny).reshape(ny,nx); F=np.stack([I[:-1,:-1],I[:-1,1:],I[1:,1:],I[1:,:-1]],-1).reshape(-1,4)
me.from_pydata(V.tolist(),[],F.tolist()); me.shade_smooth()
def attr(n,v): a=me.attributes.new(n,'FLOAT','POINT'); a.data.foreach_set('value',v.reshape(-1).astype(np.float32))
attr('duong',ss(1.75,1.35,dp)); attr('khu',ss(.12,-.12,dc)); attr('vien',ss(.55,.2,np.abs(dc))); attr('bo',ss(1.0,.35,dr)); attr('dam',np.clip(vn(X,Y,.22,9)*.7+vn(X,Y,.9,10)*.3,0,1))
o=bpy.data.objects.new('dat',me); col.objects.link(o)
m=bpy.data.materials.new('dat'); m.use_nodes=True; N=m.node_tree; b=N.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=.85
def at(n): q=N.nodes.new('ShaderNodeAttribute'); q.attribute_name=n; return q.outputs['Fac']
def mix(f,a,c2):
    q=N.nodes.new('ShaderNodeMix'); q.data_type='RGBA'; N.links.new(f,q.inputs[0])
    for s,v in ((6,a),(7,c2)):
        if isinstance(v,tuple): q.inputs[s].default_value=v
        else: N.links.new(v,q.inputs[s])
    return q.outputs[2]
c=mix(at('dam'),lin(PAL['co1']),lin(PAL['co2'])); c=mix(at('bo'),c,lin(PAL['bo'])); dd=mix(at('dam'),lin(PAL['dat2']),lin(PAL['dat'])); c=mix(at('duong'),c,dd); c=mix(at('khu'),c,lin(PAL['dat'])); N.links.new(c,b.inputs['Base Color']); me.materials.append(m)
ok=(dr[:-1,:-1]<1.2).reshape(-1); wme=bpy.data.meshes.new('nuoc'); VW=V.copy(); VW[:,2]=-.62; wme.from_pydata(VW.tolist(),[],F[ok].tolist())
qa=wme.attributes.new('bot','FLOAT','POINT'); d2=dr+.28*(vn(X,Y,1.3,12)-.5); qa.data.foreach_set('value',np.maximum(ss(-.42,-.02,d2),.55*ss(.13,.03,np.abs(d2+.85))).reshape(-1).astype(np.float32))
w=bpy.data.objects.new('nuoc',wme); col.objects.link(w); wm=mat(PAL['nuoc'],.12 if DEM else .18); wme.materials.append(wm); _n=wm.node_tree; _a=_n.nodes.new('ShaderNodeAttribute'); _a.attribute_name='bot'; _m=_n.nodes.new('ShaderNodeMix'); _m.data_type='RGBA'; _m.inputs[6].default_value=lin(PAL['nuoc']); _m.inputs[7].default_value=lin('#e9fbff' if not DEM else '#7fc4d6'); _n.links.new(_a.outputs['Fac'],_m.inputs[0]); _n.links.new(_m.outputs[2],_n.nodes['Principled BSDF'].inputs['Base Color'])
nt=wm.node_tree; nz=nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=1.1; bp=nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.12; tc=nt.nodes.new('ShaderNodeTexCoord'); mp=nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1,1,1); nt.links.new(tc.outputs['Object'],mp.inputs[0]); nt.links.new(mp.outputs[0],nz.inputs['Vector']); nt.links.new(nz.outputs[0],bp.inputs['Height']); nt.links.new(bp.outputs[0],nt.nodes['Principled BSDF'].inputs['Normal'])
# ---- khối cơ bản
def add(meob,name,M,loc=(0,0,0),rot=(0,0,0),sc_=(1,1,1),par=None):
    o=bpy.data.objects.new(name,meob); o.location=loc; o.rotation_euler=rot; o.scale=sc_; col.objects.link(o)
    if M is not None and not meob.materials: meob.materials.append(M)
    if par: o.parent=par
    return o
import bmesh
def bm_mesh(fn,bev=0,seg=2,smooth=True):
    bm=bmesh.new(); fn(bm)
    if bev: bmesh.ops.bevel(bm,geom=[e for e in bm.edges if e.is_manifold and e.calc_face_angle(0)>.6],offset=bev,segments=seg,affect='EDGES',profile=.5)
    me=bpy.data.meshes.new('k'); bm.to_mesh(me); bm.free()
    if smooth: me.shade_smooth_by_angle(angle=.7) if hasattr(me,'shade_smooth_by_angle') else me.shade_smooth()
    return me
def box(M,p,s,rot=(0,0,0),bev=.08,par=None):
    return add(bm_mesh(lambda b:bmesh.ops.create_cube(b,size=1,matrix=Matrix.Diagonal((*s,1))),min(bev,min(s)*.35)),'h',M,p,rot,par=par)
def cyl(M,p,r1,r2,h,rot=(0,0,0),n=24,bev=.06,par=None):
    return add(bm_mesh(lambda b:bmesh.ops.create_cone(b,cap_ends=True,segments=n,radius1=r1,radius2=max(r2,.001),depth=h),bev),'t',M,p,rot,par=par)
def ball(M,p,r,s=(1,1,1),par=None): return add(bm_mesh(lambda b:bmesh.ops.create_icosphere(b,subdivisions=3,radius=r)),'c',M,p,(0,0,0),s,par)
def ring(M,p,r,w=.28,h=.16,par=None):
    def f(b):
        n=72; vs=[[b.verts.new((math.cos(a)*q,math.sin(a)*q,z)) for a in [2*math.pi*i/n for i in range(n)]] for q,z in ((r-w,0),(r-w*.75,h),(r+w*.75,h),(r+w,0))]
        for k in range(3):
            for i in range(n): b.faces.new((vs[k][i],vs[k+1][i],vs[k+1][(i+1)%n],vs[k][(i+1)%n]))
    return add(bm_mesh(f),'v',M,p,par=par)
def emp(p,rz=0,s=1): e=bpy.data.objects.new('e',None); e.location=p; e.rotation_euler=(0,0,rz); e.scale=(s,)*3; col.objects.link(e); return e
# ---- cây
def leafy(seed):
    r=random.Random(seed)
    def f(b):
        bmesh.ops.create_cone(b,cap_ends=False,segments=8,radius1=.34,radius2=.24,depth=1.6,matrix=Matrix.Translation((0,0,.7))); L=[((0,0,2.75),1.55)]
        for k in range(6): a=k*1.047+r.random()*.5; L.append(((math.cos(a)*1.05,math.sin(a)*1.05,2.0+r.random()*.55),.92+r.random()*.3))
        for k in range(3): a=k*2.1+r.random(); L.append(((math.cos(a)*.6,math.sin(a)*.6,3.35+r.random()*.3),.75+r.random()*.2))
        for p,q in L: bmesh.ops.create_icosphere(b,subdivisions=3,radius=q,matrix=Matrix.Translation(p))
        for v in b.verts:
            if v.co.z>1.35: n=math.sin(v.co.x*5+seed)*math.sin(v.co.y*5.3)*math.sin(v.co.z*5.7+seed); v.co+=v.co.normalized()*n*.07
    return bm_mesh(f)
def pine(seed):
    def f(b):
        bmesh.ops.create_cone(b,cap_ends=False,segments=8,radius1=.28,radius2=.2,depth=1.2,matrix=Matrix.Translation((0,0,.5)))
        for k,(z,r1,h) in enumerate(((1.5,1.45,1.7),(2.6,1.12,1.6),(3.65,.78,1.6))):
            bmesh.ops.create_cone(b,cap_ends=True,segments=9,radius1=r1,radius2=.05,depth=h,matrix=Matrix.Translation((0,0,z))@Matrix.Rotation(k*.4+seed,4,'Z'))
    return bm_mesh(f,.1,3)
LF=[]
for k,h in enumerate(PAL['la']): me2=leafy(k*3+1); me2.materials.append(mat(h,.8,var=.35)); LF.append(me2)
PN=[]
for k,h in enumerate(PAL['thong']): me2=pine(k); me2.materials.append(mat(h,.8,var=.35)); PN.append(me2)
KP=[g(*p) for p in KEEP.values()]; FP=[g(*p) for p in FOR]; SG=[g(*sign(i)) for i in range(12)]
def hz(x,y): return float(height(np.array([[x]]),np.array([[y]]))[0,0])
cand=[]; n=0
PTS=rng.random((26000,2))*np.array([176,150])+np.array([-88,-68]); a,b2=PTS[:,0:1],PTS[:,1:2]; dc1,dp1,dr1=fields(a,b2); _,dpb,_=fields(a,b2+3.6); dcb=np.min([np.hypot(a-c[0],b2+3.4-c[1]) for c in C],0)-R; cl=vn(a,b2,.09,21)
grid={}
for i in range(len(PTS)):
    x,y=PTS[i]; inn=abs(x)<52 and abs(y)*SE<29
    if dc1[i]<2.0 or dp1[i]<2.6 or dr1[i]<1.7 or dcb[i]<2.6 or dpb[i]<1.5: continue
    if any(math.hypot(x-k[0],y-k[1])<5.6 or (abs(x-k[0])<5.2 and k[1]-6.5<y<k[1]) for k in KP): continue
    if any(math.hypot(x-k[0],y-k[1])<3.4 or (abs(x-k[0])<2.6 and k[1]-5.2<y<k[1]) for k in FP): continue
    if any(abs(x-k[0])<2.4 and k[1]-3.5<y<k[1]+1.5 for k in SG): continue
    if inn and cl[i]<.36: continue
    q=(random.random()*.45+.62)*(1.0 if inn else 1.25); sp=1.75*q*1.05; ok=True
    for gx in range(int(x//4)-1,int(x//4)+2):
        for gy in range(int(y//4)-1,int(y//4)+2):
            for (u,v,r) in grid.get((gx,gy),()):
                if math.hypot(u-x,v-y)<(sp+r)*.72: ok=False
    if not ok: continue
    grid.setdefault((int(x//4),int(y//4)),[]).append((x,y,sp)); pn=vn(np.array([[x]]),np.array([[y]]),.07,33)[0,0]>.55
    M2=random.choice(PN if pn else LF); s=q*(1.12 if pn else 1); add(M2,'cay',None,(x,y,hz(x,y)-.1),(0,0,random.random()*6.3),(s,s,s*(.95+random.random()*.25))); n+=1
print('cây',n)
# đá, hoa, bụi
rk=[]
for k in range(3):
    def f(b,k=k):
        bmesh.ops.create_icosphere(b,subdivisions=2,radius=1)
        for v in b.verts: v.co*=1+.22*math.sin(v.co.x*3+k*2)*math.cos(v.co.y*4+k)
    q=bm_mesh(f,0); q.materials.append(mat(PAL['da'],.9)); rk.append(q)
bush=bm_mesh(lambda b:[bmesh.ops.create_icosphere(b,subdivisions=2,radius=r,matrix=Matrix.Translation(p)) for p,r in (((0,0,.3),.5),((.45,.1,.22),.38),((-.4,.15,.22),.36))]); bush.materials.append(mat(PAL['la'][1],.85,var=.3))
fl=[bm_mesh(lambda b:bmesh.ops.create_icosphere(b,subdivisions=1,radius=.17,matrix=Matrix.Translation((0,0,.28)))) for _ in range(3)]
for q,h in zip(fl,('#ffffff','#ffd84a','#ff7f8f')): q.materials.append(mat(h,.7))
P2=rng.random((9000,2))*np.array([120,92])+np.array([-60,-46]); d1,d2,d3=fields(P2[:,0:1],P2[:,1:2]); nr=nb=nf=0
for i,(x,y) in enumerate(P2):
    if d1[i]<.5 or d2[i]<1.9 or any(math.hypot(x-k[0],y-k[1])<5 for k in KP) or any(math.hypot(x-k[0],y-k[1])<2.3 for k in FP): continue
    if .15<d3[i]<.9 and nr<230: s=.25+random.random()*.55; add(random.choice(rk),'da',None,(x,y,hz(x,y)),(random.random(),random.random(),random.random()*6),(s,s,s*.7)); nr+=1
    elif d3[i]>1.2 and nb<260 and random.random()<.3: s=.6+random.random()*.7; add(bush,'bui',None,(x,y,hz(x,y)-.05),(0,0,random.random()*6),(s,)*3); nb+=1
    elif d3[i]>1.2 and nf<(120 if DEM else 420): add(random.choice(fl),'hoa',None,(x,y,hz(x,y))); nf+=1
# ---- cầu
wood=mat('#8a5a32' if DEM else '#b9783f',.75); wood2=mat('#6e4526' if DEM else '#96602f',.75)
for p in PT:
    d=dseg(p[:,0],p[:,1],RV); hit=[i for i in range(1,len(p)-1) if d[i]<=d[i-1] and d[i]<=d[i+1] and d[i]<1.3]
    for i in hit:
        t=p[i+1]-p[i-1]; an=math.atan2(t[1],t[0]); e=emp((p[i][0],p[i][1],.25),an)
        for k in range(11): u=(k-5)*.62; z=.42*math.cos(u/3.4*1.35); box(wood if k%2 else wood2,(u,0,z),(.56,3.1,.2),(0,-math.atan(-.42*1.35/3.4*math.sin(u/3.4*1.35)) if False else 0,0),.05,e)
        for sy in (-1.45,1.45):
            for k in range(-2,3): u=k*1.5; box(wood2,(u,sy,.42*math.cos(u/3.4*1.35)+.45),(.24,.24,1.1),par=e)
            box(wood,(0,sy,1.18),(6.6,.2,.2),par=e)

exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'vat.py')).read())
# ---- vật vẽ liền trên nền: ô đất xây nhà, cờ loài, bãi lâu đài, bãi trống trong rừng
peg=mat('#8a5a30',.8); soil=mat('#dcb26c',.95); soil2=mat('#cfa15c',.95); goldr=mat('#f2b63c',.35,.6)
for i,(cx,cy) in enumerate(C):
    n=S[i][3]+(1 if i in RUIN else 0)
    for k,(dx,dy) in enumerate(LAY[n]):
        if i in RUIN and k==1: continue
        e=emp((cx+dx,cy+dy,.22),0,1.2 if n<3 else 1.1)
        box(soil,(0,0,.0),(3.5,2.9,.1),bev=.05,par=e); box(soil2,(0,0,.012),(3.1,2.5,.1),bev=.03,par=e)
        for a in (-1.72,1.72):
            for b_ in (-1.42,1.42): cyl(peg,(a,b_,.3),.16,.13,.62,bev=.05,par=e)
    # viền đá cuội quanh khu
    for q in range(46):
        an=q/46*6.283+random.random()*.05; rr=R+.12+random.random()*.12; x,y=cx+math.cos(an)*rr,cy+math.sin(an)*rr
        if min(np.min(np.hypot(p[:,0]-x,p[:,1]-y)) for p in PT)<2.0: continue
        s_=.26+random.random()*.16; add(random.choice(rk),'da',None,(x,y,.2),(random.random(),random.random(),random.random()*6),(s_*1.2,s_,s_*.75))
    e=emp((*SG[i],hz(*SG[i])-.1)); cyl(wood2,(0,0,2.0),.15,.12,4.2,par=e); cyl(wood,(0,.06,4.5),1.72,1.72,.26,(math.pi/2-EL*.55,0,0),n=40,bev=.08,par=e); disc_img('nv-%s.webp'%SU[i],(0,-.12,4.56),1.5,e,(math.pi/2-EL*.55,0,0))
for (x,y) in KP:
    z=hz(x,y); 
    for q in range(30):
        an=q/30*6.283; rr=4.9+random.random()*.25; s_=.3+random.random()*.22; add(random.choice(rk),'da',None,(x+math.cos(an)*rr,y+math.sin(an)*rr*.95,z),(random.random(),random.random(),random.random()*6),(s_*1.2,s_,s_*.8))
capr=mat('#e2452f',.5); capw=mat('#fff3e0',.7); lg=mat('#9a6a3a',.85); lg2=mat('#e2b877',.8)
for (x,y) in FP:
    z=hz(x,y)
    for q in range(9):
        an=.5+q/9*6.283; rr=2.55+random.random()*.2; px,py=x+math.cos(an)*rr,y+math.sin(an)*rr
        if fields(np.array([[px]]),np.array([[py]]))[1][0,0]<1.7: continue
        s_=.7+random.random()*.5; e=emp((px,py,hz(px,py)-.05),random.random()*6,s_)
        if q%3==2: add(random.choice(rk),'da',None,(0,0,.1),(0,0,0),(.5,.4,.35),e)
        else: cyl(capw,(0,0,.3),.17,.13,.6,par=e); cyl(capr,(0,0,.68),.52,.1,.42,n=14,bev=.1,par=e)
    e=emp((x+.2,y+1.75,z+.3),.15); cyl(lg,(0,0,0),.36,.36,2.4,(0,math.pi/2,0),par=e); 
    for sx in (-1.21,1.21): cyl(lg2,(sx,0,0),.29,.29,.04,(0,math.pi/2,0),bev=0,par=e)
may(REG['w'],REG['x']-50,(28-REG['y'])); nen_sang()
if KIEU=='nuoc':   # ảnh dữ liệu: đỏ = nước, lục/lam = hướng chảy
    blk=bpy.data.materials.new('blk'); blk.use_nodes=True; nt=blk.node_tree; nt.nodes.clear(); em=nt.nodes.new('ShaderNodeEmission'); em.inputs[0].default_value=(0,0,0,1); ou=nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(em.outputs[0],ou.inputs[0])
    t=np.gradient(RV,axis=0); t/=np.hypot(t[:,0],t[:,1])[:,None]+1e-9; XY=np.stack([X.reshape(-1),Y.reshape(-1)],-1); near=np.zeros(len(XY),int); best=np.full(len(XY),1e9)
    for j,p in enumerate(RV): d=(XY[:,0]-p[0])**2+(XY[:,1]-p[1])**2; m_=d<best; best[m_]=d[m_]; near[m_]=j
    cc=np.concatenate([np.ones((len(XY),1)),t[near]*.5+.5,np.ones((len(XY),1))],1).astype(np.float32)
    ca=wme.color_attributes.new('dl','FLOAT_COLOR','POINT'); ca.data.foreach_set('color',cc.reshape(-1))
    wn=bpy.data.materials.new('wn'); wn.use_nodes=True; nt=wn.node_tree; nt.nodes.clear(); em=nt.nodes.new('ShaderNodeEmission'); at_=nt.nodes.new('ShaderNodeAttribute'); at_.attribute_name='dl'; ou=nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(at_.outputs[0],em.inputs[0]); nt.links.new(em.outputs[0],ou.inputs[0])
    for me_ in bpy.data.meshes:
        me_.materials.clear(); me_.materials.append(wn if me_==wme else blk)
    bg.inputs[1].default_value=0; sc.view_settings.view_transform='Raw'; sc.view_settings.exposure=0; sc.cycles.use_denoising=False
xuat(OUT,W,H,SPP)
