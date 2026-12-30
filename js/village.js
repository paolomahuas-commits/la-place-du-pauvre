// Ce que les lieux de Valbrume partagent : décor, couverts, lettres, cachettes et la traque.
import * as T from 'three';
import {Bat,alea,meubles,ecrit} from './construire.js';
import {chute,Q} from './moteur.js';
import {halo,nuit,fumee,glacons} from './decor.js';
export const V=(x,y,z)=>new T.Vector3(x,y,z),PI=Math.PI;
// une table qu'on peut dresser : elle s'y assoit et mange
export function couvert(Z,x,z,o={}){const G=Z.G,B=Z.B,E=G.etat,cle=o.cle;const w=o.w??1.5,d=o.d??.95,cote=o.cote??1;
  B.at(x,0,z,0,()=>meubles.table(B,w,d,.76,'bois'));B.at(x,0,z+cote*(d/2+.45),cote>0?PI:0,()=>meubles.chaise(B,'bois',false));
  const g=new T.Group();g.position.set(x,.76,z);g.visible=false;Z.racine.add(g);{const b=new Bat({racine:g,colliders:[]});b.box('creme',0,.004,0,w*.7,.006,d*.7,{var:0});b.cyl('creme',0,.016,cote*.2,.15,.13,.02,{seg:22});const m=new T.SphereGeometry(.085,12,9);m.scale(1.35,.75,1);b.add(m,'bois_clair',{x:-.34,y:.07,z:cote*.1,teinte:'#c98f4e'});b.cyl('laiton',.34,.03,0,.045,.06,.05,{seg:12});meubles.bougie(b,.34,.05,0,.16);b.cyl('vitrine',.2,.07,cote*.3,.03,.035,.12,{seg:10});b.fin()}
  const C={x,z,g,fait:false,occupe:false};
  C.pose=()=>{C.fait=true;g.visible=true;C.i.on=false;Z.lumCouvert?.(C,1)};
  C.debarrasse=()=>{C.fait=false;g.visible=false;C.i.on=!C.servi||!!o.encore;Z.lumCouvert?.(C,0)};
  C.i=Z.use(x,.95,z,()=>(E.pains||0)>0?'Mettre le couvert':'Regarder la table',async()=>{if(C.fait||Z.occupee)return;if(!((E.pains||0)>0)){G.dit(o.sansPain||'Pour mettre un couvert, il me faut du pain.');return}if(o.condition&&!o.condition())return;E.pains--;E.couverts=(E.couverts||0)+1;sac(G);G.S.joue('verrou',{p:V(x,.8,z),v:.5,r:1.4});G.S.joue('allumette',{p:V(x,.9,z),v:.6,delai:.5});C.servi=true;C.pose();await o.pose?.(C);if(!o.sansElle)invite(Z,C,cote,d,o.duree)},{r:2.2});
  (Z.couverts||(Z.couverts=[])).push(C);return C}
// elle vient s'asseoir
export function invite(Z,C,cote,d=.95,duree){const G=Z.G,N=Z.col,sx=C.x,sz=C.z+cote*(d/2+.42),ax=C.x,az=C.z+cote*(d/2+1.15);if(!N)return;Z.occupee=C;
  if(N.etat==='absent'){const p=Z.entreeElle||[sx,sz];N.apparait(p[0],p[1],0);G.S.joue('porte_grince',{p:V(p[0],1,p[1]),v:.9,r:.7})}
  G.attend(1.2).then(()=>{if(G.Z!==Z)return;G.S.joue('coups',{p:V(sx,1,sz),v:.7,r:.9});N.danger=false;const va=()=>{N.va(ax,az,1.35,()=>{N.attable(sx,sz,cote>0?PI:0,duree??(34+22*G.aise()),()=>{C.debarrasse();Z.occupee=null;N.p.x=ax;N.p.z=az;G.dit('Elle a fini.');Z.reprendRonde?.()});Z.assise?.(C)})};va()})}
