#!/usr/bin/env python3
"""Typo Hunters: how src/typo/hand.json was made, the small neural net that reads his handwritten letters (src/typo/js/hand.js).

  glyphs   the letters a-z A-Z of about 110 free handwriting and school fonts (npm packages @fontsource/<name>, 1 or 2 weights
           each) are drawn and thinned to a pen line
  data     every line is slanted, stretched, bent and shaken anew each time, drawn 28 x 28 with a pen of another thickness, and
           mixed with pictures that are not one letter (two letters side by side, a piece of a letter)
  train    5x5x16, 3x3x32, 3x3x48, 96, 27 (a-z, small and big together, and «not one letter»); 3,000 steps of 256, 7 minutes
  export   8-bit weights
On ten fonts it never saw it reads 97% of the letters. The four parts below ran as four files, one after the other.

needs: pip install jax scikit-image pillow fonttools brotli; and the fonts under node_modules/@fontsource
"""

# ==================== glyphs.py ====================
# every font: outline of a-z A-Z -> thin centre line -> points. Saves glyphs.npz: pts (n,160,2) in a unit box, lab, font, up
import glob, io, os, sys, re
import numpy as np
from multiprocessing import Pool
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont
from skimage.morphology import skeletonize
CH='abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'
N=160
def one(path):
    fam=path.split('/@fontsource/')[1].split('/')[0]
    f=TTFont(path); f.flavor=None; b=io.BytesIO(); f.save(b); b.seek(0)
    font=ImageFont.truetype(b,150); out=[]
    cmap=f.getBestCmap()
    for c in CH:
        if ord(c) not in cmap: continue
        im=Image.new('L',(420,420),0); ImageDraw.Draw(im).text((130,90),c,font=font,fill=255)
        a=np.array(im)>110
        if a.sum()<60: continue
        ys,xs=np.nonzero(a)
        if xs.min()<3 or ys.min()<3 or xs.max()>416 or ys.max()>416: continue
        sk=skeletonize(a); y,x=np.nonzero(sk)
        if len(x)<8: continue
        p=np.stack([x,y],1).astype(np.float32)
        # farthest-ish sampling: order by a walk so that points spread evenly
        idx=np.linspace(0,len(p)-1,N).astype(int) if len(p)>=N else np.random.default_rng(0).integers(0,len(p),N)
        if len(p)>N:
            rng=np.random.default_rng(1); sel=[int(rng.integers(len(p)))]; d=((p-p[sel[0]])**2).sum(1)
            for _ in range(N-1): k=int(d.argmax()); sel.append(k); d=np.minimum(d,((p-p[k])**2).sum(1))
            idx=np.array(sel)
        q=p[idx]; lo=p.min(0); size=(p.max(0)-lo)
        out.append(((q-lo),size,c,fam))
    return out
if __name__=='__main__':
    files=[]
    for d in sorted(glob.glob('node_modules/@fontsource/*')):
        fs=[x for x in glob.glob(d+'/files/*-latin-*-normal.woff2') if '-latin-ext-' not in x]
        w=sorted(fs,key=lambda x:int(re.search(r'-(\d+)-normal',x).group(1)))
        pick=[w[0],w[-1]] if len(w)>1 else w
        files+=pick
    with Pool(4) as p: res=[g for r in p.imap_unordered(one,files,chunksize=2) for g in r]
    P=np.stack([r[0] for r in res]); Z=np.stack([r[1] for r in res]); L=np.array([r[2] for r in res]); F=np.array([r[3] for r in res])
    np.savez_compressed('glyphs.npz',pts=P,size=Z,ch=L,fam=F)
    print(len(files),'font files',P.shape,len(set(F)),'families');


