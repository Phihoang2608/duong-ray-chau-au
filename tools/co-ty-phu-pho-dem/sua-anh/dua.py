"""Chậu dừa ở góc nhìn thẳng (ban-s, ban-sw): gỡ cây cũ mọc lệch, dựng lại chậu, vẽ dừa đứng giữa chậu."""
import sys; sys.path.insert(0,__import__('os').path.dirname(__file__))
import numpy as np, math
from PIL import Image, ImageDraw
G=-.3
DBG=0
def palmpx(c):return(c[...,1]>c[...,0]*.985)&(c[...,1]>c[...,2]*1.05)
def dil(m,k=1):
  for _ in range(k):
    n=m.copy();n[1:]|=m[:-1];n[:-1]|=m[1:];n[:,1:]|=m[:,:-1];n[:,:-1]|=m[:,1:];m=n
  return m
def noi(L,m,v):
  """một hàng điểm L (n,3): m chỗ cần lấp, v chỗ được lấy"""
  q=np.nonzero(v)[0]
  if len(q)<3:return L
  L=L.copy();N=len(L);prev=np.full(N,-1);nxt=np.full(N,-1);p=-1
  for i in range(N):
    if v[i]:p=i
    prev[i]=p
  p=-1
  for i in range(N-1,-1,-1):
    if v[i]:p=i
    nxt[i]=p
  g=lambda i,d:np.median(L[[k for k in range(i,i+4*d,d) if 0<=k<N and v[k]] or [i]],0)
  for i in np.nonzero(m)[0]:
    a,b=prev[i],nxt[i]
    if a<0:L[i]=g(b,1)
    elif b<0:L[i]=g(a,-1)
    else:t=(i-a)/(b-a);L[i]=g(a,-1)*(1-t)+g(b,1)*t
  return L
def blur3(m):
  m=m.astype(float);p=np.pad(m,1,'edge');return((p[:-2,1:-1]+p[2:,1:-1]+p[1:-1,:-2]+p[1:-1,2:]+4*m)/8)[...,None]
def lap(R,v,it=80):
  """lấp mềm phần còn thiếu (kéo-đẩy nhiều tầng rồi làm mượt)"""
  h,w=v.shape
  if min(h,w)<4 or v.all():
    q=R*v[...,None];return np.where(v[...,None],R,q.sum((0,1))/max(1,v.sum()))
  H,Wd=(h+1)//2,(w+1)//2;P=np.zeros((2*H,2*Wd,3));Q=np.zeros((2*H,2*Wd));P[:h,:w]=np.where(v[...,None],R,0);Q[:h,:w]=v
  n=Q.reshape(H,2,Wd,2).sum((1,3));c=P.reshape(H,2,Wd,2,3).sum((1,3))/np.maximum(n,1)[...,None];c=lap(c,n>0,it)
  u=np.repeat(np.repeat(c,2,0),2,1)[:h,:w];o=np.where(v[...,None],R,u)
  for _ in range(it):
    p=np.pad(o,((1,1),(1,1),(0,0)),'edge');n=(p[:-2,1:-1]+p[2:,1:-1]+p[1:-1,:-2]+p[1:-1,2:])/4;o=np.where(v[...,None],R,n)
  return o
def frond(leng,droop):
  seg,lf=14,9;P=[]
  for i in range(seg+1):
    t=i/seg;x=leng*t;y=leng*(.22*math.sin(t*math.pi*.55)-droop*t**2.2);w=leng*(.16*(1-t**1.6)+.006);r=[(x,y,0.)]
    for k in range(1,lf+1):
      f=k/lf;z=w*f;sag=-w*f*f*.55*(.5+t)
      for s in(1,-1):r.append((x+leng*.012*k*(1-t),y+sag,s*z))
    P.append(r)
  Q=[]
  for i in range(seg):
    for k in range(0,lf,2):
      for s in(0,1):
        c0=0 if k==0 else 1+(k-1)*2+s;c1=1+k*2+s;Q.append(([P[i][c0],P[i+1][c0],P[i+1][c1],P[i][c1]],i/seg,s))
  return Q
