// La Convive. Elle vient prendre la place qu'on lui a refusée. Elle s'assoit quand on met un couvert, va se chauffer aux chandelles qu'on allume pour elle.
import * as T from 'three';
import {modele} from './construire.js';
import {U} from './moteur.js';
const dA=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b)),V=(x,y,z)=>new T.Vector3(x,y,z),c01=x=>Math.max(0,Math.min(1,x)),mix=(a,b,k)=>a+(b-a)*c01(k),doux=t=>{t=c01(t);return t*t*(3-2*t)};
const REPOS=.62; // les bras sont sculptés écartés
let corps=null;
export function squelette(s){const os={};s.updateMatrixWorld(true);let sk=null;s.traverse(m=>{if(m.isSkinnedMesh&&!sk)sk=m});sk.skeleton.bones.forEach(b=>{const P=new T.Quaternion();b.parent.getWorldQuaternion(P);const w=new T.Vector3();b.getWorldPosition(w);os[b.name]={b,P,Pi:P.clone().invert(),R:b.quaternion.clone(),pos:b.position.clone(),w}});return os}
const q_=new T.Quaternion(),e_=new T.Euler();
export const tourneOs=(os,n,x,y=0,z=0)=>{const o=os[n];if(!o)return;q_.setFromEuler(e_.set(x,y,z,'YXZ'));o.b.quaternion.copy(o.Pi).multiply(q_).multiply(o.P).multiply(o.R)};
// pose commune au vrai et aux mannequins : p.voute, p.tend, p.pas, p.A, p.gueule, p.tx, p.ty, p.tz, p.t
export function poseNoel(os,p){const D=(n,x,y,z)=>tourneOs(os,n,x,y,z),s=Math.sin(p.pas||0),c=Math.cos(p.pas||0),A=p.A||0,t=p.t||0,pl=(p.voute||0),te=p.tend||0,g=p.gueule||0,le=p.leve||0,as=p.assis||0;
  D('bassin',pl*.34+.04*A,s*.09*A,s*.05*A);D('dos',.06+pl*.44+Math.sin(t*1.15)*.014,-s*.07*A,-s*.05*A);D('torse',.08+pl*.46-Math.sin(t*1.15)*.010,-s*.06*A,.03*s*A);D('cou',.04-pl*.18,0,0);D('tete',p.tx||0,p.ty||0,p.tz||0);D('machoire',g*.42+.02*Math.sin(t*1.15),0,0);D('barbeG',-g*.10+.02*Math.sin(t*1.15),0,g*1.02+.03*Math.sin(t*.9));D('barbeD',-g*.10+.02*Math.sin(t*1.15),0,-g*1.02-.03*Math.sin(t*.9));D('bonnet1',(p.bx||0)*.6,0,.04*Math.sin(t*.8)+(p.bz||0)*.6);D('bonnet2',(p.bx||0),0,.06*Math.sin(t*.8-.6)+(p.bz||0));
  for(const[k,q]of[['G',1],['D',-1]]){const S=q*s,C=q*c;D('cuisse'+k,-S*.48*A-pl*.80-.03-as*1.50,0,q*as*.12);D('tibia'+k,Math.max(0,C)*.78*A+pl*1.30+.06+as*1.42,0,0);D('pied'+k,-pl*.42,0,0);const sw=S*.28*A;
    D('bras'+k,(-.10-pl*.95+sw)*(1-te)+(-1.52-pl*.92+.08*Math.sin(t*3+q))*te-le*2.75-as*.30,q*-.10*te,q*(-(REPOS-.13)+.05*pl-.02*te-.02*as));D('avant'+k,(-.16-.12*A)*(1-te)-.14*te-as*.95,0,q*-.10*as);D('main'+k,.10*(1-te)-.30*te+as*.34,0,0);D('doigts'+k,(-.12+.07*Math.sin(t*1.7+q*2))*(1-te)+(-.18+.20*Math.sin(t*4.6+q))*te-as*.35,0,0)}}
