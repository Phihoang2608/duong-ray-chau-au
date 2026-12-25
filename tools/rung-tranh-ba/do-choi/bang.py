# Khung và cảnh nền cho bảng của bốn phe. python3 bang.py khung|canh cat|bird|wood|vag <px> <mẫu> <ra.png>
import bpy, math, sys, random, os
import numpy as np
from mathutils import Vector, Matrix, Euler
HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE); from bo_cuc import *
LOAI,PHE,PX,SPP,RA=sys.argv[1],sys.argv[2],float(sys.argv[3]),int(sys.argv[4]),sys.argv[5]; KIEU='manh'; IMG=os.path.join(HERE,'../../../games/rung-tranh-ba/img/')
random.seed(7); bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; col=sc.collection
exec(''.join(open(os.path.join(HERE,f)).read()+'\n' for f in ('chat.py','khoi.py','cay.py','vat.py')))
R=random.Random(11); W,H=12.0,7.8
def la_dep(p,L,w,mau,rz,nh=.35,day=.03,song=None):   # chiếc lá / lông vũ: hình thoi bầu, cong nhẹ, có sống giữa
    V=[];F=[];N=9
    for i in range(N):
        t=i/(N-1); b=w*math.sin(math.pi*min(1,t*.96+.04))**.75*(1-.25*t); z=nh*L*.35*math.sin(t*math.pi*.8); V+=[(L*t,-b,z-.05*b),(L*t,0,z+.05*w),(L*t,b,z-.05*b)]
    for i in range(N-1):
        for k in (0,1): F.append((i*3+k,(i+1)*3+k,(i+1)*3+k+1,i*3+k+1))
    o=luoi(mat(mau,.75,var=.25),V,F,None,p,goc=2); o.rotation_euler=(0,0,rz); s=o.modifiers.new('s','SOLIDIFY'); s.thickness=day
    if song: q=ong(mat(song,.6),[(0,0,.05),(L*.5,0,nh*L*.35*.95+.05*w+.03),(L*.97,0,nh*L*.35*math.sin(.97*math.pi*.8)+.05)],[.035*w*3,.026*w*3,.01],6); q.location=p; q.rotation_euler=(0,0,rz)
    return o
def quanh(buoc):   # các điểm chạy quanh khung: (x,y,góc dọc cạnh)
    a,b=W/2-.42,H/2-.42; o=[]
    for (x0,y0,x1,y1) in ((-a,-b,a,-b),(a,-b,a,b),(a,b,-a,b),(-a,b,-a,-b)):
        L=math.hypot(x1-x0,y1-y0); n=max(1,round(L/buoc)); r=math.atan2(y1-y0,x1-x0)
        for i in range(n): t=(i+.5)/n; o.append((x0+(x1-x0)*t,y0+(y1-y0)*t,r))
    return o
