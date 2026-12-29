"""Tiếng cảnh Hỗn loạn của Chim (4,9 giây) hai tiếng kèn vui lúc token cảm thông hiện lên, và tiếng đăng quang lúc đổi thủ lĩnh.
Tiếng thật lấy từ kho của Phi (skill kho-am-thanh-video): ken-tap-hop_1, xuong-go-sup_1, nha-go-sup_1, dieu-hau-keu_4, cua-da-mo_1 (wav) và vuong-mien-roi.mp3 nằm cạnh file này.
Dùng: python3 tieng.py <thư mục tiếng gốc> <thư mục ra>"""
import subprocess,sys,numpy as np
SR=44100; GOC,RA=sys.argv[1:3]; rng=np.random.RandomState(7)
def doc(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'{GOC}/{f}','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).astype(float)
def f0(x):
    S=np.fft.rfft(x*np.hanning(len(x)),1<<18); ac=np.fft.irfft(np.abs(S)**2); a,b=SR//900,SR//200; return SR/(a+np.argmax(ac[a:b]))
K=doc('ken-tap-hop_1.wav'); G=K[int(.62*SR):int(2.0*SR)].copy()
en=np.sqrt(np.convolve(G**2,np.ones(2205)/2205,'same'))+1e-4; G=G/en; G=G[2205:-2205]; F=f0(G[8000:40000]); print('nốt kèn gốc',round(F,1),'Hz')
n0=int(.1*SR); lap=G.copy(); lap[:n0]=G[:n0]*np.linspace(0,1,n0)+G[-n0:]*np.linspace(1,0,n0); lap=lap[:-n0]      # nối đầu đuôi êm để ngân dài được
hz=lambda n:440*2**((n-69)/12)
def thap(x,f,b=2):      # lọc bớt tiếng chói
    X=np.fft.rfft(x); w=np.fft.rfftfreq(len(x),1/SR); return np.fft.irfft(X/np.sqrt(1+(w/f)**(2*b)),len(x))
def cao(x,f): return x-thap(x,f,1)
def ken(notes,vao=.05,nha=.12,rungs=0):
    """một nốt kèn: notes là [(giây, nốt)...] để trượt cao độ"""
    T=notes[-1][0]; m=int(T*SR); t=np.arange(m)/SR; p=np.interp(t,[a for a,_ in notes],[b for _,b in notes])+rungs*np.sin(2*np.pi*5.2*t)*np.clip((t-.18)/.25,0,1)
    q=np.cumsum(hz(p)/F); y=np.interp(q%(len(lap)-1),np.arange(len(lap)),lap); e=np.minimum(1,t/vao)*np.minimum(1,(T-t)/nha); return y*e**1.2
def day(n,T,vao=.25,nha=.5,f=1000):      # bộ dây trầm: nhiều cây kéo lệch nhau
    m=int(T*SR); t=np.arange(m)/SR; y=0
    for i in range(7):
        v=.13*np.sin(2*np.pi*(4.6+rng.rand()*1.3)*t+rng.rand()*6)+rng.randn()*.07; ph=np.cumsum(hz(n+v))/SR+rng.rand(); y=y+2*(ph%1)-1
    return thap(y/4,f)*np.clip(t/vao,0,1)*np.clip((T-t)/nha,0,1)
def trong(g=1,T=1.1): t=np.arange(int(T*SR))/SR; f=47+58*np.exp(-t*22); return g*(np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*4.6)+.35*thap(rng.randn(len(t)),420)*np.exp(-t*26)*3)
def vang(x,T=1.7,uot=.25,f=3200):      # vọng trong sảnh lớn, hai tai
    L=[]
    for _ in range(2):
        t=np.arange(int(T*SR))/SR; h=thap(rng.randn(len(t)),f)*np.exp(-t*4.4/T*1.3); h[:int(.012*SR)]=0; h/=np.sqrt((h**2).sum()); N=len(x)+len(h); L.append(x+uot*np.fft.irfft(np.fft.rfft(x,N)*np.fft.rfft(h,N),N)[:len(x)])
    return np.array(L)
def dat(o,y,t,g=1):
    i=int(t*SR); n=min(len(y),len(o)-i)
    if n>0: o[i:i+n]+=y[:n]*g
def chuan(o,muc,dinh=.80):      # nén nhẹ cho to đều, không vỡ
    o=np.array([cao(x,60) for x in o]); rms=np.sqrt(np.convolve((np.array([cao(x,150) for x in o])**2).mean(0),np.ones(4410)/4410,'same'))+1e-5; ng=.16; g=np.where(rms>ng,(ng/rms)**.35,1); g=np.convolve(np.pad(g,2205,'edge'),np.ones(4411)/4411,'valid')[:o.shape[1]]; o=o*g
    for _ in range(6):
        l=do_lufs(o); o=o*10**((muc-l)/20); o=dinh*np.tanh(o/dinh*1.0)
    return o
