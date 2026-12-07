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
  // con il mouse si clicca e si usano le frecce, non si tocca né si scorre
  const mouse = matchMedia("(hover: hover) and (pointer: fine)").matches;
  $("#invito-testo").textContent = mouse ? A[modo].invito.replace(/^Tocca/, "Clicca") : A[modo].invito;
  if (mouse) $("#scorri").textContent = "Cliccate sui pallini per vedere l’altra";
  if (A[modo].freccia) $("#invito").dataset.freccia = A[modo].freccia;

  // ── Copertina: il disegno non deve finire sotto le scritte ──
  const fronte = $(".fronte");
  function misuraCopertina() {
    const testi = $(".cop-testi"), firma = $(".cop-da");
    const H = fronte.clientHeight, W = fronte.clientWidth;
    const aria = Math.min(28, H * 0.03);
    const alto = testi.offsetTop + testi.offsetHeight + aria;
    const basso = firma.offsetTop - aria;
    const libero = Math.max(120, basso - alto);
    // nell'immagine il disegno occupa dal 2,6% al 95,7% dell'altezza (il resto è trasparente)
    const SU = 0.026, GIU = 0.957, R = 960 / 1166;
    const h = Math.min(libero / (GIU - SU), (W * 1.12) / R, 1000);
    fronte.style.setProperty("--img-h", h + "px");
    fronte.style.setProperty("--img-y", alto - SU * h + h / 2 + (libero - (GIU - SU) * h) / 2 + "px");
    fronte.classList.add("misurata");
  }
  misuraCopertina();
  addEventListener("resize", misuraCopertina);
  if (document.fonts) document.fonts.ready.then(misuraCopertina);

  // ── Testi dalla config ─────────────────────────────────
  document.querySelectorAll("[data-testo]").forEach((el) => {
    el.textContent = C[el.dataset.testo] ?? "";
  });

  // ── Carosello dei regali ───────────────────────────────
  carosello.innerHTML = C.regali.map((r, i) => `
    <article class="slide" id="slide-${r.id}" role="group" aria-roledescription="regalo"
             aria-label="${i + 1} di ${C.regali.length}: ${r.nome}">
      <a class="slide-foto" href="${r.link}" target="_blank" rel="noopener"
         aria-label="Scopri ${r.nome} (si apre in una nuova scheda)">
        <img src="${r.foto}" alt="${r.nome}, ${r.variante}" draggable="false">
      </a>
      <div class="slide-info">
        <a class="link-btn" href="${r.link}" target="_blank" rel="noopener">Scopri di più</a>
        <button class="btn btn-primario" type="button" data-scegli="${r.id}">Scegliamo questa</button>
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
  $("#richiudi")?.addEventListener("click", () => {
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
    $("#conferma-titolo").textContent = "Scegliete questa?";
    $("#conferma-testo").textContent =
      `${C.mittente} riceveranno una mail con il regalo che avete scelto.`;
    errore.hidden = true;
    btnOk.disabled = false;
    btnOk.textContent = "Sì, questa";
    dialog.showModal();
    // Safari mette a fuoco un bottone e fa scorrere il foglio: lo riportiamo in cima
    dialog.scrollTop = 0;
    dialog.querySelector(".foglio-box").scrollTop = 0;
    document.activeElement?.blur();
  });

  // chiusura animata: il foglio riscende prima di chiudersi
  function chiudiFoglio() {
    if (!dialog.open || dialog.classList.contains("chiude")) return;
    dialog.classList.add("chiude");
    setTimeout(() => { dialog.close(); dialog.classList.remove("chiude"); }, ridottoMoto ? 0 : 280);
  }
  dialog.addEventListener("click", (e) => { if (e.target === dialog) chiudiFoglio(); });
  dialog.addEventListener("cancel", (e) => { e.preventDefault(); chiudiFoglio(); });
  dialog.querySelector('[value="annulla"]').addEventListener("click", (e) => { e.preventDefault(); chiudiFoglio(); });

  btnOk.addEventListener("click", async () => {
    if (!inScelta) return;
    btnOk.disabled = true;
    btnOk.textContent = "Invio…";
    errore.hidden = true;
    try {
      await inviaMail(inScelta);
      salva(inScelta.id);
      chiudiFoglio();
      mostraFatto(inScelta);
      festa();
    } catch (err) {
      console.error(err);
      const corpo = encodeURIComponent(`Abbiamo scelto: ${inScelta.nome} (${inScelta.variante})`);
      const mailto = C.emailMittente
        ? `mailto:${C.emailMittente}?subject=${encodeURIComponent("Il nostro regalo di Natale")}&body=${corpo}`
        : null;
      errore.innerHTML = "Non siamo riusciti a inviare la scelta. Riprovate" +
        (mailto ? `, oppure <a href="${mailto}">mandatela via mail</a>.` : ".");
      errore.hidden = false;
      btnOk.disabled = false;
      btnOk.textContent = "Riprova";
    }
  });

  async function inviaMail(regalo) {
    const chiavi = (C.chiaviWeb3Forms || []).filter(Boolean);
    const dati = {
      subject: `🎁 ${C.destinatario} hanno scelto: ${regalo.nome}`,
      from_name: "Bigliettino di Natale",
      Destinatario: C.destinatario,
      Regalo: `${regalo.nome} (${regalo.variante})`,
      Link: regalo.link,
      Data: new Date().toLocaleString("it-IT")
    };
    if (!chiavi.length || prova) {
      console.info("[prova] mail non inviata:", dati);
      await new Promise((r) => setTimeout(r, 700));
      return;
    }
    // una mail per ogni chiave (Giampi, Ele): basta che ne arrivi una
    const esiti = await Promise.allSettled(chiavi.map(async (access_key) => {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ access_key, ...dati })
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) throw new Error(json.message || `HTTP ${res.status}`);
    }));
    if (!esiti.some((e) => e.status === "fulfilled")) throw esiti[0].reason;
  }

  function mostraFatto(regalo) {
    $("#fatto-img").src = regalo.foto;
    $("#fatto-img").alt = regalo.nome;
    $("#fatto-foto").href = regalo.link;
    $("#fatto-nome").textContent = "";
    $("#fatto-msg").textContent = `${C.mittente} hanno ricevuto la vostra scelta. Ora non vi resta che aspettare.`;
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
