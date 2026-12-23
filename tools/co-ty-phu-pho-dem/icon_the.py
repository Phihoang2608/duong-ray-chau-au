from PIL import Image,ImageFilter,ImageEnhance
import os
G='/home/claude/duong-ray-chau-au/games/co-ty-phu/assets'
os.makedirs(G+'/ic',exist_ok=True); os.makedirs(G+'/faces',exist_ok=True)
tot=0
for i,n in enumerate(['meo','cho','tho','gau','cao','gautruc','hamster','canhcut']):
    im=Image.open(f'/tmp/face/f_{n}.png').convert('RGBA').resize((192,192),Image.LANCZOS); im.save(f'{G}/faces/{n}.webp',quality=90); tot+=os.path.getsize(f'{G}/faces/{n}.webp')
    for l in ['t',0,1,2,3,4,5]:
        im=Image.open(f'/tmp/face/i{i}_{l}.png').convert('RGBA'); b=im.getchannel('A').point(lambda v:255 if v>20 else 0).getbbox(); assert b[0]>0 and b[1]>0 and b[2]<512 and b[3]<512,(l,b); im=im.crop(b); al=im.getchannel('A'); im=ImageEnhance.Color(im.convert('RGB')).enhance(1.5).convert('RGBA'); im.putalpha(al)
        im.thumbnail((104,104),Image.LANCZOS); o=Image.new('RGBA',(im.width+8,im.height+8)); o.paste(im,(4,4)); a=o.getchannel('A').filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(.6)); e=Image.new('RGBA',o.size,(255,248,232,255)); e.putalpha(a); e.alpha_composite(o)
        f=f'{G}/ic/c{i}_{l}.webp'; e.save(f,quality=88); tot+=os.path.getsize(f)
R='/home/claude/duong-ray-chau-au/brand/rank/'
for k in range(1,13):
    im=Image.open(R+f'k{k}.webp').convert('RGBA'); im=im.crop(im.getchannel('A').getbbox()); im.thumbnail((72,72),Image.LANCZOS); im.save(R+f'm{k}.webp',quality=88); tot+=os.path.getsize(R+f'm{k}.webp')
print(tot//1024,'KB')
o=Image.new('RGB',(1100,620),(74,22,32)); 
for i in range(8):
    x=10
    for l in ['t',0,1,2,3,4,5]:
        im=Image.open(f'{G}/ic/c{i}_{l}.webp'); 
        if i<4: o.paste(im,(x+(i%2)*550-0 if 0 else x,i*118+4),im)
        s=im.copy(); s.thumbnail((17,17)); o.paste(s,(x//5+560+(i%2)*200,20+i*30),s); x+=78
for k in range(12):
    im=Image.open(R+f'm{k+1}.webp'); o.paste(im,(560+(k%6)*80,300+(k//6)*90),im); s=im.copy(); s.thumbnail((17,17)); o.paste(s,(560+k*25,500),s)
o.save('/tmp/icons.png')
