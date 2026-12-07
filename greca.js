// ─────────────────────────────────────────────────────────────
//  Disegno "a mano": greca natalizia + piccoli aiuti condivisi.
//  Le linee non sono perfette di proposito: ogni tratto ha un
//  tremolio leggero (sempre lo stesso, grazie al seme fisso).
// ─────────────────────────────────────────────────────────────
(() => {
  const f = (n) => n.toFixed(1);

  // generatore casuale con seme → il disegno non cambia a ogni ridimensionamento
  function semi(seme) {
    let s = seme % 2147483647 || 1;
    return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  }

  // tremolio morbido lungo una linea (somma di due onde lente)
  function tremolio(rnd, ampiezza = 1) {
    const a = rnd() * 6.28, b = rnd() * 6.28;
    return (t) => ampiezza * (0.55 * Math.sin(t * 0.045 + a) + 0.35 * Math.sin(t * 0.12 + b));
  }

  const polilinea = (pts) => "M" + pts.map((p) => f(p[0]) + " " + f(p[1])).join("L");

  // stella a 5 punte, appena irregolare
  function stella(cx, cy, r, rnd, giro = 0) {
    let d = "";
    for (let i = 0; i < 10; i++) {
      const ang = giro - Math.PI / 2 + i * Math.PI / 5 + (rnd() - 0.5) * 0.12;
      const rr = (i % 2 ? r * 0.46 : r) * (1 + (rnd() - 0.5) * 0.16);
      d += (i ? "L" : "M") + f(cx + Math.cos(ang) * rr) + " " + f(cy + Math.sin(ang) * rr);
    }
    return d + "Z";
  }

  // alberello: "giu" = appeso al filo (stella sul filo), "su" = poggiato sul filo
  function alberello(x, y, rnd, verso) {
    const h = 15 + rnd() * 2, mezza = 6.2 + rnd() * 0.8, tronco = 4.5;
    const j = () => (rnd() - 0.5) * 1.1;
    let apice, base, t0;
    if (verso === "giu") { apice = y + 5; base = apice + h; t0 = base; }
    else { t0 = y - tronco; base = t0; apice = base - h; }
    const chioma = `M${f(x + j())} ${f(apice)}L${f(x - mezza + j())} ${f(base + j())}` +
      `Q${f(x)} ${f(base + 2.2)} ${f(x + mezza + j())} ${f(base + j())}Z`;
    const fusto = `M${f(x - 1.6)} ${f(t0)}h3.2v${f(tronco)}h-3.2Z`;
    const punta = stella(x, verso === "giu" ? y + 2 : apice - 2.5, 3.6, rnd, (rnd() - 0.5) * 0.4);
    return chioma + fusto + punta;
  }

  // ── La greca: festoni sopra e sotto, onde ai lati, stelle e alberelli ──
  function disegnaGreca(svg) {
    const w = svg.clientWidth, h = svg.clientHeight;
    if (!w || !h) return;
    const rnd = semi(11);
    const m = 12;                          // distanza dal bordo
    const sx = m, dx = w - m, su = m, giu = h - m;
    const fondo = Math.min(11, w / 36);    // quanto scende ogni festone
    const PASSO = 4;
    const DURATA = 1.5, INIZIO = 0.3;      // devono combaciare con il CSS

    const fili = [], orn = [];
    const aggiungi = (d, quando, extra = "") =>
      orn.push(`<g class="orn" style="--d:${(INIZIO + quando * DURATA).toFixed(2)}s">${extra ? extra.replace("$", d) : `<path d="${d}"/>`}</g>`);
    const albero = (x, y, verso, quando) => {
      const o = (rnd() * -4).toFixed(2);
      aggiungi(alberello(x, y, rnd, verso), quando,
        `<g class="dondola ${verso}" style="--o:${o}s"><path d="$"/></g>`);
    };

    // sopra (da sinistra a destra): festoni che pendono verso l'interno
    {
      const n = Math.max(2, Math.round((dx - sx) / 84)), seg = (dx - sx) / n;
      const tr = tremolio(rnd), pts = [];
      for (let x = sx; x < dx; x += PASSO) {
        const k = ((x - sx) % seg) / seg;
        pts.push([x, su + fondo * Math.sin(Math.PI * k) + tr(x)]);
      }
      pts.push([dx, su]);
      fili.push(polilinea(pts));
      for (let i = 1; i < n; i++) albero(sx + i * seg, su, "giu", (i * seg) / (dx - sx));
    }
    // destra (dall'alto in basso): onda con stelle sulle creste esterne
    const lato = (x0, verso, daSopra) => {
      const len = giu - su, k = Math.max(3, Math.round(len / 104)), L = len / k, amp = 5;
      const tr = tremolio(rnd), pts = [];
      for (let t = 0; t < len; t += PASSO) {
        const y = daSopra ? su + t : giu - t;
        pts.push([x0 + verso * amp * Math.sin((2 * Math.PI * (y - su)) / L) + tr(t), y]);
      }
      pts.push([x0, daSopra ? giu : su]);
      fili.push(polilinea(pts));
      for (let i = 0; i < k; i++) {
        const y = su + L / 4 + i * L;
        const quando = daSopra ? (y - su) / len : (giu - y) / len;
        aggiungi(stella(x0 + verso * amp, y, 5.4, rnd, (rnd() - 0.5) * 0.6), quando);
      }
    };
    lato(dx, 1, true);
    // sotto (da destra a sinistra): festoni che salgono, alberelli poggiati
    {
      const n = Math.max(2, Math.round((dx - sx) / 84)), seg = (dx - sx) / n;
      const tr = tremolio(rnd), pts = [];
      for (let x = dx; x > sx; x -= PASSO) {
        const k = ((dx - x) % seg) / seg;
        pts.push([x, giu - fondo * Math.sin(Math.PI * k) + tr(x)]);
      }
      pts.push([sx, giu]);
      fili.push(polilinea(pts));
      for (let i = 1; i < n; i++) albero(dx - i * seg, giu, "su", (i * seg) / (dx - sx));
    }
    // sinistra (dal basso in alto); per simmetria l'onda va verso l'esterno
    lato(sx, -1, false);

    // stelle d'angolo, più grandi, compaiono per prime
    [[sx, su], [dx, su], [dx, giu], [sx, giu]].forEach(([x, y]) =>
      aggiungi(stella(x, y, 8.2, rnd, (rnd() - 0.5) * 0.5), 0));

    svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    svg.innerHTML =
      fili.map((d) => `<path class="filo" pathLength="1" d="${d}"/>`).join("") +
      orn.join("");
  }

  function montaGreca(svg) {
    disegnaGreca(svg);
    let t;
    new ResizeObserver(() => { clearTimeout(t); t = setTimeout(() => disegnaGreca(svg), 80); }).observe(svg);
  }

  window.Mano = { semi, tremolio, polilinea, stella, alberello };
  window.Greca = { disegna: disegnaGreca, monta: montaGreca };
})();
