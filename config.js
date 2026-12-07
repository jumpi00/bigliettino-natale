// ─────────────────────────────────────────────────────────────
//  Impostazioni del biglietto: cambia solo questo file.
// ─────────────────────────────────────────────────────────────
window.BIGLIETTO = {
  destinatario: "Mamma e papà",  // chi riceve il regalo
  desinenza: "a",                // "Cara" → "a", "Caro" → "o"
  mittente: "Giampi & Ele",      // chi fa il regalo
  messaggio:
    "Quest’anno il regalo lo potete scegliere voi. Guardatele con calma.",

  // Animazione di apertura (confrontale tutte in aperture.html):
  // "pagina" | "fiocco" | "solleva" | "ante" | "polvere" | "neve" | "nevestelle" | "coriandoli"
  // Si può provare al volo aggiungendo all'indirizzo ?apertura=fiocco
  apertura: "neve",

  // Mail a chi fa il regalo, via FormSubmit (formsubmit.co, gratis, senza account).
  // Lascia vuoto per la modalità prova: la scelta viene solo simulata.
  // La prima scelta reale manda a questo indirizzo una mail di attivazione da confermare.
  emailMittente: "giampaolozirone@gmail.com",
  emailCopia: "eleonorazirone@gmail.com",   // riceve la stessa mail in copia
  // Con ?prova=1 nell'indirizzo la mail NON parte mai.

  regali: [
    {
      id: "vertuo-pop",
      nome: "Nespresso Vertuo Pop",
      variante: "Giallo mango",
      foto: "img/vertuo-pop.webp",
      // TODO: link definitivo del prodotto
      link: "https://www.nespresso.com/it/it/search?q=vertuo%20pop"
    },
    {
      id: "inissia",
      nome: "De'Longhi Nespresso Inissia",
      variante: "Crema",
      foto: "img/inissia.webp",
      // TODO: link definitivo del prodotto
      link: "https://www.amazon.it/s?k=De%27Longhi+Nespresso+Inissia+crema"
    }
  ]
};
