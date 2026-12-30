# Cây búa trơn cho cảnh chế tạo: đầu búa bên trái, cán sang phải. python3 bua.py <ra.png> <px mỗi đơn vị> <mẫu>
import bpy, math, sys, json, random, os
import numpy as np
from mathutils import Vector, Matrix, Euler
HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE); from bo_cuc import *
KIEU='manh'; IMG=''; RA,PX,SPP=sys.argv[1],float(sys.argv[2]),int(sys.argv[3])
random.seed(4); bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; col=sc.collection
exec(''.join(open(os.path.join(HERE,f)).read()+'\n' for f in ('chat.py','khoi.py','vat.py')))
def tron_mau(h):   # một màu phẳng, không vân
    m=bpy.data.materials.new(h); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=lin(h); b.inputs['Roughness'].default_value=.55; b.inputs['Specular IOR Level'].default_value=.35; return m
def khoi2d(M,P,day,bo=.12,par=None):   # một khối trơn: hình phẳng đùn dày, bo tròn cạnh
    cu=bpy.data.curves.new('k','CURVE'); cu.dimensions='2D'; cu.fill_mode='BOTH'; sp=cu.splines.new('POLY'); sp.points.add(len(P)-1)
    for i,(x,z) in enumerate(P): sp.points[i].co=(x,z,0,1)
    sp.use_cyclic_u=True; cu.extrude=day/2; cu.bevel_depth=bo; cu.bevel_resolution=5; cu.offset=-bo; cu.materials.append(M); o=bpy.data.objects.new('k',cu); o.rotation_euler=(math.pi/2,0,0); o.parent=par; col.objects.link(o); return o
def tron(P,r=.16,n=6):   # bo tròn các góc
    R=[]; m=len(P)
    for i in range(m):
        a,b,c=(Vector(P[(i+k)%m]) for k in (-1,0,1)); u=(a-b); v=(c-b); q=min(r,u.length*.45,v.length*.45); s=b+u.normalized()*q; e=b+v.normalized()*q
        for k in range(n+1): t=k/n; R.append(tuple(s*(1-t)**2+b*2*t*(1-t)+e*t*t))
    return R
e=emp((0,0,0),0,1); e.rotation_euler=(.12,0,0)
cyl(tron_mau('#7d5533'),(1.75,0,.05),.2,.2,4.1,rot=(0,math.pi/2,0),par=e,n=24,bev=.12)
khoi2d(tron_mau('#9aa5b2'),tron([(-1.0,.92),(.3,.92),(.3,-.82),(-1.0,-.82)],.24),.7,.09,e)
W,H=5.4,2.6; c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.ortho_scale=W; q=bpy.data.objects.new('c',c); q.location=(1.4,-60,.05); q.rotation_euler=(math.pi/2,0,0); col.objects.link(q); sc.camera=q
nen_sang(1.05); xuat(RA,round(W*PX),round(H*PX),SPP,True)
