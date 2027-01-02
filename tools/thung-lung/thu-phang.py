# Dung thu kieu phang: mau nhat, hai sac do, khong bong, khong phan chieu.  python thu-phang.py <ra> <ten...>
import sys,os,colorsys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import lib
from lib import *
C={}
def nhat(h):
    h=h.lstrip('#'); r,g,b=(int(h[i:i+2],16)/255 for i in(0,2,4)); a,l,s=colorsys.rgb_to_hls(r,g,b)
    r,g,b=colorsys.hls_to_rgb(a,min(.985,l*.86+.13 if l>.2 else l+.07),s*.62); return tuple(v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4 for v in(r,g,b))
def mat(h,*a,**k):
    try:
        if h in C: C[h].name; return C[h]
    except ReferenceError: pass
    m=D.materials.new('p'); m.use_nodes=True; n=m.node_tree.nodes; n.clear(); L=m.node_tree.links.new
    g=n.new('ShaderNodeNewGeometry'); d=n.new('ShaderNodeVectorMath'); d.operation='DOT_PRODUCT'; d.inputs[1].default_value=(-.45,-.45,.77); L(g.outputs['Normal'],d.inputs[0])
    r=n.new('ShaderNodeValToRGB'); r.color_ramp.interpolation='CONSTANT'; c=nhat(h); e=r.color_ramp.elements; e[0].color=tuple(v*.66 for v in c)+(1,); e[1].position=.12; e[1].color=c+(1,); L(d.outputs['Value'],r.inputs[0])
    x=n.new('ShaderNodeEmission'); o=n.new('ShaderNodeOutputMaterial'); L(r.outputs[0],x.inputs[0]); L(x.outputs[0],o.inputs[0]); C[h]=m; return m
lib.mat=mat
import thu; thu.m=mat; thu.mat=mat
out=sys.argv[1]
for n in sys.argv[2:]:
    reset(480,480,20); s=bpy.context.scene; s.cycles.use_denoising=False
    thu.dat(getattr(thu,n),0,0,0,1,{"ocsen":-1.0}.get(n,-.12)); cam((-1.6 if n!='boica' else 2.6,-6.2,2.3),(0.05,0,1.05),ortho=3.1); render(f'{out}/{n}.png')
