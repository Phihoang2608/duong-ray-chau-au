# Ô XÂY: 1 công trình = 1 ô (3,5 x 2,9). Chân nhà khít đúng ô, thân nhà vươn cao gần bằng con vật.
OW,OD=3.5,2.9
def vien_o(e,cao=.2,M=None,meo=.03):   # viền đá quanh ô, dùng chung cho ô trống và chân nhà
    M=M or da('#b3a48c',2.2,0)
    for s_ in (-1,1):
        for i in range(8):
            w=OW/8; h=cao*random.uniform(.85,1.1)*(1 if s_<0 else .35); box(M,(-OW/2+w*(i+.5),s_*(OD/2-.13),h/2),(w*.94,.25,h),(0,0,random.uniform(-.03,.03)),.05,e,meo)
        for i in range(5):
            d=(OD-.5)/5; y=-OD/2+.25+d*(i+.5); h=cao*random.uniform(.8,1.05)*(1 if y<.6 else .65); box(M,(s_*(OW/2-.13),y,h/2),(.25,d*.93,h),(0,0,random.uniform(-.03,.03)),.05,e,meo)
def o_trong(e):   # ô trống: khung đá thấp, lòng đất nện, bốn cọc gỗ con
    vien_o(e,.27,da('#a29179',2.2,0)); box(da('#a27c50',.8,.06),(0,0,-.02),(OW-.45,OD-.45,.06),bev=.02,par=e)   # lòng nền móng lõm xuống
    for i in range(16): ball(da(DA2,2),(random.uniform(-1.35,1.35),random.uniform(-1.05,1.05),.02),random.uniform(.03,.07),(1.2,1,.6),e)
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
