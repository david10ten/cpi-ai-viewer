'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const AdmZip = require('adm-zip');

const { CpiViewer, CpiArranger } = require('../src');

function buildTestIflw({ withCycle = false } = {}) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<bpmn2:definitions xmlns:bpmn2="http://www.omg.org/spec/BPMN/20100524/MODEL"
  xmlns:bpmndi="http://www.omg.org/spec/BPMN/20100524/DI"
  xmlns:dc="http://www.omg.org/spec/DD/20100524/DC"
  xmlns:di="http://www.omg.org/spec/DD/20100524/DI"
  xmlns:ifl="http:///com.sap.ifl.model/Ifl.xsd"
  id="Definitions_1">
  <bpmn2:collaboration id="Collaboration_1">
    <bpmn2:participant id="Participant_Sender" ifl:type="EndpointSender" name="HTTPS_Sender"/>
    <bpmn2:participant id="Participant_Receiver" ifl:type="EndpointRecevier" name="S4HANA_OData"/>
    <bpmn2:participant id="Participant_Main" ifl:type="IntegrationProcess" name="Order Processing Flow" processRef="Process_1"/>
    <bpmn2:participant id="Participant_LIP" ifl:type="LocalIntegrationProcess" name="Validate Payload LIP" processRef="Process_LIP"/>
    <bpmn2:messageFlow id="MF_1" name="HTTPS" sourceRef="Participant_Sender" targetRef="Start_1"/>
    <bpmn2:messageFlow id="MF_2" name="OData" sourceRef="Step_CallS4" targetRef="Participant_Receiver"/>
  </bpmn2:collaboration>
  <bpmn2:process id="Process_1" name="Order Processing Flow">
    <bpmn2:startEvent id="Start_1" name="Start"/>
    <bpmn2:callActivity id="Step_CallLIP" name="Call Validation">
      <bpmn2:extensionElements>
        <ifl:property><key>activityType</key><value>ProcessCallElement</value></ifl:property>
        <ifl:property><key>subActivityType</key><value>NonLoopingProcess</value></ifl:property>
        <ifl:property><key>processId</key><value>Process_LIP</value></ifl:property>
      </bpmn2:extensionElements>
    </bpmn2:callActivity>
    <bpmn2:exclusiveGateway id="Gateway_1" name="Valid?"/>
    <bpmn2:serviceTask id="Step_CallS4" name="Send to S4HANA"/>
    <bpmn2:callActivity id="Step_Err" name="Handle Invalid Order"/>
    <bpmn2:endEvent id="End_1" name="End"/>
    <bpmn2:endEvent id="End_2" name="Error End"/>
    <bpmn2:sequenceFlow id="SF_1" sourceRef="Start_1" targetRef="Step_CallLIP"/>
    <bpmn2:sequenceFlow id="SF_2" sourceRef="Step_CallLIP" targetRef="Gateway_1"/>
    <bpmn2:sequenceFlow id="SF_3" name="Yes" sourceRef="Gateway_1" targetRef="Step_CallS4"/>
    <bpmn2:sequenceFlow id="SF_4" name="No" sourceRef="Gateway_1" targetRef="Step_Err"/>
    <bpmn2:sequenceFlow id="SF_5" sourceRef="Step_CallS4" targetRef="End_1"/>
    <bpmn2:sequenceFlow id="SF_6" sourceRef="Step_Err" targetRef="End_2"/>
    ${withCycle ? '<bpmn2:sequenceFlow id="SF_Cycle" sourceRef="Gateway_1" targetRef="Step_CallLIP"/>' : ''}
  </bpmn2:process>
  <bpmn2:process id="Process_LIP" name="Validate Payload LIP">
    <bpmn2:startEvent id="Start_L" name="Start"/>
    <bpmn2:callActivity id="Step_Groovy" name="Run Schema Check">
      <bpmn2:extensionElements>
        <ifl:property><key>activityType</key><value>Script</value></ifl:property>
        <ifl:property><key>subActivityType</key><value>GroovyScript</value></ifl:property>
        <ifl:property><key>script</key><value>Check.groovy</value></ifl:property>
      </bpmn2:extensionElements>
    </bpmn2:callActivity>
    <bpmn2:endEvent id="End_L" name="End"/>
    <bpmn2:sequenceFlow id="SF_L1" sourceRef="Start_L" targetRef="Step_Groovy"/>
    <bpmn2:sequenceFlow id="SF_L2" sourceRef="Step_Groovy" targetRef="End_L"/>
  </bpmn2:process>
  <bpmndi:BPMNDiagram id="BPMNDiagram_1">
    <bpmndi:BPMNPlane id="BPMNPlane_1" bpmnElement="Collaboration_1">
      <bpmndi:BPMNShape id="BPMNShape_Participant_Sender" bpmnElement="Participant_Sender"><dc:Bounds x="20" y="700" width="100" height="140"/></bpmndi:BPMNShape>
      <bpmndi:BPMNShape id="BPMNShape_Participant_Receiver" bpmnElement="Participant_Receiver"><dc:Bounds x="1400" y="50" width="100" height="140"/></bpmndi:BPMNShape>
      <bpmndi:BPMNShape id="BPMNShape_Participant_Main" bpmnElement="Participant_Main"><dc:Bounds x="200" y="180" width="800" height="360"/></bpmndi:BPMNShape>
      <bpmndi:BPMNShape id="BPMNShape_Participant_LIP" bpmnElement="Participant_LIP"><dc:Bounds x="240" y="650" width="460" height="180"/></bpmndi:BPMNShape>
      <bpmndi:BPMNShape id="BPMNShape_Start_1" bpmnElement="Start_1"><dc:Bounds x="700" y="320" width="32" height="32"/></bpmndi:BPMNShape>
      <bpmndi:BPMNShape id="BPMNShape_Step_CallLIP" bpmnElement="Step_CallLIP"><dc:Bounds x="300" y="420" width="100" height="60"/></bpmndi:BPMNShape>
      <bpmndi:BPMNShape id="BPMNShape_Gateway_1" bpmnElement="Gateway_1"><dc:Bounds x="500" y="240" width="40" height="40"/></bpmndi:BPMNShape>
      <bpmndi:BPMNShape id="BPMNShape_Step_CallS4" bpmnElement="Step_CallS4"><dc:Bounds x="650" y="230" width="100" height="60"/></bpmndi:BPMNShape>
      <bpmndi:BPMNShape id="BPMNShape_Step_Err" bpmnElement="Step_Err"><dc:Bounds x="650" y="380" width="100" height="60"/></bpmndi:BPMNShape>
      <bpmndi:BPMNShape id="BPMNShape_End_1" bpmnElement="End_1"><dc:Bounds x="850" y="244" width="32" height="32"/></bpmndi:BPMNShape>
      <bpmndi:BPMNShape id="BPMNShape_End_2" bpmnElement="End_2"><dc:Bounds x="850" y="394" width="32" height="32"/></bpmndi:BPMNShape>
      <bpmndi:BPMNShape id="BPMNShape_Start_L" bpmnElement="Start_L"><dc:Bounds x="280" y="720" width="32" height="32"/></bpmndi:BPMNShape>
      <bpmndi:BPMNShape id="BPMNShape_Step_Groovy" bpmnElement="Step_Groovy"><dc:Bounds x="380" y="706" width="100" height="60"/></bpmndi:BPMNShape>
      <bpmndi:BPMNShape id="BPMNShape_End_L" bpmnElement="End_L"><dc:Bounds x="540" y="720" width="32" height="32"/></bpmndi:BPMNShape>
      <bpmndi:BPMNEdge id="BPMNEdge_MF_1" bpmnElement="MF_1" sourceElement="BPMNShape_Participant_Sender" targetElement="BPMNShape_Start_1"><di:waypoint x="120" y="770"/><di:waypoint x="700" y="336"/></bpmndi:BPMNEdge>
      <bpmndi:BPMNEdge id="BPMNEdge_MF_2" bpmnElement="MF_2" sourceElement="BPMNShape_Step_CallS4" targetElement="BPMNShape_Participant_Receiver"><di:waypoint x="750" y="260"/><di:waypoint x="1400" y="120"/></bpmndi:BPMNEdge>
      <bpmndi:BPMNEdge id="BPMNEdge_SF_1" bpmnElement="SF_1" sourceElement="BPMNShape_Start_1" targetElement="BPMNShape_Step_CallLIP"><di:waypoint x="732" y="336"/><di:waypoint x="300" y="450"/></bpmndi:BPMNEdge>
      <bpmndi:BPMNEdge id="BPMNEdge_SF_2" bpmnElement="SF_2" sourceElement="BPMNShape_Step_CallLIP" targetElement="BPMNShape_Gateway_1"><di:waypoint x="400" y="450"/><di:waypoint x="500" y="260"/></bpmndi:BPMNEdge>
      <bpmndi:BPMNEdge id="BPMNEdge_SF_3" bpmnElement="SF_3" sourceElement="BPMNShape_Gateway_1" targetElement="BPMNShape_Step_CallS4"><di:waypoint x="540" y="260"/><di:waypoint x="650" y="260"/></bpmndi:BPMNEdge>
      <bpmndi:BPMNEdge id="BPMNEdge_SF_4" bpmnElement="SF_4" sourceElement="BPMNShape_Gateway_1" targetElement="BPMNShape_Step_Err"><di:waypoint x="520" y="280"/><di:waypoint x="650" y="410"/></bpmndi:BPMNEdge>
      <bpmndi:BPMNEdge id="BPMNEdge_SF_5" bpmnElement="SF_5" sourceElement="BPMNShape_Step_CallS4" targetElement="BPMNShape_End_1"><di:waypoint x="750" y="260"/><di:waypoint x="850" y="260"/></bpmndi:BPMNEdge>
      <bpmndi:BPMNEdge id="BPMNEdge_SF_6" bpmnElement="SF_6" sourceElement="BPMNShape_Step_Err" targetElement="BPMNShape_End_2"><di:waypoint x="750" y="410"/><di:waypoint x="850" y="410"/></bpmndi:BPMNEdge>
      <bpmndi:BPMNEdge id="BPMNEdge_SF_L1" bpmnElement="SF_L1" sourceElement="BPMNShape_Start_L" targetElement="BPMNShape_Step_Groovy"><di:waypoint x="312" y="736"/><di:waypoint x="380" y="736"/></bpmndi:BPMNEdge>
      <bpmndi:BPMNEdge id="BPMNEdge_SF_L2" bpmnElement="SF_L2" sourceElement="BPMNShape_Step_Groovy" targetElement="BPMNShape_End_L"><di:waypoint x="480" y="736"/><di:waypoint x="540" y="736"/></bpmndi:BPMNEdge>
      ${withCycle ? '<bpmndi:BPMNEdge id="BPMNEdge_SF_Cycle" bpmnElement="SF_Cycle" sourceElement="BPMNShape_Gateway_1" targetElement="BPMNShape_Step_CallLIP"><di:waypoint x="500" y="260"/><di:waypoint x="400" y="450"/></bpmndi:BPMNEdge>' : ''}
    </bpmndi:BPMNPlane>
  </bpmndi:BPMNDiagram>
