import cv2, numpy as np, os
os.makedirs('out/h3',exist_ok=True)
W,H,ax,ay=320,480,160,392
for c in range(6):
    for l in range(6):
        im=cv2.imread(f'out/homes/c{c}_l{l}.png',cv2.IMREAD_UNCHANGED).astype(np.float32)
        sh=np.zeros((H,W),np.float32)
        r=(26,13) if l==0 else (84,46) if l<5 else (100,54)
        cv2.ellipse(sh,(ax+(8 if l else 4),ay+4),r,0,0,360,1.0,-1,cv2.LINE_AA)
        sh=cv2.GaussianBlur(sh,(0,0),9)*.5
        a=im[...,3]/255.
        oa=a+sh*(1-a)
        rgb=np.where(oa[...,None]>0,(im[...,:3]*a[...,None]+np.array([30,12,8],np.float32)*(sh*(1-a))[...,None])/np.maximum(oa[...,None],1e-4),0)
        hsv=cv2.cvtColor(rgb.clip(0,255).astype(np.uint8),cv2.COLOR_BGR2HSV).astype(np.float32); hsv[...,1]=np.clip(hsv[...,1]*1.45,0,255); rgb=cv2.cvtColor(hsv.astype(np.uint8),cv2.COLOR_HSV2BGR).astype(np.float32)
        out=np.dstack([rgb,oa*255]).clip(0,255).astype(np.uint8)
        cv2.imwrite(f'out/h3/c{c}_l{l}.webp',out,[cv2.IMWRITE_WEBP_QUALITY,88])
row=[]
for l in range(6):
    im=cv2.imread(f'out/h3/c{(l*2)%6}_l{l}.webp',cv2.IMREAD_UNCHANGED); a=im[...,3:]/255.; bg=np.full(im[...,:3].shape,(200,232,246),np.float32); row.append((im[...,:3]*a+bg*(1-a)).astype(np.uint8))
cv2.imwrite('out/homes_prev.jpg',np.hstack(row))
