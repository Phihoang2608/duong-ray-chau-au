import sys,time; sys.path.insert(0,__import__('os').path.dirname(__file__))
from fit import *
rng=np.random.default_rng(5)
lum=lambda c:c@np.array([.3,.59,.11])
green=lambda c:(c[...,1]>c[...,0]*1.07)&(c[...,1]>c[...,2]*1.07)
def dil(m,k=1):
  for _ in range(k):
    n=m.copy();n[1:]|=m[:-1];n[:-1]|=m[1:];n[:,1:]|=m[:,:-1];n[:,:-1]|=m[:,1:];m=n
  return m
def blur(a,s):
  r=int(3*s)+1;k=np.exp(-.5*(np.arange(-r,r+1)/s)**2);k/=k.sum()
  f=lambda q,ax:np.apply_along_axis(lambda l:np.convolve(np.pad(l,r,'edge'),k,'valid'),ax,q)
  return f(f(a,0),1)
class Anh:
  def __init__(s,v):
    s.v=v;s.src=np.asarray(Image.open(P+v+'.webp').convert('RGB')).astype(float);s.im=s.src.copy();s.K=108*V[v][3];s.yw=V[v][4]
  def pj(s,x,y,z):return proj(s.v,x,y,z)
  def box(s,pts,pad=0):
    xs,ys=zip(*[s.pj(*p) for p in pts]);h,w=s.im.shape[:2];return max(0,int(min(xs))-pad),max(0,int(min(ys))-pad),min(w,int(max(xs))+pad+1),min(h,int(max(ys))+pad+1)
  def poly(s,bx,pts,ss=4):
    """độ phủ 0..1 của đa giác thế giới trong khung bx"""
    from PIL import ImageDraw
    w,h=bx[2]-bx[0],bx[3]-bx[1];I=Image.new('L',(w*ss,h*ss));ImageDraw.Draw(I).polygon([((a-bx[0])*ss,(b-bx[1])*ss) for a,b in(s.pj(*p) for p in pts)],fill=255)
    return np.asarray(I).reshape(h,ss,w,ss).mean((1,3))/255
  def ve(s,sp,colfn,bx,ss=5):
    """vẽ khối cầu; colfn(n,l,alb,i)->tuyến tính"""
    m,n,l,alb,_,i=feats(s.v,bx,sp,ss);c=np.clip(colfn(n,l,alb,i),0,1)*m[...,None];h,w=bx[3]-bx[1],bx[2]-bx[0];f=lambda q:q.reshape(h,ss,w,ss,-1).mean((1,3));a=f(m.astype(float))
    R=s.im[bx[1]:bx[3],bx[0]:bx[2]];R[:]=np.clip((R/255)**2.2*(1-a)+f(c),0,1)**(1/2.2)*255
def quad(cx,cz,w,d,y):return[(cx-w/2,y,cz-d/2),(cx+w/2,y,cz-d/2),(cx+w/2,y,cz+d/2),(cx-w/2,y,cz+d/2)]
# ---------- 1. thẻ Cơ hội: cam -> tím của ô Cơ hội ----------
def the(A):
  dk=(0,-3.2,1.05,0) if A.yw else(-3.05,-.05,1.25,45);y=.02+(.07+13*.022+.002)*dk[2];t=math.radians(dk[3])
  L=lambda lx,lz:(dk[0]+dk[2]*((lx+.052)*math.cos(t)+lz*math.sin(t)),y,dk[1]+dk[2]*(-(lx+.052)*math.sin(t)+lz*math.cos(t)))
  c=[L(a,b) for a,b in((-.38,-.51),(.38,-.51),(.38,.51),(-.38,.51))];bx=A.box(c,5);R=A.im[bx[1]:bx[3],bx[0]:bx[2]]
  a,b=map(int,A.pj(-5.96+1.46+1.5,.08,-5.23));tim=np.median(A.src[b-5:b+5,a-5:a+5].reshape(-1,3),0)
  a,b=map(int,A.pj(*L(.25,0)));cam=np.median(A.src[b-2:b+3,a-2:a+3].reshape(-1,3),0);W=np.array([255,246,232.])
  M=np.stack([cam,W],1);k=np.linalg.lstsq(M,R.reshape(-1,3).T,rcond=None)[0][0].reshape(R.shape[:2])
  cov=A.poly(bx,c);near=dil(cov>.02,3);k=np.clip(k-.03*(cov<.5),0,1.15)*near
  far=np.where(cov>.02,1.,.0);  k=np.where((cov<=.02)&(k<.18),0,k)
  R[:]=np.clip(R+k[...,None]*(tim-cam),0,255);print(A.v,'thẻ',cam,'->',tim)
