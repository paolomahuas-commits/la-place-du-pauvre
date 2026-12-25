"""Textures du grand magasin : photographies Poly Haven (CC0) ajustées, plus le marbre et la moquette dessinés ici.
_c couleur, _n normales, _a (occlusion, rugosité, métal). python outils/textures.py <dossier des photographies>"""
import numpy as np,os,sys
from PIL import Image
from scipy.ndimage import gaussian_filter,map_coordinates
P=sys.argv[1]+'/';A=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets','tex')+'/';S=1024
def lit(f,s=S):
    i=Image.open(f).convert('RGB');i=i if i.size==(s,s) else i.resize((s,s),Image.LANCZOS);return np.asarray(i).astype(np.float32)/255
def ecr(n,a,q=84,s=S):
    i=Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8));i=i if s==S else i.resize((s,s),Image.LANCZOS);i.save(A+n+'.jpg',quality=q,subsampling=0 if n.endswith('_n') else 2,optimize=True)
def lum(a): return (a*[.3,.59,.11]).sum(-1,keepdims=True)
# nom : source, saturation, gain, teinte, rotation, rugosité (gain, décalage), gris ? (teinté en jeu)
J={'boiserie':('wooden_panels',.80,.80,(1,1,1),0,(1,0),0),'plafondblanc':('white_plaster_02',.35,1.35,(1.03,1,.94),0,(1,0),0),'beton':('concrete_floor_worn_001',.5,.95,(1,.99,.96),0,(1,0),0),'brique':('red_brick_03',.85,.85,(1,1,1),0,(1,0),0),
'velours':('velour_velvet',0,1,(1,1,1),0,(1,0),1),'peluche':('curly_teddy_natural',0,1,(1,1,1),0,(1,0),1),'jacquard':('floral_jacquard',0,1,(1,1,1),0,(1,0),1),'motif':('quatrefoil_jacquard_fabric',0,1,(1,1,1),0,(1,0),1),'cuir':('fabric_leather_02',0,1,(1,1,1),0,(.8,0),1),
'rouille':('rusty_metal_02',.8,.62,(1,1,1),0,(1,0),0),'parquet':('herringbone_parquet',.72,.80,(1.04,1,.94),0,(.72,0),0),'laque':('lacquered_cherry_wood',.9,1.5,(1.05,1,.95),0,(.6,0),0),'rideau':('painted_metal_shutter',.4,.85,(1,1,1),0,(1,0),0),'laine':('wool_boucle',0,1,(1,1,1),0,(1,0),1)}
for n,(s,sat,g,t,r,(rg,rd),gris) in J.items():
    c=lit(P+s+'_diff_1k.jpg');no=lit(P+s+'_nor_gl_1k.jpg');a=lit(P+s+'_arm_1k.jpg').copy();l=lum(c)
    if gris: c=np.repeat(np.clip(.78*(l/l.mean())**.9,0,1),3,-1)
    else: c=(l+(c-l)*sat)*g*np.array(t,dtype=np.float32)
    if n not in('rouille','rideau'): a[...,2]=0
    a[...,1]=np.clip(a[...,1]*rg+rd,.05,1);ecr(n+'_c',c,82);ecr(n+'_n',no,82);ecr(n+'_a',a,78,512)
Y,X=np.mgrid[0:S,0:S]/S
def vn(fx,fy,seed):
    g=np.random.default_rng(seed).random((fy,fx))*2-1;c=np.stack([Y*fy,X*fx]);i=np.floor(c);f=c-i;f=f*f*(3-2*f);return map_coordinates(g,i+f,order=1,mode='grid-wrap')
def fb(f,o,s):
    r=0;a=1;t=0
    for k in range(o): r=r+a*vn(f*2**k,f*2**k,s+k*13);t+=a;a*=.5
    return r/t
def lerp(a,b,t): return a*(1-t[...,None])+b*t[...,None]
def nrm(h,k):
    gx=(np.roll(h,-1,1)-np.roll(h,1,1))*k;gy=(np.roll(h,-1,0)-np.roll(h,1,0))*k;n=np.stack([-gx,gy,np.ones_like(h)],-1);return n/np.linalg.norm(n,axis=-1,keepdims=True)*.5+.5
# --- marbre : dalles crème de 60 cm, cabochons vert noir aux angles ; 2,4 m par répétition
def veines(seed,f=3,w=.022):
    d=fb(f,5,seed);v=np.exp(-(np.abs(d)/w)**1.2);d2=fb(f*3,4,seed+50);return np.clip(v*(.55+.45*fb(4,2,seed+9))+.35*np.exp(-(np.abs(d2)/.03)**1.2),0,1)
N=4;u=X*N;v=Y*N;iu=np.floor(u).astype(int);iv=np.floor(v).astype(int);fu=u-iu;fv=v-iv;rr=np.random.default_rng(8);ton=rr.random((N,N))[iv,iu]
base=np.zeros((S,S,3));V1=np.zeros((S,S))
for k in range(4):
    m=((iu*7+iv*3+(iu*iv))%4)==k;V1=np.where(m,np.roll(np.roll(veines(11+k*31),k*177,0),k*91,1),V1)
