# CÔNG TRÌNH KHÍT Ô: 1 công trình = 1 ô xây (3,5 x 2,9). Từ máy quay nhìn xuống, không món nào vượt khung ô:
# điểm ở (y, z) phải có z <= 1,11 * (1,45 - y), nên phía trước được cao, phía sau phải thấp.
OW,OD=3.5,2.9
def vien_o(e,cao=.2,M=None,meo=.03):   # viền đá quanh ô, dùng chung cho ô trống và chân nhà
    M=M or da(DA2,2.2,0)
    for s_ in (-1,1):
        for i in range(8):
            w=OW/8; h=cao*random.uniform(.85,1.1)*(1 if s_<0 else .35); box(M,(-OW/2+w*(i+.5),s_*(OD/2-.13),h/2),(w*.94,.25,h),(0,0,random.uniform(-.03,.03)),.05,e,meo)
        for i in range(5):
            d=(OD-.5)/5; y=-OD/2+.25+d*(i+.5); h=cao*random.uniform(.8,1.05)*(1 if y<.6 else .65); box(M,(s_*(OW/2-.13),y,h/2),(.25,d*.93,h),(0,0,random.uniform(-.03,.03)),.05,e,meo)
def o_trong(e):   # ô trống: khung đá thấp, lòng đất nện, bốn cọc gỗ con
    vien_o(e,.17); box(da('#a47c4d',.8,.06),(0,0,.02),(OW-.45,OD-.45,.08),bev=.02,par=e)
    for x in (-1,1): 
        for y in (-1,1): cyl(go(GO3),(x*(OW/2-.42),y*(OD/2-.42),.12 if y>0 else .16),.08,.07,.18 if y>0 else .3,par=e,n=8,bev=.02)
def nen_o(e,tam='#b08754'): vien_o(e); box(da(tam,.8,.08),(0,0,.05),(OW-.4,OD-.4,.12),bev=.02,par=e)
def co_nho(e,x,y,h,w,mau,huong=1,cao=.5):
    cyl(go(GO2),(x,y,h/2),.06,.05,h,par=e,n=8,bev=0); ball(vang(),(x,y,h+.03),.085,par=e); V=[];F=[];N=8
    for i in range(N):
        t=i/(N-1); yy=y+math.sin(t*5)*.07*t; z=h-.06-.07*t; xx=x+huong*(.03+w*t); nh=(t-.7)/.3 if t>.7 else 0; V+= [(xx,yy,z),(xx-huong*w*.28*nh,yy,z-cao*.5),(xx,yy,z-cao)]
    for i in range(N-1):
        for k in (0,1): F.append((i*3+k,i*3+k+1,(i+1)*3+k+1,(i+1)*3+k))
    o=luoi(vai(mau),V,F,e,goc=2); s=o.modifiers.new('s','SOLIDIFY'); s.thickness=.045
def saw(e):   # Xưởng cưa: bánh cưa thép lớn, lán mái cam thấp, khúc gỗ xếp
    nen_o(e); g=go(GO1)
    box(go(GO3,'x'),(0,.55,.5),(3.0,.12,.72),par=e)
    for x in (-1.42,1.42): box(g,(x,-.35,.55),(.2,.2,.9),par=e)
    ngoi(e,go(CAM,'x'),'x',(0,.02,.68),1.3,3.1,.54,3,9)
    box(go(GO3,'y'),(-.72,-.92,.42),(1.15,.62,.14),par=e)
    for x in (-1.18,-.26): box(g,(x,-.95,.24),(.16,.5,.34),par=e)
    def f(b):
        n=13; vs=[]
        for y in (-.055,.055):
            r=[]
            for i in range(n*2): a=math.pi*i/n; q=.93 if i%2 else .70; r.append(b.verts.new((math.cos(a+(.13 if i%2 else 0))*q,y,math.sin(a+(.13 if i%2 else 0))*q)))
            vs.append(r)
        b.faces.new(vs[0]); b.faces.new(vs[1][::-1])
        for i in range(n*2): b.faces.new((vs[0][i],vs[1][i],vs[1][(i+1)%(n*2)],vs[0][(i+1)%(n*2)]))
        bmesh.ops.recalc_face_normals(b,faces=b.faces)
    add(bm_mesh(f,.015,1),'luoi',thep(),(-.72,-.92,.92),(-.28,0,0),par=e); cyl(sat(),(-.72,-.95,.93),.30,.30,.2,(math.pi/2-.28,0,0),par=e); cyl(mat(CAM,.6),(-.72,-1.04,.96),.2,.17,.16,(math.pi/2-.28,0,0),par=e)
    for i,(x,z) in enumerate(((.42,.36),(.9,.36),(1.38,.36),(.66,.76),(1.14,.76),(.9,1.15))): khuc(e,(x,-.82+random.uniform(-.03,.03),z),.235,1.0,'y',random.uniform(-.03,.03))