GOCS=[(sx*(W/2-.62),sy*(H/2-.62),sx,sy) for sx in (-1,1) for sy in (-1,1)]
def khung(p):
    a,b=W/2-.42,H/2-.42
    if p=='cat':     # gỗ đẽo viền cam, góc là dấu chân mèo bằng đồng
        for i in range(9): box(go('#97502c','x'),(0,-H/2+.55+(H-1.1)*(i+.5)/9,.02),(W-.9,(H-1.1)/9*.985,.16),bev=.03)
        for y in (-b,b): box(go(GO1,'x'),(0,y,.32),(W-.12,.74,.52),bev=.12)
        for x in (-a,a): box(go(GO1,'y'),(x,0,.33),(.74,H-.12,.52),bev=.12)
        for y in (-1,1): box(mat(CAM,.6,var=.15),(0,y*(b-.42),.34),(W-1.7,.12,.3),bev=.04)
        for x in (-1,1): box(mat(CAM,.6,var=.15),(x*(a-.42),0,.34),(.12,H-1.7,.3),bev=.04)
        for x,y,r in quanh(1.28):
            if abs(x)<W/2-1.3 or abs(y)<H/2-1.3: ball(vang(),(x,y,.58),.085,(1,1,.6))
        for x,y,sx,sy in GOCS:
            cyl(go(GO2,'x'),(x,y,.55),.6,.56,.42,n=36,bev=.06); cyl(mat(CAM,.55,var=.1),(x,y,.74),.5,.48,.14,n=36,bev=.04); ball(vang(),(x,y-.1,.82),.2,(1.15,.9,.5))
            for k in range(4): t=math.radians(155-k*43.3); ball(vang(),(x+math.cos(t)*.3,y-.05+math.sin(t)*.29,.83),.088,(.85,1.15,.6))
    if p=='bird':    # cành tổ đan nhau, lông vũ xanh, trứng
        for i in range(8): box(mat('#34548f',.95,var=.35),(0,-H/2+.55+(H-1.1)*(i+.5)/8,.02),(W-.9,(H-1.1)/8*1.0,.12),bev=.02)
        for lop in range(10):
            for x,y,r in quanh(.8):
                L=R.uniform(1.1,2.1); d=R.uniform(-.3,.3); an=r+R.uniform(-.2,.2); c,s=math.cos(an),math.sin(an); q=(x-math.sin(r)*d,y+math.cos(r)*d); z=.16+lop*.075+R.uniform(0,.05); P=[(q[0]+c*L*t,q[1]+s*L*t+R.uniform(-.05,.05),z+R.uniform(-.03,.05)) for t in (-.5,-.17,.17,.5)]
                P=[(max(-W/2+.08,min(W/2-.08,u)),max(-H/2+.08,min(H/2-.08,v)),w) for u,v,w in P]; ong(go(R.choice((GO1,GO2,GO3,'#8a6a45')),'x'),P,[.05,.062,.055,.03],7,None,.12)
        for x,y,sx,sy in GOCS:
            g=math.atan2(-sy,-sx)
            for k,m in enumerate(('#1f4fb0','#3b7df2','#7fb2ff','#3b7df2','#1f4fb0')): la_dep((x+sx*.2,y+sy*.2,.62+.04*(2-abs(k-2))),1.25-.12*abs(k-2),.17,m,g+(k-2)*.36,.3,song='#eef4ff')
            for dx,dy,m in ((0,0,'#f6f0df'),(.25,.12,'#e8eef8')): ball(mat(m,.5,var=.1),(x+sx*(.12+dx*.4),y+sy*(.12+dy*.9),.86),.2,(1.0,1.25,.9))
    if p=='wood':    # khúc gỗ phủ rêu, dây lá quấn, nấm đỏ ở góc
        for i in range(8): box(go('#3f7a44','x'),(0,-H/2+.55+(H-1.1)*(i+.5)/8,.02),(W-.9,(H-1.1)/8*.985,.14),bev=.03)
        for y in (-b,b): cyl(go('#7a5331','z'),(0,y,.34),.33,.33,W-.5,(0,math.pi/2,0),n=26)
        for x in (-a,a): cyl(go('#7a5331','z'),(x,0,.36),.33,.33,H-.5,(math.pi/2,0,0),n=26)
        for x,y,r in quanh(.36):
            if R.random()<.5: ball(mat(R.choice(('#6f9e3e','#5b8c38','#86ad4a')),1,var=.4),(x+R.uniform(-.2,.2),y+R.uniform(-.2,.2),.58),R.uniform(.09,.2),(1.3,1,.45),meo=.03)
        pts=quanh(.42)
        for i,(x,y,r) in enumerate(pts):
            s=math.sin(i*1.25)*.2; q=(x-math.sin(r)*s,y+math.cos(r)*s,.7); la_dep(q,R.uniform(.34,.5),.12,R.choice(('#4f9a34','#7cc043','#3c8030')),r+(1 if i%2 else -1)*R.uniform(.7,1.3),.4)
        for k in range(4):
            seg=[(x-math.sin(r)*math.sin(i*1.25)*.2,y+math.cos(r)*math.sin(i*1.25)*.2,.69) for i,(x,y,r) in enumerate(pts)]
        ong(mat('#3f6d2a',.9),seg+[seg[0]],[.04]*(len(seg)+1),7)
        for x,y,sx,sy in GOCS:
            for k in range(7): la_dep((x,y,.62),R.uniform(.6,.95),.2,R.choice(('#4f9a34','#7cc043','#3c8030','#a4cc55')),k*.9+R.uniform(-.2,.2),.35,song='#cfe39a')
            for dx,dy,q in ((0,0,.34),(.38,.1,.2),(-.08,.4,.23)):
                X,Y=x-sx*dx,y-sy*dy; cyl(mat('#f2e6cf',.8),(X,Y,.82),q*.4,q*.34,.4,n=16); ball(mat('#d8392b',.45,var=.1),(X,Y,.98),q,(1,1,.62))
                for t in range(5): an=t*1.257+.4; ball(mat('#fff4e4',.6),(X+math.cos(an)*q*.58,Y+math.sin(an)*q*.58,.98+q*.45),q*.15,(1,1,.6))
                ball(mat('#fff4e4',.6),(X,Y,.98+q*.6),q*.17,(1,1,.6))
    if p=='vag':     # da thuộc khâu chỉ, dây thừng, góc bọc sắt có đồng xu
        for i in range(6): box(mat('#46506a',.95,var=.35),(0,-H/2+.55+(H-1.1)*(i+.5)/6,.02),(W-.9,(H-1.1)/6,.12),bev=.02)
        for y in (-b,b): box(mat('#6b4d38',.8,var=.5),(0,y,.3),(W-.14,.74,.44),bev=.17)
        for x in (-a,a): box(mat('#6b4d38',.8,var=.5),(x,0,.31),(.74,H-.14,.44),bev=.17)
        for x,y,r in quanh(.27): o=box(mat('#ecd9b0',.9),(x-math.sin(r)*-.24,y+math.cos(r)*-.24,.53),(.17,.05,.05),(0,0,r),.02)
        for k in range(2):
            P=[]; A,B=a-.46,b-.46; c=[(-A,-B),(A,-B),(A,B),(-A,B),(-A,-B)]; t0=0
            for (x0,y0),(x1,y1) in zip(c,c[1:]):
                L=math.hypot(x1-x0,y1-y0); r=math.atan2(y1-y0,x1-x0); n=int(L/.055)
                for i in range(n): t=i/n; f=t0+t*L*9+k*math.pi; P.append((x0+(x1-x0)*t-math.sin(r)*.055*math.cos(f),y0+(y1-y0)*t+math.cos(r)*.055*math.cos(f),.3+.055*math.sin(f)))
                t0+=L*9
            ong(mat('#c9a873',.95,var=.3),P+[P[0]],[.068]*(len(P)+1),7)
        for x,y,sx,sy in GOCS:
            cyl(sat(),(x,y,.6),.66,.63,.18,n=48,bev=.03)
            for k in range(8): ball(thep(),(x+math.cos(k*math.pi/4+.39)*.53,y+math.sin(k*math.pi/4+.39)*.53,.7),.055,(1,1,.6))
            cyl(vang(),(x-sx*.04,y-sy*.04,.74),.42,.42,.13,n=40,bev=.04); cyl(mat('#d7952b',.45,.6),(x-sx*.04,y-sy*.04,.81),.32,.32,.05,n=40,bev=.01); box(vang(),(x-sx*.04,y-sy*.04,.85),(.2,.2,.07),(0,0,math.pi/4),.03)
