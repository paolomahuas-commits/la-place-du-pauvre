// Chapitre 4 : l'école, les dessins des élèves et l'armoire à secret. Chapitre 5 : le cimetière, les veilleuses.
import * as T from 'three';
import {Zone} from '../zone.js';
import {Bat,seme,alea,meubles,ecrit,fenetre,sapins,lisiere} from '../construire.js';
import {deco,panneau} from '../objets.js';
import {Noel} from '../convive.js';
import {halo,branches,tableau,sapinNoel,glacons,carreaux,rayon,lustre,tapis,brume,arbreMort} from '../decor.js';
import {V,PI,mot,prend,FORMES,ronde,troisCoups,sac,dehors,lanterne} from '../village.js';
const CODE=[3,6,2,4];
function dessin(Z,x,y,z,ry,qui,dessine){ecrit(Z,x,y,z,ry,.9,.68,(g,w,h)=>{g.fillStyle='#e6dabd';g.fillRect(0,0,w,h);g.strokeStyle=g.fillStyle='#2b2018';g.lineWidth=w*.008;g.lineCap='round';dessine(g,w,h);g.font=`${h*.09}px "Reenie Beanie",cursive`;g.textAlign='right';g.fillText(qui,w*.95,h*.95)},{plein:true,r:.85,res:640})}
export class ZoneEcole extends Zone{
  async construit(){const G=this.G,E=G.etat,B=this.B,H=3.4;seme(33);this.interieur([-9.2,-.2,-7.2,9.2,H+.2,7.2],{dens:.022,brume:0x040508,pas:.6,pous:.5});this.bornes=[-9,-7,9,7];this.centre=V(0,1.6,0);this.surface=()=>'bois';this.expo=1.6;
    B.box('parquet',0,-.06,0,18,.12,14,{duv:0,var:0});deco.salle(B,-9,-7,9,7,H,{mur:'papier_vert',bas:1.1,plafond:true,corniche:false,sol:false});
    B.mur('boiserie',4,-7,4,7,H,.16,{trous:[{d:4,l:1.4,b:0,h:2.3},{d:11,l:1.4,b:0,h:2.3}]});
    for(const x of[-6,-2,2]){fenetre(B,x,2,6.86,1.3,1.5,PI,{neige:false});carreaux(this,x,2,6.86,PI,1.3,1.5);rayon(this,x,2.3,6.7,x,0,4,1.1,'#7a98e0',.12);this.vol.lampe(x,2.6,5.8,'#6a86d0',2.4,7,0)}fenetre(B,8.86,2,0,1.2,1.4,-PI/2,{neige:false});carreaux(this,8.86,2,0,-PI/2,1.2,1.4);this.vol.lampe(8,2.4,0,'#6a86d0',2,6,0);
    branches(this,-9,2.9,-6.82,4,2.9,-6.82,{arc:6,f:.18});sapinNoel(this,3.2,-6,2.1);halo(this,-3,1.02,-5,'#ffb050',1,.6);for(const x of[-6,-4.4,.9,2.4])tableau(this,x,2.55,6.88,PI,.5,.4);
    lustre(this,-2.3,2.6,-2.5);lustre(this,-2.3,2.6,2.5);this.vol.lampe(6.5,2.4,0,'#ffa850',2.2,6,0);tapis(this,6.5,0,2.2,3.2,'#2a3a2a');
    // des cahiers oubliés sur les pupitres
    for(const[x,z]of[[-6,-2],[-1.2,-2],[1.4,0],[-3.8,2],[-6,0]]){B.box('creme',x+alea(-.15,.15),.714,z,.19,.012,.25,{ry:alea(-.5,.5),var:0});B.box('tissu',x+.28,.714,z+.08,.14,.01,.2,{ry:alea(-.6,.6),teinte:'#5a2a22'})}
    // le tableau, le bureau, les pupitres
    ecrit(this,-2.5,1.9,-6.86,0,3.6,1.4,(g,w,h)=>{g.fillStyle='#16241c';g.fillRect(0,0,w,h);g.fillStyle='#d8d8cc';g.textAlign='center';g.font=`${h*.14}px "Reenie Beanie",cursive`;g.fillText('Mercredi 24 décembre 1969',w/2,h*.2);g.fillText('Ce que j’ai vu à la fenêtre.',w/2,h*.45);g.fillText('Comptez : la porte, la table,',w/2,h*.68);g.fillText('les flammes, les arbres.',w/2,h*.86)},{plein:true,res:900});
    B.at(-2.5,0,-5,0,()=>meubles.table(B,1.6,.8));meubles.bougie(B,-3,.77,-5,.18);this.vol.lampe(-3,1.4,-4.8,'#ffb466',5,7,0);
    for(const z of[-2,0,2])for(const x of[-6,-3.8,-1.2,1.4]){B.at(x,0,z,0,()=>{B.box('bois',0,.68,0,.9,.05,.5);for(const s of[-1,1])B.box('fonte',s*.4,.34,0,.05,.66,.4);B.box('bois',0,.4,.5,.8,.04,.34);for(const s of[-1,1])B.box('fonte',s*.34,.2,.5,.05,.4,.28);B.box('bois',0,.66,.68,.8,.3,.04);for(const s of[-1,1])B.box('fonte',s*.34,.47,.665,.035,.14,.03);B.col(0,.4,.1,.9,.8,.6,0,{vue:false})})}
    B.cyl('fonte',-8.2,.6,-5.6,.38,.42,1.2,{seg:16,col:true});B.cyl('fonte',-8.2,2.3,-5.6,.09,.09,2.2,{seg:10});
    // les quatre dessins
    dessin(this,-8.875,1.6,-2.5,PI/2,'Pierre, 8 ans — la porte',(g,w,h)=>{g.strokeRect(w*.36,h*.14,w*.28,h*.66);g.beginPath();g.arc(w*.58,h*.48,w*.012,0,7);g.fill();g.font=`${h*.16}px "Reenie Beanie",cursive`;g.fillText('TOC',w*.08,h*.3);g.fillText('TOC',w*.12,h*.5);g.fillText('TOC',w*.08,h*.7)});
    dessin(this,6.5,1.6,-6.875,0,'Lucette, 7 ans — la table',(g,w,h)=>{g.strokeRect(w*.22,h*.36,w*.56,h*.24);for(const[x,y]of[[.3,.2],[.5,.2],[.7,.2],[.3,.66],[.5,.66],[.7,.66]])g.strokeRect(w*x-w*.045,h*y,w*.09,h*.13)});
    dessin(this,8.875,1.5,4.6,-PI/2,'Marcel, 9 ans — les flammes',(g,w,h)=>{g.strokeRect(w*.15,h*.6,w*.7,h*.08);for(const x of[.36,.62]){g.strokeRect(w*x,h*.34,w*.05,h*.26);g.beginPath();g.ellipse(w*(x+.025),h*.26,w*.025,h*.07,0,0,7);g.fill()}});
    dessin(this,-6,1.7,-6.875,0,'Jeanne, 6 ans — les arbres',(g,w,h)=>{for(const x of[.18,.38,.62,.82]){g.beginPath();g.moveTo(w*x,h*.2);g.lineTo(w*(x-.09),h*.68);g.lineTo(w*(x+.09),h*.68);g.closePath();g.stroke();g.strokeRect(w*(x-.015),h*.68,w*.03,h*.1)}});
    // l'armoire à secret : quatre molettes
    this.code=[0,0,0,0];B.box('bois',6.5,1.05,6.6,1.7,2.1,.6,{bis:.02});B.col(6.5,1.05,6.6,1.7,2.1,.6);this.vol.lampe(6.5,2.6,5.6,'#ffb466',3,5,0);
    this.plaques=[0,1,2,3].map(i=>{const x=7.0-i*.34;const g=new T.Group();this.racine.add(g);const c=document.createElement('canvas');c.width=c.height=128;const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;const m=new T.Mesh(new T.PlaneGeometry(.24,.24),new T.MeshBasicMaterial({map:tx,color:0x9a9a9a}));m.position.set(x,1.25,6.28);m.rotation.y=PI;g.add(m);const peint=()=>{const q=c.getContext('2d');q.fillStyle='#b89a5a';q.fillRect(0,0,128,128);q.fillStyle='#1c1208';q.font='bold 90px serif';q.textAlign='center';q.textBaseline='middle';q.fillText(this.code[i],64,68);tx.needsUpdate=true};peint();
      this.use(x,1.25,6.25,'Tourner la molette '+(i+1),()=>{if(E.cleCim)return;this.code[i]=(this.code[i]+1)%10;peint();G.S.joue('clic',{v:.7,r:.8+i*.08});if(this.code.every((v,k)=>v===CODE[k]))this.ouvre()},{r:2.0,cone:.06});return peint});
    this.tiroir=new T.Group();this.racine.add(this.tiroir);this.tiroir.visible=false;{const b=new Bat({racine:this.tiroir,colliders:[]});b.box('bois',6.5,.95,6.19,.6,.03,.24);b.box('bois',6.5,1.0,6.08,.6,.12,.025,{bis:.008});for(const s of[-1,1])b.box('bois',6.5+s*.29,.99,6.2,.02,.08,.22);b.sph('laiton',6.5,1.0,6.06,.018);b.fin()}this.cleC=prend(this,6.5,.966,6.19,'Prendre la clé du cimetière',FORMES.cle,()=>{E.cleCim=1;G.objectif('Sortir vers le cimetière',[-7.5,5.6])},{on:false});if(!E.cleCim)this.cleC.g.visible=false;
    this.chandelle(7.6,-4.6);this.chandelle(-7.6,2.4);
    mot(this,-2.1,.763,-4.9,0,'Cahier de la classe','Les petits disent qu’elle regarde aux carreaux.\n\nJ’ai mis la clé du cimetière dans l’armoire. Pour le secret, qu’ils comptent ce qu’ils ont dessiné.','L’institutrice en congé',{plat:true,fn:()=>{E.cahier=1;if(!E.cleCim)G.objectif('Ouvrir l’armoire : compter les dessins',[6.5,5.4])}});
    mot(this,1.4,.72,0,0,'Page arrachée','Maman dit que la dame avait faim en 44. Qu’on lui a fermé toutes les portes sauf une.','Marcel',{plat:true,l:.16,h:.2});
    B.box('laque',-7.5,1.1,6.86,1.2,2.2,.08);this.use(-7.5,1.1,6.7,()=>E.cleCim?'Sortir vers le cimetière':'Ouvrir la porte',()=>{if(!E.cleCim){G.S.joue('porte_fermee',{p:V(-7.5,1,7),v:.8});G.dit('La porte s’est refermée derrière moi.');return}G.J.intouchable=true;G.va('cimetiere',0)},{r:2.0});
    this.noel=new Noel(this,{vitP:3.1});this.noel.portee=.8}
  ouvre(){const G=this.G;G.S.joue('levier',{v:.9});this.tiroir.visible=true;this.cleC.montre();G.objectif('Prendre la clé du cimetière',[6.5,5.4]);G.dit('L’armoire s’ouvre.')}
  demarre(){const G=this.G,E=G.etat,J=G.J,S=G.S;S.lieu(1.6,.34,3000);G.boucles.nuit=S.boucle('tictac',{v:.25,bus:'amb'});J.aLampe=true;J.lampe=true;J.pose(-7.5,5.6,0);sac(G);G.attend(.8).then(()=>G.ui.carte('Chapitre 4','L’école'));if(E.cleCim){this.cleC.cache()}
    G.objectif('Chercher la clé du cimetière dans la classe',[-2.3,-4.2]);G.attend(2).then(()=>G.dit('Ma classe. Ils ont dessiné avant de partir.'));
    this.declic(-2,-1,3,()=>{G.attend(14).then(async()=>{if(G.Z!==this||J.intouchable)return;await troisCoups(this,V(-3,2,7),1);ronde(this,[[2.8,-4],[2.8,4],[6.5,3],[6.5,-3],[0,4.4],[-7,3],[-7,-3],[0,-3.6]],[6.5,-1],1.0);G.peurs(.6);G.dit('Elle est dans l’école.',{coupe:true})})})}
}
const TOMBES=[ // nom, né, mort, x, z
['Marie Aubin',1938,1944,-6,-3],['Paul Vial',1921,1944,5,-6],['Berthe Roux',1889,1944,-3,4],['Joseph Arnaud',1913,1944,7,3],['Léon Morel',1902,1951,-8,3],['Anna Vial',1930,1962,1.5,-8]];
const ORDRE=['Marie Aubin','Paul Vial','Joseph Arnaud','Berthe Roux'];
export class ZoneCimetiere extends Zone{
  async construit(){const G=this.G,E=G.etat,B=this.B;seme(44);dehors(this,[-13,-13,13,13],{dens:.04});this.centre=V(0,1.6,0);this.expo=1.8;this.drone=.22;
    B.box('neige',0,-.12,0,34,.24,34,{duv:0,var:0,ech:4});
    for(let i=-13;i<=13;i+=2.6)for(const[x,z,l,p]of[[i,-13.4,2.6,.4],[i,13.4,2.6,.4],[-13.4,i,.4,2.6],[13.4,i,.4,2.6]]){B.box('pierre',x,.8,z,l,1.6,p,{col:true});B.box('neige',x,1.65,z,l,.12,p+.1)}
    const S=[];for(let i=0;i<34;i++){const a=i/34*6.283+alea(.15),r=alea(17,23);S.push({x:Math.cos(a)*r,y:0,z:Math.sin(a)*r,h:alea(5,10),col:false})}sapins(this,S);lisiere(this,0,0,27,40,110,9,18);
    brume(this,[-12,-12,12,12],22);for(const[x,z,h]of[[-11.6,3,5],[11.4,6,4.4],[9.5,-11.5,5.5],[-3,-11.8,4]])arbreMort(this,x,z,h);
    // des croix de fer et de bois, les grilles de la porte
    for(const[x,z]of[[-10,-2],[-10,.6],[3,1.5],[10,-1],[10,1.8],[-4,-7],[5,10],[-5.5,9]]){const fer=alea()<.5,m=fer?'fonte':'bois',h=alea(.8,1.15),rz=alea(-.12,.12);B.box(m,x,h/2,z,.08,h,.07,{rz});B.box(m,x-rz*h*.72,h*.72,z,.5,.08,.06,{rz});B.box('neige',x-rz*h*.75,h*.72+.065,z,.5,.05,.09,{rz,bis:.02});B.box('neige',x,.06,z+.6,.7,.12,1.1,{bis:.05});B.col(x,h/2,z,.4,h,.15,0,{vue:false})}
    for(let x=-1.15;x<=1.16;x+=.19){B.cyl('fonte',x,1.15,13.05,.018,.018,2.3,{seg:6});B.add(new T.ConeGeometry(.04,.14,5),'fonte',{x,y:2.37,z:13.05})}for(const s of[-1,1]){B.box('pierre',s*1.5,1.35,13.1,.5,2.7,.5,{bis:.05});B.box('neige',s*1.5,2.76,13.1,.56,.14,.56,{bis:.06})}
    this.n=0;this.veilleuses={};
    for(const[nom,ne,mort,x,z]of TOMBES){B.box('pierre',x,.62,z,.9,1.24,.18,{bis:.04});B.box('neige',x,1.28,z,.94,.09,.22);B.box('neige',x,.08,z+.75,.9,.16,1.3,{bis:.07});B.col(x,.6,z,.9,1.24,.2);
      ecrit(this,x,.78,z+.1,0,.74,.6,(g,w,h)=>{g.fillStyle='#6f7072';g.fillRect(0,0,w,h);g.fillStyle='#14161a';g.textAlign='center';g.font=`${h*.17}px "IM Fell DW Pica",serif`;g.fillText(nom,w/2,h*.34);g.fillText(ne+' — '+mort,w/2,h*.62);g.font=`${h*.2}px serif`;g.fillText('✝',w/2,h*.88)},{plein:true,r:.9});
      B.cyl('laiton',x+.56,.2,z+.3,.07,.08,.4,{seg:10});const g=new T.Group();this.racine.add(g);const f=new T.Mesh(new T.SphereGeometry(.035,8,8),new T.MeshBasicMaterial({color:new T.Color(3,1.6,.5)}));f.scale.y=1.8;f.position.set(x+.56,.47,z+.3);g.add(f);g.add(halo(this,x+.56,.48,z+.32,'#ff9a40',1.1,.7));const l=new T.PointLight(0xff9a40,1.6,4.5,2);l.position.set(x+.56,.6,z+.45);g.add(l);g.visible=false;this.veilleuses[nom]=g;
      this.use(x+.56,.45,z+.3,'Allumer la veilleuse',()=>this.allume(nom),{r:2.0})}
    lanterne(this,-2.6,9.4,{i:7});B.box('bois',.6,.5,9.56,.09,1.0,.07);B.box('planches',.6,1.1,9.56,.34,.4,.05);lanterne(this,0,-1,{i:5,c:'#8aa0d8'});
    // la chapelle funéraire et son caveau
    B.at(-9,0,-9,0,()=>{B.box('pierre',0,1.4,-1.2,3.4,2.8,.3);B.col(0,1.4,-1.2,3.4,2.8,.3);for(const s of[-1,1]){B.box('pierre',s*1.7,1.4,0,.3,2.8,2.6);B.col(s*1.7,1.4,0,.3,2.8,2.6)}B.box('planches',0,2.9,0,4,.14,3);B.box('neige',0,3.05,0,3.9,.14,2.9)});
    this.cleS=prend(this,-9,.845,-9.7,'Prendre la clé de la sacristie',FORMES.cle,()=>{E.cleSac=1;G.objectif('Retourner à l’église par la grille',[0,12])},{on:false});B.box('pierre',-9,.42,-9.8,1.0,.84,.5,{col:true});
    this.chandelle(10.4,-7.4);this.chandelle(-10.6,4.6);
    mot(this,.6,1.1,9.6,0,'Billet cloué à la grille','Pour ouvrir la chapelle : les veilleuses de ceux de l’hiver quarante-quatre, ceux à qui on n’a pas eu le temps de dire pardon.\n\nDu plus jeune au plus vieux, selon leur naissance. Une erreur, et le vent souffle tout.','Le fossoyeur',{fn:()=>{E.billet=1;if(!E.cleSac)G.objectif('Allumer les veilleuses de 1944, du plus jeune au plus vieux',[0,0])}});
    B.box('tissu',4,.03,8,.5,.06,.35,{teinte:'#4a3a22'});const np=this.use(-10,.3,8,()=>(E.pains||0)>0?'Laisser un pain sur la tombe sans nom':'Regarder la tombe sans nom',()=>{if(!(E.pains>0)){G.dit('Pas de nom, pas de date. Une croix de bois.');return}E.pains--;G.bonne('b_pain');sac(G);G.S.joue('verrou',{v:.4});G.dit('Pour celle qui n’a pas de tombe.');np.on=false},{r:2.0});B.box('bois',-10,.5,7.7,.1,1.0,.08);B.box('bois',-10,.74,7.7,.55,.1,.08);
    this.pain=prend(this,4,.08,8,'Prendre le pain oublié',FORMES.pain,()=>{E.pains=(E.pains||0)+1;E.pc=1},{on:!E.pc});if(E.pc)this.pain.cache();
    this.use(0,1.2,12.7,()=>E.cleSac?'Sortir vers l’église':'Pousser la grille',()=>{if(!E.cleSac){G.S.joue('grille',{p:V(0,1,13),v:.6});G.dit('La neige bloque la grille. Je dois d’abord ouvrir la chapelle.');return}G.J.intouchable=true;G.va('eglise',0)},{r:2.2});
    B.box('fonte',0,1.0,13.15,2.4,2.0,.08);
    this.noel=new Noel(this,{vitP:3.0});this.noel.portee=.85}
  allume(nom){const G=this.G,E=G.etat,g=this.veilleuses[nom];if(E.chapelle||g.visible)return;g.visible=true;G.S.joue('allumette',{v:.7});
    if(nom!==ORDRE[this.n]){G.attend(.8).then(()=>{if(G.Z!==this)return;for(const k in this.veilleuses)this.veilleuses[k].visible=false;this.n=0;G.S.joue('courant',{v:.9});G.S.joue('coups',{p:V(0,1,-12),v:1,r:.8});G.peurs(.6);G.dit('Le vent a tout soufflé.',{coupe:true});if(this.noel.etat!=='absent')G.repere?.(6)});return}
    this.n++;if(this.n===2&&this.noel.etat==='absent')G.attend(1.5).then(async()=>{await troisCoups(this,V(0,1,-13),1);ronde(this,[[-8,-6],[0,-6],[8,-3],[8,6],[0,5],[-7,6],[-2,0],[3,0]],[0,-11],1.0);G.peurs(.7);G.dit('Entre les tombes.',{coupe:true})});
    if(this.n===ORDRE.length){E.chapelle=1;G.S.joue('levier',{v:1});this.cleS.montre();G.objectif('Prendre la clé dans la chapelle',[-9,-7.6]);G.dit('La chapelle s’est ouverte.')}}
  demarre(){const G=this.G,E=G.etat,J=G.J,S=G.S;S.lieu(2.8,.3,2600);G.boucles.nuit=S.boucle('courant',{v:.4,bus:'amb'});J.aLampe=true;J.lampe=true;J.pose(0,11.4,0);sac(G);G.attend(.8).then(()=>G.ui.carte('Chapitre 5','Le cimetière'));
    if(E.chapelle){E.cleSac?this.cleS.cache():this.cleS.montre()}G.objectif('Trouver comment ouvrir la chapelle',[.6,10.4]);G.attend(2).then(()=>G.dit('La clé de la sacristie est chez les morts. Aubin l’a dit.'))}
}
