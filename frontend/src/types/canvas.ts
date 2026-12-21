/**
 * Canvas-agnostic types exposed by the Canvas feature to the rest of InkPilot.
 * Excalidraw-specific types stay strictly encapsulated inside src/features/canvas/.
 */

export interface CanvasElementSummary {
  id: string;
  type: string;
  x: number;
  y: number;
  width: number;
  height: number;
  text?: string;
}

export interface CanvasSelectionSummary {
  selectedCount: number;
  totalCount: number;
  selectedElementIds: string[];
  typeCounts: Record<string, number>;
}

export interface CanvasHistoryState {
  canUndo: boolean;
  canRedo: boolean;
}

export interface CanvasMetrics {
  selection: CanvasSelectionSummary;
  zoomPercent: number;
  history: CanvasHistoryState;
}

/**
 * Imperative interface exposed by WhiteboardCanvas to the Workspace shell.
 * Designed so future phases (region export, AI element insertion) can extend
 * this contract without leaking Excalidraw internals into UI features.
 */
export interface CanvasController {
  undo: () => void;
  redo: () => void;
  getSceneElementSummaries: () => CanvasElementSummary[];
  getSelectedElementSummaries: () => CanvasElementSummary[];
  getZoomPercent: () => number;
}
