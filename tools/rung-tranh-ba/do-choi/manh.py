# Dựng từng món rời nền trong suốt, có bóng đổ. python3 manh.py <px moi don vi> <mau> <thu muc ra> [ten...]
import bpy, math, sys, json, random, os
import numpy as np
from mathutils import Vector, Matrix, Euler
HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE); from bo_cuc import *
PX,SPP,RA=float(sys.argv[1]),int(sys.argv[2]),sys.argv[3]; TEN=sys.argv[4:]; KIEU='manh'; IMG=os.environ.get('IMG','/home/claude/duong-ray-chau-au/games/rung-tranh-ba/img/')
SRC=''.join(open(os.path.join(HERE,f)).read()+'\n' for f in ('chat.py','khoi.py','cay.py','vat.py','o.py'))
CAO=dict(sawm=1.12)   # nâng thêm chiều cao cho món thấp
def build(t):
    e=emp((0,0,0),0,1.2)
    if t in ('sawmill','workshop','recruiter','roost','ruin') or t.startswith('base_'): e.scale=(1.2*.82,1.2*.82,1.2*.82*CAO.get(t[:4],1))
    if t.startswith('base_'): hut(e,t[5:])
    elif t=='o': o_trong(e)
    elif t=='keep': e.scale=(.86,)*3; e.rotation_euler=(0,0,math.radians(10)); keep(e)
    elif t.startswith('keep-'): e.scale=(.86,)*3; e.rotation_euler=(0,0,math.radians(GOCK[t[5:]])); keep(e,math.radians(GOCK[t[5:]]))   # pháo đài đặt ở bốn góc: cổng quay vào ô đất
    else: dict(sawmill=saw,workshop=forge,recruiter=tent,roost=roost,sym=bien_sym,ruin=ruin)[t](e)
GOCK=dict(t=float(os.environ.get('GT',48)),p=-float(os.environ.get('GP',48)))   # t: pháo đài bên trái ô đất, p: bên phải
K=dict(keep=(14,10.5,4.5),**{'keep-t':(14,10.5,4.5),'keep-p':(14,10.5,4.5)}); T=['sawmill','workshop','recruiter','roost','base_fox','base_rabbit','base_mouse','ruin','keep','sym']   # bề rộng khung, cao trên, cao dưới: khớp KHUNG trong ban.js
for t in (TEN or T):
    random.seed(3); bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; col=sc.collection; exec(SRC); build(t)
    w,up,dn=K.get(t,(9,6.6,2.6) if t!='sym' else (8,5.2,2.6)); me=bpy.data.meshes.new('s'); me.from_pydata([(-30,-30,0),(30,-30,0),(30,30,0),(-30,30,0)],[],[(0,1,2,3)]); pl=bpy.data.objects.new('s',me); col.objects.link(pl); pl.is_shadow_catcher=True
    if os.environ.get('SOI'):
        for a,b in (((-1.75,-1.45),(1.75,-1.45)),((1.75,-1.45),(1.75,1.45)),((1.75,1.45),(-1.75,1.45)),((-1.75,1.45),(-1.75,-1.45))): pass
    may(w,1.3 if w==9 else .9,(up-dn)/2); nen_sang(); xuat(os.path.join(RA,t+'.png'),round(w*PX),round((up+dn)*PX),SPP,True); print('XONG',t,flush=True)
