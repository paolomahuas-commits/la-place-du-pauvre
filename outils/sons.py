"""Toute la bande sonore est synthetisee ici (aucun echantillon externe). Melodie : Douce nuit (1818, domaine public)."""
import numpy as np,os,sys,subprocess,wave
from scipy.signal import butter,sosfilt,fftconvolve,lfilter
from multiprocessing import Pool
SR=44100;OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets','snd')
r=np.random.default_rng(1)
T=lambda d:np.arange(int(d*SR))/SR
def bp(x,a,b,o=2):
    if a and b: return sosfilt(butter(o,[a,b],'band',fs=SR,output='sos'),x,axis=0)
    return sosfilt(butter(o,b or a,'low' if b else 'high',fs=SR,output='sos'),x,axis=0)
def circ(n,f):  # bruit periodique filtre par une courbe de gain f(freq)
    F=np.fft.rfft(r.normal(size=n));return nrm(np.fft.irfft(F*f(np.fft.rfftfreq(n,1/SR)),n))
def nrm(x,p=1.): return x/(np.abs(x).max()+1e-9)*p
def env(n,a,d,c=4.): t=np.arange(n)/SR;return np.minimum(1,t/a)*np.exp(-np.maximum(0,t-a)*c/d)
def pad(x,d): return np.concatenate([x,np.zeros((int(d*SR),)+x.shape[1:])])
def ir(d,dark=3500,w=2):
    t=T(d);return np.stack([bp(r.normal(size=len(t))*np.exp(-t*6.2/d),60,dark,1) for _ in range(w)],1)
def rev(x,d=2.5,mix=.4,dark=3500):
    x=x if x.ndim==2 else np.stack([x,x],1);x=pad(x,d);h=ir(d,dark);h/=np.sqrt((h**2).sum(0));w=np.stack([fftconvolve(x[:,i],h[:,i])[:len(x)] for i in(0,1)],1);return x*(1-mix)+w*mix*1.0
def put(b,x,t,g=1.):
    i=max(0,int(t*SR));n=min(len(x),len(b)-i)
    if n>0: b[i:i+n]+=x[:n]*(g if b.ndim==1 or x.ndim==2 else np.asarray(g))
def save(n,x,p=.9,br=None,fo=.02):
    x=nrm(x,p);k=int(fo*SR)
    if k: x[-k:]=(x[-k:].T*np.linspace(1,0,k)).T
    ch=1 if x.ndim==1 else 2;f=f'/tmp/snd_{n}.wav'
    with wave.open(f,'wb') as w: w.setnchannels(ch);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(x,-1,1)*32767).astype('<i2').tobytes())
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f,'-b:a',br or('80k' if ch==1 else '128k'),f'{OUT}/{n}.mp3'],check=True);os.remove(f)
def loop(n,x,p=.8,br='112k'): k=int(.3*SR);save(n,np.concatenate([x,x[:k]]),p,br,0)
G=lambda f0,w:(lambda f:np.exp(-(np.log((f+1)/f0)/w)**2))
def per(n,k,s): # modulation lente periodique
    q=np.random.default_rng(s);t=np.arange(n)/n;return nrm(sum(q.normal()/(i**.7)*np.sin(2*np.pi*(i*t+q.random())) for i in range(1,k)))
def nap(n,fs,det,mod,seed,harm=1):
    q=np.random.default_rng(seed);t=np.arange(n)/SR;L=n/SR;o=np.zeros((n,2))
    for f in fs:
        for d in det:
            for h in range(1,harm+1):
                ff=round(f*(1+d)*h*L)/L;p=q.random();am=.6+.4*np.sin(2*np.pi*(round(mod*(1+q.random()*2)*L)/L*t+q.random()));o[:,0]+=np.sin(2*np.pi*(ff*t+p))*am/h**1.6;o[:,1]+=np.sin(2*np.pi*(ff*t+p+.19))*am/h**1.6
    return o
def drone1():
    n=SR*30;o=nap(n,[36.7,55,73.4],[0,.004,-.005],.07,1,5);o=nrm(o)+.35*np.stack([circ(n,G(75,.5))*(.6+.4*per(n,7,c)) for c in(21,22)],1);loop('drone1',o,.85)
def drone2():
    n=SR*28;o=nap(n,[220,233.1,311.1,329.6,466.2],[0,.003,-.004,.007],.11,2,4)*(.35+.65*(np.clip(per(n,9,31),-.4,1)+.4)/1.4)[:,None];o=nrm(o)*.7+.25*np.stack([circ(n,G(2400,.12))*np.clip(per(n,11,c),0,1) for c in(33,34)],1);loop('drone2',o,.7)
