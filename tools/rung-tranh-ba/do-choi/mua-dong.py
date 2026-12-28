# Bản đồ mùa đông: đổi ảnh nền có sẵn sang cảnh tuyết. Khu đất, đường, cầu, sông nằm y chỗ cũ nên game không phải sửa toạ độ.
# python3 mua-dong.py <thư mục do-choi của game> <ảnh ra .png> [thu nhỏ mấy lần để xem thử]
# Rồi nén: nen-dong-<số>.webp (4096, chất lượng 80) và nen-dong-<số>-nho.webp (2560, chất lượng 78). Chỉ cần numpy và pillow.
import numpy as np, sys, os
from PIL import Image, ImageFilter
G=sys.argv[1].rstrip('/')+'/'; OUT=sys.argv[2]; K=int(sys.argv[3]) if len(sys.argv)>3 else 1
HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE); from bo_cuc import *
src=open(os.path.join(HERE,'ban_do.py')).read(); exec(src[src.index('C=[g(x,y)'):src.index('def height(')])      # lấy đúng hàm khoảng cách tới khu, đường, sông đã dùng lúc dựng nền
im=Image.open(G+'nen-7.webp').convert('RGB'); W,H=im.size[0]//K,im.size[1]//K
if K>1: im=im.resize((W,H),Image.LANCZOS)
w_,h_=1366,845; X_,Y_=np.meshgrid((np.arange(w_)+.5)/w_*152-76,(28-((np.arange(h_)+.5)/h_*94-19))/SE)
dc,dp,dr=[np.asarray(Image.fromarray(np.clip(f,-60,60).astype(np.float32)).resize((W,H),Image.BICUBIC)) for f in fields(X_,Y_)]
A=np.asarray(im).astype(np.float32)/255
U=4096/W
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def mo(a,r):   # làm mờ một kênh 0..1, bán kính tính theo ảnh lớn
    return np.asarray(Image.fromarray((np.clip(a,0,1)*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r/U))).astype(np.float32)/255
def hx(h): return np.array([int(h[i:i+2],16) for i in (1,3,5)],np.float32)/255
def mix(a,b,t): t=np.asarray(t)[...,None] if np.ndim(t)==2 else t; return a*(1-t)+b*t
def nhieu(s,seed,bac=4):
    r=np.random.default_rng(seed); o=np.zeros((H,W),np.float32); tg=0
    for i in range(bac):
        n=max(2,int(W/(s/U)*2**i)); m=max(2,int(n*H/W)); g=Image.fromarray(r.random((m+2,n+2)).astype(np.float32)).resize((W,H),Image.BICUBIC); o+=np.asarray(g)*.5**i; tg+=.5**i
    return o/tg
