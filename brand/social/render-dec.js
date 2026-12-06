// Renders brand/social/dec.html: stills (JPEG) for every slide and 6 second MP4s for the animated ones, with the brand static.
// Needs the repo served on :8765. Usage: node render-dec.js <out dir> [stills|video|all] [comma separated ids]
const {chromium}=require('playwright'); const {execSync}=require('child_process'); const fs=require('fs'); const path=require('path');
const OUT=process.argv[2]||path.join(__dirname,'out','dec'); const WHAT=process.argv[3]||'all'; fs.mkdirSync(OUT,{recursive:true});
const ALL=['c1','c2','c3','c4','c5','c6','c7','c8','april','b1','b2','b3','b4','b5','b6','b7','b8','a1','a2','a3','a4','a5','a6','a7','open','h48','tomorrow','last','thanks'];
const ONLY=process.argv[4]?process.argv[4].split(','):null; const IDS=ONLY?ALL.filter(i=>ONLY.includes(i)):ALL;
const VID=['c1','april','b1','a1','open','h48','tomorrow','last','thanks']; const FPS=30, SEC=6;
(async()=>{const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1080,height:1920}});
  for(const id of IDS){ await p.goto('http://localhost:8765/brand/social/dec.html?s='+id,{waitUntil:'networkidle'}); await p.evaluate(()=>document.fonts.ready);
    const el=await p.$('#'+id);
    if(WHAT!=='video'){ await p.evaluate(()=>seek(3.19)); const raw=path.join(OUT,'_'+id+'.png'); await el.screenshot({path:raw});
      execSync(`ffmpeg -y -loglevel error -i "${raw}" -vf noise=c0s=38:c0f=u -q:v 3 "${path.join(OUT,id+'.jpg')}"`); fs.rmSync(raw); }
    if(WHAT!=='stills'&&VID.includes(id)){ const dir=path.join(OUT,'_f_'+id); fs.mkdirSync(dir,{recursive:true});
      for(let f=0;f<FPS*SEC;f++){ await p.evaluate(t=>seek(t),f/FPS); await el.screenshot({path:path.join(dir,String(f).padStart(4,'0')+'.jpg'),type:'jpeg',quality:92}); }
      const tmp=path.join(OUT,id+'.tmp.mp4');
      execSync(`ffmpeg -y -loglevel error -framerate ${FPS} -i "${dir}/%04d.jpg" -vf "noise=c0s=38:c0f=t+u,format=yuv420p" -c:v libx264 -preset veryfast -crf 21 -maxrate 9M -bufsize 18M -movflags +faststart "${tmp}"`);
      fs.renameSync(tmp,path.join(OUT,id+'.mp4')); fs.rmSync(dir,{recursive:true}); }
  }
  await b.close();})();
