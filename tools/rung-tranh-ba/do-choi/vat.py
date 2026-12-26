# Công trình từng phe. Mặt trước quay về -y. Mỗi phe một màu vải/mái riêng, thân là gỗ, đá, vữa thật.
CAM='#ea7a1c'; KEM='#f4e2bd'; LAM='#2f6fdc'; LUC='#6db52e'; GO1='#9a6737'; GO2='#7a4d29'; GO3='#c2925a'; DA1='#b7ab98'; DA2='#a29684'
def thep(): return mat('#cfd6dc',.38,.75)
def sat(): return mat('#565b63',.5,.6)
def vang(): return mat('#f0b437',.4,.7)
def den(): return mat('#1b1310',.95)
def disc_img(f,p,r,par,rot=(math.pi/2-EL,0,0)):
    k='im'+f
    if k not in MATS:
        s=NT(f); t=s.n('TexImage'); t.image=bpy.data.images.load(IMG+f if os.path.exists(IMG+f) else os.path.join(HERE,f)); s.l(t.outputs[0],s.b.inputs['Base Color']); s.l(t.outputs[1],s.b.inputs['Alpha']); s.b.inputs['Roughness'].default_value=.95; s.b.inputs['Specular IOR Level'].default_value=.1; MATS[k]=s.m
    me=bpy.data.meshes.new('q'); me.from_pydata([(-r,-r,0),(r,-r,0),(r,r,0),(-r,r,0)],[],[(0,1,2,3)]); uv=me.uv_layers.new()
    for i,c in enumerate(((0,0),(1,0),(1,1),(0,1))): uv.data[i].uv=c
    return add(me,'anh',MATS[k],p,rot,par=par)
def ngoi(e,M,truc,c,w,d,h,hang=5,cot=9):   # mái dốc lợp ván: sống mái chạy theo trục, w: bề ngang hai mái, d: chiều dài sống
    r=emp(c,0 if truc=='y' else math.pi/2,1,e); L=math.hypot(w/2,h); an=math.atan2(h,w/2)
    for sd in (-1,1):
        for i in range(hang):
            t=(i+.5)/hang
            for j in range(cot):
                y=-d/2+d*(j+.5)/cot; x=sd*(w/2)*(1-t); z=h*t
                box(M,(x,y+random.uniform(-.02,.02),z+.03),(L/hang*1.38,d/cot*.95,.12),(random.uniform(-.03,.03),sd*(an-.12)+random.uniform(-.03,.03),random.uniform(-.03,.03)),.03,r)
    box(go(GO2,'y'),(0,0,h+.08),(.24,d+.16,.2),par=r)
def tam_giac(e,M,c,w,h,day=.16,rot=0):   # đầu hồi
    V=[(-w/2,-day/2,0),(w/2,-day/2,0),(0,-day/2,h),(-w/2,day/2,0),(w/2,day/2,0),(0,day/2,h)]; o=luoi(M,V,[(0,1,2),(5,4,3),(0,2,5,3),(1,4,5,2),(0,3,4,1)],e,c); o.rotation_euler=(0,0,rot); return o
def non(e,M,c,r,h,hang=4,n=14,loe=.12):   # mái chóp tròn lợp vảy
    V=[];F=[]
    for i in range(hang):
        r1=r*(1-i/hang)+loe*.5; r2=r*(1-(i+1)/hang)*.96+.02; z1=h*i/hang-.05; z2=h*(i+1)/hang+.02; b=len(V)
        for k in range(n*2):
            a=math.pi*k/n+i*.22; z=z1-(.1 if k%2 else -.02)*h/hang*2; q=r1*(1 if k%2 else .985); V.append((math.cos(a)*q,math.sin(a)*q,z)); V.append((math.cos(a)*r2,math.sin(a)*r2,z2)); V.append((math.cos(a)*(q-.12),math.sin(a)*(q-.12),z-.02))
        m=n*2
        for k in range(m): k2=(k+1)%m; F.append((b+k*3,b+k2*3,b+k2*3+1,b+k*3+1)); F.append((b+k*3+2,b+k2*3+2,b+k2*3,b+k*3))
    return luoi(M,V,F,e,c,goc=.5)
