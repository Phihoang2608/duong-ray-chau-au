# Dựng từng món rời (nhà, lâu đài, tàn tích…) nền trong suốt, có bóng đổ. python3 manh.py <px moi don vi> <mau> <thu muc ra> [ten...]
import bpy, math, sys, json, random, os
import numpy as np
from mathutils import Vector, Matrix, Euler
import bmesh
HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE); from bo_cuc import *
PX,SPP,RA=float(sys.argv[1]),int(sys.argv[2]),sys.argv[3]; TEN=sys.argv[4:]
KIEU='manh'; DEM=False; IMG=os.environ.get('IMG','/home/claude/duong-ray-chau-au/games/rung-tranh-ba/img/')
src=open(os.path.join(HERE,'ban_do.py')).read(); A=src.index('# ---- vật liệu'); B=src.index('# ---- đất'); D1=src.index('# ---- khối cơ bản'); D2=src.index('# ---- cây')
CHUNG=src[A:B]+src[D1:D2]; VAT=open(os.path.join(HERE,'vat.py')).read()
# tên: (hàm dựng, bề rộng khung, cao trên, cao dưới)
def build(t):
    e=emp((0,0,0),0,1.2)
    if t in ('sawmill','workshop','recruiter','roost'): dict(sawmill=saw,workshop=forge,recruiter=tent,roost=roost)[t](e)
    elif t.startswith('base_'): hut(e,t[5:])
    elif t=='sym':   # Cảm tình: huy hiệu tròn xanh có mặt con chuột thổi kèn
        cyl(mat('#2f8f2f',.55),(0,0,.12),1.0,.9,.3,n=36,bev=.08,par=e); cyl(mat('#2f8f2f',.55),(0,.1,.7),.2,.2,1.2,par=e); q=(math.pi/2-EL*.6,0,0); cyl(mat('#45ad35',.5),(0,0,2.35),1.62,1.62,.34,q,n=48,bev=.1,par=e); cyl(mat('#d9f5b8',.7),(0,-.12,2.42),1.36,1.36,.3,q,n=48,bev=.03,par=e); disc_img('sym.png',(0,-.27,2.52),1.33,e,q)
    elif t=='ruin': ruin(e)
    elif t=='keep': add(jmesh('keep',KW),'lau',None,(0,0,0),(0,0,math.radians(42)))
K=dict(keep=(15,10.5,5.5)); T=['sawmill','workshop','recruiter','roost','base_fox','base_rabbit','base_mouse','ruin','keep','sym']; info={}
for t in (TEN or T):
    random.seed(3); bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; col=sc.collection; exec(CHUNG); exec(VAT); build(t)
    w,up,dn=K.get(t,(10,7.6,3.6)); pl=box(mat('#d8c08a',.9),(0,0,-.05),(60,60,.1),bev=0); pl.is_shadow_catcher=True
    may(w,.9,(up-dn)/2); nen_sang(); f=os.path.join(RA,t+'.png'); xuat(f,round(w*PX),round((up+dn)*PX),SPP,True); info[t]=[w,up,dn,.9]; print('XONG',t,flush=True)
json.dump(info,open(os.path.join(RA,'info-%s.json'%(TEN[0] if TEN else 'all')),'w'))
