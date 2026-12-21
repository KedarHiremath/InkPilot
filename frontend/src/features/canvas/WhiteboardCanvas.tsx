import { useCallback, useEffect, useRef } from 'react';
import { Excalidraw, WelcomeScreen } from '@excalidraw/excalidraw';
import '@excalidraw/excalidraw/index.css';
import type { OrderedExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import type {
  AppState,
  ExcalidrawImperativeAPI,
  Zoom,
} from '@excalidraw/excalidraw/types';
import type { CanvasController, CanvasMetrics } from '../../types/canvas';
import {
  areCanvasMetricsEqual,
  buildSelectionSummary,
  summarizeExcalidrawElement,
  toZoomPercent,
} from './canvasAdapter';
import './WhiteboardCanvas.css';

interface WhiteboardCanvasProps {
  boardTitle: string;
  onMetricsChange: (metrics: CanvasMetrics) => void;
  onControllerReady: (controller: CanvasController | null) => void;
}

const DEFAULT_METRICS: CanvasMetrics = {
  selection: {
    selectedCount: 0,
    totalCount: 0,
    selectedElementIds: [],
    typeCounts: {},
  },
  zoomPercent: 100,
  history: {
    canUndo: false,
    canRedo: false,
  },
};

export function WhiteboardCanvas({
  boardTitle,
  onMetricsChange,
  onControllerReady,
}: WhiteboardCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const apiRef = useRef<ExcalidrawImperativeAPI | null>(null);
  const lastMetricsRef = useRef<CanvasMetrics>(DEFAULT_METRICS);
  const rafRef = useRef<number | null>(null);

  const readHistoryButtonsState = useCallback(() => {
    const root = containerRef.current;
    if (!root) {
      return { canUndo: false, canRedo: false };
    }

    const undoBtn = root.querySelector<HTMLButtonElement>('.undo-button-container button');
    const redoBtn = root.querySelector<HTMLButtonElement>('.redo-button-container button');

    return {
      canUndo: undoBtn ? !undoBtn.disabled : false,
      canRedo: redoBtn ? !redoBtn.disabled : false,
    };
  }, []);

  const emitMetricsIfChanged = useCallback(
    (next: CanvasMetrics) => {
      if (areCanvasMetricsEqual(lastMetricsRef.current, next)) {
        return;
      }
      lastMetricsRef.current = next;
      onMetricsChange(next);
    },
    [onMetricsChange],
  );

  const triggerExcalidrawHistory = useCallback((direction: 'undo' | 'redo') => {
    const root = containerRef.current;
    if (!root) return;

    const selector =
      direction === 'undo'
        ? '.undo-button-container button'
        : '.redo-button-container button';
    const button = root.querySelector<HTMLButtonElement>(selector);

    if (button) {
      if (!button.disabled) {
        button.click();
      }
      return;
    }

    const editorEl = root.querySelector<HTMLElement>('.excalidraw');
    editorEl?.focus();
    const keyEvent = new KeyboardEvent('keydown', {
      key: 'z',
      code: 'KeyZ',
      ctrlKey: true,
      shiftKey: direction === 'redo',
      bubbles: true,
      cancelable: true,
    });
    (editorEl ?? root).dispatchEvent(keyEvent);
  }, []);

  const handleApiReady = useCallback(
    (api: ExcalidrawImperativeAPI) => {
      apiRef.current = api;

      const controller: CanvasController = {
        undo: () => triggerExcalidrawHistory('undo'),
        redo: () => triggerExcalidrawHistory('redo'),
        getSceneElementSummaries: () => {
          const elements = apiRef.current?.getSceneElements() ?? [];
          return elements
            .filter((element) => !element.isDeleted)
            .map(summarizeExcalidrawElement);
        },
        getSelectedElementSummaries: () => {
          const currentApi = apiRef.current;
          if (!currentApi) return [];
          const elements = currentApi.getSceneElements();
          const selectedIds = currentApi.getAppState().selectedElementIds;
          return elements
            .filter((element) => !element.isDeleted && Boolean(selectedIds[element.id]))
            .map(summarizeExcalidrawElement);
        },
        getZoomPercent: () => {
          const zoomVal = apiRef.current?.getAppState().zoom.value ?? 1;
          return toZoomPercent(zoomVal);
        },
      };

      onControllerReady(controller);
    },
    [onControllerReady, triggerExcalidrawHistory],
  );

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
      apiRef.current = null;
      onControllerReady(null);
    };
  }, [onControllerReady]);

  const handleChange = useCallback(
    (elements: readonly OrderedExcalidrawElement[], appState: AppState) => {
      const selection = buildSelectionSummary(elements, appState.selectedElementIds);
      const zoomPercent = toZoomPercent(appState.zoom.value);

      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }

      rafRef.current = requestAnimationFrame(() => {
        const history = readHistoryButtonsState();
        emitMetricsIfChanged({
          selection,
          zoomPercent,
          history,
        });
      });
    },
    [emitMetricsIfChanged, readHistoryButtonsState],
  );

  const handleScrollChange = useCallback(
    (scrollX: number, scrollY: number, zoom: Zoom) => {
      void scrollX;
      void scrollY;
      const zoomPercent = toZoomPercent(zoom.value);
      if (zoomPercent === lastMetricsRef.current.zoomPercent) {
        return;
      }

      emitMetricsIfChanged({
        ...lastMetricsRef.current,
        zoomPercent,
      });
    },
    [emitMetricsIfChanged],
  );

  return (
    <div ref={containerRef} className="whiteboard-canvas-root">
      <Excalidraw
        excalidrawAPI={handleApiReady}
        onChange={handleChange}
        onScrollChange={handleScrollChange}
        name={boardTitle}
        aiEnabled={false}
        theme="light"
      >
        <WelcomeScreen>
          <WelcomeScreen.Hints.ToolbarHint />
          <WelcomeScreen.Center>
            <WelcomeScreen.Center.Heading>
              InkPilot Whiteboard — Draw, write, or select elements to begin
            </WelcomeScreen.Center.Heading>
          </WelcomeScreen.Center>
        </WelcomeScreen>
      </Excalidraw>
    </div>
  );
}