def co(e,p,h,w,mau,hu=0,cao=None):   # cờ đuôi nheo bay nhẹ
    cyl(go(GO2),(p[0],p[1],p[2]+h/2),.07,.05,h,par=e,n=8,bev=0); ball(vang(),(p[0],p[1],p[2]+h+.05),.11,par=e); ca=cao or w*.62; V=[];F=[]; N=9
    for i in range(N):
        t=i/(N-1); y=math.sin(t*5.2)*.13*t; z=p[2]+h-.12-.10*t; x=p[0]+.05+w*t; nh=(t-.72)/.28 if t>.72 else 0
        V+= [(x,p[1]+y,z),(x-(w*.3*nh),p[1]+y,z-ca*.5),(x,p[1]+y,z-ca)]
    for i in range(N-1):
        for k in (0,1): F.append((i*3+k,i*3+k+1,(i+1)*3+k+1,(i+1)*3+k))
    o=luoi(vai(mau),V,F,e,goc=2); s=o.modifiers.new('s','SOLIDIFY'); s.thickness=.05; return o
def buom(e,p,w,h,mau,vien=None,rot=0):   # băng vải rủ, đuôi nhọn
    r=emp(p,rot,1,e); V=[];F=[]; N=7
    for i in range(N):
        t=i/(N-1); z=-h*t; y=-.03-.05*math.sin(t*5); V+= [(-w/2,y,z-(0 if i<N-1 else -.0)),(0,y-.03,z-(0 if i<N-1 else w*.38)),(w/2,y,z)]
    for i in range(N-1):
        for k in (0,1): F.append((i*3+k,(i+1)*3+k,(i+1)*3+k+1,i*3+k+1))
    o=luoi(vai(mau),V,F,r,goc=2); s=o.modifiers.new('s','SOLIDIFY'); s.thickness=.05; box(go(GO2,'x'),(0,-.02,.03),(w+.16,.1,.1),par=r); return r
def nen_da(e,w=4.3,d=3.5,cao=.34,tam='#b98f5f'):   # nền móng: đất nện, viền đá đẽo
    box(da(tam,.8,.1),(0,0,cao/2-.03),(w-.35,d-.35,cao),bev=.05,par=e)
    for (n,L,f) in ((8,w,lambda t,s:(t*(w/2),s*(d/2-.12))),(6,d,lambda t,s:(s*(w/2-.12),t*(d/2)))):
        for s_ in (-1,1):
            for i in range(n):
                t=(i+.5)/n*2-1; x,y=f(t*.93,s_); a,b=(L/n*.93,.42) if n==8 else (.42,L/n*.93); box(da(DA2,2.2,0),(x,y,cao/2),(a*random.uniform(.9,1.03),b,cao*random.uniform(1.0,1.35)),(0,0,random.uniform(-.05,.05)),.08,e,.04)
def nen_tron(e,r,M,M2,n=20,cao=.4):
    cyl(M,(0,0,cao/2-.04),r-.12,r-.18,cao,par=e,n=32)
    for i in range(n): a=i/n*2*math.pi; box(M2,(math.cos(a)*(r-.1),math.sin(a)*(r-.1),cao/2),(.4,2*math.pi*r/n*.92,cao*random.uniform(.95,1.4)),(0,0,a),.08,e,.04)
def khuc(e,p,r,L,truc='y',rz=0):   # khúc gỗ tròn, mặt cắt có vòng
    rot={'y':(math.pi/2,0,rz),'x':(0,math.pi/2,rz),'z':(0,0,rz)}[truc]; o=cyl(go(GO2,'z'),p,r,r*.96,L,rot,n=14,bev=.03,par=e)
    if 'vong' not in MATS:
        s=NT('vong'); v=s.obj((1,1,.01),False); w=s.n('TexWave',wave_type='RINGS',rings_direction='Z'); s.l(v,w.inputs['Vector']); w.inputs['Scale'].default_value=4.2; w.inputs['Distortion'].default_value=1.2; MATS['vong']=s.finish(s.mix(w.outputs[0],lin('#c99a5c'),lin('#eccb93')),.9,ao=.4,canh=0)
    cyl(MATS['vong'],(0,0,L/2+.012),r*.84,r*.84,.03,n=18,bev=0,par=o); cyl(MATS['vong'],(0,0,-L/2-.012),r*.84,r*.84,.03,n=18,bev=0,par=o); return o
def khien(e,p,r,mau,rot=(math.pi/2-.3,0,0)):
    o=emp(p,0,1,e); o.rotation_euler=rot; cyl(go(GO2,'x'),(0,0,0),r,r*.95,.13,par=o,n=28); cyl(vai(mau),(0,0,.05),r*.84,r*.8,.12,par=o,n=28); cyl(sat(),(0,0,.09),r*.98,r*.98,.05,par=o,n=28,bev=0) if False else None; ball(vang(),(0,0,.12),r*.24,(1,1,.7),o); return o

