import sys; sys.path.insert(0,__import__('os').path.dirname(__file__))
from m import *
SUN=np.array([-13,15,17.]);SUN/=np.linalg.norm(SUN)
def hexl(h): return np.array([(int(h[i:i+2],16)/255)**2.2 for i in (1,3,5)])
def sph(bushes,cx,cz):
  out=[]
  for x,z,r,col in bushes:
    cols=[col,'#5a9a4c','#4c8a42','#6aa85a']
    for i,(ox,oy,oz,k) in enumerate([(0,0,0,1),(.55,.1,.3,.7),(-.5,.05,.35,.65),(.1,.15,-.5,.6),(-.2,.3,.1,.55)]):
      R=r*k; out.append(((cx+x+ox*r,.19+r*.55+oy*r,cz+z+oz*r),(R,.78*R,R),cols[i%4]))
  return out
def view(v):
  el,_,_,s,yw=V[v];S=math.sin(math.radians(el));C=math.cos(math.radians(el)); q=math.sqrt(.5)
  return np.array([0,S,C]) if yw else np.array([C*q,S,C*q])
def unproj(v,px,py,y):  # điểm trên mặt phẳng cao y
  el,cy,o,s,yw=V[v];S=math.sin(math.radians(el));C=math.cos(math.radians(el))
  gx=px/s+o[0];gy=py/s+o[1]; a=(gx-1280)/108; b=((gy-cy)/108+y*C)/S
  if yw: return a,b
  a*=math.sqrt(2)*1.0; b*=math.sqrt(2); return (a+b)/2,(b-a)/2
def hit(O,D,sp):
  """O (...,3) điểm gốc, D hướng; trả t lớn nhất (gần mắt nhất) và chỉ số"""
  best=np.full(O.shape[:-1],-1e9);idx=np.full(O.shape[:-1],-1)
  for i,(c,r,_) in enumerate(sp):
    r=np.array(r);o=(O-np.array(c))/r;d=D/r;A=(d*d).sum();B=(o*d).sum(-1);Cc=(o*o).sum(-1)-1;q=B*B-A*Cc
    t=np.where(q>0,(-B+np.sqrt(np.maximum(q,0)))/A,-1e9);m=t>best;best=np.where(m,t,best);idx=np.where(m,i,idx)
  return best,idx
def occl(P,sp,D=SUN,eps=.01):
  oc=np.zeros(P.shape[:-1],bool)
  for c,r,_ in sp:
    r=np.array(r);o=(P-np.array(c))/r;d=D/r;A=(d*d).sum();B=(o*d).sum(-1);Cc=(o*o).sum(-1)-1;q=B*B-A*Cc
    oc|=(q>0)&((-B+np.sqrt(np.maximum(q,0)))/A>eps)
  return oc
def feats(v,box,sp,ss=1):
  x0,y0,x1,y1=box; X,Y=np.meshgrid(x0+(np.arange((x1-x0)*ss)+.5)/ss,y0+(np.arange((y1-y0)*ss)+.5)/ss)
  a,b=unproj(v,X,Y,0.); O=np.stack([a,np.zeros_like(a),b],-1);D=view(v)
  t,i=hit(O,D,sp);m=i>=0;P=O+D*np.where(m,t,0)[...,None]
  c=np.array([s[0] for s in sp])[i];r=np.array([s[1] for s in sp])[i];n=(P-c)/r**2;n/=np.linalg.norm(n,axis=-1,keepdims=True)+1e-9
  vis=~occl(P+n*.012,sp); ndl=np.clip((n*SUN).sum(-1),0,1)
  alb=np.array([hexl(s[2]) for s in sp])[i]
  return m,n,ndl*vis,alb,P,i
def basis(n,l): x,y,z=n[...,0],n[...,1],n[...,2]; return np.stack([np.ones_like(x),x,y,z,y*y,l,l*l,l*y],-1)
LP=[(-.45,-.1,.22,'#4f8f45'),(.1,.1,.28,'#3f7f3a'),(.55,-.15,.18,'#5c9c4f')]
RP=[(.05,-.5,.2,'#5c9c4f'),(-.12,.0,.26,'#4f8f45'),(.1,.5,.17,'#3f7f3a'),(-.2,.42,.14,'#6aa85a')]
def bedbox(v,cx,cz=0):
  p=[proj(v,cx+a*(1.0),y,cz+b*1.15) for a in(-1,1) for b in(-1,1) for y in(0,.4)];xs,ys=zip(*p);return int(min(xs)),int(min(ys)),int(max(xs)),int(max(ys))
def fit(v,im):
  A=[];Y=[]
  for cx,cz,pl in(((-3.3,0,LP),(3.3,0,RP)) if V[v][4] else((-.2,3.0,LP),(3.0,-.1,RP))):
    sp=sph(pl,cx,cz);bx=bedbox(v,cx,cz);m,n,l,alb,P,i=feats(v,bx,sp)
    img=im[bx[1]:bx[3],bx[0]:bx[2]]
    mm=m.copy()
    for d in((1,0),(-1,0),(0,1),(0,-1),(2,0),(-2,0),(0,2),(0,-2)): mm&=np.roll(m,d,(0,1))
    mm&=(img[...,1]>img[...,0]*1.15)&(img[...,2]<150)
    B=basis(n,l)[mm];
    for c in range(3): pass
    A.append((B,alb[mm]));Y.append((img[mm]/255)**2.2)
  B=np.concatenate([a[0] for a in A]);al=np.concatenate([a[1] for a in A]);y=np.concatenate(Y)
  W=[]
  for c in range(3):
    F=np.concatenate([B,B*al[:,[c]]*5],1);w=np.linalg.lstsq(F,y[:,c],rcond=None)[0];W.append(w)
    pr=np.clip(F@w,0,1)**(1/2.2)*255;print(v,c,'rms',np.sqrt(np.mean((pr-y[:,c]**(1/2.2)*255)**2)),len(y))
  return W
def shade(W,n,l,alb):
  B=basis(n,l);return np.stack([np.clip((np.concatenate([B,B*alb[...,[c]]*5],-1)@W[c]),0,1) for c in range(3)],-1)  # tuyến tính
