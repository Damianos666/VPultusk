// render modelu z pozycji klatek Mapillary: node por.js plik.json rok
const {chromium}=require('playwright');const fs=require('fs');const L=JSON.parse(fs.readFileSync(process.argv[2]));
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const c=await b.newContext({viewport:{width:800,height:600},reducedMotion:'reduce'});const p=await c.newPage();
p.on('console',m=>m.type()=='error'&&console.log(m.text().slice(0,500)));p.on('pageerror',e=>console.log('ERR',e.stack.slice(0,500)));
await p.goto('http://localhost:8123/miasto.html?foto=1#2026');await p.waitForFunction(()=>window.__m,null,{timeout:50000});await p.waitForTimeout(500);await p.evaluate(()=>__m.gl.setAnimationLoop(null));
for(const q of L){const u=await p.evaluate(q=>{const {gl,scena,kam,H}=__m;const y=H(q.x,q.y)+(q.h||1.6);kam.aspect=q.w/q.H;gl.setPixelRatio(1);gl.setSize(q.w,q.H,false);kam.fov=q.fov;kam.updateProjectionMatrix();kam.position.set(q.x,y,-q.y);kam.up.set(...q.up);kam.lookAt(q.x+q.d[0]*10,y+q.d[2]*10,-(q.y+q.d[1]*10));kam.updateMatrixWorld();gl.shadowMap.needsUpdate=true;gl.render(scena,kam);gl.render(scena,kam);const s=gl.domElement.toDataURL('image/jpeg',.9);kam.up.set(0,1,0);return s},q);fs.writeFileSync(q.out,Buffer.from(u.split(',')[1],'base64'))}
await b.close()})();
