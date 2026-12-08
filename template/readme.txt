Template HTML DEC — 8 dicembre 2026
First Event: dimostrazione fittizia in inglese (scelta provvisoria, non relativa a eventi scientifici).
Riferimenti: i due MHTML in materiale/ per font e struttura; TemplateUniBo.pptx per colori e immagini.
Loghi: image3.jpeg dal layout titolo, image2.png dal master; immagini originali non alterate. Banda esclusa.
Palette: CC0000, 000000, FFFFFF, 5F5F5F e colori del tema 808080, BBE0E3, 333399, DAEDEF. Nessuna barra.
Font da Google Fonts importati esclusivamente in deck.css tramite @import; fallback locali. Non inserire link ai font nelle singole presentazioni.
Navigazione: frecce, spazio, PageUp/Down, Home/End, F; hash numerico; stampa browser; animazioni progressive .reveal-step e transizioni CSS.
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
h2 (figlio diretto della pagina) — Etichetta introduttiva della sezione.
lead-paragraph — Paragrafo introduttivo grande.
presentation-subtitle — Sottotitolo o informazioni secondarie.
two-column-grid — Griglia a due colonne equivalenti.
content-card — Riquadro di contenuto.
accent-border — Bordo rosso UniBo per riquadri e nodi.
explanatory-note — Nota esplicativa in corsivo.
process-diagram — Sequenza orizzontale di nodi e frecce.
diagram-node — Nodo del diagramma.
diagram-arrow — Freccia fra nodi.
navigation-controls — Pulsanti di navigazione e schermo intero.
reveal-step — Elemento a comparsa progressiva.
is-revealed — Stato visibile di reveal-step, gestito da JS.
navigation-counter — Contatore nella barra comandi.
display-quotation — Citazione o frase conclusiva grande.
unibo-red — Classe di utilità per testo rosso.
unibo-signature — Logo e dicitura istituzionale.
slide-footer — Footer interno a tre colonne.
footer-presentation-title — Titolo centrato nello spazio residuo del footer.
footer-page-number — Numero della slide allineato a destra.

Elementi HTML stilizzati direttamente: h1 (titolo frontespizio), h2 (etichetta di sezione), h3 (titolo riquadro), p/li (testo), em (enfasi), pre (listato), footer (metadati), button (comandi).
Regola: tutti i nuovi HTML, CSS e JavaScript devono essere indentati con due spazi, non minificati; usare classi descrittive e mantenere questo inventario aggiornato.

Navigazione in ogni modalità (anche a schermo intero): freccia sinistra/su = slide precedente; destra/giù = slide successiva, senza passare per le comparizioni progressive (slide di destinazione interamente visibile). Spazio e pulsanti conservano la navigazione progressiva; il marchio UniBo nelle slide interne è un link all'indice generale, ricavato dalla posizione del template.

SOTTOSEQUENZE SECONDARIE
secondary-link — link con href="#id-sequenza", apre la sequenza senza cambiare la slide primaria.
secondary-sequence — contenitore indipendente con id univoco e attributo hidden; collocarlo dentro slide-deck, dopo le slide primarie.
secondary-slide — pagina secondaria (non aggiungere la classe slide), inizialmente hidden; pannello 1540×840, a partire immediatamente sopra e a destra del logo (sinistra 52 px, basso 52 px, alto/destra 8 px).
secondary-background-ivory / secondary-background-rose — avorio caldo e rosa tenue; altre classi possono impostare --secondary-background. Azzurro escluso dagli sfondi e dai listati.
secondary-close — pulsante × generato automaticamente.
secondary-page-number — numero generato dalla pagina primaria e dalla lettera progressiva (03a, 03b, …).
Le frecce e i pulsanti navigano soltanto la sottosequenza quando è aperta; non si passa automaticamente al flusso primario ai suoi estremi. X o il pulsante × chiudono il pannello e ripristinano esattamente la slide primaria; Escape è un ulteriore comando. Nessun logo o footer istituzionale nelle slide secondarie. Stampa ordinaria esclusivamente del flusso primario.
Demo: First Event, slide 3, link "A closer look at the imaginary archive".

Apertura e chiusura animate rispetto al rettangolo effettivo del link attivatore, con trasformazione geometrica reversibile; durata 650 ms. Preferenza di movimento ridotto rispettata.

La numerazione secondaria conserva esattamente il formato del numero della slide primaria (compresi gli zeri iniziali), aggiungendo il suffisso alfabetico.

