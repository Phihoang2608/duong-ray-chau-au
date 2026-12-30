# Dựng ảnh bìa: python3 bia.py <file.png> [rộng] [cao] [số mẫu]
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
import thu
from thu import dat
out=sys.argv[1]; W=int(sys.argv[2]) if len(sys.argv)>2 else 1200; H=int(sys.argv[3]) if len(sys.argv)>3 else 630; SM=int(sys.argv[4]) if len(sys.argv)>4 else 64
reset(W,H,SM); S3=math.sqrt(3); P=lambda c,r:(c*1.62,-(r+(.5 if c%2 else 0))*S3*1.06)
bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.05)); fin(bpy.context.object,mat('#8fd06a',.7,0),False)
F={(-4,0):'gg',(-3,0):'ggg',(-2,0):'nnv',(-1,0):'nv',(0,0):'ggg',(1,0):'gg',(2,0):'nnv',(3,0):'yyy',(4,0):'nv',
   (-4,1):'nnv',(-3,1):'b',(-2,1):'g',(-1,1):'yy',(0,1):'b',(1,1):'ggg',(2,1):'nr',(3,1):'yy',(4,1):'nnv',
   (-4,2):'y',(-3,2):'b',(-2,2):'nr',(-1,2):'b',(0,2):'nnv',(1,2):'b',(2,2):'b',(3,2):'y',(4,2):'gg',
   (-3,3):'nnv',(-2,3):'b',(-1,3):'yyy',(0,3):'gr',(1,3):'nv',(2,3):'b',(3,3):'nr'}
TK={(-3,3):('gau',.25),(-2,3):('rong',.15),(-1,3):('trau',-.3),(0,3):('cao',.1),(1,3):('saola',-.1),(2,3):('ruavang',-.25),(3,3):('meo',-.3),(1,1):('de',-.3),(-2,1):('lac',.25),(3,2):('ga',-.3),(-4,2):('chuot',.3)}
for (c,r),st in F.items():
    x,y=P(c,r); cyl((x,y,.0),.985,.12,mat('#fbeecb',.6,.1),v=6,bev=.05,rot=(0,0,math.pi/6),smooth=False); z=.08; tk=TK.get((c,r))
    for i,t in enumerate(st): z=disc(t,x,y,z,pat=i==len(st)-1)
    if tk: dat(getattr(thu,tk[0]),x,y,z,.62,tk[1]); continue
    if st[-1]=='v' and len(st)>1: canopy(x,y,z-.02)
    if st[-1]=='r': house(x,y,z)
    if st[-1]=='g' and len(st)>1: peak(x,y,z-.02,.95)
random.seed(7)
for i in range(26):
    a=random.uniform(-13,13); b=random.uniform(2.0,7.5); s=random.uniform(.8,1.5)
    cyl((a,b,.2*s),.12*s,.5*s,mat('#8a5230'),v=16,bev=.01); canopy(a,b,.4*s,s)
for a,b,s in [(-9,10,4.2),(-4.6,12,3.3),(5.5,12,3.8),(10,10,4.4),(1,14,2.6)]: peak(a,b,0,s)
for a,b,r in [(-13,14,5),(0,19,6),(13,15,6),(-6,18,5),(7,19,5)]: ball((a,b,-1.2),(r,r*.7,r*.55),mat('#a9dd86',.8,0))
cam((0,-17.6,5.4),(0,-17.6+10*math.cos(math.radians(10.5)),5.4-10*math.sin(math.radians(10.5))),lens=32)
render(out)
