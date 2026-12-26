import subprocess,numpy as np
SR=44100
r=lambda f: np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','44100','-f','f32le','-'],capture_output=True).stdout,np.float32).astype(float)
K=r('ken-tap-hop_1.wav'); T=r('trong-tran_2.wav')
G=K[int(.56*SR):int(1.30*SR)]; G=G/np.sqrt(np.mean(G**2))   # nốt kèn ngân đều ~ 460 Hz
def not_(he,dai):   # nốt nảy: vào gắt, tắt nhanh; he = cao độ so với nốt gốc
    m=int(dai*SR); q=np.arange(m)*he; y=np.interp(q%(len(G)-2),np.arange(len(G)),G); t=np.arange(m)/SR
    env=np.minimum(1,t/.007)*(.55+.45*np.exp(-t/.05)); k=int(min(.05,dai*.35)*SR); env[-k:]*=np.linspace(1,0,k)**1.3; return y*env
def hop(he,dai): return not_(he,dai)+.45*not_(he*.5,dai)+.35*not_(he*.749,dai)
o=np.zeros(int(1.2*SR))
def dat(y,t,g):
    i=int(t*SR); n=min(len(y),len(o)-i); o[i:i+n]+=y[:n]*g
A,B,C=.749,1.0,1.26
for t,he,d,g in ((0,A,.105,.8),(.13,A,.105,.85),(.26,B,.105,.9),(.39,B,.105,.95),(.52,C,.56,1.1)): dat(hop(he,d),t,.17*g)
D=T[int(.575*SR):int(.98*SR)].copy(); D/=np.abs(D).max(); D*=np.linspace(1,0,len(D))**1.5
for t,g in ((0,.45),(.26,.45),(.52,.8)): dat(D,t,g)
o=np.tanh(o*1.25); n=int(.1*SR); o[-n:]*=np.linspace(1,0,n); o*=.93/np.abs(o).max()
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar','44100','-ac','1','-i','-','-b:a','128k','/home/claude/wt-546/games/rung-tranh-ba/am-thanh/phan-no.mp3'],input=o.astype(np.float32).tobytes())
print([int(np.abs(o[i:i+2205]).max()*99) for i in range(0,len(o)-2205,2205)])
