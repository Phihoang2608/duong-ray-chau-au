# Đóng gói ảnh dựng sẵn thành webp cho game: python3 goi.py <thư mục do-choi> <thư mục chứa nen.png, nuoc.png, ra/> <số bản> <px mỗi ô bản vẽ lúc dựng nhà>
# Công trình không còn viền trắng: chỉ nét sẫm rất mảnh ở mép để tách khỏi nền đất.
from PIL import Image
import numpy as np, os, sys, glob
from scipy.ndimage import distance_transform_edt, gaussian_filter
D,R,B,PX=sys.argv[1],sys.argv[2],sys.argv[3],float(sys.argv[4])
def net(i,rong=1.3,dam=.42):
    a=np.array(i).astype(np.float32)/255; al=a[...,3]; pm=a[...,:3]*al[...,None]; w=np.maximum(gaussian_filter(al,2.2),1e-3)[...,None]; mo=gaussian_filter(pm,(2.2,2.2,0))/w; L=a[...,:3]+(a[...,:3]-mo)*.55; L=(L-.42)*1.07+.43; a[...,:3]=np.where((al>.93)[...,None],np.clip(L,0,1),a[...,:3])   # nét hơn, tương phản hơn một chút để còn rõ khi thu nhỏ
    d=distance_transform_edt(~(al>.93)); v=np.clip(rong+.5-d,0,1)*dam; than=np.where(al>.93,al,0); ngoai=np.maximum(al,v)
    k=np.where(al>.93,1,np.where(ngoai>0,al*(1-v)/np.maximum(ngoai,1e-4),0))[...,None]; rgb=a[...,:3]*k+np.array([.13,.08,.05])*(1-k); return Image.fromarray((np.dstack([np.clip(rgb,0,1),ngoai])*255).round().astype(np.uint8),'RGBA')
def tan(i):   # bóng đổ tan dần ở mép ảnh, không bị cắt thẳng
    a=np.array(i).astype(np.float32); h,w=a.shape[:2]; m=np.minimum; r=np.clip(m(m(np.arange(w),w-1-np.arange(w))[None,:],m(np.arange(h),h-1-np.arange(h))[:,None])/(w*.12),0,1); al=a[...,3]; a[...,3]=np.where(al>235,al,al*r); return Image.fromarray(a.round().astype(np.uint8),'RGBA')
if os.path.exists(R+'nen.png'):
    n=Image.open(R+'nen.png').convert('RGB'); n.save(D+'nen-%s.webp'%B,quality=80,method=6); n.resize((2560,round(2560*n.height/n.width)),Image.LANCZOS).save(D+'nen-%s-nho.webp'%B,quality=78,method=6)
for f in glob.glob(R+'ra/*.png'):
    t=os.path.basename(f)[:-4]
    i=net(tan(Image.open(f).convert('RGBA'))); i.save(D+'nha-%s-%s.webp'%(t,B),quality=86,alpha_quality=90,method=6)
    a=np.asarray(i)[...,3]>230; y,x=np.where(a); c=i.crop((x.min()-2,y.min()-2,x.max()+3,y.max()+3)); al=np.asarray(c).copy(); al[...,3]=np.where(al[...,3]>200,al[...,3],0); c=Image.fromarray(al,'RGBA'); s=max(c.size); q=Image.new('RGBA',(s,s)); q.alpha_composite(c,((s-c.width)//2,(s-c.height)//2)); q.resize((160,160),Image.LANCZOS).save(D+'nut-%s-%s.webp'%(t,B),quality=86,method=6)   # hình nhỏ cho nút và bảng
print({os.path.basename(f):os.path.getsize(f)//1024 for f in sorted(glob.glob(D+'*-%s*'%B))})
