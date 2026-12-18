# Vitrum

Applicazione web per verificare e riprodurre soluzioni MAPF (Multi-Agent Path Finding) su
mappe a griglia del benchmark MovingAI. Progetto del corso di Front-End Engineering
(a.a. 2026/27), sviluppato a iterazioni: ora siamo nell'iterazione 1 (solo front end, senza
persistenza).

## Documenti di riferimento

- `docs/product-requirements-document.tex`: il PRD, cioè vincoli, requisiti (RF, RNF) e casi
  d'uso (UC1, UC2). È la fonte di verità su cosa costruire: leggi il `.tex`, non il PDF.
- `docs/decisions.md`: log delle decisioni di progetto (D-001, D-002, …).
- `docs/ai/log.md`: log dell'uso dell'AI richiesto dal corso.
- `docs/mockups/`: mockup delle schermate dell'iterazione 1.
- `docs/brand-guidelines.tex`: colori e stile.

## Stack e comandi

React 19, TypeScript, Vite, Tailwind CSS 4. La mappa è disegnata su Canvas 2D (D-005).

- `npm run dev`: server di sviluppo su http://localhost:5173
- `npm test -- --run`: test con Vitest, una sola esecuzione (`npm test` resta in ascolto)
- `npm run build`: controllo dei tipi (`tsc -b`) e build
- `npm run lint`: oxlint

## Struttura

- `src/lib/`: logica pura, cioè i tipi (`types.ts`), i lettori dei file (`parseMap`,
  `parseScenario`, `parseSolution`), la costruzione dell'istanza (`buildInstance`) e, in
  seguito, la verifica.
- `src/render/`: il canvas. `mapLayout.ts` contiene i calcoli puri (layout, zoom,
  spostamento, cella sotto il mouse); `mapRenderer.ts` solo il disegno (D-007).
- `src/components/`: componenti React. Quelli generici (`Button`, `Dropdown`,
  `SegmentedControl`) non hanno stato: il valore e `onChange` arrivano dal genitore.
- `tests/`: test Vitest, raggruppati per area, con i file di prova in `tests/fixtures/`.
- `public/maps/`: mappe servite in sviluppo.

## Convenzioni

- **Lingua:** codice, commenti, testi dell'interfaccia e messaggi di commit in inglese;
  documenti in `docs/` in italiano.
- **Commit:** Conventional Commits (`feat(map): …`, `docs: …`, `refactor: …`, `perf: …`,
  `build: …`), un argomento per commit. Non fare commit né push se non è richiesto.
- **Errori dei lettori:** i lettori dei file non lanciano eccezioni ma restituiscono
  `ParseResult<T>`, con `line` quando l'errore ha una riga (D-003). Il messaggio dice la
  causa e come rimediare (RNF3).
- **Griglia:** `Grid.passable` è un `Uint8Array` piatto, con la cella (x, y) all'indice
  `y * width + x` (D-003). Le coordinate sono `{ x, y }`: x è la colonna, y la riga,
  l'origine è in alto a sinistra.
- **Test:** la logica sta in funzioni pure e ognuna ha i suoi test (D-002, D-007). Una
  funzione nuova in `src/lib/` o `src/render/` arriva con i suoi test.
