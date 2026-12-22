// Renders the app tease story (brand/social/app-sizzle.html) to brand/social/out/LID_app_sizzle.mp4. Needs the repo served on :8765.
// One encoded file per scene, joined without re-encoding. Every frame gets the brand static.
const {chromium}=require('playwright'); const {execSync}=require('child_process'); const fs=require('fs'); const path=require('path');
const OUT=path.join(__dirname,'out'); fs.mkdirSync(OUT,{recursive:true}); const FPS=30, GRAIN=32;
const CUTS=[0,2.4,6.2,9.4,12.8,15.6,18.2,20.5,23.5];
(async()=>{const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1080,height:1920}});
  await p.goto('http://localhost:8765/brand/social/app-sizzle.html',{waitUntil:'networkidle'}); await p.waitForFunction('window.READY');
  const parts=[];
  for(let k=0;k<CUTS.length-1;k++){
    const dir=path.join(OUT,'_sz'+k); fs.rmSync(dir,{recursive:true,force:true}); fs.mkdirSync(dir);
    const f0=Math.round(CUTS[k]*FPS), f1=Math.round(CUTS[k+1]*FPS);
    for(let f=f0;f<f1;f++){ await p.evaluate(t=>setT(t),f/FPS); await p.screenshot({path:path.join(dir,String(f-f0).padStart(4,'0')+'.jpg'),type:'jpeg',quality:92}); }
    const tmp=path.join(OUT,`_sz${k}.tmp.mp4`), fin=path.join(OUT,`_sz${k}.mp4`);
    execSync(`ffmpeg -y -loglevel error -framerate ${FPS} -i ${dir}/%04d.jpg -vf noise=c0s=${GRAIN}:c0f=t+u -c:v libx264 -pix_fmt yuv420p -crf 20 -maxrate 14M -bufsize 28M -preset veryfast "${tmp}"`);
    fs.renameSync(tmp,fin); fs.rmSync(dir,{recursive:true,force:true}); parts.push(fin);
  }
  await p.evaluate(()=>setT(12.5)); await p.screenshot({path:path.join(OUT,'_cover.jpg'),type:'jpeg',quality:92});
  execSync(`ffmpeg -y -loglevel error -i "${path.join(OUT,'_cover.jpg')}" -vf noise=c0s=${GRAIN}:c0f=u "${path.join(OUT,'LID_app_sizzle_cover.png')}"`); fs.rmSync(path.join(OUT,'_cover.jpg'));
  const list=path.join(OUT,'_sz.txt'); fs.writeFileSync(list,parts.map(f=>`file '${f}'`).join('\n'));
  const tmp=path.join(OUT,'LID_app_sizzle.tmp.mp4');
  execSync(`ffmpeg -y -loglevel error -f concat -safe 0 -i "${list}" -c copy -movflags +faststart "${tmp}"`);
  fs.renameSync(tmp,path.join(OUT,'LID_app_sizzle.mp4')); parts.forEach(f=>fs.rmSync(f)); fs.rmSync(list);
  await b.close();})();
