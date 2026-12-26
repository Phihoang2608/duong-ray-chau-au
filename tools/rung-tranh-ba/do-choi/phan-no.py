# Huy hiệu Phẫn nộ của Liên minh: mặt cáo giữa khiên gỗ xanh, vũ khí xoè quạt phía sau, dải lụa xanh mang chữ. python3 phan-no.py <ra.png> <px mỗi đơn vị> <mẫu> <mat-cao.png>
import bpy, math, sys, json, random, os
import numpy as np
from mathutils import Vector, Matrix, Euler
from PIL import ImageFont
HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE); from bo_cuc import *
KIEU='manh'; IMG=''; RA,PX,SPP,MAT=sys.argv[1],float(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
random.seed(4); bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; col=sc.collection
exec(''.join(open(os.path.join(HERE,f)).read()+'\n' for f in ('chat.py','khoi.py','vat.py')))
XANH='#3fae35'; XDAM='#23701f'; H=(math.pi/2,0,0); TAM=(0,0,.75)
def goc(a,y): o=emp((TAM[0],y,TAM[2]),0,1); o.rotation_euler=(0,math.radians(a),0); return o   # a độ, 0 = thẳng lên; món dựng dọc trục z từ tâm ra
def kiem(a,y,L=4.7):
    o=goc(a,y); b=1.7; V=[(-.3,0,b),(0,-.13,b),(.3,0,b),(0,.13,b),(-.25,0,L-.5),(0,-.11,L-.5),(.25,0,L-.5),(0,.11,L-.5),(0,0,L)]
    luoi(thep(),V,[(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7),(4,5,8),(5,6,8),(6,7,8),(7,4,8)],o,goc=.2)
def chia(a,y,L=4.5):
    o=goc(a,y); cyl(go(GO3,'z'),(0,0,L/2-.4),.14,.13,L-.8,par=o,n=14); box(sat(),(0,0,L-.85),(1.3,.22,.22),bev=.06,par=o)
    for k in (-.56,0,.56): cyl(sat(),(k,0,L-.4),.09,.08,.85,par=o,n=10,bev=0); cyl(thep(),(k,0,L+.24),.08,.005,.45,par=o,n=10,bev=0)
def duoc(a,y,L=3.9):
    o=goc(a,y); cyl(go(GO3,'z'),(0,0,L/2-.4),.17,.17,L-.8,par=o,n=14); cyl(go(GO2),(0,0,L-.55),.25,.38,.7,par=o,n=14); cyl(sat(),(0,0,L-.3),.41,.41,.14,par=o,n=16)
    q=emp((0,0,L-.2),0,1,o); q.rotation_euler=(0,-math.radians(a)*.85,0)
    for (r,h,m,k,yy) in ((.52,1.8,'#ff4d06',1.0,.06),(.38,1.25,'#ff9a12',1.25,-.2),(.22,.78,'#ffe27a',1.5,-.36)):
        P=[(0,.0),(.75,.14),(1,.34),(.78,.58),(.36,.8),(0,1)]; V=[];F=[]; n=14
        for (w,t) in P:
            for i in range(n): b=2*math.pi*i/n; V.append((math.cos(b)*r*max(w,.02)+math.sin(t*4.4)*.13,yy+math.sin(b)*r*.6*max(w,.02),h*t))
        for j in range(len(P)-1):
            for i in range(n): F.append((j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i))
        luoi(mat(m,.7,0,k),V,F,q,goc=2)
def co_rach(a,y,L=4.6,d=1):   # cờ xanh đuôi rách bay ra ngoài
    o=goc(a,y); cyl(go(GO3,'z'),(0,0,L/2),.12,.11,L,par=o,n=14); cyl(vang(),(0,0,L+.2),.17,.01,.42,par=o,n=8,bev=0)
    n=18; m=8; V=[];F=[]
    for i in range(n+1):
        t=i/n
        for j in range(m+1):
            u=j/m; x=d*(.08+2.3*t*(1-.20*abs(math.sin(u*math.pi*2.5))*(t>.8))); V.append((x,-.05+math.sin(t*6+u)*.17*t,L-.1-1.75*u-.34*t+math.sin(t*5)*.10))
    for i in range(n):
        for j in range(m): q=i*(m+1)+j; F.append((q,q+1,q+m+2,q+m+1))
    luoi(vai(XANH),V,F,o,goc=2)
co_rach(-62,1.6,4.3,-1); co_rach(62,1.6,4.3,1); chia(-42,1.2); chia(42,1.2); duoc(-22,.9,3.6); duoc(22,.9,3.6); kiem(0,1.4,4.9)
# khiên tròn gỗ xanh viền thép
cyl(sat(),(0,.35,TAM[2]),2.55,2.55,.5,H,n=64,bev=.1); cyl(go(XDAM,'z'),(0,.12,TAM[2]),2.3,2.3,.5,H,n=64,bev=.05)
for i in range(16): b=i/16*2*math.pi; ball(vang(),(math.cos(b)*2.42,.06,TAM[2]+math.sin(b)*2.42),.12)
# mặt cáo
im=bpy.data.images.load(MAT); W0,H0=im.size; m=bpy.data.materials.new('mat'); m.use_nodes=True; t=m.node_tree; b=t.nodes['Principled BSDF']; x=t.nodes.new('ShaderNodeTexImage'); x.image=im
t.links.new(x.outputs[0],b.inputs['Base Color']); t.links.new(x.outputs[0],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=.55; b.inputs['Roughness'].default_value=1; b.inputs['Specular IOR Level'].default_value=0; t.links.new(x.outputs[1],b.inputs['Alpha'])
w=5.35; h=w*H0/W0; me=bpy.data.meshes.new('m'); z0=TAM[2]+.22; me.from_pydata([(-w/2,-.75,z0-h/2),(w/2,-.75,z0-h/2),(w/2,-.75,z0+h/2),(-w/2,-.75,z0+h/2)],[],[(0,1,2,3)]); u=me.uv_layers.new()
for i,c in enumerate(((0,0),(1,0),(1,1),(0,1))): u.data[i].uv=c
me.materials.append(m); col.objects.link(bpy.data.objects.new('m',me))
# dải lụa uốn vòm
R=15.; ZB=-1.72; f=lambda x:ZB-x*x/(2*R)
def dai(x0,x1,hh,y,M,cat=0,dz=0):
    n=30; V=[];F=[]
    for i in range(n+1):
        t=i/n; q=x0+(x1-x0)*t
        for s in (-1,0,1):
            xx=q
            if cat and i==n and s==0: xx=q-(1 if x1>x0 else -1)*.55
            V.append((xx,y,f(q)+dz+s*hh/2))
    for i in range(n):
        for j in range(2): q=i*3+j; F.append((q,q+1,q+4,q+3))
    o=luoi(M,V,F,None,goc=2); k=o.modifiers.new('d','SOLIDIFY'); k.thickness=.16; return o
for s in (-1,1):
    dai(s*3.9,s*5.75,1.5,-.35,vai(XDAM),1,-.42)
    luoi(vai('#123f10'),[(s*3.92,-.36,f(3.92)-.42-.75),(s*4.58,-.95,f(4.58)-.98),(s*3.92,-.95,f(3.92)-.98)],[(0,1,2)],None,goc=2)
dai(-4.6,4.6,2.0,-1.1,vai(XANH)); 
for d in (.86,-.86): dai(-4.59,4.59,.07,-1.2,mat('#f3cf5a',.5,.3),0,d)
# chữ nổi
FP='/usr/share/fonts/opentype/inter/Inter-BlackItalic.otf'; fo=bpy.data.fonts.load(FP); T='PHẪN NỘ!'; S=1.95; pf=ImageFont.truetype(FP,1000); W=[pf.getlength(T[:i])/1000 for i in range(len(T)+1)]; k=S*.86; tot=W[-1]*k
def chu(M,day,off,y):
    for i,c in enumerate(T):
        if c==' ': continue
        xx=-tot/2+(W[i]+W[i+1])/2*k; cu=bpy.data.curves.new('t','FONT'); cu.body=c; cu.font=fo; cu.size=S; cu.align_x='CENTER'; cu.extrude=day; cu.offset=off; cu.bevel_depth=.02; cu.bevel_resolution=2; cu.materials.append(M)
        o=bpy.data.objects.new('t',cu); o.location=(xx,y,f(xx)-.70); o.rotation_euler=(math.pi/2,math.atan(xx/R),0); col.objects.link(o)
chu(mat('#0f3a0d',.8),.10,.055,-1.42); chu(mat('#fff6d8',.55,0,.25),.12,0,-1.62)
W1,H1=12.2,9.9; c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.ortho_scale=W1; q=bpy.data.objects.new('c',c); q.location=(0,-60,.85); q.rotation_euler=(math.pi/2,0,0); col.objects.link(q); sc.camera=q
nen_sang(1.05); xuat(RA,round(W1*PX),round(H1*PX),SPP,True)