# ---------- 2. hai bồn cây trong bàn (góc nhìn thẳng) ----------
LN=[(0.0,-.41,.21,'#4f8f45'),(-.01,.06,.265,'#3f7f3a'),(0.0,.50,.165,'#5c9c4f')]
RN=[(0.0,-.43,.195,'#5c9c4f'),(-.01,.02,.255,'#4f8f45'),(.13,.49,.155,'#3f7f3a'),(-.17,.45,.125,'#6aa85a')]
HL=[(.24,-.2,1),(-.25,-.18,0),(.25,.32,0),(-.22,.36,1),(.2,.6,1)];HR=[(.25,-.22,0),(-.26,-.2,1),(.24,.27,1),(-.27,.24,0),(-.02,.63,0)]
def occbox(P_,cx,cz,D):  # hộp thành bồn
  lo=np.array([cx-.4,.02,cz-.75]);hi=np.array([cx+.4,.18,cz+.75]);t1=(lo-P_)/D;t2=(hi-P_)/D;a=np.minimum(t1,t2).max(-1);b=np.maximum(t1,t2).min(-1);return(b>a)&(b>.004)
def bong(A,bx,sp,cx,cz,y=.034):
  X,Y=np.meshgrid(np.arange(bx[0],bx[2])+.5,np.arange(bx[1],bx[3])+.5);a,b=unproj(A.v,X,Y,y);P_=np.stack([a,np.full_like(a,y),b],-1);r=np.zeros(a.shape);r2=np.random.default_rng(1)
  for _ in range(14):
    D=SUN+r2.normal(0,.045,3);D/=np.linalg.norm(D);r+=occl(P_,sp,D,0.)|occbox(P_,cx,cz,D)
  return r/14
def laplace(R,m,it=2500):
  R=R.copy();ys,xs=np.nonzero(m);y0,y1,x0,x1=ys.min(),ys.max(),xs.min(),xs.max();w=R.shape[1]
  for y in range(y0,y1+1):
    q=np.nonzero(m[y])[0]
    if len(q): a,b=q.min()-1,q.max()+1;t=((q-a)/(b-a))[:,None];R[y,q]=R[y,a]*(1-t)+R[y,b]*t
  for _ in range(it):
    n=(np.roll(R,1,0)+np.roll(R,-1,0)+np.roll(R,1,1)+np.roll(R,-1,1))/4;R[m]=n[m]
  return R
