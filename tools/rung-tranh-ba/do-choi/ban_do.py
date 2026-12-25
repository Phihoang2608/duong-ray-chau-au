# Dựng nền bản đồ Rừng Tranh Bá kiểu đồ chơi. python3 ban_do.py <nen|nuoc> <rong> <cao> <mau> <tep ra>
import bpy, math, sys, json, random, os
import numpy as np
from mathutils import Vector, Matrix, Euler
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from bo_cuc import *
HERE=os.path.dirname(os.path.abspath(__file__))
KIEU,W,H,SPP,OUT=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),sys.argv[5]
IMG=os.environ.get('IMG','/home/claude/duong-ray-chau-au/games/rung-tranh-ba/img/')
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
    dc=np.min([np.hypot(X-c[0],Y-c[1])-R*(1+.05*np.sin(np.arctan2(Y-c[1],X-c[0])*3+i*1.7)+.03*np.sin(np.arctan2(Y-c[1],X-c[0])*5+i*2.9)) for i,c in enumerate(C)],0); dp=np.min([dseg(X,Y,p) for p in PT],0); dr=dseg(X,Y,RV)-RW*(1+.25*(vn(X,Y,.12,5)-.5))
    return dc+w*.35,dp+w*.45,dr+w*.3
def height(X,Y):
    dc,dp,dr=fields(X,Y); ex=np.maximum(np.abs(X)-54,0)+np.maximum(np.abs(Y)*SE-30,0)
    h=(vn(X,Y,.16,1)-.4)*1.5+(vn(X,Y,.45,2)-.5)*.4; fl=np.maximum(ss(2.2,0,dc),ss(2.2,.9,dp)); h=h*(1-fl)+ex*.16*(1-fl)
    h=h*ss(.2,3,dr)-1.5*ss(.5,-1.1,dr); return h

exec(''.join(open(os.path.join(HERE,f)).read()+'\n' for f in ('chat.py','khoi.py','cay.py','vat.py','o.py')))
# ---- đất: cỏ loang, đường đất, khu đất nện, bờ sông
xs=np.arange(-92,92.01,.24); ys=np.arange(-84,92.01,.27); X,Y=np.meshgrid(xs,ys); Z=height(X,Y); dc,dp,dr=fields(X,Y); nx,ny=len(xs),len(ys)
me=bpy.data.meshes.new('dat'); V=np.stack([X,Y,Z],-1).reshape(-1,3); I=np.arange(nx*ny).reshape(ny,nx); Fq=np.stack([I[:-1,:-1],I[:-1,1:],I[1:,1:],I[1:,:-1]],-1).reshape(-1,4)
me.from_pydata(V.tolist(),[],Fq.tolist()); me.shade_smooth()
def attr(n,v,m=None): a=(m or me).attributes.new(n,'FLOAT','POINT'); a.data.foreach_set('value',v.reshape(-1).astype(np.float32))
attr('duong',ss(1.75,.75,dp)); attr('vet',np.exp(-((np.min([dseg(X,Y,p) for p in PT],0)+.10*(vn(X,Y,.7,71)-.5)-.46)/.13)**2)*(.35+.65*vn(X,Y,.33,72))*ss(.3,1.2,dc)); attr('ven',ss(3.6,1.1,np.minimum(dp,dc+1.4))); attr('khu',ss(.7,-.7,dc)); attr('tam',ss(.2,-4.2,dc)); attr('bo',ss(1.5,.1,dr)); ngoai=np.maximum(np.abs(X)-50,0)+np.maximum(np.abs(Y)*SE-27,0); attr('xa',ss(0,16,ngoai))
o=bpy.data.objects.new('dat',me); col.objects.link(o); s=NT('dat'); at=lambda n:s.n('Attribute',attribute_name=n).outputs['Fac']; P_=s.n('NewGeometry').outputs['Position']
n1=s.noise(P_,.13,3); n2=s.noise(P_,.5,2); n3=s.noise(P_,2.6,4,.62); n4=s.noise(P_,.9,4,.6)
co_=s.mix(s.rng(n1,.36,.62),lin('#6f9c47'),lin('#9dbb5b')); co_=s.mix(s.math('MULTIPLY',s.rng(n2,.5,.72),.45),co_,lin('#adbd63')); co_=s.mix(s.math('MULTIPLY',s.rng(n3,.42,.72),.12),co_,lin('#4f7f38')); co_=s.mix(s.math('MULTIPLY',at('ven'),.42),co_,lin('#b3b765'))      # cỏ ven đường khô hơn một chút
dat=s.mix(s.rng(n4,.3,.7),lin('#9c7347'),lin('#b98e5c')); dat=s.mix(s.math('MULTIPLY',s.rng(n3,.45,.75),.35),dat,lin('#8a6440')); khu=s.mix(at('tam'),dat,s.mix(s.rng(n4,.3,.7),lin('#dfc191'),lin('#eed8ac'))); khu=s.mix(s.math('MULTIPLY',s.rng(n3,.5,.75),.22),khu,lin('#a98253'))
def soi(sc,ng,to):   # sỏi nhỏ lẫn trong đất
    w=s.n('TexVoronoi'); s.l(P_,w.inputs['Vector']); w.inputs['Scale'].default_value=sc; q=s.n('SeparateColor'); s.l(w.outputs['Color'],q.inputs[0]); return s.math('MULTIPLY',s.rng(w.outputs['Distance'],to,to*.7),s.math('GREATER_THAN',q.outputs[0],ng)),q.outputs[1]