RONG=False   # nấc chưa xây: bỏ phần ruột (dấu chân, trứng, nấm, đồng tiền), chỉ còn chỗ trống
def moc(p):      # một nấc trên thanh xây, nhìn từ trên xuống, khung 2 x 2
    if p=='cat':
        cyl(go(GO2,'x'),(0,0,.2),.92,.86,.4,n=48,bev=.08); 
        if RONG: cyl(mat('#5f3216',.9),(0,0,.385),.72,.72,.05,n=48,bev=.01); return
        cyl(mat(CAM,.55,var=.1),(0,0,.42),.76,.72,.16,n=48,bev=.05); ball(vang(),(0,-.16,.52),.32,(1.15,.9,.5))
        for k in range(4): t=math.radians(155-k*43.3); ball(vang(),(math.cos(t)*.47,-.08+math.sin(t)*.46,.54),.14,(.85,1.15,.6))
    if p=='bird':
        for lop in range(4):
            for k in range(15):
                a=k*2*math.pi/15+R.uniform(-.1,.1)+lop*.2; q=R.uniform(.68,.82); L=R.uniform(.5,.75); an=a+math.pi/2+R.uniform(-.25,.25); c,s_=math.cos(an),math.sin(an); x,y=math.cos(a)*q,math.sin(a)*q; z=.1+lop*.09
                ong(go(R.choice((GO1,GO2,GO3,'#8a6a45')),'x'),[(x+c*L*t,y+s_*L*t,z) for t in (-.5,0,.5)],[.045,.06,.035],7,None,.1)
        if RONG: cyl(mat('#4a3220',.95),(0,0,.06),.66,.66,.06,n=40,bev=.01); return
        ball(mat('#3f7de0',.45,var=.12),(0,0,.42),.55,(.86,1.12,.8))
        for k in range(9): a=k*2.4; q=.12+.045*k; ball(mat('#dfeaff',.6),(math.cos(a)*q*.8,math.sin(a)*q,.42+.44*math.sqrt(max(0,1-(q/.62)**2))),.045,(1,1,.4))
    if p=='wood':
        for k in range(6): la_dep((0,0,.12),R.uniform(.8,.95),.24,R.choice(('#4f9a34','#7cc043','#3c8030')),k*1.047+.3,.25,song='#cfe39a')
        if RONG: cyl(mat('#5a3a1e',.95),(0,0,.3),.5,.44,.14,n=40,bev=.05); return
        ball(mat('#d8392b',.42,var=.1),(0,0,.4),.68,(1,1,.6))
        for t in range(6): a=t*1.047+.2; ball(mat('#fff4e4',.6),(math.cos(a)*.43,math.sin(a)*.43,.4+.68*.6*.78),.12,(1,1,.55))
        ball(mat('#fff4e4',.6),(0,0,.4+.68*.6),.15,(1,1,.5))
    if p=='vag':
        cyl(mat('#6b4d38',.8,var=.5),(0,0,.16),.92,.88,.3,n=48,bev=.07)
        for k in range(20): a=k*2*math.pi/20; box(mat('#ecd9b0',.9),(math.cos(a)*.8,math.sin(a)*.8,.32),(.05,.13,.05),(0,0,a),.02)
        if RONG: cyl(mat('#3a2a20',.95),(0,0,.33),.6,.6,.04,n=40,bev=.01); return
        cyl(vang(),(0,0,.4),.64,.62,.18,n=48,bev=.05); cyl(mat('#d7952b',.45,.6),(0,0,.5),.48,.48,.06,n=48,bev=.01); box(vang(),(0,0,.56),(.34,.34,.1),(0,0,math.pi/4),.04)
