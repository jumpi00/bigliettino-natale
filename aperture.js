// ─────────────────────────────────────────────────────────────
//  Le aperture del biglietto. Ognuna sa:
//   - invito: la scritta in basso sulla copertina
//   - freccia: "su" | "sx" | null
//   - monta(ctx): collega i gesti; ritorna una funzione di reset
//  ctx = { biglietto, copertina, img, apri(), E (Effetti), ridotto, rosso }
// ─────────────────────────────────────────────────────────────
window.APERTURE = (() => {
  const attesa = (ms) => new Promise((r) => setTimeout(r, ms));

  // trascinamento generico con velocità e riconoscimento del tocco
  function trascina(el, { asse, muovi, rilascia, abilitato }) {
    let p0 = null, t0 = 0, d = 0, storia = [];
    el.addEventListener("pointerdown", (e) => {
      if (!abilitato()) return;
      p0 = asse === "y" ? e.clientY : e.clientX;
      t0 = performance.now(); d = 0; storia = [[t0, p0]];
      el.setPointerCapture(e.pointerId);
      el.classList.remove("molla");
      el.classList.add("trascino");
    });
    el.addEventListener("pointermove", (e) => {
      if (p0 === null) return;
      const p = asse === "y" ? e.clientY : e.clientX;
      d = p - p0;
      storia.push([performance.now(), p]);
      if (storia.length > 5) storia.shift();
      muovi(d);
    });
    const fine = () => {
      if (p0 === null) return;
      p0 = null;
      el.classList.remove("trascino");
      const [ta, pa] = storia[0], [tb, pb] = storia[storia.length - 1];
      const vel = (pb - pa) / Math.max(1, tb - ta);
      const tocco = Math.abs(d) < 6 && performance.now() - t0 < 320;
      rilascia(d, vel, tocco);
    };
    el.addEventListener("pointerup", fine);
    el.addEventListener("pointercancel", fine);
  }

  // festa elegante: scintille + stelline e coriandoli dorati
  function festa(E, x, y, quanti = 1) {
    E.scintille(x, y, Math.round(46 * quanti));
    E.coriandoli(x, y, Math.round(70 * quanti), { colori: ["#d9a441", "#ecc76e", "#a8322d", "#f4ead8"], forza: 0.9 });
  }

  return {

    // ── 1. PAGINA: si sfoglia come un vero biglietto ─────────
    pagina: {
      nome: "Pagina",
      invito: "Sfoglia per aprire",
      freccia: "sx",
      monta({ biglietto, copertina, apri, E }) {
        let fatto = false;
        const retro = document.createElement("div");
        retro.className = "retro";
        retro.innerHTML = '<span class="retro-firma">Buon Natale</span>';
        copertina.append(retro);

        const metti = (ang) => {
          copertina.style.transform = `rotateY(${-ang}deg)`;
          biglietto.style.setProperty("--giro", (ang / 180).toFixed(3));
        };
        const vai = () => {
          if (fatto) return;
          fatto = true;
          copertina.classList.remove("molla", "trascino");
          copertina.classList.add("via");
          metti(180);
          setTimeout(() => { apri(); }, 380);
          setTimeout(() => festa(E, 10, innerHeight * 0.45, 0.8), 520);
          setTimeout(() => copertina.classList.add("finito"), 1300);
        };
        trascina(copertina, {
          asse: "x",
          abilitato: () => !fatto,
          muovi: (d) => metti(Math.max(0, Math.min(170, (-d / innerWidth) * 190))),
          rilascia: (d, vel, tocco) => {
            if (tocco || -d > innerWidth * 0.3 || vel < -0.5) return vai();
            copertina.classList.add("molla");
            metti(0);
          }
        });
        copertina.apri = vai;
        return () => { fatto = false; metti(0); };
      }
    },

    // ── 2. FIOCCO: si scioglie il nastro del pacchetto ───────
    fiocco: {
      nome: "Fiocco",
      invito: "Tocca per sciogliere il fiocco",
      freccia: null,
      monta({ copertina, apri, E }) {
        const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.classList.add("nastro");
        svg.setAttribute("aria-hidden", "true");
        copertina.querySelector(".fronte").after(svg);
        let fatto = false, X = 0, Y = 0;

        const disegna = () => {
          const W = copertina.clientWidth, H = copertina.clientHeight;
          X = Math.round(Math.min(W * 0.78, W - 86)); Y = Math.round(H * 0.72);
          const B = 30;                                   // larghezza del nastro
          const rnd = Mano.semi(5);
          // una fascia con i bordi tremolanti
          const fascia = (x0, y0, x1, y1) => {
            const orizz = y0 === y1, len = orizz ? x1 - x0 : y1 - y0;
            const a = Mano.tremolio(rnd, 0.8), b = Mano.tremolio(rnd, 0.8), c = Mano.tremolio(rnd, 0.5);
            const lato1 = [], lato2 = [], cuci1 = [], cuci2 = [];
            for (let t = 0; t <= len; t += 6) {
              if (orizz) {
                lato1.push([x0 + t, y0 - B / 2 + a(t)]); lato2.push([x0 + t, y0 + B / 2 + b(t)]);
                cuci1.push([x0 + t, y0 - B / 2 + 5 + c(t)]); cuci2.push([x0 + t, y0 + B / 2 - 5 + c(t)]);
              } else {
                lato1.push([x0 - B / 2 + a(t), y0 + t]); lato2.push([x0 + B / 2 + b(t), y0 + t]);
                cuci1.push([x0 - B / 2 + 5 + c(t), y0 + t]); cuci2.push([x0 + B / 2 - 5 + c(t), y0 + t]);
              }
            }
            const fondo = Mano.polilinea(lato1.concat(lato2.slice().reverse())) + "Z";
            return `<path class="nastro-fondo" d="${fondo}"/>` +
              `<path class="nastro-bordo" d="${Mano.polilinea(lato1)}"/><path class="nastro-bordo" d="${Mano.polilinea(lato2)}"/>` +
              `<path class="nastro-cucito" d="${Mano.polilinea(cuci1)}"/><path class="nastro-cucito" d="${Mano.polilinea(cuci2)}"/>`;
          };
          svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
          svg.innerHTML = `
            <g class="pezzo" data-via="sx">${fascia(-20, Y, X, Y)}</g>
            <g class="pezzo" data-via="dx">${fascia(X, Y, W + 20, Y)}</g>
            <g class="pezzo" data-via="su">${fascia(X, -20, X, Y)}</g>
            <g class="pezzo" data-via="giu">${fascia(X, Y, X, H + 20)}</g>
            <g class="fiocco" transform="translate(${X} ${Y})">
              <g class="fiocco-in">
                <g class="coda sx"><path d="M-5 6C-12 30-22 52-36 70L-23 65-16 78C-6 56 0 32 3 8Z"/></g>
                <g class="coda dx"><path d="M5 6C13 30 23 50 37 66L24 63 17 76C8 54 1 32-3 8Z"/></g>
                <g class="asola sx"><path d="M-7-3C-30-42-80-46-78-9-76 22-36 16-7 5Z"/><path class="piega" d="M-14-1C-34-21-56-24-62-10"/><path class="piega" d="M-16 4C-36 8-56 8-66-2"/></g>
                <g class="asola dx"><path d="M7-3C30-42 80-46 78-9 76 22 36 16 7 5Z"/><path class="piega" d="M14-1C34-21 56-24 62-10"/><path class="piega" d="M16 4C36 8 56 8 66-2"/></g>
                <g class="nodo"><path d="M-12-1C-12-11 12-12 12-1 13 10-12 11-12-1Z"/><path class="piega" d="M-4-8C-6-2-6 4-3 8"/></g>
              </g>
            </g>`;
        };
        disegna();
        new ResizeObserver(() => { if (!fatto) disegna(); }).observe(copertina);

        const W = () => copertina.clientWidth, H = () => copertina.clientHeight;
        const vai = async () => {
          if (fatto) return;
          fatto = true;
          copertina.classList.add("slaccia");
          await attesa(220);
          E.scintille(X, Y, 40);
          copertina.classList.add("sciolto");
          await attesa(260);
          svg.querySelectorAll(".pezzo").forEach((g) => {
            const v = g.dataset.via;
            g.style.transform =
              v === "sx" ? `translateX(${-X - 40}px)` : v === "dx" ? `translateX(${W() - X + 40}px)` :
              v === "su" ? `translateY(${-Y - 40}px)` : `translateY(${H() - Y + 40}px)`;
          });
          await attesa(520);
          copertina.classList.add("via");
          await attesa(260);
          apri();
          festa(E, innerWidth / 2, innerHeight * 0.4, 0.9);
          await attesa(700);
          copertina.classList.add("finito");
        };
        copertina.addEventListener("click", vai);
        copertina.apri = vai;
        return () => {
          fatto = false;
          copertina.classList.remove("slaccia", "sciolto");
          svg.querySelectorAll(".pezzo").forEach((g) => (g.style.transform = ""));
        };
      }
    },

    // ── 3. SOLLEVA: si trascina la copertina verso l'alto ────
    solleva: {
      nome: "Solleva",
      invito: "Scorri verso l'alto per aprire",
      freccia: "su",
      monta({ copertina, apri, E }) {
        let fatto = false;
        const metti = (y) => { copertina.style.transform = `translateY(${y}px) rotate(${y * -0.0035}deg)`; };
        const vai = () => {
          if (fatto) return;
          fatto = true;
          copertina.classList.remove("molla", "trascino");
          copertina.classList.add("via");
          setTimeout(() => {
            apri();
            E.coriandoli(innerWidth / 2, innerHeight * 0.12, 110, { verso: "basso", colori: ["#d9a441", "#ecc76e", "#a8322d", "#f4ead8", "#2f5e43"] });
            E.luccichii(18, { x: 0, y: 0, w: innerWidth, h: innerHeight * 0.5 });
          }, 260);
        };
        trascina(copertina, {
          asse: "y",
          abilitato: () => !fatto,
          muovi: (d) => metti(d < 0 ? d : d * 0.15),
          rilascia: (d, vel, tocco) => {
            if (-d > innerHeight * 0.2 || vel < -0.55) return vai();
            copertina.classList.add("molla");
            if (tocco) { metti(-innerHeight * 0.12); setTimeout(() => metti(0), 260); }
            else metti(0);
          }
        });
        copertina.apri = vai;
        return () => { fatto = false; };
      }
    },

    // ── 4. ANTE: un filo di luce, poi si apre in due ─────────
    ante: {
      nome: "Ante",
      invito: "Tocca per aprire",
      freccia: null,
      monta({ copertina, apri, E, ridotto }) {
        const fronte = copertina.querySelector(".fronte");
        const sx = fronte.cloneNode(true), dx = fronte.cloneNode(true);
        sx.classList.add("anta", "sx"); dx.classList.add("anta", "dx");
        dx.querySelector("img").alt = "";
        fronte.replaceWith(sx); sx.after(dx);
        let fatto = false;
        const vai = async () => {
          if (fatto) return;
          fatto = true;
          copertina.classList.add("carica");
          // scintille che corrono lungo la fessura
          for (let i = 0; i < 4; i++) {
            E.scintille(innerWidth / 2, innerHeight * (0.2 + i * 0.2), 10, { angolo: i % 2 ? 0 : Math.PI, apertura: 1.4, forza: 0.5 });
          }
          E.luccichii(10, { x: innerWidth / 2 - 6, y: 0, w: 12, h: innerHeight });
          await attesa(ridotto ? 0 : 520);
          copertina.classList.add("via");
          await attesa(260);
          apri();
          festa(E, innerWidth / 2, innerHeight * 0.45, 1);
          await attesa(1100);
          copertina.classList.add("finito");
        };
        copertina.addEventListener("click", vai);
        copertina.apri = vai;
        return () => { fatto = false; };
      }
    },

    // ── 5. POLVERE DI STELLE: si sgretola e vola via ─────────
    polvere: {
      nome: "Polvere di stelle",
      invito: "Tocca per aprire",
      freccia: null,
      monta({ copertina, img, apri, E, ridotto, rosso }) {
        let fatto = false;
        const vai = (e) => {
          if (fatto) return;
          fatto = true;
          const x = e && e.clientX ? e.clientX : innerWidth / 2;
          const y = e && e.clientY ? e.clientY : innerHeight / 2;
          apri();
          if (ridotto) return copertina.classList.add("finito");
          E.polvere(E.cattura(img, rosso), x, y);     // il canvas prende il posto della copertina…
          copertina.classList.add("finito");          // …e la copertina vera sparisce subito
          E.scintille(x, y, 26, { forza: 0.6 });
        };
        copertina.addEventListener("click", vai);
        copertina.apri = vai;
        return () => { fatto = false; };
      }
    },

    // ── 6. NEVE: una raffica di neve e il biglietto svanisce ─
    neve: {
      nome: "Neve",
      invito: "Tocca per aprire",
      freccia: null,
      monta({ copertina, apri, E }) {
        let fatto = false;
        let ferma = E.nevicata(0.3);
        const vai = async () => {
          if (fatto) return;
          fatto = true;
          ferma();
          E.neve(420, { raffica: true });
          await attesa(260);
          copertina.classList.add("via");
          await attesa(520);
          apri();
          await attesa(900);
          copertina.classList.add("finito");
          E.luccichii(14, { x: 0, y: 0, w: innerWidth, h: innerHeight * 0.6 });
          await attesa(900);
          E.scioglieNeve();
        };
        copertina.addEventListener("click", vai);
        copertina.apri = vai;
        return () => { fatto = false; ferma = E.nevicata(0.3); };
      }
    },

    // ── 6b. NEVE DI STELLE: nevica, poi il biglietto si sgretola in neve ─
    nevestelle: {
      nome: "Neve di stelle",
      invito: "Tocca per aprire",
      freccia: null,
      monta({ copertina, img, apri, E, ridotto, rosso }) {
        let fatto = false;
        let ferma = E.nevicata(0.3);
        const vai = (e) => {
          if (fatto) return;
          fatto = true;
          const x = e && e.clientX ? e.clientX : innerWidth / 2;
          const y = e && e.clientY ? e.clientY : innerHeight / 2;
          ferma();
          apri();
          if (ridotto) return copertina.classList.add("finito");
          E.polvere(E.cattura(img, rosso), x, y, { neve: true });
          copertina.classList.add("finito");
          // la nevicata si fa fitta per un attimo e si confonde con la polvere
          const fermaFitta = E.nevicata(2.6);
          E.neve(110);
          setTimeout(fermaFitta, 1800);
          E.scintille(x, y, 22, { forza: 0.5 });
          setTimeout(() => E.luccichii(12, { x: 0, y: 0, w: innerWidth, h: innerHeight * 0.6 }), 900);
          setTimeout(() => E.scioglieNeve(), 2600);
        };
        copertina.addEventListener("click", vai);
        copertina.apri = vai;
        return () => { fatto = false; ferma = E.nevicata(0.3); };
      }
    },

    // ── 7. SCOPPIO: la copertina esplode in tasselli ─────────
    coriandoli: {
      nome: "Scoppio",
      invito: "Tocca per aprire",
      freccia: null,
      monta({ copertina, img, apri, E, ridotto, rosso }) {
        let fatto = false;
        const vai = (e) => {
          if (fatto) return;
          fatto = true;
          const x = e && e.clientX ? e.clientX : innerWidth / 2;
          const y = e && e.clientY ? e.clientY : innerHeight / 2;
          copertina.classList.add("carica-scoppio");
          setTimeout(() => {
            if (!ridotto) {
              E.tasselli(E.cattura(img, rosso), x, y);
              E.coriandoli(x, y, 160);
              E.scintille(x, y, 40);
            }
            apri();
            copertina.classList.add("finito");
          }, ridotto ? 0 : 300);
        };
        copertina.addEventListener("click", vai);
        copertina.apri = vai;
        return () => { fatto = false; };
      }
    }
  };
})();