f1,c1=soi(2.3,.80,.24); f2,c2=soi(4.6,.72,.26); it=s.math('SUBTRACT',1,s.math('MULTIPLY',at('tam'),.75)); f1=s.math('MULTIPLY',f1,it); f2=s.math('MULTIPLY',f2,s.math('ADD',it,.12))
da_=lambda c_:s.mix(c_,lin('#94836a'),lin('#d8c8a8')); dat=s.mix(f1,s.mix(f2,dat,da_(c2)),da_(c1)); khu=s.mix(f1,s.mix(f2,khu,da_(c2)),da_(c1))
dat=s.mix(s.math('MULTIPLY',at('vet'),.62),dat,lin('#7b5735'))      # vệt bánh xe
lem=lambda n,k=.55:s.rng(s.math('ADD',at(n),s.math('MULTIPLY',s.math('SUBTRACT',s.math('ADD',s.math('MULTIPLY',n4,.6),s.math('MULTIPLY',n3,.4)),.5),k*2)),.42,.58)
bo_=s.mix(s.rng(n4,.3,.7),lin('#8d7a50'),lin('#b9a574')); c=s.mix(lem('bo'),co_,s.mix(f1,bo_,da_(c1))); c=s.mix(lem('duong'),c,dat); c=s.mix(lem('khu',.35),c,khu); c=s.mix(s.math('MULTIPLY',at('xa'),.35),c,lin('#4a7340'))
s.bump(s.math('ADD',s.math('MULTIPLY',n3,.5),s.math('SUBTRACT',s.math('ADD',f1,s.math('MULTIPLY',f2,.6)),s.math('MULTIPLY',at('vet'),.8))),.55,.1); me.materials.append(s.finish(c,.97,ao=1.4,canh=0))
# ---- nước: nông thì ngọc sáng, sâu thì xanh đậm
ok=(dr[:-1,:-1]<1.4).reshape(-1); wme=bpy.data.meshes.new('nuoc'); VW=V.copy(); VW[:,2]=-.55; wme.from_pydata(VW.tolist(),[],Fq[ok].tolist()); d2=dr+.25*(vn(X,Y,1.3,12)-.5); attr('sau',ss(.25,-1.75,d2),wme); attr('bot',np.maximum(ss(-.05,.12,d2)*.9,.45*ss(.10,.03,np.abs(d2+.30))),wme)
w=bpy.data.objects.new('nuoc',wme); col.objects.link(w); s=NT('nuoc'); at=lambda n:s.n('Attribute',attribute_name=n).outputs['Fac']; P_=s.n('NewGeometry').outputs['Position']; a=at('sau'); nz=s.noise(P_,.8,3,.6,.8)
c=s.mix(s.rng(a,.0,.45),lin('#9ed3bd'),lin('#45a9a2')); c=s.mix(s.rng(a,.4,1.0),c,lin('#1d7480')); c=s.mix(s.math('MULTIPLY',s.rng(nz,.5,.72),.28),c,lin('#7fcabd')); c=s.mix(at('bot'),c,lin('#effbf2')); s.bump(nz,.25,.1); wme.materials.append(s.finish(c,.13,ao=0,canh=0)); s.b.inputs['Specular IOR Level'].default_value=.35
# ---- cây: gần chỗ chơi thì thấp, ra rìa thì cao và rậm
LM=[la_mat('a','#3f7c3f','#86ad50'),la_mat('b','#3a7848','#7cae5a'),la_mat('c','#558a3c','#a2ba5c'),la_mat('d','#34704a','#6da45c')]; TM=[la_mat('t1','#326a45','#6fa765'),la_mat('t2','#2d6148','#619a68')]
CAY=dict(soi=[cay_la('soi',k*3+1,LM[k%4]) for k in range(4)],cao=[cay_la('cao',k*3+2,LM[(k+1)%4]) for k in range(3)],bach=[cay_la('bach',k+5,LM[2]) for k in range(2)],bui=[cay_la('bui',k+9,LM[k%4],.30,130) for k in range(4)],thong=[cay_thong(k,TM[k%2],6+k%2,4.9+k*.4,1.45-.06*k) for k in range(4)]); CAO=dict(soi=4.3,cao=5.2,bach=4.4,bui=1.0,thong=5.3)
KP=[g(*p) for p in KEEP.values()]; FP=[g(*p) for p in FOR]; SG=[g(*sign(i)) for i in range(12)]
def hz(x,y): return float(height(np.array([[x]]),np.array([[y]]))[0,0])
PTS=rng.random((33000,2))*np.array([180,164])+np.array([-90,-80]); a,b2=PTS[:,0:1],PTS[:,1:2]; dc1,dp1,dr1=[q[:,0] for q in fields(a,b2)]; UP=[fields(a,b2+k) for k in (1.2,2.4,3.6,4.8,6.0,7.2)]; cl=vn(a,b2,.09,21)[:,0]; loai=vn(a,b2,.06,33)[:,0]
grid={}; n=0; DEM_={}
for i in range(len(PTS)):
    x,y=PTS[i]; ng=max(abs(x)-50,0)+max(abs(y)*SE-27,0); inn=ng<=0
    if dc1[i]<1.3 or dp1[i]<1.7 or dr1[i]<1.5: continue
    gan=min(dc1[i]-1.3,dp1[i]-1.9,dr1[i]-1.2); s_=min(.42+gan*.13,.92) if inn else min(1.0+ng*.02,1.35); s_*=random.uniform(.85,1.12)
    k_='thong' if loai[i]>.55 else 'cao' if loai[i]<.30 else 'bach' if random.random()<.16 else 'soi'
    if inn and (s_<.52 or random.random()<.12): k_='bui'; s_=random.uniform(.55,1.0)
    if inn and (cl[i]<.60 or gan<1.0) and (k_!='bui' or gan>.25):      # trong bàn: vài cụm cây lớn, còn lại rải cây nhỏ
        if gan>.25 and random.random()<(.25 if cl[i]>.44 else .10): k_='thong' if loai[i]>.52 or random.random()<.22 else 'bach' if random.random()<.25 else 'soi'; s_=random.uniform(.38,.60)
        elif k_!='bui': continue
    if inn and k_=='bui' and random.random()>.09: continue
    if not inn and ng<7 and random.random()>.30+ng*.10: continue
    CC=CAO[k_]*s_*.9; r_=(1.75 if k_=='soi' else 1.25 if k_!='bui' else .8)*s_
    if any(UP[j][0][i,0]<r_*.7+.1 or UP[j][1][i,0]<r_*.55+.5 for j,k in enumerate((1.2,2.4,3.6,4.8,6.0,7.2)) if k<CC+.4): continue
    if any(math.hypot(x-k[0],y-k[1])<6 or (abs(x-k[0])<5.4 and k[1]-3-CC<y<k[1]) for k in KP): continue
    if any(math.hypot(x-k[0],y-k[1])<3.1 or (abs(x-k[0])<2.4 and k[1]-2.2-CC<y<k[1]) for k in FP): continue
    if any(abs(x-k[0])<2.2 and k[1]-.6-CC<y<k[1]+1.2 for k in SG): continue
    if any(math.hypot(x-c_[0]-7.0,y-c_[1]+1.75)<3.0 or (abs(x-c_[0]-7.0)<2.2 and 0<y-c_[1]+1.75<4.6) for c_ in C): continue      # chỗ đứng của Lang Thang
    if any(math.hypot(u-x,v-y)<(r_+r2)*(.74 if inn else .62) for gx in range(int(x//4)-1,int(x//4)+2) for gy in range(int(y//4)-1,int(y//4)+2) for (u,v,r2) in grid.get((gx,gy),())): continue
    grid.setdefault((int(x//4),int(y//4)),[]).append((x,y,r_)); DEM_[k_]=DEM_.get(k_,0)+1
    ds=CAY[k_]; ds=[ds[j] for j in ((1,3) if k_=='soi' else (0,2) if k_=='cao' else range(len(ds)))] if ng>5 else ds
    add(random.choice(ds),'cay',None,(x,y,hz(x,y)-.08),(random.uniform(-.05,.05),random.uniform(-.05,.05),random.random()*6.3),(s_,s_,s_*random.uniform(.92,1.12)))
print('cây',DEM_)
# ---- cỏ thành khóm, viền mềm quanh khu đất và đường
Pc=rng.random((90000,2))*np.array([128,100])+np.array([-64,-52]); e1,e2,e3=[q[:,0] for q in fields(Pc[:,0:1],Pc[:,1:2])]; m_=np.minimum(e1+.35,e2-.95); mt=vn(Pc[:,0:1],Pc[:,1:2],.42,50)[:,0]; vien=np.exp(-np.abs(m_-.35)*1.6); giu=(m_>0)&(e3>.55)&(rng.random(len(Pc))<np.clip(vien*.26+(mt-.70)*1.0,0,.4)); Pc=Pc[giu]; print('cỏ',len(Pc)); hc=.26+.20*rng.random(len(Pc)); rai_co(Pc,height(Pc[:,0:1],Pc[:,1:2])[:,0],hc)
# ---- đá, sỏi
rk=[]
for k in range(5):
    def f(b,k=k):
        bmesh.ops.create_icosphere(b,subdivisions=3,radius=1)
        for v in b.verts: d=v.co.normalized(); v.co=d*(1-.16*max(0,math.sin(d.x*4+k*2.1)*math.cos(d.y*3.4+k))-.10*abs(math.sin(d.z*5+k*3+d.x*3)))
    q=bm_mesh(f,0,goc=.5); q.materials.append(da(['#a89f90','#b3a68f','#98938a','#a39a80','#aaa59a'][k],1.1,.12,.12+.08*k)); rk.append(q)
def dat_da(x,y,s_,z=None): add(random.choice(rk),'da',None,(x,y,(hz(x,y) if z is None else z)+s_*.12),(random.uniform(-.3,.3),random.uniform(-.3,.3),random.random()*6),(s_*random.uniform(.95,1.35),s_,s_*random.uniform(.55,.8)))
P2=rng.random((26000,2))*np.array([124,96])+np.array([-62,-50]); d1,d2,d3=[q[:,0] for q in fields(P2[:,0:1],P2[:,1:2])]; cum=vn(P2[:,0:1],P2[:,1:2],.5,61)[:,0]; dem=[0,0,0]
for i,(x,y) in enumerate(P2):
    if any(math.hypot(x-k[0],y-k[1])<5 for k in KP): continue
    if -.35<d3[i]<.75 and d2[i]>1.9 and cum[i]>.44 and random.random()<.17: dat_da(x,y,random.choice([.16,.22,.3,.4])*random.uniform(.8,1.2),-.35 if d3[i]<.1 else None); dem[0]+=1
    elif d3[i]>1.2 and abs(d1[i]-.25)<.45 and d2[i]>1.9 and random.random()<.02: dat_da(x,y,random.uniform(.10,.30)); dem[1]+=1
    elif d3[i]>1.2 and d1[i]>.6 and abs(d2[i]-1.75)<.4 and random.random()<.012: dat_da(x,y,random.uniform(.09,.24)); dem[2]+=1
    elif d3[i]>1.6 and d1[i]>2.4 and d2[i]>2.8 and random.random()<.0004: dat_da(x,y,random.uniform(.35,.7))
print('đá',dem)
# ---- cầu gỗ: ván, trụ, tay vịn
for p in PT:
    d=dseg(p[:,0],p[:,1],RV); hit=[i for i in range(1,len(p)-1) if d[i]<=d[i-1] and d[i]<=d[i+1] and d[i]<1.3]
    for i in hit:
        t=p[i+1]-p[i-1]; an=math.atan2(t[1],t[0]); e=emp((p[i][0],p[i][1],.18),an); cong=lambda u:.62*math.cos(u/3.5*1.4)
        for k in range(15): u=(k-7)*.47; box(go(random.choice(['#a87a48','#94683b','#b88a55']),'y'),(u,random.uniform(-.05,.05),cong(u)),(.43,random.uniform(2.85,3.05),.15),(0,.42*math.sin(u/3.5*1.4),random.uniform(-.02,.02)),.04,e)
        for sy in (-1.3,1.3):
            box(go(GO2,'x'),(0,sy*.86,.36),(5.4,.24,.22),par=e)
            for k in range(-2,3): u=k*1.55; cyl(go(GO2),(u,sy,cong(u)+.18),.13,.11,1.25,par=e,n=8,bev=.03); cyl(go(GO2),(u*.8,sy*.9,-.55),.15,.15,1.6,par=e,n=8,bev=0) if abs(k)<2 else None
            ong(go('#8a6238','x'),[(k*1.55*.5,sy,cong(k*1.55*.5)+.66-(.09 if k%2 else 0)) for k in range(-4,5)],[.07]*9,8,e)
# ---- ô xây trống, cờ loài, bãi pháo đài, bãi trong rừng
for i,(cx,cy) in enumerate(C):
    q=(math.pi/2-EL*.55,0,0); b_=g(*bien(i)); e=emp((*b_,hz(*b_)-.1)); cyl(go(GO2),(0,0,1.7),.15,.12,3.6,par=e,n=8); cyl(go(GO1,'x'),(0,.06,3.95),1.42,1.42,.24,q,n=36,bev=.06,par=e); disc_img('nv-%s.webp'%SU[i],(0,-.12,4.02),1.24,e,q)
for (x,y) in KP:
    for q in range(13):      # góc pháo đài: vòng bụi cây thấp thay cho vòng đá
        an=q/13*6.283+random.random()*.25; rr=5.3+random.random()*.6; px,py=x+math.cos(an)*rr,y+math.sin(an)*rr*.95; a_,b_,c_=[t_[0,0] for t_ in fields(np.array([[px]]),np.array([[py]]))]
        if a_>1.4 and b_>1.8 and c_>1.4: w_=random.uniform(.4,.7); add(random.choice(CAY['bui']),'cay',None,(px,py,hz(px,py)-.05),(0,0,random.random()*6.3),(w_,w_,w_))
for j,(x,y) in enumerate(FP):
    for q in range(2):
        an=.5+q/7*6.283+random.random()*.4; rr=2.5+random.random()*.3; px,py=x+math.cos(an)*rr,y+math.sin(an)*rr
        if fields(np.array([[px]]),np.array([[py]]))[1][0,0]>1.7: dat_da(px,py,random.uniform(.25,.5))
    e=emp((x+1.5,y+1.3,hz(x+1.5,y+1.3)),random.random()); khuc(e,(0,0,.32),.42,.6,'z')
may(REG['w'],REG['x']-50,(28-REG['y'])); nen_sang()
if os.environ.get('CAT'):   # chỉ dựng một góc để soi: x0,y0,x1,y1 theo tỉ lệ ảnh
    a_=list(map(float,os.environ['CAT'].split(','))); r_=sc.render; r_.use_border=r_.use_crop_to_border=True; r_.border_min_x,r_.border_min_y,r_.border_max_x,r_.border_max_y=a_[0],1-a_[3],a_[2],1-a_[1]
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
if os.environ.get('LUU'): bpy.ops.wm.save_as_mainfile(filepath=os.environ['LUU'])
if os.environ.get('MANH'):   # dựng lại vài mảnh nhỏ để vá vào ảnh nền: "x0,y0,x1,y1;..." theo tỉ lệ ảnh, ra OUT-0.png, OUT-1.png...
    r_=sc.render; r_.use_border=r_.use_crop_to_border=True
    for k_,m_ in enumerate(os.environ['MANH'].split(';')):
        a_=list(map(float,m_.split(','))); r_.border_min_x,r_.border_min_y,r_.border_max_x,r_.border_max_y=a_[0],1-a_[3],a_[2],1-a_[1]; xuat(OUT.replace('.png','-%d.png'%k_),W,H,SPP)
else: xuat(OUT,W,H,SPP)
