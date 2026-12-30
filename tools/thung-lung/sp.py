import sys;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from lib import *
import thu
EL=math.radians(55); SE,CE=math.sin(EL),math.cos(EL); PX=120
def view(w,h,below,cx=0):
    s=bpy.context.scene; s.render.resolution_x=round(w*PX); s.render.resolution_y=round(h*PX)
    z=(h/2-below)/CE; t=Vector((cx,0,z)); cam(tuple(t+Vector((0,-CE*30,SE*30))),tuple(t),ortho=max(w,h))
def catcher(z=0):
    bpy.ops.mesh.primitive_plane_add(size=30,location=(0,0,z)); bpy.context.object.is_shadow_catcher=True
ST=dict(b='b',g1='g',g2='gg',g3='ggg',n1='n',n2='nn',t1='v',t2='nv',t3='nnv',y1='y',y2='yy',y3='yyy',rn='nr',rg='gr',r1='r')
def stack(k,flat):
    z=0; st=ST[k]
    for i,t in enumerate(st): z=disc(t,0,0,z,.8,i==len(st)-1)
    if flat: return
    if k in('t2','t3'): canopy(0,0,z-.02,1.05)
    if k in('rn','rg'): house(0,0,z)
    if k in('g2','g3'): peak(0,0,z-.02,.85 if k=='g2' else 1.05)
def bang_choi():
    OFF=[1,.5,0,.5,1]; NN=[4,5,6,5,4]; S3=math.sqrt(3); P=lambda c,r:((c-2)*1.62,-(r+OFF[c]-2.5)*S3*1.06)
    def slab(k,z,h,m_,bev,pts):
        for _ in range(4): pts=[q for a,b in zip(pts,pts[1:]+pts[:1]) for q in ((.82*a[0]+.18*b[0],.82*a[1]+.18*b[1]),(.18*a[0]+.82*b[0],.18*a[1]+.82*b[1]))] if _==0 else [q for a,b in zip(pts,pts[1:]+pts[:1]) for q in ((.75*a[0]+.25*b[0],.75*a[1]+.25*b[1]),(.25*a[0]+.75*b[0],.25*a[1]+.75*b[1]))]
        me=D.meshes.new('s'); n=len(pts); v=[(x*k,y*k,z) for x,y in pts]+[(x*k,y*k,z+h) for x,y in pts]
        me.from_pydata(v,[],[list(range(n)),[i+n for i in range(n)]]+[[i,(i+1)%n,(i+1)%n+n,i+n] for i in range(n)]); o=D.objects.new('s',me); bpy.context.scene.collection.objects.link(o)
        import bmesh; bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
        bm.to_mesh(me); bm.free(); fin(o,m_,True,bev,4)
    pts=[(-1.5,6.05),(1.5,6.05),(4.66,4.7),(4.66,-4.6),(1.5,-6.05),(-1.5,-6.05),(-4.66,-4.6),(-4.66,4.7)]
    slab(1,-.6,.56,mat('#b97a42',.45,.2),.14,pts); slab(.955,-.22,.24,mat('#8fd06a',.7,0),.08,pts)
    for c in range(5):
        for r in range(NN[c]):
            x,y=P(c,r); e=(c,r) in((0,0),(4,3)); cyl((x,y,.03),.985,.1,mat('#cdeafb' if e else '#fbeecb',.6,.1),v=6,bev=.05,rot=(0,0,math.pi/6),smooth=False)
            if e: 
                for dy in(-.3,0,.3):
                    w=math.sqrt(.4-dy*dy); tube([(x-w+2*w*i/24,y+dy+.06*math.sin(i/24*2*w*7),.085) for i in range(25)],.03,mat('#7cc4ee',.3))
    x,y=P(0,0)
    for (a,b,s) in [(-.6,1.5,.95),(.25,1.8,.7),(-1.05,1.05,.55)]: peak(x+a,y+b,0,s)
    w=mat('#58b6f2',.15); tube([(x-.3,y+1.35,.12),(x-.15,y+1.05,.07),(x,y+.85,.05)],.2,w)
    x,y=P(4,3); tube([(x+.1,y-.85,.04),(x+.25,y-1.15,.04),(x+.2,y-1.5,.03)],.22,w,[1,1.2,1.5])
    for (a,b,s) in [(3.3,4.25,.6),(3.9,3.85,.45),(-3.3,-4.75,.55),(-2.7,-5.05,.42),(2.0,5.1,.48)]: cyl((a,b,.2),.09,.4,mat('#8a5230'),v=16,bev=.01); canopy(a,b,.35,s)
    random.seed(4)
    for (cx,cy) in [(4.12,1.84),(-4.12,0),(4.12,-.92+.92),(-4.12,-1.84),(1.9,-5.1),(-1.9,5.1)]:
        for i in range(3):
            a,b=cx+random.uniform(-.06,.06),cy+(i-1)*.2; c=mat(['#ffffff','#ffb3d0','#ffe27a'][i%3],.5,0)
            for k in range(5): ball((a+.07*math.cos(k*1.257),b+.07*math.sin(k*1.257),.06),(.05,.05,.03),c)
            ball((a,b,.08),.04,mat('#f2a21f',.5,0))
def be():
    for j in range(8): cyl((0,-.98+j*.28,0),.15,3.3,mat(['#d9b565','#cfa850'][j%2],.45,.2),v=20,bev=.03,rot=(0,math.pi/2,0))
    for sx in (-1.25,1.25): box((sx,0,.15),(.12,2.35,.08),mat('#8a5230',.5),.03)
out=sys.argv[1]
for a in sys.argv[2:]:
    if a=='bang':
        reset(10,10,56); bang_choi(); view(9.5,11.2,5.55); render(f'{out}/ban.png'); continue
    if a=='be': reset(10,10,40); be(); view(3.6,2.3,1.1); render(f'{out}/be.png'); continue
    reset(10,10,28); su=[o for o in D.objects if o.type=='LIGHT'][0]; su.rotation_euler=(math.radians(20),math.radians(11),0); su.data.angle=.35; su.data.energy=2.9
    if a[0]=='@': catcher(); thu.dat(getattr(thu,a[1:]),0,0,0,.58,0 if a!='@boica' else .3); view(2.4,3.2,.95); render(f'{out}/t-{a[1:]}.png')
    else: catcher(); k=a.rstrip('_'); stack(k,a.endswith('_')); view(2.4,3.2,.95); render(f'{out}/o-{a}.png')
