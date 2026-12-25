"""Texture des mèches : 4 colonnes (2 longues mèches de barbe, 2 touffes de fourrure), couleur + transparence."""
import numpy as np,os
from PIL import Image,ImageDraw,ImageFilter
R=np.random.default_rng(4);W,H=512,512;S=3;al=Image.new('L',(W*S,H*S),0);co=Image.new('L',(W*S,H*S),150);da=ImageDraw.Draw(al);dc=ImageDraw.Draw(co)
for c in range(4):
    x0=c*W//4;w=W//4;long_=c<2;n=95 if long_ else 80
    for i in range(n):
        u=R.beta(2.2,2.2);x=x0+w*(.06+.88*u);L=H*(R.uniform(.72,1.0) if long_ else R.uniform(.55,.98));am=R.normal(0,w*.05 if long_ else w*.10);ph=R.uniform(0,6.28);f=R.uniform(.6,1.6) if long_ else .5;conv=(x0+w/2-x)*(R.uniform(.1,.55) if long_ else R.uniform(-.35,.2));v=int(np.clip(R.normal(168,36),70,250))
        P=[]
        for k in range(26):
            t=k/25;xx=x+conv*t**1.6+am*np.sin(t*f*5+ph)*t;xx=min(max(xx,x0+2),x0+w-3);P.append((xx*S,t*L*S))
        e=R.uniform(1.0,2.6) if long_ else R.uniform(1.0,2.2)
        for k in range(25):
            lw=max(1,int(round(S*e*(1-(k/25)**2*.8))));da.line([P[k],P[k+1]],fill=255,width=lw);dc.line([P[k],P[k+1]],fill=int(v*(.80+.20*k/25)),width=lw)
al=al.resize((W,H),Image.LANCZOS);co=co.resize((W,H),Image.LANCZOS)
c=np.asarray(co.filter(ImageFilter.GaussianBlur(.4)));a=np.asarray(al);Image.fromarray(np.dstack([c,c,c,a])).save(os.path.join(os.path.dirname(__file__),'..','assets','tex','poils.png'),optimize=True)