# ---------- PHE MÈO
def saw(e):   # Xưởng cưa: lán gỗ hở, bánh cưa thép lớn phía trước, khúc gỗ chất bên phải
    nen_da(e); g=go(GO1); mx=go(CAM,'x')
    for x in (-1.72,1.72):
        for y in (-.15,1.45): box(g,(x,y,1.25),(.26,.26,2.1),par=e)
    box(go(GO2,'x'),(0,-.15,2.28),(3.9,.24,.24),par=e); box(go(GO2,'x'),(0,1.45,2.28),(3.9,.24,.24),par=e); box(go(GO3,'x'),(0,1.42,1.2),(3.4,.12,1.8),par=e)
    ngoi(e,mx,'x',(0,.86,2.42),2.3,4.24,1.12,4,11)
    for x in (-1.72,1.72): box(g,(x*.80,-.16,1.98),(.13,.13,.95),(0,(.75 if x>0 else -.75),0),.03,e)
    for i in range(9): box(go(GO3 if i%2 else GO1),(-1.52+i*.38,1.36,1.25),(.35,.10,1.95),(0,0,0),.02,e)
    box(den(),(.05,1.28,1.02),(.95,.08,1.5),par=e); box(go(GO2),(.05,1.22,1.0),(.78,.08,1.4),par=e)
    # bàn cưa + bánh cưa
    box(go(GO3,'y'),(-.78,-.80,.98),(1.6,1.2,.2),par=e)
    for x in (-1.3,-.14):
        for y in (-1.28,-.4): box(g,(x-.06,y,.62),(.2,.2,.7),par=e)
    def f(b):
        n=16; vs=[]
        for y in (-.07,.07):
            r=[]
            for i in range(n*2): a=math.pi*i/n; q=1.42 if i%2 else 1.12; r.append(b.verts.new((math.cos(a+(.10 if i%2 else 0))*q,y,math.sin(a+(.10 if i%2 else 0))*q)))
            vs.append(r)
        b.faces.new(vs[0]); b.faces.new(vs[1][::-1])
        for i in range(n*2): b.faces.new((vs[0][i],vs[1][i],vs[1][(i+1)%(n*2)],vs[0][(i+1)%(n*2)]))
        bmesh.ops.recalc_face_normals(b,faces=b.faces)
    add(bm_mesh(f,.02,1),'luoi',thep(),(-.78,-.80,1.66),(0,0,.0),par=e); cyl(sat(),(-.78,-.80,1.66),.46,.46,.24,(math.pi/2,0,0),par=e); cyl(mat('#e9edf0',.45,.7),(-.78,-.80,1.66),.86,.86,.17,(math.pi/2,0,0),par=e,n=32); cyl(mat(CAM,.6),(-.78,-.92,1.66),.3,.26,.2,(math.pi/2,0,0),par=e)
    for i,(x,z) in enumerate(((.72,.68),(1.36,.68),(2.0,.68),(1.04,1.22),(1.68,1.22),(1.36,1.76))): khuc(e,(x-.12,-.86+random.uniform(-.05,.05),z),.31,1.36,'y',random.uniform(-.03,.03))
