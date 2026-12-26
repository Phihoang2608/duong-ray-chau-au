#!/usr/bin/env python3
"""Biến 5 ảnh gạch của Phi (vẽ bằng Gemini, để ở goc/0..4.webp) thành gạch trong game: cắt nền, làm rõ cạnh vát, chỉnh hoa văn, tạo ô chưa lát.
Ra: games/gach-bong/assets/g0..4.webp, m0..4.webp và lon/0..4.webp (bản to để dựng bìa). Chạy: python3 tools/gach-bong/gemini.py"""
import os, cv2, numpy as np
from PIL import Image
D=os.path.dirname(os.path.abspath(__file__)); O=D+'/../../games/gach-bong/assets/'; os.makedirs(D+'/lon',exist_ok=True)
N,B=800,72                                              # cỡ ra, bề rộng cạnh vát
TO=[1.0,1.15,1.17,1.0,1.0]                              # phóng to hoa văn cho 5 viên đều nhau
NHAT=[('#f6e3dc','#eec3c6'),('#f7ecd0','#ecd79c'),('#e2eedd','#bcdcc0'),('#dde9ec','#b5d1e6'),('#e8e0ec','#cdbbe4')]   # hoa văn chìm khoảng 25% độ đậm
rgb=lambda h:np.array([int(h[k:k+2],16) for k in (1,3,5)],np.float32)
def cat(a):                                             # tìm mép viên gạch trên nền trắng
    m=(a.max(2).astype(int)-a.min(2))>60; y=np.where(m.mean(1)>.5)[0]; x=np.where(m.mean(0)>.5)[0]; return a[y[0]:y[-1]+1,x[0]:x[-1]+1]
yy,xx=np.mgrid[0:N,0:N].astype(np.float32)
for i in range(5):
    a=cat(np.asarray(Image.open(f'{D}/goc/{i}.webp').convert('RGB'))); a=cv2.resize(a,(N,N),interpolation=cv2.INTER_AREA)
    lo,hi=62,N-62                                       # mép trong của khung vàng
    if TO[i]>1:
        f=a[lo:hi,lo:hi]; n=hi-lo; M=cv2.getRotationMatrix2D((n/2,n/2-(4 if i==1 else 0)),0,TO[i]); a=a.copy(); a[lo:hi,lo:hi]=cv2.warpAffine(f,M,(n,n),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    c=a.astype(np.float32)
    if i==0:                                            # cánh sen trắng hơn cho nổi trên nền hồng
        mx,mn=c.max(2),c.min(2); s=(mx-mn)/np.maximum(mx,1); vang=(c[...,1]-c[...,2])>18; k=np.clip((.8-s)/.32,0,1)*(~vang); k[:lo+4]=0; k[:,:lo+4]=0; k[hi-4:]=0; k[:,hi-4:]=0
        k=cv2.GaussianBlur(k.astype(np.float32),(0,0),1.2); c+= (255-c)*(k*.62)[...,None]
    # hoa văn = chỗ khác màu nền; dùng làm bóng hình cho ô chưa lát
    f=c[lo+6:hi-6,lo+6:hi-6]; bg=np.median(np.concatenate([f[60:-60,4:40].reshape(-1,3),f[60:-60,-40:-4].reshape(-1,3)]) if i!=3 else f[:40,300:].reshape(-1,3),axis=0)
    d=np.abs(cv2.GaussianBlur(f,(0,0),3)-bg).sum(2); m=(d>[120,150,150,150,130][i]).astype(np.uint8); m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((13,13))); m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((9,9)))
    if i!=3:                                            # lấp kín bên trong, gọt răng cưa
        m[:70,:]=0 if i==2 else m[:70,:]; cs,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); m=np.zeros_like(m); cv2.drawContours(m,[max(cs,key=cv2.contourArea)],-1,1,-1); m=(cv2.GaussianBlur(m.astype(np.float32),(0,0),6)>.5).astype(np.uint8)
    if i!=3:                                            # hoa văn đối xứng: lấy ý kiến đa số của 8 hướng lật để xoá chỗ sứt
        L=[m,m[::-1],m[:,::-1],m[::-1,::-1]]; L+=[] if i==4 else [z.T for z in L]; m=(cv2.GaussianBlur(np.mean(L,axis=0).astype(np.float32),(0,0),2)>.5).astype(np.uint8)
    n,lab,st,_=cv2.connectedComponentsWithStats(m); h,w=m.shape
    keep=[k for k in range(1,n) if (st[k,2]>w*.8 if i==3 else st[k,4]>h*w*.08)]; m=np.isin(lab,keep).astype(np.float32); m=np.pad(m,lo+6)
    # nới cạnh vát từ ~49 lên 72 điểm rồi đánh sáng tối bốn mặt
    v=48.; t=np.arange(N,dtype=np.float32); q=np.where(t<B,t*v/B,np.where(t>=N-B,N-(N-t)*v/B,v+(t-B)*(N-2*v)/(N-2*B))).astype(np.float32); mapx,mapy=np.meshgrid(q,q)
    c=cv2.remap(c,mapx,mapy,cv2.INTER_LINEAR); g=np.minimum(np.minimum(xx,yy),np.minimum(N-1-xx,N-1-yy)); vat=g<B-1
    tren=vat&(yy==g); trai=vat&(xx==g)&~tren; duoi=vat&((N-1-yy)==g)&~tren&~trai; phai=vat&~tren&~trai&~duoi
    c[tren]+=(255-c[tren])*.46; c[trai]+=(255-c[trai])*.24; c[phai]*=.7; c[duoi]*=.5
    vien=(g<5)|((g>=B-4)&(g<B)); c[vien]*=.55
    r=np.clip(c,0,255).astype(np.uint8); im=Image.fromarray(r)
    im.resize((400,400),Image.LANCZOS).save(f'{D}/lon/{i}.webp',quality=92); im.resize((176,176),Image.LANCZOS).save(O+f'g{i}.webp',quality=92,method=6)
    p,z=map(rgb,NHAT[i]); m=cv2.GaussianBlur(m,(0,0),1.5)[...,None]*.85; e=p*(1-m)+z*m; k=(g>44)&(g<56); e[k]=e[k]*.6+z*.4
    Image.fromarray(e.astype(np.uint8)).resize((128,128),Image.LANCZOS).save(O+f'm{i}.webp',quality=90,method=6)
