# vẽ hoạ tiết nền (tự vẽ, lặp liền mép): cỏ, đất, nhiễu, sóng nước, cụm lá
import numpy as np, random, math, sys
from PIL import Image, ImageDraw, ImageFilter
O=sys.argv[1]; R=np.random.default_rng(7); random.seed(7)
def noise(n,beta,seed,lo=1,hi=None):
    r=np.random.default_rng(seed); f=np.fft.fftfreq(n)*n; k=np.hypot(*np.meshgrid(f,f)); k[0,0]=1
    s=np.fft.fft2(r.standard_normal((n,n)))*k**(-beta/2); s[k<lo]=0
    if hi: s*=np.exp(-(k/hi)**2)
    a=np.real(np.fft.ifft2(s)); a=(a-a.mean())/a.std(); return a
sm=lambda a,l=2.2: np.clip(a/(2*l)+.5,0,1)
# nhiễu: R mảng lớn, G vừa, B mịn
n=256; N=np.stack([sm(noise(n,3.2,1,1,8)),sm(noise(n,2.6,2,3,24)),sm(noise(n,1.6,3,8))],-1)
Image.fromarray((N*255).astype('uint8')).save(O+'nhieu.webp',quality=92,method=6)
# sóng nước: bản đồ pháp tuyến + B = vệt sáng (caustic)
h=noise(n,3.0,11,3,16); gx=np.roll(h,-1,1)-np.roll(h,1,1); gy=np.roll(h,-1,0)-np.roll(h,1,0)
a=np.abs(noise(n,3.0,12,3,10)); b=np.abs(noise(n,3.0,13,3,10)); ca=np.clip(1-np.minimum(a,b)*3.2,0,1)**2
W=np.stack([np.clip(gx*.9+.5,0,1),np.clip(gy*.9+.5,0,1),ca],-1); Image.fromarray((W*255).astype('uint8')).save(O+'song.webp',quality=92,method=6)
def tiled(size,fn,cnt,img):
    d=ImageDraw.Draw(img,'RGBA')
    for i in range(cnt):
        x,y=random.random()*size,random.random()*size; p=fn(i)
        for ox in (-size,0,size):
            for oy in (-size,0,size):
                if -60<x+ox<size+60 and -60<y+oy<size+60: p(d,x+ox,y+oy)
# cỏ: nét cọ ngắn nhiều lớp, từ tối tới sáng
S=1024; base=np.array([92,128,58]); nn=np.kron(sm(noise(256,2.8,21,2,30)),np.ones((4,4)))[...,None]
im=Image.fromarray(np.clip(base*(.72+.5*nn),0,255).astype('uint8')).filter(ImageFilter.GaussianBlur(3))
def blade(i):
    t=i/5200; L=random.uniform(9,22); an=random.gauss(-math.pi/2,.75); w=random.choice([2,3,3,4]); k=.62+.55*t+random.uniform(-.12,.12)
    c=random.choice([(96,134,58),(112,148,62),(84,126,60),(130,160,72),(104,140,54)]); c=tuple(int(max(0,min(255,v*k))) for v in c); bx=random.uniform(-4,4)
    return lambda d,x,y:d.line([(x,y),(x+math.cos(an)*L*.5+bx,y+math.sin(an)*L*.5),(x+math.cos(an)*L,y+math.sin(an)*L)],fill=c+(150,),width=w)
tiled(S,blade,5200,im)
def fl(i):
    c=random.choice([(214,206,150),(226,220,196),(196,178,92)]); r=random.uniform(1.4,2.4); return lambda d,x,y:d.ellipse([x-r,y-r,x+r,y+r],fill=c+(150,))
tiled(S,fl,150,im); im.resize((512,512),Image.LANCZOS).save(O+'co.webp',quality=88,method=6)
# đất nện: cát ấm, sỏi nhỏ, vệt mòn
nn=np.kron(sm(noise(256,3.0,31,2,24)),np.ones((4,4))); n2=sm(noise(1024,1.2,32,20)); base=np.array([206,172,122])
im=Image.fromarray(np.clip(base*(.84+.2*nn[...,None]+.12*(n2[...,None]-.5)),0,255).astype('uint8')).filter(ImageFilter.GaussianBlur(.8))
def scuff(i):
    L=random.uniform(14,60); an=random.uniform(0,6.28); c=random.choice([(176,140,94),(226,196,150)]); return lambda d,x,y:d.line([(x,y),(x+math.cos(an)*L,y+math.sin(an)*L)],fill=c+(26,),width=random.choice([3,5,8]))