R_,G_,B_=A[...,0],A[...,1],A[...,2]; L=.3*R_+.59*G_+.11*B_
Lm=mo(L,3); Lb=mo(L,16); Lw=mo(L,60)
ct=mo(np.clip(np.abs(L-mo(L,5))*5,0,1),12)                     # chi tiết: tán lá nhiều, cỏ và bóng ít
xanh=ss(-.01,.05,G_-R_)*ss(-.06,.02,G_-B_+.02)                  # cỏ, lá
nuoc=ss(.10,-.12,dr)*ss(.02,.12,B_-R_)
n1=nhieu(900,1); n2=nhieu(160,2); n3=nhieu(26,3,3)
# --- tuyết trên cỏ: giữ bóng đổ của cây, thêm gợn tuyết
sang=ss(.24,.62,L*.6+Lm*.4)
tuyet=mix(hx('#8aa3c6'),hx('#e6edf6'),sang); tuyet=mix(tuyet,hx('#cbd9ea'),.45*ss(.45,.68,n1)*sang); tuyet=mix(tuyet,hx('#f8fbff'),.5*ss(.50,.66,n2)*sang)
gx=np.gradient(mo(np.clip(n2*1.0,0,1),14),axis=1)-np.gradient(mo(np.clip(n2,0,1),14),axis=0); tuyet=np.clip(tuyet*(1+np.clip(gx*(7*U),-.10,.08))[...,None],0,1)
# --- cây: phần đón nắng đọng tuyết, khe tán xanh thẫm
thong=mo(ss(-.02,.05,B_-R_)*xanh*(1-nuoc),2.5)*ss(.60,.40,L)
cay=np.clip(np.maximum(np.maximum(ss(.17,.34,ct)*ss(.60,.46,Lb),ss(.25,.6,thong)),ss(.34,.24,Lw)),0,1)
ngoai=ss(2.5,9,np.minimum(dc,dp))*ss(.42,.30,Lw)      # rừng rìa: dịu tương phản để khu đất nổi lên
rel=L-Lb; phu=ss(-.01,.13,rel+(L-.30)*.35+.05*(n3-.5)*2)
la=mix(hx('#16353c'),hx('#4b8474'),ss(.04,.42,L)); tr=mix(hx('#9fb7d2'),hx('#f1f6fd'),ss(.20,.50,L))
Lt=mo(L,7)-np.roll(mo(L,7),int(-14/U),0); phuT=ss(-.03,.09,rel*.9+Lt*.5+(L-.22)*.45+.05*(n3-.5)*2)      # thông: tuyết theo từng tầng cành
phu=phu*(1-ss(.25,.6,thong))+phuT*ss(.25,.6,thong); C=mix(la,tr,phu*.9); C=mix(C,mix(hx('#2b4c5c'),hx('#a9bfd6'),ss(.05,.45,Lm)),.34*ngoai)
O=mix(tuyet,C,cay)
# --- khu đất, đường mòn, bờ sông: đất lạnh, rìa phủ tuyết
D=A.copy(); g=L[...,None]; D=mix(D,g*np.array([1.02,1.0,.97],np.float32),.42); D=np.clip(D*np.array([.98,1.0,1.06],np.float32)+.02,0,1)
O=mix(D,O,xanh)
ria=np.minimum(dc+.15,np.where(dc<.6,9,dp-1.0)); vet=nhieu(70,5,4)
ph=np.maximum(ss(-1.5,.1,dc+(vet-.5)*3.4)*ss(-3,-.0,-np.abs(dc)), 0)
dat=(1-xanh)*(dr>1.0)
p_khu=dat*ss(-1.7,.35,dc+(vet-.5)*3.6)*ss(.5,1.5,dp+(vet-.5)*1.2)       # viền khu
p_dg=dat*(dc>-.2)*np.clip(ss(.65,1.45,dp+(vet-.5)*1.5),0,1)
p_bo=(1-xanh)*(1-nuoc)*(dr<=2.2)*(dr>-.3)*ss(.35,.55,vet+.2)
go=ss(.10,.24,R_-B_)*ss(1.9,1.2,np.minimum(dr,99))*(dp<2.4)*ss(.56,.40,L)*(dc>.3)            # cầu gỗ
cau=ss(3.4,2.6,dr)*(dp<2.6)*(dc>.2)*ss(.08,.16,R_-B_)*(R_>G_+.03)
p_bo=mo((1-xanh)*(1-nuoc)*(dr<=2.4)*(dr>-.4),2)*ss(1.7,2.3,dp)
p=np.clip(np.maximum(p_khu*(dc<.6),np.maximum(p_dg*(1-cau*(dp<1.8)),p_bo)),0,1)
O=mix(O,mix(hx('#b9cbe4'),hx('#eaf0f8'),ss(.3,.62,L)),p*.92)
# --- sông băng
bg=nhieu(420,8,4); nut=np.abs(nhieu(300,9,3)-.5); nut2=np.abs(nhieu(170,10,2)-.5)
bang=mix(hx('#5fa3c4'),hx('#a9d6e8'),ss(.35,.65,bg)); bang=mix(bang,hx('#dff1f9'),ss(-1.15,-.1,dr+(vet-.5)*1.4)*.95); bang=mix(bang,hx('#eefaff'),np.maximum(ss(.010,.003,nut),.6*ss(.008,.002,nut2))*.75)
bang=mix(bang,hx('#f6fbff'),ss(.60,.70,nhieu(260,11,4))*.8); bang=bang*(.80+.20*ss(.12,.40,mo(L,6)))[...,None]
O=mix(O,bang,nuoc)
# --- cầu: gỗ lạnh hơn, tuyết đọng trên ván sáng
cau=ss(3.4,2.6,dr)*(dp<2.6)*(dc>.2)*ss(.08,.16,R_-B_)*(R_>G_+.03)
O=mix(O,np.clip(O*np.array([.96,.97,1.0],np.float32),0,1),cau)
O=np.clip(O,0,1); Image.fromarray((O*255+.5).astype(np.uint8)).save(OUT)
