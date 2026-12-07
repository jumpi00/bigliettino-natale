// ─────────────────────────────────────────────────────────────
//  Impostazioni del biglietto: cambia solo questo file.
// ─────────────────────────────────────────────────────────────
window.BIGLIETTO = {
  destinatario: "Nome",          // chi riceve il regalo
  desinenza: "a",                // "Cara" → "a", "Caro" → "o"
  mittente: "Giampaolo",         // chi fa il regalo
  messaggio:
    "quest'anno il regalo lo scegli tu. Dentro ci sono due macchine per il caffè: " +
    "guardale con calma e dimmi quale ti piace di più. Al resto ci penso io.",

  // Animazione di apertura (confrontale tutte in aperture.html):
  // "pagina" | "fiocco" | "solleva" | "ante" | "polvere" | "neve" | "nevestelle" | "coriandoli"
  // Si può provare al volo aggiungendo all'indirizzo ?apertura=fiocco
  apertura: "neve",

  // Mail a chi fa il regalo, via FormSubmit (formsubmit.co, gratis, senza account).
  // Lascia vuoto per la modalità prova: la scelta viene solo simulata.
  // La prima scelta reale manda a questo indirizzo una mail di attivazione da confermare.
  emailMittente: "",

  regali: [
    {
      id: "vertuo-pop",
      nome: "Nespresso Vertuo Pop",
      variante: "Giallo mango",
      foto: "img/vertuo-pop.jpg",
      // TODO: link definitivo del prodotto
      link: "https://www.nespresso.com/it/it/search?q=vertuo%20pop"
    },
    {
      id: "inissia",
      nome: "De'Longhi Nespresso Inissia",
      variante: "Crema",
      foto: "img/inissia.jpg",
      // TODO: link definitivo del prodotto
      link: "https://www.amazon.it/s?k=De%27Longhi+Nespresso+Inissia+crema"
    }
  ]
};
