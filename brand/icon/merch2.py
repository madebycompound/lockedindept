# Clothing direction: text print, globe as a small sleeve badge. Writes merch2.html
import importlib.util,sys
spec=importlib.util.spec_from_file_location('flat','flat.py'); flat=importlib.util.module_from_spec(spec)
src=open('flat.py').read().split("INK,PAPER,YEL=")[0]; exec(src,flat.__dict__)
globe,MID=flat.globe,([-60,-30,0,30,60],[0,45,90,135])
INK,PAPER,YEL='#0B0B0B','#ECEBE7','#E8FF2A'
def at(x,y,s,i,r=0): return f'<g transform="translate({x} {y}) rotate({r}) scale({s})">{i}</g>'
def tee(fill,x,y,s,inner):
    b='M-150 -170 L-70 -200 Q0 -150 70 -200 L150 -170 L230 -80 L180 -30 L140 -70 L140 210 L-140 210 L-140 -70 L-180 -30 L-230 -80 Z'
    return f'<g transform="translate({x} {y}) scale({s})"><path d="{b}" fill="{fill}" stroke="#00000030" stroke-width="2"/>{inner}</g>'
def back(fill,x,y,s,inner):
    b='M-150 -170 L-70 -200 Q0 -186 70 -200 L150 -170 L230 -80 L180 -30 L140 -70 L140 210 L-140 210 L-140 -70 L-180 -30 L-230 -80 Z'
    return f'<g transform="translate({x} {y}) scale({s})"><path d="{b}" fill="{fill}" stroke="#00000030" stroke-width="2"/>{inner}</g>'
def tx(col,size,x,y,t,ls=-.6,w=800,anchor='middle'): return f'<text x="{x}" y="{y}" text-anchor="{anchor}" font-size="{size}" fill="{col}" letter-spacing="{ls}" style="font-weight:{w}">{t}</text>'
lab=lambda x,y,t:f'<text x="{x}" y="{y}" font-size="22" fill="#6B6A66" letter-spacing="2" style="font-weight:500">{t}</text>'
sleeve=lambda col: at(186,-82,.085,globe(col,*MID,9),45)
W,H=2400,1500
o=[f'<svg viewBox="0 0 {W} {H}" width="{W}" height="{H}"><rect width="{W}" height="{H}" fill="#D9D8D3"/>']
S=1.5
o.append(tee(INK,360,400,S,tx(PAPER,15,0,-95,'LOCKED IN DEPT.')+sleeve(PAPER))+lab(60,790,'1. SMALL CENTRE CHEST TEXT + SLEEVE BADGE'))
o.append(tee(INK,1090,400,S,tx(PAPER,11,-68,-98,'LOCKED IN',-.3,800,'middle')+tx(PAPER,11,-68,-86,'DEPT.',-.3,800,'middle')+sleeve(PAPER))+lab(790,790,'2. LEFT CHEST, TWO LINES'))
o.append(tee(PAPER,1820,400,S,tx(INK,27,0,-70,'LOCKED IN DEPT.',-1.2)+sleeve(INK))+lab(1520,790,'3. WIDER CHEST TEXT, BONE TEE'))
o.append(back(INK,360,1120,S,tx(PAPER,9,0,-150,'LOCKED IN. NOT LOCKED AWAY.',1.6,500))+lab(60,1470,'BACK: ONE SMALL LINE AT THE NECK'))
o.append(back(INK,1090,1120,S,tx(PAPER,17,0,-110,'ENGINEERED TO WIN',-.4))+lab(790,1470,'BACK ALT: ENGINEERED TO WIN'))
# badge close-up
o.append(f'<rect x="1560" y="850" width="780" height="560" fill="{INK}"/>')
o.append(at(1760,1130,1.35,globe(PAPER,*MID,7))+at(2130,1130,1.0,f'<circle r="150" fill="{PAPER}"/>'+at(0,0,1.05,globe(INK,*MID,7))))
o.append(lab(1560,1450,'SLEEVE BADGE: STITCHED DIRECT, OR A WOVEN PATCH'))
o.append('</svg>')
open('merch2.html','w').write('<!doctype html><meta charset="utf-8"><style>@font-face{font-family:Archivo;font-weight:800;src:url(/fonts/archivo-800.woff2) format("woff2")}@font-face{font-family:Archivo;font-weight:500;src:url(/fonts/archivo-500.woff2) format("woff2")}body{margin:0;font-family:Archivo,sans-serif;font-weight:800}</style>'+''.join(o))
