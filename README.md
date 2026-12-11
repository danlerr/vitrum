<p align="center">
  <img src="public/logo.svg" alt="Vitrum logo" width="96">
</p>

<h1 align="center">Vitrum</h1>

<p align="center">
  Verify and replay Multi-Agent Path Finding (MAPF) solutions in the browser.
</p>

---

Vitrum is a web application for developers of MAPF algorithms. Load a map, a scenario and the
solution produced by your solver: Vitrum checks whether the solution is valid and lets you replay
it step by step, to see where and when an error happens.

**Live demo:** not deployed yet.

## Features

Vitrum is developed in iterations.

**Iteration 1 — in progress**

- Load maps and scenarios in the [MovingAI benchmark](https://movingai.com/benchmarks/mapf/index.html) format
- Verify a solution: vertex, edge and swapping conflicts, illegal moves, start and goal positions
- Replay the solution on the map, step by step, and jump to each error

**Iteration 2 — planned**

- Personal archive of solutions
- Sharing solutions with other users

## Input formats

| File | Format |
| --- | --- |
| Map | MovingAI `.map` |
| Scenario | MovingAI `.scen` |
| Solution | JSON: for each agent, the cell occupied at each timestep |

Example solution with two agents:

```json
{
  "paths": [
    [[1, 1], [2, 1], [3, 1], [4, 1]],
    [[3, 3], [3, 2], [3, 2], [3, 1], [3, 0]]
  ]
}
```

Cells are `[x, y]` coordinates, with the origin in the top-left corner of the map. Agent `i`
corresponds to the `i`-th row of the scenario.

## Getting started

Requirements: [Node.js](https://nodejs.org) 20.19 or later.

```bash
git clone https://github.com/danlerr/vitrum.git && 
cd vitrum && 
npm install &&
npm run dev
```

Then open the address shown in the terminal (usually http://localhost:5173).

## Tech stack

- [React 19](https://react.dev) with [TypeScript](https://www.typescriptlang.org)
- [Vite](https://vite.dev)
- [Tailwind CSS 4](https://tailwindcss.com)

## Project structure

```text
docs/     Product documentation
public/   Static files 
src/      Application source code
```

## Documentation

The project documents are in [`docs/`](docs) (in Italian):

- [Product brief](docs/product-brief.pdf)
- [Product requirements document](docs/product-requirements-document.pdf)
- [Brand guidelines](docs/brand-guidelines.pdf)

Records kept during development:

- [Decision log](docs/decisions.md): design and technical decisions, with the alternatives considered
- [AI usage log](docs/ai/log.md): how generative AI tools were used in the project

### Building the documents

The documents are written in LaTeX. To rebuild a PDF after editing its source:

```bash 
cd docs && 
latexmk document-name.tex
```

`latexmk` runs `pdflatex` as many times as needed, so references and the table of contents
are always up to date. The settings in [`docs/latexmkrc`](docs/latexmkrc) keep the
auxiliary files in `docs/build/`, which is ignored by git.

Requirements: a recent TeX Live distribution (2026 or later), for example
[MacTeX](https://tug.org/mactex/) on macOS.

## Authors

Daniele Antonucci ([@danlerr](https://github.com/danlerr)) and Leonardo Pastorelli ([@SonoLeon](https://github.com/SonoLeon)) — Front-End Engineering, a.y. 2026/27.