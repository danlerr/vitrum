# Log file delle decisioni

Questo file raccoglie le decisioni di progetto e tecniche prese durante lo sviluppo di
Vitrum: per ognuna, le alternative considerate e il motivo della scelta. È la base delle
sezioni "Scelte tecnologiche" e "Problemi incontrati e soluzioni scelte" della relazione
finale.

Ogni decisione ha un numero progressivo (D-001, D-002, …) e riporta:

- **Data**
- **Contesto:** il problema o la domanda da cui nasce la decisione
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

## D-002 - 