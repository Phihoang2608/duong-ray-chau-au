# Búa rèn đồ chơi cho cảnh chế tạo: đầu búa bên trái, cán sang phải. python3 bua.py <ra.png> <px mỗi đơn vị> <mẫu>
import bpy, math, sys, json, random, os
import numpy as np
from mathutils import Vector, Matrix, Euler
HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE); from bo_cuc import *
KIEU='manh'; IMG=''; RA,PX,SPP=sys.argv[1],float(sys.argv[2]),int(sys.argv[3])
random.seed(4); bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; col=sc.collection
exec(''.join(open(os.path.join(HERE,f)).read()+'\n' for f in ('chat.py','khoi.py','vat.py')))
o=emp((0,0,0),0,1); o.rotation_euler=(.34,0,.22)
cyl(go(GO3,'x'),(1.75,0,.1),.2,.17,4.3,rot=(0,math.pi/2,0),par=o,n=18,bev=.03)
for x in (2.75,3.0,3.25,3.5): cyl(da('#8a3b22',.9,.05),(x,0,.1),.225,.225,.2,rot=(0,math.pi/2,0),par=o,n=18)
cyl(vang(),(3.86,0,.1),.26,.26,.16,rot=(0,math.pi/2,0),par=o,n=18)
box(sat(),(-.35,0,.1),(.95,.95,1.0),bev=.12,par=o)
cyl(thep(),(-.35,0,-.62),.6,.52,.55,par=o,n=28,bev=.08); cyl(vang(),(-.35,0,-.36),.55,.55,.12,par=o,n=28)
cyl(thep(),(-.35,0,.78),.44,.52,.45,par=o,n=28,bev=.08); cyl(vang(),(-.35,0,.58),.52,.52,.1,par=o,n=28)
W,H=5.6,3.2; c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.ortho_scale=W; q=bpy.data.objects.new('c',c); q.location=(1.45,-60,.25); q.rotation_euler=(math.pi/2,0,0); col.objects.link(q); sc.camera=q
nen_sang(1.05); xuat(RA,round(W*PX),round(H*PX),SPP,True)
