# Trip Splitter

## Run

```bash
npm install
npm run dev
```

The app starts in Vite's development server (normally at http://localhost:5173). It includes no unfinished assignment feature.

Useful checks:

```bash
npm run typecheck
npm run lint
npm run test
npm run build
```

## Decisions

1. Redux Toolkit owns the member and expense state. A single `trip` slice keeps the data model small. It also writes expenses to `localStorage` immediately after add/delete actions, while startup reads and validates browser data before falling back to the sample JSON. This keeps persistence logic centralized and makes reload behavior predictable.
2. Equal splits distribute the paisa remainder in member array order: 100 rupees split three ways becomes ₹33.34, ₹33.33, ₹33.33. This same plain `splitEqual` function is used for balances and tests. Percentage splits allocate rounded shares in member order and assign all remaining paisa to the final member, preventing lost or invented money.
3. Validation and all money operations are plain TypeScript functions outside React components. The form keeps draft fields as component state, then converts validated input into the typed expense shape only on Save. This keeps React rendering separate from arithmetic and validation.

## Improve with another day

I would add richer settlement suggestions, stronger persisted-data schema validation, end-to-end browser tests, and a larger accessible table/card test suite.

## AI tools

I used a Copilot AI coding assistant to generate and organize the implementation, tests, and documentation. I reviewed the resulting TypeScript and behavior to ensure the assignment rules and app structure are represented correctly.
