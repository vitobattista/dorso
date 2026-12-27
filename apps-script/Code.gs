/**
 * Dorso: ponte Google (Apps Script)
 * ---------------------------------
 * L'app è su GitHub Pages; questo script legge e scrive la libreria su Google Drive.
 *
 * Nel tuo Drive crea la cartella "Dorso" con il file libreria.csv: una riga per libro.
 *
 * Chi può usarlo: solo l'account GitHub scritto in PROPRIETARIO. L'app manda il token GitHub,
 * il ponte chiede a GitHub di chi è e risponde solo se è il tuo. Il token non viene salvato né
 * scritto nei registri: per qualche ora resta solo la sua impronta (SHA-256), per non chiedere a ogni richiesta.
 *
 * Accessi richiesti (vedi appsscript.json):
 *   - drive.file        vede SOLO i file creati da questo script, non il resto del Drive
 *   - external_request  per verificare il token su GitHub, consultare il catalogo SBN e leggere le copertine
 */

const PROPRIETARIO = 'vitobattista';
const CARTELLA = 'Dorso';
const FILE = 'libreria.csv';
const INTESTAZIONE = 'isbn,titolo,autore,editore,anno,pagine,categoria,categoria_origine,stato,voto,data_acquisto,prezzo,posizione,lingua,altezza_cm,colore,note,copertina,id,modificato\r\n';

const API_ = { entra: entra, leggiCsv: leggiCsv, scriviCsv: scriviCsv, leggi: leggi, immagine: immagine, salvaCopertina: salvaCopertina, copertina: copertina };

function doPost(e) {
  let req;
  try { req = JSON.parse((e && e.postData && e.postData.contents) || '{}'); } catch (err) { return json_({ ok: false, error: 'Richiesta non valida.' }); }
  try {
    if (!autorizzato_(req.token)) return json_({ ok: false, auth: false, error: 'Account GitHub non autorizzato.' });
    const fn = Object.prototype.hasOwnProperty.call(API_, req.fn) ? API_[req.fn] : null;
    if (!fn) return json_({ ok: false, error: 'Funzione sconosciuta.' });
    return json_({ ok: true, result: fn.apply(null, Array.isArray(req.args) ? req.args : []) });
  } catch (err) {
    return json_({ ok: false, error: String((err && err.message) || err) });
  }
}

function doGet() { return json_({ ok: true, app: 'Dorso', message: 'Ponte attivo. Apri l\'app dal sito.' }); }

function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

/* ---------- accesso ---------- */
function autorizzato_(token) {
  token = String(token || '').trim();
  if (!/^[A-Za-z0-9_]{20,255}$/.test(token)) return false;
  const cache = CacheService.getScriptCache();
  const chiave = 'T' + Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, token));
  const noto = cache.get(chiave);
  if (noto) return noto === 'si';
  const r = UrlFetchApp.fetch('https://api.github.com/user', {
    muteHttpExceptions: true, headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json' }
  });
  const code = r.getResponseCode();
  if (code !== 200 && code !== 401) throw new Error('GitHub non risponde (' + code + '): riprova fra poco.');
  const si = code === 200 && String(JSON.parse(r.getContentText()).login || '').toLowerCase() === PROPRIETARIO.toLowerCase();
  cache.put(chiave, si ? 'si' : 'no', si ? 7200 : 300);
  return si;
}

/* ---------- Google Drive ---------- */
const DRIVE = 'https://www.googleapis.com/drive/v3/files';
const UPLOAD = 'https://www.googleapis.com/upload/drive/v3/files';

function drive_(method, url, opts) {
  opts = opts || {};
  const p = { method: method, muteHttpExceptions: true, headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() } };
  if (opts.json) { p.contentType = 'application/json'; p.payload = JSON.stringify(opts.json); }
  if (opts.testo !== undefined) { p.contentType = 'text/csv; charset=UTF-8'; p.payload = Utilities.newBlob(opts.testo, 'text/csv').getBytes(); }
  if (opts.byte) { p.contentType = 'image/jpeg'; p.payload = opts.byte; }
  const r = UrlFetchApp.fetch(url, p);
  if (r.getResponseCode() >= 300) throw new Error('Google Drive (' + r.getResponseCode() + '): ' + r.getContentText().slice(0, 200));
  return opts.raw ? r : JSON.parse(r.getContentText() || '{}');
}

/** Id di un file creato da questo script: quello già noto, oppure cercato, oppure nuovo. */
function trova_(chiave, nome, mime, padre) {
  const props = PropertiesService.getScriptProperties(), noto = props.getProperty(chiave);
  if (noto) {
    const r = UrlFetchApp.fetch(DRIVE + '/' + noto + '?fields=id,trashed', { muteHttpExceptions: true, headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() } });
    if (r.getResponseCode() === 200 && !JSON.parse(r.getContentText()).trashed) return noto;
    // un errore temporaneo di Drive non deve far nascere un secondo file
    if (r.getResponseCode() !== 200 && r.getResponseCode() !== 404) throw new Error('Google Drive (' + r.getResponseCode() + '): riprova fra poco.');
  }
  let q = "name='" + nome + "' and trashed=false" + (mime ? " and mimeType='" + mime + "'" : '') + (padre ? " and '" + padre + "' in parents" : '');
  const l = drive_('get', DRIVE + '?fields=files(id)&pageSize=1&q=' + encodeURIComponent(q)).files || [];
  let id = l.length ? l[0].id : '';
  if (!id) {
    id = drive_('post', DRIVE + '?fields=id', { json: { name: nome, mimeType: mime || 'text/csv', parents: padre ? [padre] : undefined } }).id;
    if (!mime) drive_('patch', UPLOAD + '/' + id + '?uploadType=media', { testo: INTESTAZIONE });
  }
  props.setProperty(chiave, id);
  return id;
}
function cartella_() { return trova_('CARTELLA_ID', CARTELLA, 'application/vnd.google-apps.folder', ''); }
function file_() { return trova_('FILE_ID', FILE, '', cartella_()); }
function versione_(id) { return drive_('get', DRIVE + '/' + id + '?fields=md5Checksum').md5Checksum || ''; }

