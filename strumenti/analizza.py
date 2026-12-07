import numpy as np
from PIL import Image
from collections import deque
im = np.asarray(Image.open('ref/3.webp').convert('RGB')).astype(int)
r,g,b = im[...,0], im[...,1], im[...,2]
ink = (r - g > 45) & (r - b > 35)
H,W = ink.shape
print(W,H, ink.sum(), 'bg', im[5,5], 'ink sample', im[im.shape[0]//2, 30:80][ink[H//2,30:80]][:3])
lab = np.zeros(ink.shape, int); n=0; sizes={}
for y in range(H):
  for x in range(W):
    if ink[y,x] and not lab[y,x]:
      n+=1; q=deque([(y,x)]); lab[y,x]=n; c=0; bb=[y,x,y,x]
      while q:
        cy,cx=q.popleft(); c+=1
        bb=[min(bb[0],cy),min(bb[1],cx),max(bb[2],cy),max(bb[3],cx)]
        for dy in (-1,0,1):
          for dx in (-1,0,1):
            ny,nx=cy+dy,cx+dx
            if 0<=ny<H and 0<=nx<W and ink[ny,nx] and not lab[ny,nx]:
              lab[ny,nx]=n; q.append((ny,nx))
      sizes[n]=(c,bb)
big = sorted(sizes.items(), key=lambda kv:-kv[1][0])[:12]
for k,(c,bb) in big: print(k,c,bb)
np.save('lab.npy', lab); np.save('ink.npy', ink)
