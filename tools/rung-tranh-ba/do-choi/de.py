# Cái đe nhìn thẳng cho cảnh chế tạo, đi cùng bua.py. python3 de.py <ra.png> <px mỗi đơn vị> <mẫu>
import bpy, math, sys, json, random, os
import numpy as np
from mathutils import Vector, Matrix, Euler
HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE); from bo_cuc import *
KIEU='manh'; IMG=''; RA,PX,SPP=sys.argv[1],float(sys.argv[2]),int(sys.argv[3])
random.seed(4); bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; col=sc.collection
exec(''.join(open(os.path.join(HERE,f)).read()+'\n' for f in ('chat.py','khoi.py','vat.py')))
D=mat('#565e6b',.42,.7); D2=mat('#b9c3ce',.34,.8); e=emp((0,0,0),0,1); e.rotation_euler=(.30,0,0)
cyl(go(GO2,'z'),(.15,.1,-.62),1.5,1.42,1.1,par=e,n=28,bev=.05); cyl(mat('#d9873a',.6),(.15,.1,-.5),1.53,1.51,.22,par=e,n=32)
box(D,(.15,0,.18),(2.5,1.5,.4),bev=.1,par=e); box(D,(.15,0,.48),(1.8,1.15,.3),bev=.1,par=e); box(D,(.15,0,.86),(1.15,.9,.6),bev=.1,par=e)
box(D,(.35,0,1.4),(2.5,1.25,.62),bev=.12,par=e); box(D2,(.39,0,1.74),(2.5,1.28,.15),bev=.05,par=e); cyl(D,(-1.47,0,1.46),.5,.05,1.45,(0,-math.pi/2-.10,0),par=e,n=26,bev=.03)
box(mat('#ff6a12',.6,0,.9),(.1,-.25,1.9),(1.15,.36,.18),bev=.04,par=e)
W,H=4.6,3.7; c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.ortho_scale=W; q=bpy.data.objects.new('c',c); q.location=(-.25,-60,.42); q.rotation_euler=(math.pi/2,0,0); col.objects.link(q); sc.camera=q
nen_sang(1.05); xuat(RA,round(W*PX),round(H*PX),SPP,True)