- **Stato del canvas:** quello che cambia a ogni fotogramma (zoom, posizione e, in seguito,
  l'istante della riproduzione) sta in `useRef` e si ridisegna con `requestAnimationFrame`,
  non in `useState` (D-006).

## Log delle decisioni (`docs/decisions.md`)

- Le voci sono numerate in ordine (D-001, D-002, …), ognuna con Data, Contesto, Alternative,
  Scelta, Motivazione e Conseguenze.
- Una decisione non si cancella: se cambia, se ne aggiunge una nuova con
  "Sostituisce D-00X".
- Quando un lavoro comporta una scelta tra alternative, proponi la voce da aggiungere.

## Log delle richieste (`.claude/log.md`)

File locale, escluso da git. Raccoglie tutto quello che il team chiede a Claude ed è la base
da cui il team scrive `docs/ai/log.md`, filtrandolo.

- A **ogni** richiesta, anche una semplice domanda, aggiungi una voce in fondo al file prima
  di chiudere la risposta.
- Formato di ogni voce:

  ```markdown
  ## GG/MM/AAAA - Titolo breve

  - **Strumento:** Claude Code (modello in uso)
  - **Richiesta:** il testo della richiesta, come è stato scritto
  - **Attività:** comprensione | progettazione | codice | relazione | debug
  - **Proposta dell'AI:** cosa hai risposto, proposto o fatto, in breve, con i file toccati
  - **Esito:** cosa il team ha adottato, modificato o scartato; "in attesa" se non si sa ancora
  - **Errori dell'AI:** errori tuoi emersi, anche se segnalati dopo, e come sono stati
    scoperti; altrimenti "nessuno"
  ```

- Se in seguito il team corregge, modifica o scarta un tuo lavoro, aggiorna l'esito e gli
  errori della voce corrispondente.
- Non scrivere dati personali né segreti.
- `docs/ai/log.md` lo scrive il team: modificalo solo se te lo chiedono.

## Linee guida del corso

Riassunto del PDF del docente `details-on-final-project-2026.pdf` (edizione del 4/11/2026,
fuori dal repository). In caso di dubbio vale il PDF.

### Cosa deve avere l'applicazione

Le tre cose richieste dal corso e dove stanno in Vitrum secondo il PRD:

1. **Una collezione** elencata, filtrata e ordinata: l'archivio delle soluzioni (iterazione 2).
2. **Creare, modificare, eliminare** tramite form, con modifiche che sopravvivono al
   ricaricamento (c'è un server dietro la pagina): il salvataggio delle soluzioni con le
   informazioni sull'esperimento (iterazione 2).
3. **Dati dall'esterno**, con stati di caricamento e di errore: mappe e scenari del benchmark
   MovingAI e i file dell'utente (iterazione 1).

Per i voti più alti servono anche la navigazione tra pagine (un URL per ogni vista) e lo
stato centralizzato (Context o uno store). Il dominio deve avere almeno tre entità legate tra
loro.

### Vincoli tecnologici

- **Stile:** un solo strumento, Tailwind. Non aggiungere altre librerie di stile o di
  componenti.
- **Navigazione:** React Router o il router fatto a mano della lezione; la relazione dice
  quale e perché.
- **Stato:** hook, Context, `useReducer` o Redux Toolkit, scelti in base al bisogno reale.
  Uno strumento più pesante del necessario è un errore che verrà chiesto all'orale.
- **Server:** json-server in sviluppo, Supabase in produzione (BaaS), front end su Vercel.
  Non sono ammessi server propri su PaaS gratuiti (Render, Railway, Fly), framework con
  rendering lato server (Next.js, Remix), Docker o database propri.
- **Chiamate di rete in un solo posto:** le chiamate al server stanno in un solo modulo
  (`src/api.ts`). I componenti chiamano funzioni come `getSolutions()` e non usano mai
  `fetch` direttamente, così json-server e Supabase differiscono per un solo file. Anche le
  fonti esterne (il catalogo MovingAI) hanno il loro modulo. Il `fetch` della mappa in
  `App.tsx` è provvisorio.
- **Chiavi:** stanno in `.env.local`, che non va nel repository. La chiave pubblica di
  Supabase può finire nel bundle; i dati li proteggono le policy di Row Level Security, da
  spiegare nella relazione.
- **Clone pulito:** l'applicazione deve partire da zero con `npm install` e `npm run dev`
  (con json-server). Niente che dipenda da file fuori dal repository, a parte `.env.local`,
  che va documentato.
- **Utenti:** l'autenticazione non è nel programma, l'identità sì (chi ha salvato una
  soluzione). Se si fa il login, resta piccolo: un form e poche regole.
- **Motivare le scelte:** ogni scelta che va oltre questi vincoli, compresa una nuova
  dipendenza, va motivata nella relazione. Prima di introdurla, proponi la voce per
  `docs/decisions.md`.
- **Terminologia:** l'architettura è serverless di tipo BaaS, cioè client–server con un
  server gestito dal fornitore. Nei documenti non scrivere che l'applicazione "non ha un
  server".

### Progettazione dello stato

La relazione descrive lo stato con il processo Event + State del corso (gli otto passi della
lezione sull'Accordion), per ogni componente con uno stato non banale. Quando progetti o
cambi lo stato di un componente, segui questi passi:

- elenca cosa fa l'utente e cosa cambia sullo schermo, poi raggruppa in eventi e stato
  (passi 1–3);
- per ogni pezzo di stato: nome e tipo, la funzione che lo trasforma in ciò che si vede e,
  se è un array o un oggetto, perché non basta un tipo più semplice (passi 4–7);
- dove sono definiti ogni pezzo di stato e ogni gestore di eventi, e perché lì e non nel
  genitore o nel figlio (passo 8).

Se il progetto dello stato di un componente cambia, annota la prima versione e il motivo
del cambio, in `docs/decisions.md` o nel log. La relazione deve mostrare i due o tre
componenti il cui primo progetto era sbagliato.

### Uso dell'AI

La regola del corso: usare l'AI è permesso e previsto; nasconderlo non lo è; non capire
quello che ha prodotto nemmeno.

- All'orale ogni membro del team può essere interrogato su qualsiasi riga del codice. Per
  questo le modifiche devono essere piccole e leggibili, senza soluzioni più complesse del
  necessario né dipendenze non richieste. Le scelte non ovvie spiegale nella risposta.
- Preferisci quello che insegna il corso. Secondo il docente, i progetti migliori usavano
  meno tecnologia, ma meglio.
- La relazione deve raccontare almeno un caso concreto in cui l'AI ha sbagliato e come ve ne
  siete accorti. Per questo registra sempre i tuoi errori nel log, anche quelli piccoli.

### Scadenze

- **Primo appello di gennaio:** avanzamento intermedio. Serve la demo dei casi d'uso
  fondamentali con l'architettura completa e ogni questione di progetto e tecnica risolta;
  restano solo le funzionalità secondarie e la gestione degli errori.
- **Secondo o terzo appello di febbraio:** progetto completo, documentazione finale e una
  breve presentazione.

### Relazione finale

Da 10 a 20 pagine, nell'ordine del PDF. `docs/decisions.md` è la base delle sezioni sulle
scelte tecnologiche e sui problemi incontrati; `docs/ai/log.md` è la base della sezione
sull'uso dell'AI.
