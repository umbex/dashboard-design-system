# Dashboard Design System - Runtime Documentation

Documento tecnico allineato allo stato corrente del codice (`src/design-system.js`, `src/layout-system.css`).

## 1. Root Config

Formato consigliato:

```json
{
  "meta": {
    "theme": "dark",
    "locale": "en",
    "responsive": true,
    "generated": "YYYY-MM-DD"
  },
  "components": []
}
```

Compatibilità:
- `sections` è accettato come alias legacy di `components`.

## 2. Tipi componenti supportati

### Canonical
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
- `badge`
- `section-header`
- `open-point-list`
- `source-links`
- `stat-card`
- `metadata-block`
- `finder-link`
- `supermeeting-block`
- `card-grid`
- `prompt-section`
- `custom-component`

### Alias supportati
- `table-responsive` -> `metrics-table`
- `summary-card` -> percorso `stat-card`
- `custom` -> `custom-component`

## 3. Hero Section (contratto attuale)

Campi principali:
- `eyebrow`: string oppure `{ label, href }`
- `eyebrowHref`: fallback quando `eyebrow` è string
- `title`, `subtitle`, `quote`, `reflection`
- `stats[]` (renderizzate come chip compatte)
- `modules[]` (blocchi compatti)
- `navigation[]` (supporta `current|active|isCurrent`)
- `configNavigation[]` (top-right, es. Settings / Dark-Light)

Note UI:
- `quote` usa stile citazione serif + accent.
- `reflection` è muted e appare nella riga nav in basso a destra (desktop).

## 4. Panel e Panel Grid

`panel`:
- `title`, `items[]`, `badge`, `fullwidth`
- badge in header (accanto al titolo)

`panel-grid`:
- `columns`: `auto-fit | 2col | 3col | 4col | fullwidth`
- `gap`: `xs | sm | md | lg`
- `panels[]`: usare configurazioni panel

Regola consigliata:
- Per layout affiancati con moduli non-panel (`open-point-list`, ecc.), wrappare il modulo in `panel`.

## 5. Timeline

`review-timeline`:
- richiede struttura coerente: `dateRange`, `scale.months`, `scale.weeks`, `items`
- ogni item: `title`, `category`, `date`, `position(0-100)`, `weekGrids`

Best practice operativa:
- usa 5 settimane con `weekGrids: [20,20,20,20,20]`.

## 6. Rolling Metrics

Campi:
- `title`, `rule`, `observation`
- `summaryCards[]`
- `months[]`

Stati mese e bordo:
- `past`
- `current`
- `future`

Ogni month card:
- `name`, `state`, `target`, `bars[]`, `note`, `badge`

Tipi barra:
- `locked`, `weighted`, `visible` (fallback: `neutral`)

## 7. Metrics Table

`metrics-table`:
- `title`, `headers[]`, `rows[][]`

Badge cell supportata:

```json
{ "type": "badge", "badgeType": "watch", "text": "at-risk" }
```

Compatibilità badge:
- Runtime normalizza `badgeType`, `variant`, `type`.

## 8. Domain Card

`domain-card` è il contenitore principale di sezione:
- `eyebrow`, `title`, `headline`, `status`, `updated`
- `content[]` per composizione moduli
- `sourceLinks[]`

Layout note:
- i panel figli diretti di domain-card hanno gap verticale stretto (5px).

## 9. Checklist di validazione

Prima di consegnare un dashboard JSON:

1. Root usa `components`.
2. Tutti i `type` sono supportati.
3. `panel-grid` contiene panel (o wrapper equivalente).
4. Timeline con range/date/position coerenti.
5. Rolling metrics con `state` esplicito per ogni mese.
6. Dati sintetici marcati chiaramente nel testo.
7. JSON parse OK.

Comando rapido:

```bash
node -e "JSON.parse(require('fs').readFileSync('examples/your-file.json','utf8'));console.log('ok')"
```

## 10. Prompt Section e Overlay

`prompt-section` abilita un form stile chat con invio backend e allegati multipli.

Campi principali:
- `endpoint` (obbligatorio)
- `method`
- `placeholder`
- `submitLabel`
- `allowFiles`, `maxFiles`, `accept`
- `includeSelectionContext`
- `responseMode` (`json` o `text`)
- `extraFields`

Overlay globale (se configurato):
- toggle `Inspect` nella hero (top-right)
- trigger selezione testo via `Option+Click` e/o `hotkey`
- prefill del prompt con testo selezionato

Config overlay:

```json
{
  "overlay": {
    "enabled": true,
    "trigger": "both",
    "hotkey": "Alt+K"
  }
}
```

Contratto backend (runtime attuale):
- Metodo HTTP: `POST|PUT|PATCH` (default `POST`)
- Content-Type: `multipart/form-data` (gestito automaticamente dal browser via `FormData`)
- Campi inviati:
- `message` (string)
- `selection_context` (string, opzionale)
- `files` (multi-file, stesso nome campo ripetuto)
- `extraFields` serializzati come coppie key/value stringa
- Risposta attesa: testo o JSON (in base a `responseMode`)

Errori comuni:
- `501 Unsupported method ('POST')`: endpoint collegato a server statico, non a backend API.
- `Missing endpoint configuration.`: `endpoint` non impostato nel modulo/config.
- Errori CORS: dashboard e API su origini diverse senza policy CORS adeguata.

## 11. Cosa non usare

- Documentazione storica o snippet non allineati al runtime attuale.
- Root nuovo basato solo su `sections`.
- Tipi non presenti nello switch runtime.

Per workflow agentico usa sempre `AGENT_DASHBOARD_GUIDE.md`.

## 12. QA rapido

Prima di consegnare modifiche frontend:

```bash
./scripts/qa-check.sh
```

Il check esegue smoke test renderer e validazione contrattuale degli `examples/*.json`.