def forge(e):   # Xưởng thợ: nhà vữa khung gỗ, ống khói đá cao, lò rèn đỏ, đe và búa phía trước
    nen_da(e); w=da(KEM,.9,.06); g=go(GO2)
    box(da(DA1,1.9),(-.25,.65,.72),(3.3,1.95,.9),par=e); box(w,(-.25,.65,1.72),(3.1,1.8,1.3),bev=.05,par=e)
    for x in (-1.8,-.7,1.3): box(g,(x,-.27,1.72),(.17,.12,1.34),par=e)
    box(go(GO2,'x'),(-.25,-.28,2.32),(3.3,.14,.18),par=e); box(go(GO2,'x'),(-.25,-.28,1.16),(3.3,.14,.15),par=e); box(g,(.3,-.27,1.72),(.13,.11,1.5),(0,.68,0),par=e)
    ngoi(e,go(CAM,'x'),'x',(-.25,.78,2.52),2.15,3.9,1.12,4,10)
    box(da(DA1,2.4),(1.62,.72,2.2),(.98,1.0,3.9),bev=.08,par=e); box(da(DA2,2.4),(1.62,.72,4.2),(1.2,1.2,.28),bev=.07,par=e); box(den(),(1.62,.72,4.36),(.66,.66,.08),par=e)
    box(go(GO3),(.86,-.30,1.42),(.62,.1,1.15),par=e); box(sat(),(.86,-.36,1.7),(.6,.05,.09),bev=.01,par=e); box(sat(),(.86,-.36,1.15),(.6,.05,.09),bev=.01,par=e); ball(vang(),(1.06,-.38,1.42),.06,par=e)
    box(mat('#ffcf6a',.7,0,.8),(-.2,-.28,1.86),(.5,.09,.42),bev=.02,par=e); box(g,(-.2,-.34,1.86),(.07,.06,.46),bev=.01,par=e); box(g,(-.2,-.34,1.86),(.54,.06,.07),bev=.01,par=e)
    # miệng lò
    cyl(da(DA2,2.4),(-1.2,-.36,1.05),.62,.62,.24,(math.pi/2,0,0),par=e); cyl(mat('#ff6a10',.7,0,1.1),(-1.2,-.5,.98),.4,.34,.08,(math.pi/2,0,0),par=e)
    # đe, búa, bàn
    khuc(e,(.35,-1.2,.62),.42,.62,'z'); box(sat(),(.35,-1.2,1.02),(.5,.36,.24),par=e); box(sat(),(.38,-1.2,1.3),(1.25,.46,.3),bev=.09,par=e); cyl(sat(),(-.42,-1.2,1.31),.17,.02,.5,(0,-math.pi/2,0),par=e)
    box(go(GO3,'z'),(.62,-1.25,1.78),(.1,.1,1.0),(0,.75,0),.02,e); box(thep(),(.98,-1.25,2.12),(.3,.3,.56),(0,.75+math.pi/2,0),.05,e)
    box(go(GO3,'x'),(1.6,-1.15,1.0),(1.0,.8,.14),par=e)
    for x in (1.2,2.0): box(g,(x,-1.15,.62),(.14,.6,.7),par=e)
    cyl(thep(),(1.42,-1.2,1.3),.1,.1,.5,par=e,n=8); box(mat('#c8502b',.7),(1.8,-1.1,1.16),(.34,.5,.2),par=e)
def leu_tron(e,c,r,cao,hv,m1,m2,n=10,cua=True):   # lều tròn: vách + mái chóp sọc hai màu
    x0,y0,z0=c; r2=r*1.14
    for i in range(n):
        a0,a1=(i-.5)/n*2*math.pi-math.pi/2,(i+.5)/n*2*math.pi-math.pi/2; M=vai(m1 if i%2==0 else m2); P=lambda a,q,z:(x0+math.cos(a)*q,y0+math.sin(a)*q,z0+z); am=(a0+a1)/2
        if not(cua and i==0): luoi(M,[P(a0,r,0),P(a1,r,0),P(a1,r*.97,hv),P(a0,r*.97,hv)],[(0,1,2,3)],e)
        V=[];F=[]; K=5
        for k in range(K+1):
            t=k/K; q=r2*(1-t)**1.15+.05; z=hv-.12+(cao)*(t**.86)
            V+=[P(a0,q,z),P(am,q*1.0,z-.05*(1-t)),P(a1,q,z)]
        for k in range(K):
            for j in (0,1): F.append((k*3+j,k*3+j+1,k*3+j+4,k*3+j+3))
        q=r2+.05; b=len(V); V+=[P(a0,q,hv-.12),P(am,q,hv-.12),P(a1,q,hv-.12),P(a0,q*1.01,hv-.3),P(am,q*1.03,hv-.55),P(a1,q*1.01,hv-.3)]; F+=[(b+3,b+4,b+1,b),(b+4,b+5,b+2,b+1)]
        luoi(M,V,F,e,goc=2)