POST-IT ESTEMPORANEI
sticky-note — annotazione assoluta, inclinata, giallo caldo, angolo ripiegato, Newsreader corsivo; larghezza max-content senza minimo, limite 36ch e righe bilanciate. Posizione configurabile con --note-right e --note-bottom.
Combinare sticky-note e reveal-step per far comparire la nota con Spazio o pulsante successivo; il passo seguente la chiude senza cambiare slide. Chiudibile anche cliccando sulla nota o con X. Le frecce continuano a navigare slide intere; le note non compaiono automaticamente né in stampa.
Demo: slide 02, Really?, dopo i due riquadri progressivi.

NOTAZIONE MATEMATICA
MathJax 4, componente tex-mml-chtml, caricato dal template deck.js tramite jsDelivr. Supporta TeX matematico e MathML; non richiede immagini delle formule.
math-inline — notazione in linea, delimitatori \( ... \).
math-display — formula isolata, delimitatori \[ ... \], oppure MathML con display="block".
MathML: inserire direttamente l'elemento math nel sorgente HTML.
Per scrivere i simboli <, > e & in TeX dentro HTML usare le entità HTML appropriate.
Demo: First Event, slide 06. Il renderer richiede accesso al CDN; nessuna compilazione LaTeX completa.

WEB COMPONENTS
I tre custom element sono definiti in page-components.js, da caricare prima di deck.js e dopo il markup. Usano Light DOM per mantenere CSS condiviso e MathJax; nessuna dipendenza da framework.
title-page (classe JavaScript TitlePage): frontespizio; attributi page e institution facoltativi. Contenuto HTML libero.
content-page (classe JavaScript ContentPage): slide primaria; attributi page (facoltativo, numerazione automatica a due cifre) e presentation-title (facoltativo, default document.title). Genera logo/link all'indice, dicitura istituzionale, titolo e numero.
embedded-page (classe JavaScript EmbeddedPage): slide secondaria dentro secondary-sequence; attributo background facoltativo (colore CSS), oppure classe secondary-background-ivory/rose. Genera pulsante di chiusura e numero derivato dalla primaria; non entra nel flusso principale.
I tag HTML devono contenere un trattino e sono quindi title-page, content-page, embedded-page. Le classi strutturali slide, title-slide e secondary-slide sono applicate automaticamente.
Esempio:
  <content-page>
    <h2>Example</h2>
    <p>Text.</p>
    <p><a class="secondary-link" href="#details">Details</a></p>
  </content-page>
  <div class="secondary-sequence" id="details" hidden>
    <embedded-page background="#f8ede5" hidden>
      <h2>Details</h2>
    </embedded-page>
  </div>
First Event convertito integralmente ai tre elementi. La navigazione, le animazioni, i post-it e MathJax restano gestiti dal template comune.

MARKUP SEMANTICO
presentation-deck (PresentationDeck): unico contenitore dichiarato nell'HTML. Genera viewport/frame/stage e barra di navigazione. Non scrivere manualmente i tre contenitori o i comandi.
Elementi nominati: h2 (etichetta di sezione, senza classe), page-title (titolo con livello accessibile 1 nel frontespizio, 2 altrove), page-subtitle (sottotitolo), page-lead (introduzione), page-body (contenuto opzionale), page-note (nota esplicativa), page-quotation (citazione), column-grid (due colonne), page-card (riquadro), process-diagram (diagramma), diagram-node (nodo), diagram-arrow (freccia), sticky-note (post-it), math-inline e math-display (formule), embedded-sequence (contenitore delle pagine secondarie).
Gli attributi booleani reveal e accent applicano rispettivamente comparsa progressiva e bordo di accento agli elementi nominati. Per contenuto ordinario si continuano a usare p, ul, li, h3, pre, code, math e altri elementi HTML appropriati.
Le classi CSS restano dettagli del template; il sorgente delle presentazioni privilegia elementi semantici. Esempio:
  <presentation-deck>
    <title-page>
      <h2>Conference</h2>
      <page-title>Presentation title</page-title>
      <page-subtitle>Author</page-subtitle>
    </title-page>
    <content-page>
      <page-title>Slide title</page-title>
      <p>Text.</p>
      <sticky-note reveal>Really?</sticky-note>
    </content-page>
    <embedded-sequence id="details" hidden>
      <embedded-page background="#f8ede5" hidden>
        <page-title>Details</page-title>
      </embedded-page>
    </embedded-sequence>
  </presentation-deck>
Caricare page-components.js e deck.js nell'ordine indicato, dopo il markup. First Event convertito.
