# Tạo ảnh game KHÔNG có chữ tiêu đề (art.jpg) từ thumb.jpg: cắt bỏ dải chữ + viền vàng
import re,os,sys
from PIL import Image
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','')
s=open(R+'index.html',encoding='utf-8').read()
ids=re.findall(r"\{ id:'([a-z0-9-]+)', title",s)
BOT={'tlmb','sam-loc','bai-tan','mau-binh','lieng','xi-to','cat-te','o-an-quan','ca-ngua','co-ganh','lo-to','xoc-dia'}
TOP={'thung-lung':.37,'tiec-sushi':.37,'bien-muoi':.37,'co-tuong':.26,'co-vay':.26,'chess':.26,'lat-7':.27,'ma-soi':.26,'nha-doc-tai':.30,'chess-3d':.23}
TOP.update(eval(os.environ.get('TOPX','{}')))
out=[]
for i in ids:
    a=R+f'games/{i}/assets/'; src=a+('thumb-16x9.jpg' if i=='da-quy' else 'thumb.jpg')
    im=Image.open(src).convert('RGB'); W,H=im.size
    if i=='bau-cua': continue
    if i in BOT: box=(0,0,W,int(H*.77))
    else:
        t=TOP.get(i,.22); m=int(W*.012); box=(m,int(H*t),W-m,H-m)
    c=im.crop(box)
    if c.width>800: c=c.resize((800,int(800*c.height/c.width)),Image.LANCZOS)
    c.save(a+'art.jpg',quality=86,optimize=False,progressive=True); out.append((i,c.size,os.path.getsize(a+'art.jpg')//1024))
print(out[:3],len(out),sum(o[2] for o in out),'KB')

# --- 12 game dùng ảnh chụp bàn chơi: chữ nằm trên dải tối phía dưới -> tô lại dải đó bằng màu nền 2 mép, giữ nguyên khổ ảnh
import numpy as np
for i in sorted(BOT):
    a=R+f'games/{i}/assets/'; im=np.asarray(Image.open(a+'thumb.jpg').convert('RGB'),dtype=np.float32); H,W,_=im.shape
    y0=int(H*.775); edge=np.concatenate([im[:, :int(W*.035)], im[:, -int(W*.035):]],axis=1).mean(axis=1)  # màu nền từng hàng
    fill=np.repeat(edge[:,None,:],W,axis=1)
    al=np.clip((np.arange(H)-y0)/(H*.05),0,1)[:,None,None]
    o=im*(1-al)+fill*al
    Image.fromarray(o.clip(0,255).astype('uint8')).save(a+'art.jpg',quality=86,progressive=True)

# --- Bầu Cua: chữ nằm giữa nền đỏ -> dựng lại nền đỏ từ dải sạch bên phải, đưa bát đĩa vào giữa
a=R+'games/bau-cua/assets/'; im=Image.open(a+'thumb.jpg').convert('RGB'); W,H=im.size
src=np.asarray(im,dtype=np.float32); o=src.copy()
x0,x1=int(W*.905),int(W*.965); yT,yB=int(H*.035),int(H*.63)
strip=src[yT:yB,x0:x1]; tile=np.concatenate([strip,strip[:,::-1]],axis=1)
L,Rr=int(W*.03),int(W*.968); reps=(Rr-L)//tile.shape[1]+2
o[yT:yB,L:Rr]=np.tile(tile,(1,reps,1))[:,:Rr-L]
bg=Image.fromarray(o.clip(0,255).astype('uint8'))
# giữ nguyên bát đĩa bên trái, chỉ thay vùng chữ bên phải
res=np.asarray(bg,dtype=np.float32); xs=int(W*.448); ramp=np.clip((np.arange(W)-xs)/(W*.028),0,1)[None,:,None]
bg=Image.fromarray((src*(1-ramp)+res*ramp).clip(0,255).astype('uint8'))
bg.save(a+'art.jpg',quality=88,progressive=True)
