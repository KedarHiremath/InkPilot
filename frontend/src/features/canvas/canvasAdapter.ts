import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import type { AppState } from '@excalidraw/excalidraw/types';
import type {
  CanvasElementSummary,
  CanvasMetrics,
  CanvasSelectionSummary,
} from '../../types/canvas';

export function summarizeExcalidrawElement(
  element: ExcalidrawElement,
): CanvasElementSummary {
  const summary: CanvasElementSummary = {
    id: element.id,
    type: element.type,
    x: Math.round(element.x),
    y: Math.round(element.y),
    width: Math.round(element.width),
    height: Math.round(element.height),
  };

  if (element.type === 'text') {
    summary.text = element.text;
  }

  return summary;
}

export function buildSelectionSummary(
  elements: readonly ExcalidrawElement[],
  selectedElementIds: AppState['selectedElementIds'],
): CanvasSelectionSummary {
  const activeElements = elements.filter((element) => !element.isDeleted);
  const selectedIds: string[] = [];
  const typeCounts: Record<string, number> = {};

  for (const element of activeElements) {
    if (selectedElementIds[element.id]) {
      selectedIds.push(element.id);
      typeCounts[element.type] = (typeCounts[element.type] ?? 0) + 1;
    }
  }

  return {
    selectedCount: selectedIds.length,
    totalCount: activeElements.length,
    selectedElementIds: selectedIds,
    typeCounts,
  };
}

export function toZoomPercent(zoomValue: number): number {
  return Math.round(zoomValue * 100);
}

export function areCanvasMetricsEqual(prev: CanvasMetrics, next: CanvasMetrics): boolean {
  if (
    prev.zoomPercent !== next.zoomPercent ||
    prev.selection.selectedCount !== next.selection.selectedCount ||
    prev.selection.totalCount !== next.selection.totalCount ||
    prev.history.canUndo !== next.history.canUndo ||
    prev.history.canRedo !== next.history.canRedo
  ) {
    return false;
  }

  if (prev.selection.selectedElementIds.length !== next.selection.selectedElementIds.length) {
    return false;
  }

  for (let i = 0; i < prev.selection.selectedElementIds.length; i += 1) {
    if (prev.selection.selectedElementIds[i] !== next.selection.selectedElementIds[i]) {
      return false;
    }
  }

  return true;
}