nua=fb(2,4,77);base=lerp(np.array([.70,.645,.565]),np.array([.80,.755,.690]),np.clip(.5+nua,0,1))*(.93+.10*ton)[...,None];base=lerp(base,np.array([.36,.29,.22]),V1*.55)
du=np.minimum(fu,1-fu);dv=np.minimum(fv,1-fv);cab=(du+dv)<.165;joint=np.where(cab,0,np.exp(-(np.minimum(du,dv)/.0045)**2));bc=np.exp(-((du+dv-.165)/.0045)**2);joint=np.maximum(joint,bc)
noir=lerp(np.array([.016,.030,.024]),np.array([.040,.062,.052]),np.clip(.5+fb(9,4,5),0,1));noir=lerp(noir,np.array([.30,.33,.29]),veines(201,6,.012)*.5);col=np.where(cab[...,None],noir,base);col=lerp(col,np.array([.10,.085,.07]),joint*.85);us=np.clip(fb(3,5,91)*1.2+.1,0,1);col*=(1-.16*us)[...,None]
rug=.085+.10*us+.05*np.clip(fb(40,3,17),0,1)+.55*joint;h=-joint*.6+.012*fb(30,3,6);ecr('marbre_c',col**(1/2.2),86);ecr('marbre_n',nrm(h,1.3),84);ecr('marbre_a',np.stack([1-.5*joint,rug,np.zeros_like(rug)],-1),82,512)
# --- marbre des colonnes et des cheminées : brun rosé, veiné, sans joints
nb=np.clip(.5+fb(3,5,310)*1.3,0,1);b2=lerp(np.array([.30,.155,.115]),np.array([.56,.38,.30]),nb);b2=lerp(b2,np.array([.80,.70,.60]),np.clip(veines(320,2,.030)*.75+veines(340,4,.014)*.35,0,1));b2=lerp(b2,np.array([.10,.05,.045]),veines(360,3,.016)*.55);ecr('marbreuni_c',b2**(1/2.2),86);r2=.13+.10*np.clip(fb(20,3,370)+.3,0,1);ecr('marbreuni_n',nrm(.010*fb(30,3,380),1.2),82,512);ecr('marbreuni_a',np.stack([np.ones_like(r2),r2,np.zeros_like(r2)],-1),82,512)
# --- moquette rouge à médaillons, usée au passage ; 1,6 m
def med(cx,cy,s):
    a=np.abs((X-cx+.5)%1-.5)*s;b=np.abs((Y-cy+.5)%1-.5)*s;r=np.hypot(a,b);t=np.arctan2(b,a);return r-(.62+.16*np.cos(4*t)+.07*np.cos(8*t+.4))
g=np.zeros((S,S));
for cx,cy in((.25,.25),(.75,.75)):
    d=med(cx,cy,4.6);g=np.maximum(g,np.exp(-(d/.055)**2));g=np.maximum(g,(np.abs(med(cx,cy,9.5))<.10)*1.);g=np.maximum(g,np.exp(-(med(cx,cy,3.6)/.028)**2)*.7)
fib=np.random.default_rng(3).random((S,S));fib=gaussian_filter(fib,.8,mode='wrap');fib=(fib-fib.min())/np.ptp(fib);rouge=np.array([.230,.020,.024]);ors=np.array([.40,.235,.085]);c=lerp(np.broadcast_to(rouge,(S,S,3)),ors,g*.80)*(.55+.80*fib)[...,None]*(1-.22*np.clip(fb(3,4,41)*1.5,0,1))[...,None]
ecr('moquette_c',np.clip(c,0,1)**(1/2.2),84);ecr('moquette_n',nrm(gaussian_filter(fib,.6,mode='wrap')*1.6+g*.12,1.4),78);ecr('moquette_a',np.stack([.75+.25*fib,np.full((S,S),.97),np.zeros((S,S))],-1),75,512)
# --- lino à damier du rayon jouets ; 2 m
u=X*5;v=Y*5 if False else Y*4;u=X*4;k=((np.floor(u)+np.floor(v))%2);n=fb(6,5,71);c=np.where(k[...,None]>0,np.array([.52,.47,.37]),np.array([.135,.045,.040]))*(.90+.16*n)[...,None];mo=np.clip(fb(40,3,8)*1.6,0,1);c=c*(1-.18*mo)[...,None];fu=u-np.floor(u);fv=v-np.floor(v);jo=np.exp(-(np.minimum(np.minimum(fu,1-fu),np.minimum(fv,1-fv))/.006)**2);ray=np.clip(fb(3,5,19)*1.4,0,1);c=lerp(c,np.array([.05,.045,.04]),jo*.7)
ecr('lino_c',np.clip(c,0,1)**(1/2.2),84);ecr('lino_n',nrm(-jo*.4+.05*fb(22,4,5),1.),80);ecr('lino_a',np.stack([1-.4*jo,.20+.22*ray+.4*jo,np.zeros((S,S))],-1),78,512)