def bon(A):
  W=fit(A.v,A.src);B={}
  for cx in(-3.3,3.3):
    B[cx]=A.box([(cx+a,y,b) for a in(-1.0,1.0) for b in(-1.25,1.0) for y in(0,)])
  w=min(b[2]-b[0] for b in B.values());h=min(b[3]-b[1] for b in B.values())
  pat={cx:A.src[b[1]:b[1]+h,b[0]:b[0]+w].copy() for cx,b in B.items()}
  # bồn trống: lấy điểm không bị cây che từ hai bồn
  bx0={cx:(b[0],b[1],b[0]+w,b[1]+h) for cx,b in B.items()};tr={}
  for cx,pl in((-3.3,LP),(3.3,RP)):
    m,*_=feats(A.v,bx0[cx],sph(pl,cx,0));tr[cx]=dil(m,4)
  soil=A.poly(bx0[-3.3],quad(-3.3,0,.7,1.4,.21));wall=dil((A.poly(bx0[-3.3],quad(-3.3,0,.8,1.5,.18))+A.poly(bx0[-3.3],quad(-3.3,0,.8,1.5,.03)))>.02,1)
  dat=np.median(np.concatenate([pat[c][(soil>.99)&~tr[c]] for c in pat]),0)
  for cx,pl,old,hoa in((-3.3,LN,LP,HL),(3.3,RN,RP,HR)):
    p=pat[cx];ot=pat[-cx];bx=bx0[cx]
    vien=np.where((tr[cx]&~tr[-cx])[...,None],ot,p);both=tr[cx]&tr[-cx]&(soil<.99)&wall
    ring=wall&(soil<.99);ro=np.arange(h);ya,yb=[int(A.pj(cx,.1,z)[1]-bx[1]) for z in(-.6,.56)]
    for q in np.nonzero(ring.any(0))[0]:  # thành bồn giống nhau dọc theo chiều dài: lấy trung vị các hàng sạch
      if soil[ya:yb,q].max()>.99 or not ring[ya:yb,q].any():continue
      c=np.concatenate([pat[k][ya:yb,q][~tr[k][ya:yb,q]] for k in((cx,) if (~tr[cx][ya:yb,q]).sum()>8 else(cx,-cx))])
      if len(c)>3:vien[ya:yb,q]=np.median(c,0)
    inner=np.zeros(soil.shape,bool);inner[2:-2,2:-2]=1
    lawn=laplace(p,inner,3000);osh=bong(A,bx,sph(old,cx,0),cx,0);core=(osh>.99)&~wall&~tr[cx]&(np.abs(lum(p)-lum(lawn))>0);ti=np.median(p[core],0)/np.median(lawn[core],0)
    sh=bong(A,bx,sph(pl,cx,0),cx,0)[...,None];g=lawn*(1-sh*(1-ti))
    g=g+(np.random.default_rng(2).normal(0,.6,g.shape))
    wm=wall[...,None];out=np.where(wm,vien,g);out=out*(1-soil[...,None])+dat*soil[...,None]
    f=np.zeros(soil.shape);f[1:-1,1:-1]=1;f=np.clip(blur(f,2),0,1)[...,None];f[:3]=0;
    A.im[bx[1]:bx[3],bx[0]:bx[2]]=p*(1-f)+out*f
    A.ve(sph(pl,cx,0),lambda n,l,alb,i:shade(W,n,l,alb),bx)
    fl=[((cx+x,.25,z),(.035,.035,.035),('#fff6d6','#f6d34a')[k]) for x,z,k in hoa]
    A.ve(fl,lambda n,l,alb,i:alb**.8*(.62+.5*n[...,1:2]),bx);print(A.v,'bồn',cx,'bóng',ti.round(2),'đất',dat)
  return W
# ---------- 3. bốn bồn dài ngoài bàn ----------
P1='#5aa868';P2='#4f9a5a';P3='#3f8a4e'
CU={(7.4,-3.2):[(-.35,-.026,P1),(-.2,-.089,P1),(-.016,.063,P1),(.364,.087,P2)],(7.4,2.2):[(-.32,-.09,P2),(-.23,-.03,P2),(.032,-.131,P2),(.325,.121,P2)],(-3.2,7.4):[(-.23,-.08,P1),(-.21,.1,P3),(.28,-.09,P3)],(2.2,7.4):[(-.523,-.151,P3),(-.05,.04,P3),(.13,.035,P1),(.352,.117,P1)]}
MOI={(7.4,-3.2):[(-.62,.05,P1),(-.2,-.05,P2),(.22,.05,P1),(.63,-.04,P2)],(7.4,2.2):[(-.62,-.04,P2),(-.21,.05,P1),(.21,-.05,P2),(.63,.04,P1)],(-3.2,7.4):[(-.62,.04,P1),(-.2,-.05,P3),(.21,.05,P1),(.63,-.04,P3)],(2.2,7.4):[(-.63,-.04,P3),(-.21,.05,P1),(.21,-.05,P3),(.62,.04,P1)]}
def bui(x,z,c,s):return((x,.13*s-.01,z),(.25*s,.15*s,.22*s),c)
def cum(x,z,c,r=.15):  # bụi 5 tán như bụi trong bàn, đứng trên mặt đất y=-.04
  k=[c,P1,P3,P2];return[((x+ox*r,-.055+r*.55+oy*r,z+oz*r),(r*q,.78*r*q,r*q),k[i%4]) for i,(ox,oy,oz,q) in enumerate([(0,0,0,1),(.55,.1,.3,.7),(-.5,.05,.35,.65),(.1,.15,-.5,.6),(-.2,.3,.1,.55)])]
