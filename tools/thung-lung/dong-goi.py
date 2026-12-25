# doi anh dung sang webp cho web, lam nhat bong do
import sys,glob,os  # chay: dong-goi.py <sp> <the> <ban.png hoac -> <ra>
import numpy as np
from PIL import Image
sp,the,ban,out=sys.argv[1:5]; os.makedirs(out,exist_ok=True); T=0
def save(im,n,q=86):
    global T; p=f"{out}/{n}.webp"; im.save(p,quality=q,method=6,alpha_quality=90); T+=os.path.getsize(p)
for f in sorted(glob.glob(sp+"/[ot]-*.png")):
    a=np.array(Image.open(f).convert("RGBA")).astype(float); h,w=a.shape[:2]
    sh=(a[...,:3].max(-1)<14)&(a[...,3]<252); x=np.arange(w); y=np.arange(h)
    e=np.clip(np.minimum(x,w-1-x)/34,0,1)[None,:]*np.clip(np.minimum(y,h-1-y)/20,0,1)[:,None]
    a[...,3]=np.where(sh,a[...,3]*.6*e,a[...,3]); save(Image.fromarray(a.astype("uint8")),os.path.basename(f)[:-4])
if ban!="-": save(Image.open(sp+"/be.png").convert("RGBA").resize((324,207),Image.LANCZOS),"be")
if ban!="-": save(Image.open(ban).convert("RGBA"),"ban",88)
for f in sorted(glob.glob(the+"/*.png")): save(Image.open(f).convert("RGBA").resize((420,420),Image.LANCZOS),"the-"+os.path.basename(f)[:-4],88)
print("tong KB",T//1024)
