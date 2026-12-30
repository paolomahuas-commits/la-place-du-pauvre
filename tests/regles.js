// Joue toute l'histoire en appelant les interactions dans l'ordre ; signale tout blocage.
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');const R=path.join(__dirname,'..');
const M={'.html':'text/html; charset=utf-8','.js':'text/javascript','.jpg':'image/jpeg','.png':'image/png','.glb':'model/gltf-binary','.mp3':'audio/mpeg','.woff2':'font/woff2'};
const srv=http.createServer((q,r)=>{const f=path.join(R,decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/,'/index.html'));fs.readFile(f,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':M[path.extname(f)]||'application/octet-stream'});r.end(b)})});
srv.listen(0,async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--mute-audio']});const p=await b.newPage({viewport:{width:480,height:270}});const E=[];p.on('pageerror',x=>E.push(x.stack.slice(0,500)));
await p.goto(`http://localhost:${srv.address().port}/index.html?manuel&test&dpr=1&q=bas&sansrendu&zone=place&etape=0`);await p.waitForFunction(()=>window.G&&G.pretJeu,null,{timeout:120000});
const choix=+(process.env.CHOIX??2),piege=+(process.env.PIEGE??0);
const res=await p.evaluate(async()=>{const G=window.G,J=G.J,L=[];const {code,decode}=await import('./js/parties.js');G.lit=async()=>{};
 const pas=async()=>{G.pas(.05);for(let i=0;i<4;i++)await 0};const sec=async(s,f)=>{for(let i=0;i<s*20;i++){if(f&&f())return true;await pas();if(i%20==19)await new Promise(r=>setTimeout(r,30))}return false};
 const zone=async(z,e)=>{G.enVoyage=false;await G.va(z,e||0,{sec:true});await sec(3)};
 const prise=async(nom,z,prep)=>{await zone(z);const m=G.morts;prep?.();const ok=await sec(150,()=>G.morts>m);L.push(nom+' : capture '+(ok?'oui':'NON'));await sec(14)};
 try{G.triche=false;
  const alerte=async()=>{await zone('place');G.Z.inter.find(e=>e.txt==='Prendre la clé sous le petit Jésus').fn();await sec(5,()=>G.Z.noel?.danger&&G.Z.noel.etat!=='absent');await sec(3);J.fige=0;J.pose(-4,3,1.4);J.lampe=false;G.Z.feuA.allume()};
  for(let k=0;k<3;k++){await alerte();const m=G.morts;const va=await sec(60,()=>G.Z.noel.etat==='attiree'&&G.Z.noel.ph==='chauffe');const part=await sec(90,()=>G.morts>m||G.Z.noel.etat==='absent');L.push('chandelle, lampe éteinte ('+(k+1)+') : '+(G.morts>m?'PRIS':va&&part?'elle y va, puis repart':'ECHEC '+G.Z.noel.etat));await sec(10)}
  {await alerte();await sec(60,()=>G.Z.noel.etat==='attiree'&&G.Z.noel.ph==='chauffe');const N=G.Z.noel;J.pose(N.p.x-6,N.p.z,-Math.PI/2);J.lampe=true;const ok=await sec(12,()=>N.etat!=='attiree'||N.etat==='poursuite');L.push('lampe braquée sur elle : '+(N.etat==='poursuite'?'elle comprend':'NON '+N.etat+' '+N.eveil.toFixed(2)));await sec(20)}
  await zone('place');{const m=G.morts;G.Z.inter.find(e=>e.txt==='Prendre la clé sous le petit Jésus').fn();await sec(6);await sec(8,()=>G.Z.noel.danger);J.fige=0;{const N=G.Z.noel;J.pose(N.p.x+Math.sin(N.ry)*2.5,N.p.z+Math.cos(N.ry)*2.5,N.ry)}const ok=await sec(90,()=>G.morts>m);L.push('elle : '+G.Z.noel.etat+' d='+Math.hypot(G.Z.noel.p.x-J.p.x,G.Z.noel.p.z-J.p.z).toFixed(1));L.push('debout devant elle : '+(ok?'capturé':'NON capturé'));await sec(14);L.push('après la capture : lieu='+G.nomZ+' mode='+G.mode)}
  for(const z of['place','vial','auberge','ecole','cimetiere','eglise','reveillon']){const c=code({z,e:z==='reveillon'?0:1,etat:{pains:2,b_pain:1},diff:'normale',t:600});const d=decode(c);if(!d||d.z!==z)L.push('code de reprise faux pour '+z+' : '+c+' '+JSON.stringify(d))}L.push('codes vérifiés');
 }catch(x){L.push('ECHEC '+x.stack)}return L});
console.log(res.join('\n'));console.log(E.slice(0,5).join('\n')||'aucune erreur de page');await b.close();srv.close()})
