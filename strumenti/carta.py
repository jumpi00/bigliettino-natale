# Texture cartoncino ripetibile (grigio medio, da usare in soft-light/multiply)
from PIL import Image, ImageDraw
import numpy as np, sys
from scipy import ndimage as ndi
rng=np.random.default_rng(7); N=512
g = ndi.gaussian_filter(rng.normal(0,1,(N,N)), 0.6, mode='wrap'); g/=g.std()
m = ndi.gaussian_filter(rng.normal(0,1,(N,N)), 30, mode='wrap'); m/=m.std()
fib = np.zeros((N,N))
for segno in (1,-1):
    im = Image.new('L',(N,N),0); d=ImageDraw.Draw(im)
    for _ in range(1400):
        x,y=rng.uniform(0,N,2); L=rng.uniform(5,30); a=rng.uniform(0,np.pi); pts=[]
        for t in np.linspace(0,1,7):
            a+=rng.normal(0,.3); pts.append((x+np.cos(a)*L*t, y+np.sin(a)*L*t))
        v=int(rng.uniform(80,255))
        for ox in (-N,0,N):
            for oy in (-N,0,N):
                d.line([(px+ox,py+oy) for px,py in pts], fill=v, width=1)
    fib += segno*ndi.gaussian_filter(np.asarray(im).astype(float)/255, .45, mode='wrap')
t = 0.8*g + 0.22*m + 1.5*fib
t = (t - t.mean())/t.std()
img = np.clip(128 + t*22, 0, 255).astype(np.uint8)
Image.fromarray(img,'L').save(sys.argv[1], optimize=True)
for nome,col,k in [('rosso',(164,43,40),.8),('crema',(244,234,216),1.0)]:
    base=np.ones((N,N,3))*np.array(col)/255; tt=img[...,None]/255
    out=np.where(tt<.5, base-(1-2*tt)*base*(1-base), base+(2*tt-1)*(np.sqrt(base)-base))
    if nome=='crema': out = base*(0.86+0.28*tt)   # multiply-ish più visibile sul chiaro
    out = base + (out-base)*k
    Image.fromarray((np.clip(out,0,1)*255).astype(np.uint8)).crop((0,0,300,300)).resize((600,600),Image.NEAREST).save(f'carta_{nome}.png')