tiled(S,scuff,420,im)
im=im.filter(ImageFilter.GaussianBlur(1.6))
def peb(i):
    r=random.uniform(2,6.5) if random.random()<.85 else random.uniform(7,11); e=random.uniform(.6,.95); g=random.uniform(.8,1.12); c=tuple(int(v*g) for v in random.choice([(186,170,146),(168,152,130),(200,180,148)]))
    def p(d,x,y):
        d.ellipse([x-r+1.5,y-r*e+2.5,x+r+2.5,y+r*e+3],fill=(96,70,42,90)); d.ellipse([x-r,y-r*e,x+r,y+r*e],fill=c+(235,)); d.ellipse([x-r*.7,y-r*e*.75,x+r*.25,y+r*e*.05],fill=tuple(min(255,int(v*1.13)) for v in c)+(170,))
    return p
tiled(S,peb,300,im); im.resize((512,512),Image.LANCZOS).save(O+'dat.webp',quality=88,method=6)
# cụm lá (trắng xám + alpha): lá nhọn xếp toả tròn
S=512; im=Image.new('RGBA',(S,S),(0,0,0,0)); d=ImageDraw.Draw(im)
def leaf(cx,cy,an,L,w,g):
    pts=[]; m=8
    for s in (1,-1):
        for k in range(m+1):
            t=k/m if s==1 else 1-k/m; ww=math.sin(t**.8*math.pi)*w*s; pts.append((cx+math.cos(an)*L*t-math.sin(an)*ww,cy+math.sin(an)*L*t+math.cos(an)*ww))
    v=int(g*255); d.polygon(pts,fill=(v,v,v,255)); d.line([(cx,cy),(cx+math.cos(an)*L*.9,cy+math.sin(an)*L*.9)],fill=(int(v*.82),)*3+(255,),width=2)
for lay,(n1,r0,g0) in enumerate([(46,.36,.62),(40,.30,.76),(34,.22,.88),(20,.12,.98),(12,.02,.95)]):
    for i in range(n1):
        a=i/n1*6.283+random.uniform(-.15,.15); r=S*r0*random.uniform(.55,1); leaf(S/2+math.cos(a)*r,S/2+math.sin(a)*r,a+random.uniform(-.7,.7),random.uniform(44,72),random.uniform(11,17),g0*random.uniform(.9,1.06) if g0<.95 else .98)
d.ellipse([S/2-26,S/2-26,S/2+26,S/2+26],fill=(232,232,232,255))
A=np.array(im.resize((256,256),Image.LANCZOS)).astype(float); al=A[...,3:]/255; rgb=np.where(al>.02,A[...,:3],170); A=np.concatenate([rgb,al*255],-1)
Image.fromarray(A.astype('uint8'),'RGBA').save(O+'la.webp',quality=88,method=6,exact=True)

# mặt tán lá liền mép (xám, nhân với màu cây)
S=512; im=Image.new('RGB',(S,S),(96,96,96)); lv=[]
for lay in range(5):
    g=.42+.13*lay
    def lf(i,g=g):
        an=random.uniform(0,6.283); L=random.uniform(34,56); w=random.uniform(9,14); v=int(255*g*random.uniform(.92,1.08)); v=min(255,v)
        def p(d,x,y):
            pts=[]; m=7
            for s_ in (1,-1):
                for k in range(m+1):
                    t=k/m if s_==1 else 1-k/m; ww=math.sin(t**.8*math.pi)*w*s_; pts.append((x+math.cos(an)*L*t-math.sin(an)*ww,y+math.sin(an)*L*t+math.cos(an)*ww))
            d.polygon(pts,fill=(v,v,v,255)); d.line([(x,y),(x+math.cos(an)*L*.9,y+math.sin(an)*L*.9)],fill=(int(v*.84),)*3+(255,),width=2)
        return p
    tiled(S,lf,240,im)
im.resize((256,256),Image.LANCZOS).save(O+'tan.webp',quality=86,method=6)
