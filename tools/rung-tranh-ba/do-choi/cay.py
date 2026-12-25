# Cây, bụi, cỏ, sỏi: tán lá ghép từ hàng nghìn chiếc lá nhỏ, không phải quả bóng
def mong_la(s,c,k=.42):   # lá mỏng: nắng xuyên qua nên mặt khuất vẫn xanh
    s.l(c,s.b.inputs['Base Color']); s.b.inputs['Roughness'].default_value=.95; s.b.inputs['Specular IOR Level'].default_value=.06; t=s.n('BsdfTranslucent'); s.l(s.mix(.35,c,lin('#d8e860'),'MULTIPLY') if False else c,t.inputs[0]); m=s.n('MixShader'); m.inputs[0].default_value=k; s.l(s.b.outputs[0],m.inputs[1]); s.l(t.outputs[0],m.inputs[2]); o=[x for x in s.t.nodes if x.type=='OUTPUT_MATERIAL'][0]; s.l(m.outputs[0],o.inputs[0])
def la_mat(ten,toi_,sang_,mong=1):
    k=('la',ten)
    if k not in MATS:
        s=NT('la'+ten); a=s.n('Attribute',attribute_name='sac').outputs['Fac']; c=s.mix(a,lin(toi_),lin(sang_)); o=s.n('ObjectInfo'); r=o.outputs['Random']; h=s.n('HueSaturation'); s.l(c,h.inputs['Color']); s.l(s.rng(r,0,1,.472,.522,False),h.inputs['Hue']); s.l(s.rng(s.math('FRACT',s.math('MULTIPLY',r,7.3)),0,1,.80,1.16,False),h.inputs['Value']); s.l(s.rng(s.math('FRACT',s.math('MULTIPLY',r,3.7)),0,1,.86,1.12,False),h.inputs['Saturation'])
        mong_la(s,h.outputs[0]); MATS[k]=s.m
    return MATS[k]
def tan_la(C,sd,co_la=.34,mat_do=30,rong=.62,ru=0):   # C: [(tâm, bán kính)], trả về lưới lá
    r=np.random.default_rng(sd); V=[];F=[];Nn=[];A=[]; zs=[c[0][2]+c[1] for c in C]; z1=max(zs); z0=min(c[0][2]-c[1] for c in C); ct=np.mean([c[0] for c in C],0)
    for (p,q) in C:
        p=np.array(p); n=int(mat_do*q*q)
        for i in range(n):
            u=r.random()*2-1; a=r.random()*6.283; d=np.array([math.sqrt(1-u*u)*math.cos(a),math.sqrt(1-u*u)*math.sin(a),u]); 
            if d[2]<-.55: continue
            g=p+d*q*r.uniform(.84,1.08)
            if any(np.linalg.norm(g-np.array(p2))<q2*.80 for p2,q2 in C if p2 is not p and not np.allclose(p2,p)): continue
            t=np.cross(d,[0,0,1]); t=t/(np.linalg.norm(t)+1e-6); up=np.cross(t,d); an=r.uniform(-.9,.9); t2=t*math.cos(an)+up*math.sin(an); dn=-up*math.cos(an)+t*math.sin(an)+d*(.42-ru)+np.array([0,0,-ru]); dn/=np.linalg.norm(dn); L=co_la*r.uniform(.75,1.3); w=L*rong*.5; b=len(V)
            V+= [g-dn*L*.45,g+t2*w+d*.05,g+dn*L*.62,g-t2*w+d*.05]; F.append((b,b+1,b+2,b+3)); m=d*.75+(g-ct)/np.linalg.norm(g-ct+1e-6)*.5; m/=np.linalg.norm(m); Nn+= [m]*4; A+=[float(np.clip(.10+.62*(g[2]-z0)/(z1-z0)+.16*d[2]+r.normal(0,.13),0,1))]*4
    return V,F,Nn,A
