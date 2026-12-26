# Hàng vũ khí nổi dậy thò lên sau bảng Phẫn nộ của Liên minh: chĩa, đuốc, giáo, cờ xanh, rìu, kiếm. python3 vu-khi.py <ra.png> <px mỗi đơn vị> <mẫu>
import bpy, math, sys, json, random, os
import numpy as np
from mathutils import Vector, Matrix, Euler
HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE); from bo_cuc import *
KIEU='manh'; IMG=''; RA,PX,SPP=sys.argv[1],float(sys.argv[2]),int(sys.argv[3])
random.seed(4); bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; col=sc.collection
exec(''.join(open(os.path.join(HERE,f)).read()+'\n' for f in ('chat.py','khoi.py','vat.py')))
XANH='#3fae35'
def can(x,ng,cao,dai=6.2,r=.13):   # cán gỗ: gốc ở z=-2, đầu ở z=cao
    o=emp((x,0,-2),0,1); o.rotation_euler=(0,ng,0); L=cao+2; cyl(go(GO3,'z'),(0,0,L/2),r,r*.92,L,par=o,n=12,bev=0)
    for z in (L-.55,L-.35): cyl(da('#d9b98a',.9,.05),(0,0,z),r*1.28,r*1.28,.14,par=o,n=12)
    return o,L
def chia(x,ng,cao):
    o,L=can(x,ng,cao); box(sat(),(0,0,L+.05),(1.35,.2,.2),bev=.06,par=o)
    for k in (-.58,0,.58): cyl(sat(),(k,0,L+.6),.085,.075,1.1,par=o,n=10,bev=0); cyl(thep(),(k,0,L+1.36),.075,.005,.45,par=o,n=10,bev=0)
def duoc(x,ng,cao):
    o,L=can(x,ng,cao,r=.17); cyl(go(GO2),(0,0,L+.12),.24,.36,.7,par=o,n=14); cyl(sat(),(0,0,L+.36),.39,.39,.13,par=o,n=16)
    for (r,h,m,k,y) in ((.46,1.75,'#ff5a08',1.0,.06),(.34,1.25,'#ff9d14',1.25,-.16),(.2,.8,'#ffe27a',1.5,-.32)):
        P=[(0,.0),(.75,.16),(1,.38),(.72,.62),(.34,.82),(0,1)]; V=[];F=[]; n=14
        for (q,t) in P:
            for i in range(n): a=2*math.pi*i/n; V.append((math.cos(a)*r*max(q,.02)+math.sin(t*4)*.10,y+math.sin(a)*r*.6*max(q,.02),L+.42+h*t))
        for j in range(len(P)-1):
            for i in range(n): F.append((j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i))
        luoi(mat(m,.7,0,k),V,F,o,goc=2)
def giao(x,ng,cao):
    o,L=can(x,ng,cao); b=cyl(thep(),(0,0,L+.55),.3,.005,1.25,par=o,n=4,bev=0); b.scale=(1,.35,1); buom(o,(0,-.12,L-.55),.42,.75,XANH)
def riu(x,ng,cao):
    o,L=can(x,ng,cao,r=.15); V=[]; pr=[(-.1,.38),(-.62,.62),(-.98,.72),(-1.08,.1),(-.98,-.52),(-.62,-.38),(-.1,-.2)]
    for y in (-.1,.1): V+=[(a,y*(1 if a>-.7 else .25),L-.25+b) for a,b in pr]
    n=len(pr); luoi(thep(),V,[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)],o,goc=.4); box(sat(),(.06,0,L-.16),(.5,.34,.62),bev=.05,par=o)
def kiem(x,ng,cao):
    o=emp((x,0,-2),0,1); o.rotation_euler=(0,ng,0); L=cao+2; V=[(-.26,0,1.5),(0,-.09,1.5),(.26,0,1.5),(0,.09,1.5),(-.2,0,L),(0,-.07,L),(.2,0,L),(0,.07,L),(0,0,L+.55)]
    luoi(thep(),V,[(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7),(4,5,8),(5,6,8),(6,7,8),(7,4,8)],o,goc=.2)
def la_co(x,ng,cao):
    o,L=can(x,ng,cao); co(o,(0,0,L-1.9),2.0,2.6,XANH,cao=1.45)
chia(-6.0,-.26,2.9); kiem(-4.5,-.16,3.0); duoc(-3.0,-.10,2.7); la_co(-1.5,-.04,4.0); riu(1.95,.05,3.1); duoc(3.5,.12,2.8); giao(4.9,.17,3.0); chia(6.2,.27,2.8)
W,H=17.5,8.2; c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.ortho_scale=W; o=bpy.data.objects.new('c',c); o.location=(0,-60,H/2-1.6); o.rotation_euler=(math.pi/2,0,0); col.objects.link(o); sc.camera=o
nen_sang(1.05); xuat(RA,round(W*PX),round(H*PX),SPP,True)
