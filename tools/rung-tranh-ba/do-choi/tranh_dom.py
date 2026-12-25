# bỏ nhãn chữ trên tranh Thống trị (chữ đã ghi ở dưới lá): vá bằng mảng rừng ngay phía trên, mép mềm
from PIL import Image, ImageDraw, ImageFilter
G='/home/claude/duong-ray-chau-au/games/rung-tranh-ba/img/'
for s,x0,x1,dy in [('bird',60,298,-46),('fox',60,298,-52),('mouse',52,304,-50),('rabbit',60,294,-52)]:
    i=Image.open(G+'bai-dom-%s.webp'%s).convert('RGB'); a=i.crop((4,91,356,346)); W,H=a.size   # chỉ phần tranh
    y0,y1=302-91,346-91; m=Image.new('L',a.size,0); ImageDraw.Draw(m).rounded_rectangle((x0-4,y0+2,x1-4,H+12),18,fill=255); m=m.filter(ImageFilter.GaussianBlur(3))
    p=Image.new('RGB',a.size); p.paste(a,(0,-dy)); m2=Image.new('L',a.size,0); ImageDraw.Draw(m2).rounded_rectangle((x0-8,y0-2,x1,H+12),18,fill=255); m2=m2.filter(ImageFilter.GaussianBlur(2.2))
    a.paste(p,(0,0),m2); a.save('/root/w/dom-%s.png'%s)
o=Image.new('RGB',(1430,260))
for k,s in enumerate(['bird','fox','mouse','rabbit']): o.paste(Image.open('/root/w/dom-%s.png'%s),(k*358,0))
o.save('/root/w/x.png')
for s in ['bird','fox','mouse','rabbit']: Image.open('/root/w/dom-%s.png'%s).crop((2,3,350,230)).save(G+'tranh-dom-%s.webp'%s,quality=88,method=6)
