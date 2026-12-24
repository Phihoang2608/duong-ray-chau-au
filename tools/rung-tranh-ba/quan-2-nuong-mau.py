# B2: trải lại ảnh màu gọn cho mô hình đã giảm mặt, rồi "nướng" màu từ mô hình gốc sang
import numpy as np, json, sys, xatlas; from PIL import Image; from scipy.spatial import cKDTree; from scipy.ndimage import distance_transform_edt, gaussian_filter
D=sys.argv[1]+'/'; T=int(sys.argv[2]); f=lambda n,t,c: np.fromfile(D+n,t).reshape(-1,c)
m=json.load(open(D+'m.json')); tex=np.fromfile(D+'tex.raw','u1').reshape(m['h'],m['w'],3).astype('f4')
op,ou,on,oi=f('opos','f4',3),f('ouv','f4',2),f('onor','f4',3),f('oidx','u4',3); P,N,hi=f('P','f4',3),f('N','f4',3),f('hi','u4',3)
used,inv=np.unique(hi,return_inverse=True); hp,hn=P[used],N[used]; hf=inv.reshape(-1,3).astype('u4')
at=xatlas.Atlas(); at.add_mesh(hp,hf,hn); co=xatlas.ChartOptions(); co.max_iterations=2; co.normal_deviation_weight=1.2; co.max_cost=4; po=xatlas.PackOptions(); po.resolution=T; po.padding=4; po.bilinear=True; at.generate(co,po)
vm,fi,uv=at[0]; W,H=at.width,at.height
r=np.random.default_rng(1); tri=op[oi]; A=np.linalg.norm(np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0]),axis=1); K=1600000; ti=r.choice(len(oi),K,p=A/A.sum()); a,b=r.random(K),r.random(K); s=a+b>1; a[s],b[s]=1-a[s],1-b[s]; w=np.stack([1-a-b,a,b],1).astype('f4')
sp=(op[oi[ti]]*w[...,None]).sum(1); sn=(on[oi[ti]]*w[...,None]).sum(1); su=(ou[oi[ti]]*w[...,None]).sum(1)%1
def tap(u):
    x=u[:,0]*m['w']-.5; y=u[:,1]*m['h']-.5; x0=np.floor(x).astype(int); y0=np.floor(y).astype(int); fx=(x-x0)[:,None]; fy=(y-y0)[:,None]; g=lambda X,Y: tex[np.clip(Y,0,m['h']-1),np.clip(X,0,m['w']-1)]
    return (g(x0,y0)*(1-fx)+g(x0+1,y0)*fx)*(1-fy)+(g(x0,y0+1)*(1-fx)+g(x0+1,y0+1)*fx)*fy
sc=tap(su); S=np.ptp(op,axis=0).max(); kn=.035*S; tr=cKDTree(np.hstack([sp,sn*kn]))
px=[];q=[];qn=[]; X=uv*[W,H]; vp,vn=hp[vm],hn[vm]
for t in fi:
    p=X[t]; lo=np.floor(p.min(0)-1).astype(int); up=np.ceil(p.max(0)+1).astype(int); gx,gy=np.meshgrid(np.arange(max(0,lo[0]),min(W,up[0])),np.arange(max(0,lo[1]),min(H,up[1]))); c=np.stack([gx.ravel()+.5,gy.ravel()+.5],1)
    d=(p[1,0]-p[0,0])*(p[2,1]-p[0,1])-(p[2,0]-p[0,0])*(p[1,1]-p[0,1])
    if abs(d)<1e-9: continue
    u=((c[:,0]-p[0,0])*(p[2,1]-p[0,1])-(p[2,0]-p[0,0])*(c[:,1]-p[0,1]))/d; v=((p[1,0]-p[0,0])*(c[:,1]-p[0,1])-(c[:,0]-p[0,0])*(p[1,1]-p[0,1]))/d; ok=(u>-.002)&(v>-.002)&(u+v<1.002); w3=np.stack([1-u-v,u,v],1)[ok]; px.append(c[ok].astype(int)); q.append(w3@vp[t]); qn.append(w3@vn[t])
px=np.concatenate(px); q=np.concatenate(q); qn=np.concatenate(qn); qn/=np.linalg.norm(qn,axis=1,keepdims=True)+1e-9
d,i=tr.query(np.hstack([q,qn*kn]),k=4,workers=-1); ww=1/(d+1e-4*S); ww/=ww.sum(1,keepdims=True); col=(sc[i]*ww[...,None]).sum(1)
im=np.zeros((H,W,3),'f4'); mk=np.zeros((H,W),bool); im[px[:,1],px[:,0]]=col; mk[px[:,1],px[:,0]]=1; _,ix=distance_transform_edt(~mk,return_indices=True); im=im[ix[0],ix[1]]
Image.fromarray(np.clip(im,0,255).astype('u1')).resize((T,T),Image.LANCZOS).save(D+'bake.png'); used[vm].astype('u4').tofile(D+'hv'); fi.astype('u4').tofile(D+'hi2'); uv.astype('f4').tofile(D+'huv'); print(D,W,H,'phu',mk.mean().round(2),'dinh',len(vm))
