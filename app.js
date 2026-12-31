/* Dorso: la libreria come scaffale. Dati: una riga di CSV per libro. */
{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const COL=['isbn','titolo','autore','editore','anno','pagine','categoria','categoria_origine','stato','voto','data_acquisto','prezzo','posizione','lingua','altezza_cm','colore','note','copertina','raccolte','numero'];
/* nel file ci sono anche id e modificato: servono a sincronizzare i dispositivi */
const FILECOL=[...COL,'id','modificato'];
const LAB={isbn:'ISBN',titolo:'Titolo',numero:'Numero',autore:'Autore',editore:'Editore',anno:'Anno',pagine:'Pagine',categoria:'Categoria',stato:'Stato',prezzo:'Prezzo €',posizione:'Posizione',lingua:'Lingua',altezza_cm:'Altezza cm',colore:'Colore del dorso',note:'Note'};
const ST={da_leggere:'Da leggere',in_lettura:'In lettura',letto:'Letti'},ST1={da_leggere:'Da leggere',in_lettura:'In lettura',letto:'Letto'};
const BASE=['Grafica','Tipografia','Design','Branding','Colore','Fotografia','Architettura','Arte','Illustrazione','Fumetti','Narrativa','Poesia','Saggistica','Storia','Scienza','Informatica','Didattica','Cucina','Viaggi','Ragazzi','Riviste'];
const NOCAT='Da classificare';
const RULES=[['Fumetti',/fumett|comic|manga|graphic novel|coconino|\bbao\b|lizard|panini/],['Tipografia',/tipograf|typograph|\btype\b|lettering|caratter/],['Colore',/\bcolor[ei]?\b|colour/],['Branding',/brand|marketing|pubblicit|advertis|logo/],['Fotografia',/fotograf|photograph/],['Architettura',/architett|architect/],['Grafica',/grafic|graphic|layout|poster|manifest/],['Design',/design|progett/],['Illustrazione',/illustra/],['Informatica',/javascript|python|\bcss\b|programma|coding|software/],['Cucina',/cucina|ricett|cook|pane\b/],['Didattica',/didattic|scuola|manuale per|esercizi/],['Storia',/\bstoria\b|history/],['Poesia',/poesi|poetry|versi\b/],['Arte',/\barte\b|\bart\b|pittura/],['Viaggi',/viagg|travel|guida (di|a)/],['Narrativa',/romanzo|racconti|novel/]];
const IC={ord:'<path d="M8 5v14M4.500 15.500 8 19l3.500-3.500M16 19V5M12.500 8.500 16 5l3.500 3.500"/>',shelf:'<path d="M4 4h4v16H4zM10 4h4v16h-4zM16.2 5.2l3.6-.8 2.4 14.800-3.600.8z" transform="translate(-1)"/>',cover:'<path d="M6 3h11a1.500 1.500 0 0 1 1.500 1.500V21H7a2 2 0 0 1-2-2V4a1 1 0 0 1 1-1zM5 19a2 2 0 0 1 2-2h11.500M9 7.500h5.500"/>',list:'<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',grid:'<rect x="4" y="4" width="6.500" height="6.500" rx="1.800"/><rect x="13.500" y="4" width="6.500" height="6.500" rx="1.800"/><rect x="4" y="13.500" width="6.500" height="6.500" rx="1.800"/><rect x="13.500" y="13.500" width="6.500" height="6.500" rx="1.800"/>',scan:'<path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2M8 8.500v7M11 8.500v7M13.500 8.500v7M16 8.500v7"/>',search:'<circle cx="11" cy="11" r="6.500"/><path d="m16 16 4.500 4.500"/>',file:'<path d="M6 3h8l5 5v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM14 3v5h5M4 13h15M4 17h15M10 13v8"/>',plus:'<path d="M12 5v14M5 12h14"/>',x:'<path d="m6 6 12 12M18 6 6 18"/>',cam:'<path d="M4 8a2 2 0 0 1 2-2h1.500L9 4h6l1.500 2H18a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><circle cx="12" cy="12.500" r="3.500"/>',l:'<path d="m14.500 6-6 6 6 6"/>',r:'<path d="m9.500 6 6 6-6 6"/>',book:'<path d="M12 6c-2-1.500-5-2-8-2v14c3 0 6 .5 8 2 2-1.500 5-2 8-2V4c-3 0-6 .5-8 2zM12 6v14"/>',ok:'<path d="m5 12.500 4.500 4.500L19 7"/>',fil:'<path d="M4 7h16M7 12h10M10 17h4"/>',sx:'<path d="M20 12H4M10 6l-6 6 6 6"/>',dx:'<path d="M4 12h16M14 6l6 6-6 6"/>',piu:'<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3"/>',box:'<path d="M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8"/>'};
const ic=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;

/* ---------- stato ---------- */
const web=!self.claude?.use;
let books=new Map(),db=null,sample=null,assets=null,dls=null,lim={},ready=false,mem=false;
let S={v:'libreria',cat:'',st:'',pos:'',rac:'',aut:'',edi:'',tes:'',mode:'copertine',sort:'categoria',sel:'',q:'',fil:false};
try{const o=JSON.parse(localStorage.dorso_vista||'{}');for(const k of['mode','sort'])if(o[k])S[k]=o[k]}catch{}
if(!['copertine','dorsi','elenco'].includes(S.mode))S.mode='copertine';
const keep=()=>{try{localStorage.dorso_vista=JSON.stringify({mode:S.mode,sort:S.sort})}catch{}};
const hash=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);h^=h>>>13;h=Math.imul(h,0x5bd1e995);return(h^h>>>15)>>>0};
const uid=()=>'b'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const all=()=>[...books.values()],catOf=b=>b.categoria||NOCAT;
const cats=(l=all())=>{const m={};l.forEach(b=>m[catOf(b)]=(m[catOf(b)]||0)+1);return Object.entries(m).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]))};

/* ---------- posizioni ----------
   Una sola colonna, leggibile anche nel CSV: "Scatola 4" oppure "Scaffale A, mensola 2, sinistra".
   Le mensole si contano dall'alto. Sinistra, centro e destra bastano a trovare un libro e reggono agli spostamenti. */
const ZONE=['sinistra','centro','destra'];
const leggiPos=v=>{v=String(v||'').trim();if(!v)return{t:''};let m=/^(?:scatola|scatolone|box)\s+(.+)$/i.exec(v);if(m)return{t:'box',n:m[1].toUpperCase()===m[1]||/\d/.test(m[1])?m[1].toUpperCase():m[1]};
  m=/^scaffale\s+([^\s,]+)(?:,?\s*mensola\s+(\d+))?(?:,?\s*(sinistra|centro|destra))?$/i.exec(v);if(m)return{t:'sca',s:m[1].toUpperCase(),m:m[2]||'',z:(m[3]||'').toLowerCase()};return{t:'x',x:v}};
const scriviPos=p=>p.t==='box'?p.n?'Scatola '+p.n:'':p.t==='sca'?p.s?['Scaffale '+p.s,p.m&&'mensola '+p.m,p.z].filter(Boolean).join(', '):'':p.t==='x'?(p.x||'').trim():'';
const posKey=v=>{const p=leggiPos(v);return p.t==='box'?'1 '+p.n:p.t==='sca'?`0 ${p.s} ${String(p.m||0).padStart(3,'0')} ${ZONE.indexOf(p.z)+1}`:p.t==='x'?'2 '+p.x:'9'};
const posCmp=(a,b)=>posKey(a).localeCompare(posKey(b),'it',{numeric:true});
const posti=(l=all())=>{const m={};l.forEach(b=>{if(b.posizione)m[b.posizione]=(m[b.posizione]||0)+1});return Object.entries(m).sort((a,b)=>posCmp(a[0],b[0]))};
let QUI='';try{QUI=localStorage.dorso_qui||''}catch{}
const setQui=v=>{QUI=v;try{v?localStorage.dorso_qui=v:localStorage.removeItem('dorso_qui')}catch{}};

/* ---------- raccolte ----------
   Un libro può stare in più raccolte: nel CSV i nomi sono separati da punto e virgola. Una raccolta esiste finché contiene almeno un libro. */
const nomeRac=v=>String(v||'').replace(/[;|]+/g,',').replace(/\s+/g,' ').trim().slice(0,60);
const racIn=b=>[...new Set(String(b.raccolte||'').split(/[;|]/).map(nomeRac).filter(Boolean))];
const raccolte=(l=all())=>{const m={};l.forEach(b=>racIn(b).forEach(r=>m[r]=(m[r]||0)+1));return Object.entries(m).sort((a,b)=>a[0].localeCompare(b[0],'it',{numeric:true}))};
const conRac=(b,n,si)=>{const l=racIn(b).filter(x=>x!==n);if(si)l.push(n);return{...b,raccolte:l.join('; ')}};

/* ---------- riviste ----------
   Una rivista è una riga come le altre: il titolo è la testata, il numero ha la sua colonna. */
const TESTATE=['Abitare','Casabella','Domus','Eye','Interni','Linea grafica','Ottagono','Progetto grafico'];
const riv=b=>!!b.numero||b.categoria==='Riviste',nome=b=>b.numero?`${b.titolo}, n. ${b.numero}`:b.titolo;
const perNum=(a,b)=>String(a.numero||'').localeCompare(String(b.numero||''),'it',{numeric:true});
const qn=(n,u,p)=>`${n} ${n===1?u:p}`;
const quanti=l=>{const r=l.filter(riv).length,b=l.length-r;return[(b||!r)&&qn(b,'libro','libri'),r&&qn(r,'rivista','riviste')].filter(Boolean).join(' e ')};
const mieTest=()=>{const m={};all().filter(riv).forEach(b=>m[b.titolo]=(m[b.titolo]||0)+1);return Object.entries(m).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'it'))};
const testate=()=>{const m=mieTest().map(x=>x[0]);return[...m,...TESTATE.filter(t=>!m.some(x=>plain(x)===plain(t)))]};
const haiRiv=(t,n)=>all().find(b=>riv(b)&&plain(b.titolo)===plain(t)&&plain(b.numero)===plain(n));
/* "1044, 1046-1049" diventa l'elenco dei numeri */
const numeri=v=>{const o=[];for(let p of String(v).split(/[,;]+/)){p=p.trim();if(!p)continue;const m=/^(\d{1,6})\s*[-–]\s*(\d{1,6})$/.exec(p);if(m&&+m[2]>+m[1]&&m[2]-m[1]<60)for(let i=+m[1];i<=+m[2];i++)o.push(String(i));else if(/^[\d\s]+$/.test(p))o.push(...p.split(/\s+/));else o.push(p.slice(0,30))}return[...new Set(o)].slice(0,60)};
const rivista=q=>{const m=/^(.+?)\s+(?:n\.?\s*)?(\d{1,6}(?:\s*[-–,]\s*\d{1,6})*)$/i.exec(q.trim());if(!m)return null;const w=PA(m[1]),t=w.length&&testate().find(x=>{const y=PA(x);return w.every(a=>y.some(b=>par(a,b)>0))});return t?{t,n:numeri(m[2])}:null};
const serie=t=>{const n=[...new Set(all().filter(b=>riv(b)&&plain(b.titolo)===plain(t)&&/^\d+$/.test(b.numero)).map(b=>+b.numero))].sort((a,b)=>a-b);if(n.length<2)return'';const mm=[];if(n.at(-1)-n[0]<400)for(let i=n[0];i<n.at(-1);i++)if(!n.includes(i))mm.push(i);
  return`${t}: hai ${n.length} numeri, dal ${n[0]} al ${n.at(-1)}.${mm.length>12?` Ne mancano ${mm.length}.`:mm.length?` ${mm.length===1?'Manca il':'Mancano'} ${mm.join(', ')}.`:' Non ne manca nessuno.'}`};
const nuovaRiv=(t,n,x={})=>{const o=all().filter(b=>riv(b)&&plain(b.titolo)===plain(t)).at(-1)||{};return clean({titolo:o.titolo||t,numero:n,editore:o.editore,lingua:o.lingua||'it',altezza_cm:o.altezza_cm,isbn:o.isbn,categoria:'Riviste',categoria_origine:'manuale',posizione:QUI,...x})};

/* ---------- ISBN ---------- */
const c13=s=>(10-[...s.slice(0,12)].reduce((t,d,i)=>t+d*(i%2?3:1),0)%10)%10;
const isbnOk=raw=>{let s=String(raw||'').toUpperCase().replace(/[^0-9X]/g,'');
  if(s.length===10&&/^\d{9}[\dX]$/.test(s)&&[...s].reduce((t,c,i)=>t+(c==='X'?10:+c)*(10-i),0)%11===0){s='978'+s.slice(0,9);return s+c13(s)}
  return /^\d{13}$/.test(s)&&c13(s)===+s[12]?s:''};
const langOf=i=>/^(97888|97912)/.test(i)?'it':/^978[01]/.test(i)?'en':/^(9782|97910)/.test(i)?'fr':/^9783/.test(i)?'de':/^97884/.test(i)?'es':'';

/* ---------- CSV ---------- */
const parse=t=>{t=t.replace(/^\ufeff/,'');const h=t.split(/\r?\n/)[0],sep=[',',';','\t'].sort((a,b)=>h.split(b).length-h.split(a).length)[0];
  const R=[];let r=[],f='',q=false;
  for(let i=0;i<t.length;i++){const c=t[i];
    if(q){if(c==='"'){if(t[i+1]==='"'){f+='"';i++}else q=false}else f+=c}
    else if(c==='"'&&f==='')q=true;else if(c===sep){r.push(f);f=''}
    else if(c==='\n'){r.push(f.replace(/\r$/,''));R.push(r);r=[];f=''}else f+=c}
  if(f||r.length){r.push(f.replace(/\r$/,''));R.push(r)}
  return R.filter(r=>r.some(x=>x.trim()))};