def luoi_la(V,F,N,A,M,them=None):   # them: (V,F,mat) thân cây
    G=[]
    for f in F:
        p=[np.array(V[i]) for i in f[:3]]; m=np.cross(p[1]-p[0],p[2]-p[0]); G.append(f if m@np.array(N[f[0]])>=0 else f[::-1])
    F=G
    me=bpy.data.meshes.new('la'); nv=len(V); V=list(map(tuple,V)); F=list(F); k=len(F)
    if them:
        for tv,tf in them[0]: b=len(V); V+=[tuple(v) for v in tv]; F+=[tuple(i+b for i in f) for f in tf]
    me.from_pydata(V,[],F); a=me.attributes.new('sac','FLOAT','POINT'); a.data.foreach_set('value',np.array(A+[0]*(len(V)-nv),np.float32)); me.materials.append(M)
    if them: me.materials.append(them[1]); me.polygons.foreach_set('material_index',np.array([0]*k+[1]*(len(F)-k),np.int32))
    me.shade_smooth(); NN=[tuple(n) for n in N]+[(0,0,0)]*(len(V)-nv); me.normals_split_custom_set_from_vertices(NN); return me
def than(h,r0,r1,cong=0,n=7):
    V=[];F=[]; K=4
    for i in range(K):
        t=i/(K-1); 
        for k in range(n): a=2*math.pi*k/n; q=r0*(1-t)+r1*t+(r0*.5 if i==0 else 0); V.append((math.cos(a)*q+cong*t*t,math.sin(a)*q,h*t-.1))
    for i in range(K-1):
        for k in range(n): F.append((i*n+k,i*n+(k+1)%n,(i+1)*n+(k+1)%n,(i+1)*n+k))
    return V,F
def cau_nhan(C,k=.66):   # lõi tối bên trong tán, che khe hở
    o=[]
    for p,q in C:
        bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=2,radius=q*k,matrix=Matrix.Translation(p)); o.append(([tuple(v.co) for v in bm.verts],[tuple(v.index for v in f.verts) for f in bm.faces])); bm.free()
    return o
def cay_la(kieu,sd,M,la_=.50,md=62):
    r=random.Random(sd*7+kieu.__hash__()%5 if False else sd*7+len(kieu)); C=[]
    if kieu=='soi':   # sồi tròn rộng
        C=[((0,0,2.75),1.30)]+[((math.cos(a:=k*1.047+r.random()*.6)*r.uniform(.95,1.25),math.sin(a)*r.uniform(.95,1.2),r.uniform(1.85,2.5)),r.uniform(.72,1.02)) for k in range(6)]+[((r.uniform(-.5,.5),r.uniform(-.5,.5),3.5),r.uniform(.7,.9))]; th=than(2.1,.30,.2)
    elif kieu=='cao':   # dáng cao thon
        C=[((r.uniform(-.2,.2),r.uniform(-.2,.2),z),q) for z,q in ((1.7,.85),(2.5,1.0),(3.35,.92),(4.15,.68),(4.8,.42))]+[((math.cos(a)*.55,math.sin(a)*.55,2.2+k*.5),.62) for k,a in enumerate((.4,2.6,4.6))]; th=than(1.6,.2,.14)
    elif kieu=='bach':   # tán nhẹ nhiều cụm rời
        C=[((math.cos(a:=k*2.4+r.random())*q,math.sin(a)*q,1.7+k*.42),r.uniform(.55,.78)) for k,q in enumerate((.8,.85,.7,.6,.45,.15))]; th=than(3.4,.17,.08,.25)
    elif kieu=='bui':
        C=[((0,0,.42),.62),((.55,.12,.3),.45),((-.5,.18,.28),.42),((.1,-.42,.24),.38)]; th=None
    V,F,N,A=tan_la(C,sd,la_,md); nh=cau_nhan(C); 
    lo=mat('#345a2b',1); me=luoi_la(V,F,N,A,M,([*nh],lo)) if not th else None
    if th:
        me=luoi_la(V,F,N,A,M,([*nh,th],lo)); me.materials.append(go('#e4dccb' if kieu=='bach' else '#6d4a2d','z')); n=len(me.polygons); idx=np.zeros(n,np.int32); me.polygons.foreach_get('material_index',idx); idx[-len(th[1]):]=2; me.polygons.foreach_set('material_index',idx)
    return me
