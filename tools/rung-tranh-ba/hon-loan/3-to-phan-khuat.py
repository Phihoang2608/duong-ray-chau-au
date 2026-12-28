import cv2,numpy as np,json
K=cv2.imread('key.png',cv2.IMREAD_UNCHANGED); lab=np.load('lab.npy'); ten=json.load(open('ten.json')); H,W=lab.shape; ID={n:i+1 for i,n in enumerate(ten)}
ep=lambda q,n:lab.__setitem__(cv2.fillPoly(np.zeros((H,W),np.uint8),[np.array(q)],1).astype(bool)&(lab>0),ID[n])
ep([(270,290),(309,290),(309,427),(285,427)],'flagL'); ep([(297,440),(319,440),(319,472),(300,455)],'throneL')
rgb=K[...,:3]; A=K[...,3].astype(np.float32)/255
EL=lambda n:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*n+1,2*n+1))
thu=[['flagL'],['flagR'],['throneL'],['throneR'],['capeL'],['capeR'],['wingL'],['wingR'],['bird','foldL','foldR'],['nestL'],['nestR'],['scrollL'],['scrollR'],['ribbon']]
noi={'flagL':50,'flagR':50,'throneL':150,'throneR':150,'capeL':60,'capeR':60,'wingL':45,'wingR':45,'bird':60,'nestL':46,'nestR':46,'scrollL':8,'scrollR':8,'ribbon':0}
out={}
P=lambda s:np.array([list(map(int,p.split(','))) for p in s.split()],np.int32)
CHO={'flagL':['285,380 306,372 350,520 326,526'],'flagR':['972,380 948,372 908,520 932,526'],
'throneL':['296,430 300,790 575,790 575,480 590,330 598,300 420,300'],'throneR':['958,430 954,790 685,790 685,480 676,425 664,330 830,300'],
'capeL':['130,790 180,690 470,700 480,800 470,832 350,915 290,950 212,945 140,880'],'capeR':['1110,790 1076,690 800,700 780,800 790,850 850,890 905,950 1045,945 1105,880'],
'wingL':['300,690 405,628 475,668 475,760 335,742'],'wingR':['900,690 845,628 775,672 775,760 925,744'],
'bird':['440,870 800,870 780,1110 470,1110'],'nestL':['230,985 380,925 640,1040 630,1135 330,1125 292,1092 262,1085'],'nestR':['1016,985 860,935 612,1040 612,1135 925,1125 950,1092 988,1082'],
'scrollL':[],'scrollR':[],'ribbon':[]}
for i,g in enumerate(thu):
    m=np.isin(lab,[ID[n] for n in g]).astype(np.uint8); truoc=np.isin(lab,[ID[n] for x in thu[i+1:] for n in x]).astype(np.uint8)
    N=noi[g[0]]; cho=m*0; [cv2.fillPoly(cho,[P(q)],1) for q in CHO[g[0]]]; ext=(cho&truoc)|(cv2.dilate(m,EL(2))&truoc)
    if g[0].startswith('throne'):   # nối cột ngai xuống dưới: chỉ xuống và vào trong, không ló ra ngoài cánh
        ys,xs=np.where(m>0); 
    know=cv2.erode(m,EL(1))&(1-cv2.dilate(truoc,EL(4))); full=((m|ext)>0)
    x,y,w,h=cv2.boundingRect(full.astype(np.uint8)); p=8; x0,y0,x1,y1=max(0,x-p),max(0,y-p),min(W,x+w+p),min(H,y+h+p)
    c=rgb[y0:y1,x0:x1].copy(); k=know[y0:y1,x0:x1]; mm=m[y0:y1,x0:x1]; f=full[y0:y1,x0:x1]
    # chỉ tô phần cần tô: ngoài full thì để nguyên cũng không sao vì alpha = 0, nhưng phải che để màu lạ không lem vào
    ngoai=(1-k).astype(np.uint8)
    # rìa ngoài giáp nền giữ màu gốc đã khử xanh
    rianen=(mm>0)&(cv2.dilate((lab[y0:y1,x0:x1]==0).astype(np.uint8),EL(4))>0)&(cv2.dilate(truoc[y0:y1,x0:x1],EL(4))==0)&(cv2.dilate(np.isin(lab[y0:y1,x0:x1],[ID[n] for x in thu[:i] for n in x]).astype(np.uint8),EL(3))==0)
    ngoai[rianen]=0
    if g[0].startswith('throne'):      # kéo từng cột xuống để thân ngai liền dưới cánh và đầu chim
        for X in range(k.shape[1]):
            q=np.where(k[:,X])[0]
            if len(q):
                yb=q[-1]; e=np.where(f[yb+1:,X]&(mm[yb+1:,X]==0))[0]
                if len(e): c[yb+1:,X]=c[max(0,yb-3):yb+1,X].mean(0)*np.linspace(1,.55,c.shape[0]-yb-1)[:,None]; ngoai[yb+1:,X]=0
    t=cv2.inpaint(c,ngoai,4,cv2.INPAINT_TELEA) if ngoai.any() else c
    if g[0]=='throneL':
        yy,xx=np.mgrid[y0:y1,x0:x1]; q=(k==0)&(yy>418)&(yy<480)&(xx>427)&(xx<475); t[q]=rgb[505:540,430:438].reshape(-1,3).mean(0)
    al=np.clip((cv2.GaussianBlur(f.astype(np.float32),(0,0),1.0)-.2)/.6,0,1); a=A[y0:y1,x0:x1]
    
    al=np.where(rianen|(cv2.dilate((lab[y0:y1,x0:x1]==0).astype(np.uint8),EL(2))>0),np.minimum(a,np.where(f|(cv2.dilate(truoc[y0:y1,x0:x1],EL(2))>0),np.maximum(al,mm),0)),al)
    n2,l2,s2,_=cv2.connectedComponentsWithStats((al>.1).astype(np.uint8)); al=np.where(l2==1+np.argmax(s2[1:,4]),al,0) if g[0]!='nestL' else al
    out[g[0]]=(x0,y0,np.dstack([t,al*255]).round().astype(np.uint8))
