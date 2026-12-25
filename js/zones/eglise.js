// Chapitre 4 : l'église, les poids de l'horloge et la cloche. Chapitre 5 : le dernier réveillon.
import * as T from 'three';
import {Zone} from '../zone.js';
import {Bat,seme,alea,meubles,fenetre,ecrit} from '../construire.js';
import {deco} from '../objets.js';
import {Noel} from '../convive.js';
import {halo,branches,tapis,sapinNoel,vitrail,tableau,carreaux,rayon,lustre} from '../decor.js';
import {V,PI,couvert,mot,prend,FORMES,ronde,troisCoups,sac} from '../village.js';
export class ZoneEglise extends Zone{
  async construit(){const G=this.G,E=G.etat,B=this.B;seme(91);const H=6.5;this.interieur([-10.2,-.2,-15.2,10.2,H+.2,15.2],{dens:.022,brume:0x040508,pas:.75,pous:.5});this.bornes=[-10,-15,10,15];this.centre=V(0,2,3);this.surface=()=>'pierre';this.expo=1.7;
    B.box('pierre',0,-.06,0,20,.12,30,{duv:0,var:0});deco.salle(B,-10,-15,10,15,H,{mur:'pierre_int',bas:0,plafond:true,corniche:false,sol:false});
    for(const z of[-8,-2,4,10])for(const s of[-1,1]){B.cyl('pierre_int',s*6,H/2,z,.36,.34,H,{seg:14,col:true});B.box('bois',0,H-.2,z,20,.28,.3)}
    for(const z of[-5,1,7])for(const s of[-1,1]){fenetre(B,s*9.86,3.4,z,1.0,2.6,-s*PI/2,{neige:false});vitrail(this,s*9.78,3.4,z,-s*PI/2,.94,2.5,z*7+s+40);rayon(this,s*9.7,3.8,z,s*6.4,0,z,1.1,z===1?'#c07868':'#6a88d8',.11);this.vol.lampe(s*8.6,3.6,z,z===1?'#c06a60':'#6a86d0',3.2,7,0)}
    for(let z=-4;z<=7;z+=1.9)for(const s of[-1,1])B.at(s*2.7,0,z,PI,()=>meubles.banc_eglise(B,3.0));
    vitrail(this,0,4.4,-14.86,0,1.6,3.4,5);tapis(this,0,1,1.5,17,'#5a1418');tapis(this,0,-12.2,3.4,2.2,'#5a1418',.25);for(const s of[-1,1]){sapinNoel(this,s*3.6,-12.8,2.8);for(let z=-4;z<=7;z+=3.8){meubles.bougie(B,s*4.35,1.06,z,.2);B.cyl('fonte',s*4.35,.53,z,.02,.08,1.06,{seg:8});halo(this,s*4.35,1.33,z,'#ffb050',.45,.45);this.vol.lampe(s*4.3,1.5,z,'#ffa040',1.1,3.5,0)}}
    for(const x of[-1.3,-.9,.9,1.3])halo(this,x,1.66,-13.2,'#ffb050',.7,.65);for(const z of[-2,4])branches(this,-6,3.4,z,6,3.4,z,{arc:2,f:.6});
    lustre(this,0,3.9,-3);lustre(this,0,3.9,5);rayon(this,0,5,-14.7,0,.3,-9.5,1.8,'#8aa0e0',.09);
    // l'autel, la crèche, les cierges
    B.box('marbre_mur',0,.12,-12.4,8,.24,4);this.plate(0,-12.4,8,4,.24);B.box('marbre_mur',0,.75,-13.2,3.0,1.0,.9,{col:true});B.box('creme',0,1.27,-13.2,3.2,.03,1.0);for(const x of[-1.3,-.9,.9,1.3]){meubles.bougie(B,x,1.29,-13.2,.3)}this.vol.lampe(0,2.0,-12.4,'#ffb060',7,9,0);
    B.at(5.6,0,-12.6,-.6,()=>{B.box('bois',0,.4,0,2.0,.08,.9);for(const s of[-1,1])B.box('bois',s*.9,.2,0,.1,.4,.8);for(const[x,c,h]of[[-.6,'#2a3a6a',.4],[-.15,'#7a2a2a',.32],[.5,'#8a7a5a',.36]]){B.cyl('tissu',x,.44+h/2,0,.1,.03,h,{teinte:c,seg:10});B.sph('creme',x,.44+h+.06,0,.065)}meubles.chaise(B,'bois',false);B.col(0,.5,0,2.0,1.0,.9,0,{vue:false})});
    mot(this,5.2,.9,-11.9,-.6,'Au pied de la crèche','Je suis montée avec ma chaise. S’il le faut, je la lui donne.\n\nSonnez la cloche : elle s’arrête pour écouter. L’horloge a perdu ses trois poids, sans eux la cloche ne part pas.','Augustine',{fn:()=>{E.motE=1}});
    B.box('bois',-6,.6,12,.5,1.2,.4,{col:true});const tr=this.use(-6,1.2,12,'Regarder le tronc des pauvres',async()=>{const i=await G.choix('Le tronc des pauvres est plein. La mairie n’a rien distribué.',['Le laisser','Prendre les pièces pour le car du retour']);if(i===1){G.faute('f_tronc');G.S.joue('monnaie',{v:.8});G.dit('Personne ne le saura.')}else G.dit('Il n’est pas à moi.');tr.on=false},{r:1.8});
    const ci=this.use(2.2,1.0,-11.6,'Allumer un cierge pour elle',()=>{G.bonne('b_cierge');G.S.joue('allumette',{v:.8});meubles.bougie;ci.on=false;G.dit('Une flamme. Pour quelqu’un qui a froid.')},{r:2.0});B.box('laiton',2.2,.5,-11.9,.3,1.0,.3,{col:true});meubles.bougie(B,2.2,1.0,-11.9,.22);
    // la sacristie (est, au sud), la tribune (au fond, à droite), le confessionnal (ouest)
    const serre=E.cleSac;B.mur('boiserie',5.6,9,10,9,3,.16,{trous:[{d:1.4,l:1.3,b:0,h:2.3}]});if(!serre){B.box('laque',7,1.15,9,1.3,2.3,.1,{col:true});this.use(7,1.1,8.9,'Ouvrir la sacristie',()=>{G.S.joue('porte_fermee',{v:.8});G.dit('Fermée à clé.')},{r:1.8})}B.mur('boiserie',5.6,9,5.6,15,3,.16);B.at(9.5,0,12.5,-PI/2,()=>meubles.armoire(B,1.3,2.1,.6));B.at(7.6,0,14.4,PI,()=>meubles.commode(B,1.4,.95,.5));this.vol.lampe(7.8,2.4,12,'#ffb466',3,6,0);
    B.at(-9.0,0,3.5,PI/2,()=>meubles.armoire(B,1.5,2.4,.9));B.at(-9.0,0,5.4,PI/2,()=>meubles.armoire(B,1.5,2.4,.9));
    const P=[[0,7.6,.98,14.35],[1,-8.3,.05,4.45],[2,4.6,.25,-13.6]];this.poidsL=P;this.poids=P.map(([i,x,y,z])=>{const p=prend(this,x,y,z,'Prendre un poids d’horloge',FORMES.poids,()=>{E.poidsN=(E.poidsN||0)+1;E['pd'+i]=1;this.suivre()},{on:!E['pd'+i]});if(E['pd'+i])p.cache();return p});
    // la corde, au pied du clocher
    B.box('bois',-7.6,3.2,-12.4,1.8,.2,1.8);B.cyl('laine',-7.6,H/2+.5,-12.4,.035,.035,H-1,{seg:8});B.cyl('velours_rouge',-7.6,1.4,-12.4,.07,.07,.6,{seg:10});this.vol.lampe(-7.6,2.6,-11.6,'#ffb466',3,5,0);
    this.poses=[];for(let i=0;i<3;i++){const g=new T.Group();g.position.set(-8.4+i*.4,.0,-13.6);g.visible=i<(E.accroches||0);this.racine.add(g);const b=new Bat({racine:g,colliders:[]});FORMES.poids(b);b.fin();this.poses.push(g)}
    this.corde=this.use(-7.6,1.3,-12.4,()=>(E.accroches||0)>=3?'Sonner la cloche':(E.poidsN||0)>0?'Accrocher le poids':'Tirer la corde',()=>this.tire(),{r:2.2});
    // caches : sous les bâches de la sacristie et dans le confessionnal
    B.at(8.6,0,10.6,0,()=>meubles.lit(B,.9,1.9,'#4a3a5a'));this.cA=this.couchette(8.6,.68,9.95,0,{txt:'Se cacher sous les chasubles',cote:1,dev:1.0,fl:.95,mil:.8,oeil:.2});
    B.at(-8.6,0,-4,0,()=>meubles.lit(B,.9,1.9,'#2a2a2a'));this.cB=this.couchette(-8.6,.68,-4.65,0,{txt:'Se cacher sous le drap mortuaire',cote:-1,dev:1.0,fl:.95,mil:.8,oeil:.2});
    // le portail
    B.box('bois',0,1.6,14.86,2.4,3.2,.1);this.use(0,1.2,14.7,()=>E.sonne?'Descendre chez Augustine':'Pousser le portail',()=>{if(!E.sonne){G.S.joue('porte_fermee',{p:V(0,1,15),v:.9});G.dit('La neige a bloqué le portail. La cloche la ferait tomber.');return}G.J.intouchable=true;G.va('reveillon',0)},{r:2.2});
    this.noel=new Noel(this,{vitP:3.25});this.noel.portee=.9}
  suivre(){const G=this.G,E=G.etat;const a=E.accroches||0,p=E.poidsN||0;if(a>=3)G.objectif('Sonner la cloche',[-7.6,-11.2]);else if(p>0)G.objectif('Porter le poids à la corde du clocher ('+a+' sur 3)',[-7.6,-11.2]);else G.objectif('Trouver les poids de l’horloge ('+a+' sur 3)',()=>{const J=G.J.p,L=this.poidsL.filter(([i])=>!E['pd'+i]).map(([,x,,z])=>[x,z]);L.sort((a,b)=>Math.hypot(a[0]-J.x,a[1]-J.z)-Math.hypot(b[0]-J.x,b[1]-J.z));return L[0]||null})}
  async tire(){const G=this.G,E=G.etat,S=G.S,N=this.noel;if(this.occ)return;if((E.accroches||0)<3){if((E.poidsN||0)>0){E.poidsN--;E.accroches=(E.accroches||0)+1;this.poses[E.accroches-1].visible=true;S.joue('levier',{v:.8});sac(G);G.sauve('eglise',1,true);this.suivre();if(E.accroches===2){G.dit('Quelque chose descend de la tribune.');N.p.x=0;N.p.z=-9;this.rondeE()}}else{S.joue('porte_fermee',{v:.6});G.dit('La corde ne bouge pas. Il manque les poids.')}return}
    this.occ=1;G.J.fige++;S.joue('grille',{v:.6,r:.6});for(let i=0;i<3;i++){S.joue('cloche',{v:1,rev:1,exact:true});G.J.secousse=Math.max(G.J.secousse,.3);await G.attend(2.1)}G.J.fige=Math.max(0,G.J.fige-1);this.occ=0;
    if(N.etat!=='absent'){N.danger=false;N.etat='pose';N.v=0;N.chem=null}E.sonne=1;G.sauve('eglise',1,true);await G.dit('Elle s’est arrêtée. Elle écoute, la tête penchée.');G.objectif('Descendre chez Augustine par le portail',[0,13.8]);G.attend(26).then(()=>{if(G.Z===this&&!G.J.intouchable){this.rondeE();G.dit('La cloche s’est tue.')}})}
  rondeE(){ronde(this,[[0,-9],[0,3],[-4.4,8],[4.4,8],[7,4],[7,-6],[-7,-8],[-7,1]],[this.noel.p.y<-10?0:this.noel.p.x,this.noel.p.y<-10?-9:this.noel.p.z],1.05)}
  demarre(e){const G=this.G,E=G.etat,J=G.J,S=G.S;S.lieu(3.2,.45,3000);G.boucles.nuit=S.boucle('courant',{v:.22,bus:'amb'});J.aLampe=true;J.lampe=true;J.pose(0,13.4,0);sac(G);G.attend(.8).then(()=>G.ui.carte('Chapitre 6','L’église'));this.suivre();
    G.attend(2.5).then(()=>G.dit('La chaise d’Augustine n’est pas à sa place.'));if((E.accroches||0)>=2&&!E.sonne)G.attend(8).then(()=>{this.noel.p.set(0,0,-9);this.rondeE()});
    this.declic(0,2,3.5,async()=>{if((E.accroches||0)<2&&!E.sonne){await troisCoups(this,V(0,1.5,15),1);await G.dit('Derrière moi.',{coupe:true});this.noel.p.set(0,0,-9);this.rondeE();this.noel.danger=true}})}
}
export class ZoneReveillon extends Zone{
  async construit(){const G=this.G,E=G.etat,B=this.B;seme(3);const H=3;this.interieur([-5.2,-.2,-5.2,5.2,H+.2,5.2],{dens:.02,brume:0x070402,pas:.5,pous:.3});this.bornes=[-5,-5,5,5];this.centre=V(0,1.6,2);this.surface=()=>'bois';this.expo=1.3;
    B.box('parquet',0,-.06,0,10,.12,10,{duv:0,var:0});deco.salle(B,-5,-5,5,5,H,{mur:'papier_or',bas:1.0,plafond:true,corniche:true,sol:false});for(const x of[-2.6,0,2.6])B.box('bois',x,H-.09,0,.18,.18,10);
    fenetre(B,-4.86,1.7,0,1.2,1.2,PI/2,{neige:false});carreaux(this,-4.86,1.7,0,PI/2,1.2,1.2);carreaux(this,4.86,1.7,0,-PI/2,1.2,1.2);lustre(this,0,2.25,0);fenetre(B,4.86,1.7,0,1.2,1.2,-PI/2,{neige:false});
    tapis(this,0,0,4.4,3.6);sapinNoel(this,-4.1,-3.2,2.5);tableau(this,0,1.85,-4.86,0,.9,.62);tableau(this,1.7,1.8,-4.86,0,.4,.52,1);tableau(this,-1.7,1.8,-4.86,0,.4,.52,1);tableau(this,4.86,1.8,-2.6,-PI/2,.6,.46);branches(this,-4.8,2.72,-4.82,4.8,2.72,-4.82,{arc:4});
    for(const[x,h]of[[0,.26],[-.18,.18]])halo(this,x,.77+h+.04,x?.05:0,'#ffb050',.6,.4);for(const[x,h]of[[3.1,.2],[3.7,.14]])halo(this,x,.94+h,-4.6,'#ffb050',.8,.55);
    B.at(-3.4,0,-4.5,0,()=>meubles.armoire(B,1.3,2.2,.6,false));B.at(3.4,0,-4.6,0,()=>meubles.commode(B,1.5,.9,.5));for(const[x,z,h]of[[3.1,-4.6,.2],[3.7,-4.6,.14]])meubles.bougie(B,x,.9,z,h);
    B.at(0,0,0,0,()=>meubles.table(B,2.0,1.2));B.box('creme',0,.765,0,1.9,.008,1.1,{var:0});for(const[x,z,r]of[[-.6,.95,PI],[.6,.95,PI],[-.6,-.95,0],[.6,-.95,0],[1.45,0,-PI/2]])B.at(x,0,z,r,()=>meubles.chaise(B,'bois',false));
    for(const[x,z]of[[-.6,.38],[.6,.38],[-.6,-.38],[.6,-.38]])B.cyl('creme',x,.782,z,.14,.12,.02,{seg:20});meubles.bougie(B,0,.77,0,.26);meubles.bougie(B,-.18,.77,.05,.18);this.vol.lampe(0,1.7,0,'#ffae58',6,8,0);this.vol.lampe(3.4,1.4,-4,'#ffae58',3,5,0);
    this.noel=new Noel(this,{});
    this.iT=this.use(1.0,.95,.3,'S’approcher de la table',()=>this.choisir(),{r:2.4,on:false,murs:false});
    mot(this,-.2,.79,.45,0,'La dernière page','Ma Louise,\n\nj’ai promis ta place quand tu avais deux ans, pour qu’elle ne la prenne pas ce soir-là. La promesse court toujours.\n\nTu peux me laisser la lui payer. Tu peux la payer toi-même. Ou tu peux faire ce qu’aucun de nous n’a osé : lui mettre son couvert, et l’inviter de bon cœur. Mais elle saura si tu as été chiche ce soir.','Augustine',{plat:true,fn:()=>{this.lu=1;this.iT.on=true;G.objectif('Choisir, à la table de ma grand-mère',[0,1.5])}})}
  async choisir(){const G=this.G,E=G.etat,N=this.noel;if(this.occ)return;this.occ=1;this.iT.on=false;const c=(E.couverts||0),n=G.niveau();
    const i=await G.choix('Elle attend, debout, de l’autre côté de la table.',['Laisser Augustine donner sa chaise','M’asseoir à sa place','Mettre un couvert de plus et l’inviter']);
    G.J.fige++;N.regarde=false;const assieds=()=>{N.attable(1.55,0,-PI/2,1e6,()=>{})};
    if(i===2&&c>=4&&n<=1){G.S.joue('verrou',{v:.5,r:1.4});G.S.joue('allumette',{v:.7,delai:.5});await G.attend(1.5);assieds();await G.attend(2);await G.lui('Merci. Il y a trente ans qu’on ne m’avait pas invitée.');await G.fondu(0,3);G.S.joue('aube',{v:.8});await G.attend(1.5);G.fin('La table ouverte','À l’aube, les portes de Valbrume se sont rouvertes une à une. Augustine a servi la soupe. Depuis, personne ici n’a plus voté contre une assiette.')}
    else if(i===2){G.S.joue('allumette',{v:.7});await G.attend(1.2);assieds();await G.attend(1.5);await G.lui(c<4?'Une assiette, une seule fois. Ce soir tu en as trop peu mis.':'Tu donnes, mais tu as pris aussi.');await G.fondu(0,2.5);G.S.joue('sourd',{v:1});await G.attend(1);G.fin('Le couvert compté','Elle a mangé, puis elle est partie avec la chaise d’Augustine. Il reste à Valbrume une place que personne ne veut nommer.')}
    else if(i===0){await G.dit('Grand-mère s’assied, me sourit, et ferme les yeux.');assieds();await G.attend(2.5);await G.fondu(0,3);await G.attend(1);G.fin('La promesse tenue','Au matin, la chaise était vide et le village au complet. Sauf une vieille femme qu’on dit partie chez sa fille.')}
    else{await G.lui('Assieds-toi.');G.J.regard={p:N.bouche(),v:2};await G.attend(2);await G.fondu(0,3.5);G.S.joue('coups',{v:1,r:.85});await G.attend(1);G.fin('Ta place','Un an plus tard, dans une ville sans neige, à vingt heures, on a frappé trois fois à une porte. C’était Louise. Elle avait faim.')}}
  demarre(){const G=this.G,J=G.J,S=G.S,N=this.noel;S.lieu(.8,.25,3600);G.boucles.nuit=S.boucle('tictac',{v:.4,bus:'amb'});J.aLampe=true;J.lampe=false;J.pose(0,3.6,0);J.intouchable=true;sac(G);N.apparait(0,-2.9,0);N.muet=true;N.regarde=true;N.danger=false;G.attend(.8).then(()=>G.ui.carte('Chapitre 7','Le dernier réveillon'));G.objectif('Lire la page posée sur la table',[0,1.5]);G.attend(3).then(()=>G.dit('Elle ne bouge pas. Grand-mère non plus.'))}
}