def tent(e):   # Trại tuyển quân: lều sọc, cờ lớn, khiên và giá giáo
    nen_da(e); leu_tron(e,(-.1,.35,.3),1.62,2.35,1.3,CAM,KEM)
    luoi(den(),[(-.55,-1.1,.32),(.35,-1.1,.32),(.35,-1.12,1.45),(-.55,-1.12,1.45)],[(0,1,2,3)],e)
    for s_ in (-1,1): luoi(vai(CAM),[(-.1+s_*.12,-1.22,1.6),(-.1+s_*.62,-1.18,1.6),(-.1+s_*.78,-1.42,.32),(-.1+s_*.5,-1.3,.32)],[(0,1,2,3)],e)
    co(e,(-.1,.35,3.6),1.75,1.75,CAM,cao=1.0)
    khien(e,(1.32,-1.42,.98),.66,CAM)
    box(go(GO2,'x'),(-1.62,-1.12,1.35),(1.1,.13,.13),par=e)
    for x in (-2.08,-1.16): box(go(GO2),(x,-1.12,.85),(.13,.13,1.2),par=e)
    for x in (-1.92,-1.62,-1.32): cyl(go(GO3),(x,-1.2,1.55),.055,.055,2.6,(-.12,0,0),par=e,n=8,bev=0); cyl(thep(),(x,-1.045,2.98),.14,0,.5,(-.12,0,0),par=e,n=6,bev=0)
def thap(e,x,y,r,h,mr=1.0,co_=False):   # tháp canh tròn
    s=da(DA1,1.7); cyl(s,(x,y,h/2),r*1.08,r*.94,h,par=e,n=22); cyl(da(DA2,2.0),(x,y,h+.12),r*1.16,r*1.2,.42,par=e,n=22)
    for i in range(3): a=-math.pi/2+(i-1)*.8; box(den(),(x+math.cos(a)*r*.99,y+math.sin(a)*r*.99,h*.72),(.12,.2,.5),(0,0,a),.02,e)
    non(e,go(CAM,'z'),(x,y,h+.3),r*1.42,r*2.0*mr,4,12); ball(vang(),(x,y,h+.36+r*2.0*mr),.13,par=e)
    if co_: co(e,(x,y,h+.2+r*2.0*mr),1.25,1.15,CAM,cao=.7)
def keep(e,xoay=None):   # Pháo đài: tường thành, bốn tháp, cổng chính, lầu giữa; xoay: góc quay (rad) của bản đặt cạnh ô đất, cổng mở sẵn, cờ vẫn hướng ra người xem
    R=3.05; Y=2.35; s=da(DA1,1.5); s2=da(DA2,2.0)
    box(da('#a88a5e',.7,.1),(0,0,.12),(R*2+.6,Y*2+.6,.3),bev=.1,par=e)
    def tuong(p,L,rz,h=1.75):
        w=emp(p,rz,1,e); box(s,(0,0,h/2),(L,.62,h),bev=.05,par=w); box(s2,(0,0,h+.02),(L,.78,.2),bev=.04,par=w); n=int(L/.62)
        for i in range(n): box(s,(-L/2+L*(i+.5)/n,-.22,h+.3),(.36,.3,.42),bev=.05,par=w)
        return w
    tuong((0,Y,0),R*2,math.pi,1.9); tuong((-R,0,0),Y*2,-math.pi/2); tuong((R,0,0),Y*2,math.pi/2); tuong((-R*.62,-Y,0),R*.8,0); tuong((R*.62,-Y,0),R*.8,0)
    for x,y in ((-R,Y),(R,Y)): thap(e,x,y,.82,3.0)
    # lầu giữa
    box(da(KEM,.9,.08),(0,.55,2.0),(2.7,2.1,3.9),bev=.08,par=e); box(s2,(0,.55,3.95),(3.05,2.45,.3),bev=.06,par=e)
    for x in (-1.3,1.3): box(go(GO2),(x,-.53,2.0),(.18,.12,3.7),par=e)
    for x in (-.62,.62): box(den(),(x,-.52,3.05),(.42,.1,.72),par=e); box(go(GO2,'x'),(x,-.56,2.64),(.62,.14,.12),par=e)
    ngoi(e,go(CAM,'x'),'x',(0,.55,4.05),2.9,3.4,1.7,5,8); co(e if xoay is None else emp((0,.55,0),-xoay,1,e),(0,.55 if xoay is None else 0,5.7),1.7,1.7,CAM,cao=1.0)
    for x,y in ((-R,-Y),(R,-Y)): thap(e,x,y,.86,2.5)
    # cổng
    for x in (-1.0,1.0): box(s,(x,-Y-.12,1.25),(.62,.95,2.5),bev=.06,par=e)
    box(s,(0,-Y-.12,2.32),(2.5,.95,.6),bev=.06,par=e)
    for i in range(4): box(s,(-.95+i*.633,-Y-.4,2.82),(.36,.3,.42),bev=.05,par=e)
    box(den(),(0,-Y-.02 if xoay is None else -Y-.3,1.0),(1.45,.5,2.0),par=e)
    if xoay is None:
        box(go(GO2),(0,-Y-.32,.82),(1.36,.12,1.5),par=e)
        for z in (.45,1.2): box(sat(),(0,-Y-.4,z),(1.36,.06,.12),bev=.02,par=e)
    else:   # hai cánh cổng mở ra ngoài, thềm đất trước cổng
        box(da('#c79a63',.7,.1),(0,-Y-1.0,.06),(1.7,1.1,.12),bev=.05,par=e)
        for k in (-1,1):
            c=emp((k*.72,-Y-.6,0),-k*1.25,1,e); box(go(GO2),(-k*.36,0,.86),(.7,.12,1.6),par=c)
            for z in (.45,1.25): box(sat(),(-k*.36,-.08,z),(.7,.05,.12),bev=.02,par=c)
    buom(e,(-1.98,-Y-.36,1.62),.7,1.0,CAM); buom(e,(1.98,-Y-.36,1.62),.7,1.0,CAM)
