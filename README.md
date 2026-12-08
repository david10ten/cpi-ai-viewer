# CPI AI Viewer & Auto Arranger (`@david10ten/cpi-ai-viewer`)

Preview and auto-rearrange SAP Integration Suite (CPI) iFlow BPMN2 diagrams inside exported `.zip` archives, from any Node.js application. **No dependency on CAP, Cloud Foundry, or any particular UI framework** — just Node + `@xmldom/xmldom` + `adm-zip`.

Source: [github.com/david10ten/cpi-ai-viewer](https://github.com/david10ten/cpi-ai-viewer). Published to GitHub Packages as `@david10ten/cpi-ai-viewer`.

Built on the deterministic layout algorithm from **Yee SAP CPI Tools**, supporting multi-pool Integration Processes, Local Integration Processes (`LIP`), Exception Subprocesses, Routers/Gateways, Sender/Receiver placement, and Snake step wrapping — while preserving all non-`.iflw` artifacts (Groovy scripts, mappings, `MANIFEST.MF`, `parameters.prop`) verbatim.

---

## Install

This package is published to GitHub's npm registry, not npmjs.com. Any project that wants to `npm install` it needs to:
1. Tell npm to resolve the `@david10ten` scope from `npm.pkg.github.com`
2. Authenticate with a GitHub token that has at least `read:packages`.

Add to the consuming project's `.npmrc` (project root, or `~/.npmrc` for machine-wide use):

```ini
@david10ten:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${GITHUB_TOKEN}
```

Export the token in your shell (never commit it):

```bash
export GITHUB_TOKEN=ghp_xxxxxxxxxxxxxxxxxxxx
```

Install:

```bash
npm install @david10ten/cpi-ai-viewer
```

---

## Quickstart

```js
const { CpiViewer } = require('@david10ten/cpi-ai-viewer');
const fs = require('fs');

const viewer = new CpiViewer({ receiverPlacement: 'right', fitText: true });
const zipBase64 = fs.readFileSync('./MyFlow.zip').toString('base64');

// 1. Show Preview (non-destructive: returns before/after SVG & metrics without repacking ZIP)
const preview = viewer.showPreview({ fileName: 'MyFlow.zip', zipBase64 });
fs.writeFileSync('./MyFlow-preview.svg', preview.svg);

// 2. Auto Arrange ZIP (updates all .iflw files in the ZIP, preserves scripts/mappings/props)
const arranged = viewer.autoArrangeZip({ fileName: 'MyFlow.zip', zipBase64 });
fs.writeFileSync(`./${arranged.arrangedZipName}`, Buffer.from(arranged.zipBase64, 'base64'));
```

That's it — one class, two primary calls (`showPreview` and `autoArrangeZip`), no CAP/CF/UI5 required.

---

## API Reference

### `new CpiViewer(defaultSettings?)`
Creates a viewer/arranger instance with optional default `LayoutSettings` overrides. (`CpiArranger` is also exported as an alias to `CpiViewer`.)

### `viewer.getDefaultSettings()`
Returns a copy of the effective default `LayoutSettings`.

### `viewer.autoArrangeZip({ zipBase64?, zipBuffer?, fileName?, settings?, includeXml?, includeSvg? })`
Rearranges every `.iflw` inside an exported SAP CPI iFlow `.zip` archive, updates the `.iflw` `<dc:Bounds>` and `<di:waypoint>` elements in place, preserves every non-`.iflw` file verbatim, and returns:

| Field | Type | Description |
| :--- | :--- | :--- |
| `fileName` | `string` | Sanitized input file name |
| `arrangedZipName` | `string` | Output archive name (e.g. `MyFlow-arranged.zip`) |
| `zipBase64` | `string` | Base64-encoded rearranged `.zip` ready to download or deploy |
| `iflowCount` | `number` | Number of `.iflw` files arranged |
| `preservedFilesCount` | `number` | Number of non-`.iflw` files kept untouched |
| `processCount` | `number` | Total pools (`IntegrationProcess` + `LocalIntegrationProcess`) |
| `stepCount` | `number` | Total activity steps arranged |
| `namedBranchesCount` | `number` | Count of named gateway/sequence branches |
| `warnings` | `string[]` | Layout warnings (e.g. step names ellipsized to fit `maxLines`) |
| `settings` | `LayoutSettings` | Normalized settings actually applied |
| `iflows` | `ArrangedIflowItem[]` | Per-iFlow `{ path, name, report, before, after, beforeSvg, afterSvg, arrangedXml }` |

### `viewer.showPreview({ zipBase64?, zipBuffer?, fileName?, settings?, includeXml?, includeSvg?, view? })`
Non-destructive preview for an uploaded `.zip` (does not repack a new `.zip`).

* `view`: `'after'` (default, shows the rearranged iFlow) or `'before'` (shows the original layout).
* Returns `{ fileName, view, iflowCount, preservedFilesCount, processCount, stepCount, namedBranchesCount, warnings, settings, iflows, svg }` where `svg` is the standalone SVG string for the primary iFlow's selected `view`.

### `viewer.arrangeIflw({ xml, settings?, includeSvg? })`
Rearranges a single `.iflw` BPMN2 XML string directly and returns `{ arrangedXml, report, before, after, beforeSvg, afterSvg }`.

### `viewer.renderSvg(snapshot, options?)`
Renders a standalone SVG string from any `before` or `after` `PreviewSnapshot`.

### Key `LayoutSettings` Options

| Option | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `processDirection` | `'vertical' \| 'horizontal'` | `'vertical'` | Stack pools top-to-bottom or left-to-right |
| `levelPacking` | `'rows' \| 'wrap' \| 'tiles'` | `'rows'` | Pack process call hierarchy rows |
| `receiverPlacement` | `'right' \| 'above' \| 'nearest'` | `'right'` | Where external Receiver boxes sit relative to the pool |
| `exsubAlignment` | `'left' \| 'center' \| 'right' \| 'space'` | `'center'` | Exception Subprocess placement (`'space'` fits border pockets) |
| `snake` | `boolean` | `false` | Wrap long linear step sequences into multi-row snake/zigzag |
| `snakeStyle` | `'alternating' \| 'return'` | `'alternating'` | Zigzag or left-to-right on every row |
| `stepsPerRow` | `number` (`2..20`) | `5` | Maximum steps per wrapped row |
| `fitText` | `boolean` | `true` | Auto-widen step tiles to fit names within `maxLines` |
| `uniformWidth` | `boolean` | `false` | Force all steps to share the widest step's width |
| `maxLines` | `1 \| 2 \| 3` | `2` | Maximum label lines inside step boxes |
| `stepGap` / `branchGap` | `number` | `60` / `40` | Minimum horizontal step gap / vertical row gap |

TypeScript declarations for all classes, methods, and settings are included in [src/index.d.ts](src/index.d.ts).

---

## Error Handling

* Missing/empty ZIP, corrupt archive, or ZIP without `.iflw` files → throws a descriptive `Error`.
* Cyclic graphs (loops in a process) → throws `A loop in <Process> needs a separate routing rule. Layout was not changed.` without mutating the layout.
* Invalid sizing (`fitText: true` with `maxWidth < minWidth`) → throws `Maximum width must be at least the minimum width.`
* Overlapping steps or disconnected connectors → caught by post-layout integrity checks before emitting output.

---

## Using It from a CAP Service

```js
const cds = require('@sap/cds');
const { CpiViewer } = require('@david10ten/cpi-ai-viewer');

const viewer = new CpiViewer();

module.exports = cds.service.impl(function () {
  this.on('showPreview', (req) => {
    const { fileName, zipBase64, settings, view } = req.data;
    try {
      return viewer.showPreview({ fileName, zipBase64, settings, view });
    } catch (err) {
      return req.reject(422, err.message);
    }
  });

  this.on('autoArrangeZip', (req) => {
    const { fileName, zipBase64, settings } = req.data;
    try {
      return viewer.autoArrangeZip({ fileName, zipBase64, settings });
    } catch (err) {
      return req.reject(422, err.message);
    }
  });
});
```

---

## Using It from a Plain Express / Node App

```js
const express = require('express');
const { CpiViewer } = require('@david10ten/cpi-ai-viewer');

const app = express();
app.use(express.json({ limit: '50mb' }));
const viewer = new CpiViewer();

app.post('/preview', (req, res) => {
  try {
    res.json(viewer.showPreview(req.body));
  } catch (err) {
    res.status(422).json({ error: err.message });
  }
});

app.post('/auto-arrange', (req, res) => {
  try {
    res.json(viewer.autoArrangeZip(req.body));
  } catch (err) {
    res.status(422).json({ error: err.message });
  }
});

app.listen(3000);
```

---

## Using It from a CLI Script

```js
#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const { CpiViewer } = require('@david10ten/cpi-ai-viewer');

const [zipPath] = process.argv.slice(2);
const viewer = new CpiViewer();
const result = viewer.autoArrangeZip({
  fileName: path.basename(zipPath),
  zipBuffer: fs.readFileSync(path.resolve(zipPath))
});

fs.writeFileSync(result.arrangedZipName, Buffer.from(result.zipBase64, 'base64'));
fs.writeFileSync(`${path.basename(zipPath, '.zip')}-preview.svg`, result.iflows[0].afterSvg);
console.log(`Arranged ${result.iflowCount} iFlow(s), ${result.stepCount} step(s) -> ${result.arrangedZipName}`);
```

---

## Using the Built-In UI Viewer (`<cpi-iflow-viewer>`)

The package ships a zero-dependency Shadow-DOM Web Component in `ui/iflow-viewer.js`. Serve it from your CAP/Express app and pass the JSON returned by `showPreview` or `autoArrangeZip`:

```html
<cpi-iflow-viewer id="viewer"></cpi-iflow-viewer>
<script src="/iflow-viewer.js"></script>
<script>
  document.getElementById('viewer').setResult(resultFromBackend);
</script>
```

It displays **Rearranged iFlow**, **Before vs After**, **Original iFlow**, and **.iflw XML** tabs with zoom controls.

---

## Sample App

[`sample_app/`](sample_app/) is a full, runnable CAP (`cds watch`-able) project with a UI: upload an iFlow `.zip`, call `showPreview` or `autoArrangeZip`, inspect the rearranged iFlow diagram and hierarchy metrics, and download the rearranged `.zip`. See [`sample_app/README.md`](sample_app/README.md) for setup.

---

## Troubleshooting

* **`npm install` fails with 404/403** — check `@david10ten:registry=https://npm.pkg.github.com` in `.npmrc` and ensure `GITHUB_TOKEN` has `read:packages`.
* **PayloadTooLargeError on CAP / Express** — iFlow `.zip` files base64-encode to large payloads; mount `express.json({ limit: '50mb' })` on your endpoint/service route.
* **`A loop in ... needs a separate routing rule`** — the `.iflw` process contains a cycle; break or isolate the loop before auto-arranging.

---

## Publishing (Maintainers)

1. Bump `version` in `package.json`.
2. Authenticate with a GitHub PAT having `write:packages`.
3. Run:
   ```bash
   npm publish --registry=https://npm.pkg.github.com
   ```