def forge(e):   # Xưởng thợ: nhà mái cam quay đầu hồi ra trước, lò đá có ống khói, đe và búa to
    nen_o(e); w=da(KEM,.9,.06); g=go(GO2)
    box(w,(-.84,-.30,.42),(1.2,.78,.66),bev=.04,par=e); tam_giac(e,w,(-.84,-.66,.72),1.16,.46,.1)
    for x in (-1.42,-.26): box(g,(x,-.7,.4),(.13,.1,.72),par=e)
    box(go(GO2,'x'),(-.84,-.71,.74),(1.24,.1,.11),par=e); box(den(),(-.84,-.69,.36),(.44,.08,.6),par=e)
    r=emp((0,0,0),0,1,e); r.rotation_euler=(0,0,0); ngoi(r,go(CAM,'y'),'y',(-.84,-.32,.70),1.6,1.0,.48,3,4)
    s=da(DA1,2.6); box(s,(.85,.0,.5),(1.3,.95,.9),bev=.06,par=e); box(s,(.85,-.05,1.04),(.86,.62,.5),bev=.06,par=e); box(s,(.85,-.14,1.32),(.56,.46,.3),bev=.05,par=e); box(da(DA2,2.6),(.85,-.16,1.45),(.7,.56,.12),bev=.04,par=e); box(den(),(.85,-.16,1.52),(.38,.3,.03),bev=0,par=e)
    cyl(da(DA2,3),(.85,-.5,.55),.42,.42,.12,(math.pi/2,0,0),par=e); cyl(mat('#ff6a10',.7,0,1.3),(.85,-.57,.5),.29,.25,.06,(math.pi/2,0,0),par=e)
    khuc(e,(.35,-1.0,.27),.27,.34,'z'); box(sat(),(.35,-1.0,.5),(.36,.26,.16),par=e); box(sat(),(.38,-1.0,.68),(.95,.36,.22),bev=.06,par=e); cyl(sat(),(-.2,-1.0,.69),.13,.02,.36,(0,-math.pi/2,0),par=e)
    box(go(GO3,'z'),(.62,-1.03,1.02),(.09,.09,.72),(0,.8,0),.02,e); box(thep(),(.9,-1.03,1.27),(.24,.26,.44),(0,.8+math.pi/2,0),.04,e)
    box(go(GO3,'x'),(1.32,-1.0,.36),(.5,.45,.5),par=e); cyl(thep(),(1.25,-1.0,.72),.07,.07,.26,par=e,n=8); box(mat('#c8502b',.7),(1.42,-.98,.68),(.2,.26,.14),par=e)
def tent(e):   # Trại tuyển quân: lều sọc cam kem, cờ, khiên, giá giáo đặt phía trước
    nen_o(e); leu_tron(e,(0,-.10,.1),.98,.92,.52,CAM,KEM,10)
    luoi(den(),[(-.3,-1.0,.1),(.3,-1.0,.1),(.22,-.98,.66),(-.22,-.98,.66)],[(0,1,2,3)],e)
    for s_ in (-1,1): luoi(vai(CAM),[(s_*.04,-1.03,.74),(s_*.4,-1.0,.72),(s_*.56,-1.12,.12),(s_*.3,-1.08,.12)],[(0,1,2,3)],e)
    ball(vang(),(0,-.10,1.45),.1,par=e); khien(e,(1.12,-1.08,.58),.5,CAM); co_nho(e,1.5,-.62,1.95,.95,CAM,-1,.52)
    box(go(GO2,'x'),(-1.16,-1.02,.72),(.86,.1,.1),par=e)
    for x in (-1.52,-.8): box(go(GO2),(x,-1.02,.44),(.1,.1,.72),par=e)
    for x in (-1.4,-1.16,-.92): cyl(go(GO3),(x,-1.07,.86),.045,.045,1.5,(-.1,0,0),par=e,n=8,bev=0); cyl(thep(),(x,-.98,1.72),.11,0,.36,(-.1,0,0),par=e,n=6,bev=0)