export const sac=G=>G.ui.sac();
// un papier qu'on lit
export function mot(Z,x,y,z,ry,titre,texte,signe,o={}){const m=ecrit(Z,x,y,z,0,o.l||.22,o.h||.28,(g,w,h)=>{g.fillStyle='#d9ccaa';g.fillRect(0,0,w,h);g.fillStyle='#33241a';for(let i=0;i<8;i++)g.fillRect(w*.12,h*(.14+i*.1),w*(.45+.3*Math.abs(Math.sin(i*2.7+x))),h*.014)},{plein:true,r:.85});m.rotation.set(o.plat?-PI/2:0,ry,0,'YXZ');Z.use(x,y,z,o.txt||'Lire',async()=>{await Z.G.lit({style:o.style||'cahier',titre,texte,signe});o.fn?.()},{r:2.2});return m}
// objet à ramasser : petit assemblage qui disparaît
export function prend(Z,x,y,z,txt,forme,fn,o={}){const g=new T.Group();g.position.set(x,y,z);Z.racine.add(g);const b=new Bat({racine:g,colliders:[]});forme(b);b.fin();const i=Z.use(x,y+.1,z,txt,()=>{if(o.si&&!o.si())return;g.visible=false;i.on=false;Z.G.S.joue('prend',{v:.8});fn();sac(Z.G)},{r:2.2,on:o.on??true});return{g,i,cache(){g.visible=false;i.on=false},montre(){g.visible=true;i.on=true}}}
export const FORMES={pain:b=>{const m=new T.SphereGeometry(.09,12,9);m.scale(1.4,.75,1);b.add(m,'bois_clair',{y:.06,teinte:'#c98f4e'})},cle:b=>{b.add(new T.TorusGeometry(.04,.010,6,16),'laiton',{x:-.07,y:.012,rx:PI/2});b.box('laiton',.02,.012,0,.13,.016,.018);b.box('laiton',.07,.012,.022,.016,.016,.04)},assiette:b=>{b.cyl('creme',0,.012,0,.16,.13,.024,{seg:24})},boite:b=>{b.box('tissu',0,.02,0,.11,.04,.07,{teinte:'#7a2a1a'})},poids:b=>{b.cyl('fonte',0,.14,0,.085,.085,.28,{seg:16});b.add(new T.TorusGeometry(.04,.012,6,16),'fonte',{y:.31})}};
// neige qui tombe et lumière froide des nuits dehors
export function dehors(Z,bornes,o={}){const[x0,z0,x1,z1]=bornes;Z.interieur([x0-1,-.3,z0-1,x1+1,12,z1+1],{dens:o.dens??.022,brume:0x0b1322,pas:.9,pous:.2,amb:[.020,.028,.046]});nuit(Z,0x0b1322);Z.bornes=bornes;const n=chute(Math.round(Q.v.flocons*1.4),{taille:24,vent:[.25,-.75,.12],grain:.9,brume:.05});Z.scene.add(n);Z.surface=()=>'moquette'}
// une maison vue de la rue : murs, toit enneigé, fenêtres, porte
export function maison(Z,x,z,ry,l,p,h,o={}){const B=Z.B;B.at(x,0,z,ry,()=>{B.box(o.mur||'pierre',0,h/2,0,l,h,p,{duv:0});B.col(0,h/2,0,l,h,p);const a=.62,L=p/2/Math.cos(a)+.45;for(const s of[-1,1]){B.box('planches',0,h+Math.tan(a)*p/4,s*p/4,l+.6,.14,L,{rx:s*a});B.box('neige',0,h+Math.tan(a)*p/4+.12,s*p/4,l+.55,.14,L-.1,{rx:s*a})}for(const s of[-1,1]){const g=new T.BufferGeometry(),t=h+Math.tan(a)*p/2;g.setAttribute('position',new T.Float32BufferAttribute(s>0?[l/2,h,p/2, l/2,h,-p/2, l/2,t,0]:[-l/2,h,-p/2, -l/2,h,p/2, -l/2,t,0],3));g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,.5,1],2));g.computeVertexNormals();B.add(g,o.mur||'pierre',{})}
  for(const s of[-1,1]){glacons(B,-l/2-.2,l/2+.2,h-.15,s*(p/2+.15))}for(let x=-l/2;x<=l/2;x+=.34){const g=new T.SphereGeometry(1,10,7);g.scale(alea(.25,.5),alea(.07,.2),alea(.2,.42));B.add(g,'neige',{x:x+alea(-.1,.1),y:.01,z:p/2+alea(.02,.16),ombre:false})}
  B.box('brique',l*.28,h+1.4,0,.5,1.4,.5);{const q=B.monde(l*.28,h+2.3,0);if(alea()<.6||o.allume>.5)fumee(Z,q.x,q.y,q.z)}B.box('neige',l*.28,h+2.15,0,.6,.12,.6);
  const F=o.fenetres??[[-l*.3,1.6],[l*.3,1.6],[-l*.3,3.9],[0,3.9],[l*.3,3.9]];for(const[fx,fy]of F){if(fy>h-.5)continue;const lum=alea()<(o.allume??.35);B.box(lum?'bougie':'verre_nuit',fx,fy,p/2+.02,.9,1.05,.04,{var:0,uv:false});for(const s of[-1,1]){B.box('bois',fx+s*.5,fy,p/2+.05,.08,1.2,.08);B.box('bois',fx,fy+s*.56,p/2+.05,1.1,.08,.08)}B.box('bois',fx,fy,p/2+.05,.05,1.1,.05);B.box('neige',fx,fy-.62,p/2+.14,1.15,.09,.2);for(const s of[-1,1]){const x=fx+s*.79;B.box('planches',x,fy,p/2+.04,.46,1.14,.04,{teinte:o.volet||'#3a4a3a'});for(const d of[-.34,.34])B.box('fonte',x,fy+d,p/2+.065,.42,.04,.012)}if(lum){const q=B.monde(fx,fy,p/2+.7);Z.vol.lampe(q.x,q.y,q.z,'#ffad55',3.2,6.5,0);const r=B.monde(fx,fy,p/2+.2);halo(Z,r.x,r.y,r.z,'#ff9a40',2.1,.30)}}
  for(const x of[-l/2+.08,l/2-.08])B.box('bois',x,h/2,p/2+.03,.16,h,.06);B.box('bois',0,h*.52,p/2+.03,l,.16,.06);B.box('bois',0,h-.1,p/2+.03,l,.2,.08);
  if(o.porte!==false){const px=o.px??0;for(let i=0;i<60;i++){const a=i*.1047,r=.19+alea(-.02,.02);B.add(new T.ConeGeometry(.018,alea(.08,.14),4),'tissu',{x:px+Math.cos(a)*r,y:1.62+Math.sin(a)*r,z:p/2+.1,rz:a+alea(-.7,.7),teinte:'#284a2a',ombre:false})}B.sph('brillant',px,1.43,p/2+.12,.045,{teinte:'#8a1418'});B.box('bois',px,1.1,p/2+.03,1.1,2.2,.08);B.box('pierre',px,2.32,p/2+.08,1.45,.22,.18);B.sph('laiton',px+.36,1.05,p/2+.11,.045);B.box('neige',px,2.47,p/2+.14,1.55,.10,.28)}})}
export function lanterne(Z,x,z,o={}){const B=Z.B;B.cyl('fonte',x,1.52,z,.05,.07,3.04,{seg:8,col:true});B.box('fonte',x,3.04,z,.34,.05,.34);B.box('bougie',x,3.22,z,.22,.30,.22,{var:0});B.box('fonte',x,3.42,z,.36,.08,.36);B.box('neige',x,3.5,z,.38,.08,.38);Z.vol.lampe(x,3.1,z,o.c||'#ffb460',o.i??9,o.r??11,0);halo(Z,x,3.22,z,o.c||'#ffb460',2.4,.55)}
// une ronde : elle apparaît et parcourt les points
export function ronde(Z,pts,depart,v=1.15){const N=Z.col;N.apparait(depart[0],depart[1],0);N.ip=0;N.pat(pts,v);Z.reprendRonde=()=>{N.danger=true;N.pat(pts,v)};N.danger=true}
// trois coups à une porte
export async function troisCoups(Z,p,v=1){const G=Z.G;for(let i=0;i<3;i++){G.S.joue('coups',{p,v,r:.85,ref:5,exact:true});G.J.secousse=Math.max(G.J.secousse,.12);await G.attend(.85)}}
