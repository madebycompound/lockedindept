# Scan-language image treatments for Locked In Dept. content (from Josh's "Locked In Animation" Pinterest board):
#   solar: negative / solarised figure with a halo, cool tint, heavy grain
#   scan:  hard dithered portrait with scan lines
#   globe: a globe made of particles, drifting like smoke (frames for animation)
import numpy as np, sys
from PIL import Image, ImageFilter
rng=np.random.default_rng(7)
def load(p,w,h,pos=(.5,.5),zoom=1.0):
    im=Image.open(p).convert('L'); s=max(w/im.width,h/im.height)*zoom
    im=im.resize((int(im.width*s)+1,int(im.height*s)+1),Image.LANCZOS)
    x=int((im.width-w)*pos[0]); y=int((im.height-h)*pos[1]); return np.asarray(im.crop((x,y,x+w,y+h))).astype(np.float32)/255
def blur(a,r): return np.asarray(Image.fromarray((np.clip(a,0,1)*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))).astype(np.float32)/255
def tint(v):  # cool shadows, bone highlights
    lo=np.array([10,11,15])/255; hi=np.array([226,228,238])/255
    return lo+(hi-lo)*np.clip(v,0,1)[...,None]
def grain(rgb,amt=.11):
    n=rng.normal(0,amt,rgb.shape[:2]).astype(np.float32); n=n+blur(np.clip(n*2+.5,0,1),1.2)*.0
    return np.clip(rgb+n[...,None],0,1)
def save(rgb,p): Image.fromarray((np.clip(rgb,0,1)*255).astype(np.uint8)).save(p,quality=93)
def solar(src,out,w=1080,h=1350,pos=(.5,.5),zoom=1.0):
    g=load(src,w,h,pos,zoom); g=(g-g.min())/(g.max()-g.min()+1e-6)
    v=1-np.abs(2*g-1)                     # solarise: mid-tones go bright, both ends go dark
    v=.55*v+.45*(1-g)                     # lean toward a negative
    edge=np.abs(g-blur(g,6))*3.2          # edges light up
    v=np.clip(v*.8+edge,0,1)
    v=np.clip(v+blur(v**2,26)*.75,0,1)    # halo
    v=np.clip((v-.12)*1.25,0,1)**1.15
    yy,xx=np.mgrid[0:h,0:w]; vig=1-.55*(((xx-w/2)/(w*.75))**2+((yy-h/2)/(h*.75))**2)
    save(grain(tint(v*vig),.10),out)
def scan(src,out,w=1080,h=1350,pos=(.5,.5),zoom=1.0):
    g=load(src,w,h,pos,zoom); g=np.clip((g-.08)*1.9,0,1)
    cell=4; gs=np.asarray(Image.fromarray((g*255).astype(np.uint8)).resize((w//cell,h//cell),Image.BILINEAR)).astype(np.float32)/255
    bayer=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16+1/32
    t=np.tile(bayer,(gs.shape[0]//4+1,gs.shape[1]//4+1))[:gs.shape[0],:gs.shape[1]]
    d=(gs>t).astype(np.float32)
    v=np.asarray(Image.fromarray((d*255).astype(np.uint8)).resize((w,h),Image.NEAREST)).astype(np.float32)/255
    v=v*.82+blur(v,10)*.35
    yy=np.arange(h)[:,None]; v=v*(.86+.14*((yy//3)%2))        # scan lines
    save(grain(tint(np.clip(v,0,1)),.07),out)
def globe_points(n_line=2600,n_dust=26000):
    P=[]
    for la in range(-75,76,15):
        t=rng.uniform(0,2*np.pi,n_line); c=np.cos(np.radians(la)); P.append(np.stack([c*np.sin(t),np.full_like(t,np.sin(np.radians(la))),c*np.cos(t)],-1))
    for lo in range(0,180,15):
        t=rng.uniform(0,2*np.pi,n_line); a=np.radians(lo); P.append(np.stack([np.cos(t)*np.sin(a),np.sin(t),np.cos(t)*np.cos(a)],-1))
    d=rng.normal(size=(n_dust,3)); d/=np.linalg.norm(d,axis=1,keepdims=True); P.append(d)
    P=np.concatenate(P); seed=rng.uniform(0,1,(len(P),3)); return P,seed
def globe_frame(P,seed,t,w=1080,h=1350,cx=540,cy=560,R=390):
    # smoke: each particle is pushed off the surface by a slow field; a band of the globe is always dissolving
    f=np.sin(P[:,0]*2.3+t*.9+seed[:,0]*.6)*np.sin(P[:,1]*3.1-t*.7)+np.sin(P[:,2]*2.7+t*.5+P[:,0]*1.9)
    lift=np.clip(f-0.55,0,None)**1.6*(.5+seed[:,1])*0.9
    drift=np.stack([np.sin(P[:,1]*4+t+seed[:,2]*6.28),np.cos(P[:,0]*3-t*.8),np.sin(P[:,2]*5+t*.6)],-1)
    Q=P*(1+lift[:,None])+drift*lift[:,None]*.55
    a=t*.35; ca,sa=np.cos(a),np.sin(a); x=Q[:,0]*ca+Q[:,2]*sa; z=-Q[:,0]*sa+Q[:,2]*ca; y=Q[:,1]
    tl=np.radians(22); y,z=y*np.cos(tl)-z*np.sin(tl), y*np.sin(tl)+z*np.cos(tl)
    tz=np.radians(-18); x,y=x*np.cos(tz)-y*np.sin(tz), x*np.sin(tz)+y*np.cos(tz)
    px=cx+R*x; py=cy-R*y; wgt=(.35+.65*(z+1.6)/2.6)*(1/(1+lift*2.5))
    H,_,_=np.histogram2d(py,px,bins=[h,w],range=[[0,h],[0,w]],weights=wgt)
    v=np.clip(H*.34,0,1); v=np.clip(v+blur(v,1.3)*1.6+blur(v,9)*1.1+blur(v,40)*.9,0,1)**.85
    return v
if __name__=='__main__':
    m=sys.argv[1]
    if m=='stills':
        I='/home/claude/lockedindept-repo/img/'
        solar(I+'orange-motion.jpg','fx/solar_run.jpg',pos=(.5,.45))
        solar(I+'red-exit.jpg','fx/solar_exit.jpg',pos=(.5,.5))
        solar(I+'josh-pearson-2.jpg','fx/solar_josh.jpg',pos=(.62,.62),zoom=1.5)
        scan(I+'josh-pearson-2.jpg','fx/scan_josh.jpg',pos=(.62,.6),zoom=1.7)
        P,s=globe_points(); save(grain(tint(globe_frame(P,s,2.0)),.09),'fx/pglobe.jpg')
    elif m=='globe':
        out=sys.argv[2]; n=int(sys.argv[3]); P,s=globe_points()
        for i in range(n):
            v=globe_frame(P,s,i/30*1.0); Image.fromarray((tint(v)*255).astype(np.uint8)).save(f'{out}/f{i:04d}.jpg',quality=92)
