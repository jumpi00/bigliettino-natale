// ─────────────────────────────────────────────────────────────
//  Effetti su canvas: coriandoli, scintille, luccichii, neve,
//  tasselli e "polvere di stelle". Un solo canvas a tutto schermo.
// ─────────────────────────────────────────────────────────────
window.Effetti = (() => {
  const ridotto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const CARTA = ["#a8322d", "#d9a441", "#f4ead8", "#2f5e43", "#c4453a", "#ecc76e"];
  const ORO = ["#e8b24a", "#cf9530", "#f2c867", "#b8862a", "#f7dc8f"];

  let tela, ctx, W = 0, H = 0, inCorso = false;
  const P = [];          // particelle
  const fonti = [];      // emettitori continui (es. nevicata): funzioni (dt) => bool

  function monta(canvas) { tela = canvas; ctx = canvas.getContext("2d"); }

  function prepara() {
    if (inCorso) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    tela.width = W * dpr; tela.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  const forza = () => Math.max(W, H) / 55;
  const scegli = (a) => a[(Math.random() * a.length) | 0];

  // ── coriandoli di carta (nastrini, tondi e stelline) ──
  function coriandoli(ox, oy, n, opz = {}) {
    if (ridotto) return;
    prepara();
    const F = forza() * (opz.forza || 1);
    for (let k = 0; k < n; k++) {
      let ang = Math.random() * Math.PI * 2;
      if (opz.verso === "basso") ang = Math.PI / 2 + (Math.random() - 0.5) * 2.4;
      if (opz.angolo != null) ang = opz.angolo + (Math.random() - 0.5) * (opz.apertura || 0.9);
      const v = F * (0.4 + Math.random() * 1.1);
      const r = Math.random();
      const tipo = r < 0.2 ? "tondo" : r < 0.42 ? "stella" : "nastro";
      P.push({
        tipo, colore: scegli(opz.colori || CARTA),
        x: ox, y: oy,
        w: tipo === "tondo" ? 2.5 + Math.random() * 2.5 : tipo === "stella" ? 5 + Math.random() * 3 : 4 + Math.random() * 5,
        h: 9 + Math.random() * 7,
        vx: Math.cos(ang) * v,
        vy: Math.sin(ang) * v - (opz.verso === "basso" ? 0 : F * 0.5),
        a: Math.random() * Math.PI, va: (Math.random() - 0.5) * 0.35,
        f: Math.random() * Math.PI * 2, vf: 0.08 + Math.random() * 0.14,
        vita: 1, consumo: 0.0055
      });
    }
    avvia();
  }

  // ── scintille: scie dorate veloci e brevi (gli "scoppiettii") ──
  function scintille(ox, oy, n, opz = {}) {
    if (ridotto) return;
    prepara();
    const F = forza() * (opz.forza || 1);
    for (let k = 0; k < n; k++) {
      let ang = Math.random() * Math.PI * 2;
      if (opz.angolo != null) ang = opz.angolo + (Math.random() - 0.5) * (opz.apertura || 1);
      const v = F * (0.5 + Math.random() * 1.3);
      P.push({
        tipo: "scintilla", colore: scegli(ORO),
        x: ox + (Math.random() - 0.5) * (opz.larghezza || 0),
        y: oy + (Math.random() - 0.5) * (opz.altezza || 0),
        vx: Math.cos(ang) * v, vy: Math.sin(ang) * v,
        spessore: 1.2 + Math.random() * 1.2,
        vita: 1, consumo: 0.022 + Math.random() * 0.02
      });
    }
    // qualche luccichio che resta un attimo dove è esploso
    luccichii(Math.round(n / 6), { x: ox, y: oy, r: F * 9 });
    avvia();
  }

  // ── luccichii: stelline a quattro punte che pulsano ──
  function luccichii(n, zona = {}) {
    if (ridotto) return;
    prepara();
    for (let k = 0; k < n; k++) {
      let x, y;
      if (zona.r != null) {
        const a = Math.random() * Math.PI * 2, d = Math.sqrt(Math.random()) * zona.r;
        x = zona.x + Math.cos(a) * d; y = zona.y + Math.sin(a) * d;
      } else {
        x = (zona.x ?? 0) + Math.random() * (zona.w ?? W);
        y = (zona.y ?? 0) + Math.random() * (zona.h ?? H);
      }
      P.push({
        tipo: "luccichio", colore: scegli(ORO),
        x, y, vx: (Math.random() - 0.5) * 0.3, vy: -0.15 - Math.random() * 0.3,
        r: 3 + Math.random() * 5, t: Math.random() * -40,
        vita: 1, consumo: 0.012 + Math.random() * 0.01
      });
    }
    avvia();
  }

  // ── neve: fiocchi tondi e piccoli asterischi disegnati ──
  function fiocco(x, y, vento = 0, spinta = 0) {
    const grande = Math.random() < 0.22;
    P.push({
      tipo: "fiocco", x, y,
      r: grande ? 3.5 + Math.random() * 2.5 : 1.2 + Math.random() * 2.2,
      stella: grande,
      vx: vento + (Math.random() - 0.5) * 0.6, vy: 0.6 + Math.random() * 1.1 + spinta,
      a: Math.random() * 6, va: (Math.random() - 0.5) * 0.04,
      f: Math.random() * 6.28, vf: 0.02 + Math.random() * 0.03,
      vita: 1, consumo: 0
    });
  }
  function neve(n, opz = {}) {
    if (ridotto) return;
    prepara();
    for (let k = 0; k < n; k++) {
      if (opz.raffica) {
        // raffica che entra dall'alto e da sinistra
        const daSx = Math.random() < 0.5;
        fiocco(daSx ? -20 - Math.random() * W * 0.6 : Math.random() * W * 1.2 - W * 0.2,
          daSx ? Math.random() * H : -20 - Math.random() * H * 0.5,
          6 + Math.random() * 9, 3 + Math.random() * 4);
      } else {
        fiocco(Math.random() * W, opz.ovunque ? Math.random() * H : -10 - Math.random() * 40);
      }
    }
    avvia();
  }
  function nevicata(frequenza = 0.35) {
    if (ridotto) return () => {};
    prepara();
    let attiva = true, acc = 0;
    fonti.push((dt) => {
      acc += frequenza * dt;
      while (acc >= 1) { fiocco(Math.random() * W, -10); acc--; }
      return attiva;
    });
    neve(Math.round(W / 14), { ovunque: true });
    return () => { attiva = false; };
  }
  // fa finire dolcemente la neve già caduta
  function scioglieNeve() { for (const p of P) if (p.tipo === "fiocco") p.consumo = 0.008 + Math.random() * 0.01; }

  // ── fotografa la copertina su un canvas (rosso pieno + illustrazione) ──
  function cattura(img, fondo) {
    prepara();
    const r = img.getBoundingClientRect();
    const c = document.createElement("canvas");
    c.width = W; c.height = H;
    const s = c.getContext("2d");
    s.fillStyle = fondo;
    s.fillRect(0, 0, W, H);
    s.drawImage(img, r.left, r.top, r.width, r.height);
    return c;
  }

  // ── tasselli: la copertina esplode in quadrati ──
  function tasselli(src, ox, oy) {
    prepara();
    const lato = Math.max(34, Math.min(W, H) / 9);
    const cols = Math.ceil(W / lato), rows = Math.ceil(H / lato), F = forza();
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      const cx = (i + 0.5) * lato, cy = (j + 0.5) * lato;
      let dx = cx - ox, dy = cy - oy;
      const d = Math.hypot(dx, dy) || 1;
      dx /= d; dy /= d;
      const v = F * (0.5 + Math.random() * 0.7) * (1.2 - Math.min(d / Math.max(W, H), 1) * 0.5);
      P.push({
        tipo: "tassello", src, sx: i * lato, sy: j * lato, w: lato + 0.8, h: lato + 0.8,
        x: cx, y: cy,
        vx: dx * v + (Math.random() - 0.5) * 3, vy: dy * v - F * 0.3 - Math.random() * 4,
        a: 0, va: (Math.random() - 0.5) * 0.3, s: 1, vs: -0.006 - Math.random() * 0.01,
        vita: 1, consumo: 0.012
      });
    }
    avvia(true);
  }

  // ── polvere di stelle: la copertina si sgretola e sale verso l'alto ──
  //    con { neve: true } diventa tutta pallini che cadono per gravità,
  //    rimpiccioliscono e sbiancano come neve
  function polvere(src, ox, oy, opz = {}) {
    const neve = !!opz.neve;
    const pixel = neve ? src.getContext("2d").getImageData(0, 0, src.width, src.height).data : null;
    prepara();
    const lato = neve ? 6 : Math.max(7, Math.round(Math.min(W, H) / 52));
    const cols = Math.ceil(W / lato), rows = Math.ceil(H / lato);
    const maxD = Math.hypot(Math.max(ox, W - ox), Math.max(oy, H - oy));
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      const cx = (i + 0.5) * lato, cy = (j + 0.5) * lato;
      const d = Math.hypot(cx - ox, cy - oy);
      const ang = Math.atan2(cy - oy, cx - ox);
      let col = null;
      if (neve) {
        const px = Math.min(src.width - 1, cx | 0), py = Math.min(src.height - 1, cy | 0);
        const k = (py * src.width + px) * 4;
        col = [pixel[k], pixel[k + 1], pixel[k + 2]];
      }
      P.push({
        tipo: "polvere", src, sx: i * lato, sy: j * lato, w: lato, h: lato, col,
        x: cx, y: cy,
        // neve: tutto diventa subito pallini, che cominciano a cadere dall'alto
        attesa: neve ? (cy / H) * 28 + Math.random() * 12 : (d / maxD) * 42 + Math.random() * 14,
        neve,
        vx: neve ? (Math.random() - 0.5) * 0.5
                 : Math.cos(ang) * (0.6 + Math.random() * 1.4) + (Math.random() - 0.5) * 0.8,
        vy: neve ? Math.random() * 0.6 : -1.4 - Math.random() * 2.4,
        f: Math.random() * 6.28,
        a: 0, va: (Math.random() - 0.5) * 0.2, s: 1,
        vs: neve ? -0.012 - Math.random() * 0.012 : -0.02 - Math.random() * 0.016,
        oro: Math.random() < 0.035,
        vita: 1, consumo: 0
      });
    }
    avvia(true);
  }

  // ── disegno ──
  function stellaQuattro(r) {
    const k = r * 0.22;
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.quadraticCurveTo(k, -k, r, 0);
    ctx.quadraticCurveTo(k, k, 0, r);
    ctx.quadraticCurveTo(-k, k, -r, 0);
    ctx.quadraticCurveTo(-k, -k, 0, -r);
    ctx.fill();
  }
  function stellaCinque(r) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.46 : r;
      ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    ctx.closePath();
    ctx.fill();
  }

  function aggiorna(p, dt) {
    switch (p.tipo) {
      case "tassello":
        p.vy += 0.6 * dt; p.vx *= Math.pow(0.985, dt); p.vy *= Math.pow(0.99, dt);
        p.s = Math.max(0, p.s + p.vs * dt);
        break;
      case "polvere":
        if (p.attesa > 0) { p.attesa -= dt; return; }
        p.f += 0.08 * dt;
        if (p.neve) { p.vy += 0.13 * dt; p.vx *= Math.pow(0.97, dt); }   // gravità
        else p.vy -= 0.05 * dt;
        p.x += Math.sin(p.f) * 0.5 * dt;
        p.s = Math.max(0, p.s + p.vs * dt);
        if (p.s <= 0) {
          p.vita = 0;
          if (p.oro) luccichii(1, { x: p.x - 6, y: p.y - 6, w: 12, h: 12 });
          else if (p.neve && Math.random() < 0.22) fiocco(p.x, p.y, p.vx * 0.5, p.vy * 0.4);
        }
        break;
      case "scintilla":
        p.vy += 0.12 * dt; p.vx *= Math.pow(0.93, dt); p.vy *= Math.pow(0.93, dt);
        break;
      case "luccichio":
        p.t += dt;
        if (p.t < 0) return;
        break;
      case "fiocco":
        p.f += p.vf * dt; p.a += p.va * dt;
        p.vx += (Math.sin(p.f) * 0.02 - p.vx * 0.02) * dt;      // la raffica si calma
        p.vy += ((0.6 + p.r * 0.15) - p.vy) * 0.02 * dt;
        if (p.y > H + 20 || p.x > W + 40) p.vita = 0;
        break;
      default: // carta
        p.vy += 0.22 * dt; p.vx *= Math.pow(0.955, dt); p.vy *= Math.pow(0.975, dt);
        p.f += p.vf * dt; p.x += Math.sin(p.f) * 0.8 * dt;
    }
    p.x += p.vx * dt; p.y += p.vy * dt;
    if (p.va) p.a += p.va * dt;
    p.vita -= p.consumo * dt;
    if (p.y > H + 60) p.vita = 0;
  }

  function disegna(p) {
    ctx.save();
    ctx.translate(p.x, p.y);
    switch (p.tipo) {
      case "polvere":
        // versione neve: appena si stacca diventa un tondo che sbianca fino a sembrare un fiocco
        if (p.neve) {
          const t = Math.min(1, (1 - p.s) * 2.2), c = p.col;
          ctx.globalAlpha = Math.min(1, p.s * 3);
          ctx.fillStyle = `rgb(${(c[0] + (255 - c[0]) * t) | 0},${(c[1] + (255 - c[1]) * t) | 0},${(c[2] + (255 - c[2]) * t) | 0})`;
          ctx.beginPath();
          ctx.arc(0, 0, Math.max(0.8, p.w * 0.72 * p.s * p.s), 0, Math.PI * 2);
          ctx.fill();
          break;
        }
        // fallthrough
      case "tassello":
        if (p.tipo === "polvere") ctx.globalAlpha = Math.min(1, p.s * 1.4);   // sfuma mentre si rimpicciolisce
        ctx.rotate(p.a); ctx.scale(p.s, p.s);
        ctx.drawImage(p.src, p.sx, p.sy, p.w, p.h, -p.w / 2, -p.h / 2, p.w, p.h);
        break;
      case "scintilla": {
        ctx.globalAlpha = Math.min(1, p.vita * 1.5);
        ctx.strokeStyle = p.colore; ctx.lineWidth = p.spessore; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-p.vx * 2.2, -p.vy * 2.2); ctx.stroke();
        break;
      }
      case "luccichio": {
        if (p.t < 0) break;
        const s = Math.sin(Math.min(1, 1 - p.vita) * Math.PI);
        ctx.globalAlpha = 0.95;
        ctx.fillStyle = p.colore;
        ctx.rotate(p.t * 0.02);
        stellaQuattro(p.r * (0.3 + s * 0.9));
        break;
      }
      case "fiocco":
        ctx.globalAlpha = Math.min(1, p.vita * 2) * 0.92;
        if (p.stella) {
          ctx.rotate(p.a);
          ctx.strokeStyle = "#fff"; ctx.lineWidth = 1.3; ctx.lineCap = "round";
          ctx.beginPath();
          for (let i = 0; i < 3; i++) {
            const a = (i * Math.PI) / 3;
            ctx.moveTo(Math.cos(a) * -p.r, Math.sin(a) * -p.r);
            ctx.lineTo(Math.cos(a) * p.r, Math.sin(a) * p.r);
          }
          ctx.stroke();
        } else {
          ctx.fillStyle = "#fff";
          ctx.beginPath(); ctx.arc(0, 0, p.r, 0, Math.PI * 2); ctx.fill();
        }
        break;
      default: // carta
        ctx.globalAlpha = Math.min(1, p.vita * 2.2);
        ctx.fillStyle = p.colore;
        ctx.rotate(p.a);
        if (p.tipo === "tondo") { ctx.beginPath(); ctx.arc(0, 0, p.w, 0, Math.PI * 2); ctx.fill(); }
        else if (p.tipo === "stella") { ctx.scale(Math.cos(p.f), 1); stellaCinque(p.w); }
        else { ctx.scale(1, Math.cos(p.f)); ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); }
    }
    ctx.restore();
  }

  let ultimo = 0;
  function passo(ora) {
    const dt = Math.min((ora - ultimo) / 16.67, 2.5) || 1;
    ultimo = ora;
    for (let i = fonti.length - 1; i >= 0; i--) if (!fonti[i](dt)) fonti.splice(i, 1);
    ctx.clearRect(0, 0, W, H);
    let n = 0;
    for (let i = 0; i < P.length; i++) {
      const p = P[i];
      aggiorna(p, dt);
      if (p.vita <= 0) continue;
      P[n++] = p;
      disegna(p);
    }
    P.length = n;
    if (n || fonti.length) requestAnimationFrame(passo);
    else { ctx.clearRect(0, 0, W, H); inCorso = false; }
  }
  // subito = disegna il primo fotogramma ora (serve quando il canvas
  // deve sostituire la copertina senza lampi)
  function avvia(subito) {
    if (inCorso) { if (subito) { ctx.clearRect(0, 0, W, H); P.forEach(disegna); } return; }
    inCorso = true;
    ultimo = performance.now();
    if (subito) passo(ultimo); else requestAnimationFrame(passo);
  }

  function svuota() { P.length = 0; fonti.length = 0; if (ctx) ctx.clearRect(0, 0, W, H); }

  return { monta, coriandoli, scintille, luccichii, neve, nevicata, scioglieNeve, cattura, tasselli, polvere, svuota, ridotto };
})();
