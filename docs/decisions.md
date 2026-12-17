# Log file delle decisioni

Questo file raccoglie le decisioni di progetto e tecniche prese durante lo sviluppo di
Vitrum: per ognuna, le alternative considerate e il motivo della scelta. È la base delle
sezioni "Scelte tecnologiche" e "Problemi incontrati e soluzioni scelte" della relazione
finale.

Ogni decisione ha un numero progressivo (D-001, D-002, …) e riporta:

- **Data**
- **Contesto:** il problema o la domanda da cui nasce la decisione
- **Alternative:** le opzioni considerate
- **Scelta:** l'opzione adottata
- **Motivazione:** perché questa e non le altre
- **Conseguenze:** cosa comporta per il resto del progetto

Una decisione non si cancella: se cambia, se ne aggiunge una nuova che la sostituisce
e la si indica con "Sostituisce D-00X". Così resta traccia di come il progetto è evoluto.

---

## D-001 - Catalogo di istanze benchmark 

- **Data**: 12/12/2026
- **Contesto:** finora l'utente doveva caricare a mano i file della mappa e dello scenario.
  Ci siamo chiesti se offrire anche la scelta tra le istanze del benchmark MovingAI.
- **Scelta:** catalogo e caricamento. L'utente sceglie mappa e scenario dal benchmark oppure carica i propri file.
- **Motivazione:** 
    - l'utente può provare il sistema senza avere file `.map` e `.scen`, anche per la demo;
    - chi testa algoritmi sul benchmark conosce le istanze per nome, e caricare i file è un passaggio inutile;
    - soluzioni di istanze del catalogo risolvono con certezza la stessa istanza, quindi sono confrontabili.
- **Conseguenze:** decidere da dove prendere le istanze del catalogo (D-002), verificando le condizioni d'uso dei file MovingAI (ha API???).

---

## D-002 - Test automatici per la logica in `src/lib/`

- **Data**: 13/12/2026
- **Contesto:** funzioni di utility in `src/lib/` (lettori dei file e, in seguito, la verifica delle
  soluzioni, etc..). Ci siamo chiesti se valesse la pena scrivere test
  automatici, e per quali parti del sistema.
- **Alternative:**
  - nessun test automatico, solo prove a mano nell'interfaccia: nessun costo iniziale, ma
    ogni caso limite si prova una volta sola e gli errori introdotti dopo passano inosservati;
  - test per la logica (`src/lib/`): funzioni pure, facili da testare, e sono la parte
    in cui un errore è più grave;
- **Scelta:** test automatici per la logica, con Vitest.
- **Motivazione:**
  - la verifica è il cuore del prodotto: se segnala un conflitto che non c'è, o ne manca uno,
    l'utente non può più fidarsi del sistema;
  - le funzioni pure si testano con poche righe;
  - Vitest si integra con Vite senza configurazione e legge TypeScript direttamente.
- **Conseguenze:**
  - i test stanno in `tests/`, raggruppati per area, con i file di prova in `tests/fixtures/`;
  - `tests` è stato aggiunto a `include` in `tsconfig.app.json`;
  - le mappe di prova vengono dal benchmark MovingAI: da verificarne le condizioni d'uso.

---

## D-003 - Rappresentazione dei dati nei lettori dei file

- **Data**: 13/12/2026
- **Contesto:** bisognava decidere come rappresentare la mappa in TypeScript e come i lettori
  dei file comunicano un errore.
- **Alternative:**
  - mappa come matrice `boolean[][]`: più intuitiva (`passable[y][x]`);
  - mappa come array piatto `boolean[]`: un solo array, indice `y * width + x`;
  - errori come eccezioni, oppure come valore restituito (`ParseResult`).
- **Scelta:** array piatto per la mappa; `ParseResult` per gli errori, con il numero di riga.
- **Motivazione:**
  - l'array piatto è più semplice da creare e da copiare, ed è la rappresentazione più comune
    per le griglie;
  - con `ParseResult` TypeScript obbliga a gestire il caso di errore, e il numero di riga
    permette messaggi comprensibili all'utente (RNF3).
- **Conseguenze:** tutti i lettori restituiscono `ParseResult<T>`; l'interfaccia mostra
  `error` e `line` quando `ok` è `false`.

--- 

## D-004 - TS | JS 

- **Data**: 15/12/2026
- **Contesto**: scelta linguaggio
- **Alternative:** JavaScripts oppure TypeScript
- **Scelta:** TypeScript
- **Motivazione:** 
  - Il sistema lavora soprattutto con dati strutturati: i tipi li descrivono in un punto unico del sistema
  - Molti errori vengono scoperti in fase di compilazione invece che nel browser

