# Living Ink (Senova lab 001)

A local prototype of the next Senova design language. It's not part of the docs site build and isn't deployed.

```bash
npx vite --config lab/vite.config.ts   # from packages/ui, then open http://127.0.0.1:5180
```

- `src/ink.tsx`: the first primitives: `Lit`, `Numeral`, `Spark`, `Who`, `GhostRow` and `InkButton`.
- `src/styles.css`: the tokens (paper, ink, signal) and the `.lit`, `.ghost`, `.breathe`, `.numeral` and `.grid-hair` effects.
- `src/main.tsx`: the mock-up page, which covers the eras, the seven rules and a working CRM "Today" screen.

Fonts are all under the OFL licence: Fraunces, Roboto Flex and Geist Mono, from Fontsource.
