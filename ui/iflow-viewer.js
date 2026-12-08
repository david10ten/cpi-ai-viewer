'use strict';

/**
 * Lightweight browser helper / Custom Element (<cpi-iflow-viewer>) that any
 * existing CAP / Fiori / Express UI can include to render the `result` returned
 * by `CpiArranger.arrangeZip(...)`.
 */
(() => {
  class CpiIflowViewerElement extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({ mode: 'open' });
      this._data = null;
      this._tab = 'after';
      this._zoom = 1;
      this.shadowRoot.innerHTML = `
        <style>
          :host { display: block; font-family: "72", "Segoe UI", Arial, sans-serif; color: #1d2d3e; }
          * { box-sizing: border-box; }
          [hidden] { display: none !important; }
          .shell { border: 1px solid #d9e0e7; border-radius: 8px; background: #fff; overflow: hidden; }
          .bar { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; justify-content: space-between; padding: 10px 12px; background: #f8fafc; border-bottom: 1px solid #d9e0e7; }
          .tabs { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
          button, select { font: inherit; font-size: 12px; padding: 6px 10px; border: 1px solid #cfd8e3; border-radius: 5px; background: #fff; cursor: pointer; font-weight: 600; }
          button.active { background: #ebf5ff; border-color: #0070f2; color: #0070f2; }
          .viewport { height: 480px; overflow: auto; padding: 12px; background-image: radial-gradient(#dde3ea 1px, transparent 1px); background-size: 18px 18px; }
          .split { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; padding: 10px; }
          .split.single { grid-template-columns: 1fr; padding: 0; }
          .meta { padding: 10px 12px; font-size: 12px; border-top: 1px solid #d9e0e7; background: #fafbfc; }
          pre { margin: 0; padding: 12px; max-height: 480px; overflow: auto; background: #0f172a; color: #e2e8f0; font: 12px/1.5 Consolas, monospace; }
        </style>
        <div class="shell">
          <div class="bar">
            <div class="tabs">
              <select id="flowSel" hidden></select>
              <button type="button" data-t="after" class="active">Rearranged iFlow</button>
              <button type="button" data-t="split">Before vs After</button>
              <button type="button" data-t="before">Original iFlow</button>
              <button type="button" data-t="xml">.iflw XML</button>
            </div>
            <div class="tabs">
              <button type="button" id="zOut">-</button>
              <span id="zLbl" style="font-size:12px;">100%</span>
              <button type="button" id="zIn">+</button>
              <button type="button" id="zReset">Reset</button>
            </div>
          </div>
          <div id="split" class="split single">
            <div id="beforeWrap" class="viewport" hidden></div>
            <div id="afterWrap" class="viewport"></div>
          </div>
          <pre id="xmlWrap" hidden></pre>
          <div id="meta" class="meta">No rearranged iFlow loaded yet.</div>
        </div>
      `;
      this.shadowRoot.querySelectorAll('button[data-t]').forEach(btn => {
        btn.addEventListener('click', () => {
          this.shadowRoot.querySelectorAll('button[data-t]').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          this._tab = btn.dataset.t;
          this._render();
        });
      });
      this.shadowRoot.getElementById('flowSel').addEventListener('change', () => this._render());
      this.shadowRoot.getElementById('zIn').addEventListener('click', () => { this._zoom = Math.min(2.5, this._zoom * 1.2); this._applyZoom(); });
      this.shadowRoot.getElementById('zOut').addEventListener('click', () => { this._zoom = Math.max(0.3, this._zoom / 1.2); this._applyZoom(); });
      this.shadowRoot.getElementById('zReset').addEventListener('click', () => { this._zoom = 1; this._applyZoom(); });
    }

    setResult(result) {
      this._data = result;
      const sel = this.shadowRoot.getElementById('flowSel');
      sel.replaceChildren();
      (result?.iflows || []).forEach((f, i) => {
        const opt = document.createElement('option');
        opt.value = String(i);
        opt.textContent = f.name;
        sel.appendChild(opt);
      });
      sel.hidden = (result?.iflows || []).length <= 1;
      this._render();
    }

    _applyZoom() {
      this.shadowRoot.getElementById('zLbl').textContent = `${Math.round(this._zoom * 100)}%`;
      for (const id of ['beforeWrap', 'afterWrap']) {
        const svg = this.shadowRoot.getElementById(id).querySelector('svg');
        if (!svg) continue;
        const vb = svg.viewBox?.baseVal;
        if (vb && vb.width && vb.height) {
          svg.setAttribute('width', String(Math.round(vb.width * this._zoom)));
          svg.setAttribute('height', String(Math.round(vb.height * this._zoom)));
        }
      }
    }

    _render() {
      const split = this.shadowRoot.getElementById('split');
      const bw = this.shadowRoot.getElementById('beforeWrap');
      const aw = this.shadowRoot.getElementById('afterWrap');
      const xw = this.shadowRoot.getElementById('xmlWrap');
      const meta = this.shadowRoot.getElementById('meta');

      const isXml = this._tab === 'xml';
      split.hidden = isXml;
      xw.hidden = !isXml;
      split.classList.toggle('single', this._tab !== 'split');
      bw.hidden = this._tab === 'after';
      aw.hidden = this._tab === 'before';

      const idx = Number(this.shadowRoot.getElementById('flowSel').value || 0);
      const item = this._data?.iflows?.[idx];
      if (!item) return;

      bw.innerHTML = item.beforeSvg || '';
      aw.innerHTML = item.afterSvg || '';
      xw.textContent = item.arrangedXml || '';
      meta.textContent = `${item.name} · Processes: ${item.report.processes} · Steps: ${item.report.steps} · Canvas: ${item.before.bounds.width}×${item.before.bounds.height}px → ${item.after.bounds.width}×${item.after.bounds.height}px`;
      this._applyZoom();
    }
  }

  if (!customElements.get('cpi-iflow-viewer')) {
    customElements.define('cpi-iflow-viewer', CpiIflowViewerElement);
  }
})();
