from PIL import Image,ImageDraw,ImageFilter,ImageChops
S=512; b=Image.open('/home/claude/wt-bang/games/rung-tranh-ba/img/nv-bird-2.webp').convert('RGBA'); k=S/180
P=Image.new('RGBA',(180*4,180*4)); B=b.resize((b.width*4,b.height*4),Image.LANCZOS); P.paste(B,(-56*4,-4*4+14*4),B); P=P.resize((S,S),Image.LANCZOS).filter(ImageFilter.UnsharpMask(3,70,2))
# bỏ phần giáo, tay cầm lọt ở mép
NEN=[('#a9d3f5','#2b62ad')]*4   # nền xanh của phe Chim cho cả bốn, khác nhau ở áo choàng, mũ và đồ cầm
def trong(a,c0,c1):
    g=Image.new('RGB',(S,S)); d=ImageDraw.Draw(g); h=lambda c:[int(c[i:i+2],16) for i in (1,3,5)]; A,B=h(c0),h(c1)
    for i in range(300,0,-3): t=(i/300)**1.4; d.ellipse([256-i*1.2,215-i*1.2,256+i*1.2,215+i*1.2],fill=tuple(round(A[j]+(B[j]-A[j])*t) for j in range(3)))
    return g.convert('RGBA')
out=[]
for i in range(4):
    n=Image.new('RGBA',(S,S),NEN[i][1]); n=Image.alpha_composite(n,trong(None,*NEN[i])); o=lambda l:Image.open(f'/root/w/tl/{i}-{l}.png').convert('RGBA').resize((S,S),Image.LANCZOS)
    def bong(a,dy=8,m=9,al=90): z=Image.new('RGBA',(S,S),(20,10,0,0)); z.putalpha(ImageChops.offset(a.getchannel('A'),0,dy).filter(ImageFilter.GaussianBlur(m)).point(lambda v:v*al//255)); return z
    s,t=o('sau'),o('truoc')
    for l in (bong(s),s,bong(P),P,bong(t,6,6,110),t): n=Image.alpha_composite(n,l)
    m=Image.new('L',(S*2,S*2),0); ImageDraw.Draw(m).ellipse([6,6,S*2-6,S*2-6],fill=255); n.putalpha(m.resize((S,S),Image.LANCZOS)); d=Image.new('RGBA',(S*2,S*2)); dd=ImageDraw.Draw(d); dd.ellipse([8,8,S*2-8,S*2-8],outline='#ffffff',width=34); dd.ellipse([4,4,S*2-4,S*2-4],outline='#3a2412',width=10); n=Image.alpha_composite(n,d.resize((S,S),Image.LANCZOS)); n.resize((256,256),Image.LANCZOS).save(f'/root/w/tl/av{i}.png'); out.append(n)
W=Image.new('RGB',(1560,520),'#e9dfc6')
for i,n in enumerate(out): W.paste(n.resize((380,380),Image.LANCZOS),(i*388+4,4),n.resize((380,380),Image.LANCZOS)); q=n.resize((60,60),Image.LANCZOS); W.paste(q,(i*388+160,420),q)
W.save('/root/w/b.png')
