// Renders the December graphics (brand/social/dec.html) to JPEGs with the brand static. Needs the repo served on :8765. Usage: node render-dec.js <out dir>
const {chromium}=require('playwright'); const {execSync}=require('child_process'); const fs=require('fs'); const path=require('path');
const OUT=process.argv[2]||path.join(__dirname,'out','dec'); fs.mkdirSync(OUT,{recursive:true});
const IDS=['a1','a2','a3','a4','a5','a6','b1','b2','b3','b4','b5','b6','open','h48','tomorrow','last','thanks'];
(async()=>{const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1080,height:1920}});
  for(const id of IDS){ await p.goto('http://localhost:8765/brand/social/dec.html?s='+id,{waitUntil:'networkidle'}); await p.evaluate(()=>document.fonts.ready);
    const raw=path.join(OUT,'_'+id+'.png'); await (await p.$('#'+id)).screenshot({path:raw});
    execSync(`ffmpeg -y -loglevel error -i "${raw}" -vf noise=c0s=28:c0f=u -q:v 3 "${path.join(OUT,id+'.jpg')}"`); fs.rmSync(raw); }
  await b.close();})();
