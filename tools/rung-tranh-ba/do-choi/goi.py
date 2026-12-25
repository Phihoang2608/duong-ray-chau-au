# đóng gói ảnh dựng sẵn thành webp cho game
from PIL import Image
import os,sys,glob
D=sys.argv[1]; R=sys.argv[2] if len(sys.argv)>2 else './'
if os.path.exists(R+'nen.png'):
    n=Image.open(R+'nen.png').convert('RGB'); n.save(D+'nen-1.webp',quality=82,method=6); n.resize((2560,round(2560*n.height/n.width)),Image.LANCZOS).save(D+'nen-1-nho.webp',quality=80,method=6)
for f in glob.glob(R+'ra/*.png'):
    t=os.path.basename(f)[:-4]; i=Image.open(f).convert('RGBA'); i.save(D+'nha-%s-1.webp'%t,quality=86,alpha_quality=90,method=6)
print({os.path.basename(f):os.path.getsize(f)//1024 for f in glob.glob(D+'*')})
