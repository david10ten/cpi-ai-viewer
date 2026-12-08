export interface LayoutSettings {
  stepGap: number;
  minWidth: number;
  maxWidth: number;
  uniformWidth: boolean;
  stepHeight: number;
  maxLines: 1 | 2 | 3;
  labelPadding: number;
  branchGap: number;
  processGapHorizontal: number;
  processGapVertical: number;
  processPadding: number;
  exsubAlignment: 'left' | 'center' | 'right' | 'space';
  exsubMinWidth: number;
  receiverGap: number;
  receiverWidth: number;
  receiverHeight: number;
  receiverStackGap: number;
  receiverPlacement: 'right' | 'above' | 'nearest';
  fitText: boolean;
  hierarchy: boolean;
  traversalOrder: 'breadth' | 'depth';
  processDirection: 'vertical' | 'horizontal';
  levelPacking: 'rows' | 'wrap' | 'tiles';
  layoutWidth: number;
  maxProcessesPerRow: 0 | 1 | 2 | 3 | 4;
  hierarchyAlignment: 'left' | 'center' | 'right';
  indentHierarchy: boolean;
  hierarchyIndent: number;
  snake: boolean;
  snakeStraight: boolean;
  snakeToEnd: boolean;
  snakeBetween: boolean;
  snakeStyle: 'alternating' | 'return';
  stepsPerRow: number;
}

export interface PreviewShape {
  id: string;
  bpmnId: string;
  name: string;
  kind: 'pool' | 'lip' | 'exsub' | 'participant' | 'activity' | 'gateway' | 'start' | 'end' | 'event';
  badge: string;
  script: string;
  calledProcess: string;
  wrappedLines: string[];
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface PreviewEdge {
  id: string;
  bpmnId: string;
  name: string;
  kind: 'sequence' | 'message';
  adapter: string;
  points: [number, number][];
}

export interface PreviewSnapshot {
  shapes: PreviewShape[];
  edges: PreviewEdge[];
  bounds: {
    minX: number;
    minY: number;
    maxX: number;
    maxY: number;
    width: number;
    height: number;
  };
}

export interface ArrangeReport {
  settings: LayoutSettings;
  snakeProcesses: Array<{ id: string; section?: string; steps: number; rows: number[] }>;
  hierarchy: Array<{ id: string; name: string; depth: number; x: number }>;
  processes: number;
  steps: number;
  namedBranches: number;
  height: number;
  warnings: string[];
}

export interface ArrangedIflowItem {
  path: string;
  name: string;
  report: ArrangeReport;
  before: PreviewSnapshot;
  after: PreviewSnapshot;
  arrangedXml?: string;
  beforeSvg?: string;
  afterSvg?: string;
}

export interface AutoArrangeZipInput {
  zipBase64?: string;
  zipBuffer?: Buffer;
  fileName?: string;
  settings?: Partial<LayoutSettings>;
  includeXml?: boolean;
  includeSvg?: boolean;
}

export interface ShowPreviewInput extends AutoArrangeZipInput {
  view?: 'before' | 'after';
}

export interface AutoArrangeZipResult {
  fileName: string;
  arrangedZipName: string;
  zipBase64: string;
  iflowCount: number;
  preservedFilesCount: number;
  processCount: number;
  stepCount: number;
  namedBranchesCount: number;
  warnings: string[];
  settings: LayoutSettings;
  iflows: ArrangedIflowItem[];
}

export interface ShowPreviewResult {
  fileName: string;
  view: 'before' | 'after';
  iflowCount: number;
  preservedFilesCount: number;
  processCount: number;
  stepCount: number;
  namedBranchesCount: number;
  warnings: string[];
  settings: LayoutSettings;
  iflows: ArrangedIflowItem[];
  svg?: string;
}

export class CpiViewer {
  constructor(defaultSettings?: Partial<LayoutSettings>);
  getDefaultSettings(): LayoutSettings;
  autoArrangeZip(input: AutoArrangeZipInput): AutoArrangeZipResult;
  showPreview(input: ShowPreviewInput): ShowPreviewResult;
  arrangeZip(input: AutoArrangeZipInput): AutoArrangeZipResult;
  previewZip(input: ShowPreviewInput): ShowPreviewResult;
  arrangeIflw(input: { xml: string; settings?: Partial<LayoutSettings>; includeSvg?: boolean }): {
    arrangedXml: string;
    report: ArrangeReport;
    before: PreviewSnapshot;
    after: PreviewSnapshot;
    beforeSvg?: string;
    afterSvg?: string;
  };
  renderSvg(snapshot: PreviewSnapshot, options?: { padding?: number; idPrefix?: string }): string;
}

export const CpiArranger: typeof CpiViewer;
export const DEFAULT_SETTINGS: Readonly<LayoutSettings>;
export function normalizeSettings(raw?: Partial<LayoutSettings>): LayoutSettings;
export function renderSnapshotSvg(snapshot: PreviewSnapshot, options?: { padding?: number; idPrefix?: string }): string;