# ---------- PHE CHIM
def roost(e):   # Tổ chim: cổ thụ già rễ lớn, sàn gỗ quanh thân, tổ cành cây to, cờ và băng vải xanh
    v=go('#80593a','z',1.6); D=.45
    nen_da(e,tam='#7f8a48')
    P=[(-.2,D,0),(-.1,D,1.0),(.06,D,1.8),(.02,D,2.6)]; ong(v,P,[1.28,.92,.80,1.05],16,e,.14)
    for i in range(8): a=i/8*6.28+.2; q=1.0 if math.sin(a)>-.3 else 1.25; ong(v,[(math.cos(a)*.6-.15,math.sin(a)*.6+D,1.0),(math.cos(a)*1.2*q-.15,math.sin(a)*1.05*q+D,.34),(math.cos(a)*1.95-.1,math.sin(a)*1.55*q+D-.1,.02)],[.42,.32,.08],8,e)
    ball(den(),(-.02,-.42,1.35),.34,(1,.35,1.35),e)
    for a,l,z in ((.5,1.95,4.0),(2.62,1.95,4.0)): ong(v,[(0,D,1.9),(math.cos(a)*l*.6,D+math.sin(a)*l*.6,2.9),(math.cos(a)*l*.95,D+math.sin(a)*l*.9,z)],[.44,.3,.1],8,e)
    Z=2.7; O=.1
    for i in range(8): x=-1.54+i*.44; L=2*math.sqrt(max(.2,1.75**2-x*x)); box(go(GO3 if i%2 else GO1,'y'),(x,O,Z),(.42,L,.16),par=e)
    for i in range(20): a=i/20*6.283; q=1.73; box(vai(LAM),(math.cos(a)*q,O+math.sin(a)*q,Z-.06),(.12,.56,.42),(0,0,a),.03,e)
    for a in (-2.3,-.85): cyl(go(GO2),(math.cos(a)*1.1,O+math.sin(a)*1.1,Z-.72),.09,.09,1.3,(math.sin(a)*.6,-math.cos(a)*.6,0),par=e,n=8,bev=0)
    cyl(go('#6b4726','x'),(0,O,Z+.24),1.05,1.3,.42,par=e,n=24)
    for i in range(230):
        a=random.random()*6.283; u=random.random(); z=Z+.16+u*.85; q=1.05+u*.40+random.uniform(-.1,.1); L=random.uniform(.6,1.15); h=random.choice(['#b98b55','#9b6d3e','#d0a96c','#7d5632'])
        cyl(go(h),(math.cos(a)*q,O+math.sin(a)*q,z),.055,.035,L,(math.pi/2+random.uniform(-.3,.3),0,a+random.uniform(-.32,.32)),par=e,n=6,bev=0)
    cyl(go('#8a6336','x'),(0,O,Z+.52),1.02,1.08,.1,par=e,n=24)
    for x,y in ((-.38,-.10),(.3,-.18),(.0,.42)): ball(mat('#efe9d6',.8),(x,O+y,Z+.78),.35,(.84,.84,1.15),e)
    # tán lá thưa phía sau, dây cờ xanh
    for i in range(9):
        t=(i+.5)/9; x=-1.7+3.4*t; y=1.3; z=4.05-math.sin(t*math.pi)*.45; luoi(vai(LAM if i%2==0 else '#f1ead6'),[(x-.17,y,z),(x+.17,y,z),(x,y-.06,z-.5)],[(0,2,1)],e)
    co(e,(1.5,1.1,2.6),2.9,1.5,LAM,cao=1.0); buom(e,(-.78,-1.62,Z-.1),.72,1.35,LAM); buom(e,(.78,-1.62,Z-.1),.72,1.35,LAM)