# ==================== data.py ====================
import numpy as np
D=np.load('glyphs.npz'); P=D['pts']; Z=D['size']; CH=D['ch']; FAM=D['fam']
# letters we must not learn from: a bare bar for a capital I is an l; fonts whose lower case is drawn as capitals
bar=(Z[:,0]/np.maximum(Z[:,1],1))<0.22
keep=~((CH=='I')&bar)
CAPS=set('cabin-sketch rock-salt walter-turncoat sue-ellen-francisco'.split())
LOWCAPS={'walter-turncoat','rock-salt'}
keep&=~(np.isin(FAM,list(LOWCAPS))&np.char.islower(CH))
P,Z,CH,FAM=P[keep],Z[keep],CH[keep],FAM[keep]
LAB=np.array([ord(c.lower())-97 for c in CH])
HOLD=np.isin(FAM,['patrick-hand','kalam','edu-sa-beginner','gochi-hand','coming-soon','hi-melody','short-stack','sriracha','the-girl-next-door','gaegu'])
S=28; IN=22.0
gy,gx=np.mgrid[0:S,0:S].astype(np.float32); GR=np.stack([gx.ravel(),gy.ravel()],1)
def warp(p,rng,n):
    """n random hands: p (n,N,2) roughly in a unit box -> bent, slanted, stretched, wobbly"""
    a=rng.normal(0,0.13,n); sh=rng.normal(0,0.16,n); sx=np.exp(rng.normal(0,0.17,n)); sy=np.exp(rng.normal(0,0.10,n))
    c,s=np.cos(a),np.sin(a)
    x,y=p[...,0]-.5,p[...,1]-.5
    x=x*sx[:,None]; y=y*sy[:,None]; x=x+y*sh[:,None]
    q=np.stack([x*c[:,None]-y*s[:,None],x*s[:,None]+y*c[:,None]],-1)
    for f,amp in ((1.2,.05),(2.5,.028),(5,.012)):
        k=rng.normal(0,f*2.2,(n,2,2)).astype(np.float32); ph=rng.uniform(0,6.28,(n,2,1)).astype(np.float32); am=np.abs(rng.normal(0,amp,(n,2,1)))
        q=q+(np.sin(np.einsum('nck,nik->nci',k,q)+ph)*am).transpose(0,2,1)
    return q.astype(np.float32)
def fit(q):
    lo=q.min(1,keepdims=True); hi=q.max(1,keepdims=True); d=(hi-lo).max(2,keepdims=True); d=np.maximum(d,1e-3)
    return (q-(lo+hi)/2)/d*IN+(S-1)/2
def draw(q,r):
    """distance of every pixel to the nearest pen point -> soft line of radius r"""
    out=np.empty((len(q),S*S),np.float32); 
    for i in range(0,len(q),256):
        b=q[i:i+256]; d=((GR[None,:,None,:]-b[:,None,:,:])**2).sum(-1).min(2)**.5
        out[i:i+256]=np.clip(r[i:i+256,None]+.5-d,0,1)
    return out.reshape(-1,S,S)
def batch(rng,n,pool,junk=.13,raw=False):
    """n pictures with labels 0..25, and 26 for things that are not one letter"""
    w=np.where(np.char.islower(CH[pool]),1.0,0.42); idx=rng.choice(pool,n,p=w/w.sum())
    unit=P[idx]/np.maximum(Z[idx].max(1),1)[:,None,None]
    off=(1-(Z[idx]/np.maximum(Z[idx].max(1),1)[:,None]))/2
    q=warp(unit+off[:,None,:],rng,n); lab=LAB[idx].copy()
    m=rng.random(n)<junk; k=int(m.sum())
    if k:
        j=np.nonzero(m)[0]; o=rng.choice(pool,k,p=w/w.sum()); u2=P[o]/np.maximum(Z[idx][j].max(1),Z[o].max(1))[:,None,None]
        b=warp(u2,rng,k); a=q[j]; kind=rng.random(k)
        for t in range(k):
            if kind[t]<.72:    # two letters side by side
                A,B=a[t],b[t]; B=B-[B[:,0].min(),0]+[A[:,0].max()+rng.uniform(.02,.25),0]; B[:,1]+=A[:,1].max()-B[:,1].max()
                pts=np.concatenate([A[::2],B[::2]])
            else:              # a piece of a letter
                A=a[t]; ax=rng.integers(2); cut=np.quantile(A[:,ax],rng.uniform(.3,.55)); A=A[A[:,ax]<cut] if rng.random()<.5 else A[A[:,ax]>cut]
                if len(A)<6: A=a[t][:20]
                pts=A[rng.integers(0,len(A),160)]
                if CH[idx[j[t]]] in 'lLiIjJvVwWcCoOrRnNuUtTxXmMhHkKyYeEFfdDbB' and rng.random()<.75: continue  # half of these can be another letter
            q[j[t]]=pts[:160]; lab[j[t]]=26
    r=rng.uniform(.75,1.5,n).astype(np.float32)
    return (fit(q),r,lab) if raw else (draw(fit(q),r),lab)


# ==================== train.py <steps> ====================
import sys,time,numpy as np,jax,jax.numpy as jnp,data
from functools import partial
STEPS=int(sys.argv[1]); BS=256; key=jax.random.PRNGKey(0); rng=np.random.default_rng(int(time.time()))
GR=jnp.array(data.GR); S=data.S
def raster(q,r):
    d=jnp.sqrt(((GR[None,:,None,:]-q[:,None,:,:])**2).sum(-1).min(2)+1e-9)
    return jnp.clip(r[:,None]+.5-d,0,1).reshape(-1,S,S,1)
def init(key):
    k=jax.random.split(key,5); he=lambda k,sh,f: jax.random.normal(k,sh)*np.sqrt(2/f)
    return dict(c1=he(k[0],(5,5,1,16),25),b1=jnp.zeros(16),c2=he(k[1],(3,3,16,32),144),b2=jnp.zeros(32),c3=he(k[2],(3,3,32,48),288),b3=jnp.zeros(48),
                d1=he(k[3],(4*4*48,96),768),e1=jnp.zeros(96),d2=he(k[4],(96,27),96)*.5,e2=jnp.zeros(27))
