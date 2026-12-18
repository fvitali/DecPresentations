Template HTML DEC — 8 dicembre 2026
First Event: dimostrazione fittizia in inglese (scelta provvisoria, non relativa a eventi scientifici).
Riferimenti: i due MHTML in materiale/ per font e struttura; TemplateUniBo.pptx per colori e immagini.
Loghi: image3.jpeg dal layout titolo, image2.png dal master; immagini originali non alterate. Banda esclusa.
Palette: CC0000, 000000, FFFFFF, 5F5F5F e colori del tema 808080, BBE0E3, 333399, DAEDEF. Nessuna barra.
Font da Google Fonts importati esclusivamente in deck.css tramite @import; fallback locali. Non inserire link ai font nelle singole presentazioni.
Navigazione: frecce, spazio, PageUp/Down, Home/End, F; hash numerico; stampa browser; animazioni progressive .step e transizioni CSS.
Aprire First Event/index.html. Per nuovo evento copiare HTML, conservare ../template/ come riferimento. Rendering browser e pubblicazione Pages da verificare.

8 dicembre 2026: nelle slide interne il template inserisce automaticamente logo e dicitura ALMA MATER STUDIORUM - UNIVERSITÀ DI BOLOGNA in basso a sinistra, a filo dei bordi della slide (left:0; bottom:0), senza margini o padding esterni. Frontespizio invariato; nessuna banda. Comandi in alto a destra per non coprire il marchio.

Titolo della presentazione, numero di pagina e dicitura istituzionale nelle slide interne condividono altezza di allineamento, font IBM Plex Sans 17px/500, interlinea e rosso UniBo CC0000.

