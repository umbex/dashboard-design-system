# Dashboard Design System

Design system JSON-driven per dashboard operative, con renderer vanilla JS/CSS e componenti riusabili.

Documenti ufficiali del progetto:
- `README.md` (quick start + panoramica)
- `documentation.md` (riferimento completo, allineato al runtime)
- `AGENT_DASHBOARD_GUIDE.md` (contratto operativo per agenti)

## Quick Start

### 1) Include runtime

```html
<link rel="stylesheet" href="src/design-tokens.css">
<link rel="stylesheet" href="src/layout-system.css">
<script src="src/design-system.js"></script>
```

### 2) Render da JSON

```js
const config = {
  meta: { theme: 'dark', locale: 'en', responsive: true },
  components: [
    { type: 'hero-section', title: 'My Dashboard', stats: [{ value: '4', label: 'domains' }] },
    { type: 'panel', title: 'Overview', items: ['Item 1', 'Item 2'] }
  ]
};

const dashboard = DashboardBuilder.fromJSON(config).render();
document.getElementById('app').appendChild(dashboard);
```

### 3) Apri demo

- `demo.html` per esplorare componenti ed esempi
- `ibm-dashboard.html` come esempio completo end-to-end
- Esempio JSON IBM: `examples/ibm-dashboard.json`

## Runtime: tipi supportati

Tipi renderizzati dal runtime (inclusi alias compatibilità):

- `hero-section`
- `panel`
- `panel-grid`
- `priority-list`
- `timeline`
- `review-timeline`
- `review-scale`
- `bar-chart`
- `rolling-metrics`
- `domain-card`
- `metrics-table`
- `table-responsive` (alias)
- `badge`
- `section-header`
- `open-point-list`
- `source-links`
- `stat-card`
- `summary-card` (alias)
- `metadata-block`
- `finder-link`
- `supermeeting-block`
- `card-grid`
- `prompt-section`
- `custom`
- `custom-component`

## Regole pratiche importanti

- Usa `components` come chiave root preferita (`sections` è solo alias legacy).
- Dentro `panel-grid` usa `panel` (per moduli complessi affiancati, wrappa ciascun modulo in un panel).
- Se parte dei dati è sintetica, dichiaralo esplicitamente nel testo (`modeled`, `assumption`, `estimated`).
- Per dashboard operative, usa `review-timeline` a 5 settimane e `rolling-metrics` con stati `past/current/future`.
- Per prompt backend usa `prompt-section` con endpoint configurato via JSON.

## Prompt backend: requisiti minimi

Il `prompt-section` invia una richiesta `multipart/form-data` verso `endpoint` con:
- `message` (sempre)
- `selection_context` (se `includeSelectionContext: true`)
- `files` (ripetuto, se allegati abilitati)
- eventuali campi da `extraFields`

Note operative:
- `endpoint` deve puntare a una vera API che supporta `POST/PUT/PATCH`.
- Se dashboard e API sono su host/porta diversi, abilita CORS lato backend.
- Errore tipico: `501 Unsupported method ('POST')` indica che l'endpoint punta a un server statico (es. `python -m http.server`) e non a un backend API.

## QA locale (frontend only)

Esegui il check completo prima di consegnare:

```bash
./scripts/qa-check.sh
```

Il comando include:
- smoke test renderer (`node --test tests/render-smoke.test.js`)
- validazione examples/schemas (`node scripts/validate-examples.js`)

Nota:
- I test QA non richiedono un webserver locale.
- Un webserver locale serve solo per visualizzare `demo.html` / `ibm-dashboard.html` nel browser.

## Contract freeze

- `AGENT_DASHBOARD_GUIDE.md` è la source of truth del contratto JSON usato dagli agenti.
- Non introdurre breaking changes su `type`/campi senza aggiornare:
- `AGENT_DASHBOARD_GUIDE.md`
- `README.md` / `documentation.md`
- `CHANGELOG.md`

## Struttura repository

```text
src/
  design-system.js
  component-registry.js
  design-tokens.css
  layout-system.css
examples/
  *.json
schemas/
  *.schema.json
demo.html
ibm-dashboard.html
README.md
documentation.md
AGENT_DASHBOARD_GUIDE.md
```

## Link rapidi

- Guida completa: `documentation.md`
- Guida agenti: `AGENT_DASHBOARD_GUIDE.md`