def thanh(p):    # thanh nằm ngang 12 x 1
    if p=='cat':
        box(go(GO1,'x'),(0,0,.2),(11.8,.8,.36),bev=.12); box(mat('#5f3216',.9),(0,0,.36),(11.2,.34,.12),bev=.05)
        for x in (-5.72,5.72): ball(vang(),(x,0,.42),.09,(1,1,.6))
    if p=='bird':
        for lop in range(6):
            for k in range(17):
                x=-5.4+k*.675+R.uniform(-.2,.2); L=R.uniform(1.3,2.2); y=R.uniform(-.27,.27); a=R.uniform(-.13,.13); P=[(max(-5.9,min(5.9,x+L*t)),max(-.44,min(.44,y+math.sin(a)*L*t+R.uniform(-.03,.03))),.1+lop*.07) for t in (-.5,-.17,.17,.5)]
                ong(go(R.choice((GO1,GO2,GO3,'#8a6a45')),'x'),P,[.045,.06,.055,.03],7,None,.12)
    if p=='wood':
        cyl(go('#7a5331','z'),(0,0,.28),.3,.3,11.7,(0,math.pi/2,0),n=26); D=[(-5.8+i*.2,math.sin(i*.62)*.24,.6) for i in range(59)]; ong(mat('#3f6d2a',.9),D,[.045]*59,7)
        for i in range(1,58,2): x,y,z=D[i]; la_dep((x,y,z+.02),R.uniform(.3,.42),.11,R.choice(('#4f9a34','#7cc043','#3c8030')),(1 if i%4==1 else -1)*R.uniform(.6,1.1),.35)
    if p=='vag':
        box(mat('#6b4d38',.8,var=.5),(0,0,.2),(11.8,.8,.34),bev=.14)
        for y in (-.29,.29):
            for i in range(42): box(mat('#ecd9b0',.9),(-5.6+i*.273,y,.39),(.15,.05,.05),bev=.02)
        for q in range(2): ong(mat('#c9a873',.95,var=.3),[(-5.6+i*.07,.06*math.cos(i*.55+q*math.pi),.42+.06*math.sin(i*.55+q*math.pi)) for i in range(161)],[.07]*161,7)
