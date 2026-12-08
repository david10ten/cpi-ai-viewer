# Sample CAP App for `@david10ten/cpi-ai-viewer`

Standalone SAP CAP (`cds-serve`) application demonstrating how to consume `@david10ten/cpi-ai-viewer` from a CAP service (`showPreview` and `autoArrangeZip`) and display the rearranged iFlow SVG + results in a CAP UI.

## Setup & Run

```powershell
npm.cmd install
npm.cmd start
```

Open `http://localhost:4004`, drop an SAP CPI iFlow `.zip`, click **Show Preview** or **Auto Arrange & Prepare ZIP**, inspect the rearranged iFlow diagram, and download the updated `.zip`.
