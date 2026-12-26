# Huy hiệu Phẫn nộ: tách nền xanh dương khỏi ảnh của chủ web, đặt chữ cong theo dải ruy băng. python3 phan-no.py <anh-goc.png> <ra.webp>
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
a=Image.open(sys.argv[1]).convert('RGB'); W,H=a.size; k=W/1254; x=np.array(a).astype(float)/255; r,g,b=x[...,0],x[...,1],x[...,2]
m=np.maximum(r,g); al=np.clip(1-(b-m-.06)/.80,0,1); al=np.where(al>.93,1,al); al=np.where(al<.06,0,al)
c=np.stack([r,g,b],-1); n=np.maximum(al,.02)[...,None]; c=np.clip((c-(1-al)[...,None]*np.array([0,0,1.]))/n,0,1); c[...,2]=np.minimum(c[...,2],np.maximum(c[...,0],c[...,1]))   # bỏ ám xanh ở mép
im=Image.fromarray((np.dstack([c,al])*255).round().astype('uint8'),'RGBA')
FP='/usr/share/fonts/opentype/inter/InterDisplay-Black.otf'; T='PHẪN NỘ!'; S=4; sz=118*k; f=ImageFont.truetype(FP,int(sz*S)); adv=[f.getlength(T[:i])/S*1.02 for i in range(len(T)+1)]; tot=adv[-1]; X0=627*k
def y(q): return (978-42*((q-X0)/(300*k))**2)*k
lop=Image.new('L',(W,H),0)
for i,ch in enumerate(T):
    if ch==' ': continue
    q=X0-tot/2+(adv[i]+adv[i+1])/2; d=np.degrees(np.arctan(-2*42*(q-X0)/(300*300*k))); o=Image.new('L',(int(sz*2*S),)*2,0); p=sz*S; ImageDraw.Draw(o).text((p,p+sz*S*.365),ch,font=f,fill=255,anchor='ms')
    o=o.rotate(-d,Image.BICUBIC).resize((int(sz*2),)*2,Image.LANCZOS); t=Image.new('L',(W,H),0); t.paste(o,(round(q-sz),round(y(q)-sz))); lop=Image.fromarray(np.maximum(np.array(lop),np.array(t)))
L=np.array(lop)/255.; ngoai=lop
for _ in range(max(1,round(3*k))): ngoai=ngoai.filter(ImageFilter.MaxFilter(3))
ngoai=ngoai.filter(ImageFilter.GaussianBlur(.8)); bong=Image.new('L',(W,H),0); bong.paste(ngoai,(0,round(6*k))); vien=np.maximum(np.array(ngoai),np.array(bong))/255.
P=np.array(im).astype(float); yy=np.mgrid[0:H,0:W][0]; t=np.clip((yy/k-915)/120,0,1)[...,None]; mau=np.array([255,253,240])*(1-t)+np.array([255,226,150])*t
rgb=P[...,:3]*(1-vien[...,None])+np.array([18,78,14])*vien[...,None]; rgb=rgb*(1-L[...,None])+mau*L[...,None]; P[...,:3]=rgb; P[...,3]=np.maximum(P[...,3],vien*255)
o=Image.fromarray(P.round().astype('uint8'),'RGBA'); o=o.crop(o.getbbox()); o=o.resize((900,round(900*o.height/o.width)),Image.LANCZOS); o.save(sys.argv[2],quality=90,method=6); print(o.size)