def bondai(A,W):
  for(cx,cz),cu in CU.items():
    doc=cx==7.4;w,d=(.6,1.9) if doc else(1.9,.6);bx=A.box([(cx+a*(w/2+.35),y,cz+b*(d/2+.35)) for a in(-1,1) for b in(-1,1) for y in(-.3,.2)]);S=A.src[bx[1]:bx[3],bx[0]:bx[2]];R=A.im[bx[1]:bx[3],bx[0]:bx[2]]
    sp=[bui(cx+x,cz+z,c,.34) for x,z,c in cu];sp=[((c[0],c[1]+.01,c[2]),r,k) for c,r,k in sp];m,n,l,alb,_,i=feats(A.v,bx,sp)
    # màu ngoài bàn nhạt hơn trong bàn: đo trên bụi cũ
    base=np.clip(shade(W,n,l,alb),0,1)**(1/2.2)*255;ok=m&green(S);ab=[np.linalg.lstsq(np.stack([np.ones(ok.sum()),base[ok][:,c]],1),S[ok][:,c],rcond=None)[0] for c in range(3)]
    ab=[(np.median(S[ok][:,c])-.72*np.median(base[ok][:,c]),.72) for c in range(3)]
    # xoá bụi cũ nằm ngoài đất: lấy điểm cùng hàng dọc theo chiều dài bồn
    big=[((c[0],c[1]+.035,c[2]),(.15,.13,.14),k) for c,r,k in sp];er=dil(feats(A.v,bx,big)[0]|(green(S)&feats(A.v,bx,[(c,(.2,.2,.2),k) for c,r,k in sp])[0]),2)
    q0=A.pj(cx,0,cz)
    for y,x in zip(*np.nonzero(er)):
      best=None
      for dd in(.42,-.42,.55,-.55,.7):
        q1=A.pj(cx,0,cz+dd) if doc else A.pj(cx+dd,0,cz);yy,xx=y+round(q1[1]-q0[1]),x+round(q1[0]-q0[0])
        if 0<=yy<S.shape[0] and 0<=xx<S.shape[1] and not er[yy,xx] and not green(S[yy,xx]): best=S[yy,xx];break
      if best is not None:R[y,x]=best
    # đất liền một màu, giữ cột đèn đứng trước
    so=A.poly(bx,quad(cx,cz,w-.21,d-.21,-.04));L=lum(S);core=(so>.99)&~er;th=np.percentile(L[core],6);dat=np.median(S[core&(L<=th+6)],0)
    sat=S.max(-1)-S.min(-1);xam=(sat<30)&(so>.0)&~green(S)
    lx,lz=(8.1,{-3.2:-3.1,2.2:2.3}[cz]) if doc else({-3.2:-3.1,2.2:2.3}[cx],8.1)
    if not A.yw:
      X=np.arange(bx[0],bx[2])+.5;px=A.pj(lx,0,lz)[0];den=(np.abs(X-px)<5*V[A.v][3])[None,:]|False;tip=A.box([(lx,.0,lz)]);
      yy=np.arange(bx[1],bx[3])[:,None];Xg=X[None,:];hd=(np.abs(Xg-(px+(14 if 1 else 0)*V[A.v][3]))<24*V[A.v][3]);giu=(xam&(den|hd));giu=dil(giu,1)&(so>0)
    else:giu=np.zeros(so.shape,bool)
    so2=(so*(~giu))[...,None];R[:]=R*(1-so2)+dat*so2
    if giu.any():R[giu]=S[giu]
    keep=R.copy()
    ns=[q for a,b,c in MOI[(cx,cz)] for q in cum(cx-.008+(b*.4 if doc else a),cz+(a if doc else b*.4),c,.165 if c==P1 else .15)]
    f=lambda n,l,alb,i:np.clip(np.stack([(np.clip(shade(W,n,l,alb),0,1)**(1/2.2))[...,c]*ab[c][1]+ab[c][0]/255 for c in range(3)],-1),0,1)**2.2
    A.ve(ns,f,bx)
    fl=[]
    r2=np.random.default_rng(int(abs(cx*10+cz)));
    for j,(a_,b_) in enumerate(((-.42,.13),(-.4,-.13),(.0,.14),(.02,-.12),(.43,.12),(.42,-.13))):
      a_+=r2.normal(0,.02);fl.append(((cx+(b_ if doc else a_),.0,cz+(a_ if doc else b_)),(.022,.022,.022),'#fff6d6' if j%2 else '#f6d34a'))
    A.ve(fl,lambda n,l,alb,i:alb*.85,bx)
    if giu.any():R[giu]=keep[giu]
    print(A.v,'bồn dài',(cx,cz),'đất',dat.round(),[tuple(np.round(q,2)) for q in ab])
