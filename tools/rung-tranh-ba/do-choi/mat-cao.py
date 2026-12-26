# mặt cáo hùng hồn: phóng to mặt cáo có sẵn của Phi, hạ mí mắt, đậm lông mày
from PIL import Image,ImageDraw,ImageFilter
import numpy as np
a=Image.open('/home/claude/wt-546/games/rung-tranh-ba/img/bang-cut-fox.webp').convert('RGBA'); K=8; W,H=a.size
b=a.resize((W*K,H*K),Image.BICUBIC); al=b.split()[3]; rgb=b.convert('RGB').filter(ImageFilter.GaussianBlur(2.2)).filter(ImageFilter.UnsharpMask(9,120,2))
s=K/3   # toạ độ đo trên ảnh 600x453
def lop(ve,mo):
    m=Image.new('L',rgb.size,0); ve(ImageDraw.Draw(m)); return m.filter(ImageFilter.GaussianBlur(mo))
P=lambda L:[(x*s,y*s) for x,y in L]
g=lambda t:tuple(int(v) for v in np.array(rgb.crop(tuple(int(v*s) for v in t))).reshape(-1,3).mean(0))
da=(226,116,30)
for k in (0,1):
    f=(lambda L:P(L)) if k==0 else (lambda L:P([(596-x,y) for x,y in L]))
    # xoá lông mày cũ, mí mắt che chếch xuống phía mũi
    mi=lop(lambda d:d.polygon(f([(160,232),(262,232),(268,262),(252,291),(214,272),(172,268),(158,262)]),fill=255),13)
    rgb.paste(Image.new('RGB',rgb.size,da),(0,0),mi)
    v=lop(lambda d:d.line(f([(170,268),(212,273),(250,291)]),fill=170,width=int(4*s),joint='curve'),3); rgb.paste(Image.new('RGB',rgb.size,(120,48,12)),(0,0),v)
    lm=lop(lambda d:d.polygon(f([(158,240),(172,226),(206,232),(240,250),(266,276),(262,287),(250,284),(222,264),(190,252),(166,250)]),fill=255),2.2); rgb.paste(Image.new('RGB',rgb.size,(74,30,10)),(0,0),lm)
rgb.putalpha(al.filter(ImageFilter.GaussianBlur(11)).point(lambda v:max(0,min(255,int((v-118)*8))))); o=rgb.resize((1000,int(1000*H/W)),Image.LANCZOS); o.save('/root/w/vk/mat-cao.png')
q=Image.new('RGB',(1000,760),(63,140,60)); q.paste(o,(0,0),o); q.save('/root/w/va/mat.png')
