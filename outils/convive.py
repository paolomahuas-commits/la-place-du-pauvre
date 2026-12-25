"""La Convive : une très haute femme drapée dans les nappes du village. Même squelette que l'ancien corps, pour hériter de ses mouvements.
python outils/convive.py [bas] -> assets/models/convive.glb"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from sdf import *
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets','models')
BAS=len(sys.argv)>1 and sys.argv[1]=='bas';VITE='vite' in sys.argv
reset()
R=np.random.default_rng(12)
# --- squelette : Y haut, face vers +Z ; bras écartés au repos pour ne pas souder les manches au corps
TH=.62;EP=.300
def ec(q,x):
    c,s=np.cos(x*TH),np.sin(x*TH);u,v=q[0]-x*EP,q[1]-1.93;return(x*EP+u*c-v*s,1.93+u*s+v*c,q[2])
B=[('racine',None,(0,0,0),(0,.2,0),.01),('bassin','racine',(0,1.10,0),(0,1.34,0),.30),('dos','bassin',(0,1.34,0),(0,1.66,.0),.32),('torse','dos',(0,1.66,0),(0,1.98,.02),.30),('cou','torse',(0,1.98,.02),(0,2.09,.09),.10),('tete','cou',(0,2.09,.09),(0,2.40,.11),.20),
('machoire','tete',(0,2.13,.09),(0,1.98,.19),.05),('barbeG','tete',(.075,2.17,.13),(.10,1.80,.20),.05),('barbeD','tete',(-.075,2.17,.13),(-.10,1.80,.20),.05),('bonnet1','tete',(0,2.42,.05),(.07,2.55,-.12),.06),('bonnet2','bonnet1',(.07,2.55,-.12),(.17,2.36,-.27),.06)]
for s,x in(('G',1),('D',-1)):
    B+=[('bras'+s,'torse',ec((x*EP,1.93,.0),x),ec((x*(EP+.05),1.38,-.02),x),.10),('avant'+s,'bras'+s,ec((x*(EP+.05),1.38,-.02),x),ec((x*(EP+.06),.84,.06),x),.08),('main'+s,'avant'+s,ec((x*(EP+.06),.84,.06),x),ec((x*(EP+.06),.68,.10),x),.07),('doigts'+s,'main'+s,ec((x*(EP+.06),.68,.10),x),ec((x*(EP+.05),.40,.14),x),.08),
    ('cuisse'+s,'bassin',(x*.15,1.10,0),(x*.17,.60,.03),.13),('tibia'+s,'cuisse'+s,(x*.17,.60,.03),(x*.17,.10,-.02),.10),('pied'+s,'tibia'+s,(x*.17,.10,-.02),(x*.19,.04,.22),.08)]
P={b[0]:(np.array(b[2]),np.array(b[3])) for b in B}
def seg(p,n,ra,rb): return cap(p,P[n][0],P[n][1],ra,rb)
YS=[.06,.70,.95,1.12,1.28,1.45,1.62,1.80,1.93,2.02,2.08]
WX=np.interp;RX=[.500,.415,.300,.215,.200,.215,.235,.285,.200,.085,.07];RZ=[.420,.350,.260,.180,.170,.175,.185,.175,.135,.085,.07];CZ=[-.02,-.01,.0,.01,.02,.02,.02,.015,.015,.03,.05]
def corps(p):
    y=p[:,1];rx=np.interp(y,YS,RX);rz=np.interp(y,YS,RZ);cz=np.interp(y,YS,CZ);return(np.hypot(p[:,0]/rx,(p[:,2]-cz)/rz)-1)*np.minimum(rx,rz)*.88
def angle(p): return np.arctan2(p[:,2]-np.interp(p[:,1],YS,CZ),p[:,0])
OURLET=.07
def manteau(p):
    y=p[:,1];a=angle(p);d=corps(p)
    # tissu ou peau : plis tirés, bourrelets au-dessus de la ceinture, ventre creux qui pend
    pli=.020*np.sin(a*8+2.4*np.sin(y*3)+4*fbm(p,1.6,2,2))*np.interp(y,[.1,1.05,1.3,1.9],[2.4,.6,.30,.10])+.022*np.sin(a*13+3*fbm(p,1.3,2,9))*np.clip((1.15-y)/.9,0,1)
    pli+=.013*np.sin(a*19+y*5+3*fbm(p,3,2,4))*np.interp(y,[.6,1.0,1.2],[1.3,.4,.15])
    ceint=np.abs(y-1.13);roul=.030*np.exp(-((y-1.215)/.045)**2)*(1+.4*np.sin(a*5+1))-.020*np.exp(-(ceint/.045)**2);d=d-pli-roul
    tire=np.abs(np.sin(a*3+y*9+5*fbm(p,2.4,3,7)));d=d+.007*np.power(1-tire,5)*np.interp(y,[1.1,1.3,2],[.4,1,1])
    cote=.010*np.maximum(0,np.sin((y-1.38)*44+2.0*np.abs(p[:,0])*6))*np.exp(-((np.abs(p[:,0])-.24)/.09)**2)*np.interp(y,[1.36,1.45,1.72,1.80],[0,1,1,0]);d=d-cote # côtes sous le velours
    for x in(1,-1):
        s='G' if x>0 else 'D';e=smin(seg(p,'bras'+s,.098,.080),seg(p,'avant'+s,.080,.070),.05);u=P['avant'+s][1]-P['bras'+s][0];l=(p-P['bras'+s][0])@(u/np.linalg.norm(u))
        e=e-(.011*np.sin(l*30+9*fbm(p,3.4,3,4)+p[:,2]*13)+.006*np.sin(l*63+11*fbm(p,5,2,6)-p[:,2]*22))*np.interp(l,[0,.25,.55,.7,.95,1.1],[.1,.35,1.3,.6,1.5,1.5]);e=smax(e,l-1.03,.01);d=smin(d,e,.11)
    d=smax(d,(OURLET+.022*np.sin(a*7)+.02*noise(np.stack([a*3,a*0,a*0],1),1.3,3))-y,.015);d=smax(d,y-2.03,.02)
    pass
    # gorge ouverte sous la barbe : la gueule descend dans la poitrine
    return d+.0045*fbm(p,13,3,1)+.0018*fbm(p,46,2,2)
def jambes(p):
    d=np.full(len(p),9.)
    for s,x in(('G',1),('D',-1)):
        e=smin(seg(p,'cuisse'+s,.150,.110),cap(p,P['tibia'+s][0],P['tibia'+s][0]*.45+P['tibia'+s][1]*.55,.112,.104),.05);e=e-.010*np.sin(p[:,1]*36+p[:,2]*12+4*fbm(p,3,2,5));d=np.minimum(d,e)
    return smin(d,ell(p,(0,1.08,0),(.28,.20,.25)),.05)+.005*fbm(p,12,3,3)
def bottes(p):
    d=np.full(len(p),9.)
    for x in(1,-1):
        c=x*.175;e=smin(cap(p,(c,.50,.01),(c,.13,-.02),.112,.080),ell(p,(c+x*.008,.085,.085),(.075,.080,.185)),.06);e=smin(e,ell(p,(c+x*.012,.075,.215),(.058,.060,.095)),.03);e=smax(e,-(p[:,1]-.018),.008)
        e=e-.007*np.sin(p[:,1]*52+p[:,2]*22+4*fbm(p,5,2,8))*np.exp(-((p[:,1]-.22)/.11)**2);t=smax(box(p,(c+x*.008,.020,.10),(.080,.022,.215),.03),-(p[:,1]-.0),.004);e=smin(e,t,.006);d=np.minimum(d,e)
    return d+.003*fbm(p,22,3,5)
def mains(p):
    d=np.full(len(p),9.)
    for s,x in(('G',1),('D',-1)):
        a,b=P['main'+s];u=(b-a)/np.linalg.norm(b-a);lat=np.array([0,0,1.]);nor=np.cross(u,lat);nor/=np.linalg.norm(nor);nor*=-x if nor[0]*x<0 else x
        nor=np.array([-x*abs(nor[0]),nor[1] if nor[0]*-x>0 else -nor[1],nor[2]])                                              # vers la paume
        d=smin(d,cap(p,a-u*.10,a+u*.02,.050,.043),.03);pa=a+u*.095;q=p-pa;l=np.stack([q@u,q@lat,q@nor],1);d=smin(d,ell(l,(0,0,0),(.095,.066,.032)),.03)
        for f in range(4):
            z=(f-1.5)*.034;L=[.150,.178,.172,.140][f];k0=pa+u*.070+lat*z*.92;k1=k0+u*L*.52+lat*z*.35-nor*.018;k2=k1+u*L*.45+nor*.012+lat*z*.2;k3=k2+u*L*.62+nor*.055
            d=smin(d,cap(p,k0,k1,.0185,.0150),.014);d=smin(d,cap(p,k1,k2,.0155,.0120),.006);d=smin(d,cap(p,k2,k3,.0120,.0030),.005)
            for m,r in((k0,.0205),(k1,.0182),(k2,.0150)): d=smin(d,sph(p,m-nor*.003,r),.010)
        t0=pa-u*.030+lat*.050;t1=t0+u*.075+lat*.050+nor*.02;t2=t1+u*.070+lat*.012+nor*.018;t3=t2+u*.075+nor*.03
        d=smin(d,cap(p,t0,t1,.024,.018),.02);d=smin(d,cap(p,t1,t2,.017,.013),.006);d=smin(d,cap(p,t2,t3,.013,.003),.005)
    return d+.0022*fbm(p,42,3,6)+.0012*np.sin(p[:,1]*330+6*fbm(p,16,2,3))
T=np.array([0,2.245,.115])
OE=(.0395,.012,.080)
def crane(q):
    d=ell(q,T+(0,.055,-.030),(.106,.120,.124));d=smin(d,ell(q,T+(0,-.045,.020),(.082,.082,.088)),.05)
    for x in(1,-1):
        d=smin(d,ell(q,T+(x*.060,-.030,.078),(.036,.030,.034)),.028)                                                       # pommettes
        d=smin(d,cap(q,T+(x*.014,.050,.108),T+(x*.072,.044,.078),.0170,.0120),.020)                                         # arcades lourdes
        d=smin(d,ell(q,T+(x*.112,.000,-.010),(.013,.036,.022)),.012)                                                        # oreilles
        d=smax(d,-ell(q,T+(x*OE[0],OE[1]+.001,OE[2]+.032),(.030,.0185,.030)),.012)
    d=smin(d,cap(q,T+(0,.035,.106),T+(0,-.012,.142),.0105,.0165),.016);d=smin(d,ell(q,T+(0,-.022,.147),(.0245,.0205,.0225)),.012)          # nez bulbeux
    for x in(1,-1): d=smin(d,ell(q,T+(x*.0205,-.028,.132),(.0120,.0110,.0140)),.008);d=smax(d,-ell(q,T+(x*.0100,-.041,.143),(.0055,.0060,.009)),.004)
    return d
def gueule(q): # du nez jusqu'au milieu de la poitrine
    u=q[:,0];y=q[:,1];h=np.interp(y,[1.76,1.95,2.08,2.12,2.15,2.180,2.196,2.21],[-.08,-.05,0,.028,.034,.024,0,-.08]);z=np.interp(y,[1.76,2.0,2.2],[.235,.205,.215]);return np.maximum(np.abs(u)-h,-(q[:,2]-(z-.105)))
def tete(p):
    q=p;d=crane(q);d=smin(d,cap(p,T+(0,-.075,-.005),(0,1.93,.03),.088,.115),.05);d=smin(d,cap(p,T+(0,-.075,.055),(0,1.88,.120),.060,.085),.05)
    for x in(1,-1): # paupières : une coque ouverte en amande
        c=T+(x*OE[0],OE[1],OE[2]);lid=smax(sph(q,c,.0262),-sph(q,c,.0194),.002);lid=smax(lid,-ell(q,c+(0,-.001,.026),(.0210,.0082,.022)),.003);d=smin(d,lid,.006)
    d=smax(d,-gueule(q),.010);l=np.abs(gueule(q));d=d-.0065*np.exp(-(l/.010)**2)*(q[:,2]>T[2]+.02)                                          # lèvres épaisses, sur toute la longueur
    r=.0007*np.sin(q[:,1]*300+20*np.abs(q[:,0])+6*fbm(p,12,2,8))*np.exp(-((q[:,1]-T[1]-.092)/.030)**2)*(q[:,2]>T[2]+.03)                                # front plissé
    for x in(1,-1):
        dx=q[:,0]-T[0]-x*.064;dy=q[:,1]-T[1]-.014;a=np.arctan2(dy,dx*x);rr=np.hypot(dx,dy);r=r+.0016*np.sin(a*15)*np.exp(-((rr-.026)/.017)**2)*(dx*x>-.004)                       # pattes d'oie
        s=q[:,1]-(T[1]-.030)+1.15*(np.abs(q[:,0])-.030);r=r-.0050*np.exp(-(s/.0050)**2)*(q[:,0]*x>.020)*(np.abs(q[:,0])<.070)*(q[:,2]>T[2]+.03)                                  # sillons
    return d-r+.0030*fbm(p,24,3,7)+.0011*fbm(p,95,2,9)
def dents(p):
    d=np.full(len(p),9.);k=0
    for x in(1,-1):
        for i in range(6):
            y=2.095+i*.0162;h=np.interp(y,[1.76,1.95,2.08,2.12,2.15,2.180,2.196],[0,0,0,.028,.034,.024,0]);z=np.interp(y,[1.76,2.0,2.2],[.235,.205,.215])-.012
            for j in range(3):
                k+=1;L=(.020+.016*R.random())*(1-.18*j);b=np.array([x*(h+.004),y+.004*R.random(),z-.026*j+.004*R.random()]);e=b+np.array([-x*L,-.006+.010*R.random(),.012-.010*j]);d=np.minimum(d,cap(p,b,e,.0048,.0009))
    return d
def yeux(p):
    d=np.full(len(p),9.)
    for x in(1,-1): d=np.minimum(d,sph(p,T+(x*OE[0],OE[1],OE[2]),.0192))
    return d
def bonnet(p):
    c=T+(0,.075,-.030);d=ell(p,c,(.138,.150,.162));d=smax(d,(T[1]+.092-.55*np.clip(T[2]+.04-p[:,2],0,1))-p[:,1],.008)
    q=[T+(0,.12,-.12),T+(0,-.03,-.17),T+(0,-.22,-.19),T+(0,-.42,-.20),T+(0,-.62,-.19)];r=[.085,.070,.060,.050,.030]
    for i in range(4): d=smin(d,cap(p,q[i],q[i+1],r[i],r[i+1]),.05)
    a=np.arctan2(p[:,2]-c[2],p[:,0]);return d-.006*np.sin(a*9+p[:,1]*14+4*fbm(p,5,2,3))+.003*fbm(p,26,3,8)
def ceinture(p):
    a=angle(p);y=p[:,1]-(1.13+.010*np.sin(a*2+1));return np.maximum(np.abs(corps(p)-.004+.004*np.sin(a*9))-.012,np.abs(y)-.046)+.0018*fbm(p,30,2,4)
def boucle(p):
    z=np.interp(1.13,YS,CZ)+np.interp(1.13,YS,RZ)+.012;q=np.stack([p[:,0],p[:,1]-1.128,p[:,2]-z],1);o=box(q,(0,0,0),(.078,.066,.010),.012);i=box(q,(0,0,0),(.052,.040,.03),.010);d=smax(o,-i,.004);return np.minimum(d,cap(q,(-.066,0,.006),(.050,.002,.012),.007,.006))+.0012*fbm(p,40,2,3)
# boutons : des vertèbres
def boutons(p):
    d=np.full(len(p),9.)
    for y in(1.30,1.45,1.60):
        z=np.interp(y,YS,CZ)+np.interp(y,YS,RZ)+.008;d=np.minimum(d,smax(ell(p,(0,y,z),(.027,.027,.014)),-ell(p,(0,y,z+.016),(.013,.013,.008)),.004))
    return d+.0016*fbm(p,60,2,4)
M=[];KR=1.9 if VITE else 1.0
def add(f,lo,hi,res,col,name,n,mt,ds=(.015,.04,.09,.17),k=.25,mod=None,var=.35):
    if BAS: res*=1.35;n=int(n*.20)
    v,t=mesh(f,lo,hi,res*KR);A=(k+(1-k)*ao(f,v,ds))[:,None];c=np.broadcast_to(np.array(col),(len(v),3))*A*(1+var*fbm(v,7,3,11)[:,None])
    if mod is not None:c=mod(v,c)
    o=obj(name,v,t,c,mt,ratio=min(1,n/len(t)));o.data.uv_layers.new(name='UVMap');M.append((o,name));print(name,len(t),len(o.data.polygons),flush=True);return o
def veines(v,c):
    w=np.clip(fbm(v,2.6,4,21)*2.4-.45,0,1)[:,None];c=c*(1-.7*w)+np.array([.16,.035,.028])*.7*w
    s=np.clip((.8-v[:,1:2])*1.2,0,.8)*(.5+np.clip(fbm(v,5,3,9)[:,None]*1.6+.3,0,1)*.7);return c*(1-np.clip(s,0,.85))+np.array([.030,.024,.018])*np.clip(s,0,.85)
def veines_(v,c): # veines sombres, suie dans les plis et vers le bas
    f=np.abs(fbm(v,3.4,4,21));w=np.exp(-(f/.018)**2)[:,None]*np.clip(fbm(v,1.1,2,5)[:,None]*2+.6,0,1);c=c*(1-.62*w)+np.array([.030,.003,.010])*.62*w
    s=np.clip((.95-v[:,1:2])*1.1,0,.75)*(.5+np.clip(fbm(v,5,3,9)[:,None]*1.6+.3,0,1)*.7);s=np.clip(s+np.clip(fbm(v,2.2,4,31)[:,None]*2.2-.55,0,1)*.7,0,1);c=c*(1-s)+np.array([.010,.008,.009])*s
    g=np.exp(-np.clip(ell(v,(0,1.90,.235),(.060,.20,.105)),0,1)/.030)[:,None];return c*(1-g*.8)+np.array([.050,.004,.006])*g*.8
def suie(v,c):
    s=np.clip(.35+fbm(v,6,3,3)*1.6,0,1)[:,None];return c*(1-.5*s)
def ongles(v,c):
    k=np.zeros(len(v))
    for s in'GD':
        a,b=P['doigts'+s];u=(b-a)/np.linalg.norm(b-a);k=np.maximum(k,np.clip(((v-P['main'+s][0])@u-.10)/.22,0,1))
    c=c*(1-.90*k[:,None])+np.array([.008,.007,.007])*.90*k[:,None];return c
def peau(v,c):
    q=v-T;g=lambda x,y,z,a,b,e:np.exp(-(((q[:,0]-x)/a)**2+((q[:,1]-y)/b)**2+((q[:,2]-z)/e)**2))
    r=np.maximum.reduce([g(.060,-.030,.105,.034,.030,.05),g(-.060,-.030,.105,.034,.030,.05),1.1*g(0,-.022,.160,.028,.024,.03)]);o=np.maximum(g(OE[0],OE[1],.10,.036,.026,.05),g(-OE[0],OE[1],.10,.036,.026,.05))
    c=c*(1-.80*o[:,None])+np.array([.012,.008,.012])*.80*o[:,None]
    e=np.exp(-(np.abs(fbm(v,17,3,4))/.022)**2)[:,None];c=c*(1-.34*e)+np.array([.20,.05,.09])*.34*e
    i=np.clip(-gueule(v)/.004+.2,0,1)*(v[:,2]>.06)+np.clip(1-np.abs(gueule(v))/.013,0,1)*.9*(v[:,2]>.10);i=np.clip(i,0,1)[:,None];c=c*(1-i)+np.array([.105,.006,.010])*i
    n=np.clip((.205-v[:,2])/.05,0,1)[:,None]*(np.abs(v[:,0:1])<.06)*(v[:,1:2]<2.19)*i;c=c*(1-n)+np.array([.012,.001,.002])*n;return c
def oeil(v,c):
    r=np.full(len(v),9.)
    for x in(1,-1): r=np.minimum(r,np.hypot(v[:,0]-T[0]-x*(OE[0]-.0010),v[:,1]-T[1]-OE[1])+np.clip(T[2]+OE[2]+.008-v[:,2],0,1)*9)
    c=np.broadcast_to(np.array([.11,.045,.035]),c.shape).copy();vn=np.exp(-(np.abs(fbm(v,90,2,3))/.05)**2)[:,None];c=c*(1-.6*vn)+np.array([.22,.02,.015])*.6*vn;c[r<.0150]=(.012,.006,.004);c[r<.0130]=(.0015,.0015,.0015);return c
def dent(v,c):
    k=np.clip(np.abs(v[:,0:1])/.05,0,1);return c*(.55+.45*(1-k))
RO=(.46,.43,.36)
add(manteau,(-1.10,.03,-.56),(1.10,2.08,.62),.0125,RO,'manteau',30000,'noel_velours',mod=veines)
add(bottes,(-.32,-.01,-.18),(.32,.60,.34),.0095,(.035,.026,.020),'bottes',6000,'noel_cuir',mod=suie)
add(mains,(-1.16,.55,-.10),(1.16,1.30,.34),.0062,(.40,.36,.33),'mains',17000,'noel_cuir',ds=(.006,.015,.03,.05),mod=ongles)
add(tete,(-.20,1.74,-.18),(.20,2.45,.32),.0040,(.50,.47,.43),'tete',30000,'noel_peau',ds=(.006,.015,.035,.07),k=.30,mod=peau,var=.10)
add(yeux,(-.07,2.23,.165),(.07,2.29,.235),.0020,(.4,.3,.25),'yeux',2400,'noel_oeil',ds=(.003,),k=.9,mod=oeil,var=0)
add(dents,(-.075,1.77,.06),(.075,2.21,.26),.0022,(.30,.215,.110),'dents',9000,'noel_dents',ds=(.004,.01),k=.4,mod=dent)
# ---------------------------------------------------------------- poils : mèches plates, texture poils.png (4 colonnes : 2 longues, 2 courtes)
class Poils:
    def __init__(s): s.V=[];s.T=[];s.U=[];s.C=[];s.N=[];s.W=[];s.n=0
    def meche(s,pts,nor,larg,col,var,poids,effile=.55): # pts (k,3), nor (3) normale de la surface, larg, colonne
        k=len(pts);d=np.gradient(pts,axis=0);d/=np.linalg.norm(d,axis=1,keepdims=True)+1e-9;lat=np.cross(d,nor);lat/=np.linalg.norm(lat,axis=1,keepdims=True)+1e-9
        tw=R.normal(0,.35);lat=lat*np.cos(tw)+np.cross(d,lat)*np.sin(tw);t=np.linspace(0,1,k);w=(larg*(2.1 if BAS else 1)*(1-effile*t))[:,None]*.5
        a=pts-lat*w;b=pts+lat*w;s.V+=[a,b];u0=col*.25+.008;u1=u0+.234
        if R.random()<.5:u0,u1=u1,u0
        s.U+=[np.stack([np.full(k,u0),1-t],1),np.stack([np.full(k,u1),1-t],1)];c=var*(1-.0*t)[:,None];s.C+=[c,c];n=nor+.35*np.array([0,.25,0]);nn=np.broadcast_to(n/np.linalg.norm(n),(k,3));s.N+=[nn,nn]
        o=s.n
        for i in range(k-1): s.T+=[[o+i,o+k+i,o+i+1],[o+i+1,o+k+i,o+k+i+1]]
        s.n+=2*k;s.W+=[poids]*(2*k)
    def objet(s,name):
        V=np.concatenate(s.V);U=np.concatenate(s.U);C=np.concatenate(s.C);N=np.concatenate(s.N);T_=np.array(s.T);m=bpy.data.meshes.new(name);m.from_pydata(np.stack([V[:,0],-V[:,2],V[:,1]],1).tolist(),[],T_.tolist());m.update()
        a=m.color_attributes.new('Col','FLOAT_COLOR','POINT');c=np.ones((len(V),4));c[:,:3]=np.clip(C,0,1);a.data.foreach_set('color',c.ravel());uv=m.uv_layers.new(name='UVMap');uv.data.foreach_set('uv',U[T_.ravel()].ravel())
        m.shade_smooth();m.normals_split_custom_set_from_vertices(np.stack([N[:,0],-N[:,2],N[:,1]],1).tolist());o=bpy.data.objects.new(name,m);bpy.context.collection.objects.link(o);M_=bpy.data.materials.new('noel_poil');M_.use_nodes=True;va=M_.node_tree.nodes.new('ShaderNodeVertexColor');va.layer_name='Col';M_.node_tree.links.new(va.outputs[0],M_.node_tree.nodes['Principled BSDF'].inputs['Base Color'])
        im=M_.node_tree.nodes.new('ShaderNodeUVMap');m.materials.append(M_);M.append((o,name));print(name,len(T_),flush=True);return o
X=Poils();q_=.15 if BAS else 1.0
def surface(f,pt,dirz): # projette un point sur la surface
    p=pt.copy()
    for _ in range(14): p=p-grad(f,p[None])[0]*evalf(f,p[None])[0]*.8
    return p,grad(f,p[None])[0]
BL=np.array([.60,.545,.46])
def teinte(): return BL*(.62+.45*R.random())*np.array([1,1-.06*R.random(),1-.16*R.random()])
def barbe():
    for i in range(int(2600*q_)):
        a=R.uniform(.34,1)*(1 if R.random()<.5 else -1);x=1 if a>=0 else -1;aa=abs(a);an=np.pi*.5-x*(.12+aa*2.95);dx,dz=np.cos(an),np.sin(an)
        s=T+np.array([dx*.108,.105+.035*R.random()-.02*aa,dz*.128-.018]);nr=np.array([dx,0,dz]);g=11;t=np.linspace(0,1,g)[:,None];L=(.65+.60*R.random())
        pts=s+nr*(.035+.030*R.random())*np.sin(np.minimum(1,t*3)*1.57)+np.array([0,-1,0])*L*t**1.1+np.array([dx*.07,0,-.10 if dz<.2 else .03])*t**2+np.array([1,0,.5])*.012*np.sin(t*9+R.uniform(0,6.3))*t
        X.meche(pts,nr,.007+.012*R.random(),int(R.random()<.6),np.repeat(teinte()[None]*(.55+.5*R.random()),g,0),'tete' if i%3 else 'barbe'+('G' if x>0 else 'D'))
BL=np.array([.34,.33,.31])
def teinte(): return BL*(.62+.55*R.random())
def bord(pts_fn,n,ray,L,poids,sale=.35,larg=.017): # bande de fourrure : touffes courtes tout autour d'un tube
    for i in range(int(n*q_)):
        c,tan,w=pts_fn(R.random());th=R.uniform(0,6.28);a=np.cross(tan,(.2,.9,.3));a/=np.linalg.norm(a);b=np.cross(tan,a);nr=a*np.cos(th)+b*np.sin(th);s=c+nr*ray;g=3;t=np.linspace(0,1,g)[:,None];l=L*(.7+.6*R.random())
        pts=s+nr*l*.62*t+(tan*R.normal()*.45+np.array([0,-.62,0]))*l*t**1.4;v=teinte()*(1-sale*R.random())*(.80+.25*max(0,nr[1]+.4));X.meche(pts,nr,larg,2+int(R.random()<.5),np.repeat(v[None],g,0)*np.array([[.55],[.85],[1.05]]),w if w else poids,.3)
def anneau(y,rx,rz,cz,w=None):
    def f(u):
        a=u*2*np.pi;return np.array([np.cos(a)*rx,y+.014*np.sin(a*7),cz+np.sin(a)*rz]),np.array([-np.sin(a),0,np.cos(a)]),w
    return f
def tube_(n,pts,r,cn):
    pass
barbe()
def crane_cheveux(): # la chevelure : part du sommet, tombe derrière et sur les côtés, sans masquer le visage
    c=T+np.array([0,.055,-.030]);ray=np.array([.110,.124,.128])
    n=0
    while n<int(1800*q_):
        v=R.normal(size=3);v/=np.linalg.norm(v)
        if v[1]<.05 or (v[2]>.55 and v[1]<.80): continue
        n+=1;s0=c+v*ray;g=10;t=np.linspace(0,1,g)[:,None];x=1 if v[0]>=0 else -1;L=.55+.65*R.random()
        cote=np.array([x*(.085+.02*R.random()),-.02,min(v[2],.25)*.12-.04]) # vers la tempe puis vers le bas
        mid=s0*(1-np.minimum(1,t*2.6))+(c+cote+np.array([0,.02*R.random(),-.05*R.random()]))*np.minimum(1,t*2.6)
        arc=v*.022*np.sin(np.minimum(1,t*2.6)*np.pi)
        pts=mid+arc+np.array([0,-1,0])*L*np.maximum(0,t-.25)**1.15+np.array([x*.05,0,-.03])*t**2+np.array([1,0,.5])*.008*np.sin(t*8+R.uniform(0,6.3))*t
        X.meche(pts,v,.008+.012*R.random(),int(R.random()<.6),np.repeat(teinte()[None]*(.55+.5*R.random()),g,0),'tete')
crane_cheveux()
X.objet('poils')
# ---------------------------------------------------------------- squelette et poids
z=lambda p:(p[0],-p[2],p[1])
ar=bpy.data.armatures.new('sq');A=bpy.data.objects.new('Squelette',ar);bpy.context.collection.objects.link(A);bpy.context.view_layer.objects.active=A;bpy.ops.object.mode_set(mode='EDIT')
for n,pa,a,b,r in B:
    e=ar.edit_bones.new(n);e.head=z(a);e.tail=z(b)
    if pa:e.parent=ar.edit_bones[pa]
bpy.ops.object.mode_set(mode='OBJECT');ix={b[0]:i for i,b in enumerate(B)};doux=lambda t:np.clip(t,0,1)**2*(3-2*np.clip(t,0,1))
def pose_poids(O,name):
    co=np.empty(len(O.data.vertices)*3);O.data.vertices.foreach_get('co',co);co=co.reshape(-1,3);V=np.stack([co[:,0],co[:,2],-co[:,1]],1);W=np.zeros((len(V),len(B)))
    if name=='poils':
        for i,w in enumerate(X.W): W[i,ix[w]]=1
        # l'ourlet suit un peu les cuisses, comme le manteau
        b=np.array([w=='bassin' for w in X.W])&(V[:,1]<.75)
        for s,x in(('G',1),('D',-1)): W[b,ix['cuisse'+s]]=.22*np.clip(.5+V[b,0]*x/.2,0,1)
        W[b,ix['bassin']]=.78
    elif name in('yeux','bonnet'):
        W[:,ix['tete']]=1
        if name=='bonnet':
            k=doux((2.20-V[:,1])/.16);k2=doux((1.98-V[:,1])/.14);W[:,ix['tete']]=1-k;W[:,ix['cou']]=k*(1-k2);W[:,ix['torse']]=k*k2
    elif name=='dents': k=doux((2.16-V[:,1])/.10);W[:,ix['tete']]=1-k;W[:,ix['machoire']]=k*(V[:,1]>1.95)+0;t=doux((2.00-V[:,1])/.08);W[:,ix['machoire']]=k*(1-t);W[:,ix['torse']]=k*t
    elif name=='tete':
        k=doux((2.13-V[:,1])/.10);t=doux((2.00-V[:,1])/.08);av=doux((V[:,2]-.09)/.05);W[:,ix['tete']]=1-k;W[:,ix['machoire']]=k*(1-t)*av;W[:,ix['cou']]=k*(1-t)*(1-av);W[:,ix['torse']]=k*t
    elif name in('ceinture','boucle'): W[:,ix['bassin']]=.6;W[:,ix['dos']]=.4
    elif name=='boutons': W[:,ix['dos']]=np.clip((1.70-V[:,1])/.2,0,1);W[:,ix['torse']]=1-W[:,ix['dos']]
    elif name=='bottes':
        for s,x in(('G',1),('D',-1)): m=V[:,0]*x>0;k=doux((.20-V[:,1])/.10);W[:,ix['pied'+s]]=m*k;W[:,ix['tibia'+s]]=m*(1-k)
    elif name=='mains':
        for s,x in(('G',1),('D',-1)):
            m=V[:,0]*x>0;a,b=P['main'+s];u=(b-a)/np.linalg.norm(b-a);h=(V-a)@u;k=doux((h-.150)/.05);j=doux((h+.05)/.06);W[:,ix['doigts'+s]]=m*k;W[:,ix['main'+s]]=m*(1-k)*j;W[:,ix['avant'+s]]=m*(1-j)
    else:
        for i,(n,pa,a,b,r) in enumerate(B): W[:,i]=1/(np.maximum(cap(V,a,b,r*.7),.004)**3.2)
        for n in('racine','machoire','barbeG','barbeD','bonnet1','bonnet2','tete','cou'): W[:,ix[n]]=0
        for s in'GD':
            for n in('main','doigts','pied'): W[:,ix[n+s]]=0
        if name=='jambes':
            for n in('dos','torse'): W[:,ix[n]]=0
            for s,x in(('G',1),('D',-1)):
                for n in('bras','avant'): W[:,ix[n+s]]=0
                m=np.clip(.5+V[:,0]*x/.08,0,1)
                for n in('cuisse','tibia'): W[:,ix[n+s]]*=m
        else:
            for s in'GD': W[:,ix['cuisse'+s]]*=.28;W[:,ix['tibia'+s]]*=.05;W[:,ix['bras'+s]]=0;W[:,ix['avant'+s]]=0
            W/=W.sum(1,keepdims=True)+1e-12;db=corps(V)
            for s,x in(('G',1),('D',-1)):
                da=np.minimum(seg(V,'bras'+s,.115,.092),seg(V,'avant'+s,.092,.080));m=doux((db-da+.045)/.11)*(V[:,0]*x>.08);u=P['avant'+s][1]-P['bras'+s][0];l=(V-P['bras'+s][0])@(u/np.linalg.norm(u));k=doux((l-.47)/.17);W*=(1-m)[:,None];W[:,ix['bras'+s]]+=m*(1-k);W[:,ix['avant'+s]]+=m*k
            if name=='boudins':
                h=V[:,1]>2.20;W[h]=0;W[h,ix['tete']]=1;h=(V[:,2]<-.12)&(V[:,1]>2.20)&(V[:,0]>.10);W[h]=0;W[h,ix['bonnet2']]=1;c=(V[:,1]>1.88)&(V[:,1]<2.10)&(np.abs(V[:,0])<.22);W[c]=0;W[c,ix['torse']]=1
                for s,x in(('G',1),('D',-1)): b=(V[:,1]<.56)&(V[:,0]*x>0);W[b]=0;W[b,ix['tibia'+s]]=1
    idx=np.argsort(-W,1)[:,:4];w=np.take_along_axis(W,idx,1);w/=w.sum(1,keepdims=True)+1e-12;vg=[O.vertex_groups.new(name=b[0]) for b in B]
    for vi in range(len(V)):
        for k in range(4):
            if w[vi,k]>.004: vg[idx[vi,k]].add([vi],float(w[vi,k]),'REPLACE')
    O.parent=A;m=O.modifiers.new('a','ARMATURE');m.object=A
for O,n in M: pose_poids(O,n)
f=os.path.join(OUT,'convive_bas.glb' if BAS else 'convive.glb');bpy.ops.export_scene.gltf(filepath=f,export_format='GLB',export_yup=True,export_apply=False,export_vertex_color='ACTIVE',export_all_vertex_colors=False,export_texcoords=True,export_skins=True,export_animations=False)
print('total',sum(len(o.data.polygons) for o,_ in M),os.path.getsize(f)//1024,'Ko')