def do_lufs(o):
    r=subprocess.run(['ffmpeg','-hide_banner','-nostats','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af','ebur128=framelog=quiet','-f','null','-'],input=o.T.astype(np.float32).tobytes(),capture_output=True).stderr.decode(); return float(r.split('I:')[1].split()[0])
def ghi(o,ten): subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-b:a','128k',f'{RA}/{ten}.mp3'],input=o.T.astype(np.float32).tobytes(),check=True)
def duoi(o,s): n=int(s*SR); o[:,-n:]*=np.linspace(1,0,n)**1.4; return o

# ---------- HỖN LOẠN: ngai nứt lúc 0,62; vương miện rơi trúng mũ 1,56, rơi vào tổ 2,30, nảy 2,66; rồi u sầu tới hết ----------
D=5.0; o=np.zeros(int(D*SR)); k=np.zeros_like(o)
dat(o,day(38,.7,.45,.06,700),0,.20); dat(o,day(45,.7,.5,.06,700),0,.14)      # run lên trước lúc nứt
go=doc('xuong-go-sup_1.wav')[int(.14*SR):]; dat(o,go/np.abs(go).max()*np.exp(-np.arange(len(go))/SR*1.3),.61,1.25); ga=doc('nha-go-sup_1.wav'); dat(o,ga/np.abs(ga).max(),.60,.9)
dat(o,trong(1),.62,.5)
hu=doc('dieu-hau-keu_4.wav'); i0=np.where(np.abs(hu)>.02)[0][0]; hu=hu[i0:i0+int(1.3*SR)]; q=np.cumsum(np.linspace(1.0,.66,int(1.5*SR))); hu=np.interp(q[q<len(hu)-1],np.arange(len(hu)),hu); hu=thap(hu/np.abs(hu).max(),4200)*np.linspace(1,0,len(hu))**.7; dat(o,hu,.70,.30)      # tiếng kêu tụt giọng dần
hop=[(.95,.75,[38,45,50,53]),(1.62,.80,[34,46,50,53]),(2.32,.72,[33,45,49,52]),(2.94,.95,[38,45,50,53]),(3.75,1.25,[31,43,46,50])]      # Rê thứ, Si giáng, La, Rê thứ, Son thứ
for t,T,N in hop:
    for j,n in enumerate(N): dat(k,day(n,T+.22,.14,.28,850 if j else 520),t,.15 if j else .24)
dieu=[(.95,[(0,69),(.72,69)]),(1.62,[(0,68.4),(.07,65),(.72,65)]),(2.32,[(0,65),(.08,64),(.62,64)]),(2.94,[(0,64),(.08,62),(.82,62)]),(3.75,[(0,61.6),(.1,58),(.55,58),(1.15,55.2)])]      # La, Fa, Mi, Rê, rồi Si giáng tụt dài xuống
for t,N in dieu: L=N[-1][0]; y=thap(ken(N,.07,.2 if t<3.7 else .6,.22),1500); y2=thap(ken([(a,b-12) for a,b in N],.09,.2 if t<3.7 else .6,.16),900); dat(k,y,t,.30); dat(k,y2,t,.26)
for t,g in ((1.62,.34),(2.94,.46),(3.75,.46)): dat(o,trong(1),t,g)
vm=doc('vuong-mien-roi.mp3'); vm=vm[np.where(np.abs(vm)>.03)[0][0]:]; vm/=np.abs(vm).max()
tua=lambda x,r:np.interp(np.arange(0,len(x)-1,r),np.arange(len(x)),x)
dat(o,vm,1.56,1.0); dat(o,tua(vm,.8),2.30,.95); dat(o,tua(vm,.92),2.66,.45)
S=vang(o+k*1.05,2.0,.30); ghi(duoi(chuan(S,-11.3,.84),.45),'hon-loan-sup-do')