def poursuite():
    bt=60/138;n=int(round(bt*32*SR));o=np.zeros((n*2,2));t=T(.30);kick=np.sin(2*np.pi*(46*t+26*(1-np.exp(-t*32))/32*3))*np.exp(-t*11);tk=bp(r.normal(size=int(.05*SR)),1800,6500)*np.exp(-T(.05)*80)
    for b in range(32):
        put(o,np.stack([kick]*2,1),b*bt,1.);put(o,np.stack([kick]*2,1),(b+.5)*bt,.55 if b%2 else .3)
        for s in range(4): put(o,np.stack([tk*(.7 if s%2 else 1),tk],1),(b+s/4)*bt,.16)
    st=T(bt*.23)
    for b in range(128):
        f=[110,116.5,110,103.8][(b//32)%4]*(1 if b%8 not in(3,6) else 1.0595);s=sum(np.sign(np.sin(2*np.pi*f*k*st))*.3 for k in(1,1.007));s=bp(s,0,900)*np.exp(-st*13);put(o,np.stack([s,s*.8],1),b*bt/4,.5)
    o=o[:n]+o[n:];o+=nrm(nap(n,[440,466.2,622.3],[0,.004,-.006],.4,5,3))*.28*(.4+.6*np.linspace(0,1,n))[:,None];loop('poursuite',np.tanh(o*1.1),.85)
def courant(): n=SR*4;t=np.arange(n)/SR;loop('courant',sum(np.sin(2*np.pi*50*k*t+k)/k**.7 for k in(1,2,3,4,6,10,14))*(1+.1*per(n,30,61)),.5,'64k')
def grain(d,fa,fb_,dens,dec,seed): # crissement : milliers de micro-ruptures
    q=np.random.default_rng(seed);x=np.zeros(int(d*SR));t0=np.sort(q.beta(1.4,dec,size=dens))*d*.9
    for t in t0:
        l=int((.0015+.006*q.random())*SR);g=q.normal(size=l)*np.exp(-np.arange(l)/l*4);put(x,g,t,q.random()**2)
    return bp(x,fa,fb_)
def pas_bois():
    for i in range(4):
        t=T(.30);x=sum(np.sin(2*np.pi*f*(1+.05*i*(-1)**i)*t+k)*np.exp(-t*d)*g for k,(f,d,g) in enumerate(((92,24,1),(171,33,.6),(318,48,.35),(610,70,.16))));x+=bp(r.normal(size=len(t)),700,3000)*np.exp(-t*85)*.35
        if i in(1,3): c=T(.24);k=np.sin(2*np.pi*np.cumsum(360+130*np.sin(c*17)+r.normal(size=len(c)).cumsum()*.08)/SR);put(x,k*np.exp(-((c-.1)/.06)**2)*np.sign(np.sin(2*np.pi*46*c)),.04,.16)
        save(f'pas_bois{i+1}',x,.8)
def pas_pierre():
    for i in range(4): t=T(.22);x=np.sin(2*np.pi*(118+9*i)*t)*np.exp(-t*42)*.6+bp(r.normal(size=len(t)),900,4600)*np.exp(-t*65)*.7+grain(.22,1500,7000,40,3,120+i)*.5;save(f'pas_pierre{i+1}',x,.75)
def grelot(f0,d=.7,s=0):
    q=np.random.default_rng(s);t=T(d);return sum(g*np.sin(2*np.pi*f0*m*(1+q.normal()*.004)*t+q.random()*6)*np.exp(-t*k) for m,g,k in((1,1,7),(1.52,.5,9),(2.08,.7,11),(2.74,.45,14),(3.61,.4,17),(5.2,.25,26),(6.9,.12,34)))
def grelots():
    for i in range(4):
        q=np.random.default_rng(150+i);x=np.zeros(int(1.6*SR))
        for g in range(3+i%2):
            t0=g*.16+q.random()*.03
            for b in range(5): put(x,grelot([1870,2090,2240,1760,2510][b]*(1+q.normal()*.006),.8,q.integers(999)),t0+q.random()*.045,(.4+.6*q.random())*(1-g*.17))
        save(f'grelots{i+1}',rev(x,1.6,.22,6000),.75)
MEL=[(67,1.5),(69,.5),(67,1),(64,3),(67,1.5),(69,.5),(67,1),(64,3),(74,2),(74,1),(71,3),(72,2),(72,1),(67,3),(69,2),(69,1),(72,1.5),(71,.5),(69,1),(67,1.5),(69,.5),(67,1),(64,3)]
hz=lambda m:440*2**((m-69)/12)
def lame(m,s=0): t=T(2.4);f=hz(m+12)*(1+.0022*np.sin(m*3));return (np.sin(2*np.pi*f*t)*np.exp(-t*2.6)+.35*np.sin(2*np.pi*f*2.02*t)*np.exp(-t*5)+.25*np.sin(2*np.pi*f*5.4*t)*np.exp(-t*17)+.10*np.sin(2*np.pi*f*9.1*t)*np.exp(-t*34))+.05*bp(r.normal(size=len(t)),2500,9000)*np.exp(-t*160)
def boite():
    x=np.zeros(int(36*SR));t=.4;bt=.46;k=0
    for i,(m,d) in enumerate(MEL):
        sl=1+max(0,i-14)**2*.012;put(x,lame(m),t+r.normal()*.008,.9);
        if d>=2:
            for j,h in enumerate((48,55,60)[:int(d)]): put(x,lame(h+(0 if i%4 else 7)-0),t+j*bt*sl,.30)
        t+=d*bt*sl
    x=x[:int((t+2.5)*SR)];save('boite',rev(x,1.8,.22,6000),.8)
def hautparleur():
    dur=34;n=int(dur*SR);tt=T(dur);sp=np.interp(tt,[0,20,28,34],[1,.97,.72,.22]);ph=np.cumsum(sp)/SR;src=np.zeros(int(36*SR));t=0;bt=.62
    for m,d in MEL:
        q=T(d*bt*1.05)
        for v,g in((m,.8),(m-12,.35),(m-5 if m>66 else m-8,.4)):
            f=hz(v);w=sum(np.sin(2*np.pi*f*k*q+.3*np.sin(2*np.pi*5.3*q))/k**1.1 for k in(1,2,3,4,6))*np.minimum(1,q/.06)*np.minimum(1,(q[-1]-q)/.05);put(src,w,t,g)
        t+=d*bt
    x=np.interp(ph*SR,np.arange(len(src)),src);x=bp(x,420,2600);x=np.tanh(x*2.2)+.07*bp(r.normal(size=n),1500,5000);x*=np.interp(tt,[0,.4,30,34],[0,1,1,0]);save('hautparleur',rev(x,2.6,.42,2600),.8)
def fredonne():
    x=np.zeros(int(16*SR));t=.3;bt=.74
    for m,d in MEL[:8]:
        q=T(d*bt*.96);f=hz(m+5)*(1+.010*np.sin(2*np.pi*5.1*q)*np.minimum(1,q/.5)-.03*np.exp(-q*16));p=2*np.pi*np.cumsum(f)/SR;e=np.minimum(1,q/.09)*np.minimum(1,(q[-1]-q)/.14);w=(np.sin(p)+.22*np.sin(2*p)+.07*np.sin(3*p))*e;w+=bp(r.normal(size=len(q)),900,4200)*.10*e;put(x,w,t);t+=d*bt
    save('fredonne',rev(x[:int((t+.5)*SR)],3.4,.62,3000),.75)
def syll(q,n,f1,f2,f3):
    x=q.normal(size=n);return sum(g*bp(x,f*.86,f*1.16) for f,g in((f1,1),(f2,.9),(f3,.5)))+.25*bp(x,3800,8000)
def murmures():
    for i in range(4):
        q=np.random.default_rng(200+i);x=np.zeros((int(3.6*SR),2))
        for v in range(4):
            t=q.random()*.7;p=q.random()
            while t<2.9:
                n=int((.07+q.random()*.16)*SR);s=syll(q,n,*[(800,1300,2700),(420,2100,2900),(500,1000,2600),(350,1900,3000)][q.integers(4)])*np.hanning(n);put(x,np.stack([s*p,s*(1-p)],1),t,.4+.6*q.random());t+=n/SR*.85+(.22*q.random() if q.random()<.3 else 0)
        save(f'murmure{i+1}',rev(x,1.6,.35,6000),.7)
def coeur(): t=T(.75);b=lambda f,d:np.sin(2*np.pi*(f*t+14*(1-np.exp(-t*40))/40))*np.exp(-t*d);x=b(48,17);put(x,b(56,20),.23,.7);save('coeur',bp(x,0,160),.95)
def respire():
    n=SR*8;x=np.zeros(n)
    for i in range(4):
        for t0,d,f in((i*2+.05,.72,1500),(i*2+.98,.88,950)):
            q=T(d);s=bp(r.normal(size=len(q)),f*.55,f*1.7)*np.sin(np.pi*(q/d)**.8)**1.6*(1+.25*np.sin(2*np.pi*13*q));put(x,s,t0,.8 if f>1000 else 1)
    loop('respire',x,.5,'64k')
def halete(): q=T(.5);save('sursaute',bp(r.normal(size=len(q)),700,4200)*np.minimum(1,q/.05)*np.exp(-((q-.12)/.14)**2),.7)
def souffle_lui():
    for i in range(3):
        d=2.4+.4*i;q=T(d);e=np.sin(np.pi*(q/d)**.7)**1.3;f=34+5*np.sin(q*3+i)+r.normal(size=len(q)).cumsum()*.004;p=np.cumsum(f)/SR;g=(np.mod(p,1)<.12)*1.;g=bp(g-g.mean(),90,700)*3+bp(g,900,1500)*.8;x=(g+bp(r.normal(size=len(q)),250,1700)*.6)*e;save(f'souffle_lui{i+1}',rev(np.tanh(x),1.2,.25,2500),.85)
def crisse(d,f0,f1,seed,rough=38):
    q=np.random.default_rng(seed);t=T(d);w=q.normal(size=len(t)).cumsum();w=bp(w-w.mean(),.4,6);f=np.linspace(f0,f1,len(t))*(1+.16*nrm(w));p=np.cumsum(f)/SR;s=2*np.mod(p,1)-1;st=(np.mod(np.cumsum(rough*(1+.5*nrm(w)))/SR,1)<.35);return bp(s*(.35+.65*st),260,4200)*np.sin(np.pi*np.clip(t/d,0,1))**.6
def portes():
    x=np.zeros(int(2.2*SR));put(x,crisse(1.5,210,330,1),.1,.6);put(x,crisse(.4,420,300,2),1.35,.3);save('porte_grince',rev(x,1.1,.25),.6)
    t=T(1.1);x=sum(np.sin(2*np.pi*f*t)*np.exp(-t*d)*g for f,d,g in((58,8,1),(97,12,.7),(163,19,.4)))+bp(r.normal(size=len(t)),200,2600)*np.exp(-t*36)*.9;save('porte_claque',rev(np.tanh(x*1.6),1.3,.3),.95)
    x=np.zeros(int(.7*SR))
    for a in(0,.13,.42): k=T(.12);put(x,sum(np.sin(2*np.pi*f*k)*np.exp(-k*55) for f in(940,1720,2650))+bp(r.normal(size=len(k)),1200,6000)*np.exp(-k*110),a,.5+a)
    save('verrou',rev(x,.7,.2),.6)
    x=np.zeros(int(.8*SR))
    for a in(0,.2): k=T(.25);put(x,np.sin(2*np.pi*120*k)*np.exp(-k*26)+bp(r.normal(size=len(k)),500,2600)*np.exp(-k*50)*.8,a,1-a)
    save('porte_fermee',rev(x,.7,.2),.75)
    x=np.zeros(int(3.6*SR))
    for a in(0,.62,1.24): k=T(.6);put(x,np.sin(2*np.pi*(62*k+1.4*np.exp(-k*18)))*np.exp(-k*9)+bp(r.normal(size=len(k)),150,1400)*np.exp(-k*34)*.7,a,1)
    save('coups',rev(np.tanh(x*1.5),1.8,.35,2200),.95)
def cloche(): # une cloche de village : partiels inharmoniques, longue résonance
    x=np.zeros(int(6*SR));k=T(5.5)
    for f,g,d in((98,.6,.45),(196,1,.6),(233,.7,.75),(294,.45,.9),(392,.55,1.1),(494,.25,1.5),(587,.2,1.9),(784,.12,2.6)): x[:len(k)]+=g*np.sin(2*np.pi*f*(1+.0015*np.sin(2*np.pi*1.7*k))*k)*np.exp(-k*d)
    a=T(.06);put(x,bp(r.normal(size=len(a)),900,5000)*np.exp(-a*80),0,1.4);save('cloche',rev(x,2.5,.35,3000),.95,fo=.6)
def craque():
    for i in range(3):
        x=np.zeros(int(1.5*SR));put(x,crisse(.5+.2*i,130+60*i,170+40*i,20+i,24+9*i),.03,.8);k=T(.1);put(x,bp(r.normal(size=len(k)),400,3200)*np.exp(-k*90),.45+.1*i,.7);save(f'craque{i+1}',rev(x,1.0,.3),.6)
def chocs():
    def bang(f,d,seed): q=np.random.default_rng(seed);t=T(d);return np.tanh((np.sin(2*np.pi*(f*t+f*.9*(1-np.exp(-t*24))/24))*np.exp(-t*3.2)*1.6+bp(q.normal(size=len(t)),70,900)*np.exp(-t*7))*1.7)
    def cluster(ms,d,seed,a=.006):
        q=np.random.default_rng(seed);t=T(d);x=0
        for m in ms: f=hz(m)*(1+.012*np.sin(2*np.pi*(6+q.random()*3)*t));p=np.cumsum(f)/SR+q.random();x=x+(2*np.mod(p,1)-1)
        return bp(x,300,6500)*np.minimum(1,t/a)*np.exp(-t*2.3)
    a=nrm(bang(44,2.6,1))+.75*nrm(cluster((74,75,80,81,86.5,87,92.3),2.6,2));save('choc1',rev(np.tanh(a*1.6),2.2,.28,5000),.98)
    a=nrm(bang(38,2.8,3))*1.1+.6*nrm(cluster((62,63,68,69,73.4,75),2.8,4));put(a,nrm(cluster((86,87,93),1.4,5)),.10,.5);save('choc2',rev(np.tanh(a*1.5),2.4,.3,4200),.98)
    t=T(3.2);x=nrm(cluster((50,51,56,57,62.4),3.2,6,1.9))*np.minimum(1,t/2.2)**2*(t<2.6);put(x,nrm(bang(33,.6,7)),2.55,1.);save('montee',rev(x,1.8,.3),.85)
    t=T(3);save('sourd',rev(np.sin(2*np.pi*(31*t+20*(1-np.exp(-t*9))/9))*np.exp(-t*1.5),2,.3,900),.95)
def cri():
    d=2.6;t=T(d);q=np.random.default_rng(9);w=nrm(bp(q.normal(size=len(t)).cumsum()-0,1,14));f=np.interp(t,[0,.12,.7,1.6,2.6],[240,610,540,380,140])*(1+.13*w);x=0
    for k in(1,1.017,1.51,.502): p=np.cumsum(f*k)/SR;x=x+(2*np.mod(p,1)-1)
    x=x*(1+.7*np.sign(np.sin(2*np.pi*67*t)))+q.normal(size=len(t))*1.6;x=bp(x,900,2100)*1.1+bp(x,2600,4300)*.8+bp(x,200,600)*.7;x=np.tanh(x*1.3)*np.minimum(1,t/.02)*np.interp(t,[0,1.5,2.6],[1,.8,0]);save('cri',rev(x,1.8,.25,6500),.98)
def objets():
    k=T(.07);save('clic',np.concatenate([bp(r.normal(size=len(k)),1500,7000)*np.exp(-k*180),np.zeros(600)]),.5)
    x=np.zeros(int(.9*SR))
    for i in range(7): q=T(.12);put(x,bp(r.normal(size=len(q)),1800,9000)*np.hanning(len(q)),i*.085+r.random()*.04,.3+.7*r.random())
    save('papier',x,.45)
    x=np.zeros(int(.5*SR));put(x,grain(.2,600,5000,60,3,301),0,1);k=T(.3);put(x,np.sin(2*np.pi*330*k)*np.exp(-k*30),.05,.1);save('prend',x,.55)
    x=np.zeros(int(3.2*SR));k=T(.5);put(x,np.sin(2*np.pi*88*k)*np.exp(-k*13)+bp(r.normal(size=len(k)),500,5000)*np.exp(-k*38)*.8+.4*np.sin(2*np.pi*760*k)*np.exp(-k*24),0,1);q=T(2.8);f=np.interp(q,[0,1.8,2.8],[18,50,50]);p=np.cumsum(f)/SR;put(x,sum(np.sin(2*np.pi*p*m)/m**.6 for m in(1,2,3,4,6,8))*np.interp(q,[0,.4,1.7,2.8],[0,.5,1,.0]),.3,.25);save('levier',rev(x,1.4,.25),.85)
    x=np.zeros(int(1.0*SR))
    for a in(0,.05,.07,.16,.19,.3): k=T(.05);put(x,r.normal(size=len(k))*np.exp(-k*120),a,.3+.7*r.random())
    save('etincelle',bp(x,1500,11000),.6)
    x=np.zeros(int(1.4*SR));k=T(.4)
    for a,f in((0,1),(.03,1.4),(.09,.8),(.2,1.8),(.33,1.2),(.5,2)): put(x,sum(np.sin(2*np.pi*m*f*k)*np.exp(-k*(16+m/160)) for m in(1450,2310,3170,4720)),a,.3+.5*r.random())
    x+=np.pad(bp(r.normal(size=int(.5*SR)),2500,10000)*np.exp(-T(.5)*11),(0,len(x)-int(.5*SR)));save('verre',rev(x,.9,.2,8000),.7)
    x=np.zeros(int(1.2*SR))
    for i in range(9): k=T(.03);put(x,bp(r.normal(size=len(k)),1600,5500)*np.exp(-k*150),i*.115+r.normal()*.008,.6)
    save('manivelle',x,.55)
    n=SR*3;t=np.arange(n)/SR;x=np.zeros(n)
    for a in(0,.42,.84,1.26): q=T(.36);put(x,bp(np.sign(np.sin(2*np.pi*27*q))+r.normal(size=len(q))*.7,60,1100)*np.hanning(len(q)),a,1-a*.3)
    save('moteur',x,.7)
def aube():
    n=SR*32;o=nap(n,[130.8,196,261.6,329.6,392],[0,.002,-.002],.06,9,3);o=nrm(o)*(.6+.4*(per(n,7,77)*.5+.5))[:,None]*.7+.10*np.stack([circ(n,G(900,.5)),circ(n,G(900,.5))],1);loop('aube',o,.7)
# ---------------------------------------------------------------- le grand magasin
def st(x,p=.5): return np.stack([x*np.cos(p*1.5708),x*np.sin(p*1.5708)],1)*1.2
def replie(x,n): y=x[:n].copy();k=len(x)-n;y[:k]+=x[n:n+k];return y                 # la queue revient au début : boucle sans couture
def coup(fs,d,bruit=.3,a=200,b=2600,k0=36,seed=0): # objet frappé : modes propres et contact
    q=np.random.default_rng(seed);t=T(d);return sum(np.sin(2*np.pi*f*t+q.random()*6)*np.exp(-t*k)*g for f,k,g in fs)+bruit*bp(q.normal(size=len(t)),a,b)*np.exp(-t*k0)
def tole(d,seed,f=1): # paroi de conduit : modes de tôle mince, longue résonance
    q=np.random.default_rng(seed);return coup([(m*f*(1+q.normal()*.02),5+m/70,g) for m,g in((74,1),(118,.8),(163,.7),(236,.5),(331,.45),(478,.3),(702,.2),(1040,.12))],d,.35,120,1800,24,seed)
def nuit_magasin():
    n=SR*30;t=np.arange(n)/SR;x=np.stack([circ(n,G(90,.7))*(.6+.3*per(n,7,401+c))+circ(n,G(330,.25))*.10*(.6+.4*per(n,9,403)) for c in(0,1)],1)*.8;x+=(np.sin(2*np.pi*50*t)*.05+np.sin(2*np.pi*100*t+.4)*.045+np.sin(2*np.pi*150*t)*.012)[:,None]
    y=np.zeros((n+SR*6,2));q=np.random.default_rng(404)
    for i in range(9): w=crisse(.25+.5*q.random(),90+130*q.random(),110+150*q.random(),410+i,18+20*q.random());put(y,rev(st(w,q.random()),3.6,.8,1500),q.random()*29,.05+.09*q.random())
    for i in range(6): put(y,rev(st(tole(1.2,420+i,.7+.6*q.random()),q.random()),4,.9,900),q.random()*29,.05+.08*q.random())
    loop('nuit_magasin',x+replie(y,n),.7)
def cave():
    n=SR*28;x=np.stack([circ(n,G(56,.5))*(.7+.3*per(n,7,431+c))+circ(n,G(640,.5))*.05*(.5+.5*per(n,11,433+c)) for c in(0,1)],1);y=np.zeros((n+SR*5,2));q=np.random.default_rng(434)
    for i in range(22): f=700+q.random()*1500;t=T(.2);d=np.sin(2*np.pi*f*(t+.9*t*t))*np.exp(-t*36);put(y,rev(st(d,q.random()),2.6,.75,4500),q.random()*27,.10+.22*q.random())
    for i in range(5):
        a=q.random()*26
        for k in range(1+q.integers(3)): put(y,rev(st(coup([(212,9,1),(417,13,.6),(873,20,.4),(1490,30,.2)],1,.2,300,2500,40,440+i),q.random()),3.2,.85,1600),a+k*.34,.10+.08*q.random())
    loop('cave',x+replie(y,n),.75)
def feu():
    n=SR*9;x=np.stack([circ(n,G(130,.9))*(.55+.35*per(n,40,451+c))+circ(n,G(1500,.9))*.10*np.clip(per(n,60,453+c)+.3,0,1) for c in(0,1)],1);y=np.zeros((n+SR,2));q=np.random.default_rng(455)
    for i in range(170):
        l=int((.001+.006*q.random()**2)*SR)+20;g=bp(q.normal(size=l+300),900+q.random()*2500,11000)[:l]*np.exp(-np.arange(l)/l*5);put(y,st(g,.2+.6*q.random()),q.random()*8.9,.15+1.1*q.random()**4)
    for i in range(9): put(y,st(coup([(320+q.random()*300,60,1),(900,90,.5)],.12,1.2,700,7000,90,460+i),.3+.4*q.random()),q.random()*8.8,.25+.3*q.random())
    loop('feu',np.tanh(nrm(x)*.9+replie(y,n)/np.abs(y).max()*1.6),.75)
def chaudiere():
    n=SR*12;t=np.arange(n)/SR;x=[];
    for c in(0,1): a=circ(n,G(62,.6))*(.7+.25*per(n,50,471+c))+circ(n,G(210,.7))*.35*(.6+.4*per(n,80,473+c))+circ(n,G(1700,.7))*.05*(.5+.5*per(n,120,475+c));x.append(a)
    x=np.stack(x,1)*(1+.18*np.sin(2*np.pi*1.5*t))[:,None]+(.10*np.sin(2*np.pi*48*t)+.05*np.sin(2*np.pi*96*t))[:,None];loop('chaudiere',np.tanh(x*1.2),.8)
def voix(q,d,f0,forme,souffle=.15): # source glottale et formants
    t=T(d);f=f0*(1+.05*np.sin(np.pi*t/d*1.3+q.random()*3)+.012*np.sin(2*np.pi*5.5*t+q.random()*6));p=np.cumsum(f)/SR;g=(np.mod(p,1)-.5)*2;g=g*(1-souffle)+q.normal(size=len(t))*souffle*2;return sum(a*bp(g,F_*.88,F_*1.13) for F_,a in zip(forme,(1,.55,.25)))*np.sin(np.pi*np.clip(t/d,0,1))**.7
VOY=((730,1200,2500),(480,1900,2600),(330,2200,2950),(560,950,2450),(360,800,2300),(500,1500,2500))
def foule():
    n=SR*26;y=np.zeros((n+SR*5,2));q=np.random.default_rng(481)
    for v in range(46):
        enf=v%3==0;f0=(290+80*q.random()) if enf else (110+110*q.random());p=q.random();t0=q.random()*24;loin=.25+.75*q.random()**2
        for ph in range(1+q.integers(3)):
            t=t0+ph*2.2;m=np.zeros(int(3*SR));tt=0
            for k in range(3+q.integers(6)):
                d=.09+.15*q.random();put(m,voix(q,d,f0*(1.12-.04*k)*(1+.08*q.normal()),[z*(1.2 if enf else 1) for z in VOY[q.integers(6)]]),tt,.6+.5*q.random())
                if q.random()<.5: put(m,bp(q.normal(size=int(.06*SR)),2500,7500)*np.hanning(int(.06*SR))*.10,tt-.03 if tt>.03 else 0)
                tt+=d*.92
            put(y,st(nrm(m),p),t%25.5,.10+.30*loin)
    for i in range(7): # rires d'enfants
        p=q.random();t=q.random()*24;f0=380+120*q.random()
        for k in range(4+q.integers(4)): put(y,st(nrm(voix(q,.11,f0*(1-.035*k),(850,1500,2900),.3)),p),t+k*.15,.22*(1-.09*k))
    for i in range(90): put(y,st(coup([(140,60,1),(900,110,.4)],.1,.8,700,5000,90,490+i%9),q.random()),q.random()*25.5,.05+.06*q.random())
    y=rev(y,3.4,.55,3800)[:n+SR*5];x=replie(y,n);loop('foule',x+.05*np.stack([circ(n,G(500,.8)) for _ in(0,1)],1),.75)
def dormeurs(): # une centaine de petites respirations qui ne tombent jamais ensemble
    n=SR*24;y=np.zeros((n+SR*3,2));q=np.random.default_rng(501)
    for v in range(15):
        P=24/round(24/(2.6+1.6*q.random()));p=q.random();g=.15+.85*q.random()**2;o=q.random()*P;f=1.1+.5*q.random()
        for k in range(round(24/P)):
            for t0,d,a,b in((0,P*.36,900*f,2600*f),(P*.46,P*.44,480*f,1700*f)): z=T(d);put(y,st(bp(q.normal(size=len(z)),a,b)*np.sin(np.pi*z/d)**1.8,p),(o+k*P+t0)%24,g*.5)
    for i in range(3): put(y,st(nrm(voix(q,.5,330,(600,1200,2600),.5)),q.random()),q.random()*23,.10) # un petit gémissement, parfois
    loop('dormeurs',replie(rev(y,1.2,.25,3500)[:n+SR*3],n),.6)
def train():
    n=SR*6;t=np.arange(n)/SR;x=circ(n,G(900,.7))*.16+.06*sum(np.sin(2*np.pi*100*k*t)/k for k in(1,2,3,5));y=np.zeros(n+SR);q=np.random.default_rng(511);P=.5
    for k in range(12):
        for a,g in((0,1),(.075,.7),(.20,.55),(.27,.4)): put(y,coup([(1240,70,.5),(2380,95,.45),(3650,120,.3),(410,60,.5)],.1,.5,1200,7000,110,512+k%4),k*P+a+q.random()*.004,g*.5)
    loop('train',x+replie(y,n),.55,'80k')
def escalator():
    n=SR*6;t=np.arange(n)/SR;x=.35*sum(np.sin(2*np.pi*49*k*t+k)/k for k in(1,2,3,4,6))+circ(n,G(260,.8))*.4;y=np.zeros(n+SR)
    for k in range(10): put(y,coup([(182,24,1),(377,34,.6),(905,50,.3)],.35,.5,300,3200,46,521+k%3),k*.6,.35);put(y,crisse(.22,410,350,525+k%3,30),k*.6+.24,.05)
    loop('escalator',x+replie(y,n),.6,'80k')
def tictac():
    n=SR*4;y=np.zeros(n+SR)
    for k in range(8): put(y,coup([(2100 if k%2 else 1650,120,.6),(3900,170,.4),(520,60,.5)],.16,.7,1500,9000,190,530+k%2),k*.5,1 if k%2 else .8)
    loop('tictac',np.tanh(replie(y,n)*2.2)+circ(n,G(300,.8))*.002,.5,'64k')
def velours(): # une étoffe lourde qui traîne
    n=SR*20;x=[]
    for c in(0,1): a=circ(n,G(420,.8))*np.clip(per(n,22,541)+.25,0,1)**1.4+circ(n,G(1900,.6))*np.clip(per(n,31,543+c)+.05,0,1)**1.6*.45+circ(n,G(85,.6))*.5*(.6+.4*per(n,9,545+c));x.append(a)
    y=np.zeros((n+SR*2,2));q=np.random.default_rng(547)
    for k in range(11): put(y,st(np.sin(2*np.pi*(39*T(.7)+.5*(1-np.exp(-T(.7)*20))))*np.exp(-T(.7)*8),.5),k*1.8,.22)
    loop('velours',np.stack(x,1)+replie(y,n),.6)
def gorge(d,f0,seed,ap=.12): # vibration du fond de la gorge
    q=np.random.default_rng(seed);t=T(d);w=nrm(bp(q.normal(size=len(t)).cumsum(),.5,9));f=f0*(1+.12*w);p=np.cumsum(f)/SR;g=(np.mod(p,1)<ap)*1.;g=g-g.mean();return bp(g,70,420)*3+bp(g,480,900)*1.5+bp(g,1300,1900)*.45
def ronfle_(d,f0,seed):
    q=np.random.default_rng(seed);t=T(d);i=d*.46;a=gorge(d,f0,seed)*np.where(t<i,np.sin(np.pi*np.clip(t/i,0,1))**.8,0);b=bp(q.normal(size=len(t)),220,1200)*np.where(t>i+.25,np.sin(np.pi*np.clip((t-i-.25)/(d-i-.25),0,1))**1.5,0)*.30;c=bp(q.normal(size=len(t)),500,1500)*np.where(t<i,np.sin(np.pi*np.clip(t/i,0,1)),0)*.12;return a+b+c
def ronfles():
    for i in range(3): save(f'ronfle{i+1}',rev(np.tanh(ronfle_(3.4+.5*i,27+3*i,551+i)*1.5),1.5,.25,2600),.85)
    n=SR*16;y=np.zeros(n+SR*3)
    for k in range(3): put(y,np.tanh(ronfle_(4.9,[23,25,22][k],561+k)*1.5),k*5.33,1)
    loop('ronfle_lent',replie(rev(y,2,.28,2000)[:n+SR*3],n),.8,'96k')
def pas_magasin():
    for i in range(4):
        t=T(.3);x=np.sin(2*np.pi*(64+5*i)*t)*np.exp(-t*30)+.5*bp(r.normal(size=len(t)),120,900)*np.exp(-t*38);put(x,nrm(grain(.22,500,3000,150,2.4,571+i)),.02,.10);save(f'pas_moquette{i+1}',x,.6)
        t=T(.26);x=np.sin(2*np.pi*(96+8*i)*t)*np.exp(-t*40)*.7+bp(r.normal(size=len(t)),500,2600)*np.exp(-t*75)*.6
        if i in(1,2): c=T(.10);put(x,np.sin(2*np.pi*(1450*c+900*c*c))*np.hanning(len(c)),.05,.07)
        save(f'pas_lino{i+1}',x,.65)
    for i in range(3): save(f'pas_metal{i+1}',rev(coup([(137+11*i,14,1),(301+17*i,20,.7),(688,30,.5),(1475+60*i,38,.35),(2710,50,.2)],.8,.5,500,5000,60,581+i),.8,.18),.7)
def pas_lui():
    for i in range(3):
        t=T(1.0);x=np.sin(2*np.pi*(40+3*i)*t+3*np.exp(-t*20))*np.exp(-t*7)+.45*bp(r.normal(size=len(t)),60,300)*np.exp(-t*12);put(x,crisse(.22,140+20*i,110,591+i,22),.10,.10);put(x,nrm(grain(.5,300,2600,160,2,594+i)),.04,.10)
        for b in range(3): put(x,grelot(1700+300*b+40*i,.5,600+b),.05+.05*b+r.random()*.03,.035)
        save(f'pas_lui{i+1}',rev(x,1.0,.16,2500),.9)
def suies():
    for i in range(3): x=grain(1.5,250,4200,700,1.5+.4*i,611+i);y=np.zeros(int(1.7*SR));put(y,nrm(x),0,.8);put(y,nrm(grain(1.2,90,700,160,1.4,614+i)),.05,.6);save(f'suie{i+1}',rev(y,.8,.2,3500),.6)
def raclements(): # il rampe dans la tôle : frottement, coudes, ongles
    for i in range(3):
        q=np.random.default_rng(621+i);x=np.zeros(int(4.6*SR));t=0
        while t<3.6:
            d=.5+.7*q.random();z=T(d);fr=bp(q.normal(size=len(z))*(1+.8*np.sign(np.sin(2*np.pi*(24+14*q.random())*z))),140,1700)*np.sin(np.pi*z/d)**.8;put(x,nrm(fr),t,.5+.2*q.random());t+=d*.8;put(x,nrm(tole(1.1,630+int(t*9)+i,.8+.5*q.random())),t,.55+.4*q.random())
            if q.random()<.6: put(x,crisse(.35,900+500*q.random(),1500,640+int(t*7)+i,52),t+.05,.07)
            t+=.12+.25*q.random()
        save(f'racle{i+1}',rev(x,1.8,.4,2300),.85)
def conduits():
    x=np.zeros(int(3.4*SR))
    for a,g,f in((0,1,1),(.31,.55,1.15),(.52,.8,.86),(1.18,.5,1.05)): put(x,nrm(tole(1.8,651+int(a*50),f)),a,g)
    save('conduit',rev(np.tanh(x*1.2),2.6,.42,1900),.92)
    x=np.zeros(int(2.4*SR));put(x,nrm(tole(1.4,655,.8)),0,.5);t=T(1.2);put(x,np.sin(2*np.pi*(43*t+1.6*(1-np.exp(-t*16))))*np.exp(-t*5.5),.16,1.3);put(x,nrm(grain(1.6,200,3600,900,2.4,656)),.18,.5);put(x,nrm(coup([(118,16,1),(244,22,.6)],.6,.6,300,2400,30,657)),.62,.5);save('chute',rev(np.tanh(x*1.3),1.8,.3,2600),.95)
def feux():
    q=np.random.default_rng(661);z=T(1.9);sif=bp(q.normal(size=len(z)),1800,9000)*np.minimum(1,z/.03)*np.exp(-z*2.4);x=np.zeros(int(3.2*SR));put(x,nrm(sif),0,.55);g=gorge(2.2,46,662,.3)*np.interp(T(2.2),[0,.15,.9,2.2],[0,1,.8,0])*(1+.5*np.sin(2*np.pi*23*T(2.2)));put(x,nrm(g),.08,1);put(x,nrm(tole(1.6,663,1)),.9,.7);save('repousse',rev(np.tanh(x*1.3),2.2,.35,3500),.95)
    z=T(1.6);x=bp(q.normal(size=len(z)),500,5200)*np.minimum(1,z/.04)*np.exp(-z*3.2)+.8*np.sin(2*np.pi*52*z)*np.exp(-z*9);put(x,nrm(grain(1.3,400,4000,260,2.2,664)),.1,.3);save('etouffe',rev(x,1.2,.25,3000),.8)
    x=np.zeros(int(1.5*SR));put(x,nrm(grain(.24,2200,9500,420,1.2,665)),0,.8);z=T(1.1);put(x,bp(q.normal(size=len(z)),700,6500)*np.minimum(1,z/.03)*np.exp(-z*5),.20,.55);save('allumette',x,.55)
    z=T(2.4);x=bp(q.normal(size=len(z)),70,700)*np.interp(z,[0,.22,.6,2.4],[0,1,.55,0])+.3*bp(q.normal(size=len(z)),900,5000)*np.interp(z,[0,.12,.5,2.4],[0,1,.3,0]);w=nrm(grain(2.0,1200,9000,130,1.2,666));put(x,w,.3,.35*np.abs(x).max());save('embrase',rev(x,1.4,.22,4500),.9)
    z=T(2.6);x=bp(q.normal(size=len(z)),2300,11000)*np.minimum(1,z/.05)*np.exp(-z*1.5)+.18*np.sin(2*np.pi*np.cumsum(2900-200*z)/SR)*np.exp(-z*2.5)*np.minimum(1,z/.1);save('vapeur',rev(x,1.2,.2,8000),.6)
def lui():
    x=np.zeros(int(2.3*SR));q=np.random.default_rng(671)
    for a,d in((0,.34),(.52,.30),(.95,.85)): z=T(d);w=bp(q.normal(size=len(z)),500,2600)*np.sin(np.pi*(z/d)**1.4)**1.2+.35*nrm(gorge(d,58,672+int(a*9)))*np.sin(np.pi*z/d);put(x,nrm(w),a,.8+.2*a)
    save('renifle',rev(x,.9,.18,3000),.75)
    x=np.zeros(int(5.4*SR)) # trois « ho » trop lents, trop graves
    for k,(a,d) in enumerate(((.05,.62),(1.05,.66),(2.15,1.35))):
        z=T(d);f=np.interp(z,[0,.10,d],[62,74-7*k,41-4*k])*(1+.03*np.sin(2*np.pi*7*z));p=np.cumsum(f)/SR;g=np.mod(p,1)**2*2-.66+.35*(np.mod(p*.5,1)<.5);g=g+q.normal(size=len(z))*.35*np.exp(-z*6);v=bp(g,330,520)*1.2+bp(g,650,900)*.7+bp(g,60,190)*1.4+bp(g,2100,2700)*.12;h=bp(q.normal(size=len(z)),350,1500)*np.exp(-z*24)*1.2;put(x,(v+h)*np.minimum(1,z/.05)*np.minimum(1,(d-z)/.25),a,1-.08*k)
    save('rire',rev(np.tanh(x*1.2),3.2,.38,2600),.95)
    x=np.zeros(int(1.1*SR));t=0
    while t<.8: put(x,coup([(420+q.random()*500,80,1),(1300+q.random()*900,130,.6)],.1,.9,500,5000,150,680+int(t*40)),t,.2+.8*q.random()**2);t+=.02+.09*q.random()
    put(x,crisse(.8,170,240,684,17),.02,.25);save('tourne_tete',rev(x,.9,.22,4000),.7)
def choses():
    q=np.random.default_rng(690);z=T(1.1);e=np.zeros(len(z))
    for a,d in((.0,.35),(.28,.3),(.55,.45)): i=int(a*SR);n=min(len(z)-i,int(d*SR));e[i:i+n]+=np.hanning(n)*(.6+.4*q.random())
    x=bp(q.normal(size=len(z)),350,3800)*e*(1+.5*nrm(bp(q.normal(size=len(z)),0,30)));save('drap',x,.55)
    x=np.zeros(int(1.8*SR));z=T(1.7);v=bp(q.normal(size=len(z)),500,3000)*(.35+.65*(nrm(bp(q.normal(size=len(z)),0,9))>-.05));put(x,np.tanh(v*1.5),0,.5);put(x,coup([(900,60,1)],.08,1.5,900,4000,90,691),0,.9);w=T(.16);put(x,np.sin(2*np.pi*1180*w)*np.hanning(len(w)),1.5,.25);save('radio',bp(x,350,3200),.55)
    x=np.zeros(int(2.2*SR));t=.05 # la plume qui écrit un nom
    while t<1.9: d=.05+.11*q.random();z=T(d);put(x,bp(q.normal(size=len(z))*(1+.7*np.sign(np.sin(2*np.pi*(170+60*q.random())*z))),1700+900*q.random(),8500)*np.sin(np.pi*z/d)**.6,t,.4+.6*q.random());t+=d*.9+(.10*q.random() if q.random()<.35 else 0)
    save('plume',rev(x,.7,.15,7000),.7)
    x=np.zeros(int(5.6*SR))
    for a in(.0,2.7):
        for k in range(46): put(x,sum(np.sin(2*np.pi*f*T(.5)+f)*np.exp(-T(.5)*d)*g for f,d,g in((1180 if k%2 else 1420,9,1),(2790 if k%2 else 3310,14,.5),(5120,24,.25)))+.4*bp(q.normal(size=len(T(.5))),2000,8000)*np.exp(-T(.5)*260),a+k*.036,.22)
    save('telephone',rev(x,1.8,.25,5500),.85)
    x=np.zeros(int(.8*SR));put(x,coup([(310,40,1),(720,55,.7),(1490,80,.4)],.3,.7,700,5000,80,692),0,1);put(x,coup([(410,50,1),(980,70,.6)],.25,.7,700,5000,90,693),.17,.7);put(x,sum(np.sin(2*np.pi*f*T(.5))*np.exp(-T(.5)*16) for f in(1180,1420))*.10,.18,1);save('decroche',x,.6)
    x=np.zeros(int(1.0*SR))
    for a in(0,.05,.09,.16,.24,.38,.5): put(x,sum(np.sin(2*np.pi*f*(1+.03*q.normal())*T(.3))*np.exp(-T(.3)*(22+f/300)) for f in(3400,5200,7600)),a,.3+.7*q.random())
    save('monnaie',x,.45)
    x=np.zeros(int(1.7*SR));put(x,coup([(150,28,1),(420,40,.8),(1300,70,.5),(2600,100,.3)],.5,1,500,6000,60,694),.0,1);put(x,coup([(210,40,1),(980,60,.5)],.3,.8,700,5000,80,695),.16,.6);put(x,sum(np.sin(2*np.pi*f*T(1.3))*np.exp(-T(1.3)*d)*g for f,d,g in((1960,4,1),(3930,7,.5),(5870,11,.3))),.05,.35);save('pointe',rev(x,1.0,.18,6000),.75)
    x=np.zeros(int(1.0*SR));put(x,coup([(260,50,1),(690,70,.6)],.2,.9,600,4000,90,696),0,.7);put(x,coup([(110,30,1),(230,40,.6)],.4,.6,200,2500,50,697),.10,1);save('bouton',x,.6)
    z=T(6.0);f=np.interp(z,[0,.7,5.0,5.5,6],[14,47,47,20,8]);p=np.cumsum(f)/SR;x=sum(np.sin(2*np.pi*p*k+k)/k**.8 for k in(1,2,3,4,6,9))*np.interp(z,[0,.5,5,5.6,6],[.2,1,1,.4,0])*.4+bp(q.normal(size=len(z)),90,900)*.25*np.interp(z,[0,.7,5,5.6,6],[0,1,1,.2,0])
    for k in range(9): put(x,coup([(174,24,1),(366,30,.5)],.4,.5,200,2000,40,700+k),.6+k*.52,.35)
    put(x,nrm(tole(.5,709,1.3)),5.45,1.1);save('ascenseur',rev(x,1.8,.3,2600),.8)
    x=np.zeros(int(3.0*SR))
    for k in range(34): t=2.1*(k/34)**.9;put(x,coup([(430+q.random()*90,26,1),(1120+q.random()*200,34,.7),(2350,44,.5),(3900,60,.3)],.35,.6,900,7000,70,710+k%7),t+q.random()*.012,.25+.35*q.random())
    put(x,nrm(coup([(92,9,1),(287,14,.8),(760,20,.5),(1610,28,.3)],1.0,.9,300,5000,30,719)),2.12,1.7);save('grille',rev(x,1.8,.3,4500),.85)
    x=np.zeros(int(2.6*SR));bille=[(2650,16,1),(4120,24,.6),(6300,40,.3),(880,30,.35)]
    for a,g in((0,1),(.38,.6),(.62,.4),(.78,.28),(.89,.2),(.96,.14)): put(x,coup(bille,.35,.3,2500,9000,130,721),a,g)
    z=T(1.5);put(x,bp(q.normal(size=len(z)),900,3600)*np.exp(-z*2.2)*(1+.5*np.sin(2*np.pi*9*z*np.exp(-z*.4))),1.0,.10);save('boule_tombe',rev(x,1.8,.3,7000),.65)
    z=T(3.6);x=bp(q.normal(size=len(z)),200,1500)*.5*np.interp(z,[0,.4,3,3.6],[0,1,1,0])
    for k in range(120): f=260+q.random()*900;w=T(.09);put(x,np.sin(2*np.pi*f*(w+1.6*w*w))*np.hanning(len(w)),q.random()*3.3,.25*q.random())
    save('eau',rev(x,1.4,.3,3000),.7)
    x=np.zeros(int(2.0*SR));put(x,nrm(crisse(.45,700,1100,731,60)),0,.35);put(x,nrm(grain(1.1,250,4200,320,2.6,732)),.45,1)
    for k in range(14): put(x,coup([(260+q.random()*420,55,1),(1100+q.random()*600,90,.5)],.15,.8,500,5000,90,733+k),.48+q.random()**2*.8,.3+.5*q.random())
    save('charbon',rev(x,1.2,.22,3500),.85)
    x=sum(np.sin(2*np.pi*f*T(4)+f)*np.exp(-T(4)*d)*g for f,d,g in((311,.9,1),(622,1.6,.5),(782,1.9,.45),(1244,3,.3),(1866,5,.2)))+.5*bp(q.normal(size=int(4*SR)),900,5000)*np.exp(-T(4)*90);save('horloge',rev(x,2.4,.35,4500),.8)
F=[cloche,drone1,drone2,poursuite,courant,pas_bois,pas_pierre,pas_lui,grelots,boite,hautparleur,fredonne,murmures,coeur,respire,halete,souffle_lui,portes,craque,chocs,cri,objets,aube,
   nuit_magasin,cave,feu,chaudiere,foule,dormeurs,train,escalator,tictac,velours,ronfles,pas_magasin,suies,raclements,conduits,feux,lui,choses]
def go(i):
    globals()['r']=np.random.default_rng(1000+i)
    try: F[i]();return F[i].__name__
    except Exception as e: import traceback;return 'ERREUR '+F[i].__name__+' '+traceback.format_exc()[-500:]
if __name__=='__main__':
    S=[i for i,f in enumerate(F) if len(sys.argv)<2 or f.__name__ in sys.argv[1:]]
    with Pool(4) as p:
        for n in p.imap_unordered(go,S): print(n,flush=True)
