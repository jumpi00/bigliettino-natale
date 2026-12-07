# Scontorna le foto prodotto con fondo bianco: toglie il bianco collegato ai bordi (alpha morbido)
import sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
for src, out in zip(sys.argv[1::2], sys.argv[2::2]):
    a = np.asarray(Image.open(src).convert('RGB')).astype(float)
    dist = 255 - a.min(2)                       # quanto si allontana dal bianco
    quasi = dist < 14
    lab, n = ndi.label(quasi)
    bordo = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    fondo = np.isin(lab, list(bordo))
    # alpha: 0 nel fondo, sale dolcemente nei primi pixel del soggetto
    d = ndi.distance_transform_edt(~fondo)
    alpha = np.clip(d / 1.6, 0, 1)
    rgba = np.dstack([a, alpha * 255]).astype(np.uint8)
    Image.fromarray(rgba, 'RGBA').save(out, quality=90, method=6)
    print(out, fondo.mean().round(3))
