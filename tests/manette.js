// Manette simulée : menus, nouvelle partie, marcher, regarder, lampe, pause ; puis plein écran, seul et dans un cadre.
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');const R=path.join(__dirname,'..');
const M={'.html':'text/html; charset=utf-8','.js':'text/javascript','.jpg':'image/jpeg','.png':'image/png','.glb':'model/gltf-binary','.mp3':'audio/mpeg','.woff2':'font/woff2','.json':'application/json'};
const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0];if(u==='/cadre'){r.writeHead(200,{'content-type':M['.html']});return r.end('<iframe src="/index.html?q=bas&dpr=1" style="width:900px;height:500px;border:0"></iframe>')}
 const f=path.join(R,decodeURIComponent(u).replace(/^\/$/,'/index.html'));fs.readFile(f,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':M[path.extname(f)]||'application/octet-stream'});r.end(b)})});
const PAD=()=>{const P={id:'Xbox 360 Controller (STANDARD GAMEPAD)',connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};window.PAD=P;navigator.getGamepads=()=>[P]};
srv.listen(0,async()=>{const url=`http://localhost:${srv.address().port}/`;const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--mute-audio']});
const p=await b.newPage({viewport:{width:1280,height:720}}),E=[];p.on('pageerror',x=>E.push(x.message));p.on('console',m=>{if(/son absent/.test(m.text()))E.push(m.text())});await p.addInitScript(PAD);
await p.goto(url+'index.html?q=bas&dpr=1');await p.waitForSelector('#menu.vis',{timeout:200000});await p.waitForTimeout(4000);
const bouton=async(i,ms=500)=>{await p.evaluate(i=>PAD.buttons[i]={pressed:true,value:1},i);await p.waitForTimeout(ms);await p.evaluate(i=>PAD.buttons[i]={pressed:false,value:0},i);await p.waitForTimeout(ms)};
const axes=async(a,ms)=>{await p.evaluate(a=>PAD.axes=a,a);await p.waitForTimeout(ms);await p.evaluate(()=>PAD.axes=[0,0,0,0]);await p.waitForTimeout(400)};
const focus=()=>p.evaluate(()=>document.activeElement?.id||document.activeElement?.textContent?.trim().slice(0,30));
const etat=()=>p.evaluate(()=>[G.mode,G.nomZ,'x='+G.J.p.x.toFixed(1),'z='+G.J.p.z.toFixed(1),'lacet='+G.J.lacet.toFixed(2),'lampe='+G.J.lampe].join(' '));
await bouton(13);console.log('menu, croix bas :',await focus());await bouton(12);console.log('menu, croix haut :',await focus());await bouton(13);
await bouton(0,1500);console.log('après A :',await p.evaluate(()=>document.querySelector('.ecran.vis')?.id),await focus());
for(let i=0;i<8&&await p.evaluate(()=>G.mode!=='recit'&&G.mode!=='jeu');i++){if(await p.evaluate(()=>document.activeElement?.type!=='submit'))await bouton(13);else await bouton(0,1500)}
for(let i=0;i<20&&await p.evaluate(()=>G.nomZ!=='place'||G.mode!=='jeu');i++)await bouton(0,1500);await p.waitForTimeout(7000);console.log('en jeu :',await etat());
await axes([0,-1,0,0],6000);console.log('stick gauche :',await etat());await axes([0,0,1,0],2500);console.log('stick droit :',await etat());
await bouton(3,900);console.log('bouton Y (lampe) :',await etat());await bouton(9,900);console.log('Menu (pause) :',await etat(),await p.evaluate(()=>document.querySelector('.ecran.vis')?.id));
for(let i=0;i<8;i++){if(/Plein/.test(await focus()||'')||await p.evaluate(()=>document.activeElement?.id==='bPlein2'))break;await bouton(13)}console.log('choix :',await focus());
await bouton(0,2500);console.log('plein écran à la manette :',await p.evaluate(()=>!!document.fullscreenElement),'|',await p.evaluate(()=>noteP.textContent));
await bouton(1,900);console.log('B (reprendre) :',await etat());
await p.evaluate(()=>{PAD.connected=false});await p.click('canvas#jeu',{force:true}).catch(()=>{});
await p.keyboard.press('Escape');await p.waitForTimeout(900);if(await p.isVisible('#bPlein2')){await p.click('#bPlein2');await p.waitForTimeout(900);console.log('plein écran à la souris :',await p.evaluate(()=>!!document.fullscreenElement))}
await p.evaluate(()=>document.fullscreenElement&&document.exitFullscreen());await p.waitForTimeout(900);await p.setViewportSize({width:1920,height:1080});await p.waitForTimeout(1500);console.log('image en 1920×1080 :',await p.evaluate(()=>{const c=document.getElementById('jeu').getBoundingClientRect();return c.width+'×'+c.height}));
await p.close();const q=await b.newPage();await q.goto(url+'cadre');const f=q.frames()[1];await f.waitForSelector('#menu.vis',{timeout:200000});console.log('cadre sans autorisation, plein écran possible :',await f.evaluate(()=>document.fullscreenEnabled));
console.log(E.slice(0,8).join('\n')||'aucune erreur');await b.close();srv.close()})
