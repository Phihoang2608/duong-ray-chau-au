import cv2,numpy as np
im=cv2.imread('hon-loan-chim-2-gemini.png').astype(np.float32)
b,g,r=[im[...,i] for i in range(3)]
G=np.array([2,249,3],np.float32)
ex=g-np.maximum(r,b)
a=1-np.clip(ex/246,0,1); a=np.clip((a-.06)/.90,0,1)
aa=np.maximum(a,.02)[...,None]
fg=np.clip((im-(1-a[...,None])*G)/aa,0,255)
# khử ám xanh lá còn sót: g không vượt max(r,b)
fb,fgc,fr=fg[...,0],fg[...,1],fg[...,2]
m=np.maximum(fr,fb); fg[...,1]=np.minimum(fgc,m*.98+2)
# màu rìa: lan màu từ trong ra (tránh quầng)
sol=(a>.97).astype(np.uint8); 
def lan(rgb,sol,n=6):
    rgb=rgb.copy(); s=sol.astype(np.float32)
    for _ in range(n):
        k=np.ones((3,3),np.float32); w=cv2.filter2D(s,-1,k,borderType=cv2.BORDER_CONSTANT); c=cv2.filter2D(rgb*s[...,None],-1,k,borderType=cv2.BORDER_CONSTANT)
        new=(s==0)&(w>0); rgb[new]=c[new]/w[new][:,None]; s[new]=1
    return rgb,s
ext,_=lan(fg,sol,4)
mix=np.clip((a-.35)/.6,0,1)[...,None]   # điểm rìa: nghiêng về màu lan
out=np.where((sol==1)[...,None],fg,ext*(1-mix*.5)+fg*(mix*.5))
gan=cv2.dilate((a<.5).astype(np.uint8),np.ones((9,9),np.uint8))>0   # rìa sát nền: khử ánh xanh lá trên lông xanh dương
xd=gan&(out[...,0]>out[...,2]); out[...,1]=np.where(xd,np.minimum(out[...,1],.55*out[...,0]+.45*out[...,2]),out[...,1])
o=np.dstack([out,a*255]).round().clip(0,255).astype(np.uint8)
o[a==0]=0
cv2.imwrite('key.png',o)
def nen(o,c):
    A=o[...,3:]/255.; return (o[...,:3]*A+np.array(c)*(1-A)).astype(np.uint8)
v=nen(o,(60,60,200)); 
v2=nen(o,(255,255,255))
cv2.imwrite('v1.png',cv2.resize(v[640:1254,0:627],None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC)); cv2.imwrite('v2.png',v2)
