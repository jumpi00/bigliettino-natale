import numpy as np, json
from PIL import Image, ImageFilter
import potrace

K = 4  # sovracampionamento per curve più morbide
im = Image.open('ref/3.webp').convert('RGB')
a = np.asarray(im).astype(float)
forza = np.clip((a[...,0] - a[...,1] - 20) / 70, 0, 1)        # quanto "inchiostro" c'è
lab = np.load('lab.npy'); comp = (lab == 1)
# allarga un po' la maschera del componente per non perdere i bordi sfumati
cm = Image.fromarray((comp*255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5))
forza = forza * (np.asarray(cm) > 0)
H, W = forza.shape
big = Image.fromarray((forza*255).astype(np.uint8)).resize((W*K, H*K), Image.BICUBIC)
big = big.filter(ImageFilter.GaussianBlur(1.2))
M = np.asarray(big) > 120
M = np.load('M_uniforme.npy')   # linea a spessore costante (uniforma.py)
Mo = M[K//2::K, K//2::K]

def centro_col(x, y0, y1):
    col = Mo[y0:y1, x]; idx = np.where(col)[0] + y0; return float(idx.mean())
def centro_rig(y, x0, x1):
    r = Mo[y, x0:x1]; idx = np.where(r)[0] + x0; return float(idx.mean())

def traccia(x0, y0, x1, y1):
    """vettorializza il riquadro (coordinate originali) e ritorna il path in coordinate originali"""
    sub = M[int(y0*K):int(y1*K), int(x0*K):int(x1*K)]
    bm = potrace.Bitmap(~sub)
    path = bm.trace(turdsize=20, alphamax=1.0, opticurve=True, opttolerance=0.3)
    f = lambda p: f"{p.x/K + x0:.2f} {p.y/K + y0:.2f}"
    d = []
    for c in path:
        d.append("M" + f(c.start_point))
        for s in c.segments:
            if s.is_corner: d.append("L" + f(s.c) + "L" + f(s.end_point))
            else: d.append("C" + f(s.c1) + " " + f(s.c2) + " " + f(s.end_point))
        d.append("Z")
    return "".join(d)

S = 3  # sovrapposizione ai tagli
out = {"W": W, "H": H}
TOP = [102, 250, 430, 600]; BOT = [103, 253, 432, 602]
LEFT = [166, 354, 534, 704, 872]; RIGHT = [162, 347, 526, 694, 862]
TY = (0, 170); BY = (850, H); LX = (0, 140); RX = (590, W)

out["sopra"] = [{"d": traccia(TOP[i]-S, TY[0], TOP[i+1]+S, TY[1]),
                 "a": [TOP[i], centro_col(TOP[i], *TY)], "b": [TOP[i+1], centro_col(TOP[i+1], *TY)]} for i in range(3)]
out["sotto"] = [{"d": traccia(BOT[i]-S, BY[0], BOT[i+1]+S, BY[1]),
                 "a": [BOT[i], centro_col(BOT[i], *BY)], "b": [BOT[i+1], centro_col(BOT[i+1], *BY)]} for i in range(3)]
out["sx"] = [{"d": traccia(LX[0], LEFT[i]-S, LX[1], LEFT[i+1]+S),
              "a": [centro_rig(LEFT[i], *LX), LEFT[i]], "b": [centro_rig(LEFT[i+1], *LX), LEFT[i+1]]} for i in range(4)]
out["dx"] = [{"d": traccia(RX[0], RIGHT[i]-S, RX[1], RIGHT[i+1]+S),
              "a": [centro_rig(RIGHT[i], *RX), RIGHT[i]], "b": [centro_rig(RIGHT[i+1], *RX), RIGHT[i+1]]} for i in range(4)]
# angoli: punto verso il lato orizzontale (h) e verso il lato verticale (v)
out["angoli"] = {
  "ss": {"d": traccia(0, 0, TOP[0]+S, LEFT[0]+S), "h": [TOP[0], centro_col(TOP[0], *TY)], "v": [centro_rig(LEFT[0], *LX), LEFT[0]]},
  "sd": {"d": traccia(TOP[3]-S, 0, W, RIGHT[0]+S), "h": [TOP[3], centro_col(TOP[3], *TY)], "v": [centro_rig(RIGHT[0], *RX), RIGHT[0]]},
  "gs": {"d": traccia(0, LEFT[4]-S, BOT[0]+S, H), "h": [BOT[0], centro_col(BOT[0], *BY)], "v": [centro_rig(LEFT[4], *LX), LEFT[4]]},
  "gd": {"d": traccia(BOT[3]-S, RIGHT[4]-S, W, H), "h": [BOT[3], centro_col(BOT[3], *BY)], "v": [centro_rig(RIGHT[4], *RX), RIGHT[4]]},
}
js = "// Greca ricalcata dall'illustrazione originale (vettori generati da ricalca.py)\nwindow.GRECA_MANO = " + json.dumps(out, separators=(",", ":")) + ";\n"
open('greca-mano.js', 'w').write(js)
print(len(js))
# anteprima: tutto insieme nella posizione originale
svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}"><rect width="100%" height="100%" fill="#e9d9bf"/><g fill="#a8322d" fill-rule="evenodd">'
for k in ["sopra","sotto","sx","dx"]:
    for p in out[k]: svg += f'<path d="{p["d"]}"/>'
for p in out["angoli"].values(): svg += f'<path d="{p["d"]}"/>'
open('anteprima.svg','w').write(svg + '</g></svg>')
