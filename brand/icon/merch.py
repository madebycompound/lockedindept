# Merch-ready mark system for Locked In Dept.: one colour, heavy even strokes, three lockups. Writes brand/icon/merch.html
import math,sys
sys.path.insert(0,'brand/icon')
INK,PAPER,YEL='#0B0B0B','#ECEBE7','#E8FF2A'
def rot(p,ax,az):
    x,y,z=p
    y,z=y*math.cos(ax)-z*math.sin(ax), y*math.sin(ax)+z*math.cos(ax)
    x,y=x*math.cos(az)-y*math.sin(az), x*math.sin(az)+y*math.cos(az)
    return x,y,z
def sph(la,lo): return (math.cos(la)*math.sin(lo), math.sin(la), math.cos(la)*math.cos(lo))
def segs(R,ax,az,lats,lons,ymin=-9):
    out=[]
    def run(pts):
        cur=[]
        for p in pts:
            x,y,z=rot(p,ax,az)
            if z>=0 and y>=ymin: cur.append((R*x,-R*y))
            else:
                if len(cur)>1: out.append(cur)
                cur=[]
        if len(cur)>1: out.append(cur)
    for la in lats: run([sph(math.radians(la),math.radians(lo)) for lo in range(-180,181,2)])
    for lo in lons: run([sph(math.radians(la),math.radians(lo)) for la in range(-90,91,2)])
    return ' '.join('M'+' L'.join(f'{x:.1f} {y:.1f}' for x,y in s) for s in out)
uid=[0]
def rise(col,R=100,sw=11):
    # THE MARK: half a globe coming over a horizon line. One colour, even stroke, closed shape.
    d=segs(R,math.radians(30),0,(20,45,70),range(-180,180,30),ymin=0)
    return (f'<g fill="none" stroke="{col}" stroke-width="{sw}" stroke-linecap="butt" stroke-linejoin="round">'
            f'<path d="{d}"/><path d="M{-R} 0 A{R} {R} 0 0 1 {R} 0"/><path d="M{-R-sw/2} 0 H{R+sw/2}"/></g>')
def word(col,size=40,y=0,t='LOCKED IN DEPT.',ls=-1.5):
    return f'<text x="0" y="{y}" text-anchor="middle" font-size="{size}" fill="{col}" letter-spacing="{ls}">{t}</text>'
def lockup(col):  # mark over wordmark
    return rise(col)+f'<g transform="translate(0 48)">{word(col,34)}</g>'
def badge(col,bg):
    uid[0]+=1; i=uid[0]
    return (f'<defs><path id="t{i}" d="M-150 0 A150 150 0 0 1 150 0"/><path id="b{i}" d="M-172 0 A172 172 0 0 0 172 0"/></defs>'
            f'<circle r="196" fill="none" stroke="{col}" stroke-width="7"/><circle r="124" fill="none" stroke="{col}" stroke-width="7"/>'
            f'<text font-size="34" fill="{col}" letter-spacing="5" text-anchor="middle"><textPath href="#t{i}" startOffset="50%">LOCKED IN DEPT.</textPath></text>'
            f'<text font-size="25" fill="{col}" letter-spacing="6" text-anchor="middle"><textPath href="#b{i}" startOffset="50%">NOT LOCKED AWAY · EST. 2026</textPath></text>'
            f'<g transform="translate(0 22) scale(.86)">{rise(col,R=100,sw=12)}</g>'
            f'<g transform="translate(0 62)">{word(col,17,t="FOUNDING MEMBER",ls=2.5)}</g>')
def tee(fill,x,y,s,inner):
    body='M-150 -170 L-70 -200 Q0 -150 70 -200 L150 -170 L230 -80 L180 -30 L140 -70 L140 210 L-140 210 L-140 -70 L-180 -30 L-230 -80 Z'
    return f'<g transform="translate({x} {y}) scale({s})"><path d="{body}" fill="{fill}" stroke="#00000022" stroke-width="2"/>{inner}</g>'
def at(x,y,s,inner): return f'<g transform="translate({x} {y}) scale({s})">{inner}</g>'
W,H=2400,1560
o=[f'<svg id="sheet" viewBox="0 0 {W} {H}" width="{W}" height="{H}"><rect width="{W}" height="{H}" fill="#D9D8D3"/>']
lab=lambda x,y,t:f'<text x="{x}" y="{y}" font-size="24" fill="#6B6A66" letter-spacing="2" style="font-weight:500">{t}</text>'
# row 1: the three lockups, one colour each way
o.append(f'<rect x="60" y="60" width="700" height="560" fill="{INK}"/>'+at(410,330,2.0,rise(PAPER))+lab(60,660,'1. THE MARK. ONE COLOUR.'))
o.append(f'<rect x="850" y="60" width="700" height="560" fill="{PAPER}"/>'+at(1200,300,1.7,lockup(INK))+lab(850,660,'2. MARK + WORDMARK'))
o.append(f'<rect x="1640" y="60" width="700" height="560" fill="{INK}"/>'+at(1990,340,1.22,badge(YEL,INK))+lab(1640,660,'3. THE BADGE (BACK PRINT, MEMBERS)'))
# row 2: on garments
o.append(tee(INK,330,1090,1.45,at(-70,-70,.36,rise(PAPER)))+lab(60,1500,'FRONT: SMALL CHEST MARK, EMBROIDERED'))
o.append(tee(INK,1000,1090,1.45,at(0,10,.52,badge(PAPER,INK)))+lab(760,1500,'BACK: BADGE'))
o.append(tee(PAPER,1670,1090,1.45,at(0,10,1.05,lockup(INK)))+lab(1430,1500,'ALT: BIG FRONT PRINT'))
o.append(tee(YEL,2180,1150,.72,at(-70,-70,.5,rise(INK)))+lab(2040,1500,'YELLOW RUN'))
# size test
o.append(at(2180,800,.22,rise(INK))+at(2260,800,.14,rise(INK))+lab(2110,870,'25MM / 15MM'))
o.append('</svg>')
open('brand/icon/merch.html','w').write('<!doctype html><meta charset="utf-8"><style>@font-face{font-family:Archivo;font-weight:800;src:url(/fonts/archivo-800.woff2) format("woff2")}@font-face{font-family:Archivo;font-weight:500;src:url(/fonts/archivo-500.woff2) format("woff2")}body{margin:0;font-family:Archivo,sans-serif;font-weight:800}</style>'+''.join(o))
