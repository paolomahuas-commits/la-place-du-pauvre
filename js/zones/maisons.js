// Chapitre 2 : chez les Vial, on apprend à mettre le couvert. Chapitre 3 : l'auberge, trois tables pendant sa ronde.
import * as T from 'three';
import {Zone} from '../zone.js';
import {Bat,seme,alea,meubles,fenetre,ecrit} from '../construire.js';
import {deco,panneau} from '../objets.js';
import {mat} from '../moteur.js';
import {Noel} from '../convive.js';
import {halo,feu,branches,tableau,tapis,sapinNoel,rideaux,carreaux,rayon,lustre,reliefs,cuivres} from '../decor.js';
import {V,PI,couvert,mot,prend,FORMES,ronde,troisCoups,sac} from '../village.js';
const H=3.0;
function interieur(Z,x0,z0,x1,z1,o){const B=Z.B;Z.interieur([x0-.2,-.2,z0-.2,x1+.2,H+.2,z1+.2],{dens:.024,brume:0x050403,pas:.55,pous:.35});Z.bornes=[x0,z0,x1,z1];Z.centre=V(0,1.6,0);Z.surface=()=>'bois';Z.expo=1.45;B.box('parquet',(x0+x1)/2,-.06,(z0+z1)/2,x1-x0,.12,z1-z0,{duv:0,var:0});deco.salle(B,x0,z0,x1,z1,H,{mur:o.mur,bas:1.0,plafond:true,corniche:true,sol:false});for(let x=x0+2.2;x<x1-1;x+=2.4)B.box('bois',x,H-.09,(z0+z1)/2,.18,.18,z1-z0)}
function cloison(B,m,x0,z0,x1,z1,porte){const L=Math.hypot(x1-x0,z1-z0);B.mur(m,x0,z0,x1,z1,H,.16,{trous:porte!=null?[{d:porte*L,l:1.3,b:0,h:2.3}]:[]})}
function cheminee(Z,x,z,ry){const B=Z.B;B.at(x,0,z,ry,()=>{for(const s of[-1,1])B.box('pierre',s*.75,.75,.25,.3,1.5,.5);B.box('bois',0,1.55,.3,2.1,.14,.66);B.box('pierre',0,2.3,.15,1.4,1.4,.3);B.box('suie',0,.6,.03,1.2,1.3,.04);for(let i=0;i<4;i++)B.cyl('ecorce',alea(-.2,.2),.1+i*.04,.22,.06,.06,.7,{rz:PI/2,ry:alea(-.4,.4),seg:8});B.col(0,.8,.25,1.8,1.6,.55)});Z.vol.lampe(x+Math.sin(ry)*.8,.7,z+Math.cos(ry)*.8,'#ff7a2a',8,7.5,0);feu(Z,x+Math.sin(ry)*.26,.12,z+Math.cos(ry)*.26,.75,.7);branches(Z,x-1.05,1.56,z+Math.cos(ry)*.66,x+1.05,1.56,z+Math.cos(ry)*.66,{arc:2,f:.14})}
function lit(Z,x,z,ry,o={}){Z.B.at(x,0,z,ry,()=>meubles.lit(Z.B,1.1,2.0,o.c||'#7a2a2a'))}
const lampe=(Z,x,y,z,i=5,c='#ffb466')=>{const B=Z.B;meubles.bougie(B,x,y,z,.14);Z.vol.lampe(x,y+.3,z,c,i,6,0);halo(Z,x,y+.2,z,c,.9,.55)};
export class ZoneVial extends Zone{
  async construit(){const G=this.G,E=G.etat,B=this.B;seme(52);interieur(this,-8,-6,8,6,{mur:'papier_vert'});
    cloison(B,'papier_rose',-2.6,-6,-2.6,6,.55);cloison(B,'papier_bleu',3.0,-6,3.0,6,.45);
    cheminee(this,0,-5.85,0);const haut=(x,z,r)=>{fenetre(B,x,1.7,z,1.1,1.2,r,{neige:false});carreaux(this,x,1.7,z,r);rayon(this,x,1.9,z+Math.cos(r)*.1,x,.1,z+Math.cos(r)*1.5,.9)};haut(-5,-5.86,0);haut(5.6,-5.86,0);haut(-5,5.86,PI);
    for(const[x,z,i]of[[0,1,3],[-5.3,0,2.6],[5.5,0,2.2]])this.vol.lampe(x,2.6,z,'#ffb466',i,7,0);
    tapis(this,0,.4,3.6,2.8);sapinNoel(this,1.9,-4.7,2.2);tableau(this,-2.52,1.75,-2.2,PI/2,.7,.52);tableau(this,-2.52,1.8,4.4,PI/2,.38,.5,1);tableau(this,2.92,1.75,2.4,-PI/2,.7,.52);tableau(this,2.92,1.8,3.5,-PI/2,.34,.44,1);tableau(this,6.6,1.8,-5.86,0,.6,.46);
    for(const[x,z,r]of[[-5,-5.8,0],[5.6,-5.8,0],[-5,5.8,PI]])for(const s of[-1,1])rideaux(B,x+s*.78,.75,z,r,.42,1.75);branches(this,-2.4,2.75,-5.82,2.8,2.75,-5.82);branches(this,-2.4,2.75,5.82,2.8,2.75,5.82);
    cuivres(B,-7.86,2.05,-3.6,PI/2,1.5);reliefs(B,-5.0,.77,3.6,4);this.vol.lampe(-5.4,2.2,0,'#ffa850',2,5,0);
    // la salle : table, buffet, porte d'entrée
    this.table=couvert(this,0,.3,{duree:40,condition:()=>{if(!E.assiette){G.dit('Il faut une assiette. Le buffet, peut-être.');return false}if(!E.allumettes){G.dit('Une chandelle sans allumettes ne sert à rien.');return false}E.assiette=0;return true},pose:()=>this.premier(),sansPain:'Une table pour quatre, et pas une assiette de plus. Il faut du pain.'});
    B.at(2.55,0,-3.4,-PI/2,()=>meubles.commode(B,1.4,.95,.5));B.box('laque',0,1.1,5.86,1.2,2.2,.08);B.sph('laiton',.4,1.05,5.78,.045);
    this.sortie=this.use(0,1.1,5.75,()=>E.cleAub?'Sortir vers l’auberge':'Ouvrir la porte',()=>{if(!E.cleAub){G.S.joue('porte_fermee',{p:V(0,1,6),v:.8});G.dit('Je ne sortirai pas tant qu’elle tourne. Et il me faut un abri pour après.');return}G.J.intouchable=true;G.va('auberge',0)},{r:2.0});
    // la cuisine : la huche
    B.at(-7.6,0,-3.6,PI/2,()=>meubles.commode(B,1.6,.9,.6));B.at(-7.65,0,1.5,PI/2,()=>meubles.etagere(B,1.8,2.0,.32,'bois','pots'));B.at(-5.0,0,3.6,0,()=>meubles.table(B,1.3,.8));lampe(this,-5.3,.77,3.6,3);
    this.pain=prend(this,-7.45,.908,-3.6,'Prendre le pain dans la huche',FORMES.pain,()=>{E.pains=(E.pains||0)+1;E.b_pain=E.b_pain||0;this.verifie()},{on:!E.vialPain});if(E.vialPain)this.pain.cache();
    this.ass=prend(this,2.35,.952,-3.4,'Prendre une assiette',FORMES.assiette,()=>{E.assiette=1;this.verifie()},{on:!E.vialOk});if(E.vialOk)this.ass.cache();
    this.all=prend(this,.55,1.63,-5.55,'Prendre les allumettes',FORMES.boite,()=>{E.allumettes=1;this.verifie()},{on:!E.allumettes});if(E.allumettes)this.all.cache();
    // la chambre
    lit(this,6.6,-4.6,0);this.chandelle(5.0,-3.0);this.chandelle(-6.6,4.6);lampe(this,3.82,.75,-5.4,2.5);B.at(4.0,0,-5.4,0,()=>meubles.commode(B,.8,.75,.45));B.at(7.55,0,2.0,-PI/2,()=>meubles.armoire(B,1.2,2.1,.6));
    mot(this,4.19,.753,-5.4,0,'Cahier de Madeleine','Trois coups. Jules a voulu ouvrir, je l’ai retenu.\n\nAugustine nous a dit : si elle entre, mettez-lui un couvert. Une assiette, du pain, une flamme. Tant qu’elle mange, elle ne prend personne.\n\nEt si vous n’avez rien à lui offrir, allumez une chandelle loin de vous, comme on faisait pour le voyageur. Elle ira s’y chauffer en croyant qu’on l’attend. Ne braquez pas votre lampe sur elle : elle comprendrait.','Madeleine Vial',{plat:true,fn:()=>{E.regle=1}});
    // la clé de l'auberge, au tableau près de la porte
    B.box('bois',1.3,1.5,5.862,.5,.35,.04);this.cleA=prend(this,1.3,1.42,5.822,'Prendre la clé de l’auberge',b=>{b.add(new T.TorusGeometry(.035,.009,6,14),'laiton',{y:.08});b.box('laiton',0,0,0,.016,.11,.016)},()=>{E.cleAub=1;G.objectif('Sortir vers l’auberge',[0,5.2]);G.dit('Augustine disait que tout se sait à l’auberge.')},{on:false});if(E.cleAub)this.cleA.cache();
    this.noel=new Noel(this,{vitP:3.0});this.noel.portee=.75;this.entreeElle=[0,4.6]}
  verifie(){const G=this.G,E=G.etat;if(E.assiette&&E.allumettes&&(E.pains||0)>0)G.objectif('Mettre le couvert sur la grande table',[0,1.6])}
  premier(){const G=this.G,E=G.etat;E.vialPain=1;E.vialOk=1;G.sauve('vial',1,true);this.suite()}
  async suite(){const G=this.G,E=G.etat;G.objectif('La laisser entrer, sans s’approcher',[5.6,-3.8]);
    this.assise=()=>{this.assise=null;G.J.regard=null;if(!E.cleAub){this.cleA.montre();G.objectif('Pendant qu’elle mange, prendre la clé près de la porte',[1.3,4.9]);G.dit('Elle mange. La clé de l’auberge est au mur, derrière elle.',{coupe:true})}};
    this.reprendRonde=()=>{ronde(this,[[0,3.5],[-5,2],[-5,-2],[0,-2],[5,1],[5,-2]],[0,3.5],.95);this.table.i.on=false};
    await G.attend(.4);await troisCoups(this,V(0,1.2,6),1);if(G.Z!==this||!this.assise)return;G.dit('Elle entre. Tant qu’elle mange, elle ne prend personne.',{coupe:true})}
  demarre(e){const G=this.G,E=G.etat,J=G.J,S=G.S;S.lieu(.7,.22,3800);G.boucles.nuit=S.boucle('tictac',{v:.3,bus:'amb'});J.aLampe=true;J.lampe=true;J.pose(1.8,4.6,.25);sac(G);G.attend(.8).then(()=>G.ui.carte('Chapitre 2','La maison Vial'));
    if(e===0){G.objectif('Trouver les Vial',[4.5,-4]);G.attend(2).then(()=>G.dit('La soupe est encore tiède. Les chaises sont repoussées.'))}
    else{E.assiette=0;this.table.pose();this.table.i.on=false;G.attend(1).then(()=>{ronde(this,[[0,3.5],[-5,2],[-5,-2],[5,1],[5,-2]],[-5,-2],.9);this.cleA.montre();if(!E.cleAub)G.objectif('Prendre la clé près de la porte et sortir',[1.3,4.9])})}}
}
export class ZoneAuberge extends Zone{
  async construit(){const G=this.G,E=G.etat,B=this.B;seme(77);interieur(this,-11,-8,11,8,{mur:'papier_or'});
    cloison(B,'papier_vert',-5.5,-8,-5.5,8,.7);cloison(B,'papier_bleu',5.5,-8,5.5,8,.28);cloison(B,'papier_rose',-11,-1,-5.5,-1,.6);cloison(B,'papier_rose',5.5,1,11,1,.4);
    cheminee(this,0,-7.85,0);for(const[x,z,r]of[[-8,-7.86,0],[8,-7.86,0],[-3.4,7.86,PI],[3.4,7.86,PI]]){fenetre(B,x,1.7,z,1.1,1.2,r,{neige:false});carreaux(this,x,1.7,z,r);rayon(this,x,1.9,z+Math.cos(r)*.1,x,.1,z+Math.cos(r)*1.5,.9)}
    lustre(this,0,2.2,.2);{}
    for(const[x,z,i]of[[0,0,3.4],[-8,3,2],[-8,-5,1.8],[8,-4,2],[8,4.5,1.6],[0,5,2]])this.vol.lampe(x,2.6,z,'#ffb466',i,7.5,0);
    for(const[x,z]of[[-2.6,-2.6],[2.6,-2.6],[-2.6,2.8],[2.6,2.8]]){B.box('bois',x,H/2,z,.24,H,.24);B.col(x,H/2,z,.24,H,.24)}
    tapis(this,0,.2,3.2,4.6,'#20303a');sapinNoel(this,-4.4,-6.9,2.5);for(const[x,r,s]of[[-5.42,PI/2,0],[-5.42,PI/2,1],[5.42,-PI/2,0],[5.42,-PI/2,1]])tableau(this,x,1.75,s?5.4:-5.6,r,s?.4:.8,.55,s);tableau(this,-2.2,1.8,-7.88,0,.5,.62,1);tableau(this,2.4,1.8,-7.88,0,.9,.6);
    for(const[x,z,r]of[[-8,-7.8,0],[8,-7.8,0],[-3.4,7.8,PI],[3.4,7.8,PI]])for(const s of[-1,1])rideaux(B,x+s*.78,.75,z,r,.42,1.75,'velours','#1f3a2a');for(const z of[-2.6,2.8])branches(this,-2.6,2.8,z,2.6,2.8,z,{arc:2,f:.3});
    B.box('bois',3.28,2.82,6.6,3.8,.05,.05);for(const x of[1.4,5.16])B.box('fonte',x,2.91,6.6,.02,.18,.02);for(let x=1.6;x<5;x+=.42){B.cyl('bois',x,2.55,6.6,.006,.006,.5,{seg:4});B.cyl('cuir',x,2.17,6.6,.045,.04,alea(.25,.42),{seg:8,teinte:'#5a241a'})}for(const x of[-4.7,-4.1,4.1,4.7]){B.cyl('creme',x,1.9,-7.865,.22,.22,.03,{seg:24,rx:PI/2})}
    for(const[x,y,z]of[[-10.55,.9,5.12],[-10.4,.02,-7.4],[10.45,.78,6.86],[-6,.02,7.4],[10.4,.02,-7.4]]){B.cyl('laiton',x,y+.01,z,.09,.11,.02,{seg:12});lampe(this,x,y+.02,z,1.5)}
    const n=()=>this.couverts.filter(c=>c.servi).length;
    for(const[i,x,z,c]of[[0,-2.6,.2,1],[1,2.6,.2,1],[2,0,-3.6,1]]){const C=couvert(this,x,z,{duree:30,sansPain:'Une chaise de trop, pas de pain. Il m’en faut un par table.',pose:()=>{E['t'+i]=1;const k=n();if(k<3)G.objectif('Dresser les trois tables ('+k+' sur 3)',this.cibleTable);else this.ouvre()}});if(E['t'+i]){C.servi=true;C.pose()}}
    for(const[x,z]of[[-2.6,.2],[2.6,.2],[0,-3.6]])reliefs(B,x-.3,.77,z-.08,3);cuivres(B,-10.84,2.05,4.5,PI/2,1.6);cuivres(B,-10.84,2.05,-5.6,PI/2,1.3);for(let i=0;i<7;i++)B.cyl('vitrine',2.7+i*.17,1.127,6.32,.03,.034,.24,{seg:8,teinte:i%2?'#3a2410':'#24402a'});
    // le comptoir, le registre, la clé de la sacristie
    B.at(3.6,0,6.2,PI,()=>deco.comptoir(B,2.4,.6));lampe(this,4.4,1.006,6.2,2.5);
    this.reg=this.use(3.3,1.12,6.0,'Lire le registre',async()=>{if(n()<3){G.dit('Le registre est pris dans le givre. Les pages ne tournent pas.');return}await G.lit({style:'cahier',titre:'Registre de l’auberge',texte:'21 décembre. Vote à la salle. Trente et un pour.\n\n22 décembre. Augustine Arnaud est venue dire : « En 1944 elle est venue, et j’avais la petite sur les genoux. J’ai dit : prenez ma place plus tard, pas la sienne. Elle viendra la chercher. »\n\n24 décembre. Augustine est montée à l’église avec sa chaise. La clé de la sacristie, je l’ai laissée chez nos morts, au cimetière. Celle du cimetière est à l’école.',signe:'Aubin, aubergiste'});E.registre=1;G.sauve('auberge',1,true);if(!E.cleEcole){this.cleS.montre();G.objectif('Prendre la clé de l’école, sur le comptoir',[3.6,5.4]);G.dit('La petite. C’était moi.')}},{r:2.2});
    B.box('tissu',3.3,1.036,6.1,.36,.06,.26,{teinte:'#4a1518'});
    this.cleS=prend(this,2.8,1.008,6.15,'Prendre la clé de l’école',FORMES.cle,()=>{E.cleEcole=1;G.objectif('Aller à l’école',[0,7.2])},{on:false});if(!E.cleEcole)this.cleS.g.visible=false;
    B.box('laque',0,1.1,7.86,1.3,2.2,.08);this.use(0,1.1,7.75,()=>E.cleEcole?'Sortir vers l’école':'Ouvrir la porte',()=>{if(!E.cleEcole){G.S.joue('porte_fermee',{p:V(0,1,8),v:.8});G.dit('Gelée. Comme le registre. Il manque des couverts.');return}G.J.intouchable=true;G.va('ecole',0)},{r:2.0});
    // trois pains : cuisine (ouest, au sud), cellier (ouest, au nord), chambre (est)
    const P=[[0,-10.5,.908,4.3],[1,-9.8,.688,-6.8],[2,10.45,.788,6.66]];B.at(-10.55,0,4.5,PI/2,()=>meubles.commode(B,1.6,.9,.6));B.at(-10.6,0,1.2,PI/2,()=>meubles.etagere(B,1.8,2.0,.32,'bois','pots'));
    for(const[x,z]of[[-9.8,-6.8],[-7.6,-7.3],[-10.3,-3.4]]){B.cyl('bois',x,.34,z,.34,.34,.68,{seg:14,col:true});B.cyl('fonte',x,.18,z,.355,.355,.05,{seg:14});B.cyl('fonte',x,.52,z,.355,.355,.05,{seg:14})}
    B.at(10.45,0,6.6,-PI/2,()=>meubles.commode(B,.9,.78,.45));
    this.pains=P.map(([i,x,y,z])=>{const p=prend(this,x,y,z,'Prendre le pain',FORMES.pain,()=>{E.pains=(E.pains||0)+1;E['pn'+i]=1;if(n()<3)G.objectif('Dresser les trois tables ('+n()+' sur 3)',this.cibleTable)},{on:!E['pn'+i]});if(E['pn'+i])p.cache();return p});
    lit(this,9.7,3.4,PI);lit(this,-7.0,6.4,PI,{c:'#2a3a5a'});lit(this,9.8,-6.2,0,{c:'#3a5a3a'});this.chandelle(8.2,5.6);this.chandelle(-8.4,-3.0);this.chandelle(3.8,-6.8);
    B.at(10.6,0,-2.5,-PI/2,()=>meubles.armoire(B,1.2,2.1,.6));B.at(-10.6,0,7.0,PI/2,()=>meubles.armoire(B,1.1,2.1,.6));
    mot(this,10.45,.783,6.32,0,'Lettre jamais postée','Ma petite Louise,\n\nsi tu reviens un jour pour le réveillon, ne t’assieds pas avant moi.','Augustine',{plat:true});
    this.cibleTable=()=>{const J=G.J.p;if(!(E.pains>0)){const L=P.filter(([i])=>!E['pn'+i]).map(([,x,,z])=>[x,z]);L.sort((a,b)=>Math.hypot(a[0]-J.x,a[1]-J.z)-Math.hypot(b[0]-J.x,b[1]-J.z));return L[0]||null}const c=this.couverts.find(c=>!c.servi);return c?[c.x,c.z+1.6]:null};
    const mg=this.use(-10.4,1.0,5.6,'Manger un morceau de pain',async()=>{if(!(E.pains>0)){G.dit('Je n’ai rien à manger. Et j’ai faim.');return}const i=await G.choix('J’ai marché des heures. Manger un des pains ?',['Le garder pour les tables','En manger un']);if(i===1&&E.pains>0){E.pains--;G.faute('f_pain');const k=['pn0','pn1','pn2'].find(k=>E[k]);if(k){E[k]=0;this.pains[+k[2]].montre()}sac(G);mg.on=false;G.dit('Le pain du pauvre. Il avait un goût de cendre.')}},{r:1.6});
    this.noel=new Noel(this,{vitP:3.15});this.noel.portee=.8;this.entreeElle=[0,6.6]}
  ouvre(){const G=this.G;G.sauve('auberge',1,true);G.objectif('Lire le registre sur le comptoir',[3.3,5.2]);G.attend(1.5).then(()=>{G.S.joue('courant',{v:.6});G.dit('Le givre du comptoir fond.')})}
  demarre(e){const G=this.G,E=G.etat,J=G.J,S=G.S,N=this.noel;S.lieu(1.2,.28,3200);G.boucles.nuit=S.boucle('tictac',{v:.25,bus:'amb'});J.aLampe=true;J.lampe=true;J.pose(0,6.4,0);sac(G);G.attend(.8).then(()=>G.ui.carte('Chapitre 3','L’auberge'));
    const R=[[0,1.6],[-4,-4],[-7.5,2.4],[-8,-5.6],[-4,5],[4,5],[7.8,-3],[8.6,4.4],[4,-5.5]];this.reprendRonde=()=>ronde(this,R,[this.noel.p.x,this.noel.p.z],1.05);
    const k=this.couverts.filter(c=>c.servi).length;if(k<3){G.objectif('Trouver du pain pour les trois tables',this.cibleTable);G.attend(2.5).then(async()=>{await G.dit('Trois tables dressées à moitié. Une chaise vide à chacune.');await G.attend(12);if(G.Z===this&&!this.occupee&&this.noel.etat==='absent'){await troisCoups(this,V(0,1.2,8),1);ronde(this,R,[0,6.6],1.05);G.peurs(.6);G.dit('Elle est là.',{coupe:true})}})}else{G.objectif(E.cleEcole?'Aller à l’école':'Lire le registre sur le comptoir',[3.3,5.2]);if(E.registre&&!E.cleEcole)this.cleS.montre()}}
}