def canh(p):
    dat={'cat':'#8fb350','bird':'#9ac25a','wood':'#6fa544','vag':'#6f8a62'}[p]; pl=luoi(mat(dat,1,var=.5),[(-60,-14,0),(60,-14,0),(60,70,0),(-60,70,0)],[(0,1,2,3)])
    Ms=[la_mat(*q) for q in (('t1','#1f4a2a','#5d9440'),('t2','#24532c','#77a845'),('t3','#1c4530','#4b8748'))]; r=random.Random({'cat':3,'bird':8,'wood':5,'vag':12}[p]); L=[cay_thong(s,Ms[s%3],6,r.uniform(4.6,5.6)) for s in range(4)]+[cay_la('soi',s,Ms[s%3]) for s in range(2)]
    def cay(x,y,s,k): o=bpy.data.objects.new('c',L[k]); o.location=(x,y,0); o.scale=(s,)*3; o.rotation_euler=(0,0,r.random()*6); col.objects.link(o)
    for y,n,s0 in ((13,11,1.35),(17,14,1.6),(22,16,2.1),(29,20,2.9)):
        for i in range(n): x=(i+.5-n/2)*(y*1.25/n*1.5)+r.uniform(-.5,.5); cay(x,y+r.uniform(-1,1),s0*r.uniform(.85,1.15),r.choice((0,1,2,3,3,4) if p!='bird' else (0,1,4,5,5,2)))
    for sx in (-1,1):
        for k in range(3): cay(sx*(5.0+k*1.0),1.5+k*3.2+r.uniform(-.4,.4),r.uniform(.95,1.25),r.choice((0,1,2,4)))
    V=[];Z=[]
    for i in range(1500): V.append((r.uniform(-8,8),r.uniform(-7,12)))
    rai_co(np.array(V),np.zeros(len(V)),np.array([r.uniform(.12,.34) for _ in V]))
    for i in range(26): x,y=r.uniform(-6,6),r.uniform(-6,6); ball(mat(r.choice({'cat':('#ffd24a','#ff9a3c','#fff3d0'),'bird':('#8fb8ff','#ffffff','#5b8df0'),'wood':('#ffe24a','#ffffff','#ff8fb0'),'vag':('#c9c3e6','#e9e4ff','#a89fd8')}[p]),.8),(x,y,.3),.09,(1,1,.6))
    if p=='cat': e=emp((.5,9.5,0),-.12,1.2); keep(e); e=emp((-3.5,4.0,0),.35,.8); saw(e)
    if p=='bird': e=emp((2.3,6.8,0),-.1,1.62); roost(e)
    if p=='wood':
        e=emp((-2.9,6.0,0),.3,1.55); hut(e,'fox'); e=emp((3.3,7.6,0),-.25,1.6); hut(e,'rabbit')
        for k in range(5): a=k*1.2566; khuc(None,(.2+math.cos(a)*.3,3.6+math.sin(a)*.3,.2),.1,.95,'x',a)
        for q,h,m in ((.34,.95,'#ff7a1a'),(.2,.7,'#ffd24a')): cyl(mat(m,.7,0,2.2),(.2,3.6,.2+h/2),q,.02,h,n=9)
    if p=='vag':
        e=emp((-1.9,6.4,0),.25,1.7); ruin(e); box(go(GO2),(3.3,1.2,2.1),(.18,.18,4.2)); box(go(GO2,'x'),(2.95,1.2,4.0),(.95,.13,.13)); box(mat('#ffcf6a',.6,0,2.6),(2.6,1.2,3.35),(.42,.42,.58),bev=.05); box(sat(),(2.6,1.2,3.7),(.56,.56,.12)); box(sat(),(2.6,1.2,3.02),(.56,.56,.1))
def may_anh(cam,w,h): c=bpy.data.objects.new('c',cam); col.objects.link(c); sc.camera=c; return c
def nang(mau,k,troi,kt,rot):
    wd=bpy.data.worlds.new('w'); sc.world=wd; wd.use_nodes=True; nt=wd.node_tree; bg=nt.nodes['Background']; bg.inputs[1].default_value=kt
    if isinstance(troi,tuple) and LOAI=='canh':
        co_=nt.nodes.new('ShaderNodeTexCoord'); sp=nt.nodes.new('ShaderNodeSeparateXYZ'); rp=nt.nodes.new('ShaderNodeValToRGB'); nt.links.new(co_.outputs['Generated'],sp.inputs[0]); nt.links.new(sp.outputs[2],rp.inputs[0]); nt.links.new(rp.outputs[0],bg.inputs[0]); rp.color_ramp.elements[0].color=lin(troi[0])+(1,) if len(lin(troi[0]))==3 else lin(troi[0]); rp.color_ramp.elements[1].color=lin(troi[1])+(1,) if len(lin(troi[1]))==3 else lin(troi[1]); rp.color_ramp.elements[1].position=.42
    else: bg.inputs[0].default_value=(.8,.88,1,1)
    l=bpy.data.lights.new('s','SUN'); l.energy=k; l.color=mau; l.angle=.12; o=bpy.data.objects.new('s',l); o.rotation_euler=rot; col.objects.link(o); sc.view_settings.view_transform='Khronos PBR Neutral'; sc.view_settings.exposure=-.3
