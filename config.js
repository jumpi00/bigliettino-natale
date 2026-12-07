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

  // Mail a chi fa il regalo, via Web3Forms (web3forms.com, gratis).
  // Ogni chiave è legata a una casella: si crea su web3forms.com inserendo la mail.
  // Una mail parte per ogni chiave. Senza chiavi la scelta viene solo simulata.
  chiaviWeb3Forms: [
    "33bed621-48a0-493e-bd65-eef64ec42de4",   // Giampi
    "",   // Ele (facoltativa)
  ],
  emailMittente: "giampaolozirone@gmail.com",   // solo per il link "mandatela via mail" se l'invio fallisce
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
