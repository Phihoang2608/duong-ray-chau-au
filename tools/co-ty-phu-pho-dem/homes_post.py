import cv2, numpy as np, os
os.makedirs('out/h3',exist_ok=True)
W,H,ax,ay=640,960,320,784
for c in range(int(__import__("os").environ.get("NC","8"))):
    for l in range(6):
        im=cv2.imread(f'out/homes/c{c}_l{l}.png',cv2.IMREAD_UNCHANGED).astype(np.float32)
        sh=np.zeros((H,W),np.float32)
        r=(30,16) if l==0 else (150,84) if l<5 else (176,96)
        cv2.ellipse(sh,(ax+(10 if l else 4),ay+6),r,0,0,360,1.0,-1,cv2.LINE_AA)
        sh=cv2.GaussianBlur(sh,(0,0),14)*.14
        a=im[...,3]/255.
        oa=a+sh*(1-a)
        rgb=np.where(oa[...,None]>0,(im[...,:3]*a[...,None]+np.array([30,12,8],np.float32)*(sh*(1-a))[...,None])/np.maximum(oa[...,None],1e-4),0)
        hsv=cv2.cvtColor(rgb.clip(0,255).astype(np.uint8),cv2.COLOR_BGR2HSV).astype(np.float32); hsv[...,1]=np.clip(hsv[...,1]*1.45,0,255); rgb=cv2.cvtColor(hsv.astype(np.uint8),cv2.COLOR_HSV2BGR).astype(np.float32)
        out=np.dstack([rgb,oa*255]).clip(0,255).astype(np.uint8)
        cv2.imwrite(f'out/h3/c{c}_l{l}.webp',out,[cv2.IMWRITE_WEBP_QUALITY,88])
