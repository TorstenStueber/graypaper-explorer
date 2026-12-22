# Gray Paper Explorer

**Open it here: <https://torstenstueber.github.io/graypaper-explorer/>**

The [Gray Paper](https://graypaper.com/) ([repository](https://github.com/gavofyork/graypaper)) is the formal specification of JAM, the Join-Accumulate Machine. JAM is the protocol proposed to succeed the Polkadot relay chain.

The paper is precise but dense. It uses hundreds of symbols, many of them single letters in various fonts, and often defines them far from where they are used. This web app holds the paper's definitions as a linked graph, so that you can look up any symbol where you meet it.

## Features

- **Everything is linked.** Hover over a symbol in a formula for a summary, or click it for its full definition.
- **Two notations.** Switch between the paper's symbols and readable names everywhere, formulas included.
- **Types for every notion.** Notations written in several ways list each form with its own type.
- **A reading path.** Chapters present the definitions in an order meant for learning, with introductions.
- **Dependencies.** Every definition shows what it uses and what uses it, also as a graph.
- **Timeline.** The steps by which a block changes the state, in order.
- **Close to the source.** Definitions name their section and quote the paper's formula. Corrections, open issues and unstated conventions are marked and collected on pages of their own.

The app follows version 0.8.0 of the paper, at commit [`561d3c5`](https://github.com/gavofyork/graypaper/commit/561d3c5). It is an unofficial reading aid: where the two differ, the paper is authoritative.

## Build and run

You need a recent version of [Node.js](https://nodejs.org/).

```bash
git clone https://github.com/TorstenStueber/graypaper-explorer.git
cd graypaper-explorer
npm install
npm run dev        # development server; prints the address to open
```

To build the static site into `dist/` and look at it:

```bash
npm run build:app
npm run preview
```

`npm run build` also checks the definitions against the paper before it builds. It expects the Gray Paper repository, at the commit above, in `../graypaper`.

## Deploy

The site is served from the `gh-pages` branch and is not rebuilt automatically. `npm run deploy` builds the app and pushes it there.