if LOAI=='rong': RONG=True; LOAI='moc'
if LOAI=='vien':      # khung mảnh: nẹp gỗ có rãnh khắc, bốn góc là dấu riêng của phe; giữa để trong suốt
    W2,H2=13.2,8.58; MAU={'cat':('#c4742c','#7a3d14'),'bird':('#8a6a45','#2c4f96'),'wood':('#8a5a30','#3d7a2c'),'vag':('#6b4d38','#57507c')}[PHE]
    for d in (-1,1):
        for (t,r,k) in ((.36,.44,0),(.36,.13,1)):
            m=go(MAU[0],'x') if not k else mat(MAU[1],.8); m2=go(MAU[0],'y') if not k else m
            box(m,(0,d*(H2/2-t),.2+k*.2),(W2-.3,r,.3 if not k else .06),bev=.07 if not k else .02); box(m2,(d*(W2/2-t),0,.19+k*.2),(r,H2-.3,.3 if not k else .06),bev=.07 if not k else .02)
    for x in (-1,1):
        for y in (-1,1):
            cu=set(bpy.data.objects); moc(PHE); e=bpy.data.objects.new('g',None); bpy.context.scene.collection.objects.link(e)
            if PHE in ('bird','wood'):
                for a in (0,math.pi/2): la_dep((-x*.2,-y*.2,.02),1.35,.34,'#3f73c8' if PHE=='bird' else '#5fae3a',math.atan2(-y,-x)+(.62 if a else -.62),.15)
            for q in list(bpy.data.objects):
                if q not in cu and q is not e and q.parent is None: q.parent=e
            e.location=(x*(W2/2-.62),y*(H2/2-.62),.42); e.scale=(.56,.56,.56)
    c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.ortho_scale=W2; o=may_anh(c,W2,H2); o.location=(0,0,30); nang((1,.93,.8),3.6,None,.95,(math.radians(38),0,math.radians(-35))); xuat(RA,round(W2*PX),round(H2*PX),SPP,True)
elif LOAI in ('moc','thanh'):
    w,h=(2,2) if LOAI=='moc' else (12,1.0); (moc if LOAI=='moc' else thanh)(PHE); c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.ortho_scale=max(w,h); o=may_anh(c,w,h); o.location=(0,0,30); nang((1,.93,.8),3.6,None,.95,(math.radians(38),0,math.radians(-35))); xuat(RA,round(w*PX),round(h*PX),SPP,True)
elif LOAI=='khung':
    khung(PHE); c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.ortho_scale=W; o=may_anh(c,W,H); o.location=(0,0,40); nang((1,.93,.8),3.6,None,.85,(math.radians(38),0,math.radians(-35))); xuat(RA,round(W*PX),round(H*PX),SPP,True)
else:
    canh(PHE); c=bpy.data.cameras.new('c'); c.lens=40; c.sensor_width=36; c.sensor_fit='VERTICAL'; c.sensor_height=36; o=may_anh(c,8,10); o.location=(0,-13.5,4.2); o.rotation_euler=(math.radians(86.5),0,0)
    N={'cat':((1,.80,.52),4.6,('#ffd9a0','#7cc0ee'),.85,(math.radians(58),0,math.radians(-48))),'bird':((1,.95,.86),4.4,('#e4f4ff','#4f9be8'),1.0,(math.radians(40),0,math.radians(-30))),'wood':((1,.90,.62),4.0,('#fff0b8','#86c9a0'),.8,(math.radians(48),0,math.radians(40))),'vag':((.80,.84,1),3.2,('#e2c4de','#46588f'),1.15,(math.radians(50),0,math.radians(-35)))}[PHE]
    nang(*N); xuat(RA,round(8*PX),round(10*PX),SPP)
print('XONG',LOAI,PHE,flush=True)
