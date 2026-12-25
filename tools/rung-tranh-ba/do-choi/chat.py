# Chất liệu "vẽ tay": gỗ, đá, vải, đất… mỗi thứ một vân riêng, cạnh hơi sáng, khe hơi tối. Dùng chung cho nền và công trình.
def lin(h): h=h.lstrip('#'); return tuple(((int(h[i:i+2],16)/255)/12.92 if int(h[i:i+2],16)/255<.04045 else ((int(h[i:i+2],16)/255+.055)/1.055)**2.4) for i in (0,2,4))+(1,)
MATS={}
class NT:   # viết tắt để nối nút
    def __init__(s,name):
        s.m=bpy.data.materials.new(name); s.m.use_nodes=True; s.t=s.m.node_tree; s.b=s.t.nodes['Principled BSDF']
    def n(s,k,**kw):
        q=s.t.nodes.new('ShaderNode'+k)
        for a,v in kw.items(): setattr(q,a,v)
        return q
    def l(s,a,b): s.t.links.new(a,b)
    def put(s,sock,v):
        if hasattr(v,'node'): s.l(v,sock)
        else: sock.default_value=v
    def mix(s,f,a,b,mode='MIX'):
        q=s.n('Mix',data_type='RGBA',blend_type=mode); s.put(q.inputs[0],f); s.put(q.inputs[6],a); s.put(q.inputs[7],b); return q.outputs[2]
    def math(s,op,a,b=0,c=None):
        q=s.n('Math',operation=op); s.put(q.inputs[0],a); s.put(q.inputs[1],b)
        if c is not None: s.put(q.inputs[2],c)
        return q.outputs[0]
    def rng(s,v,a,b,c=0,d=1,sm=True):
        q=s.n('MapRange',interpolation_type='SMOOTHSTEP' if sm else 'LINEAR'); s.put(q.inputs[0],v)
        for i,x in enumerate((a,b,c,d)): q.inputs[i+1].default_value=x
        return q.outputs[0]
    def obj(s,sc=(1,1,1),rand=True):
        c=s.n('TexCoord').outputs['Object']; mp=s.n('Mapping'); s.l(c,mp.inputs[0]); mp.inputs['Scale'].default_value=sc
        if rand:
            o=s.n('ObjectInfo').outputs['Random']; k=s.math('MULTIPLY',o,37.0); s.l(k,mp.inputs['Location'])
        return mp.outputs[0]
    def noise(s,vec,sc=1,det=3,rough=.55,dist=0):
        q=s.n('TexNoise'); s.l(vec,q.inputs['Vector']); q.inputs['Scale'].default_value=sc; q.inputs['Detail'].default_value=det; q.inputs['Roughness'].default_value=rough; q.inputs['Distortion'].default_value=dist; return q.outputs[0]
    def bump(s,h,k=.3,d=.1):
        q=s.n('Bump'); q.inputs['Strength'].default_value=k; q.inputs['Distance'].default_value=d; s.l(h,q.inputs['Height']); s.l(q.outputs[0],s.b.inputs['Normal'])
    def finish(s,c,rough=.9,ao=1.0,canh=.55,sangcanh='#fff1d2',toi='#2a1c24'):
        if ao:
            a=s.n('AmbientOcclusion',samples=6); a.inputs['Distance'].default_value=ao; f=s.rng(a.outputs['AO'],.25,.92); c=s.mix(f,s.mix(.62,c,lin(toi)),c)
        if canh:
            bv=s.n('Bevel',samples=4); bv.inputs['Radius'].default_value=.055; g=s.n('NewGeometry'); d=s.n('VectorMath',operation='DOT_PRODUCT'); s.l(bv.outputs[0],d.inputs[0]); s.l(g.outputs['Normal'],d.inputs[1]); e=s.rng(d.outputs['Value'],.985,.80); c=s.mix(s.math('MULTIPLY',e,canh),c,s.mix(.45,c,lin(sangcanh)))
        s.l(c,s.b.inputs['Base Color']); s.b.inputs['Roughness'].default_value=rough; s.b.inputs['Specular IOR Level'].default_value=.18; return s.m
def _sh(h,k):   # sáng hơn / tối hơn, tối thì ngả lạnh, sáng thì ngả ấm
    c=lin(h); 
    return (min(c[0]*k*(1.03 if k>1 else .97),1),min(c[1]*k,1),min(c[2]*k*(.94 if k>1 else 1.06),1),1)
