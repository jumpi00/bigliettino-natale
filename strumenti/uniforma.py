import numpy as np
from PIL import Image, ImageFilter, ImageDraw
from scipy import ndimage as ndi
from skimage.morphology import skeletonize
K=4
im = np.asarray(Image.open('ref/3.webp').convert('RGB')).astype(float)
forza = np.clip((im[...,0]-im[...,1]-20)/70,0,1)
comp = np.load('lab.npy')==1
cm = Image.fromarray((comp*255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5))
forza = forza*(np.asarray(cm)>0)
H,W = forza.shape
big = Image.fromarray((forza*255).astype(np.uint8)).resize((W*K,H*K), Image.BICUBIC).filter(ImageFilter.GaussianBlur(1.2))
M = np.asarray(big)>120
def apri(m, r):
    e = ndi.distance_transform_edt(m) > r
    return ndi.distance_transform_edt(~e) <= r
O = apri(M, 5.5*K)
dO = ndi.distance_transform_edt(~O)
# linea = componenti sottili lunghe (fuori dalla zona larga degli ornamenti)
T = M & (dO > 2.5*K)
lab, n = ndi.label(T)
sz = ndi.sum(T, lab, range(1,n+1))
ids = [i+1 for i,s in enumerate(sz) if s > 900*K*K/4]
S0 = np.isin(lab, ids)
# riporta dentro la linea fino al bordo del nucleo (stessa componente)
Sfull = M & ~O & (ndi.distance_transform_edt(~S0) <= 3*K)
Sm = ndi.gaussian_filter(Sfull.astype(float), 2*K) > 0.5
sk = skeletonize(Sm)
# estendi le estremità dello scheletro lungo la tangente, dentro gli ornamenti
nb = ndi.convolve(sk.astype(int), np.ones((3,3),int), mode='constant') - 1
ends = np.argwhere(sk & (nb == 1))
pts = np.argwhere(sk)
canvas = Image.fromarray((sk*255).astype(np.uint8)); dr = ImageDraw.Draw(canvas)
for y,x in ends:
    d2 = ((pts - [y,x])**2).sum(1)
    near = pts[(d2 < (12*K)**2)]
    c = near.mean(0); v = np.array([y,x]) - c; L = np.hypot(*v)
    if L < 1: continue
    v /= L
    e = np.array([y,x]) + v*7*K
    dr.line([(x,y),(e[1],e[0])], fill=255, width=1)
sk2 = np.asarray(canvas) > 0
R = 3.3*K
U = ndi.distance_transform_edt(~sk2) <= R
U &= ~(O & False)
resto = M & ~Sfull
nuovo = resto | U
nuovo = np.asarray(Image.fromarray((nuovo*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.0))) > 127
np.save('M_uniforme.npy', nuovo)
Image.fromarray(((~nuovo)*255).astype(np.uint8)).crop((100*4,20*4,400*4,130*4)).resize((900,330)).save('zoom.png')
Image.fromarray(((~nuovo)*255).astype(np.uint8)).resize((W,H), Image.LANCZOS).save('uniforme.png')
print('ok', len(ends))