def cay_thong(sd,M,tang=6,cao=4.9,rong=1.45):   # thông: từng tầng cành rủ, đầu cành răng cưa
    r=np.random.default_rng(sd); V=[];F=[];N=[];A=[]
    for i in range(tang):
        t=i/(tang-1); z=.95+(cao-1.5)*t; R=rong*(1-t)**.85+.26; n=int(13-6*t); a0=r.random()*6
        for lop in (0,1):
            for k in range(n):
                a=a0+(k+lop*.5)*6.283/n+r.uniform(-.1,.1); q=R*r.uniform(.86,1.1)*(1-.22*lop); d=np.array([math.cos(a),math.sin(a),0]); s_=np.array([-d[1],d[0],0]); w=R*3.5/n; top=np.array([0,0,z+R*.62+lop*.16]); mid=d*q*.55+np.array([0,0,z+R*.20+lop*.12]); tip=d*q+np.array([0,0,z-R*.16+lop*.08]); b=len(V)
                V+= [top,mid+s_*w*.52,tip+s_*w*.20+[0,0,.05],tip+d*.10,tip-s_*w*.20+[0,0,.05],mid-s_*w*.52,mid+[0,0,.10]]; F+= [(b,b+1,b+6),(b+1,b+2,b+6),(b+2,b+3,b+6),(b+3,b+4,b+6),(b+4,b+5,b+6),(b+5,b,b+6)]; m=d*.8+np.array([0,0,.62]); m/=np.linalg.norm(m); N+=[m+s_*u for u in (0,.35,.2,0,-.2,-.35,0)]; e=float(r.normal(0,.09)); A+=[float(np.clip(x+e+.22*t,0,1)) for x in (.05,.30,.72,.85,.72,.30,.34)]
    me=luoi_la(V,F,N,A,M,([than(1.4,.24,.16)],go('#5d4028','z'))); return me
def co_mat():
    if 'co' not in MATS:
        s=NT('co'); a=s.n('Attribute',attribute_name='sac').outputs['Fac']; p=s.n('NewGeometry').outputs['Position']; b=s.noise(p,.13,3); d=s.noise(p,.5,2)
        go_=s.mix(s.rng(b,.36,.62),lin('#79a34c'),lin('#98b659')); go_=s.mix(s.math('MULTIPLY',s.rng(d,.5,.72),.5),go_,lin('#adbd63')); c=s.mix(a,s.mix(.26,go_,lin('#2f5a2c')),s.mix(.14,go_,lin('#e2e08c'))); mong_la(s,c); MATS['co']=s.m
    return MATS['co']
def rai_co(P,Z,cao,sd=5,la=6):   # gộp mọi ngọn cỏ vào một lưới; P (n,2), Z (n), cao (n)
    r=np.random.default_rng(sd); n=len(P); a=r.random((n,la))*6.283; q=r.random((n,la))*.16; h=cao[:,None]*r.uniform(.65,1.25,(n,la)); w=.045+.03*r.random((n,la)); ng=r.uniform(.4,1.05,(n,la))*h
    bx=P[:,0:1]+np.cos(a)*q; by=P[:,1:2]+np.sin(a)*q; f=a+1.5708+r.normal(0,.3,(n,la)); z=Z[:,None]*np.ones((1,la)); c,s=np.cos(f)*w,np.sin(f)*w; tx,ty=bx+np.cos(a)*ng,by+np.sin(a)*ng
    V=np.stack([np.stack([bx-c,by-s,z-.03],-1),np.stack([bx+c,by+s,z-.03],-1),np.stack([bx+(tx-bx)*.4+c*.75,by+(ty-by)*.4+s*.75,z+h*.6],-1),np.stack([tx,ty,z+h],-1),np.stack([bx+(tx-bx)*.4-c*.75,by+(ty-by)*.4-s*.75,z+h*.6],-1)],2).reshape(-1,3); m=n*la; b=np.arange(m)*5
    F=np.stack([b+4,b+3,b+2,b+1,b],-1); me=bpy.data.meshes.new('co'); me.vertices.add(len(V)); me.vertices.foreach_set('co',V.astype(np.float32).ravel()); me.loops.add(m*5); me.loops.foreach_set('vertex_index',F.astype(np.int32).ravel()); me.polygons.add(m); me.polygons.foreach_set('loop_start',(np.arange(m)*5).astype(np.int32)); me.update()
    at_=me.attributes.new('sac','FLOAT','POINT'); e=np.repeat(r.normal(0,.1,m),5); at_.data.foreach_set('value',np.clip(np.tile([0,0,.55,1,.55],m)+e,0,1).astype(np.float32)); me.shade_smooth(); me.normals_split_custom_set_from_vertices(np.tile([[.0,-.25,.97]],(len(V),1)).tolist()); me.materials.append(co_mat()); o=bpy.data.objects.new('co',me); col.objects.link(o); return o