def go(h,ax='z',vet=1.0,rough=.88):   # gỗ: vân chạy dọc theo trục ax
    k=('go',h,ax,vet)
    if k not in MATS:
        s=NT('go'+h); sc={'x':(.5,7,7),'y':(7,.5,7),'z':(7,7,.5)}[ax]; v=s.obj(sc); a=s.noise(v,1,4,.6,.6); b=s.noise(s.obj((.7,.7,.7)),1,2); r=s.n('ObjectInfo').outputs['Random']
        c=s.mix(s.rng(a,.32,.68),_sh(h,.62),_sh(h,1.18)); c=s.mix(s.math('MULTIPLY',s.rng(b,.35,.7),.45),c,_sh(h,.8)); c=s.mix(s.math('MULTIPLY',r,.35),c,_sh(h,.72)); s.bump(a,.35*vet,.06); MATS[k]=s.finish(c,rough)
    return MATS[k]
def da(h,sc=1.5,mach=.5,reu=0,rough=.95):   # đá: từng viên xếp, mạch tối, lốm đốm
    k=('da',h,sc,mach,reu)
    if k not in MATS:
        s=NT('da'+h); v=s.obj((1,1,1.25)); w=s.n('TexVoronoi',feature='DISTANCE_TO_EDGE'); s.l(v,w.inputs['Vector']); w.inputs['Scale'].default_value=sc; w2=s.n('TexVoronoi'); s.l(v,w2.inputs['Vector']); w2.inputs['Scale'].default_value=sc
        sep=s.n('SeparateColor'); s.l(w2.outputs['Color'],sep.inputs[0]); nz=s.noise(v,3.2,4,.6); c=s.mix(sep.outputs[0],_sh(h,.78),_sh(h,1.2)); c=s.mix(s.math('MULTIPLY',s.rng(nz,.4,.75),.45),c,_sh(h,.68)); mc=s.rng(w.outputs[0],.015,.085)
        c=s.mix(s.math('MULTIPLY',s.math('SUBTRACT',1,mc),mach),c,_sh(h,.38))
        if reu:
            g=s.n('NewGeometry'); sx=s.n('SeparateXYZ'); s.l(g.outputs['Normal'],sx.inputs[0]); rn=s.noise(v,1.6,4,.65); f=s.math('MULTIPLY',s.rng(sx.outputs[2],.15,.75),s.rng(rn,.62-reu*.3,.72-reu*.3)); c=s.mix(f,c,s.mix(nz,lin('#5f7038'),lin('#8f9a50')))
        s.bump(s.math('ADD',s.math('MULTIPLY',mc,.8),s.math('MULTIPLY',nz,.35)),.55,.09); MATS[k]=s.finish(c,rough)
    return MATS[k]
def vai(h,rough=.97,k2=1.0):   # vải: loang màu mềm, nếp mờ
    k=('vai',h,k2)
    if k not in MATS:
        s=NT('vai'+h); a=s.noise(s.obj((1.1,1.1,.45)),1.4,3,.5,.4); b=s.noise(s.obj((26,26,26)),1,1); c=s.mix(s.rng(a,.3,.7),_sh(h,.76),_sh(h,1.14)); c=s.mix(s.math('MULTIPLY',s.rng(b,.45,.6),.16),c,_sh(h,.7)); s.bump(s.math('ADD',a,s.math('MULTIPLY',b,.12)),.25*k2,.1); s.b.inputs['Sheen Weight'].default_value=.25; MATS[k]=s.finish(c,rough,canh=.3)
    return MATS[k]
def mat(h,rough=.8,metal=0,emit=0,var=0,name=None):   # sơn trơn: chỉ loang nhẹ (kim loại, mặt phụ)
    k=('mat',h,rough,metal,emit)
    if k not in MATS:
        s=NT(h); a=s.noise(s.obj(),2.2,3); c=s.mix(s.rng(a,.3,.72),_sh(h,.78),_sh(h,1.12)); s.b.inputs['Metallic'].default_value=metal
        if emit: s.b.inputs['Emission Color'].default_value=lin(h); s.b.inputs['Emission Strength'].default_value=emit
        MATS[k]=s.finish(c,rough,canh=.5 if metal else .4); s.b.inputs['Specular IOR Level'].default_value=.5 if metal else .18
    return MATS[k]
