# Dorso

Web app per la mia libreria di casa: i libri fisici su mensole bianche, di copertina o di dorso. Si aggiungono con il codice a barre o l'ISBN, si dividono in categorie (automatiche, modificabili a mano) e si importano o esportano in CSV. Aspetto minimale, stile iOS 27.

## Come funziona

- **Nessuna compilazione:** HTML, CSS e JavaScript semplici, adatti a GitHub Pages.
- **Dati:** dall'ISBN l'app interroga insieme il catalogo nazionale [SBN](https://opac.sbn.it), [Open Library](https://openlibrary.org) e la scheda Hoepli, e unisce i risultati.
- **Ricerca libera:** in Aggiungi si può cercare anche per titolo, autore o editore. I risultati di Hoepli, SBN e Open Library sono uniti in un elenco senza doppioni.
- **Copertine:** immagini di Open Library e delle librerie online (Amazon, IBS, Hoepli), cercate per ISBN. Se ne trova più d'una chiede quale edizione possiedo.
- **Servizio intermedio:** SBN e Hoepli non accettano richieste dirette da altri siti, quindi passano da `r.jina.ai`, che riceve solo l'ISBN o il titolo cercato. Senza chiave accetta 20 richieste al minuto. In futuro può sostituirlo un ponte Apps Script (costante `VIA` in `app.js`).
- **Codici a barre:** `BarcodeDetector` dove esiste, altrimenti ZXing (da jsDelivr).
- **Accesso:** come in Silksong Tracker, con nome utente GitHub e token (`ghp_…`), che il Portachiavi iCloud salva e compila. Il sito è pubblico ma senza accesso non mostra nessun libro. Basta un token senza permessi: serve solo a dimostrare chi sono.
- **Dati:** il file `Dorso/libreria.csv` nel mio Google Drive, letto e scritto dal ponte `apps-script/Code.gs`. Il ponte chiede a GitHub di chi è il token e risponde solo al mio account. Nel repository non c'è nessun libro.
- **Sincronizzazione:** ogni modifica parte dopo un istante; all'apertura e al ritorno sull'app si scarica il file. Se lo stesso libro cambia su due dispositivi vince la modifica più recente. Senza rete si lavora in locale e si invia dopo. Se dal file spariscono all'improvviso più di metà dei libri, l'app si ferma e chiede cosa fare.
- **Copertine caricate:** da galleria, fotocamera o file. L'app le riduce, le conserva sul dispositivo e le invia al ponte, che le salva in `Dorso/copertine` su Drive; nel CSV resta solo il codice `up-…`.
- **Ricerca unica:** un solo campo cerca nella libreria e, quando smetto di scrivere, nei cataloghi. Tollera parole a metà e piccoli errori. Autore, editore, categoria, rivista, raccolta, stato e posizione diventano etichette che si sommano. Le edizioni della stessa opera stanno in una riga e si sceglie dalla copertina.
- **Riviste:** il titolo è la testata, il numero ha la sua colonna. Si aggiungono più numeri insieme (`1044, 1046-1049`), anche scrivendo `domus 1044-1046` nella ricerca. L'app dice quali numeri mancano. Un codice a barre 977 già visto fa riconoscere la testata.
- **Menu:** scendendo spinge giù tutta l'interfaccia (variabile `--giu`).
- **Scheda del libro:** scende dall'alto e spinge giù il resto della sua altezza (variabile `--sch`). Si chiude con la X, con Esc o toccando fuori; il libro resta sempre sulla mensola.
- **Mensole:** copertine in proporzione all'altezza reale e al formato dell'immagine. Toccando un libro si apre la sua scheda. I tasti Filtra e Ordina sono separati; copertine, dorsi o elenco si scelgono in Ordina.
- **Dorsi:** un solo colore, preso dalla copertina, e il solo titolo nel carattere dell'interfaccia (SF).
- **Completa i dati:** editore, anno, pagine e altezza mancanti. Da Menu → Completa i dati per tutta la libreria, o dalla scheda per un libro solo. Cerca in SBN per ISBN (anche a 10 cifre) e poi per titolo e autore; riempie solo i campi vuoti e propone le edizioni quando non è sicuro.
- **Elenco:** titolo e una riga di dati, con un campo che filtra a ogni lettera su tutti i dati del libro. In questa vista "Cerca" diventa "Aggiungi".
- **Raccolte:** gruppi di libri con un nome, da Menu → Raccolte o dalla scheda del libro. Un libro può stare in più raccolte; una raccolta esiste finché contiene almeno un libro.
- **Posizioni:** `Scatola 4` oppure `Scaffale A, mensola 2, sinistra`, con le mensole contate dall'alto. In Aggiungi si indica una volta la scatola che si sta riempiendo e vale per tutti i libri che seguono, anche per quelli già in libreria quando si riscansionano. In Menu → Posizioni si sposta tutto il contenuto di una scatola in un colpo.

## File

```
index.html              la pagina
style.css               aspetto (colori e misure: variabili all'inizio del file)
app.js                  logica dell'app
config.js               indirizzo del ponte Apps Script
apps-script/            codice del ponte (va incollato in script.google.com)
manifest.webmanifest    nome e icona per "Aggiungi alla schermata Home"
sw.js                   cache per aprire l'app anche senza rete
icons/                  icone; icona-1024.png è l'originale
```

## Colonne del CSV

`isbn, titolo, autore, editore, anno, pagine, categoria, categoria_origine, stato, voto, data_acquisto, prezzo, posizione, lingua, altezza_cm, colore, note, copertina, raccolte, numero, id, modificato`

- `voto` e `data_acquisto`: non più usati nell'app; restano nel file per non perdere i valori già presenti
- `stato`: `da_leggere`, `in_lettura`, `letto`
- `categoria_origine`: `auto` o `manuale`
- `altezza_cm` e `pagine` decidono altezza e spessore del dorso
- `posizione`: `Scatola N`, `Scaffale X, mensola N, sinistra|centro|destra` oppure testo libero
- `numero`: numero della rivista; per i libri resta vuoto
- `raccolte`: nomi separati da punto e virgola
- `copertina`: indirizzo dell'immagine
- `id` e `modificato`: li gestisce l'app; in una riga scritta a mano si lasciano vuoti

L'importazione riconosce anche le intestazioni usate da Libib e Goodreads.

## Ponte Apps Script

1. Su [script.google.com](https://script.google.com) → Nuovo progetto, nome *Dorso*. Impostazioni progetto → *Mostra il file manifest appsscript.json*.
2. Incollare `apps-script/Code.gs` e `apps-script/appsscript.json`.
3. Eseguire `setup` e autorizzare: crea la cartella e il file.
4. Esegui il deployment → Nuovo → App web, *Esegui come: io*, *Accesso: chiunque*. L'indirizzo `/exec` va in `config.js`.

Dopo una modifica al codice: Gestisci deployment → matita → Nuova versione, così l'indirizzo resta lo stesso.

## Pubblicare

**Settings → Pages** → Deploy from a branch → `main` / `(root)`. Poi in Safari: **Condividi → Aggiungi alla schermata Home**.
Dopo ogni modifica ai file aumenta `VERSION` in `sw.js`.

## Da fare

- [x] Salvataggio condiviso tra i dispositivi, con lettura e scrittura del CSV
- [x] Altre fonti per i titoli italiani che mancano su Open Library
- [x] SBN dal ponte personale (Hoepli passa ancora dal servizio intermedio)
- [ ] Copertine salvate come file, non solo come link
- [ ] Foto della copertina dalla versione web