def dua(A,W=None):
  T=(-5.6,-.5,4.9);pots=[(8.05,t,1) for t in T]+[(t,8.05,0) for t in T];data=[]
  for cx,cz,doc in pots:
    bx=A.box([(cx+a*1.75,0,cz+b*2.05) for a in(-1,1) for b in(-1,1)]);S=A.im[bx[1]:bx[3],bx[0]:bx[2]].copy();h,w=S.shape[:2]
    X,Y=np.meshgrid(np.arange(w)+bx[0]+.5,np.arange(h)+bx[1]+.5);pc=A.pj(cx,-.04,cz);K=A.K
    e=S[...,1]-(S[...,0]+S[...,2])/2;gan=np.hypot(X-pc[0],(Y-pc[1])/1.12)<1.72*K
    ax=0 if doc else 1;nen=np.sort(e,ax);nen=np.take(nen,[int(e.shape[ax]*.3)],ax);rb0=S[...,0]-S[...,2];manh=(e-nen>14)&(rb0<45);pal=(palmpx(S)|((e-nen>5)&(rb0<45)))&gan
    pal&=(X>A.pj(6.62,G,0)[0]) if doc else(Y>A.pj(0,-.45,6.3)[1]+2)
    if doc and cz<-5:  # đá cạnh lan can, không phải lá
      wx,wz=(X/K*1.0),0;q=A.pj(8.47,G,-6.85);pal&=~((X>q[0])&(Y<q[1]))|manh
    for t0 in(-3.2,2.2):  # chậu dài và ghế của nó: không đụng tới
      a,b=(A.pj(7.0,G,t0-1.2),A.pj(7.9,G,t0+1.36)) if doc else(A.pj(t0-1.08,G,7.0),A.pj(t0+1.08,G,8.0));pal&=~((X>a[0])&(X<b[0])&(Y>a[1])&(Y<b[1]))
    raw=pal.copy();pal=dil(pal,4)
    pot=(np.abs(X-pc[0])<.47*K)&(Y>pc[1]-.47*K)&(Y<pc[1]+.53*K);m=pal|pot
    rb=S[...,0]-S[...,2];xam=dil(np.abs(rb)<11,1);cam=(rb>62)&(S[...,0]>165)&~pot
    # ghế gỗ bị lá che: chép ghế giống hệt ở chỗ khác
    ghe=None
    for t0 in(-1.9,3.6):
      g0=(8.15,t0) if doc else(t0,8.15);e=A.pj(g0[0],-.1,g0[1]);u=(.3 if doc else .55)*K;w_=(.5 if doc else .3)*K;x0,x1,y0,y1=int(e[0]-u-bx[0]),int(e[0]+u-bx[0]),int(e[1]-w_-bx[1]),int(e[1]+w_-bx[1])
      if x0>=0 and y0>=0 and x1<w and y1<h and pal[y0:y1,x0:x1].any() and (cam&~pal)[y0:y1,x0:x1].sum()>25:
        o=(8.15,-1.9) if doc else(-1.9,8.15);f=A.pj(o[0],-.1,o[1]);dx,dy=round(f[0]-e[0]),round(f[1]-e[1])
        if (dx,dy)!=(0,0):ghe=(y0,y1,x0,x1,A.src[y0+bx[1]+dy:y1+bx[1]+dy,x0+bx[0]+dx:x1+bx[0]+dx].copy());m[y0:y1,x0:x1]=1
    v=~m&~xam&~dil(cam,2);
    ax=0 if doc else 1;gan2=(np.abs(X-pc[0])<1.0*K) if not doc else np.ones(v.shape,bool);vv=v&gan2;Sn=np.where(vv[...,None],S,np.nan);import warnings;warnings.simplefilter('ignore')
    pr=np.nanmedian(Sn,ax,keepdims=True);p2=np.nanmedian(np.where(m[...,None],np.nan,S),ax,keepdims=True);few=vv.sum(ax,keepdims=True)[...,None]<14;pr=np.where(few|np.isnan(pr),p2,pr)
    v2=np.where(few[...,0],~m,v);F=np.where(m[...,None],pr+lap((S-pr),v2),S)
    if DBG and not doc and cx<-5:
      for y in range(int(pc[1]-bx[1]),int(pc[1]-bx[1]+.8*K),3):print(y,v[y].sum(),few[y].ravel(),pr[y,0].round(),S[y,int(pc[0]-bx[0]+.75*K)].round(),F[y,int(pc[0]-bx[0])].round(),m[y].sum(),xam[y].sum())
    if ghe:
      y0,y1,x0,x1,q=ghe;br=(q[...,0]-q[...,2]>52)|(q@np.array([.3,.59,.11])<150);br=br if br.any() else br;al=blur3(dil(br,1));F[y0:y1,x0:x1]=F[y0:y1,x0:x1]*(1-al)+q*al
    data.append((cx,cz,doc,bx,S,F,raw,pc))
  # ghép chậu trống từ phần nhìn thấy của 6 chậu
  K=A.K;r=int(.62*K);ti=[]
  for cx,cz,doc,bx,S,F,raw,pc in data:
    x0,y0=round(pc[0]-bx[0])-r,round(pc[1]-bx[1])-r;q=np.full((2*r,2*r,3),np.nan);s=S[y0:y0+2*r,x0:x0+2*r];f=F[y0:y0+2*r,x0:x0+2*r];bad=dil(raw[y0:y0+2*r,x0:x0+2*r],2);q[:s.shape[0],:s.shape[1]]=np.where(bad[...,None],np.nan,s/np.maximum(f,1))
    yy=(np.arange(2*r)+y0+bx[1]+.5);xx=(np.arange(2*r)+x0+bx[0]+.5)
    if not doc:  # bỏ các hàng có lan can
      for yr in(.5,.28):q[np.abs(yy-A.pj(0,yr+G,8.45)[1])<5]=np.nan
    else:q[:,np.abs(xx-A.pj(8.45,0,0)[0])<4]=np.nan
    ti.append(q)
  import warnings;warnings.simplefilter('ignore');R=np.nanmedian(np.array(ti),0);M=R[:,::-1];R=np.where(np.isnan(R),M,R);R=np.where(np.isnan(R),1,R)
  u=(np.arange(2*r)+.5-r)/K;U,Vv=np.meshgrid(u,u);trong=(np.abs(U)<.425)&(Vv>-.41)&(Vv<.475);R=np.where(trong[...,None],R,1)
  for n,(cx,cz,doc,bx,S,F,raw,pc) in enumerate(data):
    x0,y0=round(pc[0]-bx[0])-r,round(pc[1]-bx[1])-r;out=F.copy();sl=np.s_[y0:y0+2*r,x0:x0+2*r];sh=out[sl].shape;pot=np.clip(F[sl]*R[:sh[0],:sh[1]],0,255);out[sl]=pot
    so=A.poly(bx,[(cx-.295,-.04,cz-.295),(cx+.295,-.04,cz-.295),(cx+.295,-.04,cz+.295),(cx-.295,-.04,cz+.295)])
    dat=np.array([116,91,69.] if doc else[107,81,58.])
    # lan can đứng trước chậu
    rail=np.zeros(so.shape,bool);yy=np.arange(so.shape[0])+bx[1]+.5;xx=np.arange(so.shape[1])+bx[0]+.5
    if not doc:
      for yr in(.5,.28):rail[np.abs(yy-A.pj(0,yr+G+.012,8.45)[1])<3.4*V_(A)]=1
    out=out*(1-so[...,None])+dat*so[...,None];rr=rail&(np.abs(F[...,0]-F[...,2])<22);out[rr]=F[rr]
    # cây dừa: gốc giữa chậu, thân hơi ngả về phía người xem nên tán nằm trên chậu
    g=np.random.default_rng(40+n);s=.95*(.92+.1*g.random());H=1.2*s;lean=.36+.05*g.random();ss=6;h,w=so.shape
    lo,hi=(np.array([66,132,92.]),np.array([128,188,146.])) if doc else(np.array([50,117,74.]),np.array([110,176,126.]))
    I=Image.fromarray(np.clip(out,0,255).astype('uint8')).resize((w*ss,h*ss),Image.NEAREST);D=ImageDraw.Draw(I);p=lambda q:tuple((a-b)*ss for a,b in zip(A.pj(*q),bx[:2]))
    pts=[(cx,G+.22+t*(H-.22),cz-.05+math.sin(t*1.4)/math.sin(1.4)*lean) for t in np.linspace(0,1,10)]
    th=lambda c:tuple(int(q) for q in c)
    for a,b,t in zip(pts,pts[1:],np.linspace(0,1,9)):D.line([p(a),p(b)],fill=(172,132,88),width=int((.13-.05*t)*K*s*ss));
    top=pts[-1];nf=9;b0=g.random()*6.28;fr=[]
    for i in range(nf):
      a=b0+i/nf*2*math.pi+(g.random()-.5)*.22;fr.append((math.sin(a),a,(.8+g.random()*.18)*s,.55+g.random()*.3,.35+g.random()*.3,g.random()))
    for _,a,le,dr,ti_,cc in sorted(fr):
      
      for qd,tt,sd in frond(le,dr):
        u_=min(1,max(0,.12+.5*cc+.3*tt+(.2 if sd else -.12)));base=lo*(1-u_)+hi*u_
        P_=[]
        for x,y,z in qd:
          x1=x*math.cos(ti_)-y*math.sin(ti_);y1=x*math.sin(ti_)+y*math.cos(ti_);P_.append((top[0]+x1*math.cos(a)-z*math.sin(a),top[1]-.03+y1,top[2]+x1*math.sin(a)+z*math.cos(a)))
        D.polygon([p(q) for q in P_],fill=th(base))
    c=p(top);q=.045*K*ss;D.ellipse([c[0]-q,c[1]-q,c[0]+q,c[1]+q],fill=(196,172,120))
    out=np.asarray(I).astype(float).reshape(h,ss,w,ss,3).mean((1,3))
    A.im[bx[1]:bx[3],bx[0]:bx[2]]=out
def V_(A):return A.K/97.2