# ---------- LIÊN MINH RỪNG
def hut(e,su):   # Căn cứ: lều vải xanh lá, hàng rào cọc nhọn, bảng gỗ ghi loài, bếp lửa
    nen_da(e)
    for i in range(30):
        a=-.62+i/29*(math.pi+1.24); c_,s_=math.cos(a),math.sin(a); q=1/max(abs(c_)/1.9,abs(s_)/1.5); h=random.uniform(1.15,1.5); x,y=c_*q,s_*q; o=cyl(go(random.choice([GO1,GO2,'#8d5f33'])),(x,y,h/2),.2,.18,h,(0,0,0),par=e,n=8,bev=.02); cyl(go(GO3),(x,y,h+.16),.18,0,.36,par=e,n=8,bev=0)
    m=vai(LUC); m2=vai('#4f8f25')
    for sd in (-1,1):   # lều chữ A
        V=[];F=[]
        for i in range(6):
            y=-.95+i*.46
            for k in range(6): t=k/5; V.append((sd*(1.38*(1-t)+.02),y,.28+2.55*t-math.sin(t*math.pi)*.16+(.05*math.sin(i*2.2)*(1-t))))
        for i in range(5):
            for k in range(5): F.append((i*6+k,i*6+k+1,(i+1)*6+k+1,(i+1)*6+k))
        o=luoi(m if sd<0 else m,V,F,e,goc=2); s=o.modifiers.new('s','SOLIDIFY'); s.thickness=.07
    tam_giac(e,den(),(0,-.72,.28),1.7,1.75,.06); 
    for s_ in (-1,1): luoi(m2,[(s_*.08,-.98,2.6),(s_*1.28,-.98,.3),(s_*.72,-1.06,.3)],[(0,1,2)],e); box(go(GO2),(s_*.66,-1.0,1.55),(.12,.12,3.1),(0,-s_*.47,0),.03,e)
    box(go(GO2,'y'),(0,.2,2.88),(.13,2.6,.13),par=e)
    for (x,z,r) in ((-.62,1.55,.3),): luoi(vai('#b9d66a'),[(x-.14,-.3,z-.32),(x-.16,.2,z-.3),(x+.1,.18,z+.22),(x+.12,-.28,z+.2)],[(0,1,2,3)],e)
    co(e,(.95,1.0,1.0),3.4,1.5,LUC,cao=.95)
    # bảng tròn ghi loài ở phía trước bên phải
    box(go(GO2),(1.0,-1.42,.8),(.18,.14,1.5),par=e); q=(math.pi/2-EL*.6,0,0); cyl(go(GO1,'x'),(1.0,-1.48,1.62),.82,.82,.18,q,par=e,n=28); cyl(vai(LUC),(1.0,-1.57,1.67),.73,.73,.12,q,par=e,n=28,bev=0); disc_img('nv-%s.webp'%su,(1.0,-1.69,1.75),.66,e,q)
    # bếp lửa
    for i in range(7): a=i/7*6.283; ball(da(DA2,2),(-1.0+math.cos(a)*.36,-1.38+math.sin(a)*.3,.33),.14,(1.1,1,.8),e,.02)
    for r in (.4,1.5,2.6): khuc(e,(-1.0,-1.38,.42),.07,.55,'x',r)
    cyl(mat('#ff7410',.8,0,1.0),(-1.0,-1.38,.62),.19,0,.5,par=e,n=7,bev=0); cyl(mat('#ffc030',.8,0,1.2),(-1.0,-1.46,.56),.1,0,.32,par=e,n=6,bev=0)