def roost(e):   # Tổ chim: gốc cổ thụ rễ lớn, sàn gỗ viền vải xanh, tổ cành cây to, hai cờ xanh
    v=go('#84603d','z',1.6); vien_o(e,.17,da('#8f8a78',2.2,0)); box(da('#8d8a52',.9,.05,.3),(0,0,.05),(OW-.4,OD-.4,.12),bev=.02,par=e)
    D=-.2; ong(v,[(0,D,0),(0,D,.3),(0,D,.44)],[1.12,.9,1.0],16,e,.12)
    for i in range(10): a=i/10*6.28+.25; ong(v,[(math.cos(a)*.6,math.sin(a)*.5+D,.5),(math.cos(a)*1.05,math.sin(a)*.8+D,.24),(math.cos(a)*1.5,math.sin(a)*1.08+D,.08)],[.3,.22,.06],8,e)
    Z=.44; RX,RY=1.36,.85
    for i in range(7): x=-1.17+i*.39; L=2*RY*math.sqrt(max(.1,1-(x/RX)**2)); box(go(GO3 if i%2 else GO1,'y'),(x,D,Z),(.37,L,.1),par=e)
    for i in range(20): a=i/20*6.283; ta=math.atan2(math.cos(a)*RY,-math.sin(a)*RX); box(vai(LAM),(math.cos(a)*RX,D+math.sin(a)*RY,Z-.05),(.42,.09,.26),(0,0,ta),.03,e)
    c0=cyl(go('#6b4726','x'),(0,D,Z+.12),.9,1.0,.2,par=e,n=24); c0.scale=(1,.74,1)
    for i in range(170):
        a=random.random()*6.283; u=random.random(); q=.90+u*.20+random.uniform(-.06,.06); h=random.choice(['#c2945c','#a67744','#dab377','#855a35']); x,y=math.cos(a)*q*1.08,math.sin(a)*q*.72; ta=math.atan2(math.cos(a)*.72,-math.sin(a)*1.08); z=Z+.08+u*.40
        cyl(go(h),(x,D+y,z),.045,.03,random.uniform(.4,.75),(math.pi/2+random.uniform(-.3,.3),0,ta-math.pi/2+random.uniform(-.3,.3)),par=e,n=6,bev=0)
    c1=cyl(go('#8a6336','x'),(0,D,Z+.26),.86,.9,.06,par=e,n=24); c1.scale=(1,.7,1)
    for x,y in ((-.36,-.1),(.3,-.14),(-.02,.2)): ball(mat('#efe9d6',.8),(x,D+y,Z+.5),.27,(.88,.88,1.12),e)
    co_nho(e,-1.52,-.9,2.15,.8,LAM,1,.5); co_nho(e,1.52,-.9,2.15,.8,LAM,-1,.5); buom(e,(0,-1.13,.74),.62,.62,LAM)
