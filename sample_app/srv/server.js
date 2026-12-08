'use strict';

const cds = require('@sap/cds');
const express = require('express');
const path = require('path');

cds.on('bootstrap', app => {
  app.use('/odata/v4/arranger', express.json({ limit: '50mb' }));
  app.get('/iflow-viewer.js', (_req, res) => {
    const viewerPath = require.resolve('@david10ten/cpi-ai-viewer/ui/iflow-viewer.js');
    res.type('application/javascript; charset=utf-8');
    res.sendFile('iflow-viewer.js', { root: path.dirname(viewerPath) });
  });
});

module.exports = cds.server;
