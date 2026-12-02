// Story set for Josh Gore's £40K month: three stills and a count-up video of frame 1, all with the brand static. Needs the repo served on :8765.
const {chromium}=require('playwright'); const {execSync}=require('child_process'); const fs=require('fs'); const path=require('path');
const OUT=path.join(__dirname,'out'); fs.mkdirSync(OUT,{recursive:true}); const GRAIN=32;
(async()=>{const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1080,height:1920}});
  for(const s of [1,2,3]){ await p.goto('http://localhost:8765/brand/social/story.html?s='+s,{waitUntil:'networkidle'}); await p.evaluate(()=>document.fonts.ready);
    const raw=path.join(OUT,`_s${s}.png`), f=path.join(OUT,`LID_story_40k_${s}.png`); await p.screenshot({path:raw});
    execSync(`ffmpeg -y -loglevel error -i "${raw}" -vf noise=c0s=${GRAIN}:c0f=u "${f}"`); fs.rmSync(raw); }
  await p.goto('http://localhost:8765/brand/social/story.html?s=1',{waitUntil:'networkidle'}); await p.evaluate(()=>document.fonts.ready);
  const dir=path.join(OUT,'_f'); fs.rmSync(dir,{recursive:true,force:true}); fs.mkdirSync(dir);
  for(let i=0;i<180;i++){ await p.evaluate(t=>setT(t),i/30); await p.screenshot({path:path.join(dir,String(i).padStart(4,'0')+'.png')}); }
  execSync(`ffmpeg -y -loglevel error -framerate 30 -i ${dir}/%04d.png -vf noise=c0s=${GRAIN}:c0f=t+u -c:v libx264 -pix_fmt yuv420p -crf 20 -maxrate 14M -bufsize 28M -movflags +faststart "${path.join(OUT,'LID_story_40k_1_motion.mp4')}"`);
  fs.rmSync(dir,{recursive:true,force:true}); await b.close();})();