def vasoc(A,W=None):  # đất trong chậu bị sọc (đất và thành chậu trùng độ cao): tô liền một màu, chừa cây, thân và lan can
  RO=-8.5
  for cx,cz,w in [(8.05,t,.8) for t in(-5.6,-.5,4.9)]*(not A.yw)+[(t,8.05,.8) for t in(-5.6,-.5,4.9)]*(not A.yw)+[(RO+1.6,z,.6) for z in(-6.5,-2.5,1.5,5.5)]+[(x,RO+1.6,.6) for x in(-6.5,-2.5,1.5,5.5)]:
    bx=A.box(quad(cx,cz,w,w,-.04),2)
    if bx[2]-bx[0]<8 or bx[3]-bx[1]<8:continue
    so=A.poly(bx,quad(cx,cz,w-.2,w-.2,-.04));S=A.im[bx[1]:bx[3],bx[0]:bx[2]];L=lum(S);rb=S[...,0]-S[...,2];nau=(so>.95)&(rb>25)&~(S[...,1]>S[...,0]*.97)
    if nau.sum()<10:continue
    th=np.percentile(L[nau],8);dat=np.median(S[nau&(L<=th+6)],0);m=nau&(rb<62 if A.v!='x' else 1)&(L>lum(dat)+5);m=(m|(dil(m)&nau&(L>lum(dat)+5)&(rb<70)))&(so>.95)
    if not A.yw:  # lan can đi ngang trước chậu
      X,Y=np.meshgrid(np.arange(bx[0],bx[2])+.5,np.arange(bx[1],bx[3])+.5)
      for yr in(.2,-.02):
        p,q=(A.pj(8.45,yr,cz-1),A.pj(8.45,yr,cz+1)) if cx>8 else(A.pj(cx-1,yr,8.45),A.pj(cx+1,yr,8.45));m&=~(np.abs(Y-(p[1]+(X-p[0])*(q[1]-p[1])/(q[0]-p[0])))<4.6*V[A.v][3])
    S[m]=dat
if __name__=='__main__':
  for v in(sys.argv[1:] or V):
    t=time.time();A=Anh(v);the(A);W=bon(A) if A.yw else fit(v,A.src)
    if A.yw:
      from dua import dua
      dua(A)
    bondai(A,W);vasoc(A)
    Image.fromarray(np.clip(A.im+.5,0,255).astype('uint8')).save(f'ra/{v}.png');print(v,round(time.time()-t),'s')
