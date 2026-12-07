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

  // ── Greca ricalcata dall'illustrazione (greca-mano.js) ──
  //  Angoli fissi; lungo i lati i pezzi si ripetono e si allungano appena
  //  per chiudere esatti, con una leggera inclinazione che fa combaciare il filo.
  let conta = 0;
  function disegnaMano(svg, G) {
    const w = svg.clientWidth, h = svg.clientHeight;
    if (!w || !h) return;
    const s = Math.min(0.78, Math.max(0.5, (w / G.W) * 1.08));
    // i contenuti si tengono a distanza dalla greca in proporzione alla sua scala
    (svg.parentElement || document.documentElement).style.setProperty("--gs", s.toFixed(3));
    const A = G.angoli;
    const ang = {
      ss: { tx: 0, ty: 0 },
      sd: { tx: w - G.W * s, ty: 0 },
      gs: { tx: 0, ty: h - G.H * s },
      gd: { tx: w - G.W * s, ty: h - G.H * s }
    };
    const mappa = (k, p) => [p[0] * s + ang[k].tx, p[1] * s + ang[k].ty];
    const m = (a, b, c, d, e, f) => `matrix(${[a, b, c, d, e, f].map((v) => +v.toFixed(4)).join(" ")})`;
    const pref = "g" + (++conta);
    let pezzi = "", np = 0;
    const luci = [];   // ornamenti (stelle, alberelli) di ogni pezzo, già nella posizione finale
    const pezzo = (u, a, b, c, d, e, f) => {
      const id = `${pref}-p${np++}`;
      pezzi += `<path id="${id}" transform="${m(a, b, c, d, e, f)}" d="${u.d}"/>`;
      if (u.o && u.o.length) luci.push({ id, o: u.o.map(([x, y, r]) => [a * x + c * y + e, b * x + d * y + f, r * Math.max(Math.abs(a), Math.abs(d))]) });
    };

    for (const k in ang) pezzo(A[k], s, 0, 0, s, ang[k].tx, ang[k].ty);

    // sceglie quanti pezzi entrano e in che ordine (ciclico, partendo da "via")
    const scegli = (unita, lungo, via, oriz) => {
      const L = (u) => (oriz ? u.b[0] - u.a[0] : u.b[1] - u.a[1]);
      const medio = unita.reduce((t, u) => t + L(u), 0) / unita.length * s;
      const n = Math.max(lungo > medio * 0.5 ? 1 : 0, Math.round(lungo / medio));
      const lista = [];
      for (let i = 0; i < n; i++) lista.push(unita[(i + via) % unita.length]);
      return { lista, tot: lista.reduce((t, u) => t + L(u), 0), L };
    };
    const punti = [];   // percorso per l'animazione di comparsa

    const orizzontale = (unita, P0, P1, via) => {
      const { lista, tot, L } = scegli(unita, P1[0] - P0[0], via, true);
      let X = P0[0];
      for (const u of lista) {
        const Wt = (L(u) / tot) * (P1[0] - P0[0]);
        const Xl = X, Xr = X + Wt;
        const Yl = P0[1] + ((Xl - P0[0]) / (P1[0] - P0[0])) * (P1[1] - P0[1]);
        const Yr = P0[1] + ((Xr - P0[0]) / (P1[0] - P0[0])) * (P1[1] - P0[1]);
        const [xl, yl] = u.a, [xr, yr] = u.b;
        const a = Wt / (xr - xl);
        const k = ((Yr - Yl) - s * (yr - yl)) / (xr - xl);
        pezzo(u, a, k, 0, s, Xl - a * xl, Yl - s * yl - k * xl);
        punti.push([Xr, Yr]);
        X = Xr;
      }
    };
    const verticale = (unita, P0, P1, via) => {
      const { lista, tot, L } = scegli(unita, P1[1] - P0[1], via, false);
      let Y = P0[1];
      for (const u of lista) {
        const Ht = (L(u) / tot) * (P1[1] - P0[1]);
        const Ya = Y, Yb = Y + Ht;
        const Xa = P0[0] + ((Ya - P0[1]) / (P1[1] - P0[1])) * (P1[0] - P0[0]);
        const Xb = P0[0] + ((Yb - P0[1]) / (P1[1] - P0[1])) * (P1[0] - P0[0]);
        const [xa, ya] = u.a, [xb, yb] = u.b;
        const a = Ht / (yb - ya);
        const k = ((Xb - Xa) - s * (xb - xa)) / (yb - ya);
        pezzo(u, s, 0, k, a, Xa - s * xa - k * ya, Ya - a * ya);
        punti.push([Xb, Yb]);
        Y = Yb;
      }
    };

    // il percorso di comparsa gira in senso orario partendo dall'angolo in alto a sinistra
    const c = (k) => mappa(k, k[1] === "s" ? [45, k[0] === "s" ? 65 : 970] : [680, k[0] === "s" ? 65 : 965]);
    punti.push(c("ss"), mappa("ss", A.ss.h));
    orizzontale(G.sopra, mappa("ss", A.ss.h), mappa("sd", A.sd.h), 0);
    punti.push(c("sd"), mappa("sd", A.sd.v));
    verticale(G.dx, mappa("sd", A.sd.v), mappa("gd", A.gd.v), 1);
    punti.push(c("gd"));
    const nSotto = punti.length;
    orizzontale(G.sotto, mappa("gs", A.gs.h), mappa("gd", A.gd.h), 1);
    // la fila di sotto è disegnata da sinistra a destra: per la comparsa la si percorre al contrario
    const sotto = punti.splice(nSotto).reverse();
    punti.push(mappa("gd", A.gd.h), ...sotto, mappa("gs", A.gs.h), c("gs"));
    const nSx = punti.length;
    verticale(G.sx, mappa("ss", A.ss.v), mappa("gs", A.gs.v), 2);
    const sx = punti.splice(nSx).reverse();
    punti.push(mappa("gs", A.gs.v), ...sx, mappa("ss", A.ss.v), c("ss"));

    const id = pref + "-rivela";
    // lucine: copia dorata del pezzo, ritagliata intorno ai suoi ornamenti
    const lucine = luci.map((l, i) =>
      `<clipPath id="${pref}-c${i}">${l.o.map(([x, y, r]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(r * 0.72).toFixed(1)}"/>`).join("")}</clipPath>` +
      `<use class="luce" href="#${l.id}" clip-path="url(#${pref}-c${i})"/>`).join("");
    svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    svg.innerHTML =
      `<mask id="${id}" maskUnits="userSpaceOnUse" x="-50" y="-50" width="${w + 100}" height="${h + 100}">` +
      `<path class="rivela" pathLength="1" fill="none" stroke="#fff" stroke-width="${(150 * s).toFixed(1)}" stroke-linecap="round" stroke-linejoin="round" d="${polilinea(punti)}"/></mask>` +
      `<g class="mano" mask="url(#${id})" fill="currentColor" fill-rule="evenodd">${pezzi}</g>` +
      `<g class="luci" fill-rule="evenodd">${lucine}</g>`;
  }

  function disegna(svg) {
    if (window.GRECA_MANO) disegnaMano(svg, window.GRECA_MANO);
    else disegnaGreca(svg);
  }

  function montaGreca(svg) {
    disegna(svg);
    let t;
    new ResizeObserver(() => { clearTimeout(t); t = setTimeout(() => disegna(svg), 80); }).observe(svg);
  }

  // ── Lucine: ogni tanto un ornamento a caso si accende d'oro e si rispegne ──
  function accendiLuci(svg, { ogni = 520, durata = 1500 } = {}) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};
    let ultimo = null;
    const t = setInterval(() => {
      const tutte = [...svg.querySelectorAll(".luce:not(.accesa)")];
      if (!tutte.length) return;
      let l = tutte[Math.floor(Math.random() * tutte.length)];
      if (l.getAttribute("href") === ultimo && tutte.length > 1) l = tutte[(tutte.indexOf(l) + 1) % tutte.length];
      ultimo = l.getAttribute("href");
      l.classList.add("accesa");
      setTimeout(() => l.classList.remove("accesa"), durata);
    }, ogni);
    return () => clearInterval(t);
  }

  window.Mano = { semi, tremolio, polilinea, stella, alberello };
  window.Greca = { disegna, monta: montaGreca, accendiLuci };
})();
