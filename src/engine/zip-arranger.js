'use strict';

const AdmZip = require('adm-zip');
const path = require('path');
const { arrangeIflwXml } = require('./bpmn-adapter');
const { normalizeSettings } = require('./iflow-arranger-engine');

/**
 * Arranges all `.iflw` files inside an SAP CPI iFlow `.zip` archive.
 * Returns preview snapshots, layout metrics/results, and (when `writeZip` is true)
 * the updated `.zip` buffer with all non-`.iflw` files preserved verbatim.
 */
function processIflowZip(zipBuffer, rawSettings = {}, { writeZip = true, includeXml = false } = {}) {
  if (!Buffer.isBuffer(zipBuffer) || !zipBuffer.length) {
    throw new Error('Uploaded file is empty or not a valid ZIP archive.');
  }

  const settings = normalizeSettings(rawSettings);
  let zip;
  try {
    zip = new AdmZip(zipBuffer);
  } catch (err) {
    throw new Error('Could not read ZIP archive: ' + err.message);
  }

  const entries = zip.getEntries();
  const iflwEntries = entries.filter(e => !e.isDirectory && e.entryName.toLowerCase().endsWith('.iflw'));
  if (!iflwEntries.length) {
    throw new Error('No .iflw files found inside the uploaded ZIP archive.');
  }

  const nonIflwCount = entries.filter(e => !e.isDirectory && !e.entryName.toLowerCase().endsWith('.iflw')).length;
  const results = [];

  for (const entry of iflwEntries) {
    const xmlText = entry.getData().toString('utf8');
    const arranged = arrangeIflwXml(xmlText, settings);
    if (writeZip) {
      zip.updateFile(entry.entryName, Buffer.from(arranged.arrangedXml, 'utf8'));
    }
    results.push({
      path: entry.entryName,
      name: path.posix.basename(entry.entryName, '.iflw'),
      report: arranged.report,
      before: arranged.before,
      after: arranged.after,
      ...(includeXml ? { arrangedXml: arranged.arrangedXml } : {})
    });
  }

  const totalProcesses = results.reduce((n, r) => n + (r.report.processes || 0), 0);
  const totalSteps = results.reduce((n, r) => n + (r.report.steps || 0), 0);
  const totalBranches = results.reduce((n, r) => n + (r.report.namedBranches || 0), 0);
  const warnings = results.flatMap(r => (r.report.warnings || []).map(w => `${r.name}: ${w}`));

  return {
    zipBuffer: writeZip ? zip.toBuffer() : null,
    iflowCount: results.length,
    preservedFilesCount: nonIflwCount,
    processCount: totalProcesses,
    stepCount: totalSteps,
    namedBranchesCount: totalBranches,
    warnings,
    settings,
    iflows: results
  };
}

module.exports = {
  processIflowZip
};
