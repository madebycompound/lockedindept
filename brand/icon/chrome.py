# Ray-traced chrome globes for the Locked In Dept. mark. Real reflections of a small studio (softboxes on black), no gradient fakery.
# Usage: python3 chrome.py <variant> <out.png> [size]
import numpy as np, sys
from PIL import Image
V=sys.argv[1]; OUT=sys.argv[2]; N=int(sys.argv[3]) if len(sys.argv)>3 else 1000
def rotx(a): c,s=np.cos(a),np.sin(a); return np.array([[1,0,0],[0,c,-s],[0,s,c]])
def roty(a): c,s=np.cos(a),np.sin(a); return np.array([[c,0,s],[0,1,0],[-s,0,c]])
def rotz(a): c,s=np.cos(a),np.sin(a); return np.array([[c,-s,0],[s,c,0],[0,0,1]])
import os as _os
M=rotz(np.radians(-20))@rotx(np.radians(26))@roty(np.radians(18+float(_os.environ.get('ROT',0))))   # globe orientation; ROT spins it on its own axis
Mi=M.T
def torus_y(p,h,R,r):      # ring around the y axis at height h
    q=np.sqrt(p[...,0]**2+p[...,2]**2)-R
    return np.sqrt(q*q+(p[...,1]-h)**2)-r
def torus_mer(p,a,r):      # great circle through the poles, rotated a about y
    c,s=np.cos(a),np.sin(a)
    n=p[...,0]*c+p[...,2]*s                      # distance from the ring's plane
    u=-p[...,0]*s+p[...,2]*c
    q=np.sqrt(u*u+p[...,1]**2)-1.0
    return np.sqrt(q*q+n*n)-r
import os
TH=float(os.environ.get('TH',0.06 if V!='fine' else 0.03))
LATS=[-60,-30,0,30,60] if V!='fine' else [-67.5,-45,-22.5,0,22.5,45,67.5]
MERS=[0,60,120] if V!='fine' else [0,30,60,90,120,150]
def sdf(p):
    if V=='solid':
        return np.sqrt((p**2).sum(-1))-1.0
    g=p@Mi.T
    d=np.full(p.shape[:-1],9.0)
    for la in LATS:
        h=np.sin(np.radians(la)); d=np.minimum(d,torus_y(g,h,np.cos(np.radians(la)),TH))
    for a in MERS: d=np.minimum(d,torus_mer(g,np.radians(a),TH))
    return d
def ring_sdf(p):           # the orbit ring (variant 'orbit'): a thin flat torus, tilted
    g=p@(rotz(np.radians(-24))@rotx(np.radians(74)))
    q=np.sqrt(g[...,0]**2+g[...,2]**2)-1.5
    return np.sqrt(q*q+g[...,1]**2)-0.028
def env(d):                # studio: black room, big top softbox, two side strips, a low rim, faint floor
    x,y,z=d[...,0],d[...,1],d[...,2]
    az=np.arctan2(x,z); c=np.zeros(d.shape[:-1])
    c+=1.25*np.clip((y-0.55)/0.18,0,1)*np.clip((0.985-y)/0.05,0,1)              # top softbox with a dark centre
    c+=1.1*np.exp(-((az-1.15)/0.16)**2)*np.clip(1-np.abs(y-0.05)/0.75,0,1)      # right strip
    c+=0.9*np.exp(-((az+1.9)/0.22)**2)*np.clip(1-np.abs(y+0.1)/0.7,0,1)         # left back strip
    c+=0.55*np.exp(-((y+0.02)/0.035)**2)                                        # horizon line
    c+=0.16*np.clip(-y,0,1)**0.6                                                # floor bounce
    c+=0.05
    return c
S=N; ys,xs=np.mgrid[0:S,0:S]
u=(xs+0.5)/S*2-1; v=1-(ys+0.5)/S*2
ext=float(os.environ.get('EXT',1.22 if V!='orbit' else 1.72))
ro=np.stack([u*ext,v*ext,np.full_like(u,4.0)],-1).astype(np.float64)
rd=np.stack([u*0.10,v*0.10,-np.ones_like(u)],-1); rd/=np.linalg.norm(rd,axis=-1,keepdims=True)
def march(f,ro,rd,steps=90):
    t=np.zeros(ro.shape[:-1]); hit=np.zeros(ro.shape[:-1],bool); alive=np.ones(ro.shape[:-1],bool)
    for _ in range(steps):
        idx=np.where(alive)
        if len(idx[0])==0: break
        p=ro[idx]+rd[idx]*t[idx][:,None]; d=f(p)
        t[idx]+=d*0.9
        h=d<0.0015; far=t[idx]>8
        hit[idx[0][h],idx[1][h]]=True
        alive[idx[0][h|far],idx[1][h|far]]=False
    return t,hit
def normal(f,p):
    e=0.002; n=np.zeros_like(p)
    for i in range(3):
        o=np.zeros(3); o[i]=e; n[...,i]=f(p+o)-f(p-o)
    return n/np.linalg.norm(n,axis=-1,keepdims=True)
t,hit=march(sdf,ro,rd)
img=np.zeros((S,S,3)); a=np.zeros((S,S))
p=ro[hit]+rd[hit]*t[hit][:,None]; n=normal(sdf,p); d=rd[hit]
r=d-2*(d*n).sum(-1,keepdims=True)*n
lum=env(r)
fres=0.82+0.18*(1-np.clip(-(d*n).sum(-1),0,1))**5
lum=lum*fres
if V=='solid':             # etched lines on the solid sphere
    g=p@Mi.T; lat=np.degrees(np.arcsin(np.clip(g[...,1],-1,1))); lon=np.degrees(np.arctan2(g[...,0],g[...,2]))
    dl=np.abs((lat+15)%30-15); dm=np.abs((lon+15)%30-15)*np.cos(np.radians(lat))
    groove=np.minimum(dl,dm)<1.6
    lum=np.where(groove,lum*0.06,lum)
col=np.stack([lum*1.0,lum*1.0,lum*1.02],-1)
img[hit]=col; a[hit]=1
if V=='orbit':
    t2,hit2=march(ring_sdf,ro,rd,70)
    front=hit2&(~hit|(t2<t))
    p2=ro[front]+rd[front]*t2[front][:,None]; n2=normal(ring_sdf,p2); r2=rd[front]-2*(rd[front]*n2).sum(-1,keepdims=True)*n2
    img[front]=np.array([0.91,1.0,0.165])[None,:]*(0.55+0.6*np.clip(env(r2),0,1))[:,None]; a[front]=1
img=np.clip(img,0,1)**(1/1.9)
rgba=np.dstack([img,a]); rgba=(rgba*255).astype(np.uint8)
im=Image.fromarray(rgba,'RGBA').resize((S//2,S//2),Image.LANCZOS)
bg=Image.new('RGBA',im.size,(11,11,11,255)); bg.alpha_composite(im); bg.convert('RGB').save(OUT)
im.save(OUT.replace('.png','_alpha.png'))
