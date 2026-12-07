# Aggiunge a greca-mano.js la posizione degli ornamenti (stelle, alberelli) di ogni pezzo: "o": [[x, y, r], ...]
import numpy as np, json, re, sys
from scipy import ndimage as ndi
K = 4
M = np.load('M_uniforme.npy')
def apri(m, r):
    e = ndi.distance_transform_edt(m) > r
    return ndi.distance_transform_edt(~e) <= r
O = apri(M, 5.5 * K)
lab, n = ndi.label(O)
orn = []
for i, sl in enumerate(ndi.find_objects(lab), 1):
    area = (lab[sl] == i).sum() / K / K
    if area < 60: continue
    ys, xs = np.where(lab[sl] == i)
    cy = (ys.mean() + sl[0].start) / K; cx = (xs.mean() + sl[1].start) / K
    h = (sl[0].stop - sl[0].start) / K; w = (sl[1].stop - sl[1].start) / K
    orn.append([round(cx, 1), round(cy, 1), round(max(w, h) * 0.75, 1)])
print(len(orn), 'ornamenti')
src = open(sys.argv[1]).read()
G = json.loads(re.search(r'window\.GRECA_MANO = (\{.*\});', src, re.S).group(1))
TOP=[102,250,430,600]; BOT=[103,253,432,602]; LEFT=[166,354,534,704,872]; RIGHT=[162,347,526,694,862]
W, H = G['W'], G['H']
box = lambda x0,y0,x1,y1: [o for o in orn if x0 <= o[0] < x1 and y0 <= o[1] < y1]
for i,u in enumerate(G['sopra']): u['o'] = box(TOP[i], 0, TOP[i+1], 170)
for i,u in enumerate(G['sotto']): u['o'] = box(BOT[i], 850, BOT[i+1], H)
for i,u in enumerate(G['sx']): u['o'] = box(0, LEFT[i], 140, LEFT[i+1])
for i,u in enumerate(G['dx']): u['o'] = box(590, RIGHT[i], W, RIGHT[i+1])
A = G['angoli']
A['ss']['o'] = box(0, 0, TOP[0], LEFT[0]); A['sd']['o'] = box(TOP[3], 0, W, RIGHT[0])
A['gs']['o'] = box(0, LEFT[4], BOT[0], H); A['gd']['o'] = box(BOT[3], RIGHT[4], W, H)
tot = sum(len(u['o']) for k in ['sopra','sotto','sx','dx'] for u in G[k]) + sum(len(a['o']) for a in A.values())
print('assegnati', tot, {k: [len(u['o']) for u in G[k]] for k in ['sopra','sotto','sx','dx']}, {k: len(a['o']) for k, a in A.items()})
js = "// Greca ricalcata dall'illustrazione originale (vettori generati da ricalca.py, ornamenti da ornamenti.py)\nwindow.GRECA_MANO = " + json.dumps(G, separators=(",", ":")) + ";\n"
open(sys.argv[1], 'w').write(js)