n,l,s,c=cv2.connectedComponentsWithStats((K[...,3]>40).astype(np.uint8))
roi={}
for i in range(1,n):
    if s[i,4]<300 or s[i,4]>400000: continue
    cx,cy=c[i]; nm='crown' if s[i,4]>30000 else ('long' if s[i,4]>6000 else 'gay')
    m=cv2.dilate((l==i).astype(np.uint8),EL(4)); x,y,w,h=cv2.boundingRect(m); q=K[y:y+h,x:x+w].copy(); q[...,3]=q[...,3]*m[y:y+h,x:x+w]
    key=nm if nm=='crown' else nm+str(sum(k.startswith(nm) for k in roi)+1); roi[key]=1; out[key]=(x,y,q); print(key,(x,y,w,h))
import pickle; pickle.dump(out,open('lop.pkl','wb'))
# xem thử: bung các lớp ra
def dan(B,x,y,q):
    h,w=q.shape[:2]; X0,Y0=max(0,x),max(0,y); X1,Y1=min(B.shape[1],x+w),min(B.shape[0],y+h); r=q[Y0-y:Y1-y,X0-x:X1-x].astype(np.float32); a=r[...,3:]/255; B[Y0:Y1,X0:X1]=(r[...,:3]*a+B[Y0:Y1,X0:X1]*(1-a))
B=np.full((H,W,3),255,np.uint8)
for n,(x,y,q) in out.items(): dan(B,x,y,q)
cv2.imwrite('ghep.png',B); d=np.abs(B.astype(int)-cv2.imread('v2.png').astype(int)).max(2); print('lech >25:',(d>25).sum())
S=np.full((1900,2000,3),(200,200,255),np.uint8); X=Y=0; hh=0
for n,(x,y,q) in out.items():
    h,w=q.shape[:2]
    if X+w>2000: X=0; Y+=hh; hh=0
    if Y+h<1900: dan(S,X,Y,q); cv2.putText(S,n,(X+5,Y+20),0,.7,(0,0,0),2)
    X+=w; hh=max(hh,h)
cv2.imwrite('bung.png',S)
