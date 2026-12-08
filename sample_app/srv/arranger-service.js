'use strict';

const cds = require('@sap/cds');
const { CpiViewer } = require('@david10ten/cpi-ai-viewer');

const viewer = new CpiViewer();

module.exports = cds.service.impl(function () {
  this.on('getDefaultSettings', () => viewer.getDefaultSettings());

  this.on('showPreview', req => {
    const { fileName, zipBase64, settings, view } = req.data || {};
    if (!zipBase64) return req.reject(400, 'Missing zipBase64 payload.');
    try {
      const result = viewer.showPreview({ fileName, zipBase64, settings, view, includeXml: false, includeSvg: true });
      return {
        fileName: result.fileName,
        view: result.view,
        iflowCount: result.iflowCount,
        preservedFilesCount: result.preservedFilesCount,
        processCount: result.processCount,
        stepCount: result.stepCount,
        namedBranchesCount: result.namedBranchesCount,
        svg: result.svg || '',
        warningsJson: JSON.stringify(result.warnings),
        iflowsJson: JSON.stringify(result.iflows)
      };
    } catch (err) {
      return req.reject(422, err.message);
    }
  });

  this.on('autoArrangeZip', req => {
    const { fileName, zipBase64, settings } = req.data || {};
    if (!zipBase64) return req.reject(400, 'Missing zipBase64 payload.');
    try {
      const result = viewer.autoArrangeZip({ fileName, zipBase64, settings, includeXml: true, includeSvg: true });
      return {
        fileName: result.fileName,
        arrangedZipName: result.arrangedZipName,
        zipBase64: result.zipBase64,
        iflowCount: result.iflowCount,
        preservedFilesCount: result.preservedFilesCount,
        processCount: result.processCount,
        stepCount: result.stepCount,
        namedBranchesCount: result.namedBranchesCount,
        warningsJson: JSON.stringify(result.warnings),
        iflowsJson: JSON.stringify(result.iflows)
      };
    } catch (err) {
      return req.reject(422, err.message);
    }
  });
});
