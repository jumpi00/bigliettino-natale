(() => {
  const C = window.BIGLIETTO;
  const CHIAVE = "bigliettino-natale-scelta";
  const $ = (s) => document.querySelector(s);
  const ridottoMoto = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const biglietto = $(".biglietto");
  const copertina = $("#copertina");
  const interno = $(".interno");
  const vistaScelta = $(".vista-scelta");
  const vistaFatto = $(".vista-fatto");
  const carosello = $("#carosello");
  const punti = $("#punti");
  const dialog = $("#conferma");
  const btnOk = $("#conferma-ok");
  const errore = $("#conferma-errore");

  // ── Modalità di apertura ───────────────────────────────
  const E = window.Effetti;
  const A = window.APERTURE;
  const parametri = new URLSearchParams(location.search);
  const prova = parametri.has("prova");          // anteprima: niente scelta salvata
  const daUrl = parametri.get("apertura");
  const modo = A[daUrl] ? daUrl : (A[C.apertura] ? C.apertura : "pagina");
  biglietto.dataset.apertura = modo;
  $("#invito-testo").textContent = A[modo].invito;
  if (A[modo].freccia) $("#invito").dataset.freccia = A[modo].freccia;

  // ── Testi dalla config ─────────────────────────────────
  document.querySelectorAll("[data-testo]").forEach((el) => {
    el.textContent = C[el.dataset.testo] ?? "";
  });

  // ── Carosello dei regali ───────────────────────────────
  const freccia = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M7 17 17 7M9 7h8v8"/></svg>';
  carosello.innerHTML = C.regali.map((r, i) => `
    <article class="slide" id="slide-${r.id}" role="group" aria-roledescription="regalo"
             aria-label="${i + 1} di ${C.regali.length}: ${r.nome}">
      <a class="slide-foto" href="${r.link}" target="_blank" rel="noopener"
         aria-label="Scopri ${r.nome} (si apre in una nuova scheda)">
        <img src="${r.foto}" alt="${r.nome}, ${r.variante}" draggable="false">
        <span class="slide-lente" aria-hidden="true">${freccia}</span>
      </a>
      <div class="slide-info">
        <h2 class="slide-nome">${r.nome}</h2>
        <p class="slide-variante">${r.variante}</p>
        <a class="link-btn" href="${r.link}" target="_blank" rel="noopener">Scopri di più</a>
        <button class="btn btn-primario" type="button" data-scegli="${r.id}">Scelgo questo</button>
      </div>
    </article>`).join("");

  punti.innerHTML = C.regali.map((r, i) =>
    `<button class="punto" type="button" role="tab" aria-label="${r.nome}" aria-selected="${i === 0}" data-i="${i}"></button>`
  ).join("");

  let attuale = 0;
  function aggiornaPunti() {
    const i = Math.round(carosello.scrollLeft / carosello.clientWidth);
    if (i === attuale) return;
    attuale = i;
    punti.querySelectorAll(".punto").forEach((p, k) => p.setAttribute("aria-selected", k === i));
    toccato();
  }
  function toccato() {
    carosello.classList.add("toccato");
    vistaScelta.classList.add("toccato");
  }
  carosello.addEventListener("scroll", aggiornaPunti, { passive: true });
  carosello.addEventListener("pointerdown", toccato, { passive: true });
  carosello.addEventListener("touchstart", toccato, { passive: true });

  // trascinamento col mouse (su touch lo scorrimento è nativo)
  let mx = null;
  carosello.addEventListener("pointerdown", (e) => { if (e.pointerType === "mouse") mx = e.clientX; });
  addEventListener("pointerup", (e) => {
    if (mx === null) return;
    const dx = e.clientX - mx; mx = null;
    if (Math.abs(dx) > 40) {
      vaiA(attuale + (dx < 0 ? 1 : -1));
      carosello.dataset.trascinato = "1";
      setTimeout(() => delete carosello.dataset.trascinato, 50);
    }
  });
  carosello.addEventListener("click", (e) => {
    // evita di aprire il link se si stava trascinando
    if (e.target.closest(".slide-foto") && carosello.dataset.trascinato) e.preventDefault();
  }, true);
  punti.addEventListener("click", (e) => {
    const p = e.target.closest(".punto");
    if (!p) return;
    vaiA(+p.dataset.i);
  });
  function vaiA(i) {
    i = Math.max(0, Math.min(C.regali.length - 1, i));
    carosello.scrollTo({ left: i * carosello.clientWidth, behavior: ridottoMoto ? "auto" : "smooth" });
  }
  addEventListener("keydown", (e) => {
    if (biglietto.dataset.stato !== "aperto" || dialog.open) return;
    if (e.key === "ArrowRight") vaiA(attuale + 1);
    if (e.key === "ArrowLeft") vaiA(attuale - 1);
  });

  // ── Apertura ───────────────────────────────────────────
  let aperto = false;

  function segnaAperto() {
    if (aperto) return;
    aperto = true;
    biglietto.dataset.stato = "aperto";
    interno.inert = false;
    copertina.setAttribute("aria-expanded", "true");
    carosello.scrollLeft = 0;
  }

  E.monta($("#scoppio"));
  Greca.monta($("#greca"));
  const rosso = getComputedStyle(document.documentElement).getPropertyValue("--rosso-copertina").trim() || "#a42b28";
  const resetModo = A[modo].monta({
    biglietto, copertina, img: copertina.querySelector("img"),
    apri: segnaAperto, E, ridotto: ridottoMoto, rosso
  }) || (() => {});

  copertina.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); copertina.apri(); }
  });

  // ── Richiudi ───────────────────────────────────────────
  $("#richiudi").addEventListener("click", () => {
    aperto = false;
    E.svuota();
    biglietto.dataset.stato = "chiuso";
    interno.inert = true;
    copertina.setAttribute("aria-expanded", "false");
    copertina.classList.remove("via", "carica", "carica-scoppio", "finito", "molla", "trascino");
    copertina.style.transform = "";
    biglietto.style.removeProperty("--giro");
    carosello.classList.remove("toccato");
    vistaScelta.classList.remove("toccato");
    resetModo();
    copertina.focus({ preventScroll: true });
  });

  function festa() {
    E.coriandoli(0, innerHeight, 80, { angolo: -Math.PI / 3 });
    E.coriandoli(innerWidth, innerHeight, 80, { angolo: -Math.PI * 2 / 3 });
    E.scintille(innerWidth / 2, innerHeight * 0.35, 30);
  }

  // ── Scelta ─────────────────────────────────────────────
  let inScelta = null;

  carosello.addEventListener("click", (e) => {
    const b = e.target.closest("[data-scegli]");
    if (!b) return;
    inScelta = C.regali.find((r) => r.id === b.dataset.scegli);
    $("#conferma-img").src = inScelta.foto;
    $("#conferma-img").alt = inScelta.nome;
    $("#conferma-titolo").textContent = inScelta.nome;
    $("#conferma-testo").textContent =
      `Confermi la tua scelta? ${C.mittente} riceverà una mail con il regalo che hai scelto.`;
    errore.hidden = true;
    btnOk.disabled = false;
    btnOk.textContent = "Sì, scelgo questo";
    dialog.showModal();
  });

  dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });

  btnOk.addEventListener("click", async () => {
    if (!inScelta) return;
    btnOk.disabled = true;
    btnOk.textContent = "Invio…";
    errore.hidden = true;
    try {
      await inviaMail(inScelta);
      salva(inScelta.id);
      dialog.close();
      mostraFatto(inScelta);
      festa();
    } catch (err) {
      console.error(err);
      const corpo = encodeURIComponent(`Ho scelto: ${inScelta.nome} (${inScelta.variante})`);
      const mailto = C.emailMittente
        ? `mailto:${C.emailMittente}?subject=${encodeURIComponent("Il mio regalo di Natale")}&body=${corpo}`
        : null;
      errore.innerHTML = "Non sono riuscito a inviare la scelta. Riprova" +
        (mailto ? `, oppure <a href="${mailto}">mandala via mail</a>.` : ".");
      errore.hidden = false;
      btnOk.disabled = false;
      btnOk.textContent = "Riprova";
    }
  });

  async function inviaMail(regalo) {
    const dati = {
      _subject: `🎁 ${C.destinatario} ha scelto: ${regalo.nome}`,
      _template: "table",
      _captcha: "false",
      Destinatario: C.destinatario,
      Regalo: `${regalo.nome} (${regalo.variante})`,
      Link: regalo.link,
      Data: new Date().toLocaleString("it-IT")
    };
    if (!C.emailMittente) {
      console.info("[prova] mail non inviata:", dati);
      await new Promise((r) => setTimeout(r, 700));
      return;
    }
    const res = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(C.emailMittente)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(dati)
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json().catch(() => ({}));
    if (json.success === "false" || json.success === false) throw new Error(json.message || "Invio fallito");
  }

  function mostraFatto(regalo) {
    $("#fatto-img").src = regalo.foto;
    $("#fatto-img").alt = regalo.nome;
    $("#fatto-foto").href = regalo.link;
    $("#fatto-nome").textContent = `${regalo.nome} · ${regalo.variante}`;
    $("#fatto-msg").textContent = `${C.mittente} ha ricevuto la tua scelta. Ora non ti resta che aspettare.`;
    vistaScelta.hidden = true;
    vistaFatto.hidden = false;
  }

  $("#cambia").addEventListener("click", () => {
    vistaFatto.hidden = true;
    vistaScelta.hidden = false;
    toccato();
  });

  function salva(id) {
    if (prova) return;
    try { localStorage.setItem(CHIAVE, id); } catch {}
  }

  if (!prova) try {
    const id = localStorage.getItem(CHIAVE);
    const r = id && C.regali.find((x) => x.id === id);
    if (r) mostraFatto(r);
  } catch {}
})();