</bpmn2:definitions>`;
}

function makeZip(xml) {
  const zip = new AdmZip();
  zip.addFile('META-INF/MANIFEST.MF', Buffer.from('Bundle-SymbolicName: OrderFlow\n', 'utf8'));
  zip.addFile('src/main/resources/script/Check.groovy', Buffer.from('def processData(m){m}\n', 'utf8'));
  zip.addFile('src/main/resources/scenarioflows/integrationflow/OrderFlow.iflw', Buffer.from(xml, 'utf8'));
  return zip.toBuffer();
}

test('CpiViewer.showPreview returns before/after SVG previews without repacking ZIP', () => {
  const defaultViewer = new CpiViewer();
  assert.equal(defaultViewer.getDefaultSettings().receiverPlacement, 'above');

  const viewer = new CpiViewer({ receiverPlacement: 'right' });
  const zipBuf = makeZip(buildTestIflw());

  const afterPreview = viewer.showPreview({ fileName: 'OrderFlow.zip', zipBuffer: zipBuf, view: 'after' });
  assert.equal(afterPreview.view, 'after');
  assert.equal(afterPreview.iflowCount, 1);
  assert.equal(afterPreview.zipBase64, undefined);
  assert.ok(afterPreview.svg.startsWith('<svg '));
  assert.equal(afterPreview.svg, afterPreview.iflows[0].afterSvg);

  const beforePreview = viewer.showPreview({ fileName: 'OrderFlow.zip', zipBuffer: zipBuf, view: 'before' });
  assert.equal(beforePreview.view, 'before');
  assert.equal(beforePreview.svg, beforePreview.iflows[0].beforeSvg);
  assert.notEqual(beforePreview.svg, afterPreview.svg);
});

test('CpiViewer.autoArrangeZip rearranges ZIP, generates SVG diagrams, and preserves non-iflw files', () => {
  assert.equal(CpiArranger, CpiViewer);
  const viewer = new CpiViewer({ receiverPlacement: 'right' });
  const zipBuf = makeZip(buildTestIflw());
  const res = viewer.autoArrangeZip({ fileName: 'OrderFlow.zip', zipBuffer: zipBuf });

  assert.equal(res.arrangedZipName, 'OrderFlow-arranged.zip');
  assert.equal(res.iflowCount, 1);
  assert.equal(res.preservedFilesCount, 2);
  assert.equal(res.processCount, 2);
  assert.equal(res.stepCount, 4);
  assert.ok(res.iflows[0].afterSvg.startsWith('<svg '));
  assert.ok(res.iflows[0].afterSvg.includes('Order Processing Flow'));
  assert.ok(res.iflows[0].afterSvg.includes('LIP: Validate Payload LIP'));

  const outZip = new AdmZip(Buffer.from(res.zipBase64, 'base64'));
  assert.equal(outZip.readAsText('src/main/resources/script/Check.groovy'), 'def processData(m){m}\n');
});

test('CpiViewer rejects cyclic flows cleanly', () => {
  const viewer = new CpiViewer();
  assert.throws(() => viewer.autoArrangeZip({ zipBuffer: makeZip(buildTestIflw({ withCycle: true })) }), /loop/i);
});

test('sample_app CAP service consumes @david10ten/cpi-ai-viewer showPreview and autoArrangeZip actions', async () => {
  const sampleDir = path.resolve(__dirname, '..', 'sample_app');
  const prevCwd = process.cwd();
  process.chdir(sampleDir);

  let server;
  try {
    const startServer = require(path.join(sampleDir, 'srv', 'server.js'));
    server = await startServer({ port: 0, service: 'all' });
    const baseUrl = `http://127.0.0.1:${server.address().port}`;

    const uiRes = await fetch(`${baseUrl}/`);
    assert.equal(uiRes.status, 200);
    const html = await uiRes.text();
    assert.ok(html.includes('<cpi-iflow-viewer'));

    const viewerRes = await fetch(`${baseUrl}/iflow-viewer.js`);
    assert.equal(viewerRes.status, 200);

    const zipBase64 = makeZip(buildTestIflw()).toString('base64');

    const prevRes = await fetch(`${baseUrl}/odata/v4/arranger/showPreview`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fileName: 'OrderFlow.zip', zipBase64, view: 'after' })
    });
    assert.equal(prevRes.status, 200);
    const prevJson = await prevRes.json();
    assert.ok(prevJson.svg.includes('<svg '));

    const odataRes = await fetch(`${baseUrl}/odata/v4/arranger/autoArrangeZip`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fileName: 'OrderFlow.zip',
        zipBase64,
        settings: { processDirection: 'horizontal', receiverPlacement: 'above' }
      })
    });
    assert.equal(odataRes.status, 200);
    const json = await odataRes.json();
    assert.equal(json.arrangedZipName, 'OrderFlow-arranged.zip');
    assert.equal(json.iflowCount, 1);
    const iflows = JSON.parse(json.iflowsJson);
    assert.ok(iflows[0].afterSvg.includes('<svg '));
  } finally {
    if (server?.close) await new Promise(r => server.close(r));
    process.chdir(prevCwd);
  }
});