const ALIAS={isbn:['isbn','isbn13','eanisbn13','ean','isbn10','upcisbn10','barcode'],titolo:['titolo','title'],autore:['autore','autori','author','authors','creators'],editore:['editore','publisher'],anno:['anno','yearpublished','year','publishdate','publicationdate','datapubblicazione'],pagine:['pagine','pages','numberofpages','length','pagecount'],categoria:['categoria','category','genre','genere','collection','tags','bookshelves'],categoria_origine:['categoriaorigine'],stato:['stato','status','exclusiveshelf','readstatus'],voto:['voto','rating','myrating'],data_acquisto:['dataacquisto','purchasedate','dateadded','added'],prezzo:['prezzo','price'],posizione:['posizione','location','callnumber'],lingua:['lingua','language'],altezza_cm:['altezzacm','altezza','height'],colore:['colore','color'],note:['note','notes','privatenotes'],copertina:['copertina'],raccolte:['raccolte','raccolta','collections'],numero:['numero','fascicolo','issue'],id:['id'],modificato:['modificato']};
const normSt=s=>{s=String(s||'').toLowerCase().replace(/[^a-z]/g,'');return /^(inlettura|currentlyreading|reading|inprogress|incorso)$/.test(s)?'in_lettura':/^(letto|letti|read|completed|finito)$/.test(s)?'letto':'da_leggere'};
const hex=c=>/^#[0-9a-f]{6}$/i.test(c)?c.toLowerCase():'';
const PAL=['#e8472b','#f4f1ea','#1d5fa8','#ffd23a','#111111','#1b8a55','#f2f2f2','#c92f64','#5bb7d6','#7a3fa0','#f28a1c','#23406b','#e9e4d8','#b3121d','#8a8f94','#19474a'];
const HGT={Grafica:26,Fotografia:26,Arte:24,Architettura:24,Design:22,Fumetti:25,Branding:23,Illustrazione:26,Riviste:28,Cucina:25,Colore:23,Tipografia:22.5};
const clean=o=>{const b={};for(const k of COL)b[k]=String(o[k]??'').trim().slice(0,k==='note'?4000:k==='raccolte'?1500:300);
  b.isbn=isbnOk(b.isbn)||b.isbn.replace(/[="]/g,'');b.stato=ST[b.stato]?b.stato:normSt(b.stato);b.anno=(b.anno.match(/\d{4}/)||[''])[0];
  b.pagine=(b.pagine.match(/\d+/)||[''])[0];b.voto=+b.voto>=1?String(Math.min(5,Math.round(+b.voto))):'';
  const h=parseFloat(b.altezza_cm.replace(',','.'));b.altezza_cm=h>=8&&h<=60?String(h):'';
  b.lingua=b.lingua||langOf(b.isbn);
  if(!b.categoria){b.categoria=auto(b);b.categoria_origine='auto'}else if(!b.categoria_origine)b.categoria_origine='manuale';
  b.colore=hex(b.colore)||PAL[hash(b.titolo+b.autore+b.numero)%PAL.length];
  b.posizione=scriviPos(leggiPos(b.posizione));b.raccolte=racIn(b).join('; ');b.numero=b.numero.replace(/^n(?:\.|umero)?\s*(?=\d)/i,'').slice(0,30);
  if(!/^([\w-]*|https:\/\/[\w.-]+\/[^\s"'<>]*)$/.test(b.copertina))b.copertina='';
  b.id=/^[\w-]{1,80}$/.test(o.id||'')?o.id:uid();b.modificato=/^\d{4}-\d\d-\d\dT[\d:.]+Z$/.test(o.modificato||'')?o.modificato:'';if(o.esempio)b.esempio=true;return b};
const auto=b=>{if(/^977/.test(b.isbn)||b.numero)return'Riviste';const s=(b.titolo+' '+b.editore).toLowerCase();return(RULES.find(r=>r[1].test(s))||[''])[0]};
const senzaId=new WeakSet(); // righe scritte a mano nel file, ancora senza id
const fromCsv=t=>{const R=parse(t);if(R.length<2)return[];const H=R[0].map(h=>h.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g,''));
  const ix={};for(const k of FILECOL){for(const a of ALIAS[k]){const i=H.indexOf(a);if(i>=0){(ix[k]??=[]).push(i)}}}
  if(!ix.titolo&&!ix.isbn)return null;
  return R.slice(1).map(r=>{const o={};for(const k in ix)o[k]=ix[k].map(i=>r[i]).find(x=>x&&x.trim())||'';
    if(H.includes('bookshelves')||H.includes('tags'))o.categoria=(o.categoria||'').split(/[,;]/)[0].replace(/^(to-read|read|currently-reading)$/,'');
    if(!o.titolo&&o.isbn)o.titolo='ISBN '+o.isbn;return o}).filter(o=>o.titolo).map(o=>{const b=clean(o);if(b.id!==o.id)senzaId.add(b);return b})};
const Q=v=>/[",\n\r]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v;
const toCsv=l=>[FILECOL.join(','),...l.map(b=>FILECOL.map(k=>Q(String(b[k]??''))).join(','))].join('\r\n')+'\r\n';

/* ---------- salvataggio ---------- */
const chain=new Map();
const strip=b=>{const o={};for(const k in b)if(b[k]!==undefined)o[k]=b[k];return o};
const write=(id,fn)=>{const p=(chain.get(id)||Promise.resolve()).then(fn).catch(async e=>{if(e?.code==='rate_limited'||/rate|limit/i.test(e?.message||'')){await new Promise(r=>setTimeout(r,3000));return fn()}throw e});
  chain.set(id,p.catch(()=>{}));p.catch(()=>toast('Non sono riuscito a salvare. Controlla la connessione e riprova.'));return p};
const memSave=()=>{if(mem)try{localStorage.dorso_libri=JSON.stringify(all().map(strip))}catch{}};
const put=b=>{if(web)b.modificato=new Date().toISOString();books.set(b.id,b);memSave();queue();return db?write(b.id,()=>db.doc('libri/'+b.id).set(strip(b))):Promise.resolve()};
const drop=id=>{books.delete(id);memSave();queue();return db?write(id,()=>db.doc('libri/'+id).delete()):Promise.resolve()};
const many=async(list,fn,label)=>{let i=0,ko=0;const n=list.length;await Promise.all([1,2,3,4].map(async()=>{while(i<n){const x=list[i++];if(i%10===0)toast(`${label} ${i} di ${n}`);try{await fn(x)}catch{ko++}}}));return ko};

/* ---------- aspetto dei libri ---------- */
const lum=h=>{const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2]};
const ACC=['#ff4b2b','#ffd400','#1557d6','#111111','#ffffff','#17a05d','#ff8fb8','#8ad4f0'];
/* sullo scaffale nessun libro supera 30 cm: oltre i 28 la crescita rallenta, così un volume enorme (o una misura sbagliata) non allontana tutte le mensole */
const look=b=>{const h=hash(b.titolo+b.autore+(b.numero||'')),L=lum(b.colore),i=L>.3?'#101010':'#ffffff';
  const A=ACC.filter(a=>Math.abs(lum(a)-L)>.18&&a!==i),a=A[h%A.length]||'#ffd400';
  const vero=+b.altezza_cm||(HGT[b.categoria]||20.5)+(h%5-2)*.35,cm=vero>28?+Math.min(30,28+(vero-28)*.25).toFixed(2):vero,w=Math.max(2.5,Math.min(6.4,1.3+(+b.pagine||220)*.0066));
  /* dorso: solo il titolo, sempre in SF; una riga se ci sta, altrimenti due */
  const t=b.titolo.split(/[:.]\s/)[0]+(b.numero?' '+b.numero:''),n=t.length,word=Math.max(...t.split(/\s+/).map(x=>x.length)),av=cm-2,cw=.57;let f=Math.min(w*.5,1.75,av/(n*cw)),two=false;
  if(f<1.35&&/\s/.test(t)){const g=Math.min(w*.37,1.6,av/(n*cw*.62),av/(word*cw));if(g>f){two=true;f=g}}
  return{h,i,a,cm,w,t,two,f:Math.max(1.05,f),tf:Math.min(17,Math.max(8,Math.min(118/word,60/Math.sqrt(n))))}};
const sur=a=>{const p=(a||'').split(/\s*[&;]\s*/)[0].trim();if(p.includes(','))return p.split(',')[0];const w=p.split(' ');return/^(de|di|da|le|la|van|von|del|della)$/i.test(w.at(-2)||'')?w.slice(-2).join(' '):w.at(-1)};
const art=(l,b)=>{const{h,a,i}=l,v=(h>>>5)%8,p=k=>(h>>>k)%10;const o=x=>`<svg viewBox="0 0 100 145" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${x}</svg>`;
  if(v===0)return o(`<circle cx="${40+p(3)*3}" cy="92" r="34" fill="${a}"/><circle cx="${62-p(4)*2}" cy="92" r="17" fill="${b.colore}"/>`);
  if(v===1)return o([0,1,2,3,4,5].map(n=>`<rect x="0" y="${62+n*10}" width="100" height="${1.500+n*1.300}" fill="${n%3===p(2)%3?i:a}"/>`).join(''));
  if(v===2)return o(`<path d="M0 126V${60+p(3)*2}L100 126z" fill="${a}"/><path d="M100 126V${52+p(5)*2}L38 126z" fill="${i}" opacity=".9"/>`);
  if(v===3)return o(Array.from({length:20},(_,n)=>`<rect x="${8+n%5*17}" y="${58+(n/5|0)*17}" width="16" height="16" fill="${(h>>>n)&1?a:i}" opacity="${(h>>>(n+3))&1?1:.13}"/>`).join(''));
  if(v===4)return o(`<path d="M50 126a38 38 0 0 1 0-76z" fill="${a}"/><path d="M50 50a38 38 0 0 1 0 76z" fill="${i}"/>`);
  if(v===5)return o([32,25,18,11,4].map((r,n)=>`<circle cx="50" cy="90" r="${r}" fill="${n%2?b.colore:n===2?i:a}"/>`).join(''));
  if(v===6)return o(`<rect x="50" y="50" width="50" height="76" fill="${a}"/><rect x="${20+p(4)}" y="${66+p(3)}" width="44" height="44" fill="${i}"/>`);
  return o([0,1,2,3].map(n=>`<path d="M-5 ${72+n*14}c25-${18+p(3)} 45 ${18+p(5)} 110-4" fill="none" stroke="${n===p(2)%4?i:a}" stroke-width="6"/>`).join(''))};
const css=(b,l)=>`--cm:${l.cm};--w:${l.w.toFixed(2)};--b:${b.colore};--i:${l.i};--f:${l.f.toFixed(2)};--tf:${l.tf.toFixed(1)}cqw`;
const broken=new Set();
/* copertine caricate da me: nel CSV c'è solo il codice (up-…). L'immagine sta in Dorso/copertine su Drive e in copia su questo dispositivo */
const FOTO=new Map(),chieste=new Set(),mia=c=>web&&!!c&&!/^https/.test(c);let sospese=0,arrivo=0;
const idb=(m,f)=>new Promise((ok,ko)=>{const o=indexedDB.open('dorso',1);o.onupgradeneeded=()=>o.result.createObjectStore('foto');o.onerror=()=>ko(o.error);o.onsuccess=()=>{const d=o.result,t=d.transaction('foto',m),q=f(t.objectStore('foto'));t.oncomplete=()=>{d.close();ok(q?.result)};t.onerror=t.onabort=()=>{d.close();ko(t.error)}}});
const arrivata=()=>{clearTimeout(arrivo);arrivo=setTimeout(()=>{if(S.v==='libreria')stendi();placeDetail()},120)};
const prendi=async c=>{if(chieste.has(c))return;chieste.add(c);let d='';try{d=(await idb('readonly',s=>s.get(c)))?.d||''}catch{}
  if(!d&&SY.token)try{d=await ponte('copertina',c);if(d)await idb('readwrite',s=>s.put({d,up:true},c)).catch(()=>{})}catch{}
  if(d){FOTO.set(c,d);arrivata()}};
const invia=async()=>{if(!SY.token||invia.on)return;invia.on=true;try{const[k,v]=await Promise.all([idb('readonly',s=>s.getAllKeys()),idb('readonly',s=>s.getAll())]);let n=v.filter(x=>!x.up).length;sospese=n;
    for(let i=0;i<k.length;i++)if(!v[i].up){await ponte('salvaCopertina',k[i],v[i].d);await idb('readwrite',s=>s.put({d:v[i].d,up:true},k[i]));sospese=--n}}
  catch{}finally{invia.on=false;const e=$('#sync');if(e)e.innerHTML=syncBox()}};
const src=c=>!c||broken.has(c)?'':/^https/.test(c)?c:mia(c)?FOTO.get(c)||(prendi(c),''):'/_blob/'+c;
const face=(l,b)=>`${art(l,b)}<b lang="${E(b.lingua||'it')}">${E(b.numero?b.titolo:l.t)}</b><i>${b.numero?'n. '+E(b.numero):E(b.autore)}</i>`;
const cover=(b,l=look(b))=>{const u=b._foto||src(b.copertina);return`<span class="cv f${l.h%5}">${u?`<img alt="" ${b._foto?'':`data-cov="${E(b.copertina)}" data-t="${E(b.id)}"`} src="${E(u)}">`:face(l,b)}</span>`};
const spine=(b,big)=>{const l=look(b),on=S.sel===b.id;return`<button class="book ${on?'on':''}" data-b="${b.id}" style="${css(b,l)}" aria-label="${E(b.titolo)}, ${E(b.autore)}" title="${E(b.titolo)}"><span class="sp ${b.lingua==='it'?'it':''} ${l.two?'two':''}"><b>${E(l.t)}</b></span>${big||on?cover(b,l):''}</button>`};
const solo=b=>{const l=look(b);return`<span class="solo" style="${css(b,l)}">${cover(b,l)}</span>`};
const dorso=b=>{const l=look(b);return`<span class="book" style="${css(b,l)}"><span class="sp ${b.lingua==='it'?'it':''} ${l.two?'two':''}"><b>${E(l.t)}</b></span></span>`};

/* ---------- ordinamento ---------- */
const hsl=h=>{const[r,g,b]=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255),M=Math.max(r,g,b),m=Math.min(r,g,b),d=M-m,l=(M+m)/2,s=d?d/(1-Math.abs(2*l-1)):0;let u=0;if(d)u=M===r?((g-b)/d+6)%6:M===g?(b-r)/d+2:(r-g)/d+4;return[u*60,s,l]};
const ckey=b=>{const[h,s,l]=hsl(b.colore);return s<.18||l>.93||l<.09?1000+(1-l)*100:(h+20)%360};
const SORT={colore:['Colore',(a,b)=>ckey(a)-ckey(b)],titolo:['Titolo',(a,b)=>a.titolo.localeCompare(b.titolo,'it')||perNum(a,b)],autore:['Autore',(a,b)=>sur(a.autore).localeCompare(sur(b.autore),'it')||a.titolo.localeCompare(b.titolo,'it')],altezza:['Altezza',(a,b)=>look(b).cm-look(a).cm],categoria:['Categoria',(a,b)=>catOf(a).localeCompare(catOf(b),'it')||(riv(a)&&riv(b)?a.titolo.localeCompare(b.titolo,'it')||perNum(a,b):look(a).cm-look(b).cm)],posizione:['Posizione',(a,b)=>posCmp(a.posizione,b.posizione)||a.titolo.localeCompare(b.titolo,'it')||perNum(a,b)],mescola:['Mescola',(a,b)=>hash(a.id)-hash(b.id)]};
if(!SORT[S.sort])S.sort='categoria';
const liscio=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
/* ---------- ricerca ----------
   Ignora accenti e maiuscole, accetta parole a metà e, se non trova altro, piccoli errori di battitura. In cima chi corrisponde meglio. */
const PA=t=>plain(String(t||'')).split(' ').filter(Boolean);
const lev=(a,b,m)=>{if(Math.abs(a.length-b.length)>m)return 9;let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const q=[i];for(let j=1;j<=b.length;j++)q[j]=Math.min(p[j]+1,q[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]));p=q}return p[b.length]};
const par=(t,w)=>{if(w===t)return 1;if(w.startsWith(t))return .85;if(t.length>2&&w.includes(t))return .5;if(t.length<4||/\d/.test(t)||w[0]!==t[0]&&w[1]!==t[1])return 0;const m=t.length>7?2:1;return lev(t,w,m)<=m||w.length>t.length&&lev(t,w.slice(0,t.length),m)<=m?.4:0};
const PESI={titolo:10,numero:9,autore:8,raccolte:5,posizione:5,editore:4,categoria:4,isbn:4,anno:3,stato:3,note:1},parole=new WeakMap();
const indice=b=>{let x=parole.get(b);if(!x)parole.set(b,x=Object.keys(PESI).map(k=>[PESI[k],PA(k==='stato'?ST1[b.stato]:k==='categoria'?catOf(b):b[k])]));return x};
const punti=(b,q)=>{let s=0,f='';for(const t of q){let m=0,g='';for(const[p,ws]of indice(b))for(const w of ws){const v=par(t,w);if(v*p>m){m=v*p;g=v===.4?w:''}}if(!m)return null;if(g)f+=(f?' ':'')+g;s+=m}return{b,s,f}};
let corretto='';
const cerca=(l,q)=>{const t=PA(q);corretto='';if(!t.length)return l;let r=l.map(b=>punti(b,t)).filter(Boolean);const e=r.filter(x=>!x.f);if(e.length)r=e;r.sort((a,b)=>b.s-a.s||a.b.titolo.localeCompare(b.b.titolo,'it')||perNum(a.b,b.b));if(r[0]?.f)corretto=r[0].f;return r.map(x=>x.b)};
const segna=(v,q)=>{const t=PA(q);return String(v||'').split(/(\s+)/).map(w=>t.length&&PA(w).some(y=>t.some(x=>par(x,y)>0))?`<mark>${E(w)}</mark>`:E(w)).join('')};
/* criteri attivi, mostrati come etichette sopra le mensole */
const autIn=b=>(b.autore||'').split(/\s+&\s+/).filter(Boolean);
const CRI={tes:['Rivista',b=>riv(b)?[b.titolo]:[]],aut:['Autore',autIn],cat:['Categoria',b=>[catOf(b)]],rac:['Raccolta',racIn],pos:['Posizione',b=>[b.posizione||'-']],edi:['Editore',b=>b.editore?[b.editore]:[]],st:['Stato',b=>[b.stato]]};
const dici=(k,v)=>k==='st'?ST[v]:k==='pos'&&v==='-'?'Senza posizione':v;
const passa=b=>Object.keys(CRI).every(k=>!S[k]||CRI[k][1](b).includes(S[k]));
const elenca=(k,l=all())=>{const m=new Map();l.forEach(b=>CRI[k][1](b).forEach(v=>m.set(v,(m.get(v)||0)+1)));return[...m]};
const view=()=>{const l=all().filter(passa);return S.q.trim()?cerca(l,S.q):l.sort(SORT[S.sort][1])};
const pulisci=()=>{S.eq='';for(const k in CRI)S[k]='';S.q=''};

/* ---------- disegno ---------- */
const desk=matchMedia('(min-width:900px)'),calmo=matchMedia('(prefers-reduced-motion:reduce)');
const row=b=>`<button class="li" data-b="${b.id}"><span class="chip" style="background:${b.colore}"></span><div><b>${E(nome(b))}</b><small>${E([b.autore,catOf(b),b.posizione].filter(Boolean).join(' · '))}</small></div><small>${ST1[b.stato]}</small></button>`;
const chips=(t,k,o)=>`<div class="${o.length>5?'cat':''}"><h2>${t}</h2><span class="cs">${o.map(([v,l,n])=>`<button class="ch" data-f="${k}" data-k="${E(v)}" aria-pressed="${S[k]===v}">${E(l)}${n?`<sup>${n}</sup>`:''}</button>`).join('')}</span></div>`;
const etichette=()=>Object.keys(CRI).filter(k=>S[k]).map(k=>`<button class="tk" data-tk="${k}" aria-label="Togli ${E(dici(k,S[k]))}"><span>${E(dici(k,S[k]))}</span>${ic('x')}</button>`).join('')+(S.q.trim()?`<button class="tk" data-tk="q" aria-label="Togli la ricerca"><span>“${E(S.q.trim())}”</span>${ic('x')}</button>`:'');
/* un solo campo per cercare e aggiungere: sotto il titolo su desktop, in basso su telefono */
const tools=()=>{const mob=!desk.matches,lib=S.v==='libreria'&&books.size>0,T=$('#tools'),B=$('#bar');$('#fil')?.remove();B.innerHTML='';B.hidden=!lib||!mob;if(!lib){if(T)T.innerHTML='';return}
  const n=Object.keys(CRI).filter(k=>S[k]).length,c=S.mode==='elenco'?`<button class="tl" data-a="cerca" aria-label="Aggiungi un libro">${ic('plus')}Aggiungi</button>`:`<button class="tl cer" data-a="cerca" aria-label="Cerca o aggiungi">${ic('search')}${mob?'Cerca':'Cerca o aggiungi'}</button>`,f=(k,t,i)=>`<button class="tl" data-a="fil" data-k="${k}" aria-expanded="${S.fil===k}">${mob?'':ic(i)}${t}${k==='filtra'&&n?`<sup>${n}</sup>`:''}</button>`,fo=f('filtra','Filtra','fil')+f('ordina','Ordina','ord'),s=`<button class="tl ${mob?'k':''}" data-v="scansiona" aria-label="Scansiona un codice">${ic('scan')}${mob?'':'Scansiona'}</button>`;
  T.innerHTML=(mob?'':c+fo+s)+etichette();T.classList.toggle('et',mob);if(mob)B.innerHTML=c+fo+s;
  if(!S.fil)return;const d=document.createElement('div'),g=(t,k,tutti,l)=>l.length?chips(t,k,[['',tutti],...l.map(([v,n])=>[v,dici(k,v),n])]):'';d.id='fil';
  d.innerHTML=S.fil==='ordina'?chips('Ordina per','sort',Object.entries(SORT).map(([k,v])=>[k,v[0]]))+chips('Mostra','mode',[['copertine','Copertine'],['dorsi','Dorsi'],['elenco','Elenco']])
    :g('Stato','st','Tutti',Object.keys(ST).map(k=>[k,all().filter(b=>b.stato===k).length]).filter(x=>x[1]))+g('Categoria','cat','Tutte',cats())+g('Riviste','tes','Tutte',mieTest())+g('Raccolta','rac','Tutte',raccolte())+(posti().length?g('Posizione','pos','Ovunque',elenca('pos').sort((a,b)=>a[0]==='-'?1:b[0]==='-'?-1:posCmp(a[0],b[0]))):'');
  mob?$('#app').append(d):T.after(d)};
const conta=()=>{const e=$('#cnt');if(!e)return;const T=S.rac||S.tes||'Libreria';$('.hero h1').textContent=T;$('.hero h1').className=T.length>12?'lun':'';
  if(S.q.trim()||Object.keys(CRI).some(k=>S[k])){const x=S.tes?serie(S.tes):'';e.innerHTML=`${x?E(x):list.length?quanti(list)+'.':'Nessun titolo.'} <button data-a="reset">Mostra tutti</button>`}
  else e.textContent=quanti(all())+'.'};
/* il menu scende e spinge giù tutto il resto della stessa altezza */
const menu=o=>{const m=$('#men');if(o)m.innerHTML=[['libreria','Libreria'],['scansiona','Aggiungi'],['raccolte','Raccolte'],['categorie','Categorie'],['posizioni','Posizioni'],...(web&&incompleti().length?[['completa','Completa i dati']]:[]),['csv','File CSV']].map(([v,t])=>`<button data-v="${v}" ${S.v===v?'aria-current="page"':''}>${t}</button>`).join('')+(SY.token?'<button class="sm" data-a="esci">Esci</button>':'');
  m.classList.toggle('open',o);m.inert=!o;$('#app').style.setProperty('--giu',o?m.offsetHeight+'px':'0px');$('#main').inert=o||!!S.sel&&!desk.matches;$('#bar').inert=o;$('#pan').inert=o||!S.sel;$('#uni').inert=o||!U.on;const b=$('#mb');b.textContent=o?'Chiudi':'Menu';b.setAttribute('aria-expanded',o)};
/* ricerca nei cataloghi: H.l sono i risultati, H.p la pagina */
let H={q:'',l:[],p:0,more:false,run:0,n:0};
const opKey=b=>plain((b.titolo||'').split(/\.\s/)[0])+'|'+plain(sur(b.autore||'')||'');
/* le edizioni della stessa opera stanno in una riga sola */
const opere=()=>{const m=new Map();H.l.forEach((b,n)=>{const k=opKey(b);(m.get(k)||m.set(k,[]).get(k)).push({...b,n})});return[...m.entries()]};
const thumb=(b,c='')=>`<span class="th ${c}"><i>${E((b.titolo||'?')[0])}</i>${b.img?`<img src="${E(b.img)}" alt="" loading="lazy" data-th>`:''}</span>`;
const miaEd=b=>all().find(x=>b.isbn?x.isbn===b.isbn:plain(x.titolo)===plain(b.titolo)&&x.anno===b.anno);
const ceLhai=b=>`<span class="dv">${b.esempio?'Negli esempi':'Ce l’hai'+(b.posizione?', '+E(b.posizione):'')}</span>`;
const rigaOp=([k,l],q)=>{const b=l.find(x=>x.img)||l[0],a=U.ap===k,own=l.map(miaEd).find(Boolean),alt=!own&&all().find(x=>opKey(x)===k),uno=l.length===1;
  return`<div class="li hit">${thumb(b)}<div><b>${segna(b.titolo,q)}</b><small>${segna(b.autore,q)}</small>${uno?`<small>${segna([b.editore,b.anno].filter(Boolean).join(', '),q)}</small>`:`<button class="lk" data-ap="${E(k)}" aria-expanded="${a}">${a?'Chiudi':l.length+' edizioni'}</button>`}${alt?`<small>Hai già un’altra edizione</small>`:own&&!uno?'<small>Ne hai già una</small>':''}</div>${own&&uno?ceLhai(own):uno?`<button class="pl" data-hit="${l[0].n}" aria-label="Aggiungi ${E(b.titolo)}">${ic('plus')}</button>`:`<button class="pl" data-ap="${E(k)}" aria-label="Scegli l’edizione di ${E(b.titolo)}">${ic(a?'x':'plus')}</button>`}</div>
  ${a&&!uno?`<div class="edz"><p>Tocca la copertina che hai</p><div>${[...l].sort((x,y)=>!!y.img-!!x.img||(y.anno||0)-(x.anno||0)).map(e=>{const o=miaEd(e);return`<button data-hit="${e.n}" ${o?'disabled':''}>${thumb(e,'g')}${E(e.editore||'Editore non indicato')}<small>${o?'Ce l’hai':E(e.anno||'')}</small></button>`}).join('')}</div></div>`:''}`};
/* ---------- ricerca unica: la mia libreria e i cataloghi insieme ---------- */
const U={on:false,q:'',ap:'',t:0,isbn:''};
const isbnDi=q=>{const z=q.replace(/[\s-]/g,'');return/^(\d{9}[\dXx]|\d{13})$/.test(z)?isbnOk(z):''};
const apriUni=(q='')=>{subito();menu(false);S.fil=false;tools();U.on=true;U.q=q;U.ap='';const e=$('#uni');e.innerHTML=`<form id="funi" class="cima"><label class="field">${ic('search')}<input id="q" type="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Cerca o aggiungi" aria-label="Titolo, autore, editore, rivista, scatola o ISBN" value="${E(q)}"><button type="button" class="x" data-a="svuota" aria-label="Svuota" ${q?'':'hidden'}>${ic('x')}</button></label><button type="button" data-a="fineuni">Chiudi</button></form><p id="umsg" class="mut" role="status"></p><div id="ur"></div>`;
  e.inert=false;e.classList.add('on');e.scrollTop=0;$('#main').inert=true;const i=$('#q');i.focus({preventScroll:true});i.setSelectionRange(q.length,q.length);uniRis();if(q)uniCerca(0)};
const chiudiUni=()=>{if(!U.on)return;U.on=false;clearTimeout(U.t);H.run=H.run?H.run+1:0;const e=$('#uni');e.classList.remove('on');e.inert=true;$('#main').inert=false;document.activeElement?.blur?.()};
/* i cataloghi partono da soli quando smetto di scrivere */
const uniCerca=(ms=800)=>{clearTimeout(U.t);const q=U.q.trim();if(!web||q.length<3||isbnDi(q)||rivista(q)){if(H.q&&H.q!==q)H={q:'',l:[],p:0,more:false,run:0,n:H.n};return}if(H.q===q)return;H={q:'',l:[],p:0,more:false,run:0,n:H.n};U.t=setTimeout(()=>{if(U.on&&U.q.trim()===q)hunt(q)},ms)};
const uniRis=()=>{const e=$('#ur');if(!e||!U.on)return;const q=U.q.trim(),t=PA(q);$('[data-a=svuota]').hidden=!U.q;
  const sg=(k,v,n,c)=>`<button class="ch" data-sg="${k}" data-k="${E(v)}">${c?`<small>${CRI[k][0]}</small>`:''}<span>${E(dici(k,v))}</span><small>${n}</small></button>`,sec=(h,x,n)=>`<section><h2>${h}${n===undefined?'':`<small>${n}</small>`}</h2>${x}</section>`,cs=x=>`<div class="cs">${x}</div>`;
  const rv=`<button class="btn" data-a="rivnew">Aggiungi riviste</button>`;
  if(!t.length){const P=elenca('pos').sort((a,b)=>a[0]==='-'?1:b[0]==='-'?-1:posCmp(a[0],b[0])),R=raccolte();
    e.innerHTML=(books.size?sec('Vai subito a',cs(Object.keys(ST).map(k=>[k,all().filter(b=>b.stato===k).length]).filter(x=>x[1]).map(x=>sg('st',...x)).join('')))+(R.length?sec('Raccolte',cs(R.map(x=>sg('rac',...x)).join(''))):''):'')
      +sec('Riviste',cs(mieTest().map(x=>sg('tes',...x)).join(''))+rv)+(books.size?sec('Categorie',cs(cats().map(x=>sg('cat',...x)).join(''))):'')+(P.some(x=>x[0]!=='-')?sec('Posizioni',cs(P.map(x=>sg('pos',...x)).join(''))):'');return}
  const i=isbnDi(q);if(i){e.innerHTML=`<div class="riga"><div><b>${/^977/.test(i)?'Codice di una rivista':'ISBN riconosciuto'}</b><small>${i}</small></div><button class="btn p" data-a="uisbn">${/^977/.test(i)?'Aggiungi i numeri':'Cerca il libro'}</button></div>`;return}
  const R=rivista(q),mia=R?all().filter(b=>riv(b)&&plain(b.titolo)===plain(R.t)&&R.n.includes(b.numero)).sort(perNum):cerca(all(),q),co=R?'':corretto,un=[...new Set(mia.map(b=>riv(b)?b.titolo:''))],ser=un.length===1&&un[0]?serie(un[0]):'';
  let h='';if(co)h+=`<p class="mut">Risultati per <b>${E(co)}</b></p>`;
  if(!R){const l=[];for(const k in CRI)for(const[v,n]of elenca(k)){const w=PA(dici(k,v));if(v!=='-'&&w.length&&t.every(x=>w.some(y=>{const p=par(x,y);return p>.4||co&&p>0})))l.push([k,v,n])}if(l.length)h+=cs(l.sort((a,b)=>b[2]-a[2]).slice(0,8).map(x=>sg(...x,true)).join(''))}
  if(R){const nu=R.n.filter(n=>!haiRiv(R.t,n));if(nu.length)h+=`<div class="riga"><div><b>${E(R.t)}, ${nu.length===1?'n. '+E(nu[0]):nu.length+' numeri'}</b><small>${nu.length===1?'Non ce l’hai ancora':'Dal '+E(nu[0])+' al '+E(nu.at(-1))}${QUI?', andranno in '+E(QUI):''}</small></div><button class="btn p" data-a="rivadd">Aggiungi</button></div>`}
  const lim=desk.matches?8:5,x=b=>`<button class="li" data-b="${b.id}"><span class="mc ${b.numero?'riv':''}" style="${vars(b)}">${cover(b)}</span><div><b>${segna(nome(b),q)}</b><small>${segna(b.autore||[b.editore,b.anno].filter(Boolean).join(', '),q)}</small></div>${b.posizione?`<span class="dv">${E(b.posizione)}</span>`:''}</button>`;
  const A=R&&!mia.length?'':sec('Nella tua libreria',mia.length?`<div class="lst">${mia.slice(0,lim).map(x).join('')}</div>${ser?`<p class="mut">${E(ser)}</p>`:''}<button class="btn" data-a="mensole">${mia.length===1?'Vedilo sulla mensola':'Vedi '+(mia.length>lim?'tutti e '+mia.length:'tutti')+' sulle mensole'}</button>`:'<p class="mut">Non c’è ancora.</p>',mia.length);
  const O=H.q===q?opere():[],B=R?'':sec('Da aggiungere',(!web?'<p class="mut">La ricerca nei cataloghi funziona nella versione web.</p>':q.length<3?'<p class="mut">Scrivi almeno tre lettere.</p>':`${H.cor&&H.q===q?`<p class="mut">Nei cataloghi non c’è “${E(q)}”: ecco <b>${E(H.cor)}</b></p>`:''}${O.length?`<div class="lst">${O.map(o=>rigaOp(o,H.cor||q)).join('')}</div>`:''}${H.q!==q||H.run?`<p class="mut">${wait('Cerco nei cataloghi…')}</p>`:O.length?'':`<p class="mut">${H.ko?'I cataloghi italiani non rispondono: riprova fra un minuto.':'Nessun catalogo lo conosce. Prova con meno parole.'}</p>`}`)+`<div class="row">${H.q===q&&H.more&&!H.run?'<button class="btn" data-a="more">Mostra altri</button>':''}<button class="btn" data-a="manual">Compila a mano</button></div>`,O.length||undefined);
  e.innerHTML=h+`<div class="due">${A}${B}</div>`};

/* ---------- aggiunta di riviste ---------- */
let RV=null;
const rvFoglio=(x={})=>{RV={t:'',n:'',a:'',e:'',isbn:'',...x};openSheet(`<form class="sheet" id="friv"><div class="sh"><button type="button" data-a="cancel">Annulla</button><h2>Aggiungi riviste</h2><button class="p" id="rvok">Aggiungi</button></div>
  ${RV.isbn&&!RV.t?'<p class="mut">Codice di una rivista che non conosco ancora: scrivi la testata, la prossima volta la riconosco.</p>':''}
  <div class="frm"><label class="wide">Testata<input id="rvt" required maxlength="80" autocomplete="off" placeholder="Domus" value="${E(RV.t)}"></label><label>Numeri<input id="rvn" required maxlength="200" autocomplete="off" placeholder="1044, 1046-1049" value="${E(RV.n)}"></label><label>Anno<input id="rva" inputmode="numeric" maxlength="4" autocomplete="off" value="${E(RV.a)}"></label><label class="wide">Editore<input id="rve" maxlength="80" autocomplete="off" value="${E(RV.e)}"></label></div>
  <div class="cs" id="rvs"></div><p class="mut sm" id="rvse"></p><div class="ant" id="rvp"></div>${QUI?`<p class="mut sm">Andranno in ${E(QUI)}.</p>`:''}</form>`,'riv');rvVedi();$(RV.t?'#rvn':'#rvt').focus()};
const rvVedi=()=>{const w=PA(RV.t),n=numeri(RV.n),t=RV.t.trim(),nu=t?n.filter(x=>!haiRiv(t,x)):[];
  $('#rvs').innerHTML=testate().filter(x=>plain(x)!==plain(t)&&w.every(a=>PA(x).some(y=>par(a,y)>0))).slice(0,8).map(x=>`<button type="button" class="ch" data-rvt="${E(x)}">${E(x)}</button>`).join('');
  $('#rvse').textContent=t&&serie(t)||'Puoi scrivere più numeri insieme.';
  $('#rvp').innerHTML=t?n.slice(0,30).map(x=>{const h=haiRiv(t,x),b=h||nuovaRiv(t,x);return`<div class="${h?'gia':''}"><span class="mc riv" style="${vars(b)}">${cover(b)}</span>n. ${E(x)}${h?'<small>Ce l’hai</small>':''}</div>`}).join(''):'';
  const k=$('#rvok');k.disabled=!nu.length;k.textContent=nu.length>1?`Aggiungi ${nu.length}`:'Aggiungi'};
const rvMetti=async(t,n,x={})=>{const l=n.filter(y=>!haiRiv(t,y)).map(y=>nuovaRiv(t,y,x));if(!l.length)return;await many(l,b=>{session.unshift(b.id);return put(b)},'Aggiungo');render();uniRis();const T=l[0].titolo;
  toast(l.length===1?`${nome(l[0])} aggiunta`:`${l.length} numeri di ${T} aggiunti`,'Annulla',async()=>{await many(l,b=>drop(b.id),'Tolgo');render();uniRis()})};
const V={
libreria(){
  if(!books.size)return`<div class="page"><h1 class="big-t">Lo scaffale è vuoto</h1><p class="mut">Inquadra il codice a barre sul retro di un libro, cercalo per titolo oppure importa un CSV che hai già.</p><div class="row"><button class="btn p" data-v="scansiona">${ic('scan')}Scansiona un libro</button><button class="btn" data-a="cerca">Cerca un titolo</button><button class="btn" data-a="import">Importa CSV</button></div></div>`;
  return`<div id="inn"><div class="hero"><h1>Libreria</h1><p id="cnt"></p></div><div class="tools" id="tools"></div><div id="sh"></div><div class="page" id="foot">${demo()}</div></div>`},
categorie(){const cs=cats();return`<div class="page"><h1 class="big-t">Categorie</h1><p class="mut">Assegnate in automatico quando aggiungi un libro. Se ne cambi una a mano, resta la tua.</p>
  ${books.size&&all().some(b=>!b.categoria)?`<div class="note"><p>${all().filter(b=>!b.categoria).length} libri sono senza categoria.</p><button class="btn p" data-a="autocat">Categorizza ora</button></div>`:''}
  <div class="lst">${cs.map(([c,n])=>`<div class="li"><button data-c="${E(c)}" style="display:flex;align-items:center;gap:14px;flex:1;text-align:left;min-height:48px"><div style="flex:1"><b>${E(c)}</b><small>${quanti(all().filter(b=>catOf(b)===c))}</small></div><span class="minis">${all().filter(b=>catOf(b)===c).slice(0,9).map(b=>`<span style="background:${b.colore};height:${Math.min(44,look(b).cm*1.500)}px"></span>`).join('')}</span></button>${c===NOCAT?'':`<button class="btn" style="min-height:44px;padding:0 14px" data-ren="${E(c)}">Rinomina</button>`}</div>`).join('')||'<p style="padding:18px">Le categorie compaiono con il primo libro.</p>'}</div></div>`},
scansiona(){return`<div class="page"><h1 class="big-t">Aggiungi</h1>
  <div class="note qui"><p>${QUI?`I libri e le riviste che aggiungi vanno in <b>${E(QUI)}</b>.`:'Stai riempiendo una scatola? Indicala una volta e vale per tutto quello che aggiungi.'}</p><button class="btn" data-a="qui">${QUI?'Cambia':'Scegli dove'}</button></div>
  <button class="field finto" data-a="cerca">${ic('search')}Titolo, autore, editore o ISBN</button>
  <p id="msg" role="status" class="mut"></p>
  <div class="view" id="vw"><div class="frame"><div class="bars"></div></div><p id="vp">Inquadra il codice a barre sul retro</p></div>
  <div class="row"><button class="btn p" id="live">${ic('scan')}<span>Scansione dal vivo</span></button><label class="btn" tabindex="0">${ic('cam')}Fotografa il codice<input type="file" id="fbar" accept="image/*" capture="environment" hidden></label></div>
  <div class="row"><button class="btn" data-a="rivnew">Aggiungi riviste</button><button class="btn" data-a="manual">Compila a mano</button></div>
  <div id="sess">${sess()}</div></div>`},
raccolte(){const R=raccolte();return`<div class="page"><h1 class="big-t">Raccolte</h1><p class="mut">Gruppi di libri scelti da te, per un corso, un progetto o un anno. Lo stesso libro può stare in più raccolte.</p>
  ${R.length?`<div class="lst">${R.map(([v,n])=>`<div class="li"><button data-rac="${E(v)}" style="display:flex;align-items:center;gap:14px;flex:1;text-align:left;min-height:48px"><div style="flex:1"><b>${E(v)}</b><small>${quanti(all().filter(b=>racIn(b).includes(v)))}</small></div><span class="minis">${all().filter(b=>racIn(b).includes(v)).slice(0,9).map(b=>`<span style="background:${b.colore};height:${Math.min(44,look(b).cm*1.500)}px"></span>`).join('')}</span></button><button class="btn" style="min-height:44px;padding:0 14px" data-racmod="${E(v)}">Modifica</button></div>`).join('')}</div>`:''}
  ${books.size?`<button class="btn p" data-a="racnew">${ic('plus')}Nuova raccolta</button>`:'<p>Prima aggiungi qualche libro, poi potrai raccoglierli qui.</p>'}</div>`},
posizioni(){const P=posti(),z=all().filter(b=>!b.posizione).length,li=(v,t,n)=>`<div class="li"><button data-p="${E(v)}" style="display:flex;align-items:center;gap:14px;flex:1;text-align:left;min-height:48px">${ic(leggiPos(v).t==='sca'?'shelf':'box')}<div style="flex:1"><b>${E(t)}</b><small>${quanti(all().filter(b=>v==='-'?!b.posizione:b.posizione===v))}</small></div></button><button class="btn" style="min-height:44px;padding:0 14px" data-sposta="${E(v)}">${v==='-'?'Assegna':'Sposta'}</button></div>`;
  return`<div class="page"><h1 class="big-t">Posizioni</h1><p class="mut">Scrivi un numero su ogni scatola e indicalo mentre aggiungi i libri. Quando monterai gli scaffali, sposti tutta la scatola in una volta.</p>
  <div class="lst">${P.map(([v,n])=>li(v,v,n)).join('')}${z?li('-','Senza posizione',z):''}${books.size?'':'<p style="padding:18px">Le posizioni compaiono con il primo libro.</p>'}</div>
  <button class="btn" data-v="scansiona">${ic('scan')}Riempi una scatola</button></div>`},
completa(){const l=incompleti(),st=CO.st==='fine'&&!l.some(b=>CO.ris.has(b.id))?'':CO.st;if(!l.length)return`<div class="page"><h1 class="big-t">Completa i dati</h1><p class="mut">Non manca niente: ogni libro ha editore, anno, pagine e altezza.</p></div>`;
  const riga=(b,d)=>`<div class="li" data-co="${b.id}">${mcv(b)}<div><b>${E(b.titolo)}</b><small>${d}</small></div><small class="es"></small></div>`,T=`<h1 class="big-t">Completa i dati</h1>`;
  if(st!=='fine')return`<div class="page">${T}<p class="mut">${qn(l.length,'libro ha','libri hanno')} dati mancanti. Li cerco nei cataloghi e prima di salvare decidi tu. Quello che hai scritto non cambia.</p>
    ${st?`<div class="cop"><div class="row"><b id="cop" role="status">Cerco 1 di ${l.length}</b><button class="btn" data-a="cost">Ferma</button></div><i><u id="cob"></u></i></div>`:`<button class="btn p" data-a="coce">${ic('search')}Cerca nei cataloghi</button>`}
    <div class="lst" id="col">${l.map(b=>riga(b,'Manca: '+elCampi(manca(b)))).join('')}</div></div>`;
  const g=n=>l.filter(b=>{const x=CO.ris.get(b.id);return x&&(n===0?!x.length:n===1?x.length===1&&x.sicuro:x.length>1||x.length===1&&!x.sicuro)}),ko=l.filter(b=>CO.ris.get(b.id)?.ko).length,a=g(1),m=g(2),z=g(0),H=(t,n,p)=>`<div class="coh"><h2>${t}<small>${n}</small></h2>${p?`<p class="mut">${p}</p>`:''}</div>`;
  return`<div class="page">${T}
  ${a.length?H('Trovati',a.length,'Togli la spunta se qualcosa non torna.')+`<div class="lst">${a.map(b=>`<label class="li pick">${mcv(b)}<div><b>${E(b.titolo)}</b><small class="piu">${E(dice(nuovi(b,CO.ris.get(b.id)[0])))}</small></div><input type="checkbox" data-cos="${b.id}" ${CO.sel.get(b.id)===0?'checked':''}></label>`).join('')}</div>`:''}
  ${m.length?H('Scegli la tua edizione',m.length,'Controlla anno e pagine sul libro. Se non c’è la tua, lascia vuoto.')+m.map(b=>`<div class="lst cod"><div class="li">${mcv(b)}<div><b>${E(b.titolo)}</b><small>${E([b.autore,b.editore].filter(Boolean).join(', '))}</small></div></div>${CO.ris.get(b.id).map((e,i)=>`<label class="li pick"><div><b>${E(edDi(e)[0])}</b><small>${E(edDi(e).slice(1).join(', '))}</small></div><input type="radio" name="co${b.id}" data-coe="${b.id}" value="${i}" ${CO.sel.get(b.id)===i?'checked':''}></label>`).join('')}</div>`).join(''):''}
  ${z.length?H('Non trovati',z.length,'Scrivi tu quello che sai, il resto può restare vuoto.'+(ko?` Per ${qn(ko,'libro','libri')} il catalogo non ha risposto: riprova più tardi.`:''))+`<div class="lst">${z.map(b=>`<div class="li man">${mcv(b)}<div><b>${E(b.titolo)}</b><div class="mi">${manca(b).map(k=>`<label>${CK[k]}${k==='altezza_cm'?' cm':''}<input data-com="${b.id}" data-k="${k}" ${k==='editore'?'':'inputmode="decimal"'} value="${E(CO.man[b.id]?.[k]||'')}"></label>`).join('')}</div></div></div>`).join('')}</div>`:''}
  <div class="cof"><button class="btn p" id="cogo" data-a="cofi" ${quantiCo()?'':'disabled'}>${quantiCo()?`Completa ${qn(quantiCo(),'libro','libri')}`:'Scegli almeno un libro'}</button><button class="btn" data-a="cost">Annulla</button></div></div>`},
csv(){const l=all().sort(SORT.titolo[1]),v=l.slice(0,60),T=['titolo','numero','autore','editore','anno','categoria','stato','isbn'];return`<div class="page" style="max-width:none"><h1 class="big-t">libreria.csv</h1><p class="mut">${quanti(l)}, una riga per ciascuno. ${SY.token?`Il file è nella cartella Dorso del tuo Google Drive${/^https:\/\/drive\.google\.com\//.test(SY.file)?`: <a href="${E(SY.file)}" target="_blank" rel="noopener" style="color:inherit">aprilo</a>`:''}.`:''}</p>${SY.token?`<div id="sync">${syncBox()}</div>`:''}
  <div class="row" style="max-width:640px"><button class="btn p" data-a="export">Esporta CSV</button><button class="btn" data-a="import">Importa CSV</button><button class="btn" data-a="copy">Copia</button></div>${demo()}
  <div class="scroll" tabindex="0" aria-label="Anteprima del file"><table><thead><tr>${T.map(c=>`<th>${c}</th>`).join('')}</tr></thead><tbody>${v.map(b=>`<tr>${T.map(c=>`<td>${E(b[c])}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
  <p class="mut sm">${l.length>60?'Anteprima delle prime 60 righe. ':''}L'importazione riconosce anche le esportazioni di Libib e Goodreads. I libri già presenti vengono aggiornati, non duplicati.</p><claude-share></claude-share></div>`}};
/* ---------- completare i dati ---------- */
const CK={editore:'Editore',anno:'Anno',pagine:'Pagine',altezza_cm:'Altezza'},manca=b=>Object.keys(CK).filter(k=>!b[k]),incompleti=()=>all().filter(b=>!riv(b)&&manca(b).length).sort(SORT.titolo[1]);
/* cerco un'edizione alla volta: prima per ISBN (SBN conosce i libri vecchi con il codice a 10 cifre), poi per titolo e autore.
   sicuro=false quando l'edizione va scelta da chi ha il libro in mano. */
/* per poster e pieghevoli conta il formato chiuso: "51 cm ripieg. a 25 cm" vale 25 */
const fisica=t=>({pagine:(/(\d+)\]?\s*p/.exec(t||'')||[])[1]||'',altezza_cm:(/ripieg\w*\.?\s*(?:a|in|di)?\s*(\d+)(?:\s*x\s*\d+)?\s*cm/i.exec(t||'')||/(\d+)(?:\s*x\s*\d+)?\s*cm/.exec(t||'')||[])[1]||''});
const schede=x=>x.map(sbnRec).filter(e=>e.id);
const intera=async e=>{const y=await wait0(viaJson(`${SBN}full.json?bid=${e.id.replace(/\\/g,'%255C')}`),12000);return{...e,...fisica(y?.descrizioneFisica)}};
const casa=t=>plain(t||'').split(' ').filter(w=>w.length>3&&!/^(edizioni|editore|editrice|editori|press|libri|books|publishers?|casa|verlag|studio|universit.*)$/.test(w));
const stessa=(a,b)=>{const x=casa(a),y=casa(b);return x.some(w=>y.includes(w))};
const trova=async b=>{let ko=false;const chiedi=async q=>{try{const d=await viaJson(`${SBN}search.json?${q}`);return d.briefRecords||[]}catch{ko=true;return[]}};
  let l=[],x={},sicuro=true;const i=isbnOk(b.isbn);
  if(i){const[sb,sh,ol]=await Promise.all([chiedi('isbn='+i).then(l=>l.length||!i10(i)?l:chiedi('isbn='+i10(i))),wait0(fromShop(i),12000),wait0(get(`${OL}/isbn/${i}.json`),9000)]);
    l=schede(sb);const o=ol?edi(ol):{};for(const k in CK)x[k]=String(sh?.[k]||o[k]||'')}
  const anno=b.anno||x.anno;
  if(!l.length){const T=plain(b.titolo.split(/\.\s|:\s/)[0]).split(' ').slice(0,7).join(' '),a=plain(sur(b.autore)||'');
    const c=T?(await chiedi(`any=${encodeURIComponent((T+' '+a).trim())}&type=0&start=0&rows=50`)).filter(z=>{const t=plain(z.titolo||'');return a?t.startsWith(T)&&(t+' '+plain(z.autorePrincipale||'')).split(' ').includes(a.split(' ').pop()):plain((z.titolo||'').split(/ [\/:;] ?|\. /)[0])===T}):[];
    l=schede(c).filter(e=>e.stampa);const E1=b.editore||x.editore,v=e=>(anno&&e.anno===anno?2:0)+(E1&&stessa(e.editore,E1)?1:0);
    const g=l.filter(e=>anno&&e.anno===anno&&(!E1||!e.editore||stessa(e.editore,E1)));if(g.length)l=g;else{sicuro=false;l=l.sort((p,q)=>v(q)-v(p)||(q.anno||0)-(p.anno||0));if(E1&&l.some(e=>stessa(e.editore,E1)))l=l.filter(e=>stessa(e.editore,E1))}
  }else if(anno&&l.some(e=>e.anno===anno))l=l.filter(e=>e.anno===anno);
  l=await Promise.all(l.slice(0,6).map(intera));
  l=l.map(e=>{const o={fonte:'SBN'};for(const k in CK)o[k]=(sicuro||!x[k]?e[k]:'')||x[k]||e[k]||'';return o});
  if(Object.values(x).some(Boolean)){if(!l.length){l=[x];sicuro=true}else if(!sicuro&&Object.keys(nuovi(b,x)).length)l.unshift(x)}
  const m=new Map();for(const e of l){const n=nuovi(b,e);if(!Object.keys(n).length)continue;const k=sicuro?JSON.stringify(n):edDi(e).join('|');if(!m.has(k))m.set(k,e)}
  l=[...m.values()];if(sicuro&&l.length>1){const piena=l.filter(e=>Object.keys(nuovi(b,e)).length===manca(b).length);if(piena.length)l=piena}
  l.sicuro=sicuro;l.ko=ko&&!l.length;return l};
const vd=(k,v)=>k==='altezza_cm'?v.replace('.',',')+' cm':k==='pagine'?v+' pagine':v,nuovi=(b,e)=>Object.fromEntries(manca(b).filter(k=>e[k]).map(k=>[k,e[k]])),dice=x=>Object.entries(x).map(([k,v])=>vd(k,v)).join(', '),edDi=e=>[[e.editore,e.anno].filter(Boolean).join(', '),e.pagine&&vd('pagine',e.pagine),e.altezza_cm&&vd('altezza_cm',e.altezza_cm)].filter(Boolean);
let CO={st:'',ris:new Map(),sel:new Map(),man:{},ora:''};
const elCampi=x=>x.map(k=>CK[k].toLowerCase()).join(', ').replace(/, ([^,]*)$/,' e $1');
const mcv=b=>`<span class="mc" style="${vars(b)}">${cover(b)}</span>`;
const quantiCo=()=>{let n=0;for(const b of incompleti()){const i=CO.sel.get(b.id),m=CO.man[b.id];if(i>=0||m&&Object.values(m).some(Boolean))n++}return n};
const coGo=()=>{const e=$('#cogo');if(!e)return;const n=quantiCo();e.disabled=!n;e.textContent=n?`Completa ${qn(n,'libro','libri')}`:'Scegli almeno un libro'};
const coCerca=async()=>{const l=incompleti();CO={st:'cerco',ris:new Map(),sel:new Map(),man:{},ora:''};render();
  const giro=CO,coda=l.slice(),via1=async()=>{for(let b;b=coda.shift();){const r=await trova(b).catch(()=>Object.assign([],{ko:true}));if(CO!==giro||CO.st!=='cerco')return;CO.ris.set(b.id,r);CO.sel.set(b.id,r.length===1&&r.sicuro?0:-1);if(S.v==='completa')coLista()}};
  await Promise.all([via1(),via1(),via1()]);if(CO!==giro||CO.st!=='cerco')return;CO.st='fine';if(S.v==='completa')render();else toast('Ricerca finita','Vedi',()=>go('completa'))};
const coLista=()=>{const e=$('#col');if(!e)return;const l=incompleti(),n=CO.ris.size;$('#cop').textContent=`Cerco ${Math.min(n+1,l.length)} di ${l.length}`;$('#cob').style.width=n/l.length*100+'%';
  l.forEach(b=>{const x=CO.ris.get(b.id),t=$(`[data-co="${b.id}"] .es`,e);if(x&&t)t.textContent=x.length>1?x.length+' edizioni':x.length?x.sicuro?'Trovato':'Da confermare':x.ko?'Nessuna risposta':'Non trovato'})};
const coFine=()=>{const ch=[];for(const b of incompleti()){const i=CO.sel.get(b.id),e=i>=0?nuovi(b,CO.ris.get(b.id)[i]):{},m=Object.fromEntries(Object.entries(CO.man[b.id]||{}).filter(x=>x[1]));const x={...e,...m};if(Object.keys(x).length)ch.push([b,x])}
  ch.forEach(([b,x])=>upd(books.get(b.id),x));CO={st:'',ris:new Map(),sel:new Map(),man:{},ora:''};render();$('#main').scrollTop=0;toast(`${qn(ch.length,'libro completato','libri completati')}`,'Annulla',()=>{ch.forEach(([b])=>put({...b}));render()})};
const metti=(b,e)=>{const x=nuovi(b,e),v={...b};if(!Object.keys(x).length)return toast('Il catalogo non ha altri dati per questo libro');upd(b,x);render();toast('Aggiunto: '+dice(x),'Annulla',()=>{put(v);render()})};
const compl=async(b,t)=>{t.disabled=true;t.innerHTML='<span class="spin"></span>Cerco nei cataloghi';const r=await trova(b).catch(()=>Object.assign([],{ko:true}));if(S.sel!==b.id)return;
  if(!r.length){placeDetail();return toast(r.ko?'Il catalogo non risponde: riprova fra poco':'Nei cataloghi non c’è: tocca “Scrivi” accanto al dato')}
  if(r.length===1&&r.sicuro)return metti(books.get(b.id),r[0]);
  placeDetail();openSheet(`<div class="sheet"><div class="sh"><button data-a="cancel">Annulla</button><h2>Quale edizione hai?</h2><span></span></div><p class="mut">Riempio solo i dati mancanti: ${elCampi(manca(b))}. Se non c’è la tua, annulla.</p><div class="lst">${r.map((e,i)=>`<button class="li" data-ced="${i}"><div><b>${E(edDi(e)[0])}</b><small>${E(edDi(e).slice(1).join(', '))}</small></div></button>`).join('')}</div></div>`,'ced');$('#dlg')._r=r};
const demo=()=>all().some(b=>b.esempio)?`<div class="note"><p>Stai vedendo una libreria di esempio, con dati indicativi.</p><button class="btn" data-a="wipe">Togli gli esempi</button></div>`:mem&&!SY.token?`<p class="mut sm">Modalità locale: i dati restano in questo browser.</p>`:'';
/* ---------- scheda del libro, nel pannello che scende dall'alto ---------- */
const azioni=b=>`<button class="btn" data-a="edit">Modifica</button>${web||sample?`<button class="btn" data-a="findcov">Cerca copertina</button>`:''}${web||assets?`<button class="btn" data-a="photo">Carica copertina</button>`:''}<button class="btn r" data-a="del">Rimuovi</button>`;
const LING={it:'Italiano',en:'Inglese',fr:'Francese',de:'Tedesco',es:'Spagnolo'};
const detail=b=>{const mob=!desk.matches,A=(d,l)=>`<button class="ar" data-a="${d}" aria-label="${l}">${ic(d==='prev'?'sx':'dx')}</button>`,H=mob?168:330,m=mob?148:300;let h=H,w=H*rapporto(b);if(w>m){h=m/rapporto(b);w=m}
  const vu=riv(b)?[]:manca(b),dl=[['Editore',b.editore,'editore'],['Anno',b.anno,'anno'],['Pagine',b.pagine,'pagine'],['Altezza',b.altezza_cm&&b.altezza_cm.replace('.',',')+' cm','altezza_cm'],['Lingua',LING[b.lingua]||b.lingua],...(mob?[]:[['ISBN',b.isbn]])].filter(x=>x[1]||vu.includes(x[2]));
  return A('prev','Libro precedente')+`<div id="slot" class="${b.numero?'riv':''}" style="${vars(b)};width:${w.toFixed(1)}px;height:${h.toFixed(1)}px">${cover(b)}</div><div id="txt" class="det" data-id="${b.id}"><div class="hh"><h2 tabindex="-1" class="${b.titolo.length>38?'lun':''}">${E(nome(b))}</h2>${b.autore?`<p class="au">${E(b.autore)}</p>`:''}</div>
  <div class="tags"><label class="tag"><select id="dst" aria-label="Stato di lettura">${Object.entries(ST1).map(([k,l])=>`<option value="${k}" ${b.stato===k?'selected':''}>${l}</option>`).join('')}</select></label><label class="tag"><select id="dcat" aria-label="Categoria">${copts(b.categoria)}</select></label><button class="tag" data-a="pos">${ic('box')}${E(b.posizione||'Dove si trova?')}</button><button class="tag" data-a="racs">${racIn(b).length?E(racIn(b).length>2?racIn(b).slice(0,2).join(', ')+' +'+(racIn(b).length-2):racIn(b).join(', ')):ic('plus')+'Raccolta'}</button></div>
  ${dl.length?`<dl>${dl.map(([a,c,k])=>c?`<div><dt>${a}</dt><dd>${E(c)}</dd></div>`:`<div class="vu"><dt>${a}</dt><dd><button data-vu="${k}" aria-label="Scrivi: ${a.toLowerCase()}">Scrivi</button></dd></div>`).join('')}</dl>`:''}${web&&vu.length?`<button class="tag cd" data-a="compl">${ic('search')}Cerca ${vu.length===1?'il dato mancante':`i ${vu.length} dati mancanti`}</button>`:''}
  <textarea id="dnote" rows="1" placeholder="Scrivi una nota" aria-label="Note">${E(b.note)}</textarea>
  <div class="act">${A('prev','Libro precedente')}${mob?`<button class="btn w" data-a="edit">Modifica</button><button class="ar" data-a="altro" aria-label="Altro: copertina, rimuovi">${ic('piu')}</button>`:azioni(b)}${A('next','Libro successivo')}</div></div>`+A('next','Libro successivo')};
const copts=c=>{const s=[...new Set([...BASE,...cats().map(x=>x[0])])].filter(x=>x!==NOCAT).sort((a,b)=>a.localeCompare(b,'it'));if(c&&!s.includes(c))s.push(c);return`<option value="">${NOCAT}</option>${s.map(x=>`<option ${x===c?'selected':''}>${E(x)}</option>`).join('')}<option value="+">Nuova categoria…</option>`};

/* ---------- mensole ---------- */
let RT={},list=[],rtT=0;try{RT=JSON.parse(localStorage.dorso_prop||'{}')}catch{}
const rapporto=b=>b.copertina&&!broken.has(b.copertina)&&RT[b.copertina]||(riv(b)?.77:.69);
/* ogni copertina caricata dice le sue proporzioni: le ricordo e risistemo la mensola */
const misura=(c,v)=>{v=Math.max(.45,Math.min(1.6,+v.toFixed(3)));if(Math.abs((RT[c]||0)-v)<.004)return;RT[c]=v;clearTimeout(rtT);rtT=setTimeout(()=>{try{localStorage.dorso_prop=JSON.stringify(RT)}catch{}if($('#sh')&&S.mode!=='elenco')stendi()},350)};
const vars=(b,l=look(b))=>`${css(b,l)};--r:${rapporto(b)}`;
const nodi=new Map();
const libro=b=>{const d=S.mode==='dorsi',l=look(b),k=[d,b.titolo,b.numero,b.autore,b.colore,b.copertina,b.lingua,l.cm,l.w,rapporto(b),!!src(b.copertina)].join('|');let n=nodi.get(b.id);
  if(!n||n.k!==k){const e=document.createElement('button');e.className='bk'+(b.numero?' riv':'');e.dataset.b=b.id;e.style.cssText=vars(b,l);e.setAttribute('aria-label',[nome(b),b.autore].filter(Boolean).join(', '));e.innerHTML=d?`<span class="do ${b.lingua==='it'?'it':''} ${l.two?'two':''}"><span>${E(l.t)}</span></span>`:cover(b,l);nodi.set(b.id,n={k,e})}
  return n.e};
/* elenco: titolo e, sotto, una riga sola di dati. Autore ed editore si accorciano, l'anno resta; il resto compare se ci sta per intero */
const riga1=b=>{const q=S.eq||'',m=(c,v)=>v?`<span class="${c}">${segna(v,q)}</span>`:'';
  return`<button class="el" data-b="${b.id}"><b>${segna(nome(b),q)}</b><span class="ed"><span class="e1">${m('a',b.autore)}${m('a',b.editore)}${m('y',b.anno)}</span>${m('z',b.categoria)}${m('z',b.posizione)}${m('z',b.pagine&&b.pagine+' pagine')}${m('z',b.altezza_cm&&b.altezza_cm.replace('.',',')+' cm')}</span></button>`};
document.querySelector('#main').addEventListener('scroll',()=>{const e=$('.efw');if(e)e.classList.toggle('su',$('#main').scrollTop>$('#sh').offsetTop-(desk.matches?66:58))},{passive:true});
const elencoRighe=()=>{const q=(S.eq||'').trim(),tutti=view(),ok=q?new Set(cerca(tutti,q).map(b=>b.id)):0;list=q?tutti.filter(b=>ok.has(b.id)):tutti;
  $('#el').innerHTML=list.map(riga1).join('')||`<p class="none">Nessun libro con “${E(q)}”.</p>${web?'<button class="btn" data-a="eqcat">Cerca nei cataloghi</button>':''}`;$('#en').textContent=q?`${list.length} di ${tutti.length}`:'';$('.ef .x').hidden=!q};
const stendi=()=>{const sh=$('#sh');if(!sh)return;list=view();const giu='';
  if(!list.length){sh.innerHTML=`<p class="none">Nessun titolo corrisponde.</p>${giu}`;return}
  if(S.mode==='elenco'){sh.className='elenco';sh.innerHTML=`<div class="efw"><label class="field ef">${ic('search')}<input id="eq" type="search" enterkeyhint="done" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Cerca nell’elenco" aria-label="Cerca nell’elenco per titolo, autore, editore, anno, categoria o posizione" value="${E(S.eq||'')}"><small id="en" role="status"></small><button type="button" class="x" data-a="eqx" aria-label="Svuota">${ic('x')}</button></label></div><div id="el"></div>`;elencoRighe();return}
  const cs=getComputedStyle(sh),k=parseFloat(cs.getPropertyValue('--k')),mob=!desk.matches,d=S.mode==='dorsi',W=sh.clientWidth-parseFloat(cs.paddingLeft)*2-(mob?8:16),g=d?2:mob?9:22,F=document.createDocumentFragment();
  const gruppi=[];if(S.sort==='posizione')for(const b of list){const p=b.posizione||'Senza posizione';gruppi.at(-1)?.[0]===p?gruppi.at(-1)[1].push(b):gruppi.push([p,[b]])}else gruppi.push(['',list]);
  sh.style.setProperty('--alt',Math.max(...list.map(b=>look(b).cm)).toFixed(1));
  for(const[t,l]of gruppi){
    const R=[];let r=[],s=0;for(const b of l){const o=look(b),w=(d?o.w:o.cm*rapporto(b))*k;if(r.length&&s+w+g*r.length>W){R.push([r,s]);r=[];s=0}r.push(b);s+=w}R.push([r,s]);
    R.forEach(([r,s],i)=>{const f=(W-s)/Math.max(1,r.length-1),e=document.createElement('div');e.className='mensola';e.style.gap=(d?g:i===R.length-1?Math.min(f,g*1.4):f).toFixed(1)+'px';e.append(...r.map(libro));if(t&&!i)e.insertAdjacentHTML('afterbegin',`<h2 class="gr">${E(t)}<sup>${l.length}</sup></h2>`);F.append(e)})}
  sh.className=(d?'dorsi ':'')+(gruppi[0][0]?'gruppi':'');sh.replaceChildren(F);if(giu)sh.insertAdjacentHTML('beforeend',giu)};

/* ---------- la scheda scende dall'alto e spinge giù tutto il resto della sua altezza ---------- */
const box=e=>{const r=e.getBoundingClientRect(),w=$('#app').getBoundingClientRect();return{x:r.left-w.left,y:r.top-w.top,w:r.width,h:r.height}};
const bk=id=>$(`#sh .bk[data-b="${CSS.escape(id)}"]`);
const spinta=()=>{const P=$('#pan');P.classList.toggle('lungo',P.scrollHeight>P.clientHeight+2);$('#app').style.setProperty('--sch',S.sel?P.offsetHeight+'px':'0px')};
new ResizeObserver(spinta).observe($('#pan'));
const riempi=b=>{$('#pan').style.setProperty('--t',b.colore);$('#in').innerHTML=detail(b)};
const aperta=o=>{const P=$('#pan');P.classList.toggle('open',o);P.inert=!o;$('#main').inert=o&&!desk.matches;$('#bar').classList.toggle('dn',o);spinta()};
const apriLibro=id=>{const b=books.get(id);if(!b||id===S.sel)return;const old=S.sel;S.sel=id;if(S.fil){S.fil='';tools()}
  riempi(b);$('#pan').scrollTop=0;if(old&&!calmo.matches)$('#slot').animate([{opacity:0},{opacity:1}],{duration:260,easing:'ease-out'});aperta(true);$('#txt h2').focus({preventScroll:true})};
const chiudi=()=>{const id=S.sel;if(!id)return;S.sel='';aperta(false);bk(id)?.focus({preventScroll:true})};
/* chiusura quando sotto cambia tutto */
const subito=()=>{S.sel='';aperta(false)};
const select=id=>id===S.sel?chiudi():apriLibro(id);
const passo=d=>{const i=list.findIndex(b=>b.id===S.sel);if(list.length>1)apriLibro(list[(i+d+list.length)%list.length].id)};
const mostra=id=>{pulisci();go('libreria');const e=bk(id);if(e){const M=$('#main');M.scrollTop+=box(e).y-M.clientHeight*.6}select(id)};

let shown='';
const render=()=>{if(!ready)return;SY.redo=false;const M=$('#main'),top=M.scrollTop,k=S.v;if(S.v!=='scansiona')stopCam();if(S.sel&&!books.has(S.sel))subito();
  M.innerHTML=V[S.v]();if(S.v==='libreria'&&books.size){stendi();conta()}tools();M.scrollTop=k===shown?top:0;shown=k;if(S.v==='completa'&&CO.st==='cerco')coLista();placeDetail()};
const placeDetail=()=>{const b=books.get(S.sel);if(!b||!$('#pan').classList.contains('open'))return;riempi(b)};

/* ---------- raccolte: scelta dei libri e scelta dalla scheda ---------- */
let RC=null;
const racRighe=()=>{const w=liscio(RC.q).split(/\s+/).filter(Boolean),l=all().filter(b=>w.every(x=>liscio(b.titolo+' '+b.autore+' '+catOf(b)).includes(x))).sort((a,b)=>RC.prima.has(b.id)-RC.prima.has(a.id)||a.titolo.localeCompare(b.titolo,'it'));
  return l.map(b=>`<label class="li pick"><span class="chip" style="background:${b.colore}"></span><div><b>${E(b.titolo)}</b><small>${E(b.autore)}</small></div><input type="checkbox" data-rcb="${b.id}" ${RC.sel.has(b.id)?'checked':''}></label>`).join('')||'<p style="padding:18px">Nessun libro corrisponde.</p>'};
const racConta=()=>{const n=RC.sel.size,e=$('#rcn');e.textContent=n?`${n} ${n===1?'libro scelto':'libri scelti'}`:'Scegli almeno un libro';$('#frac .p').disabled=!n};
const racFoglio=nome=>{const g=new Set(nome?all().filter(b=>racIn(b).includes(nome)).map(b=>b.id):[]);RC={nome,sel:new Set(g),prima:g,q:''};
  openSheet(`<form class="sheet" id="frac"><div class="sh"><button type="button" data-a="cancel">Annulla</button><h2>${nome?'Modifica raccolta':'Nuova raccolta'}</h2><button class="p">Salva</button></div>
  <div class="frm"><label class="wide">Nome<input id="rcnome" required maxlength="60" autocomplete="off" placeholder="Per esempio: Consigliati alla quarta" value="${E(nome)}"></label></div>
  <label class="field">${ic('search')}<input id="rcq" type="search" autocomplete="off" placeholder="Cerca fra i tuoi libri" aria-label="Cerca fra i tuoi libri"></label><p id="rcn" class="mut sm" role="status"></p><div class="lst" id="rcl">${racRighe()}</div>${nome?'<button type="button" class="btn r" data-a="racdel">Elimina raccolta</button>':''}</form>`,'rac');racConta()};
const racSalva=async()=>{const n=nomeRac($('#rcnome').value),v=RC.nome,sel=RC.sel;if(!n||!sel.size)return;
  if(n!==v&&raccolte().some(([x])=>x===n))return toast('Esiste già una raccolta con questo nome.');
  const l=all().filter(b=>sel.has(b.id)!==racIn(b).includes(n)||(v&&v!==n&&racIn(b).includes(v)));$('#dlg').close();
  await many(l,b=>{let x=books.get(b.id);if(v&&v!==n)x=conRac(x,v,false);return put(conRac(x,n,sel.has(b.id)))},'Salvo');if(S.rac===v&&v)S.rac=n;render();toast(v?'Raccolta aggiornata':'Raccolta creata','Apri',()=>{pulisci();S.rac=n;go('libreria')})};
const racElimina=async()=>{const v=RC.nome,l=all().filter(b=>racIn(b).includes(v));$('#dlg').close();await many(l,b=>put(conRac(books.get(b.id),v,false)),'Tolgo');if(S.rac===v)S.rac='';render();toast('Raccolta eliminata, i libri restano','Annulla',async()=>{await many(l,b=>books.has(b.id)?put(conRac(books.get(b.id),v,true)):0,'Ripristino');render()})};
const racLibro=b=>{const R=[...new Set([...raccolte().map(x=>x[0]),...racIn(b)])];openSheet(`<form class="sheet" id="frcl" data-id="${b.id}"><div class="sh"><button type="button" data-a="cancel">Annulla</button><h2>Raccolte</h2><button class="p">Salva</button></div>
  ${R.length?`<div class="lst">${R.map(v=>`<label class="li pick"><div><b>${E(v)}</b></div><input type="checkbox" name="r" value="${E(v)}" ${racIn(b).includes(v)?'checked':''}></label>`).join('')}</div>`:''}
  <div class="frm"><label class="wide">Nuova raccolta<input name="nuova" maxlength="60" autocomplete="off" placeholder="Per esempio: Riferimenti di tipografia"></label></div></form>`,'racl')};

/* ---------- scelta della posizione ---------- */
let PK=null;
const pickPos=(title,val,cb)=>{PK={title,cb,n:'',s:'',m:'',z:'',x:'',...leggiPos(val)};if(!PK.t)PK.t='box';drawPk()};
const drawPk=()=>{const L=all().map(b=>leggiPos(b.posizione)),u=a=>[...new Set(a.filter(Boolean))].sort((x,y)=>x.localeCompare(y,'it',{numeric:true})),num=u(L.filter(p=>p.t==='box').map(p=>p.n)),sc=u(L.filter(p=>p.t==='sca').map(p=>p.s));
  const mx=Math.min(60,Math.max(5,...num.map(n=>+n||0))+1),B=u([...num,...Array.from({length:mx},(_,i)=>String(i+1)),PK.n]),A=u([...sc,'A','B','C','D',PK.s]);if(PK.t==='sca'&&!PK.s)PK.s=sc[0]||'A';if(PK.t==='box'&&!PK.n)PK.n=num.at(-1)||'1';
  const C=(k,a,f=x=>x)=>`<span class="cs">${a.map(v=>`<button type="button" class="ch" data-pk="${k}" data-k="${E(v)}" aria-pressed="${PK[k]===v}">${E(f(v))}</button>`).join('')}</span>`;
  openSheet(`<form class="sheet" id="fpos"><div class="sh"><button type="button" data-a="cancel">Annulla</button><h2>${E(PK.title)}</h2><button class="p">Salva</button></div>
  <div class="seg" role="group" aria-label="Tipo di posizione">${[['box','Scatola'],['sca','Scaffale'],['x','Altro'],['','Nessuna']].map(([t,l])=>`<button type="button" data-pt="${t}" aria-pressed="${PK.t===t}">${l}</button>`).join('')}</div>
  ${PK.t==='box'?`<div class="pk"><h3>Numero sulla scatola</h3>${C('n',B)}</div>`:PK.t==='sca'?`<div class="pk"><h3>Scaffale</h3>${C('s',A)}</div><div class="pk"><h3>Mensola, contando dall'alto</h3>${C('m',['1','2','3','4','5','6','7','8'])}</div><div class="pk"><h3>Punto della mensola</h3>${C('z',ZONE,z=>z[0].toUpperCase()+z.slice(1))}</div>`:PK.t==='x'?`<label class="field"><input id="pkx" maxlength="60" placeholder="Per esempio: comodino, prestato a Marco" aria-label="Posizione" value="${E(PK.x)}"></label>`:''}
  <p class="pkv" id="pkv">${E(scriviPos(PK)||'Nessuna posizione')}</p></form>`,'pos')};
const go=v=>{$('#toast').hidden=true;chiudiUni();subito();menu(false);S.fil=false;S.v=v;if($('#dlg').open)$('#dlg').close();render()};
let tt;const toast=(m,act,fn)=>{const t=$('#toast');t.innerHTML=`<span>${E(m)}</span>${act?`<button>${E(act)}</button>`:'<span style="width:4px"></span>'}`;t.hidden=false;if($('#dlg').open)$('#dlg').append(t);else document.body.append(t);if(act)$('button',t).onclick=()=>{t.hidden=true;fn()};clearTimeout(tt);tt=setTimeout(()=>t.hidden=true,act?7000:3600)};
const openSheet=(h,kind)=>{const d=$('#dlg');d.innerHTML=h;d.dataset.k=kind;if(!d.open)d.showModal();d.scrollTop=0};
const upd=(b,ch)=>{const n={...b,...ch};delete n._foto;put(n);return n};

/* ---------- modifica e nuovo libro ---------- */
let draft=null,isNew=false;const session=[];
const FRMR=['titolo','numero','anno','editore','categoria','stato','prezzo','posizione','pagine','altezza_cm','lingua','isbn','colore'];
const FRM=['titolo','autore','editore','anno','pagine','categoria','stato','prezzo','posizione','lingua','altezza_cm','isbn','colore'];
const WIDE={titolo:1,autore:1,isbn:1,colore:1};
const editor=(b,n,info='')=>{if(n&&QUI&&!b.posizione)b.posizione=QUI;draft={...b};isNew=n;openSheet(`<form class="sheet" id="fed"><div class="sh"><button type="button" data-a="cancel">Annulla</button><h2>${n?(riv(b)?'Nuova rivista':'Nuovo libro'):'Modifica'}</h2><button class="p">${n?'Aggiungi':'Salva'}</button></div>
  <div class="prev" id="prev">${dorso(b)}${solo(b)}</div>${info}${web||assets?`<div class="row"><div id="pz" contenteditable="true" role="textbox" aria-label="Incolla qui la copertina">Incolla qui la copertina</div><button type="button" class="btn" data-a="dphoto">${ic('cam')}Carica copertina</button></div>`:''}
  <div class="frm">${(riv(b)?FRMR:FRM).map(k=>`<label class="${WIDE[k]?'wide':''}">${k==='titolo'&&riv(b)?'Testata':k==='isbn'&&riv(b)?'Codice a barre':k==='categoria'&&b.categoria?LAB[k]+(b.categoria_origine==='manuale'?', scelta da te':', automatica'):LAB[k]}${k==='categoria'?`<select id="e_${k}" name="${k}">${copts(b.categoria)}</select>`:k==='stato'?`<select id="e_stato" name="stato">${Object.entries(ST1).map(([v,l])=>`<option value="${v}" ${v===b.stato?'selected':''}>${l}</option>`).join('')}</select>`:`<input id="e_${k}" name="${k}" value="${E(b[k])}" ${k==='titolo'?'required':''} ${k==='posizione'?'list="lpos" placeholder="Scatola 1"':k==='colore'?'type="color"':k==='data_acquisto'?'type="date"':['anno','pagine'].includes(k)?'inputmode="numeric"':['prezzo','altezza_cm'].includes(k)?'inputmode="decimal"':''} autocomplete="off">`}</label>`).join('')}</div>
  <datalist id="lpos">${posti().map(([v])=>`<option value="${E(v)}">`).join('')}</datalist><textarea id="e_note" name="note" placeholder="Note" aria-label="Note">${E(b.note)}</textarea></form>`,'edit')};
const askText=(title,val,cb)=>{openSheet(`<form class="sheet" id="fask"><div class="sh"><button type="button" data-a="cancel">Annulla</button><h2>${E(title)}</h2><button class="p">OK</button></div><label class="field"><input id="ask" required maxlength="60" value="${E(val)}" aria-label="${E(title)}"></label></form>`,'ask');$('#ask').focus();$('#fask').onsubmit=e=>{e.preventDefault();const v=$('#ask').value.trim();$('#dlg').close();if(v)cb(v)}};
const sess=()=>session.length?`<h2 style="font-size:18px;padding:6px 0 10px">Aggiunti ora<sup>${session.length}</sup></h2><div class="lst">${session.map(i=>books.get(i)).filter(Boolean).map(row).join('')}</div>`:'';

/* ---------- ricerca dati da ISBN ---------- */
const msg=t=>{const m=U.on?$('#umsg'):$('#msg');if(m)m.innerHTML=t};
let busy=0;
const found=async(code,seed={})=>{const i=isbnOk(code);if(!i){msg('Questo codice non è un ISBN valido: controlla le cifre.');return}
  if(busy)return;
  if(/^977/.test(i)){msg('');stopCam();const o=all().find(b=>b.isbn===i);return rvFoglio({isbn:i,t:o?.titolo||'',e:o?.editore||''})}
  const dup=all().find(b=>b.isbn===i);
  if(dup){msg(`Ce l'hai già: <b>${E(dup.titolo)}</b>${dup.posizione?', '+E(dup.posizione):''}.`);if(QUI&&dup.posizione!==QUI)toast(`${dup.titolo.slice(0,40)}: già in libreria`,`Metti in ${QUI}`,()=>{put({...books.get(dup.id),posizione:QUI});msg(`<b>${E(dup.titolo)}</b> ora è in ${E(QUI)}.`)});else toast('Già in libreria','Apri',()=>mostra(dup.id));return}
  if(!/^97[89]/.test(i)){msg('Codice letto, ma è di un prodotto e non di un libro. Gli ISBN iniziano con 978 o 979.');return}
  if(!web&&!sample){stopCam();return editor(clean({isbn:i}),true,'<p class="mut">Codice letto. Qui la ricerca automatica non è disponibile: completa tu i dati.</p>')}
  busy=1;msg(wait(`Cerco i dati di ${i}…`));let L;try{L=await lookup({isbn:i,solo:!!seed.titolo})}finally{busy=0}
  msg('');stopCam();const base={...seed,...Object.fromEntries(Object.entries(L.o).filter(([,v])=>v)),isbn:i};if(seed.anno){base.anno=seed.anno;L.c=L.c.map(k=>({...k,anno:seed.anno}))}if(!L.c.length&&seed.img)L.c=[{img:seed.img,full:seed.img,isbn:i}];if(!L.o.titolo&&seed.titolo)L.info='<p class="mut">Ho solo i dati essenziali: controlla e completa.</p>';
  choose(L.c,'Quale edizione hai?',async k=>editor(clean({...base,...(k?await take(k,!k.isbn||k.isbn===i):{})}),true,L.info+(k?covNote(k):'')))};
const wait=t=>`<span style="display:flex;gap:10px;align-items:center;justify-content:center"><span class="spin"></span>${t}</span>`;

/* ---------- edizioni e copertine ----------
   Candidato: {img, pagina, titolo, editore, anno, formato, pagine, lingua, isbn, descr}
   Sul web le copertine arrivano da Open Library e dalle librerie online. Nell'artefatto le immagini esterne sono bloccate:
   Claude elenca le edizioni e la copertina si incolla o si fotografa. */
const OL='https://openlibrary.org',LN={eng:'en',ita:'it',fre:'fr',ger:'de',spa:'es'};
const cv=(id,z)=>`https://covers.openlibrary.org/b/id/${id}-${z}.jpg`;
const get=async u=>{const r=await fetch(u);if(r.status===404)return null;if(!r.ok)throw Error('rete');return r.json()};
const edi=e=>{const d=/([\d.]+)\s*x.*?(inch|cent|cm)/i.exec(e.physical_dimensions||'');return{titolo:e.title||'',editore:e.publishers?.[0]||'',anno:(String(e.publish_date||'').match(/\d{4}/)||[''])[0],pagine:String(e.number_of_pages||''),formato:({paperback:'brossura',hardcover:'cartonato'})[(e.physical_format||'').toLowerCase()]||e.physical_format||'',lingua:LN[(e.languages?.[0]?.key||'').split('/').pop()]||'',isbn:isbnOk(e.isbn_13?.[0])||isbnOk(e.isbn_10?.[0]),altezza_cm:d?(d[1]*(/inch/i.test(d[2])?2.54:1)).toFixed(1):'',pagina:OL+(e.key||''),covers:(e.covers||[]).filter(n=>n>0)}};
const fromOL=async q=>{let ed=null,work='',autore='',subj=[];
  if(q.isbn){const e=await get(`${OL}/isbn/${q.isbn}.json`);if(e){ed=edi(e);work=e.works?.[0]?.key||''}}
  const f='&limit=1&fields=key,author_name,subject',R=await get(OL+'/search.json?'+(q.isbn?'q=isbn:'+q.isbn:new URLSearchParams({title:q.titolo,author:q.autore||''}))+f);
  const d=R?.docs?.[0];if(d){work||=d.key;autore=(d.author_name||[]).slice(0,3).join(' & ');subj=d.subject||[]}
  if(!ed&&!d)return{o:{},c:[],info:'<p class="mut">Codice letto, ma il catalogo non ha questo libro. Completa tu i dati.</p>'};
  let c=ed?ed.covers.map(id=>({...ed,id})):[];const lang=ed?.lingua||langOf(q.isbn||'')||q.lingua;
  if(work){const w=await get(`${OL}${work}/editions.json?limit=200`).catch(()=>null);const o=(w?.entries||[]).map(edi).filter(e=>e.covers.length&&(!ed||e.pagina!==ed.pagina)).map(e=>({...e,id:e.covers[0]}));
    const same=o.filter(e=>lang&&e.lingua===lang);c=c.concat((same.length?same:c.length?[]:o).sort((a,b)=>b.anno-a.anno))}
  c=[...new Map(c.map(e=>[e.id,e])).values()].slice(0,18).map(e=>({...e,img:cv(e.id,'M'),full:cv(e.id,'L')}));
  const o=ed?{titolo:ed.titolo,autore,editore:ed.editore,anno:ed.anno,pagine:ed.pagine,lingua:ed.lingua,altezza_cm:ed.altezza_cm}:{};
  if(ed){const t=subj.slice(0,40).join(' ').toLowerCase();o.categoria=auto({isbn:'',titolo:ed.titolo,editore:ed.editore})||(RULES.find(r=>r[1].test(t))||[''])[0]||(/fiction/.test(t)?'Narrativa':'');o.categoria_origine='auto'}
  return{o,c,info:ed?`<p class="mut sm" style="text-align:center">Dati da <a href="${E(ed.pagina)}" target="_blank" rel="noopener" style="color:inherit">Open Library</a>: controllali prima di aggiungere.</p>`:'<p class="mut">Codice letto, ma mancano i dati di questa edizione. Completa tu.</p>'}};
const fromClaude=async q=>{const l=await sample.limits().catch(()=>({}));
  const r=await sample.json(`${q.isbn?`Trova il libro con ISBN ${q.isbn}.`:`Trova il libro "${q.titolo}" di ${q.autore||'autore ignoto'}.`} ${l.webSearch?'Cerca sul web (cataloghi editoriali, librerie, OPAC SBN), poi cerca le altre edizioni e ristampe della stessa opera nella stessa lingua, che possono avere copertine diverse.':''} Rispondi solo con JSON: {"trovato":bool,"titolo":"","autore":"Nome Cognome, più autori separati da &","editore":"","anno":"","pagine":"","altezza_cm":"","lingua":"codice ISO a 2 lettere","categoria":"","colore":"#rrggbb dominante della copertina, se noto","fonte":"URL","edizioni":[{"titolo":"","editore":"","collana":"","anno":"","formato":"","pagine":"","isbn":"","descr":"aspetto della copertina in massimo 8 parole, solo se una fonte lo descrive","pagina":"URL https di una pagina che mostra questa copertina"}]}. In "edizioni" metti da 0 a 8 edizioni realmente trovate, per prima quella con l'ISBN richiesto. La categoria è una di: ${[...new Set([...BASE,...cats().map(c=>c[0])])].filter(c=>c!==NOCAT).join(', ')}. Se non trovi il libro metti trovato:false. Lascia vuoti i campi che non conosci: non inventare ISBN né URL.`,l.webSearch?{webSearch:true}:{});
  if(!r?.trovato||!r.titolo)return{o:{},c:[],info:'<p class="mut">Codice letto, ma non ho trovato il libro. Completa tu i dati.</p>'};
  const o={categoria_origine:'auto'};for(const k of['titolo','autore','editore','anno','pagine','altezza_cm','lingua','categoria','colore'])o[k]=r[k]??'';
  const c=(Array.isArray(r.edizioni)?r.edizioni:[]).slice(0,8).filter(e=>e&&(e.editore||e.anno)).map(e=>{const x={};for(const k of['titolo','editore','collana','anno','formato','pagine','descr'])x[k]=String(e[k]??'').slice(0,120);x.isbn=isbnOk(e.isbn);x.pagina=/^https:\/\//.test(e.pagina||'')?String(e.pagina):'';return x});
  const src=/^https:\/\//.test(r.fonte||'')?`<a href="${E(r.fonte)}" target="_blank" rel="noopener" style="color:inherit">Fonte</a>`:'';
  return{o,c,info:`<p class="mut sm" style="text-align:center">${l.webSearch?'Dati trovati sul web':'Dati proposti da Claude senza ricerca'}: controllali prima di aggiungere. ${src}</p>`}};

/* ---------- fonti italiane (solo versione web) ----------
   SBN: catalogo nazionale delle biblioteche. Hoepli: scheda di libreria, utile per le novità.
   Nessuno dei due accetta richieste dirette da altri siti: passano da r.jina.ai, che riceve solo ISBN o titolo.
   Copertine: immagini delle librerie online, indirizzate per ISBN. */
const VIA='https://r.jina.ai/',SBN='https://opac.sbn.it/opacmobilegw/';
const wait0=(p,ms)=>Promise.race([p,new Promise(r=>setTimeout(r,ms,null))]).catch(()=>null);
let viaKo=0;
const via=u=>fetch(VIA+u).catch(e=>{viaKo++;throw e}).then(async r=>{if(!r.ok){viaKo++;throw Error('ponte '+r.status)}const t=await r.text(),i=t.indexOf('Markdown Content:');return i<0?t:t.slice(i+17).trim()});
/* con l'accesso fatto, SBN passa dal ponte personale; r.jina.ai resta di riserva */
const viaJson=async u=>{if(SY.token)try{return JSON.parse(await ponte('leggi',u.replace(/%255C/g,'%5C')))}catch{}return JSON.parse(await via(u))};
const flip=a=>{const p=a.replace(/<.*?>/g,'').split(',').map(x=>x.trim());return p.length>1&&p[1]?p[1]+' '+p[0]:p[0]};
const plain=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const sbnRec=x=>{const[t,resp='']=x.titolo.replace(/[*\u0080-\u009f]/g,'').split(/ \/ ?/),pu=(x.pubblicazione||'').split(' ; ').pop(),e=/:\s*([^:]+?)\s*,/.exec(pu);
  const y=(pu.match(/\d{4}/g)||['']).pop();let a=x.autorePrincipale?flip(x.autorePrincipale):'';
  if(!a&&resp){const m=/^(?:a cura di|di|curated by|edited by|by|testi di)?\s*(?:=\s*edited by\s*)?([^;=\[]+)/i.exec(resp);a=m?m[1].trim().replace(/,\s*/g,' & ').replace(/\s+e\s+(?=[A-Z])/g,' & '):''}
  return{id:x.codiceIdentificativo||'',titolo:t.replace(/\s+:\s+/g,'. ').replace(/\s*=.*$/,'').trim(),autore:a,editore:(e?e[1]:'').replace(/[\[\]]/g,'').replace(/^(A\.|G\.) (?=Mondadori|Einaudi)/,''),anno:y,isbn:isbnOk(x.isbn),stampa:/stampa/i.test(x.tipo||'')&&x.livello==='Monografia'}};
const DEWEY=[[/^741\.5/,'Fumetti'],[/^(686|655)/,'Tipografia'],[/^741\.6/,'Grafica'],[/^(745|749)/,'Design'],[/^77/,'Fotografia'],[/^7[12]/,'Architettura'],[/^701\.85|^752/,'Colore'],[/^7/,'Arte'],[/^641/,'Cucina'],[/^00[4-6]/,'Informatica'],[/^65[89]/,'Branding'],[/^37/,'Didattica'],[/^8\d[1]/,'Poesia'],[/^8\d3|^8[5-9]3/,'Narrativa'],[/^91/,'Viaggi'],[/^9/,'Storia'],[/^[56]/,'Scienza'],[/^\d/,'Saggistica']];
const SHOP=[[/FUMETTI/,'Fumetti'],[/FOTOGRAFIA$/,'Fotografia'],[/GRAFICA/,'Grafica'],[/ARCHITETTURA$|URBANISTICA/,'Architettura'],[/DESIGN/,'Design'],[/ARTE|PITTURA/,'Arte'],[/POESIA/,'Poesia'],[/NARRATIVA/,'Narrativa'],[/BAMBINI|RAGAZZI/,'Ragazzi'],[/CUCINA/,'Cucina'],[/INFORMATICA/,'Informatica'],[/MARKETING|PUBBLICIT/,'Branding'],[/VIAGGI/,'Viaggi'],[/STORIA/,'Storia'],[/SCIENZA E TECNICA|BIOLOGIA|ASTRONOMIA|MEDICINA/,'Scienza'],[/FILOSOFIA|SAGGISTICA|UMANE|LETTERATURA|ECONOMIA|DIRITTO|RELIGIONE/,'Saggistica']];
const fromSBN=async i=>{let d=await viaJson(`${SBN}search.json?isbn=${i}`);if(!d.briefRecords?.length&&i10(i))d=await viaJson(`${SBN}search.json?isbn=${i10(i)}`);const x=(d.briefRecords||[]).map(sbnRec);if(!x.length)return null;
  const b=x[0],f=n=>(d.facetRecords||[]).find(z=>z.facetName===n)?.facetValues||[],lg=f('lingua').map(z=>LN[z[1]]).filter(Boolean);
  const o={...b,lingua:lg.includes(langOf(i))?langOf(i):lg[0]||'',soggetti:f('soggettof').map(z=>z[0]).join(' ')};
  const y=await wait0(viaJson(`${SBN}full.json?bid=${b.id.replace(/\\/g,'%255C')}`),6000);
  if(y){const p=y.descrizioneFisica||'';o.pagine=(p.match(/(\d+)\s*p/)||[])[1]||'';o.altezza_cm=fisica(p).altezza_cm;const w=(y.classificazioneDewey||'').trim();o.categoria=w?(DEWEY.find(z=>z[0].test(w))||[])[1]||'':'';if(/narrativa/i.test(w))o.categoria='Narrativa'}
  return o};
const cap=t=>t&&t===t.toUpperCase()?t.toLowerCase().replace(/(^|[.?!]\s+)(\p{L})/gu,(m,a,b)=>a+b.toUpperCase()):t;
const names=a=>a.split(/\s*[;,]\s*/).map(x=>{x=x.replace(/\(.*$/,'').trim();if(!x||/\.\.\.$/.test(x))return'';if(/^aa\.?\s?vv/i.test(x))return'AA.VV.';const w=x.toLowerCase().split(/\s+/).map(z=>z.replace(/(^|['’-])(\p{L})/gu,(m,p,c)=>p+c.toUpperCase()));return w.length===2?w[1]+' '+w[0]:w.length===3&&/^(De|Di|Da|Le|La|Van|Von|Del|Della|Dal)$/.test(w[0])?w[2]+' '+w[0]+' '+w[1]:w.join(' ')}).filter(Boolean).join(' & ');
const fromShop=async i=>{const t=await via(`https://www.hoepli.it/libro/x/${i}.html`);if(!t.includes(`**${i}**`))return null;
  const g=x=>(x.exec(t)||[])[1]?.trim()||'',a=g(/^## \[([^\]]+)\]\(https:\/\/www\.hoepli\.it\/autore/m)||g(/## \[([^\]]+)\]\(https:\/\/www\.hoepli\.it\/autore/);
  const nm=names(a);
  const br=(g(/\*\*ARGOMENTO\*\*:(.*)/)||'').match(/\[([^\]]+)\]/g)?.map(x=>x.slice(1,-1).toUpperCase()).reverse()||[];let c='';for(const b of br){c=(SHOP.find(z=>z[0].test(b))||[])[1]||'';if(c)break}
  return{titolo:cap(g(/(?:^|\s)# ([^\n#\[]+)/)),autore:nm,editore:g(/\[\*\*([^\]*]+)\*\*\]\(https:\/\/www\.hoepli\.it\/editori/).replace(/\p{Lu}{4,}/gu,w=>w[0]+w.slice(1).toLowerCase()),anno:g(/Pubblicazione:\s*(?:\d+\/)?(\d{4})/),pagine:g(/Pagine Arabe:\s*(\d+)/),formato:g(/Formato:\s*(\S+)/).toLowerCase(),categoria:c,lingua:({italiano:'it',inglese:'en',francese:'fr',tedesco:'de',spagnolo:'es'})[g(/Lingua:\s*(\w+)/).toLowerCase()]||''}};
const i10=s=>{if(!/^978/.test(s))return'';const d=s.slice(3,12),c=(11-[...d].reduce((t,x,i)=>t+x*(10-i),0)%11)%11;return d+(c===10?'X':c)};
const COV=[s=>i10(s)&&`https://m.media-amazon.com/images/P/${i10(s)}.01._SCLZZZZZZZ_.jpg`,s=>`https://www.ibs.it/images/${s}_0_0_536_0_75.jpg`,s=>`https://copertine.hoepli.it/hoepli/xxl/978/${s.slice(3,7)}/${s}.jpg`];
const probe=u=>wait0(new Promise(k=>{const m=new Image;m.onload=()=>k(m.naturalWidth>60&&m.naturalHeight>60?u:null);m.onerror=()=>k(null);m.src=u}),7000);
const shopCover=async i=>{for(const f of COV){const u=f(i);if(u&&await probe(u))return u}return''};
/* impronta 8x8 dell'immagine, per non mostrare due volte la stessa copertina */
const mark=async u=>{try{const b=await(await fetch(u)).blob(),m=await createImageBitmap(b),c=document.createElement('canvas');c.width=c.height=8;const x=c.getContext('2d');x.drawImage(m,0,0,8,8);const d=x.getImageData(0,0,8,8).data,g=[];for(let i=0;i<256;i+=4)g.push(d[i]*.3+d[i+1]*.59+d[i+2]*.11);const v=g.reduce((a,z)=>a+z)/64;return g.map(z=>z>v)}catch{return null}};
const uniq=async c=>{const h=await Promise.all(c.map(k=>wait0(mark(k.img),5000))),o=[];c.forEach((k,n)=>{const e=o.find(m=>h[m]&&h[n]&&h[m].filter((v,j)=>v!==h[n][j]).length<=6);if(e===undefined)o.push(n)});return o.map(n=>c[n])};
const others=async(t,a,not)=>{const T=plain(t.split(/\.\s/)[0]);if(!T)return[];const d=await viaJson(`${SBN}search.json?any=${encodeURIComponent(T+' '+plain(sur(a||'')))}&type=0&start=0&rows=50`);
  const m=new Map();for(const x of(d.briefRecords||[]).map(sbnRec))if(x.isbn&&x.isbn!==not&&x.stampa&&plain(x.titolo).startsWith(T)&&!(m.get(x.isbn)?.anno>=x.anno))m.set(x.isbn,x);
  const l=[...m.values()].sort((p,q)=>q.anno-p.anno).slice(0,10);return(await Promise.all(l.map(async x=>{const u=await shopCover(x.isbn);return u&&{...x,img:u,full:u,pagina:''}}))).filter(Boolean)};
const fromWeb=async q=>{const none={o:{},c:[]};viaKo=0;
  const[ol,sb,sh,cu]=await Promise.all([wait0(fromOL(q),12000),q.isbn?wait0(fromSBN(q.isbn),14000):null,q.isbn?wait0(fromShop(q.isbn),12000):null,q.isbn?shopCover(q.isbn):'']);
  const O=(ol||none).o,src=[sb,O,sh].filter(x=>x?.titolo),pick=k=>src.map(x=>x[k]).find(Boolean)||'';
  const o={titolo:pick('titolo'),autore:pick('autore'),editore:O.editore||sh?.editore||sb?.editore||'',anno:sh?.anno||pick('anno'),pagine:pick('pagine')||sh?.pagine||'',altezza_cm:pick('altezza_cm'),lingua:pick('lingua'),categoria_origine:'auto'};
  o.categoria=sb?.categoria||auto({isbn:'',titolo:o.titolo+' '+(sb?.soggetti||''),editore:o.editore})||sh?.categoria||O.categoria||'';
  const T=o.titolo||q.titolo||'',ot=T&&!q.solo?await wait0(others(T,o.autore||q.autore,q.isbn),12000)||[]:[];
  let c=cu?[{...o,formato:sh?.formato||'',isbn:q.isbn,img:cu,full:cu,same:true}]:[];
  c=await uniq([...c,...(ol||none).c.map(k=>({...k,same:!!q.isbn&&k.isbn===q.isbn})),...ot].slice(0,24));
  if(q.solo)c=c.filter(k=>k.same);
  const from=[sb&&'SBN',O.titolo&&'Open Library',sh&&'Hoepli'].filter(Boolean).join(', ');
  return{o,c,err:!ol&&!sb&&!sh&&!c.length,info:o.titolo?`<p class="mut sm" style="text-align:center">Dati da ${from}: controllali prima di aggiungere.</p>`:`<p class="mut">${viaKo?'Codice letto, ma i cataloghi italiani non sono raggiungibili adesso: riprova fra un minuto.':'Codice letto, ma nessun catalogo conosce questo ISBN.'}${cu?' La copertina viene da una libreria online e potrebbe non essere quella giusta.':''} <a href="https://www.google.com/search?q=${E(q.isbn||T)}" target="_blank" rel="noopener" style="color:inherit">Cercalo su Google</a> e completa i dati.</p>`}};
/* ricerca libera per titolo, autore o editore */
const SEEK=[
async(q,p)=>{const t=await via(`https://www.hoepli.it/cerca/libri.aspx?query=${encodeURIComponent(q).replace(/%20/g,'+')}&channel=it&page=${p}&productsPerPage=28`),o=[];
  const re=/\[!\[Image \d+: Copertina\]\((\S+?)\)\]\(https:\/\/www\.hoepli\.it\/libro\/[^\/]+\/(\d{13})\.html\)\s*\*\*\[[^\n]*?\]\(\S+ "([^\n]*?)"\)\*\*\s*([^\[\n]*)/g;let m;
  while(m=re.exec(t))if(/^97[89]/.test(m[2]))o.push({isbn:m[2],titolo:cap(m[3].trim()).replace(/\.? ediz\. (illustrata|a colori|italiana)\.?$/i,''),autore:names(m[4]),grezzo:true,img:/ndBig/.test(m[1])?'':m[1]});return o},
async(q,p)=>{const d=await viaJson(`${SBN}search.json?any=${encodeURIComponent(plain(q))}&type=0&start=${(p-1)*20}&rows=20`);return(d.briefRecords||[]).map(sbnRec).filter(x=>x.stampa&&x.titolo)},
async(q,p)=>{const d=await get(`${OL}/search.json?q=${encodeURIComponent(q)}&limit=12&page=${p}&lang=it&fields=key,title,author_name,editions,editions.key,editions.title,editions.isbn,editions.publisher,editions.publish_date,editions.cover_i,editions.language`);
  return(d?.docs||[]).map(x=>{const e=x.editions?.docs?.[0];return e&&{titolo:e.title||'',autore:(x.author_name||[]).slice(0,3).join(' & '),editore:e.publisher?.[0]||'',anno:(String(e.publish_date?.[0]||'').match(/\d{4}/)||[''])[0],isbn:(e.isbn||[]).map(isbnOk).find(Boolean)||'',lingua:LN[e.language?.[0]]||'',img:e.cover_i>0?cv(e.cover_i,'M'):''}}).filter(x=>x&&x.titolo)}];
const unisciRis=(R,q)=>{
  const key=b=>b.isbn||plain(b.titolo+' '+(b.editore||'')+' '+(b.anno||'')),by=new Map(H.l.map(b=>[key(b),b]));
  for(const b of R){const o=by.get(key(b));if(o){if(o.grezzo&&!b.grezzo){o.titolo=b.titolo;o.autore=b.autore||o.autore;o.grezzo=false}for(const k in b)if(!o[k])o[k]=b[k]}else by.set(key(b),{...b})}
  for(const b of by.values())if(!b.img&&i10(b.isbn||''))b.img=COV[0](b.isbn);
  /* con due o più parole: prima i libri che le hanno tutte fra titolo, autore ed editore, dal titolo più vicino */
  const W=plain(q).split(' ').filter(w=>w.length>2),old=new Set(H.l),neu=[...by.values()].filter(b=>!old.has(b));
  if(W.length>1){const rank=b=>{const t=plain(b.titolo),a=t+' '+plain((b.autore||'')+' '+(b.editore||''));return W.every(w=>a.includes(w))?t.split(' ').filter(w=>w.length>2&&!W.includes(w)).length+(b.img?0:.4)+(b.isbn?0:.3):99};
    neu.forEach((b,i)=>{b._r=rank(b)+i/1000});neu.sort((x,y)=>x._r-y._r);neu.forEach(b=>delete b._r)}
  H.l=[...H.l,...neu]};
const hunt=async(q,more)=>{const me=(H.n||0)+1;if(!more)H={q,l:[],p:0,more:false,run:me,n:me,cor:'',ko:false};H.n=H.run=me;const p=H.p+1;viaKo=0;stopCam();uniRis();
  const giro=async w=>{const n0=H.l.length;const R=await Promise.all(SEEK.map(async f=>{const l=await wait0(f(w,p),13000);if(me===H.run&&l?.length){unisciRis(l,w);uniRis()}return l}));return me===H.run?[R,H.l.length>n0]:null};
  let g=await giro(H.cor||q);if(!g)return;
  /* i cataloghi non perdonano gli errori: se non trovano nulla riprovo con la parola che conosco dalla mia libreria */
  if(!more&&!g[1]){cerca(all(),q);const c=corretto;if(c&&plain(c)!==plain(q)){H.cor=c;g=await giro(c);if(!g)return}}
  H.p=p;H.run=0;H.more=g[1]&&g[0].some(l=>l?.length>=12);H.ko=!H.l.length&&viaKo>0;uniRis()};
const pickHit=async(n,t)=>{const b=H.l[n];if(!b||busy)return;t.classList.add('load');
  if(b.isbn)await found(b.isbn,b);else editor(clean({...b,id:''}),true,'<p class="mut">Edizione senza ISBN nel catalogo: controlla i dati prima di aggiungere.</p>');
  t.classList.remove('load')};
const lookup=async q=>{try{return await(web?fromWeb(q):fromClaude(q))}catch(e){return{o:{},c:[],err:true,info:`<p class="mut">${e?.code==='rate_limited'?'Troppe ricerche ravvicinate: riprova fra poco o completa a mano.':'La ricerca non è disponibile adesso. Completa tu i dati.'}</p>`}}};
const tint=async u=>{try{const f=await fetch(u).catch(()=>SY.token?ponte('immagine',u).then(d=>fetch(d)):Promise.reject()),b=await f.blob(),i=await pic(new File([b],'c',{type:b.type}));return domin(shrink(i,300))}catch{return''}};
/* dell'edizione scelta prendo la copertina; i dati solo se è la stessa edizione */
const take=async(k,data)=>{const x={};if(data)for(const f of['editore','anno','pagine','altezza_cm','isbn'])if(k[f])x[f]=k[f];
  if(k.full){x.copertina=k.full;const c=await tint(k.img);if(c)x.colore=c}return x};
const covNote=k=>k.img?'':`<p class="mut" style="text-align:center">${k.pagina?`<a href="${E(k.pagina)}" target="_blank" rel="noopener" style="color:var(--ink);font-weight:600">Apri la copertina</a>, copiala e incollala nel riquadro.`:'Fotografa la copertina o incollala nel riquadro.'}</p>`;
let picks=[],onPick=null;
const choose=(c,title,cb,force)=>{if(!c.length)return cb(null);if(c.length===1&&!force)return cb(c[0]);picks=c;onPick=cb;
  const lab=k=>`<b>${E([k.editore,k.collana].filter(Boolean).join(', ')||k.titolo)}</b><small>${E([k.anno,k.formato,k.pagine&&k.pagine+' pagine'].filter(Boolean).join(' · '))}</small>`;
  const im=c.some(k=>k.img);
  openSheet(`<div class="sheet"><div class="sh"><button data-a="cancel">Annulla</button><h2>${E(title)}</h2><span></span></div><p class="mut" style="text-align:center">${im?`Ho trovato ${c.length} copertine. Tocca quella uguale alla tua.`:`Ho trovato ${c.length} edizioni. Scegli quella che hai in mano.`}</p>
  ${im?`<div class="eds">${c.map((k,n)=>`<button data-pick="${n}"><img src="${E(k.img)}" alt="Copertina ${E(k.editore)} ${E(k.anno)}">${lab(k)}${k.same?'<em>Stesso ISBN</em>':''}</button>`).join('')}</div>`
  :`<div class="lst">${c.map((k,n)=>`<div class="li"><button data-pick="${n}" style="flex:1;text-align:left;min-height:52px">${lab(k)}${k.descr?`<small style="display:block">${E(k.descr)}</small>`:''}${k.isbn?`<small style="display:block">ISBN ${k.isbn}</small>`:''}</button>${k.pagina?`<a class="btn" style="min-height:44px;padding:0 14px;text-decoration:none" href="${E(k.pagina)}" target="_blank" rel="noopener">Vedi</a>`:''}</div>`).join('')}</div>`}
  <button class="btn" data-pick="-1">Nessuna di queste</button></div>`,'pick')};
const findCov=async(b,t)=>{t.disabled=true;t.innerHTML=wait('Cerco…');const L=await lookup({isbn:isbnOk(b.isbn),titolo:b.titolo,autore:b.autore,lingua:b.lingua});placeDetail();
  if(!L.c.length)return toast(L.err?'La ricerca non è disponibile adesso.':'Nessuna copertina trovata: puoi fotografare la tua.');
  choose(L.c,'Quale copertina ha?',async k=>{if(!k)return $('#dlg').close();const x=await take(k,!b.isbn||k.isbn===b.isbn),n={...books.get(b.id),...x};
    if(k.img){$('#dlg').close();put(n);render();toast('Copertina applicata')}else editor(n,false,covNote(k))},true)};
const setImg=async f=>{const c=shrink(await pic(f),700);
  if(web){const id='up-'+uid(),d=c.toDataURL('image/jpeg',.82);await idb('readwrite',s=>s.put({d,up:false},id));FOTO.set(id,d);sospese++;setTimeout(invia,300);return{copertina:id,colore:domin(c)}}
  const bl=await new Promise(r=>c.toBlob(r,'image/jpeg',.82)),a=await assets.upload(bl);return{copertina:a.id,colore:domin(c)}};
const draftImg=async f=>{const z=$('#pz');if(!z||!draft)return;z.textContent='Carico…';try{const x=await setImg(f);if(!draft)return;Object.assign(draft,x);$('#e_colore').value=x.colore;redraw();z.textContent='Copertina applicata. Incolla per cambiarla'}catch(e){z.textContent='Immagine non caricata: riprova';}};
const redraw=()=>{const p=clean({...draft,titolo:draft.titolo||'Titolo'});$('#prev').innerHTML=dorso(p)+solo(p)};
document.addEventListener('paste',e=>{if(e.target.closest?.('#pz')||($('#pz')&&$('#dlg').open&&[...e.clipboardData.files].some(f=>/^image/.test(f.type)))){e.preventDefault();const f=[...e.clipboardData.files].find(f=>/^image/.test(f.type));f?draftImg(f):$('#pz').textContent="Negli appunti non c'è un'immagine: copia l'immagine, non il link"}});
document.addEventListener('beforeinput',e=>{if(e.target.id==='pz'&&e.inputType!=='insertFromPaste')e.preventDefault()});
document.addEventListener('error',e=>{const t=e.target,c=t.dataset?.cov;if(t.tagName!=='IMG')return;if('th'in t.dataset)return t.remove();if(c){broken.add(c);const b=books.get(t.dataset.t)||(draft&&clean(draft));if(b)t.outerHTML=face(look(b),b)}else if(t.closest('[data-pick]'))t.closest('[data-pick]').hidden=true},true);

/* ---------- lettura del codice a barre ---------- */
let stream=null,tick=0,zx=null;
const loadZx=()=>zx||=new Promise((ok,ko)=>{if(window.ZXing)return ok(window.ZXing);const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/@zxing/library@0.21.3/umd/index.min.js';s.onload=()=>ok(window.ZXing);s.onerror=()=>{zx=null;ko(Error('lettore'))};document.head.append(s)});
const decode=async(src,w,h,sizes)=>{
  if('BarcodeDetector'in window)try{const r=await new BarcodeDetector({formats:['ean_13']}).detect(src);const c=r.map(x=>x.rawValue).find(isbnOk);if(c)return c}catch{}
  const Z=await loadZx(),hints=new Map([[Z.DecodeHintType.POSSIBLE_FORMATS,[Z.BarcodeFormat.EAN_13]],[Z.DecodeHintType.TRY_HARDER,true]]),rd=new Z.MultiFormatReader();rd.setHints(hints);
  const c=document.createElement('canvas'),x=c.getContext('2d',{willReadFrequently:true});
  for(const m of sizes)for(const rot of sizes.length>1?[0,1]:[0]){const s=Math.min(1,m/Math.max(w,h)),W=w*s|0,H=h*s|0;c.width=rot?H:W;c.height=rot?W:H;
    if(rot){x.translate(H,0);x.rotate(Math.PI/2)}x.drawImage(src,0,0,W,H);
    const d=x.getImageData(0,0,c.width,c.height).data,g=new Uint8ClampedArray(c.width*c.height);for(let i=0,j=0;j<g.length;i+=4,j++)g[j]=(d[i]*77+d[i+1]*150+d[i+2]*29)>>8;
    for(const B of[Z.HybridBinarizer,Z.GlobalHistogramBinarizer])try{const t=rd.decode(new Z.BinaryBitmap(new B(new Z.RGBLuminanceSource(g,c.width,c.height)))).getText();if(isbnOk(t))return t}catch{}}
  return''};
const pic=f=>new Promise((ok,ko)=>{const u=URL.createObjectURL(f),i=new Image;i.onload=()=>ok(i);i.onerror=()=>ko(Error('foto'));i.src=u});
const readPhoto=async f=>{msg('<span style="display:flex;gap:10px;align-items:center"><span class="spin"></span>Leggo il codice…</span>');
  try{const i=await pic(f);let t='';try{t=await decode(i,i.naturalWidth,i.naturalHeight,[1000,1800,600])}catch{}
    if(!t&&sample){const l=await sample.limits().catch(()=>({}));if(l.images){const c=shrink(i,1400),bl=await new Promise(r=>c.toBlob(r,'image/jpeg',.85));const r=await sample.json('Nella foto cerca le cifre ISBN o EAN stampate sotto il codice a barre o nel colophon. Rispondi solo con JSON {"isbn":"cifre"}; stringa vuota se non si leggono.',{images:[bl]}).catch(()=>null);t=isbnOk(r?.isbn)}}
    t?found(t):msg('Non riesco a leggere il codice. Riprova più vicino, con luce uniforme, oppure scrivi l\'ISBN.')}
  catch{msg('Non riesco ad aprire questa foto. Prova con un JPEG o scrivi l\'ISBN.')}};
const shrink=(i,m)=>{const s=Math.min(1,m/Math.max(i.naturalWidth,i.naturalHeight)),c=document.createElement('canvas');c.width=i.naturalWidth*s;c.height=i.naturalHeight*s;c.getContext('2d').drawImage(i,0,0,c.width,c.height);return c};
const stopCam=()=>{tick++;stream?.getTracks().forEach(t=>t.stop());stream=null;const v=$('#vw');if(v){v.classList.remove('live');$('video',v)?.remove();$('#live span').textContent='Scansione dal vivo';$('#vp').textContent='Inquadra il codice a barre sul retro'}};
const startCam=async()=>{if(stream)return stopCam();
  try{const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment',width:{ideal:1280}}});if(!$('#vw')){s.getTracks().forEach(t=>t.stop());return}
    stream=s;const v=document.createElement('video');v.playsInline=true;v.muted=true;v.srcObject=s;$('#vw').prepend(v);await v.play();$('#vw').classList.add('live');$('#live span').textContent='Ferma';$('#vp').textContent='Fotocamera attiva';msg('');
    const me=++tick;while(me===tick&&stream){if(!busy&&!$('#dlg').open&&v.videoWidth){const t=await decode(v,v.videoWidth,v.videoHeight,[900]).catch(()=>'');if(t&&me===tick){navigator.vibrate?.(40);await found(t);await new Promise(r=>setTimeout(r,1500))}}await new Promise(r=>setTimeout(r,180))}}
  catch(e){stopCam();msg(e?.name==='NotFoundError'?'Nessuna fotocamera trovata. Scrivi l\'ISBN qui sopra.':'La scansione dal vivo non è disponibile qui. Usa “Fotografa il codice”: funziona anche nell\'app sul telefono.')}};
const domin=c=>{const x=c.getContext('2d').getImageData(0,0,c.width,c.height).data,m={};for(let i=0;i<x.length;i+=16){const k=[x[i],x[i+1],x[i+2]].map(v=>v>>5).join();const e=m[k]??=[0,0,0,0];e[0]++;e[1]+=x[i];e[2]+=x[i+1];e[3]+=x[i+2]}
  const score=e=>{const[r,g,b]=e.slice(1).map(v=>v/e[0]),M=Math.max(r,g,b),d=M-Math.min(r,g,b);return e[0]*(d>45&&M>70?1+2.2*d/M:1)},b=Object.values(m).sort((a,b)=>score(b)-score(a))[0];return'#'+b.slice(1).map(v=>Math.round(v/b[0]).toString(16).padStart(2,'0')).join('')};

/* ---------- importazione ---------- */
const importCsv=async f=>{const l=fromCsv(await f.text());if(!l||!l.length){toast(l?'Il file non contiene libri.':'Non trovo una colonna titolo o ISBN nel file.');return}
  const ki=b=>b.isbn+'|'+b.numero,key=b=>(b.titolo+'|'+sur(b.autore)+'|'+b.numero).toLowerCase(),byI=new Map(),byT=new Map();all().filter(b=>!b.esempio).forEach(b=>{if(b.isbn)byI.set(ki(b),b);byT.set(key(b),b)});
  let add=0,up=0;const w=l.map(n=>{const o=(n.isbn&&byI.get(ki(n)))||byT.get(key(n));if(o){up++;const m={...o};for(const k of COL)if(n[k])m[k]=n[k];return m}add++;if(books.has(n.id))n.id=uid();if(n.isbn)byI.set(ki(n),n);byT.set(key(n),n);return n});
  const ko=await many(w,put,'Importo');pulisci();subito();S.v='libreria';render();toast(ko?`${ko} righe non salvate: importa di nuovo il file.`:`${add} aggiunti, ${up} aggiornati`)};
const autocat=async btn=>{const l=all().filter(b=>!b.categoria).slice(0,60);let done=0;btn.disabled=true;btn.textContent='Un momento…';
  if(sample)try{const r=await sample.json(`Assegna una categoria a ogni libro, scegliendo tra: ${BASE.join(', ')}. Rispondi solo con un array JSON di stringhe nello stesso ordine; "" se non sai.\n${JSON.stringify(l.map(b=>[b.titolo,b.autore,b.editore]))}`,{modelTier:'quick'});
    if(Array.isArray(r))for(let i=0;i<l.length;i++)if(BASE.includes(r[i])){done++;put({...l[i],categoria:r[i],categoria_origine:'auto'}).catch(()=>{})}}catch{}
  render();toast(done?`${done} libri categorizzati`:'Categorie automatiche non disponibili ora: puoi sceglierle a mano.')};

/* ---------- eventi ---------- */
const cur=()=>books.get(S.sel);
const saveNote=()=>{const t=$('#dnote'),b=t&&books.get(t.closest('.det').dataset.id);if(b&&t.value!==b.note)upd(b,{note:t.value})};
document.addEventListener('click',async e=>{if(e.target.type==='file')return;if($('#men').classList.contains('open')&&!$('#dlg').open&&!e.target.closest('#men,.hd,#toast'))return menu(false);
  if(S.sel&&!$('#dlg').open&&e.target.isConnected&&!e.target.closest('#pan,#men,.hd,#toast,dialog')){saveNote();
    /* su desktop un altro libro degli scaffali prende il posto di quello aperto */
    const v=desk.matches&&e.target.closest('#sh [data-b]');return v?select(v.dataset.b):chiudi()}
  if(S.fil&&!desk.matches&&!e.target.closest('#fil,#bar,.hd,.tk,[data-a=reset],#toast,dialog')){S.fil='';return tools()}const t=e.target.closest('button,[data-b]');if(!t)return;const d=t.dataset;
  if(t.id==='live')return startCam();
  if(d.b){saveNote();return S.v==='libreria'&&!U.on?select(d.b):mostra(d.b)}
  if('hit'in d)return pickHit(+d.hit,t);
  if('ap'in d){U.ap=U.ap===d.ap?'':d.ap;return uniRis()}
  if(d.ced&&cur()){const e=$('#dlg')._r[+d.ced];$('#dlg').close();return metti(cur(),e)}
  if(d.vu&&cur()){const k=d.vu,p=t.closest('dd');p.innerHTML=`<input id="vui" data-vui="${k}" ${k==='editore'?'':'inputmode="decimal"'} aria-label="${CK[k]}" placeholder="${{altezza_cm:'cm',anno:'2004',pagine:'n.',editore:'Nome'}[k]}">`;return $('#vui').focus()}
  if(d.sg){saveNote();S.q='';S[d.sg]=d.k;return go('libreria')}
  if(d.tk){saveNote();subito();S[d.tk]='';return render()}
  if(d.rvt){RV.t=$('#rvt').value=d.rvt;const o=all().find(b=>riv(b)&&b.titolo===d.rvt);if(o?.editore&&!RV.e)RV.e=$('#rve').value=o.editore;rvVedi();return $('#rvn').focus()}
  if('pick'in d){const k=picks[+d.pick]||null,f=onPick;t.disabled=true;return f(k)}
  if(d.v){saveNote();return go(d.v)}
  if('c'in d){saveNote();pulisci();S.cat=d.c;return go('libreria')}
  if('rac'in d){saveNote();pulisci();S.rac=d.rac;return go('libreria')}
  if('racmod'in d)return racFoglio(d.racmod);
  if('p'in d){saveNote();pulisci();S.pos=d.p;return go('libreria')}
  if(d.f){saveNote();subito();S[d.f]=d.k;keep();render();$(`[data-f="${d.f}"][data-k="${CSS.escape(d.k)}"]`)?.focus({preventScroll:true});return}
  if('sposta'in d){const da=d.sposta==='-'?'':d.sposta,l=all().filter(b=>b.posizione===da);return pickPos('Sposta '+(l.length===1?'1 libro':l.length+' libri'),da,async v=>{if(v===da)return;await many(l,b=>put({...books.get(b.id),posizione:v}),'Sposto');if(QUI===da&&da)setQui(v);render();toast(v?`${l.length===1?'1 libro spostato':l.length+' libri spostati'} in ${v}`:'Posizione tolta','Annulla',async()=>{await many(l,b=>put({...books.get(b.id),posizione:da}),'Ripristino');render()})})}
  if('pt'in d){PK.t=d.pt;return drawPk()}
  if(d.pk){PK[d.pk]=PK[d.pk]===d.k&&d.pk!=='n'&&d.pk!=='s'?'':d.k;return drawPk()}
  if(d.ren)return askText('Rinomina categoria',d.ren,async v=>{await many(all().filter(b=>b.categoria===d.ren),b=>put({...b,categoria:v,categoria_origine:'manuale'}),'Aggiorno');render()});
  const b=cur();switch(d.a){
    case'close':saveNote();if($('#dlg').open)$('#dlg').close();chiudi();break;
    case'prev':saveNote();passo(-1);break;case'next':saveNote();passo(1);break;
    case'menu':saveNote();menu(!$('#men').classList.contains('open'));break;
    case'home':saveNote();if(S.v!=='libreria'||U.on)return go('libreria');menu(false);chiudi();$('#main').scrollTo({top:0,behavior:calmo.matches?'auto':'smooth'});break;
    case'cerca':saveNote();apriUni();break;
    case'fineuni':chiudiUni();break;
    case'svuota':U.q=$('#q').value='';msg('');uniCerca();uniRis();$('#q').focus();break;
    case'mensole':{const q=U.q.trim(),R=rivista(q),l=R?all().filter(b=>riv(b)&&plain(b.titolo)===plain(R.t)):cerca(all(),q);pulisci();if(l.length&&l.every(b=>riv(b)&&b.titolo===l[0].titolo)&&(R||plain(l[0].titolo).startsWith(plain(q))))S.tes=l[0].titolo;else S.q=q;go('libreria');break}
    case'uisbn':found(U.q);break;
    case'rivnew':rvFoglio({t:S.tes||''});break;
    case'rivadd':{const R=rivista(U.q);if(R){t.disabled=true;await rvMetti(R.t,R.n)}break}
    case'fil':S.fil=S.fil===d.k?'':d.k;tools();$(`[data-a=fil][data-k=${d.k}]`).focus({preventScroll:true});break;
    case'reset':pulisci();subito();render();break;
    case'pos':saveNote();pickPos('Dove si trova',b.posizione||QUI,v=>{upd(books.get(b.id),{posizione:v});render()});break;
    case'racnew':racFoglio('');break;
    case'racdel':racElimina();break;
    case'racs':saveNote();racLibro(books.get(b.id));break;
    case'qui':pickPos('Dove li metti',QUI||'Scatola 1',v=>{setQui(v);render()});break;
    case'altro':saveNote();openSheet(`<div class="sheet det" data-id="${b.id}"><div class="sh"><span></span><h2>${E(nome(b))}</h2><button data-a="cancel">Fine</button></div><div class="row">${azioni(b).replace(/^<button.*?<\/button>/,'')}</div></div>`,'altro');break;
    case'cancel':$('#dlg').close();break;
    case'eqx':S.eq='';$('#eq').value='';elencoRighe();$('#eq').focus();break;
    case'eqcat':apriUni(S.eq.trim());break;
    case'compl':saveNote();compl(b,t);break;
    case'coce':coCerca();break;
    case'cost':CO.st=CO.st==='cerco'&&CO.ris.size?'fine':'';render();break;
    case'cofi':coFine();break;
    case'edit':saveNote();editor(cur(),false);break;
    case'photo':$('#fcov').dataset.d='';$('#fcov').click();break;
    case'dphoto':$('#fcov').dataset.d='1';$('#fcov').click();break;
    case'findcov':saveNote();findCov(cur(),t);break;
    case'del':{subito();if($('#dlg').open)$('#dlg').close();drop(b.id);render();toast(riv(b)?'Rivista rimossa':'Libro rimosso','Annulla',()=>{put(b);render()});break}
    case'more':t.disabled=true;hunt(H.q,true);break;
    case'manual':editor(clean({}),true);break;
    case'import':$('#fcsv').click();break;
    case'copy':navigator.clipboard.writeText(toCsv(all())).then(()=>toast('CSV copiato'),()=>toast('Copia non consentita da questo browser'));break;
    case'export':{const c='\ufeff'+toCsv(all());if(dls)dls.save({filename:'libreria.csv',data:new Blob([c],{type:'text/csv'})}).then(()=>toast('libreria.csv esportato'),()=>{});else if(!self.claude){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([c],{type:'text/csv'}));a.download='libreria.csv';a.click()}else toast('Esportazione non disponibile qui: usa Copia.');break}
    case'wipe':{const l=all().filter(b=>b.esempio);t.disabled=true;t.textContent='Un momento…';subito();await many(l,x=>drop(x.id),'Tolgo');pulisci();S.v='libreria';render();toast('Esempi tolti','Annulla',async()=>{await many(l,put,'Ripristino');render()});break}
    case'autocat':autocat(t);break;
    case'sync':sync();break;
    case'tieni':{const h=SY.hold;SY.hold=null;const b={...SY.base};for(const id in b)if(!h.rem.has(id))delete b[id];salvaBase(b);sync();break}
    case'togli':{const h=SY.hold;SY.hold=null;for(const id in SY.base)if(!h.rem.has(id))books.delete(id);const b={...SY.base};for(const id in b)if(!h.rem.has(id))delete b[id];salvaBase(b);memSave();render();sync();break}
    case'esci':{const n=daSalvare();if(!n)esci();else openSheet(`<div class="sheet"><div class="sh"><button data-a="cancel">Annulla</button><h2>Uscire?</h2><span></span></div><p>${n===1?'Una modifica non è ancora arrivata':n+' modifiche non sono ancora arrivate'} su Google Drive. Se esci ora si perde.</p><button class="btn r" data-a="escisi">Esci lo stesso</button></div>`,'esci');break}
    case'escisi':$('#dlg').close();esci();break}});
document.addEventListener('load',e=>{const t=e.target;if(t.dataset?.cov&&t.naturalWidth>30)misura(t.dataset.cov,t.naturalWidth/t.naturalHeight);if(t.tagName==='IMG'&&'th'in t.dataset&&t.naturalWidth<20)t.remove()},true);
/* aggiornamenti arrivati da Drive mentre scrivevo nell'elenco */
document.addEventListener('focusout',e=>{if(e.target.id==='eq')setTimeout(()=>{if(SY.redo&&!occupato())render()},400)});
document.addEventListener('focusout',e=>{const t=e.target,k=t.dataset?.vui,b=cur();if(!k||t._f)return;t._f=1;const v=!t._no&&numera(k,t.value);if(b&&v)upd(b,{[k]:v});if(b)setTimeout(()=>{if(S.sel===b.id)render()},120)});
document.addEventListener('input',e=>{const t=e.target;if(t.id==='eq'){S.eq=t.value;elencoRighe();const M=$('#main'),y=$('#sh').offsetTop-(desk.matches?66:58);if(M.scrollTop>y)M.scrollTop=y;return}if(t.dataset.com){(CO.man[t.dataset.com]??={})[t.dataset.k]=numera(t.dataset.k,t.value);return coGo()}
  if(t.id==='q'){U.q=t.value;U.ap='';msg('');uniCerca();uniRis()}
  if(t.id==='rvt'||t.id==='rvn'||t.id==='rva'||t.id==='rve'){RV[t.id[2]]=t.value;rvVedi()}
  if(t.id==='rcq'){RC.q=t.value;$('#rcl').innerHTML=racRighe()}
  if(t.id==='pkx'){PK.x=t.value;$('#pkv').textContent=scriviPos(PK)||'Nessuna posizione'}
  if(t.form?.id==='fed'&&draft&&t.type!=='date'){if(t.name!=='categoria')draft[t.name]=t.value;redraw()}});
const numera=(k,v)=>{v=v.trim();if(k==='altezza_cm'){v=v.replace(',','.').replace(/[^\d.]/g,'');return +v>0&&+v<100?String(+v):''}if(k==='pagine')return(v.match(/\d+/)||[''])[0];if(k==='anno')return(v.match(/\b\d{4}\b/)||[''])[0];return v};
document.addEventListener('change',async e=>{const t=e.target;
  if(t.dataset.cos){CO.sel.set(t.dataset.cos,t.checked?0:-1);return coGo()}
  if(t.dataset.coe){CO.sel.set(t.dataset.coe,+t.value);return coGo()}
  if(t.dataset.rcb){t.checked?RC.sel.add(t.dataset.rcb):RC.sel.delete(t.dataset.rcb);return racConta()}
  if(t.id==='dst'){saveNote();upd(cur(),{stato:t.value});render()}
  if(t.id==='dcat'){saveNote();const b=cur(),set=v=>{upd(b,{categoria:v,categoria_origine:v?'manuale':'auto'});render()};t.value==='+'?askText('Nuova categoria','',set):set(t.value);if(t.value==='+')t.value=b.categoria}
  if(t.id==='dnote')saveNote();
  if(t.id==='e_categoria'){draft._m=1;if((t.value==='Riviste')!==riv(draft)&&t.value!=='+'){const v=Object.fromEntries(new FormData(t.form));if(t.value!=='Riviste')v.numero='';return editor({...draft,...v,categoria_origine:'manuale'},isNew)}if(t.value==='+'){t.outerHTML='<input id="e_categoria" name="categoria" placeholder="Nome della nuova categoria">';$('#e_categoria').focus()}}
  if(t.id==='fbar'&&t.files[0]){readPhoto(t.files[0]);t.value=''}
  if(t.id==='fcsv'&&t.files[0]){importCsv(t.files[0]);t.value=''}
  if(t.id==='fcov'&&t.files[0]){const f=t.files[0],b=cur();t.value='';if(t.dataset.d)return draftImg(f);if(!b)return;toast('Carico la copertina…');
    try{upd(b,await setImg(f));render();toast('Copertina e colore del dorso aggiornati')}catch(x){toast(x?.message&&x.message!=='foto'?x.message:'Non riesco ad aprire questa immagine: prova con un JPEG o un PNG.')}}});
document.addEventListener('submit',e=>{e.preventDefault();
  if(e.target.id==='flog'){const u=$('#lUser').value.trim(),t=$('#lTok').value.trim();return t.length<20?void($('#lErr').textContent='Incolla il token completo.'):void entraCon(u,t)}
  if(e.target.id==='frac')return void racSalva();
  if(e.target.id==='frcl'){const f=new FormData(e.target),b=books.get(e.target.dataset.id),n=nomeRac(f.get('nuova'));$('#dlg').close();if(b){upd(b,{raccolte:[...new Set([...f.getAll('r'),n].filter(Boolean))].join('; ')});if(S.rac&&!racIn(books.get(b.id)).includes(S.rac))subito();render()}return}
  if(e.target.id==='fpos'){const v=scriviPos(PK),f=PK.cb;$('#dlg').close();return f(v)}
  if(e.target.id==='funi'){const q=U.q.trim();$('#q').blur();if(isbnDi(q))return void found(q);if(H.q!==q)uniCerca(0);return}
  if(e.target.id==='friv'){const t=RV.t.trim(),x={anno:RV.a};if(RV.e.trim())x.editore=RV.e.trim();if(RV.isbn)x.isbn=RV.isbn;$('#dlg').close();return void rvMetti(t,numeri(RV.n),x)}
  if(e.target.id==='fed'){const o={...draft,...Object.fromEntries(new FormData(e.target))};if(o.categoria==='+')o.categoria='';
    if(o.categoria!==draft.categoria)o.categoria_origine=o.categoria?'manuale':'auto';const n=clean(o);if(draft.esempio&&!isNew)n.esempio=true;put(n);$('#dlg').close();
    if(isNew){session.unshift(n.id);render();uniRis();toast(`Aggiunto a ${catOf(n)}`,'Vedi',()=>mostra(n.id))}else render();draft=null}});
$('#dlg').addEventListener('close',()=>{saveNote();if(SY.redo)setTimeout(()=>{if(SY.redo&&!occupato())render()},50);document.body.append($('#toast'));});
document.addEventListener('keydown',e=>{if($('#dlg').open)return;const w=e.target.matches?.('input,textarea,select');
  if(e.target.dataset?.vui&&(e.key==='Enter'||e.key==='Escape')){e.preventDefault();if(e.key==='Escape')e.target._no=1;return e.target.blur()}
  if(e.key==='Escape'){if($('#men').classList.contains('open'))menu(false);else if(U.on)chiudiUni();else if(S.sel)chiudi();else if(S.fil){S.fil=false;tools()}}
  if(S.sel&&!w){if(e.key==='ArrowRight')passo(1);if(e.key==='ArrowLeft')passo(-1)}
  if(e.key==='Enter'&&e.target.matches('label.btn'))$('input',e.target).click()});
let largo=innerWidth;addEventListener('resize',()=>{if(innerWidth===largo||!ready)return;largo=innerWidth;menu(false);subito();S.fil=false;render();uniRis()});
let p0;$('#pan').addEventListener('pointerdown',e=>p0=[e.clientX,e.clientY]);$('#pan').addEventListener('pointerup',e=>{if(!p0||desk.matches)return;const x=e.clientX-p0[0],y=e.clientY-p0[1];p0=null;if(Math.abs(x)>46&&Math.abs(x)>Math.abs(y)*1.5)passo(x<0?1:-1);else if(y<-50)chiudi()});

/* ---------- accesso con GitHub e file su Google Drive ----------
   L'accesso è lo stesso di Silksong Tracker: nome utente e token, che il Portachiavi iCloud ricorda come una password.
   Il ponte Apps Script (config.js) controlla il token con GitHub e legge o scrive Dorso/libreria.csv nel mio Drive. */
const SK='dorso-gh-',ls={get:k=>{try{return localStorage[k]||''}catch{return''}},set:(k,v)=>{try{v?localStorage[k]=v:localStorage.removeItem(k)}catch{}}};
const PONTE=String(self.DORSO?.ponte||'');
const SY={token:'',user:ls.get(SK+'user'),file:ls.get(SK+'file'),base:{},st:'ok',msg:'',last:0,run:false,again:false,t:0,hold:null};
const ponte=async(fn,...args)=>{const r=await fetch(PONTE,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({token:SY.token,fn,args})}),j=await r.json();if(!j.ok){const e=Error(j.error||'Il ponte non ha risposto.');e.auth=j.auth;e.ponte=true;throw e}return j.result};
/* chi non ha raccolte o numero mantiene la firma di prima delle colonne nuove */
const firma=b=>hash(COL.filter(k=>k!=='raccolte'&&k!=='numero').map(k=>b[k]??'').join('\u0001')).toString(36)+(b.titolo||'').length+(b.raccolte?'r'+hash(b.raccolte).toString(36):'')+(b.numero?'n'+hash(b.numero).toString(36):'');
const basi=m=>Object.fromEntries([...m.values()].map(b=>[b.id,firma(b)]));
/* confronto a tre: com'era all'ultima sincronizzazione, com'è qui, com'è nel file */
const unisci=(base,loc,rem)=>{const out=new Map();
  for(const id of new Set([...rem.keys(),...loc.keys()])){const l=loc.get(id),r=rem.get(id),B=base[id],fl=l&&firma(l),fr=r&&firma(r);
    if(l&&r)out.set(id,fl===fr||fl===B?r:fr===B?l:(l.modificato||'')>(r.modificato||'')?l:r);
    else if(l){if(B===undefined||fl!==B)out.set(id,l)}
    else if(B===undefined||fr!==B)out.set(id,r)}
  return out};
const leggiFile=t=>{const l=t.trim()?fromCsv(t):[];if(l===null)throw Error('Il file su Drive non ha più le colonne giuste.');const m=new Map();let nuovi=false;
  l.forEach((b,i)=>{if(senzaId.has(b)||m.has(b.id)){nuovi=true;b.id='r'+hash(b.isbn+'|'+b.titolo+'|'+b.autore).toString(36)+'-'+i}m.set(b.id,b)});return{m,nuovi}};
const stato=(st,msg='')=>{SY.st=st;SY.msg=msg;const e=$('#sync');if(e)e.innerHTML=syncBox()};
const queue=(ms=1500)=>{if(!SY.token)return;clearTimeout(SY.t);SY.t=setTimeout(sync,ms);if(SY.st!=='stop')stato('busy')};
const occupato=()=>/^(dnote|vui|eq)$/.test(document.activeElement?.id||'')||!!document.activeElement?.dataset?.com||$('#dlg').open||stream||busy;
const sync=async()=>{if(!SY.token)return;if(SY.run){SY.again=true;return}clearTimeout(SY.t);SY.t=0;if(SY.hold)return;SY.run=true;stato('busy');
  try{let c=await ponte('leggiCsv');
    for(let giro=0;;giro++){if(!SY.token)return;const{m:rem,nuovi}=leggiFile(c.csv),nb=Object.keys(SY.base).length,spariti=Object.keys(SY.base).filter(id=>!rem.has(id)&&books.has(id)).length;
      if(nb>=5&&spariti>nb/2){SY.hold={rem,rev:c.rev,n:spariti};stato('stop');toast('Il file su Drive ha perso molti libri','Vedi',()=>go('csv'));return}
      /* prima volta su questo dispositivo: un libro già nel file non va raddoppiato */
      if(!nb)for(const[id,b]of books)if(!rem.has(id)&&b.isbn&&[...rem.values()].some(r=>r.isbn===b.isbn&&r.numero===b.numero))books.delete(id);
      const out=unisci(SY.base,books,rem),cambiati=sig(out)!==sig(books);books=out;memSave();if(cambiati){if(!occupato()){render();uniRis()}else SY.redo=true}
      if(!nuovi&&sig(out)===sig(rem)){salvaBase(basi(rem));break}
      const scritto=new Map(out),w=await ponte('scriviCsv','\ufeff'+toCsv([...scritto.values()]),c.rev);
      if(w.conflitto){if(giro>3)throw Error('Il file su Drive cambia di continuo: riprovo fra poco.');c=w;continue}
      salvaBase(basi(scritto));break}
    SY.last=Date.now();stato('ok');for(const c of chieste)if(!FOTO.has(c))chieste.delete(c);invia()}
  catch(e){if(e.auth===false)stato('err','GitHub non riconosce più il token: esci e accedi di nuovo.');else if(e.ponte)stato('err',e.message);else stato('off','Nessuna connessione: le modifiche restano qui e partiranno appena possibile.');if(e.auth!==false)SY.t=setTimeout(sync,60000)}
  finally{SY.run=false;if(SY.again){SY.again=false;queue(300)}}};
const salvaBase=b=>{SY.base=b;ls.set('dorso_base',JSON.stringify(b))};
const daSalvare=()=>{const n=[...books.values()].filter(b=>SY.base[b.id]!==firma(b)).length;return n+sospese+Object.keys(SY.base).filter(id=>!books.has(id)).length};
const syncBox=()=>{const n=SY.last?new Date(SY.last).toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'}):'';
  if(SY.hold)return`<div class="note"><p><b>Nel file su Drive mancano ${SY.hold.n} libri che qui ci sono ancora.</b> Mi sono fermato per non perderli.</p><button class="btn p" data-a="tieni">Rimettili nel file</button><button class="btn r" data-a="togli">Toglili anche qui</button></div>`;
  return`<div class="note"><p>${SY.st==='busy'?'Sincronizzazione in corso…':SY.st==='ok'?'Sincronizzato con Google Drive'+(n?' alle '+n:'')+(sospese?`, ${sospese===1?'1 copertina':sospese+' copertine'} da inviare`:''):E(SY.msg)}<br><span class="mut">Accesso: ${E(SY.user)}</span></p><button class="btn" data-a="sync" ${SY.st==='busy'?'disabled':''}>Aggiorna</button><button class="btn" data-a="esci">Esci</button></div>`};
const LOGO=`<svg viewBox="0 0 120 96" width="104" height="83" aria-hidden="true"><path fill="#e8472b" d="M4 22h18v66H4z"/><path fill="#ffd23a" d="M23 32h14v56H23z"/><path fill="#1d5fa8" d="M38 12h20v76H38z"/><path fill="currentColor" d="M59 27h13v61H59z"/><path fill="#1b8a55" d="M73 18h17v70H73z"/><path fill="currentColor" d="M0 90h94v2H0z"/></svg>`;
const accesso=()=>{document.body.classList.add('fuori');subito();menu(false);$('#bar').innerHTML='';const q=[...books.values()].filter(b=>!b.esempio).length;
  $('#main').innerHTML=`<div class="login">${LOGO}<h1>Dorso</h1><p class="mut">La mia libreria. Per aprirla servono il nome utente GitHub e il token.</p>
  <form id="flog" method="post" action="#" autocomplete="on"><div class="frm"><label class="wide" for="lUser">Nome utente GitHub<input id="lUser" name="username" type="text" autocomplete="username" autocapitalize="off" autocorrect="off" spellcheck="false" required value="${E(ls.get(SK+'last'))}"></label><label class="wide" for="lTok">Token<input id="lTok" name="password" type="password" autocomplete="current-password" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="ghp_…" required></label></div>
  <p id="lErr" role="alert"></p><button class="btn p" id="lGo">Accedi</button></form>
  ${q?`<p class="mut sm">Su questo dispositivo ${q===1?'c\'è 1 libro':'ci sono '+q+' libri'}: al primo accesso ${q===1?'passa':'passano'} nel file su Google Drive.</p>`:''}
  <details><summary>Non hai il token?</summary><p>Va bene quello di Silksong Tracker: se è nel Portachiavi, tocca il campo Token e scegli la password suggerita.</p><p>Per crearne uno nuovo apri <a href="https://github.com/settings/tokens/new?description=Dorso" target="_blank" rel="noopener">GitHub, nuovo token</a>, non spuntare nessun permesso, scegli la scadenza e premi Generate token. Quando Safari chiede di salvare la password, accetta.</p></details></div>`};
const entraCon=async(u,t)=>{const say=m=>{const e=$('#lErr');if(e)e.textContent=m},b=$('#lGo');b.disabled=true;b.textContent='Verifico…';say('');
  try{const g=await fetch('https://api.github.com/user',{cache:'no-store',headers:{Accept:'application/vnd.github+json',Authorization:'Bearer '+t}});
    if(g.status===401)throw{m:'Token non valido o scaduto: controlla di averlo copiato tutto.'};if(!g.ok)throw{m:'GitHub non risponde ('+g.status+'): riprova fra poco.'};
    const me=(await g.json()).login;if(me.toLowerCase()!==u.toLowerCase())throw{m:'Questo token appartiene a '+me+': correggi il nome utente.'};
    SY.token=t;const d=await ponte('entra');SY.user=me;SY.file=d.file;ls.set(SK+'token',t);ls.set(SK+'user',me);ls.set(SK+'last',me);ls.set(SK+'file',d.file);apri()}
  catch(e){SY.token='';say(e.m||(e.auth===false?'Questo account GitHub non può aprire la libreria.':e.ponte?e.message:'Connessione non riuscita: riprova.'));b.disabled=false;b.textContent='Accedi'}};
const apri=()=>{document.body.classList.remove('fuori');for(const[id,b]of books)if(b.esempio)books.delete(id);try{SY.base=JSON.parse(ls.get('dorso_base')||'{}')}catch{SY.base={}}ready=true;shown='';render();sync().then(ricolora)};
const esci=()=>{clearTimeout(SY.t);SY.token='';SY.hold=null;SY.base={};SY.last=0;for(const k of[SK+'token',SK+'user',SK+'file','dorso_base','dorso_libri'])ls.set(k,'');books=new Map();ready=false;FOTO.clear();chieste.clear();sospese=0;idb('readwrite',s=>s.clear()).catch(()=>{});chiudiUni();subito();pulisci();setQui('');S.fil=false;S.v='libreria';H={q:'',l:[],p:0,more:false,run:0,n:H.n};session.length=0;stopCam();accesso()};
/* una volta sola: i libri già in elenco prendono il colore del dorso dalla copertina */
const ricolora=async()=>{if(SY.st!=='ok'||ls.get('dorso_tinta')==='2')return;for(const b of all().filter(b=>/^https/.test(b.copertina))){const c=await tint(b.copertina);if(!SY.token)return;const o=books.get(b.id);if(c&&o&&o.colore===b.colore&&c!==b.colore)put({...o,colore:c})}ls.set('dorso_tinta','2');if(!occupato())render()};
addEventListener('online',()=>sync());
document.addEventListener('visibilitychange',()=>{if(!SY.token)return;if(document.visibilityState==='visible'){if(Date.now()-SY.last>20000)sync()}else if(SY.t)sync()});

/* ---------- avvio ---------- */
const local=async()=>{if(ready)return;mem=true;let l=null;try{l=JSON.parse(localStorage.dorso_libri||'null')}catch{}
  if(Array.isArray(l))l=l.map(clean);else if(web)l=[];else{const t=await fetch('libreria.csv').then(r=>r.ok?r.text():'').catch(()=>'');l=(t&&fromCsv(t)||[]).map((b,i)=>({...b,id:'l'+i,esempio:true}))}
  l.forEach(b=>books.set(b.id,b));
  if(web&&PONTE){SY.token=ls.get(SK+'token');return SY.token?apri():accesso()}
  ready=true;render()};
const sig=m=>JSON.stringify([...m.values()].sort((a,b)=>a.id<b.id?-1:1).map(b=>[b.id,!!b.esempio,...COL.map(k=>b[k])]));
const start=async()=>{if(!self.claude?.use)return local();
  const T=setTimeout(local,12000);
  claude.use('downloads').then(x=>dls=x);claude.use('sample').then(x=>sample=x);claude.use('assets').then(x=>{assets=x;if(ready&&S.sel)placeDetail()});
  const d=await claude.use('db').catch(()=>null);if(!d){clearTimeout(T);return local()}
  d.collection('libri').onSnapshot(s=>{if(s.metadata?.fromCache&&!s.docs.length)return;clearTimeout(T);const m=new Map();s.docs.forEach(x=>{const b=clean({...x.data(),id:x.id});m.set(x.id,b)});
    db=d;mem=false;if(ready&&sig(m)===sig(books))return;const typing=/^dnote$/.test(document.activeElement?.id||'')||$('#dlg').open||stream||busy;books=m;const first=!ready;ready=true;if(first||!typing)render()},()=>{clearTimeout(T);local()})};
const h=self.claude?.hot;h?.snapshot?.(()=>({S:{...S,sel:''}}));if(h?.data?.S)Object.assign(S,h.data.S);
start();
if(web&&'serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
}
