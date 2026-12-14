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