function conBlocco_(fn) {
  const l = LockService.getScriptLock();
  l.waitLock(20000);
  try { return fn(); } finally { l.releaseLock(); }
}
function contenuto_(id) {
  const rev = versione_(id);
  return { csv: drive_('get', DRIVE + '/' + id + '?alt=media', { raw: true }).getContentText('UTF-8'), rev: rev };
}

/* ---------- funzioni chiamate dall'app ---------- */
function entra() {
  return conBlocco_(function () {
    const c = cartella_(), f = file_();
    return { user: PROPRIETARIO, file: 'https://drive.google.com/file/d/' + f + '/view', cartella: 'https://drive.google.com/drive/folders/' + c };
  });
}
function leggiCsv() { return conBlocco_(function () { return contenuto_(file_()); }); }

/** Scrive solo se il file è ancora quello letto dall'app (rev); altrimenti restituisce quello attuale da unire. */
function scriviCsv(csv, rev) {
  csv = String(csv || '');
  if (csv.replace(/^\ufeff/, '').indexOf('isbn,titolo,') !== 0) throw new Error('Contenuto non valido: file non modificato.');
  return conBlocco_(function () {
    const id = file_();
    if (versione_(id) !== rev) { const c = contenuto_(id); c.conflitto = true; return c; }
    drive_('patch', UPLOAD + '/' + id + '?uploadType=media', { testo: csv });
    return { rev: versione_(id) };
  });
}

/* ---------- copertine caricate dall'app: Dorso/copertine/up-….jpg ---------- */
function cartellaCopertine_() { return trova_('COPERTINE_ID', 'copertine', 'application/vnd.google-apps.folder', cartella_()); }
function idCopertina_(codice, padre) {
  if (!/^up-[A-Za-z0-9]{6,40}$/.test(codice)) throw new Error('Copertina non valida.');
  const q = "name='" + codice + ".jpg' and trashed=false and '" + padre + "' in parents";
  const l = drive_('get', DRIVE + '?fields=files(id)&pageSize=1&q=' + encodeURIComponent(q)).files || [];
  return l.length ? l[0].id : '';
}
function salvaCopertina(codice, dati) {
  const m = /^data:image\/jpeg;base64,([A-Za-z0-9+\/=]+)$/.exec(String(dati || ''));
  if (!m || m[1].length > 3000000) throw new Error('Immagine non valida.');
  return conBlocco_(function () {
    const padre = cartellaCopertine_();
    let id = idCopertina_(codice, padre);
    if (!id) id = drive_('post', DRIVE + '?fields=id', { json: { name: codice + '.jpg', mimeType: 'image/jpeg', parents: [padre] } }).id;
    drive_('patch', UPLOAD + '/' + id + '?uploadType=media', { byte: Utilities.base64Decode(m[1]) });
    return true;
  });
}
function copertina(codice) {
  const id = conBlocco_(function () { return idCopertina_(codice, cartellaCopertine_()); });
  if (!id) return '';
  return 'data:image/jpeg;base64,' + Utilities.base64Encode(drive_('get', DRIVE + '/' + id + '?alt=media', { raw: true }).getBlob().getBytes());
}

/** Catalogo SBN: non accetta richieste dirette da altri siti. */
function leggi(url) {
  if (!/^https:\/\/opac\.sbn\.it\/opacmobilegw\/(search|full)\.json\?/.test(url)) throw new Error('Indirizzo non ammesso.');
  const r = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
  if (r.getResponseCode() !== 200) throw new Error('SBN (' + r.getResponseCode() + ')');
  return r.getContentText('UTF-8');
}

/** Copertine delle librerie: servono all'app per ricavarne il colore del dorso. */
function immagine(url) {
  if (!/^https:\/\/(www\.ibs\.it\/images|copertine\.hoepli\.it)\//.test(url)) throw new Error('Indirizzo non ammesso.');
  const r = UrlFetchApp.fetch(url, { muteHttpExceptions: true }), b = r.getBlob();
  if (r.getResponseCode() !== 200 || !/^image\//.test(b.getContentType())) throw new Error('Immagine non disponibile.');
  return 'data:' + b.getContentType() + ';base64,' + Utilities.base64Encode(b.getBytes());
}

/** Da eseguire una volta dall'editor: chiede le autorizzazioni, crea il file e verifica lettura e scrittura. */
function setup() {
  const d = entra(), c = leggiCsv(), w = scriviCsv(c.csv, c.rev);
  if (w.conflitto || leggiCsv().csv !== c.csv) throw new Error('La prova di scrittura non è riuscita.');
  const gh = UrlFetchApp.fetch('https://api.github.com/users/' + PROPRIETARIO, { muteHttpExceptions: true }).getResponseCode();
  Logger.log('Tutto pronto.\nFile: ' + d.file + '\nGitHub: ' + (gh === 200 ? 'raggiungibile' : 'risposta ' + gh));
}
