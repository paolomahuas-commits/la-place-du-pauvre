// Chapitre 1 : la place de Valbrume. Et le menu : la même place, sans personne.
import * as T from 'three';
import {Zone} from '../zone.js';
import {seme,alea,meubles,ecrit,sapins,lisiere} from '../construire.js';
import {panneau} from '../objets.js';
import {Noel} from '../convive.js';
import {halo,branches,sapinNoel,glacons,traces,vitrail,brume,arbreMort,tasBois} from '../decor.js';
import {V,PI,mot,prend,FORMES,dehors,maison,lanterne,ronde,troisCoups,sac} from '../village.js';
export function village(Z){const B=Z.B;seme(1969);dehors(Z,[-22,-20,22,20]);Z.centre=V(0,2,7);Z.drone=.2;Z.expo=1.75;
  B.box('neige',0,-.12,0,52,.24,48,{duv:0,var:0,ech:4});
  // le tour de la place
  maison(Z,-15,-14,0,8,6,5.4,{px:1.2,allume:1});maison(Z,-19,-3,PI/2,9,5,5.0,{allume:.2});maison(Z,-19,8,PI/2,8,5,4.6,{allume:0});
  maison(Z,12,-15,0,7,6,5.2,{allume:.3});maison(Z,19,-4,-PI/2,8,5,5.2,{allume:.2});maison(Z,-9,18,PI,8,5,4.8,{allume:.25});maison(Z,9,18,PI,8,5,5.0,{allume:.1});
  // l'église au nord
  B.at(0,0,-19,0,()=>{B.box('pierre',0,3.6,0,9,7.2,5,{duv:0});B.col(0,3.6,0,9,7.2,5);B.box('pierre',0,8,.6,3.6,9,3.6);B.add(new T.ConeGeometry(3,4.5,4),'planches',{y:14.6,z:.6,ry:PI/4});B.add(new T.ConeGeometry(2.2,2.2,4),'neige',{y:16,z:.6,ry:PI/4});B.cyl('creme',0,10.4,2.45,.8,.8,.08,{seg:28,rx:PI/2});B.box('fonte',0,10.65,2.52,.05,.55,.03);B.box('fonte',.2,10.4,2.52,.4,.05,.03);B.box('bois',0,1.5,2.53,2.2,3.0,.1);for(const s of[-1,1]){B.box('planches',s*2.45,8.35,0,5.45,.16,5.4,{rz:-s*.43});B.box('neige',s*2.45,8.51,0,5.4,.16,5.35,{rz:-s*.43})}{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-4.5,7.2,2.5,4.5,7.2,2.5,0,9.35,2.5],3));g.setAttribute('uv',new T.Float32BufferAttribute([0,0,4,0,2,1],2));g.computeVertexNormals();B.add(g,'pierre',{})}for(const s of[-1,1]){B.box('pierre',s*4.65,2.6,2.6,.5,5.2,.6,{bis:.05});B.box('neige',s*4.65,5.28,2.6,.56,.14,.66,{bis:.05})}B.box('pierre',0,3.15,2.6,2.7,.3,.34,{bis:.04});B.box('neige',0,3.36,2.6,2.75,.14,.4,{bis:.06})});Z.vol.lampe(0,4.9,-15.6,'#ff9a50',4,8,0);
  halo(Z,0,10.4,-16.4,'#fff0c0',2.2,.3);glacons(B,-4.4,4.4,7.2,-16.45);
  for(const x of[-2.9,2.9])vitrail(Z,x,3.4,-16.488,0,.9,2.6,x>0?11:23);vitrail(Z,0,5.0,-16.488,0,1.5,2.3,7);Z.vol.lampe(-3,2.5,-15,'#c06a60',2.5,7,0);Z.vol.lampe(3,2.5,-15,'#6a86d0',2.5,7,0);Z.vol.lampe(0,8.5,-13,'#8fa6d8',5,11,0);
  for(const x of[-1.7,1.7]){B.cyl('fonte',x,.7,-16.2,.04,.07,1.4,{seg:8});B.box('bougie',x,1.52,-16.2,.16,.24,.16,{var:0});halo(Z,x,1.55,-16.1,'#ffb050',1.6,.6);Z.vol.lampe(x,1.6,-15.9,'#ffa040',2.4,5,0)}
  brume(Z,[-20,-16,20,19],18);for(const[x,z,h]of[[-12.5,3,4.6],[12,-9,5],[-11,-16,3.6]])arbreMort(Z,x,z,h);tasBois(Z,-15.6,3.5,PI/2);tasBois(Z,15.2,-9,-PI/2);
  sapinNoel(Z,-3.6,3.4,3.4);branches(Z,-1.7,.78,0,1.7,.78,0,{arc:1,f:.05});
  // des traces de pas, des murets
  traces(Z,0,17,0,-9);traces(Z,3,8,14,8.5);traces(Z,-2,-1,-13,-10.5);
  for(const[x,z,l,p]of[[-12,-18,8,.4],[20.8,3,.4,6],[-21,-14,.4,8],[20,15,.4,8]]){B.box('pierre',x,.45,z,l,.9,p,{col:true});B.box('neige',x,.95,z,l+.1,.14,p+.1,{bis:.05})}
  // fontaine, crèche, lanternes
  B.cyl('pierre',0,.35,0,1.7,1.7,.7,{seg:24,col:true});B.cyl('neige',0,.73,0,1.55,1.4,.1,{seg:24});B.cyl('pierre',0,1.2,0,.22,.3,1.6,{seg:12});B.cyl('pierre',0,2.05,0,.55,.3,.18,{seg:16});B.cyl('neige',0,2.18,0,.5,.2,.12,{seg:16});
  lanterne(Z,-5,6);lanterne(Z,6,-6);lanterne(Z,-9,-8,{i:6});lanterne(Z,11,8,{i:5});
  // la crèche de la place
  B.at(0,0,-3.6,0,()=>{for(const s of[-1,1])B.box('bois',s*1.1,.8,0,.1,1.6,.1);B.box('planches',0,1.66,-.1,2.6,.08,1.1,{rx:.2});B.box('neige',0,1.75,-.1,2.55,.1,1.05,{rx:.2});B.box('planches',0,.7,-.5,2.3,1.4,.06);B.box('bois',0,.55,0,2.2,.08,.8);for(const[x,c,h]of[[-.65,'#2a3a6a',.34],[-.2,'#7a2a2a',.26],[.55,'#8a7a5a',.3],[.85,'#3a5a3a',.22]]){B.cyl('tissu',x,.59+h/2,-.1,.09,.03,h,{teinte:c,seg:10});B.sph('creme',x,.59+h+.05,-.1,.055)}B.box('bois_clair',.15,.64,0,.3,.1,.18);B.col(0,.6,-.1,2.3,1.2,.9,0,{vue:false})});Z.vol.lampe(0,1.3,-2.9,'#ffc070',2.2,4,0);
  // la grange, ouverte à l'ouest
  B.at(16,0,8,0,()=>{B.box('planches',3.4,1.9,0,.2,3.8,7);B.col(3.4,1.9,0,.2,3.8,7);for(const s of[-1,1]){B.box('planches',0,1.9,s*3.5,7,3.8,.2);B.col(0,1.9,s*3.5,7,3.8,.2)}B.box('planches',0,4.0,0,7.6,.16,7.8);B.box('neige',0,4.16,0,7.5,.16,7.7);for(const[x,z,y]of[[2.4,-2.4,.3],[2.4,-1.2,.3],[2.4,-2.0,.85],[2.6,2.6,.3]]){B.box('bois_clair',x,y,z,1.3,.55,1.1,{teinte:'#b8954a',bis:.12});B.col(x,y,z,1.3,.55,1.1)}B.box('bois_clair',1.6,.12,.6,1.9,.24,1.1,{teinte:'#b8954a',bis:.1})});Z.vol.lampe(15,3.2,8,'#8090c0',2,7,0);
  // sapins, forêt, barrière
  const S=[];for(let i=0;i<46;i++){const a=i/46*6.283+alea(.1),r=alea(27,33),x=Math.cos(a)*r,z=Math.sin(a)*r;S.push({x,y:0,z,h:alea(6,11),col:false})}S.push({x:-7,y:0,z:-13,h:6},{x:7.5,y:0,z:12,h:5.4},{x:-13,y:0,z:14,h:7});sapins(Z,S);lisiere(Z,0,0,38,52,150,10,20);
  // guirlandes entre les façades
  const G1=meubles.guirlande(Z,[V(-14,4.6,-11),V(-4,4.2,-7),V(6,4.6,-6),V(12,4.4,-12)],['#ffb45a','#ffd9a0','#ff7a2a'],.45,.6);G1.regle(.6);
  // le car, au sud
  B.at(0,0,19.3,0,()=>{B.box('bois',0,1.0,0,.12,2,.12,{col:true})});panneau(Z,'VALBRUME\nalt. 1 342 m',0,2.0,19.235,PI,1.3,.6,{f:'#e8e0c8',c:'#2a1a12'});
  // le panneau de la mairie
  B.at(-6.4,0,-2.4,.7,()=>{for(const s of[-1,1])B.box('bois',s*.6,.8,0,.08,1.6,.08);B.box('bois',0,1.45,0,1.35,.9,.06);B.box('neige',0,1.95,0,1.45,.1,.18);B.col(0,.9,0,1.35,1.8,.14,0,{vue:false})});ecrit(Z,-6.4+Math.sin(.7)*.045,1.45,-2.4+Math.cos(.7)*.045,.7,1.2,.78,(g,w,h)=>{g.fillStyle='#d9ccaa';g.fillRect(0,0,w,h);g.fillStyle='#2a1a12';g.textAlign='center';g.font=`${h*.14}px "IM Fell DW Pica",serif`;g.fillText('AVIS À LA POPULATION',w/2,h*.2);g.font=`${h*.1}px "IM Fell DW Pica",serif`;['Vu la disette et la route coupée,','il ne sera pas mis de couvert','pour le pauvre ce réveillon.','Voté : 31 pour, 1 contre.'].forEach((t,i)=>g.fillText(t,w/2,h*(.42+i*.14)))},{plein:true})}
