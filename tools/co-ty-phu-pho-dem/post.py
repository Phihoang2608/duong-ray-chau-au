import cv2, numpy as np, sys
src,dst,W,H=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4])
im=cv2.imread(src)
if im.shape[1]!=W: im=cv2.resize(im,(W,H),interpolation=cv2.INTER_AREA)
# bloom: phần sáng, làm ở 1/4 cỡ
q=cv2.resize(im,(W//4,H//4),interpolation=cv2.INTER_AREA)
g=cv2.cvtColor(q,cv2.COLOR_BGR2GRAY)
mask=cv2.threshold(g,248,255,cv2.THRESH_TOZERO)[1]
br=cv2.bitwise_and(q,q,mask=cv2.threshold(mask,1,255,cv2.THRESH_BINARY)[1])
b1=cv2.GaussianBlur(br,(0,0),5); b2=cv2.GaussianBlur(br,(0,0),16)
bl=cv2.addWeighted(b1,.55,b2,.7,0)
bl=cv2.resize(bl,(W,H),interpolation=cv2.INTER_LINEAR)
im=cv2.add(im,cv2.convertScaleAbs(bl,alpha=.22))
# tối dần ra mép về màu nền đêm
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
d=np.sqrt(((xx-W/2)/(W*.62))**2+((yy-H*.52)/(H*.66))**2)
v=np.clip((d-.46)/.44,0,1); v=v*v*(3-2*v)*.34
bg=np.array([245,239,234],np.float32)  # BGR của #eaeff5 (trắng sáng)
out=im.astype(np.float32)*(1-v[...,None])+bg*v[...,None]
cv2.imwrite(dst,out.astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,int(sys.argv[5]) if len(sys.argv)>5 else 84] if dst.endswith('.webp') else [cv2.IMWRITE_JPEG_QUALITY,88])
