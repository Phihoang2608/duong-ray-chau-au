# Đóng gói ảnh dựng sẵn thành webp cho game: python3 goi.py <thư mục do-choi> <thư mục chứa nen.png, ra/> <số bản>
# Công trình được viền trắng kiểu miếng dán để nổi khỏi nền; tàn tích thì không viền vì ít quan trọng hơn.
from PIL import Image
import numpy as np, os, sys, glob
from scipy.ndimage import distance_transform_edt, gaussian_filter
D,R,B=sys.argv[1],sys.argv[2],sys.argv[3]; PX=float(sys.argv[4]) if len(sys.argv)>4 else 52
def vien(i,rong):
    a=np.asarray(i).astype(np.float32)/255; al=a[...,3]; dac=al>.93; d=distance_transform_edt(~dac); v=np.clip(rong+.5-d,0,1)      # v: vùng thân + viền
    than=np.clip(1.5-d,0,1)*(al>.5); than=np.where(dac,1,0).astype(np.float32); than=gaussian_filter(than,.6); than=np.where(dac,np.maximum(than,.75),than)
    n=np.ones_like(a[...,:3])*np.array([1,.992,.965]); rgb=a[...,:3]; o_al=np.maximum(v,al); t=than[...,None]
    trong=rgb*t+n*(1-t); vv=v[...,None]; ra=np.where(o_al[...,None]>0,(trong*vv+rgb*al[...,None]*(1-vv))/np.maximum(o_al[...,None],1e-4),0)
    return Image.fromarray((np.dstack([np.clip(ra,0,1),o_al])*255).round().astype(np.uint8),'RGBA')
if os.path.exists(R+'nen.png'):
    n=Image.open(R+'nen.png').convert('RGB'); n.save(D+'nen-%s.webp'%B,quality=82,method=6); n.resize((2560,round(2560*n.height/n.width)),Image.LANCZOS).save(D+'nen-%s-nho.webp'%B,quality=80,method=6)
for f in glob.glob(R+'ra/*.png'):
    t=os.path.basename(f)[:-4]; i=Image.open(f).convert('RGBA'); i=i if t=='ruin' else vien(i,PX*(.2 if t=='keep' else .17)); i.save(D+'nha-%s-%s.webp'%(t,B),quality=86,alpha_quality=92,method=6)
print({os.path.basename(f):os.path.getsize(f)//1024 for f in glob.glob(D+'*-%s*'%B)})