def hut(e,su):   # Căn cứ: lều vải xanh lá, hàng rào cọc nhọn, bảng loài, cờ
    nen_o(e,'#a07a48'); q=(math.pi/2-EL*.6,0,0)
    for i in range(22):
        t=i/21; 
        if t<.3: x,y=-1.56,-.75+t/.3*1.65
        elif t<.7: x,y=-1.5+(t-.3)/.4*3.0,.92
        else: x,y=1.56,.92-(t-.7)/.3*1.65
        h=min(1.0,1.02*(1.45-y))*random.uniform(.86,1.0); cyl(go(random.choice([GO1,GO2,'#8d5f33'])),(x,y,h/2),.13,.12,h,par=e,n=8,bev=.02); cyl(go(GO3),(x,y,h+.06),.12,0,.2,par=e,n=8,bev=0) if y<.6 else None
    zr=lambda y:1.60-(y+.85)*.46
    for sd in (-1,1):
        V=[];F=[]
        for i in range(6):
            y=-.85+i*.28
            for k in range(6): t=k/5; V.append((sd*(1.12*(1-t)+.02),y,.1+(zr(y)-.1)*t-math.sin(t*math.pi)*.1))
        for i in range(5):
            for k in range(5): F.append((i*6+k,i*6+k+1,(i+1)*6+k+1,(i+1)*6+k))
        o=luoi(vai(LUC),V,F,e,goc=2); s=o.modifiers.new('s','SOLIDIFY'); s.thickness=.06
    tam_giac(e,den(),(0,-.7,.1),1.5,1.2,.05)
    for s_ in (-1,1): luoi(vai('#4f8f25'),[(s_*.06,-.88,1.62),(s_*1.08,-.88,.12),(s_*.62,-.94,.12)],[(0,1,2)],e); box(go(GO2),(s_*.55,-.9,.92),(.1,.1,1.95),(0,-s_*.58,0),.02,e)
    luoi(vai('#b9d66a'),[(-.76,-.42,.66),(-.72,-.02,.62),(-.46,-.02,.98),(-.48,-.40,1.03)],[(0,1,2,3)],e)
    co_nho(e,-1.42,-1.08,2.1,1.0,LUC,1,.55)
    box(go(GO2),(.98,-1.12,.4),(.13,.1,.7),par=e); cyl(go(GO1,'x'),(.98,-1.14,.74),.62,.62,.13,q,par=e,n=28); cyl(vai(LUC),(.98,-1.2,.78),.55,.55,.1,q,par=e,n=28,bev=0); disc_img('nv-%s.webp'%su,(.98,-1.29,.85),.51,e,q)
    for i in range(6): a=i/6*6.283; ball(da(DA2,2),(-.72+math.cos(a)*.24,-1.12+math.sin(a)*.18,.16),.1,(1.1,1,.8),e,.02)
    cyl(mat('#ff7410',.8,0,1.2),(-.72,-1.12,.34),.14,0,.36,par=e,n=7,bev=0); cyl(mat('#ffc030',.8,0,1.3),(-.72,-1.18,.29),.075,0,.24,par=e,n=6,bev=0)
def ruin(e):   # Tàn tích: nền đá nứt, cột gãy phủ rêu, rương cũ hé vàng (còn đồ để khám phá)
    s=da('#b3ab9a',2.0,.55,.3); s2=da('#99907f',2.4,.5,.42); vien_o(e,.2,da('#a09a86',2.4,.2,.4),.07); box(da('#8f8468',1.6,.6,.5),(0,0,.06),(OW-.4,OD-.4,.13),bev=.03,par=e)
    def cot(x,y,h,r=.27):
        box(s2,(x,y,.22),(r*2.6,r*2.6,.2),bev=.04,par=e,meo=.03); k=max(1,round(h/.36))
        for i in range(k): cyl(s,(x+random.uniform(-.03,.03),y,.5+i*.355),r*random.uniform(.96,1.05),r*random.uniform(.94,1.0),.35,(0,0,random.random()*6),par=e,n=14,bev=.04)
        return .32+k*.355
    z1=cot(-1.15,-.55,1.1); cot(.05,.35,.4); cot(1.2,-.1,.72); box(s2,(-1.12,-.52,z1+.1),(.78,.7,.2),(0,.05,.1),.05,e,.04); box(s,(-.72,-.54,z1+.1),(.42,.46,.26),(0,.35,.1),.05,e,.04)
    for (x,y,r,rz) in ((1.15,-.95,.25,.5),(.62,.1,.22,-.9)): cyl(s,(x,y,.32),r,r,.48,(math.pi/2,0,rz),par=e,n=14,bev=.05)
    for (x,y,sz) in ((-1.3,.55,.3),(-1.35,-1.05,.26),(1.35,.62,.24),(-.55,.55,.22)): box(s2,(x,y,.2),(sz*1.3,sz,sz*.8),(random.random()*.3,random.random()*.3,random.random()*3),.05,e,.05)
    c=emp((-.12,-.82,.1),.14,.92,e); box(go(GO1,'x'),(0,0,.25),(1.0,.62,.46),par=c); cyl(go(GO2,'z'),(0,.16,.60),.32,.32,.98,(0,math.pi/2,0),par=c,n=16)
    for x in (-.36,.36): box(vang(),(x,0,.27),(.11,.68,.5),(0,0,0),.03,c)
    box(mat('#ffc83a',.5,0,.8),(0,-.05,.5),(.86,.5,.08),bev=.02,par=c); box(vang(),(0,-.33,.34),(.2,.08,.22),bev=.03,par=c)
