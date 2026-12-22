import cv2, numpy as np, sys
src,dst,W,H=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4])
im=cv2.imread(src)
SRCW=im.shape[1]
if im.shape[1]!=W: im=cv2.resize(im,(W,H),interpolation=cv2.INTER_AREA)
# bloom: phần sáng, làm ở 1/4 cỡ
q=cv2.resize(im,(W//4,H//4),interpolation=cv2.INTER_AREA)
g=cv2.cvtColor(q,cv2.COLOR_BGR2GRAY)
mask=cv2.threshold(g,248,255,cv2.THRESH_TOZERO)[1]
br=cv2.bitwise_and(q,q,mask=cv2.threshold(mask,1,255,cv2.THRESH_BINARY)[1])
b1=cv2.GaussianBlur(br,(0,0),5); b2=cv2.GaussianBlur(br,(0,0),16)
bl=cv2.addWeighted(b1,.55,b2,.7,0)
bl=cv2.resize(bl,(W,H),interpolation=cv2.INTER_LINEAR)
im=cv2.add(im,cv2.convertScaleAbs(bl,alpha=.10))
# tối dần ra mép về màu nền đêm
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
d=np.sqrt(((xx-W/2)/(W*.66))**2+((yy-H*.52)/(H*.70))**2)
v=np.clip((d-.46)/.44,0,1); v=v*v*(3-2*v)*.34
bg=np.array([239,226,207],np.float32)  # BGR của #cfe2ef
out=im.astype(np.float32)*(1-v[...,None])+bg*v[...,None]
# ---- grade: bàn cờ giữ nét/tươi, cảnh nền giảm bão hoà ~20% và tương phản ~15% ----
out=np.clip(out,0,255)
# mặt nạ hình thoi quanh bàn cờ (tâm 1280,824 ở 2560x1600), mép mềm
f=float(sys.argv[6]); CXI=float(sys.argv[7]); CYI=float(sys.argv[8])
bx=np.maximum(np.abs(xx-CXI)/(660*f),np.abs(yy-CYI)/(620*f))
m=np.clip((1.30-bx)/.26,0,1); m=m*m*(3-2*m)   # 1 = trong bàn, 0 = cảnh nền
m3=m[...,None]
inb=(out-116.0)*1.16+116.0
outb=(out-128.0)*0.96+128.0
out=inb*m3+outb*(1-m3)
hsv=cv2.cvtColor(np.clip(out,0,255).astype(np.uint8),cv2.COLOR_BGR2HSV).astype(np.float32)
hsv[...,1]=np.clip(hsv[...,1]*(1.0*m+0.80*(1-m)),0,255)
out=cv2.cvtColor(hsv.astype(np.uint8),cv2.COLOR_HSV2BGR).astype(np.float32)
# ánh sáng tập trung vào bàn: nền hơi tối đi 7%
out=out*(1.0*m3+0.965*(1-m3))
out[...,2]=np.clip(out[...,2]*1.03+2,0,255)
out[...,0]=np.clip(out[...,0]*0.985,0,255)
out=np.clip(out,0,255)
cv2.imwrite(dst,out.astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,int(sys.argv[5]) if len(sys.argv)>5 else 84] if dst.endswith('.webp') else [cv2.IMWRITE_JPEG_QUALITY,88])
