# One-colour line version of the web globe (same geometry and tilt as chrome.py 'fine'), for embroidery and print. Writes flat.html
import numpy as np
def rotx(a): c,s=np.cos(a),np.sin(a); return np.array([[1,0,0],[0,c,-s],[0,s,c]])
def roty(a): c,s=np.cos(a),np.sin(a); return np.array([[c,0,s],[0,1,0],[-s,0,c]])
def rotz(a): c,s=np.cos(a),np.sin(a); return np.array([[c,-s,0],[s,c,0],[0,0,1]])
M=rotz(np.radians(-20))@rotx(np.radians(26))@roty(np.radians(18))
def curves(lats,mers):
    out=[]; th=np.radians(np.arange(0,361,2))
    for la in lats:
        h=np.sin(np.radians(la)); R=np.cos(np.radians(la))
        out.append(np.stack([R*np.sin(th),np.full_like(th,h),R*np.cos(th)],-1))
    for a in mers:
        c,s=np.cos(np.radians(a)),np.sin(np.radians(a))
        out.append(np.stack([-s*np.cos(th),np.sin(th),c*np.cos(th)],-1))
    return [c@M.T for c in out]
def paths(cs,front,R=100):
    d=[]
    for c in cs:
        cur=[]
        for x,y,z in c:
            if (z>=0)==front: cur.append(f'{R*x:.1f} {-R*y:.1f}')
            else:
                if len(cur)>1: d.append('M'+' L'.join(cur))
                cur=[]
        if len(cur)>1: d.append('M'+' L'.join(cur))
    return ' '.join(d)
def globe(col,lats,mers,sw,back=None):
    cs=curves(lats,mers); s=''
    if back: s+=f'<path d="{paths(cs,False)}" fill="none" stroke="{col}" stroke-width="{back}" stroke-linecap="round" stroke-linejoin="round"/>'
    s+=f'<path d="{paths(cs,True)}" fill="none" stroke="{col}" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round"/>'
    s+=f'<circle r="100" fill="none" stroke="{col}" stroke-width="{sw}"/>'
    return s
FINE=([-67.5,-45,-22.5,0,22.5,45,67.5],[0,30,60,90,120,150]); MID=([-60,-30,0,30,60],[0,45,90,135]); 
INK,PAPER,YEL='#0B0B0B','#ECEBE7','#E8FF2A'
def at(x,y,s,i): return f'<g transform="translate({x} {y}) scale({s})">{i}</g>'
def tee(fill,x,y,s,inner):
    b='M-150 -170 L-70 -200 Q0 -150 70 -200 L150 -170 L230 -80 L180 -30 L140 -70 L140 210 L-140 210 L-140 -70 L-180 -30 L-230 -80 Z'
    return f'<g transform="translate({x} {y}) scale({s})"><path d="{b}" fill="{fill}" stroke="#00000030" stroke-width="2"/>{inner}</g>'
def word(col,size,y,t='LOCKED IN DEPT.',ls=-1.5,w=800): return f'<text x="0" y="{y}" text-anchor="middle" font-size="{size}" fill="{col}" letter-spacing="{ls}" style="font-weight:{w}">{t}</text>'
lab=lambda x,y,t:f'<text x="{x}" y="{y}" font-size="22" fill="#6B6A66" letter-spacing="2" style="font-weight:500">{t}</text>'
W,H=2400,1500
o=[f'<svg viewBox="0 0 {W} {H}" width="{W}" height="{H}"><rect width="{W}" height="{H}" fill="#D9D8D3"/>']
o.append(f'<rect x="60" y="60" width="540" height="540" fill="{INK}"/>'+at(330,330,2.1,globe(PAPER,*FINE,2.6,1.0))+lab(60,640,'A. SEE-THROUGH: FRONT HEAVY, BACK FINE'))
o.append(f'<rect x="640" y="60" width="540" height="540" fill="{INK}"/>'+at(910,330,2.1,globe(PAPER,*FINE,3.2))+lab(640,640,'B. FRONT ONLY, SAME LINES AS WEB'))
o.append(f'<rect x="1220" y="60" width="540" height="540" fill="{PAPER}"/>'+at(1490,330,2.1,globe(INK,*MID,6))+lab(1220,640,'C. SIMPLIFIED FOR STITCH'))
o.append(f'<rect x="1800" y="60" width="540" height="540" fill="{INK}"/>'+at(2070,290,1.5,globe(YEL,*MID,6))+at(2070,500,1,word(YEL,46,0))+at(2070,540,1,word(YEL,15,0,'NOT LOCKED AWAY · EST. 2026',5,500))+lab(1800,640,'D. LOCKUP'))
o.append(tee(INK,330,1090,1.4,at(-72,-72,.3,globe(PAPER,*MID,7)))+lab(60,1460,'CHEST, EMBROIDERED (C)'))
o.append(tee(INK,960,1090,1.4,at(0,-10,1.0,globe(PAPER,*FINE,2.4,0.9))+at(0,130,1,word(PAPER,30,0))+at(0,152,1,word(PAPER,9,0,'NOT LOCKED AWAY · EST. 2026',3.4,500)))+lab(700,1460,'BACK PRINT (A)'))
o.append(tee(PAPER,1590,1090,1.4,at(0,-20,1.15,globe(INK,*MID,6))+at(0,138,1,word(INK,34,0)))+lab(1330,1460,'FRONT PRINT (C)'))
o.append(tee('#6f7068',2140,1150,.8,at(-72,-72,.34,globe(INK,*MID,7)))+lab(1990,1460,'TONAL'))
o.append(at(2180,790,.3,globe(INK,*MID,7))+at(2260,790,.18,globe(INK,*MID,8))+lab(2110,860,'25MM / 15MM'))
o.append('</svg>')
open('flat.html','w').write('<!doctype html><meta charset="utf-8"><style>@font-face{font-family:Archivo;font-weight:800;src:url(/fonts/archivo-800.woff2) format("woff2")}@font-face{font-family:Archivo;font-weight:500;src:url(/fonts/archivo-500.woff2) format("woff2")}body{margin:0;font-family:Archivo,sans-serif;font-weight:800}</style>'+''.join(o))
