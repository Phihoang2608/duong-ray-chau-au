import cv2,numpy as np,pickle,json,sys
from PIL import Image
out=pickle.load(open('lop.pkl','rb')); T=float(sys.argv[1]); S=[]
for n,(x,y,q) in out.items():
    a=q[...,3]; ys,xs=np.where(a>6); x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1; x0=max(0,x0-1);y0=max(0,y0-1); q=q[y0:y1+1,x0:x1+1].astype(np.float32)
    w,h=round(q.shape[1]*T),round(q.shape[0]*T); A=q[...,3:]/255; p=cv2.resize(np.dstack([q[...,:3]*A,A]),(w,h),interpolation=cv2.INTER_AREA); al=p[...,3:]; c=np.where(al>.004,p[...,:3]/np.maximum(al,.004),0)
    S.append((n,x+x0,y+y0,q.shape[1],q.shape[0],np.dstack([c[...,::-1],al*255]).round().clip(0,255).astype(np.uint8)))
# xếp kệ theo chiều cao
S.sort(key=lambda s:-s[5].shape[0]); W=int(sys.argv[2]); ke=[]; vt={}; Y=0
for s in S:
    h,w=s[5].shape[:2]
    for k in ke:
        if k[2]+w+2<=W and h<=k[1]: vt[s[0]]=(k[2],k[0]); k[2]+=w+2; break
    else: ke.append([Y,h,w+2]); vt[s[0]]=(0,Y); Y+=h+2
im=np.zeros((Y,W,4),np.uint8); J={}
for n,x,y,w,h,q in S: X,Yy=vt[n]; im[Yy:Yy+q.shape[0],X:X+q.shape[1]]=q; J[n]=[X,Yy,q.shape[1],q.shape[0],int(x),int(y),int(w),int(h)]
Image.fromarray(im).save('hon-loan-manh.webp',quality=int(sys.argv[3]),alpha_quality=90,method=6); print(im.shape); print(json.dumps(J,separators=(',',':'))); open('manh.json','w').write(json.dumps(J))
