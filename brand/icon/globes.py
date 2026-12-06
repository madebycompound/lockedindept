# Generates globe marks as SVG using a real orthographic projection (tilted sphere), written into options4.html.
import math
INK,PAPER,YEL='#0B0B0B','#ECEBE7','#E8FF2A'
def rot(p,ax,az):
    x,y,z=p
    y,z=y*math.cos(ax)-z*math.sin(ax), y*math.sin(ax)+z*math.cos(ax)
    x,y=x*math.cos(az)-y*math.sin(az), x*math.sin(az)+y*math.cos(az)
    return x,y,z
def sph(lat,lon): 
    return (math.cos(lat)*math.sin(lon), math.sin(lat), math.cos(lat)*math.cos(lon))
def lines(R,cx,cy,ax,az,lats,lons,step=2):
    segs=[]
    def run(pts):
        cur=[]
        for p in pts:
            x,y,z=rot(p,ax,az)
            if z>=0: cur.append((cx+R*x,cy-R*y))
            else:
                if len(cur)>1: segs.append(cur)
                cur=[]
        if len(cur)>1: segs.append(cur)
    for la in lats: run([sph(math.radians(la),math.radians(lo)) for lo in range(-180,181,step)])
    for lo in lons: run([sph(math.radians(la),math.radians(lo)) for la in range(-90,91,step)])
    return segs
def path(segs): return ' '.join('M'+' L'.join(f'{x:.1f} {y:.1f}' for x,y in s) for s in segs)
def wire(R,cx,cy,ax,az,sw,col,lats=(-60,-30,0,30,60),lons=range(-180,180,30),ring=True):
    s=f'<path d="{path(lines(R,cx,cy,ax,az,lats,lons))}" fill="none" stroke="{col}" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round"/>'
    if ring: s+=f'<circle cx="{cx}" cy="{cy}" r="{R}" fill="none" stroke="{col}" stroke-width="{sw}"/>'
    return s
def dots(R,cx,cy,ax,az,col,rmax):
    s=''
    for la in range(-80,81,10):
        n=max(1,round(36*math.cos(math.radians(la))))
        for i in range(n):
            x,y,z=rot(sph(math.radians(la),2*math.pi*i/n),ax,az)
            if z>0.05: s+=f'<circle cx="{cx+R*x:.1f}" cy="{cy-R*y:.1f}" r="{rmax*(0.25+0.75*z):.1f}" fill="{col}"/>'
    return s
def bands(R,cx,cy,ax,az,col):
    # alternate filled latitude bands on the visible hemisphere
    s=''; edges=list(range(-90,91,15))
    for k in range(0,len(edges)-1,2):
        a,b=edges[k],edges[k+1]; pts=[]
        for lo in range(-180,181,3):
            x,y,z=rot(sph(math.radians(a),math.radians(lo)),ax,az); pts.append((x,y,z))
        top=[]
        for lo in range(180,-181,-3):
            x,y,z=rot(sph(math.radians(b),math.radians(lo)),ax,az); top.append((x,y,z))
        poly=[]
        for x,y,z in pts+top:
            if z<0:
                n=math.hypot(x,y) or 1; x,y=x/n,y/n   # clamp hidden points to the limb
            poly.append((cx+R*x,cy-R*y))
        s+=f'<path d="M{" L".join(f"{x:.1f} {y:.1f}" for x,y in poly)}Z" fill="{col}"/>'
    return f'<g clip-path="url(#clip{int(R)})">{s}</g><defs><clipPath id="clip{int(R)}"><circle cx="{cx}" cy="{cy}" r="{R}"/></clipPath></defs>'
def svg(i,bg,body): return f'<svg id="{i}" viewBox="0 0 512 512"><rect width="512" height="512" fill="{bg}"/>{body}</svg>'
T=math.radians(24); Z=math.radians(-18)
out=[]
# A: tilted wireframe, heavy line, paper on ink
out.append(svg('A',INK,wire(178,256,256,T,Z,20,PAPER)))
# B: halftone globe, yellow dots that swell toward the viewer
out.append(svg('B',INK,dots(190,256,256,T,Z,YEL,15)))
# C: striped sphere, yellow on ink
out.append(svg('C',INK,wire(184,256,256,math.radians(30),Z,19,YEL,lats=range(-75,76,15),lons=())))
# D: tilted wireframe with a yellow orbit that passes behind and in front
orb_back='<path d="M38 300 A232 70 -20 0 1 474 212" fill="none" stroke="%s" stroke-width="20" stroke-linecap="round"/>'%YEL
orb_front='<path d="M474 212 A232 70 -20 0 1 38 300" fill="none" stroke="%s" stroke-width="20" stroke-linecap="round"/>'%YEL
out.append(svg('D',INK,orb_back+f'<circle cx="256" cy="256" r="150" fill="{INK}"/>'+wire(150,256,256,T,Z,18,PAPER)+orb_front))
# E: crest. Globe, banner, ring text
ring='<defs><path id="rt" d="M256 256m-206 0a206 206 0 1 1 412 0a206 206 0 1 1 -412 0"/></defs><text font-size="38" fill="%s" letter-spacing="9.5"><textPath href="#rt">LOCKED IN • NOT LOCKED AWAY • EST. MMXXVI • </textPath></text>'%PAPER
banner=f'<rect x="70" y="220" width="372" height="72" fill="{YEL}"/><text x="256" y="272" text-anchor="middle" font-size="44" fill="{INK}" letter-spacing="-1.5">LOCKED IN DEPT.</text>'
out.append(svg('E',INK,ring+wire(142,256,256,T,Z,12,PAPER)+banner))
# F: horizon. A huge globe rising, cropped by the frame
out.append(svg('F',YEL,wire(300,256,420,math.radians(34),math.radians(-12),22,INK,lats=(-60,-40,-20,0,20,40,60),lons=range(-180,180,20))))
html='<!doctype html><meta charset="utf-8"><style>@font-face{font-family:Archivo;font-weight:800;src:url(/fonts/archivo-800.woff2) format("woff2")}body{margin:0;background:#ECEBE7;display:flex;gap:40px;padding:40px;width:max-content;font-family:Archivo,sans-serif;font-weight:800}svg{width:512px;height:512px;display:block}</style>\n'+'\n'.join(out)
open('brand/icon/options4.html','w').write(html)