Footer delle slide interne: griglia a tre colonne, marchio a sinistra a filo del bordo, numero a 52 px dal bordo destro (simmetrico all'inizio della dicitura ALMA, dopo logo e gap), titolo centrato nello spazio effettivo fra marchio e numero. Allineamento verticale e tipografia comuni.

CLASSI DEL TEMPLATE

presentation-viewport — Area visibile della presentazione.
presentation-frame — Contenitore dimensionato secondo la scala.
slide-deck — Superficie 1600×900 ridimensionabile.
slide — Diapositiva base.
title-slide — Frontespizio con logo dedicato.
is-active — Slide corrente, gestita da JS.
hide — Su title-page, content-page o embedded-page: la pagina resta nel sorgente ma esce dalla presentazione (sequenza, clic, indice a destra, numerazione delle pagine).
h2 (figlio diretto della pagina) — Etichetta introduttiva della sezione.
lead — Paragrafo introduttivo grande.
presentation-subtitle — Sottotitolo o informazioni secondarie.
two-column-grid — Griglia a due colonne equivalenti.
card — Riquadro di contenuto.
accent — Bordo rosso UniBo per riquadri e nodi.
expl — Nota esplicativa in corsivo.
process-diagram — Sequenza orizzontale di nodi e frecce.
diagram-node — Nodo del diagramma.
diagram-arrow — Freccia fra nodi.
navigation-controls — Pulsanti di navigazione e schermo intero.
step — Elemento a comparsa progressiva.
is-revealed — Stato visibile di step, gestito da JS.
as1 … as10 — Ordine di comparsa di uno step: a ogni clic compare il gruppo successivo (as1, poi as2, …); step con la stessa classe compaiono insieme. Gli step senza numero seguono, uno per clic, nell'ordine del documento.
thenHide — Lo step scompare al clic successivo a quello che lo ha mostrato, insieme alla comparsa seguente. Su un elemento che non è uno step: visibile all'apertura, scompare al primo clic. Su un post-it (sticky) evita il clic di sola chiusura.
is-hidden — Stato nascosto di un thenHide non step, gestito da JS.
smaller — Riduce del 10% la dimensione del testo dell'elemento e di tutto il suo contenuto, qualunque regola la imposti; classi smaller annidate si moltiplicano (0,9 × 0,9). Applicata da JS all'apertura; indice e piè di pagina generati restano invariati.
navigation-counter — Contatore nella barra comandi.
quote — Citazione o frase conclusiva grande.
unibo-red — Classe di utilità per testo rosso.
unibo-signature — Logo e dicitura istituzionale.
slide-footer — Footer interno a tre colonne.
footer-title — Titolo centrato nello spazio residuo del footer.
footer-page-number — Numero della slide allineato a destra.

Elementi HTML stilizzati direttamente: h1 (titolo della pagina), h2 (etichetta di sezione), h3 (titolo riquadro), p/li (testo), em (enfasi), pre (listato), footer (metadati), button (comandi).
Regola: tutti i nuovi HTML, CSS e JavaScript devono essere indentati con due spazi, non minificati; usare classi descrittive e mantenere questo inventario aggiornato.

Link interni: href="#12" porta alla slide 12; href="#un-id" porta alla slide che contiene l'elemento con quell'id (anche come indirizzo iniziale). I link con classe secondary aprono invece una sottosequenza.

Navigazione in ogni modalità (anche a schermo intero): freccia sinistra/su = slide precedente; destra/giù = slide successiva, senza passare per le comparizioni progressive (slide di destinazione interamente visibile). Spazio e pulsanti conservano la navigazione progressiva; il marchio UniBo nelle slide interne è un link all'indice generale, ricavato dalla posizione del template.

SOTTOSEQUENZE SECONDARIE
secondary — link con href="#id-sequenza", apre la sequenza senza cambiare la slide primaria.
secondary-sequence — contenitore indipendente con id univoco e attributo hidden; collocarlo dentro slide-deck, dopo le slide primarie.
secondary-slide — pagina secondaria (non aggiungere la classe slide), inizialmente hidden; pannello 1540×840, a partire immediatamente sopra e a destra del logo (sinistra 52 px, basso 52 px, alto/destra 8 px).
secondary-background-ivory / secondary-background-rose — avorio caldo e rosa tenue; altre classi possono impostare --secondary-background. Azzurro escluso dagli sfondi e dai listati.
secondary-close — pulsante × generato automaticamente.
secondary-page-number — numero generato dalla pagina primaria e dalla lettera progressiva (03a, 03b, …).
Le pagine secondarie non compaiono nell'indice a destra; con il pannello aperto l'indice resta visibile e indica la slide primaria che lo ha aperto.
Le frecce e i pulsanti navigano soltanto la sottosequenza quando è aperta; non si passa automaticamente al flusso primario ai suoi estremi. X o il pulsante × chiudono il pannello e ripristinano esattamente la slide primaria; Escape è un ulteriore comando. Nessun logo o footer istituzionale nelle slide secondarie. Stampa ordinaria esclusivamente del flusso primario.
Demo: First Event, slide 3, link "A closer look at the imaginary archive".

Apertura e chiusura animate rispetto al rettangolo effettivo del link attivatore, con trasformazione geometrica reversibile; durata 650 ms. Preferenza di movimento ridotto rispettata.

La numerazione secondaria conserva esattamente il formato del numero della slide primaria (compresi gli zeri iniziali), aggiungendo il suffisso alfabetico.

POST-IT ESTEMPORANEI
sticky — annotazione assoluta, inclinata, giallo caldo, angolo ripiegato, Newsreader corsivo; larghezza max-content senza minimo, limite 36ch e righe bilanciate. Posizione configurabile con --note-right e --note-bottom.
Combinare sticky e step per far comparire la nota con Spazio o pulsante successivo; il passo seguente la chiude senza cambiare slide. Chiudibile anche cliccando sulla nota o con X. Le frecce continuano a navigare slide intere; le note non compaiono automaticamente né in stampa.
Demo: slide 02, Really?, dopo i due riquadri progressivi.

NOTAZIONE MATEMATICA
MathJax 4, componente tex-mml-chtml, caricato dal template deck.js tramite jsDelivr. Supporta TeX matematico e MathML; non richiede immagini delle formule.
math — classe unica: span.math per formule in linea; p.math, div.math, pre.math per formule isolate. Il controller aggiunge automaticamente i delimitatori TeX appropriati e imposta display sul MathML interno. I pre matematici sono elaborati da MathJax, i pre ordinari restano listati.
MathML: inserire direttamente l'elemento math nel sorgente HTML.
Per scrivere i simboli <, > e & in TeX dentro HTML usare le entità HTML appropriate.
Demo: First Event, slide 06. Il renderer richiede accesso al CDN; nessuna compilazione LaTeX completa.

WEB COMPONENTS
I custom element sono definiti in page-components.js, da caricare prima di deck.js e dopo il markup. Usano Light DOM per mantenere CSS condiviso e MathJax; nessuna dipendenza da framework.
title-page (classe JavaScript TitlePage): frontespizio; attributi page e institution facoltativi. Contenuto HTML libero.
content-page (classe JavaScript ContentPage): slide primaria; attributi page (facoltativo, numerazione automatica a due cifre) e title (facoltativo, default document.title). Genera logo/link all'indice, dicitura istituzionale, titolo e numero.
embedded-page (classe JavaScript EmbeddedPage): slide secondaria dentro secondary-sequence; attributo background facoltativo (colore CSS), oppure classe secondary-background-ivory/rose. Genera pulsante di chiusura e numero derivato dalla primaria; non entra nel flusso principale.
I tag HTML devono contenere un trattino e sono quindi title-page, content-page, embedded-page. Le classi strutturali slide, title-slide e secondary-slide sono applicate automaticamente.
Esempio:
  <content-page>
    <h2>Example</h2>
    <p>Text.</p>
    <p><a class="secondary" href="#details">Details</a></p>
  </content-page>
  <div class="secondary-sequence" id="details" hidden>
    <embedded-page background="#f8ede5" hidden>
      <h2>Details</h2>
    </embedded-page>
  </div>
First Event convertito integralmente ai tre elementi. La navigazione, le animazioni, i post-it e MathJax restano gestiti dal template comune.

MARKUP DELLE PRESENTAZIONI
presentation-deck (PresentationDeck): unico contenitore dichiarato nell'HTML. Genera viewport/frame/stage e barra di navigazione.
I componenti personalizzati sono riservati alla struttura e al comportamento: presentation-deck, title-page, content-page, embedded-sequence, embedded-page. Il contenuto usa HTML nativo con classi CSS descrittive, non custom element puramente grafici.
h2: etichetta della sezione; h1: titolo della pagina (80px nel frontespizio, 58px nelle altre pagine); h3: titolo di riquadro.
p.lead: paragrafo introduttivo; p.presentation-subtitle: sottotitolo; p.expl: nota; p.quote: citazione.
div.two-column-grid: griglia; article.card: riquadro; p-diagram e p-node: diagramma con frecce automatiche; aside.sticky: post-it; span.math, p.math, div.math e pre.math: formule.
step e accent sono classi CSS, come nel modello indicato dall'autore.
Esempio:
  <content-page page="02" title="First Event · Fictional example">
    <h2>01 · Context</h2>
    <h1>One archive, <em>many descriptions</em></h1>
    <p class="lead">Introductory paragraph.</p>
    <div class="two-column-grid">
      <article class="card step">
        <h3>Shared objects</h3>
        <p>Description.</p>
      </article>
    </div>
    <aside class="sticky step">Really?</aside>
  </content-page>
First Event convertito integralmente a questa convenzione. Caricare page-components.js prima di deck.js, dopo il markup.

FRONTESPIZIO
Il frontespizio usa h2 per l'etichetta, h1 per il titolo, p.lead per la descrizione e p.details per i metadati, separati da punti medi. I singoli metadati sono span.author (autore), span.venue (evento o sede), span.date (data). Il template mantiene lo stile tipografico del precedente sottotitolo; i tre campi sono identificabili e stilizzabili separatamente.

Nomi di classe semplificati su indicazione dell'autore: card, step, accent. Usare questi nomi nel markup, negli stili e nel controller; non mantenere alias dei nomi precedenti.

Ulteriore semplificazione: expl (nota esplicativa), secondary (link alle pagine secondarie), quote (citazione), math (formula). sticky rimane distinto da expl. Esempi: <span class="math">p \lor \neg p</span>; <pre class="math">\frac{a}{b}</pre>. I delimitatori sono facoltativi. Le classi interne generate per le sottosequenze non cambiano.
 
Classi definitive: sticky per post-it, expl per note esplicative. Nessun alias dei nomi precedenti.

DIAGRAMMI DI PROCESSO
p-diagram contiene p-row, ciascuna con p-cell. columns (facoltativo) specifica il numero di colonne, escluse le frecce; se omesso si usa la riga più lunga. Se insufficiente viene aumentato con un avviso in console. Celle vuote: segnaposto senza bordo né sfondo. arrow: N, NE, E, SE, S, SW, W, NW; indica una freccia uscente, senza modificare la disposizione esplicita delle celle. Classi step e accent conservate. Le frecce verso celle progressive sono anch'esse progressive. Le frecce sovrapposte non sono ancora risolte automaticamente.

NAVIGAZIONE
Le frecce cambiano slide; entrando in avanti i passi ripartono nascosti, tornando indietro sono visibili (esclusi i post-it). Spazio, PageDown, pulsante successivo o click sulla superficie della slide avanzano i passi. I link e i controlli interattivi non attivano il click della slide. Il titolo del footer si dichiara con l'attributo title del content-page.

POWERPOINT — PROTOTIPO
DEC.potx: master 16:9 con tre layout (frontespizio, contenuto, supplemento), palette e font del template HTML, loghi originali incorporati. First Event/First Event.pptx: sette slide principali e due supplementi nascosti, forme e testo modificabili, animazioni native di comparsa e scomparsa (fade), transizione fade, collegamenti interni per aprire/chiudere i supplementi. Non usa macro. Le formule sono rese come testo e forme editabili, non come equazioni OMML; Morph/Zoom ed elasticità non replicati esattamente. Prima versione sperimentale: apertura e animazioni in PowerPoint non ancora verificate. Font richiesti: Space Grotesk, IBM Plex Sans, IBM Plex Mono, Newsreader; non incorporati.

INDICE LATERALE
Indice automatico a destra per slide primarie e secondarie. Titoli da h1; toc facoltativo per titoli abbreviati; fallback h2 e numero. Voci secondarie sotto la primaria che le richiama, rientrate e in font 15 anziché 19 px. Voce corrente rossa e grassetto con tratto verticale, precedenti 100%, le due voci successive 30%, altri 8%. Ordine dell'elenco espanso. Voci cliccabili, anche per accedere ai supplementi. Il pannello secondario lascia libero l'indice.

FRONTESPIZI E TRANSIZIONE DEL LOGO
Tutte le title-page (iniziali, intermedie e finali) hanno la stessa firma istituzionale bianca su fascia rossa, posizione e font delle content-page, senza numero o titolo nel footer. Il logo non è duplicato: un unico elemento visibile del deck passa dalla posizione grande (170×218, sinistra 24, alto 27) a quella piccola (40×51, sinistra 0, in basso), e viceversa, con transizione 1400 ms e cambio tra le due immagini originali. La title-page finale usa h1 Thank you. Questions? e p.lead per testo libero. Numeri delle content-page esistenti conservati. Aggiornamento PowerPoint da completare.

ELEMENTI GRAFICI UNIBO RIPRISTINATI
Fascia orizzontale inferiore rossa (#CC0000), testi bianchi, su tutte le pagine primarie. La firma conserva la posizione e la dimensione precedenti; le title-page non hanno numero né titolo nel footer. Le title-page hanno inoltre una riga nera orizzontale a quota 245 px e una barra rossa verticale larga 24 px a filo del bordo sinistro, riprendendo la geometria verticale del master UniBo 4:3 adattata al formato 16:9 e alla colonna dell'indice. Le due linee non sono presenti nelle content-page. La fascia è ricostruita con CSS e testo modificabile, non con l'immagine originale che contiene un'avvertenza aggiuntiva. Le pagine secondarie mantengono il proprio stile.

Correzioni frontespizio: nessun indice laterale visibile nelle title-page, che mantengono i propri titoli nell'indice delle altre slide, eccetto il frontespizio iniziale. Barra verticale rossa da x=0 a x=24; il logo grande è immediatamente a destra, a x=24. Il logo piccolo delle pagine contenuto usa direttamente slide-logo.png, estratto dal template UniBo originale, senza filtro o ricolorazione. Anche la posizione orizzontale del logo viene animata. PowerPoint ancora da allineare.

Indice: il frontespizio iniziale è sempre escluso dall'elenco; le title-page intermedie sono presenti senza pallino, mentre quella finale è esclusa. Le pagine contenuto e secondarie mantengono i rispettivi pallini e rientri. Nessun indice nelle title-page.

Le voci lontane (dalla terza successiva in poi) sono quasi impercettibili: opacità 8%, sufficiente a suggerire la presenza di altre slide senza leggerne facilmente i titoli.

Correzioni: prime due voci future 30%, successive 8%. Logo e linee del frontespizio condividono una transizione di 1,4 secondi; le linee si ritirano verso sinistra fino a larghezza zero passando al contenuto e si estendono nuovamente entrando in una title-page. Le linee sono generate una sola volta nel deck e non sfumano con la slide. Il logo originale non viene più filtrato. PowerPoint ancora da allineare.

LOGHI PNG
Il PNG originale del sigillo (slide-logo.png, 660×848, estratto da TemplateUniBo.pptx) riproduce lo stesso disegno del precedente JPG. title-logo.png è una copia binaria del PNG originale, usata a dimensione grande. slide-logo-inverted.png è derivato dalla stessa immagine senza ridimensionamento: palette non bianca → bianco; bianco pieno o trasparente → rosso UniBo #CC0000, opaco. Il browser ridimensiona e anima il PNG a 40×51 px per le pagine contenuto. Nessun filtro CSS. JPG e PNG originali conservati come materiali, non usati nella presentazione. PowerPoint ancora da allineare.

TRANSIZIONE DEL CONTENUTO
Il wrapper interno .slide-motion è generato automaticamente dopo l'indice e contiene solo il contenuto della slide. La transizione orizzontale di 24 px e la dissolvenza (420 ms, easing invariato) agiscono su tale wrapper, non su footer, indice, sfondo, logo o linee istituzionali. Le animazioni autonome del logo e delle linee nelle transizioni title/content sono conservate. Nessun cambiamento nel markup autoriale.

PAGINA FINALE OBBLIGATORIA
Ogni presentazione basata sul template DEC termina con una <title-page closing> contenente <h1>Thank you. Questions?</h1> e <p class="lead"> con eventuale testo libero. Se manca, il controller la aggiunge automaticamente. La slide finale, come il frontespizio iniziale, non compare nell'indice laterale. Le pagine titolo intermedie restano nell'indice senza pallino. Gli HTML originali di Valentina in ISWC26 non vengono modificati.

SOTTOFLUSSI E INDICE
Le voci secondarie sono espanse soltanto nell'indice della rispettiva slide madre e mentre il suo sottoflusso è aperto; sulle altre slide l'indice contiene solo le voci primarie. La distanza e l'opacità sono calcolate sulle voci effettivamente visibili. Per aprire una sequenza si può usare anche una card-link <a class="card secondary" href="#id-sequenza"><h3>Titolo</h3></a>, interamente cliccabile e compatibile con l'animazione di apertura/chiusura.

TRANSIZIONE CROMATICA DEL LOGO
Durante la discesa, il logo su fondo bianco mantiene il suo aspetto per i primi 1050 ms (75% dei 1400 ms); la dissolvenza verso il logo invertito avviene negli ultimi 350 ms. In senso inverso, la dissolvenza avviene nei primi 350 ms senza ritardo, per simmetria. Durata e traiettoria del movimento immutate.