export class Noel{
  constructor(Z,o={}){this.Z=Z;this.G=Z.G;if(!corps){const s=modele('convive',null,true);corps={s,os:squelette(s),yeux:[]};s.traverse(m=>{if(m.isMesh){m.castShadow=m.material.name!=='noel_poil';m.receiveShadow=true;m.frustumCulled=false}});const t=corps.os.tete,g=new T.SphereGeometry(1,10,8);corps.mYeux=new T.MeshBasicMaterial({color:0,fog:false});for(const x of[1,-1]){const e=new T.Mesh(g,corps.mYeux);e.scale.set(.0042,.0042,.0042);const inv=new T.Matrix4().compose(t.w,t.b.getWorldQuaternion(new T.Quaternion()),V(1,1,1)).invert();e.position.copy(V(x*.0388,2.2572,.2140).applyMatrix4(inv));t.b.add(e);corps.yeux.push(e)}}
    this.k=corps;this.g=new T.Group();this.g.rotation.order='YXZ';this.g.add(corps.s);this.ech=o.ech??1.12;this.g.scale.setScalar(this.ech);Z.racine.add(this.g);this.p=V(0,-50,0);this.ry=0;this.phi=0;this.voute=o.voute??.10;this.tend=0;this.gu=0;this.etat='absent';this.v=0;this.soup=0;this.tb=0;this.tr=0;this.fin=null;this.g.visible=false;this.regarde=true;this.tetX=0;this.tetY=0;this.tw=0;this.vitP=o.vitP??3.45;this.danger=false;this.portee=o.portee??1;this.ouie=o.ouie??.8;this.eveil=0;this.sq=0;Z.col=this}
  apparait(x,z,ry,y){if(this.etat==='capture'&&this.ancre)return;this.p.set(x,y??this.Z.sol(x,z,1e3),z);this.ry=ry??0;if(this.etat==='absent'&&this.G.mode==='jeu'&&this.G.temps-(this.G.tArr??-99)>12){this.G.tArr=this.G.temps;this.G.S.joue('arrivee',{p:this.p.clone().setY(this.p.y+1.6),v:1,ref:7,att:.6,exact:true})}this.g.visible=true;this.etat='pose';this.v=0;this.chem=null;this.feu=null;this.sq=0;this.renv=0;this.leve=0;this.assis=0;this.pose_(0)}
  disparait(){if(this.etat==='capture'&&this.ancre)return;this.feu=null;this.sursis=0;this.g.visible=false;this.etat='absent';this.p.y=-50;this.v=0;this.soup=0;this.chem=null;this.sq=0;this.renv=0;this.leve=0;this.assis=0;this.eveil=0;this.souf?.vol(0,.1)}
  suit(pts,v,fn){if(this.ancre)return;this.etat='script';this.chem=pts.slice();this.vs=v;this.fin=fn}
  // un chemin qui contourne toujours les murs : jamais de ligne droite à travers une cloison
  trace(x,z){const Z=this.Z,y=Z.navY??0;for(const r of[.42,.34,.26]){const c=Z.chemin(this.p.x,this.p.z,x,z,y,r);if(!c)continue;const libre=c.length<2||Z.voit(V(this.p.x,this.p.y+.9,this.p.z),V(c[1][0],this.p.y+.9,c[1][1]));return libre?c.slice(1):c}return null}
  va(x,z,v,fn){this.suit(this.trace(x,z)||[],v,fn)}
  bouche(){return this.p.clone().setY(this.p.y+(this.pen?1.35:2.1*this.ech))}
  niveau(){return this.G.niveau()}
  // sursaut de capture : ses yeux à la hauteur de ceux du joueur ; la barbe s'ouvre
  bondit(o,dir){const G=this.G;this.etat='capture';this.muet=true;this.chem=null;this.v=0;this.haut=0;this.voute=.42;this.voP=null;this.tendV=1;this.pench=0;this.sq=0;this.renv=0;this.leve=0;this.assis=0;this.pen=0;this.g.visible=true;this.p.set(o.x+dir.x*1.45,o.y-1.66,o.z+dir.z*1.45);this.ry=Math.atan2(-dir.x,-dir.z);const t0=G.temps;
    this.ancre=()=>{const t=G.temps-t0,d=t<.10?6:t<.36?mix(2.7,.62,Math.pow((t-.10)/.26,1.7)):t<.78?mix(.62,.74,(t-.36)/.42):t<.92?mix(.74,.42,(t-.78)/.14):.42-.05*c01((t-.92)/.7);this.gu=t<.55?0:doux((t-.55)/.33);this.pench=t<.62?0:.20*c01((t-.62)/.1);const s=t>.92?.010:.003;return V(o.x+dir.x*d+(Math.random()-.5)*s,o.y+.035+(Math.random()-.5)*s,o.z+dir.z*d+(Math.random()-.5)*s)};for(let i=0;i<30;i++)this.pose_(.05)}
  attable(x,z,face,duree,fn){this.etat='attablee';this.p.set(x,this.Z.sol(x,z),z);this.face=face;this.ta=duree;this.tm=.5;this.fin=fn;this.assis=1;this.regarde=false;this.pen=0;this.soup=0;this.eveil=0;this.chem=null;this.g.visible=true}
  repere(){const G=this.G;this.etat='poursuite';this.pen=0;this.tc=0;this.tv=G.temps;this.fin=null;this.recul=null;this.eveil=0;this.sursis=1.35+1.3*G.aise();this.chem=null;this.feu=null;G.S.joue('cri',{p:this.bouche(),v:.8,ref:5});G.evt?.('repere')}
  dist(){return Math.hypot(this.p.x-this.G.J.p.x,this.p.z-this.G.J.p.z)}
  avance(dt,vit,tourne=4){if(!this.chem||!this.chem.length){this.v+=(0-this.v)*Math.min(1,dt*6);return true}const[tx,tz]=this.chem[0],dx=tx-this.p.x,dz=tz-this.p.z,d=Math.hypot(dx,dz);if(d<.28){this.chem.shift();return!this.chem.length}const a=Math.atan2(dx,dz),e=dA(a,this.ry);this.ry+=Math.max(-tourne*dt,Math.min(tourne*dt,e));const al=c01(1.25-Math.abs(e)*.8);this.v+=(vit*al-this.v)*Math.min(1,dt*5);const k=Math.min(d,this.v*dt),ox=this.p.x,oz=this.p.z;this.p.x+=dx/d*k;this.p.z+=dz/d*k;this.Z.pousse(this.p,.32);this.p.y+=(this.Z.sol(this.p.x,this.p.z,this.p.y+.5)-this.p.y)*Math.min(1,dt*10);
    // retenue par un obstacle : on passe au point suivant plutôt que de le traverser
    this.coince=k>.005&&Math.hypot(this.p.x-ox,this.p.z-oz)<k*.3?(this.coince||0)+dt:0;if(this.coince>.8){this.coince=0;this.chem.shift()}return!this.chem.length}
  route(x,z){this.chem=this.trace(x,z);return!!this.chem}
  pat(pts,vit=1.25){if(this.ancre)return;this.pts=pts;this.ip=this.ip??0;this.vpat=vit;this.etat='patrouille';this.chem=null}
  calme(){this.soup=0;this.etat='patrouille';this.chem=null;this.ta=0;this.entendu=null}
  percoit(){const G=this.G,J=G.J;if(J.intouchable)return 0;const o=J.oeil,d=this.dist(),te=V(this.p.x,this.p.y+2.2,this.p.z),n=this.niveau(),ais=1-G.aise();if(J.bruit>0&&d<J.bruit*this.ouie*ais)this.entendu={x:J.p.x,z:J.p.z};if(!this.Z.voit(te,o,.2))return 0;const a=Math.abs(dA(Math.atan2(J.p.x-this.p.x,J.p.z-this.p.z),this.ry)),lum=J.pL>.05?1:.45+.35*c01(this.Z.clarte?.(J.p)||0),port=(14*lum+3)*this.portee*ais*(1+n*.045);let r=0;if(d<port&&a<1.15)r=(1-d/port)*1.8+.30;if(d<2.2)r=Math.max(r,2.2);if(d<26*this.portee&&J.pL>.05&&a<1.3){const v=te.sub(o).normalize();if(v.dot(J.avant)>.95)r=Math.max(r,.36+.5*(1-d/26))}return r*(1+n*.03)}
  // --- la chandelle du voyageur : elle croit qu'on l'attend, et vient s'y chauffer
  attire(C){if(!this.route(C.x,C.z))return false;this.etat='attiree';this.feu=C;C.vue=true;this.ph='va';this.tp=0;this.eveil=0;this.soup=0;this.pen=0;this.tl=0;return true}
  majFeu(dt){const G=this.G,J=G.J,C=this.feu;if(!C||!C.allumee){this.feu=null;return this.calme()}this.tp+=dt;const d=Math.hypot(C.x-this.p.x,C.z-this.p.z);
    if(this.ph==='va'){if(this.avance(dt,1.45)||d<1.0||this.tp>30){this.ph='chauffe';this.tp=0;this.chem=null;this.duree=Math.max(9,15+8*G.aise()-this.niveau());G.S.joue('renifle',{p:this.bouche(),v:.8,ref:2});G.evt?.('chandelle');if(!G.etat.chauffe){G.etat.chauffe=1;G.lui('On m’attendait…')}}}
    else{this.v*=1-Math.min(1,dt*6);this.ry+=Math.max(-3*dt,Math.min(3*dt,dA(Math.atan2(C.x-this.p.x,C.z-this.p.z),this.ry)));if(this.tp>this.duree){this.feu=null;C.eteint();this.calme();G.evt?.('soufflee');return}}
    if(J.intouchable)return;const loin=this.dist();
    // ce qui la détrompe : votre lampe sur elle, une course tout près, ou la toucher
    let k=0;if(J.pL>.05&&loin<14){const t=V(this.p.x,this.p.y+1.7,this.p.z),v=t.clone().sub(J.oeil).normalize();if(v.dot(J.avant)>.95&&this.Z.voit(J.oeil,t,.3))k=.75}if(J.bruit>8&&loin<6)k=Math.max(k,.6);
    this.eveil=Math.max(0,this.eveil+(k?k*(1-.6*G.aise()):-.45)*dt);if(this.eveil>=1||loin<1.5){this.eveil=0;this.feu=null;G.S.joue('couverts',{p:this.bouche(),v:.8,ref:3});G.dit('Elle a compris qu’on la trompe.',{coupe:true,d:2.4});this.repere()}}
  maj(dt){if(this.etat==='absent')return;const G=this.G,J=G.J,Z=this.Z,d=this.dist(),n=this.niveau();
    if(this.etat==='attiree')this.majFeu(dt);
    else if(this.etat==='attablee'){this.v=0;this.ta-=dt;this.ry+=dA(this.face,this.ry)*Math.min(1,dt*4);if((this.tm=(this.tm||0)-dt)<=0){this.tm=1.3+Math.random()*1.4;G.S.joue(Math.random()<.6?'renifle':'verrou',{p:this.bouche(),v:.35,r:.7,ref:1.6})}if(this.ta<=0){this.assis=0;this.regarde=true;this.etat='pose';const f=this.fin;this.fin=null;f?.()}}
    else if(this.etat==='script'){if(this.avance(dt,this.vs)){const f=this.fin;this.fin=null;this.etat='pose';f?.()}}
    else if(this.etat==='pose')this.v+=(0-this.v)*Math.min(1,dt*6);
    else if(this.etat!=='capture'){const r=this.percoit();this.soup=c01(this.soup+(r>0?r*dt*1.15:-dt*.28));if(r>0)this.tv=G.temps;if(this.etat!=='poursuite'&&this.soup>=1)this.repere();
      if(this.etat==='patrouille'&&!this.pts)this.pts=[[J.p.x,J.p.z]];
      if(this.etat==='patrouille'){if(this.entendu){this.etat='enquete';this.but=this.entendu;this.entendu=null;this.route(this.but.x,this.but.z);this.ta=0}else if(!this.chem||!this.chem.length){this.ta=(this.ta||0)+dt;this.v*=1-Math.min(1,dt*5);if(this.ta>(1.1+((this.ip*7)%3)*.5)*(this.pause??1)){this.ta=0;this.ip=(this.ip+1)%this.pts.length;if(!this.route(...this.pts[this.ip]))this.ta=1}}else this.avance(dt,this.vpat*(1+n*.02))}
      else if(this.etat==='enquete'||this.etat==='cherche'){if(this.entendu){this.but=this.entendu;this.entendu=null;this.route(this.but.x,this.but.z);this.ta=0}if(!this.chem||!this.chem.length){this.ta+=dt;this.v*=1-Math.min(1,dt*5);this.ry+=Math.sin(this.ta*1.3)*dt*.7;if(this.ta>(this.etat==='cherche'?3.6:2.6))this.calme()}else this.avance(dt,this.etat==='cherche'?1.7:1.9)}
      else if(this.etat==='poursuite'){this.tc-=dt;const vis=r>0;if(vis||G.temps-this.tv<1.1){if(this.tc<=0){this.tc=.28;this.route(J.p.x,J.p.z)}}else if(!this.chem||!this.chem.length){this.etat='cherche';this.ta=0;this.soup=.45;G.evt?.('perdu')}
        if(this.sursis>0){this.sursis-=dt;this.tv=Math.max(this.tv,G.temps-.6);this.v*=1-Math.min(1,dt*8);this.ry+=Math.max(-5*dt,Math.min(5*dt,dA(Math.atan2(J.p.x-this.p.x,J.p.z-this.p.z),this.ry)));if(this.recul){this.p.x+=this.recul[0]*dt*1.25;this.p.z+=this.recul[1]*dt*1.25;Z.pousse(this.p,.34)}}
        else this.avance(dt,this.vitP*(1+n*.018)*(d<3?.92:1)*(1-.4*G.aise()),7);
      }}
    if((this.etat==='script'||this.etat==='pose')&&this.danger){const r=this.percoit();this.soup=c01(this.soup+(r>0?r*dt*1.15:-dt*.3));if(this.soup>=1)this.repere()}
    // une chandelle allumée la détourne, même en pleine poursuite si elle n'est pas déjà sur vous
    if(['patrouille','cherche','enquete','poursuite'].includes(this.etat)&&(this.etat!=='poursuite'||d>3.2&&!(this.sursis>0))){const c=Z.chandelles.find(c=>c.allumee&&!c.vue&&Math.hypot(c.x-this.p.x,c.z-this.p.z)<24);if(c)this.attire(c)}
    if(!['capture','attiree','absent','attablee'].includes(this.etat)&&(this.danger||this.etat!=='script'&&this.etat!=='pose')){
      if(d<1.25&&Math.abs(J.p.y-this.p.y)<1.6&&!J.intouchable){if(this.etat!=='poursuite')this.repere();else if(!(this.sursis>0))return G.capture()}}
    // à l'arrêt, elle ne reste pas le nez contre un mur
    if(this.v<.1&&['patrouille','cherche','enquete'].includes(this.etat)&&!Z.voit(V(this.p.x,this.p.y+1.8,this.p.z),V(this.p.x+Math.sin(this.ry)*1.1,this.p.y+1.8,this.p.z+Math.cos(this.ry)*1.1)))this.ry+=dt*2.4;
    this.pose_(dt);
    // sons : la vaisselle qui frémit sur son passage, son souffle
    this.tb-=dt;const act=this.v>.15;if(this.tb<=0&&!this.muet&&act){this.tb=.62/Math.max(.6,this.v)*1.15;G.S.joue('drap',{p:this.p.clone().setY(this.p.y+.6),v:.5,ref:3,att:.85,r:.7,rev:.9});if(d<11&&Math.random()<.3)G.S.joue('couverts',{p:this.p.clone().setY(this.p.y+1),v:.3,ref:2.5})}
    if(!this.souf)this.souf=G.S.boucle('souffle_lui',{p:this.bouche(),v:0,ref:1.5,att:1.5});const act2=this.muet?0:d<13?.55:.25;this.souf.vol(act2,.25);this.souf.pos(this.bouche())}
  pose_(dt){const G=this.G,J=G.J,v=this.v,a0=this.phi,t=G.temps;this.phi+=v*dt*(v>2.5?1.62:1.95);if(Math.floor(this.phi/Math.PI)!==Math.floor(a0/Math.PI)&&v>.2&&!this.muet)G.S.joue('pas_lui',{p:this.p.clone(),v:.85,ref:3});const A=c01(v/1.5),R=c01((v-2)/2);this.tend+=((this.tendV??(this.etat==='poursuite'?c01(1.6-this.dist()/6):this.etat==='attiree'&&this.ph==='chauffe'?.55:0))-this.tend)*Math.min(1,dt*3.2||1);if(!this.ancre&&this.etat!=='capture')this.gu+=((this.etat==='poursuite'?(this.sursis>0?1:.55):this.guV||0)-this.gu)*Math.min(1,dt*3||1);
    // elle se courbe sous les linteaux au lieu de les traverser
    let seuil=0;if(!this.ancre)for(const s of this.Z.seuils||[])seuil=Math.max(seuil,c01((1.9-Math.hypot(this.p.x-s.x,this.p.z-s.z))/1.0));this.bas=(this.bas||0)+(seuil-(this.bas||0))*Math.min(1,dt*6||1);
    const pe=this.pen||0,vo=(this.voP??this.voute)+R*.12+pe*.98+(this.bas||0)*.95;this.tw-=dt;if(this.tw<0){this.tw=.9+Math.random()*3.8;this.tz_=(Math.random()-.5)*.5}this.tz_=(this.tz_||0)*(1-Math.min(1,dt*1.3));if(this.ancre)this.tz_=0;
    const h=this.p.y+2.2*this.ech*(1-vo*.22),dy=J.oeil.y-h,dh=Math.max(.5,this.dist());let ly=this.regarde&&!this.renv?dA(Math.atan2(J.p.x-this.p.x,J.p.z-this.p.z),this.ry):0;if(this.etat==='patrouille'&&this.soup<.15)ly=.55*Math.sin(t*.7);ly=Math.max(-1.1,Math.min(1.1,ly));let lx=this.regarde&&!this.renv?-Math.atan2(dy,dh):0;if(this.ancre){lx=.02;ly=0}if(this.yv!==undefined)ly=this.yv;if(this.renv)lx=.9;else lx-=.18+vo*(pe?.62:1.06)-(pe?.10:0)+.04*A;this.tetX+=(Math.max(-1.5,Math.min(.9,lx))-this.tetX)*Math.min(1,dt*3||1);this.tetY+=(ly-this.tetY)*Math.min(1,dt*3||1);
    this.vx=(this.vx||0)+(v-(this.vx||0))*Math.min(1,dt*2.5);poseNoel(this.k.os,{voute:vo,tend:this.tend,pas:this.phi,A,gueule:this.gu,tx:this.tetX,ty:this.tetY,tz:(this.tz_||0)+.07*Math.sin(t*.6)+(this.pench||0)+pe*.18,t,leve:this.leve||0,assis:this.assis||0,bx:-.08*this.vx+.10*Math.sin(this.phi*2)*A,bz:.12*Math.sin(this.phi)*A});
    const e=this.ech,sq=this.sq||0,g=this.g;g.scale.set(e*(1-.40*sq),e*(1+.05*sq),e*(1-.60*sq));g.position.set(this.p.x,this.p.y-(.035*Math.abs(Math.sin(this.phi))*A+Math.min(vo,1.42)*.27+(this.bas||0)*.12+(this.assis||0)*.52)*e+(this.haut||0),this.p.z);g.rotation.set(this.renv||0,this.ry,0);
    if(this.ancre){g.updateMatrixWorld(true);const[a,b]=this.k.yeux.map(q=>q.getWorldPosition(V(0,0,0)));g.position.add(this.ancre().sub(a.add(b).multiplyScalar(.5)));g.updateMatrixWorld(true)}
    // éclat des yeux : comme ceux d'une bête, quand la lampe les touche de loin
    {const o=V(this.p.x-J.oeil.x,this.p.y+2.2-J.oeil.y,this.p.z-J.oeil.z),D=o.length(),f=o.normalize().dot(U.lampeDir.value);const k=this.ancre?.10:c01((f-.93)/.05)*c01((D-1.6)/3.5)*c01(J.pL)*2.4+(this.etat==='poursuite'?.28:.05)*c01((D-1.6)/3);this.k.mYeux.color.setRGB(.9*k,1.1*k,1.2*k)}
    this.Z.ombreSale=true}
}
