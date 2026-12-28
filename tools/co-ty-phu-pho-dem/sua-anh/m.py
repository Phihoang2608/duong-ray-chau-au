import numpy as np, math
from PIL import Image
P=__import__('os').environ.get('ANH_GOC','goc')+'/'
V={'ban':(36,823.8,(-640,-400),1,0),'ban-m':(36,823.8,(-640,-400),.625,0),'ban-p':(60,956,(200,-1040),.75,0),'ban-s':(70,1300,(180,-700),.9,1),'ban-sw':(70,1300,(-620,0),.8,1)}
def proj(v,x,y,z):
  el,cy,o,s,yw=V[v]; S=math.sin(math.radians(el));C=math.cos(math.radians(el));K=108
  if yw: gx,gy=1280+K*x, cy+K*(z*S-y*C)
  else: gx,gy=1280+K*(x-z)*math.sqrt(.5), cy+K*((x+z)*math.sqrt(.5)*S-y*C)
  return (gx-o[0])*s,(gy-o[1])*s
