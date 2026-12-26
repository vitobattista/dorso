# Dorso

Web app per la mia libreria di casa: i libri fisici come dorsi su uno scaffale. Si aggiungono con il codice a barre o l'ISBN, si dividono in categorie (automatiche, modificabili a mano) e si importano o esportano in CSV. Aspetto minimale, stile iOS 27.

## Come funziona

- **Nessuna compilazione:** HTML, CSS e JavaScript semplici, adatti a GitHub Pages.
- **Dati:** dall'ISBN l'app interroga insieme il catalogo nazionale [SBN](https://opac.sbn.it), [Open Library](https://openlibrary.org) e la scheda Hoepli, e unisce i risultati.
- **Ricerca libera:** in Aggiungi si può cercare anche per titolo, autore o editore. I risultati di Hoepli, SBN e Open Library sono uniti in un elenco senza doppioni.
- **Copertine:** immagini di Open Library e delle librerie online (Amazon, IBS, Hoepli), cercate per ISBN. Se ne trova più d'una chiede quale edizione possiedo.
- **Servizio intermedio:** SBN e Hoepli non accettano richieste dirette da altri siti, quindi passano da `r.jina.ai`, che riceve solo l'ISBN o il titolo cercato. Senza chiave accetta 20 richieste al minuto. In futuro può sostituirlo un ponte Apps Script (costante `VIA` in `app.js`).
- **Codici a barre:** `BarcodeDetector` dove esiste, altrimenti ZXing (da jsDelivr).
- **Salvataggio, per ora:** i libri restano nella memoria del browser. `libreria.csv` contiene solo gli esempi iniziali e l'app **non lo riscrive**. Il backup si fa da CSV › *Esporta CSV*.

## File

```
index.html              la pagina
style.css               aspetto (colori e misure: variabili all'inizio del file)
app.js                  logica dell'app
libreria.csv            libri di esempio, con dati indicativi
manifest.webmanifest    nome e icona per "Aggiungi alla schermata Home"
sw.js                   cache per aprire l'app anche senza rete
icons/                  icone; icona-1024.png è l'originale
```

## Colonne del CSV

`isbn, titolo, autore, editore, anno, pagine, categoria, categoria_origine, stato, voto, data_acquisto, prezzo, posizione, lingua, altezza_cm, colore, note, copertina`

- `stato`: `da_leggere`, `in_lettura`, `letto`
- `categoria_origine`: `auto` o `manuale`
- `altezza_cm` e `pagine` decidono altezza e spessore del dorso
- `copertina`: indirizzo dell'immagine

L'importazione riconosce anche le intestazioni usate da Libib e Goodreads.

## Pubblicare

**Settings → Pages** → Deploy from a branch → `main` / `(root)`. Poi in Safari: **Condividi → Aggiungi alla schermata Home**.
Dopo ogni modifica ai file aumenta `VERSION` in `sw.js`.

## Da fare

- [ ] Salvataggio condiviso tra i dispositivi, con lettura e scrittura del CSV
- [x] Altre fonti per i titoli italiani che mancano su Open Library
- [ ] Ponte proprio al posto del servizio intermedio
- [ ] Copertine salvate come file, non solo come link
- [ ] Foto della copertina dalla versione web