# ---------- TOKEN CẢM THÔNG: kèn nhỏ tưng tưng, giọng trưởng; token đặt xuống lúc 1,14 ----------
def nay(n,T): y=ken([(0,n-.5),(.025,n),(T,n)],.012,min(.06,T*.4)); t=np.arange(len(y))/SR; return thap(y*(.55+.45*np.exp(-t/.09)),2300)
def go_dan(n,T=.45): t=np.arange(int(T*SR))/SR; f=hz(n); return (np.sin(2*np.pi*f*t)+.28*np.sin(2*np.pi*3.93*f*t)*np.exp(-t*30))*np.exp(-t*11)*np.minimum(1,t/.002)
def chuong(n,T=.8): t=np.arange(int(T*SR))/SR; f=hz(n); return (np.sin(2*np.pi*f*t)+.22*np.sin(2*np.pi*2.76*f*t)*np.exp(-t*14))*np.exp(-t*6)*np.minimum(1,t/.002)
def buc(n,T=.32): t=np.arange(int(T*SR))/SR; f=hz(n)*(1+.05*np.exp(-t*40)); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*13)*np.minimum(1,t/.004)
BAI={1:[(.06,67,.12),(.20,72,.12),(.34,72,.10),(.48,76,.12),(.62,72,.10),(.76,76,.12),(.92,79,.42)],2:[(.06,72,.12),(.20,76,.12),(.34,79,.14),(.52,76,.10),(.66,72,.10),(.80,74,.10),(.92,76,.42)]}
for b,L in BAI.items():
    o=np.zeros(int(1.75*SR))
    for t,n,T in L: dat(o,nay(n,T),t,.17); dat(o,nay(n-12,T),t,.09); dat(o,go_dan(n+12),t,.10)
    for t,n in ((.06,48),(.34,55),(.62,48),(.92,55)): dat(o,buc(n),t,.30)
    for t,n in ((1.14,84),(1.20,88),(1.27,91)): dat(o,chuong(n),t,.085)
    ghi(duoi(chuan(vang(o,.8,.16,4200),-15.5),.3),f'ken-cam-thong-{b}')

# ---------- ĐỔI THỦ LĨNH: ngai khép lại 1,26; ba nốt kèn lấy đà; vương miện đội vừa đầu 2,34 thì kèn mừng Rê trưởng (Hỗn loạn là Rê thứ) ----------
rng=np.random.RandomState(11); D=4.5; o=np.zeros(int(D*SR)); k=np.zeros_like(o); giay=lambda T:np.arange(int(T*SR))/SR
da=doc('cua-da-mo_1.wav'); i0=np.where(np.abs(da)>.05*np.abs(da).max())[0][0]; da=thap(da[i0+int(.3*SR):i0+int(1.35*SR)],1500); dat(o,da/np.abs(da).max()*np.linspace(.15,1,len(da))**1.5,.24,.55)      # đá nghiến khi hai nửa ngai kéo lại
dat(k,day(38,1.3,.9,.1,600),0,.22); dat(k,day(45,1.3,1.0,.1,700),0,.15)
dat(o,trong(1),1.26,.62); dat(o,ga/np.abs(ga).max()*np.exp(-np.arange(len(ga))/SR*5),1.24,.38)
def choe(T=1.6,g=1): t=giay(T); return g*cao(thap(rng.randn(len(t)),7500),2600)*np.exp(-t*3.2)*np.minimum(1,t/.004)      # chũm chọe
for i,n in enumerate((74,78,81,86,90,93)): dat(o,chuong(n,.7),.92+i*.125,.05+.006*i)      # lấp lánh theo vương miện bay lên
t=giay(.58); dat(o,thap(rng.randn(len(t)),900)*(.55+.45*np.sin(2*np.pi*17*t))*(t/.58)**2,1.76,.9)      # trống rung dồn
for t0 in (1.98,2.10,2.22): dat(k,thap(ken([(0,68.6),(.02,69),(.10,69)],.01,.03),2600),t0,.20); dat(k,thap(ken([(0,57),(.10,57)],.01,.03),1600),t0,.13)
dat(o,trong(1),2.34,.60); dat(o,choe(1.7),2.33,.20); dat(o,vm,2.34,.60)
for t0,T,N in ((2.34,.62,[62,66,69,74]),(2.98,.36,[62,67,71,76]),(3.36,1.10,[62,66,69,74,78])):
    for j,n in enumerate(N): dat(k,thap(ken([(0,n-.4),(.04,n),(T,n)],.03,.10 if T<1 else .7,.12),2700),t0,.15 if n==N[-1] else .10)
    for n in (38,50,57): dat(k,day(n,T+.15,.05,.2 if T<1 else .7,1100),t0,.16)
dat(o,trong(1),3.36,.42); dat(o,choe(1.2),3.35,.11)
for i,n in enumerate((86,90,93,98)): dat(o,chuong(n,.9),3.40+i*.07,.06)
ghi(duoi(chuan(vang(o+k*1.05,1.7,.26,4200),-13.6,.84),.5),'dang-quang')