def bien_sym(e):   # Cảm tình: cọc gỗ nhỏ, bảng tròn viền dây, mặt chuột thổi kèn
    ball(da('#8f7a55',1,.05),(0,0,.0),.62,(1.2,1,.35),e,.04); cyl(go(GO2),(0,.05,.9),.16,.13,1.7,par=e,n=8); q=(math.pi/2-EL*.6,0,0)
    cyl(go(GO1,'x'),(0,0,2.3),1.42,1.42,.3,q,par=e,n=40,bev=.07); cyl(vai(LUC),(0,-.12,2.36),1.24,1.24,.24,q,par=e,n=40,bev=.03); cyl(vai('#dff0b8'),(0,-.18,2.40),1.05,1.05,.24,q,par=e,n=40,bev=.02); disc_img('sym.png',(0,-.32,2.5),1.08,e,q)
    for i in range(5): a=random.random()*6.28; luoi(vai(LUC),[(-.1,-.1,1.35),(.1,-.1,1.35),(.42 if i%2 else -.42,-.3,.7)],[(0,1,2)],e) if i<2 else None
# ---------- TÀN TÍCH
def ruin(e):   # cổng đá cổ sập, cột gãy, rêu phủ, rương cũ hé ánh vàng
    s=da('#b3ab9a',1.6,.55,.22); s2=da('#99907f',2.0,.5,.38)
    nen_da(e,tam='#8f8468'); box(s2,(0,.75,.32),(3.5,1.25,.34),bev=.08,par=e,meo=.05)
    def cot(x,y,h,r=.42):
        box(s2,(x,y,.62),(r*2.5,r*2.5,.3),bev=.06,par=e,meo=.04); k=int(h/.62)
        for i in range(k): cyl(s,(x+random.uniform(-.04,.04),y,.98+i*.6),r*random.uniform(.96,1.04),r*random.uniform(.94,1.0),.58,(0,0,random.random()*6),par=e,n=14,bev=.06)
        return .77+k*.6
    z1=cot(-1.2,.8,3.2); z2=cot(1.15,.8,2.0); box(s2,(-1.2,.8,z1+.14),(1.2,1.15,.3),(0,.04,.1),.07,e,.05)
    for i in range(4):   # vòm còn sót
        a=math.pi-(i+.3)*.36; box(s,(-.02+math.cos(a)*1.22,.8,z1+.25+math.sin(a)*1.0),(.5,.75,.56),(0,-(a-math.pi/2),0),.08,e,.05)
    for (x,y,r,rz) in ((1.55,-.7,.4,.5),(.75,-1.35,.36,-.4)): cyl(s,(x,y,.42),r,r,.66,(math.pi/2,0,rz),par=e,n=14,bev=.07)
    for (x,y,sz) in ((-1.75,-.5,.5),(-1.3,-1.15,.36),(1.95,.1,.34),(.1,1.6,.4)): box(s2,(x,y,.3),(sz*1.3,sz,sz*.9),(random.random()*.4,random.random()*.4,random.random()*3),.08,e,.06)
    for (x,y,z,q) in ((-1.2,.42,1.05,.2),(-1.45,.5,2.05,.17),(1.15,.42,1.0,.2),(1.35,.45,1.6,.15),(-.2,.3,.55,.26),(.55,.45,.52,.2),(-1.7,-.15,.42,.18),(1.7,-1.1,.4,.2),(-1.2,.5,z1+.3,.24)):
        for k in range(5): ball(mat(random.choice(['#5d7a35','#4d6a2c','#6f8a3e']),.98),(x+random.uniform(-.2,.2),y+random.uniform(-.12,.12),z+random.uniform(-.08,.08)),q*random.uniform(.55,1),(1.25,1,.5),e,.05)
    ong(mat('#5a7a30',.95),[(-1.55,.36,.5),(-1.66,.34,1.2),(-1.48,.32,1.9),(-1.62,.34,2.6)],[.05,.05,.045,.03],6,e)
    for i in range(8): z=.6+i*.25; ball(mat('#5f7f34',.95),(-1.6+math.sin(i*2.1)*.12,.28,z),.12,(1.2,.5,.8),e)
    # rương
    box(go(GO1,'x'),(-.42,-.72,.55),(1.25,.8,.58),(0,0,.16),par=e); o=cyl(go(GO2,'z'),(-.46,-.5,1.02),.42,.42,1.22,(0,math.pi/2,.16),par=e,n=16); 
    for x in (-.85,.02): box(vang(),(x,-.75+(x+.42)*.16,.58),(.13,.86,.64),(0,0,.16),.03,e)
    box(mat('#ffc83a',.5,0,.7),(-.42,-.76,.86),(1.05,.6,.08),(0,0,.16),.02,e); box(vang(),(-.36,-1.16,.66),(.24,.08,.28),(0,0,.16),.03,e)
