# Dong goi thu phang: the-*.webp (la bai) va t-*.webp (dung tren ban, khung 2.4x3.2, chan o tam o).  python goi-phang.py <anh> <ra>
import sys,glob,os
from PIL import Image
T=0
for f in sorted(glob.glob(sys.argv[1]+'/*.png')):
    n=os.path.basename(f)[:-4]; im=Image.open(f).convert('RGBA'); im=im.crop(im.getchannel('A').point(lambda v:255 if v>20 else 0).getbbox()); w,h=im.size
    def dat(W,H,mw,mh,y):
        k=min(mw/w,mh/h); q=im.resize((round(w*k),round(h*k)),Image.LANCZOS); S=Image.new('RGBA',(W,H),(0,0,0,0)); S.paste(q,((W-q.width)//2,round(y-q.height))); return S
    for S,p in((dat(360,360,310,310,345),'the-'),(dat(288,384,128,124,384-114+28),'t-')): p=f'{sys.argv[2]}/{p}{n}.webp'; S.save(p,quality=90,method=6); T+=os.path.getsize(p)
print('KB',T//1024)