---

## D-005 - Tecnologia rappresentazione della mappa e agenti 

- **Data**: 15/12/2026
- **Contesto:** 
  bisognava scegliere come disegnare la mappa e, in seguito, gli agenti in
  movimento. Le mappe del benchmark arrivano a 1491×656 celle (orz900d) e RNF1 chiede almeno
  30 fotogrammi al secondo con 1000 agenti.
- **Alternative:**
  - `<div>` con CSS grid, un elemento per cella: il più semplice da scrivere;
  - SVG: si scrive in JSX, con click e hover sugli elementi, ma ogni elemento è un nodo della
    pagina gestito da React;
  - Canvas 2D: un solo elemento in cui si disegna da codice.
- **Test:**
  La prima alternativa (`<div>`) è stata scartata prima del test, dato che il solo caricamento delle mappe (senza agenti)
  non permetteva l'interazione fluida (prestazioni pessime - lag). 
  Per le restanti alternativa abbiamo scritto entrambe le versioni (`<canvas>` e SVG), con zoom, trascinamento e agenti
  che si muovono a ogni fotogramma, e le abbiamo misurate. In tutti i casi la riproduzione restava a 60 fotogrammi al secondo,
  quindi abbiamo confrontato la parte del thread principale occupata dall'animazione:

    | Mappa | Agenti | Canvas | SVG |
    |---|---|---|---|
    | Berlin_1_256 (256×256) | 1000 | 9% | 20% |
    | Berlin_1_256 (256×256) | 2000 | 10% | 37% |
    | Berlin_1_256 (256×256) | 5000 | 17% | 70% |
    | orz900d (1491×656) | 1000 | 9% | 36% |
    | orz900d (1491×656) | 2000 | 12% | 41% |
    | orz900d (1491×656) | 5000 | 17% | 83% |

- **Scelta:** Canvas 2D.
- **Motivazione:**
  - con 1000 agenti il canvas lascia libero circa il 90% del tempo di ogni fotogramma, l'SVG tra il 64% e l'80%.
  - partire in SVG e scoprire più tardi che non regge vorrebbe dire riscrivere il componente 
  centrale dell'applicazione a progetto avanzato.
- **Conseguenze:** 
  MapView disegna su un `<canvas>`, usando useRef e useEffect;
  click e hover non sono automatici: la cella sotto il mouse va calcolata dalle coordinate;

--- 

  ## D-006 - Dove tenere zoom e posizione

- **Data**: 17/12/2026
- **Contesto:** zoom e posizione cambiano a ogni evento di zoom(mouse o pinch su pad) e del trascinamento, decine
  di volte al secondo. Bisognava scegliere dove tenerli nel componente `MapView`.
- **Alternative:**
  - `useState`: ogni evento provoca un nuovo render del componente;
  - `useRef`: si ridisegna direttamente il canvas, al massimo una volta per fotogramma (`requestAnimationFrame`).
- **Scelta:** `useRef`.
- **Motivazione:**
  - con la riproduzione (RF7) un ciclo ridisegnerà mappa e agenti a ogni fotogramma, leggendo
    l'istante corrente e il layout: se fossero stato di React, l'interfaccia si ridisegnerebbe
    60 volte al secondo;
  - tutto ciò che serve solo al canvas sta nello stesso posto e funziona allo stesso modo.

---

## D-008 - Separazione tra layout e disegno del `<canvas>` della mappa

- **Data**: 17/12/2026
- **Contesto:** `mapRenderer.ts` conteneva sia il calcolo di dove disegnare la griglia
  (`computeLayout`) sia le funzioni per disegnare la mappa nel `<canvas>`. 
  Lo zoom aggiungeva altre funzioni dello stesso tipo (layout).
- **Alternative:**
  - tutto in `mapRenderer.ts`;
  - un file a parte per i calcoli del layout;
- **Scelta:** `render/mapLayout.ts` per il layout (`MapLayout`, `computeLayout`, `zoomAt`,
  `panBy`, `clampToView`, `screenToCell`); `render/mapRenderer.ts` solo per il disegno.
- **Motivazione:**
  - i calcoli sono funzioni pure: si testano senza canvas.
  - se lo zoom si sposta male l'errore è in `mapLayout.ts`, se un colore o una linea sono
    sbagliati è in `mapRenderer.ts` -> maggiore coesione;
- **Conseguenze:** i test automatici coprono anche `render/mapLayout.ts`
  (`tests/mapLayout.test.ts`). Questo estende D-002, che li prevedeva solo per `src/lib/`.