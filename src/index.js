'use strict';

const { DEFAULT_SETTINGS, normalizeSettings, plan } = require('./engine/iflow-arranger-engine');
const { arrangeIflwXml, parseIflwToModel, buildPreviewSnapshot } = require('./engine/bpmn-adapter');
const { processIflowZip } = require('./engine/zip-arranger');
const { renderSnapshotSvg } = require('./engine/svg-renderer');

class CpiViewer {
  /**
   * @param {Partial<import('./index').LayoutSettings>} [defaultSettings]
   */
  constructor(defaultSettings = {}) {
    this.defaultSettings = normalizeSettings(defaultSettings);
  }

  /**
   * Returns a fresh copy of the effective default layout settings.
   */
  getDefaultSettings() {
    return { ...this.defaultSettings };
  }

  /**
   * Rearranges all `.iflw` files inside an exported SAP CPI iFlow `.zip`
   * and returns the updated `.zip` (base64) along with before/after SVG previews and layout reports.
   */
  autoArrangeZip({ zipBase64, zipBuffer, fileName = 'iflow.zip', settings = {}, includeXml = true, includeSvg = true } = {}) {
    const buffer = this._resolveZipBuffer(zipBase64, zipBuffer);
    const mergedSettings = normalizeSettings({ ...this.defaultSettings, ...(settings || {}) });
    const safeName = String(fileName || 'iflow.zip').replace(/[^a-zA-Z0-9._-]/g, '_');
    const baseName = safeName.replace(/\.zip$/i, '') || 'iflow';
    const arrangedZipName = `${baseName}-arranged.zip`;

    const out = processIflowZip(buffer, mergedSettings, { writeZip: true, includeXml });
    const iflows = out.iflows.map((item, idx) => ({
      ...item,
      ...(includeSvg ? {
        beforeSvg: renderSnapshotSvg(item.before, { idPrefix: `before-${idx}` }),
        afterSvg: renderSnapshotSvg(item.after, { idPrefix: `after-${idx}` })
      } : {})
    }));

    return {
      fileName: safeName,
      arrangedZipName,
      zipBase64: out.zipBuffer.toString('base64'),
      iflowCount: out.iflowCount,
      preservedFilesCount: out.preservedFilesCount,
      processCount: out.processCount,
      stepCount: out.stepCount,
      namedBranchesCount: out.namedBranchesCount,
      warnings: out.warnings,
      settings: out.settings,
      iflows
    };
  }

  /**
   * Generates a non-destructive preview of an exported SAP CPI iFlow `.zip`
   * (without repacking a new `.zip`), returning before/after snapshots, SVG diagrams, and layout report.
   */
  showPreview({ zipBase64, zipBuffer, fileName = 'iflow.zip', settings = {}, includeXml = false, includeSvg = true, view = 'after' } = {}) {
    const buffer = this._resolveZipBuffer(zipBase64, zipBuffer);
    const mergedSettings = normalizeSettings({ ...this.defaultSettings, ...(settings || {}) });
    const safeName = String(fileName || 'iflow.zip').replace(/[^a-zA-Z0-9._-]/g, '_');
    const normalizedView = view === 'before' ? 'before' : 'after';

    const out = processIflowZip(buffer, mergedSettings, { writeZip: false, includeXml });
    const iflows = out.iflows.map((item, idx) => ({
      ...item,
      ...(includeSvg ? {
        beforeSvg: renderSnapshotSvg(item.before, { idPrefix: `before-${idx}` }),
        afterSvg: renderSnapshotSvg(item.after, { idPrefix: `after-${idx}` })
      } : {})
    }));

    const primary = iflows[0];
    const svg = includeSvg && primary
      ? (normalizedView === 'before' ? primary.beforeSvg : primary.afterSvg)
      : undefined;

    return {
      fileName: safeName,
      view: normalizedView,
      iflowCount: out.iflowCount,
      preservedFilesCount: out.preservedFilesCount,
      processCount: out.processCount,
      stepCount: out.stepCount,
      namedBranchesCount: out.namedBranchesCount,
      warnings: out.warnings,
      settings: out.settings,
      iflows,
      ...(svg ? { svg } : {})
    };
  }

  /**
   * Alias for `autoArrangeZip`.
   */
  arrangeZip(input = {}) {
    return this.autoArrangeZip(input);
  }

  /**
   * Alias for `showPreview`.
   */
  previewZip(input = {}) {
    return this.showPreview(input);
  }

  /**
   * Rearranges a single `.iflw` BPMN2 XML string directly.
   */
  arrangeIflw({ xml, settings = {}, includeSvg = true } = {}) {
    if (typeof xml !== 'string' || !xml.trim()) {
      throw new Error('Missing xml string.');
    }
    const mergedSettings = normalizeSettings({ ...this.defaultSettings, ...(settings || {}) });
    const out = arrangeIflwXml(xml, mergedSettings);
    return {
      ...out,
      ...(includeSvg ? {
        beforeSvg: renderSnapshotSvg(out.before, { idPrefix: 'before' }),
        afterSvg: renderSnapshotSvg(out.after, { idPrefix: 'after' })
      } : {})
    };
  }

  /**
   * Renders a standalone SVG string from a preview snapshot (`before` or `after`).
   */
  renderSvg(snapshot, options = {}) {
    return renderSnapshotSvg(snapshot, options);
  }

  _resolveZipBuffer(zipBase64, zipBuffer) {
    if (Buffer.isBuffer(zipBuffer)) return zipBuffer;
    if (typeof zipBase64 === 'string' && zipBase64.length > 0) {
      return Buffer.from(zipBase64, 'base64');
    }
    throw new Error('Provide either zipBase64 (string) or zipBuffer (Buffer).');
  }
}

module.exports = {
  CpiViewer,
  CpiArranger: CpiViewer,
  DEFAULT_SETTINGS,
  normalizeSettings,
  plan,
  arrangeIflwXml,
  parseIflwToModel,
  buildPreviewSnapshot,
  processIflowZip,
  renderSnapshotSvg
};