export class ZonePlace extends Zone{
  async construit(){village(this);this.noel=new Noel(this,{vitP:3.3});this.noel.portee=.85;const G=this.G,E=G.etat,B=this.B;
    this.entreeElle=[0,-14];
    // les chandelles du voyageur : devant la grange, et près de la crèche
    this.feuA=this.chandelle(11.6,8.6);this.feuB=this.chandelle(3.4,-2.6);
    let coups=0;this.pV=this.use(-13.8,1.1,-10.8,()=>E.cleVial?'Entrer chez les Vial':'Frapper chez les Vial',()=>{if(!E.cleVial){G.S.joue('coups',{p:V(-13.8,1,-11),v:.8});if(++coups===3){G.faute('f_porte');G.attend(.8).then(()=>G.dit('Trois fois. J’ai frappé trois fois.'))}G.S.joue('porte_fermee',{p:V(-13.8,1,-11),v:1});G.dit('Fermé. Pourtant, il y a de la lumière.');return}G.J.intouchable=true;G.va('vial',0)},{r:2.2});
    mot(this,-12.5,1.45,-10.95,0,'Mot punaisé sur le mur','Louise, si tu passes avant la messe :\nla clé est avec le petit Jésus, sur la place.\n\nNe frappe pas trois fois. Surtout pas.\n\nEt si quelqu’un de très grand te cherche, allume une chandelle loin de toi.','Madeleine Vial',{fn:()=>{E.motVial=1;G.objectif('Trouver la clé des Vial',[0,-2.6])}});
    mot(this,-6.4+Math.sin(.7)*.1,1.1,-2.4+Math.cos(.7)*.1,.7,'Au dos de l’avis','Trente et une voix pour. Une contre : la vieille Augustine Arnaud.\n\nElle dit que la place ne se refuse pas, qu’elle reviendra la prendre à qui est assis.','Le secrétaire de mairie',{txt:'Regarder derrière l’avis',l:.14,h:.18,fn:()=>{if(!E.avis){E.avis=1;G.dit('Augustine Arnaud. Ma grand-mère.')}}});
    this.cle=prend(this,.15,.70,-3.55,'Prendre la clé sous le petit Jésus',FORMES.cle,()=>{E.cleVial=1;this.alerte()},{on:!E.cleVial});if(E.cleVial)this.cle.cache();
    for(const[x,z,t]of[[-16.4,-3,'Les volets sont cloués de l’intérieur.'],[16.4,-4,'Personne. Le couvert est mis à moitié, derrière la vitre.'],[12,-11.9,'On a tiré le verrou. Quelqu’un respire derrière.'],[-9,15.4,'Ma grand-mère n’habite plus là depuis l’automne.']])this.use(x,1.1,z,'Frapper à la porte',async()=>{G.S.joue('coups',{p:V(x,1,z),v:.5,r:1.2});await G.dit(t)},{r:2.2})}
  alerte(){const G=this.G,N=this.noel;G.objectif('Allumer une chandelle pour elle, loin de votre chemin',[11.6,8.6]);(async()=>{await G.attend(.6);await troisCoups(this,V(-13.8,1,-11),1);G.peurs(.7);ronde(this,[[0,-6],[5,2],[10,8],[2,7],[-6,3],[-6,-7]],[0,-14],1.0);N.danger=false;G.J.regard={p:V(0,2,-14),v:4};G.choc('choc1',.8,.7);await G.attend(1.8);G.J.regard=null;await G.dit('Il y a quelqu’un devant l’église. Très grand.',{coupe:true});N.danger=true;G.repere(8,true)})();
    G.evt=n=>{if(n==='chandelle'&&!this.fini){this.fini=1;G.dit('Elle s’arrête devant la flamme. C’est le moment.',{coupe:true});G.objectif('Entrer chez les Vial pendant qu’elle se réchauffe',[-13.8,-10.6])}else if(n==='soufflee'){G.evt=null;G.attend(.3).then(async()=>{await new Promise(r=>{N.danger=false;N.va(0,-14,1.2,r)});N.disparait();await G.dit('Elle est repartie vers l’église.');G.objectif('Entrer chez les Vial',[-13.8,-10.6])})}}}
  demarre(e){const G=this.G,E=G.etat,J=G.J,S=G.S;S.lieu(2.4,.3,2600);G.boucles.nuit=S.boucle('courant',{v:.35,bus:'amb'});J.aLampe=true;sac(G);
    J.pose(0,17,0);J.lampe=true;G.attend(1).then(()=>G.ui.carte('Chapitre 1','La place'));G.objectif('Traverser le village depuis le car',[-6.4,-1.6]);
    G.attend(2.5).then(async()=>{await G.dit('Toutes les tables de Valbrume devraient être dressées, ce soir.');await G.dit('{ag} pour lire et agir.'.replace('{ag}',G.tk('E')));G.ui.aide('F','Allumer ou éteindre la lampe',6)});
    this.declic(-6,-1,3.4,()=>{G.dit('Un avis. Ils ont voté quelque chose.').then(()=>G.objectif('Aller voir chez les Vial, la maison éclairée',[-13.8,-10.6]))})}
}
export class ZoneMenu extends Zone{
  async construit(){village(this)}
  demarre(){const G=this.G,J=G.J,S=G.S;S.lieu(2.4,.3,2600);G.boucles.nuit=S.boucle('courant',{v:.35,bus:'amb'});J.fige=2;J.aLampe=false;J.lampe=false;J.pose(5,12,.3);this.t=0;this.coup=12}
  update(dt){if(this.t===undefined)return;const G=this.G,J=G.J;this.t+=dt;J.p.x=5+1.2*Math.sin(this.t*.05);J.p.z=11.5+Math.sin(this.t*.037);J.lacet=.32+.05*Math.sin(this.t*.07);J.tangage=.10+.02*Math.sin(this.t*.09);this.coup-=dt;if(this.coup<0){this.coup=19+Math.random()*10;troisCoups(this,V(-13.8,1,-11),.55)}}
}