def net(p,x,drop=None):
    cv=lambda x,w,s: jax.lax.conv_general_dilated(x,w,(s,s),'SAME',dimension_numbers=('NHWC','HWIO','NHWC'))
    x=jax.nn.relu(cv(x,p['c1'],2)+p['b1']); x=jax.nn.relu(cv(x,p['c2'],1)+p['b2'])
    x=jax.lax.reduce_window(x,-jnp.inf,jax.lax.max,(1,2,2,1),(1,2,2,1),'SAME'); x=jax.nn.relu(cv(x,p['c3'],1)+p['b3'])
    x=jax.lax.reduce_window(x,-jnp.inf,jax.lax.max,(1,2,2,1),(1,2,2,1),'SAME').reshape(len(x),-1)
    if drop is not None: x=x*jax.random.bernoulli(drop,.8,x.shape)/.8
    x=jax.nn.relu(x@p['d1']+p['e1'])
    if drop is not None: x=x*jax.random.bernoulli(jax.random.split(drop)[0],.7,x.shape)/.7
    return x@p['d2']+p['e2']
def loss(p,q,r,y,k):
    lp=jax.nn.log_softmax(net(p,raster(q,r),k)); t=jax.nn.one_hot(y,27)*.95+.05/27
    return -(t*lp).sum(1).mean()
@jax.jit
def step(p,m,v,i,q,r,y,k,lr):
    l,g=jax.value_and_grad(loss)(p,q,r,y,k)
    m=jax.tree.map(lambda a,b:.9*a+.1*b,m,g); v=jax.tree.map(lambda a,b:.999*a+.001*b*b,v,g)
    p=jax.tree.map(lambda a,mm,vv:a-lr*(mm/(1-.9**i)/(jnp.sqrt(vv/(1-.999**i))+1e-8)+1e-4*a),p,m,v)
    return p,m,v,l
logits=jax.jit(lambda p,q,r: net(p,raster(q,r)))
# data.batch without the drawing
def points(rng,n,pool,junk=.13):
    return data.batch(rng,n,pool,junk,raw=True)
tr=np.nonzero(~data.HOLD)[0]; te=np.nonzero(data.HOLD)[0]
rt=np.random.default_rng(5); T=[points(rt,512,te,0) for _ in range(8)]; TJ=[points(rt,512,te,.13) for _ in range(4)]
def acc(p,sets): return np.mean(np.concatenate([np.asarray(logits(p,q,r)).argmax(1)==y for q,r,y in sets]))
p=init(key); 
if len(sys.argv)>2: p=dict(np.load(sys.argv[2])); p={k:jnp.array(v) for k,v in p.items()}
m=jax.tree.map(jnp.zeros_like,p); v=jax.tree.map(jnp.zeros_like,p); t0=time.time()
from concurrent.futures import ThreadPoolExecutor
pool=ThreadPoolExecutor(2); q_=[pool.submit(points,np.random.default_rng(rng.integers(1<<40)),BS,tr) for _ in range(6)]
base=.0016 if len(sys.argv)<=2 else .0006
for i in range(1,STEPS+1):
    f=q_.pop(0); q_.append(pool.submit(points,np.random.default_rng(rng.integers(1<<40)),BS,tr)); q,r,y=f.result()
    lr=base*min(1,i/100)*(.5+.5*np.cos(np.pi*i/STEPS))+1e-5; key,k=jax.random.split(key)
    p,m,v,l=step(p,m,v,i,q,r,y,k,lr)
    if i%200==0 or i==STEPS:
        print(i,f'loss {float(l):.3f} unseen hands: letters {acc(p,T):.4f} with junk {acc(p,TJ):.4f} {time.time()-t0:.0f}s',flush=True)
        np.savez('net.npz',**{k:np.asarray(x) for k,x in p.items()})


# ==================== export.py ====================
import numpy as np, json, base64
P=dict(np.load('net.npz')); out={}; blob=b''
for k in ('c1','b1','c2','b2','c3','b3','d1','e1','d2','e2'):
    v=P[k]
    if v.ndim>1:
        sc=float(np.abs(v).max()/127); q=np.clip(np.round(v/sc),-127,127).astype(np.int8); out[k]=[list(v.shape),round(sc,8),len(blob)]; blob+=q.tobytes()
    else: out[k]=[list(v.shape),[round(float(x),4) for x in v]]
json.dump({'k':out,'d':base64.b64encode(blob).decode()},open('/home/user/Rakan/src/typo/hand.json','w'),separators=(',',':'))
print(len(blob))
