# Agent Dashboard Authoring Guide

Purpose: this file is the operational contract for any agent that must generate dashboards in this repository.

Scope: applies to JSON dashboard generation for `DashboardBuilder.fromJSON(...)` and to HTML pages that load those JSON files.

## 1) Required Output Format

Use this root structure:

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

Accepted legacy alias:
- `sections` is accepted as alias of `components`.

Preferred key:
- Always write `components` for new files.

## 2) Component Types Supported by Runtime

The runtime currently renders these types:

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
- `table-responsive` (alias of `metrics-table`)
- `badge`
- `section-header`
- `open-point-list`
- `source-links`
- `stat-card`
- `summary-card` (alias path)
- `metadata-block`
- `finder-link`
- `supermeeting-block`
- `card-grid`
- `prompt-section`
- `custom`
- `custom-component`

## 3) Key Composition Rules (Important)

1. Keep pages shallow.
- Recommended nesting: max 3 levels.

2. `panel-grid` is for panels.
- In practice, `panel-grid.panels` should contain `panel` configs.
- If you need side-by-side complex modules (for example priorities + open points), wrap each module inside a `panel`.

3. Use `domain-card` as the main section container.
- `domain-card.content` can host composite blocks (`panel-grid`, `priority-list`, `metrics-table`, `rolling-metrics`, etc.).

4. Prefer explicit status badges.
- Use badge classes consistently: `good`, `watch`, `bad`, `muted`.

5. Separate facts vs assumptions.
- If data is partly synthetic, mark assumptions clearly in text (`modeled`, `assumption`, `estimated`).

## 4) Hero Section Contract

`hero-section` supports:

- `eyebrow`: string or object `{ "label": "...", "href": "/" }`
- `eyebrowHref`: fallback link when `eyebrow` is string
- `title`
- `subtitle`
- `quote`
- `reflection`
- `stats`: rendered as compact chips
- `modules`: compact informational blocks
- `navigation`: supports active page via `current`/`active`/`isCurrent`
- `configNavigation`: top-right controls (for example `Settings`, `Dark/Light`)

Navigation current item example:

```json
{
  "label": "Overview",
  "href": "/dashboard",
  "current": true
}
```

## 5) Rolling Metrics Contract

Use this structure:

- `title`
- `rule` (short operating rule)
- `observation` (time marker)
- `summaryCards[]`
- `months[]`

Month states and visual behavior:
- `past`
- `current`
- `future`

Each month card should include:

- `name`
- `state`
- `target` (string)
- `bars[]` with labels/types/values
- `note`
- `badge`

Bar types:
- `locked`
- `weighted`
- `visible`
- optional fallback: `neutral`

## 6) Timeline Contract

For `review-timeline`:

- Always provide `dateRange`, `scale.months`, `scale.weeks`, `items`.
- Use 5-week scale for operating dashboards unless there is a reason not to.
- Each item should include:
  - `title`
  - `category`
  - `date`
  - `position` (0-100)
  - `weekGrids` (example `[20,20,20,20,20]`)

## 7) Metrics Table Contract

For badge cells, use object cells like:

```json
{ "type": "badge", "badgeType": "watch", "text": "at-risk" }
```

Notes:
- `variant` is also accepted by badge normalization logic.
- `table-responsive` is accepted but new content should use `metrics-table`.

## 8) Authoring Checklist (must pass)

Before finalizing any new dashboard JSON, verify:

1. Root uses `components`.
2. All `type` values are in the supported list above.
3. No orphan blocks that renderer cannot place.
4. `panel-grid` children are panels (or intentionally wrapped).
5. Timeline has coherent `dateRange` and `position` values.
6. Rolling metrics months include explicit `state`.
7. Synthetic statements are clearly marked.
8. JSON parses without errors.

Recommended local check:

```bash
node -e "JSON.parse(require('fs').readFileSync('examples/your-dashboard.json','utf8'));console.log('ok')"
```

## 9) Starter Blueprint

Use this minimal starter for new dashboards:

```json
{
  "meta": {
    "theme": "dark",
    "locale": "en",
    "responsive": true,
    "generated": "2026-03-14"
  },
  "components": [
    { "type": "hero-section", "title": "...", "stats": [] },
    { "type": "review-timeline", "title": "...", "scale": { "months": [], "weeks": [] }, "items": [] },
    {
      "type": "domain-card",
      "title": "...",
      "content": [
        { "type": "rolling-metrics", "summaryCards": [], "months": [] },
        { "type": "panel-grid", "columns": "2col", "panels": [] }
      ]
    }
  ]
}
```

## 10) File Placement Convention

- Put reusable dashboard JSON in `examples/`.
- Put standalone HTML runners in repo root (example: `ibm-dashboard.html`).
- Keep source references inside `source-links` component when relevant.

## 11) Inspect Mode (Runtime)

The runtime includes a page-level inspect mode.

- UI toggle: top-right in hero config area (`Inspect ON/OFF`)
- Scope: whole page (`body.inspect-modules`)
- Behavior: each rendered module shows a small overlay label with `type`

Programmatic API:

```js
DashboardBuilder.create().setInspect(true).render(container);
```

Compatibility alias:

```js
DashboardBuilder.create().setDebug(true).render(container);
```

## 12) Prompt Section Contract

Use `prompt-section` when the dashboard needs interactive prompting to a backend API.

Required:
- `type: "prompt-section"`
- `endpoint`

Recommended:
- `method`, `placeholder`, `submitLabel`
- `allowFiles`, `maxFiles`, `accept`
- `responseMode`
- `overlay` config (`enabled`, `trigger`, `hotkey`)

Example:

```json
{
  "type": "prompt-section",
  "title": "Prompt Assistant",
  "endpoint": "/api/prompt",
  "overlay": {
    "enabled": true,
    "trigger": "both",
    "hotkey": "Alt+K"
  }
}
```

Backend integration requirements:
- Endpoint must accept `POST|PUT|PATCH` and parse `multipart/form-data`.
- Runtime sends:
- `message`
- `selection_context` when enabled
- repeated `files` parts for multi-upload
- any `extraFields` entries as string fields
- If API is on another origin, enable CORS.

Troubleshooting:
- `501 Unsupported method ('POST')` means the endpoint is a static file server, not an API route.
- `Missing endpoint configuration.` means `endpoint` is empty in `prompt-section` (or overlay override).

## 13) QA Gate (Required Before Delivery)

Run this command before final delivery:

```bash
./scripts/qa-check.sh
```

What it verifies:
- renderer smoke tests on all examples
- root + component contract checks on all `examples/*.json`

## 14) Contract Freeze and Versioning

- This file is the authoritative contract for dashboard JSON authoring.
- Do not change component `type` names, required fields, or semantic behavior without documenting it.
- Every contract-affecting change must update:
- `AGENT_DASHBOARD_GUIDE.md`
- `documentation.md`
- `README.md`
- `CHANGELOG.md`
