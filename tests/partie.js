// Joue toute l'histoire en appelant les interactions dans l'ordre ; signale tout blocage.
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');const R=path.join(__dirname,'..');
const M={'.html':'text/html; charset=utf-8','.js':'text/javascript','.jpg':'image/jpeg','.png':'image/png','.glb':'model/gltf-binary','.mp3':'audio/mpeg','.woff2':'font/woff2'};
const srv=http.createServer((q,r)=>{const f=path.join(R,decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/,'/index.html'));fs.readFile(f,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':M[path.extname(f)]||'application/octet-stream'});r.end(b)})});
srv.listen(0,async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--mute-audio']});const p=await b.newPage({viewport:{width:480,height:270}});const E=[];p.on('pageerror',x=>E.push(x.stack.slice(0,500)));
await p.goto(`http://localhost:${srv.address().port}/index.html?manuel&test&dpr=1&q=bas&sansrendu&zone=place&etape=0`);await p.waitForFunction(()=>window.G&&G.pretJeu,null,{timeout:120000});
const choix=+(process.env.CHOIX??2),piege=+(process.env.PIEGE??0);
const res=await p.evaluate(async({choix,piege})=>{const G=window.G,J=G.J,L=[];G.triche=!piege;G.choix=async()=>choix;G.lit=async()=>{};
 const pas=async()=>{G.pas(.05);for(let i=0;i<4;i++)await 0};
 const jusqua=async(f,s,nom)=>{for(let i=0;i<s*20;i++){if(f())return true;await pas();if(i%10==9)await new Promise(r=>setTimeout(r,nom.startsWith('chez')||nom==='auberge'||nom==='église'||nom==='réveillon'?150:0))}const N=G.Z.col;throw Error('bloqué : '+nom+' | '+G.nomZ+' | but='+G.but+' | elle='+(N&&[N.etat,N.ph,N.p.x.toFixed(1),N.p.z.toFixed(1)])+' | joueur='+[J.p.x.toFixed(1),J.p.z.toFixed(1),!!J.cacheE])};
 const dur=()=>Math.round(G.temps);const note=t=>L.push(dur()+' s '+t);
 const agir=async(re,x,z)=>{const txt=e=>typeof e.txt==='function'?e.txt():e.txt;const e=G.Z.inter.find(e=>e.on&&re.test(txt(e))&&(x===undefined||Math.hypot(e.p.x-x,e.p.z-z)<.8));if(!e)throw Error('interaction absente : '+re+' dans '+G.nomZ+' ; présentes : '+G.Z.inter.filter(e=>e.on).map(txt).join(' / '));note(txt(e));e.fn(e);for(let i=0;i<30;i++)await pas()};
 const cacher=async c=>{await jusqua(()=>!J.fige,20,'libre');J.pose(c.dehors.x,c.dehors.z,0);G.J.cache(c);J.forceYeux=true};
 const sortir=async()=>{J.forceYeux=false;J.sort();await jusqua(()=>!J.cacheE,5,'sortie')};
 const tousCouverts=()=>G.Z.couverts.filter(c=>c.servi).length;
 try{await jusqua(()=>G.pretJeu,5,'prêt');for(let i=0;i<60;i++)await pas();
  await agir(/clé sous/);await jusqua(()=>G.Z.noel.etat!=='absent',20,'apparition');await jusqua(()=>G.Z.noel.danger,20,'ronde');await cacher(G.Z.foin);await jusqua(()=>G.Z.noel.etat==='borde',90,'elle vient voir');await jusqua(()=>G.Z.noel.etat==='absent',120,'elle repart');await sortir();await agir(/Entrer chez/);
  await jusqua(()=>G.nomZ==='vial'&&!G.enVoyage,30,'chez les Vial');for(let i=0;i<40;i++)await pas();
  await agir(/assiette/);await agir(/allumettes/);await agir(/pain/);await agir(/couvert/i);await jusqua(()=>G.Z.noel.etat!=='absent',20,'elle entre');await cacher(G.Z.lit);await jusqua(()=>G.Z.noel.etat==='attablee',90,'elle s’assoit');note('elle mange');await sortir();await agir(/clé de l’auberge/);await agir(/auberge/);
  await jusqua(()=>G.nomZ==='auberge'&&!G.enVoyage,30,'auberge');for(let i=0;i<40;i++)await pas();
  for(let k=0;k<3;k++){await agir(/Prendre le pain/);await jusqua(()=>!G.Z.occupee,120,'table libre');const c=G.Z.couverts.find(c=>!c.servi);await agir(/couvert/i,c.x,c.z);await jusqua(()=>G.Z.noel.etat==='attablee',90,'elle s’assoit ('+k+')');await jusqua(()=>!G.Z.occupee,120,'elle finit')}
  await jusqua(()=>!G.Z.occupee,60,'fini');await agir(/registre/);await agir(/clé de l’école/);await agir(/Sortir vers/);
  await jusqua(()=>G.nomZ==='ecole'&&!G.enVoyage,30,'école');for(let i=0;i<40;i++)await pas();
  await agir(/^Lire/,-2.1,-4.9);{const code=[3,6,2,4];for(let i=0;i<4;i++){const e=G.Z.inter.find(e=>e.txt==='Tourner la molette '+(i+1));for(let k=0;k<code[i];k++){e.fn(e);await pas()}}}await agir(/clé du cimetière/);await agir(/Sortir vers/);
  await jusqua(()=>G.nomZ==='cimetiere'&&!G.enVoyage,30,'église cimetière');for(let i=0;i<40;i++)await pas();
  await agir(/pain oublié/);await agir(/tombe sans nom/);await agir(/veilleuse/,-5.44,-2.7);await agir(/veilleuse/,-2.44,4.3);for(let i=0;i<40;i++)await pas();if(G.Z.n!==0)throw Error('une erreur aurait dû souffler les flammes');
  for(const[x,z]of[[-5.44,-2.7],[5.56,-5.7],[7.56,3.3],[-2.44,4.3]])await agir(/veilleuse/,x,z);await agir(/sacristie/);await agir(/Sortir vers/);
  await jusqua(()=>G.nomZ==='eglise'&&!G.enVoyage,30,'église');for(let i=0;i<40;i++)await pas();
  for(let k=0;k<3;k++){await agir(/poids d/);await agir(/Accrocher/);await jusqua(()=>!J.fige,10,'libre')}await agir(/Sonner/);await jusqua(()=>G.Z.sonne||G.etat.sonne,30,'cloche');await jusqua(()=>!J.fige,20,'libre');await agir(/Descendre/);
  await jusqua(()=>G.nomZ==='reveillon'&&!G.enVoyage,30,'réveillon');for(let i=0;i<80;i++)await pas();
  await agir(/^Lire/);await agir(/S’approcher/);await jusqua(()=>G.mode==='fin',60,'fin');note('FIN : '+G.finT[0]+' (couverts '+G.etat.couverts+')');
 }catch(x){L.push('ECHEC '+x.message)}return L},{choix,piege});
console.log(res.join('\n'));console.log(E.slice(0,5).join('\n')||'aucune erreur de page');await b.close();srv.close()})
