import { useCallback, useRef, useState } from 'react';
import type { AIMode } from '../../types/ai';
import type { CanvasController, CanvasMetrics } from '../../types/canvas';
import type { WhiteboardBoard } from '../../types/workspace';
import { AIAssistantPanel } from '../ai-assistant/AIAssistantPanel';
import { AIModeToolbar } from '../ai-toolbar/AIModeToolbar';
import { WhiteboardCanvas } from '../canvas/WhiteboardCanvas';
import { WorkspaceHeader } from './WorkspaceHeader';
import { WorkspaceStatusBar } from './WorkspaceStatusBar';
import './WorkspaceView.css';

interface WorkspaceViewProps {
  board: WhiteboardBoard;
  activeAIMode: AIMode;
  onSelectAIMode: (mode: AIMode) => void;
  onNavigateHome: () => void;
  onUpdateTitle: (title: string) => void;
  onChangeSubject: () => void;
  onBoardElementCountChange: (count: number) => void;
}

const INITIAL_METRICS: CanvasMetrics = {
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

export function WorkspaceView({
  board,
  activeAIMode,
  onSelectAIMode,
  onNavigateHome,
  onUpdateTitle,
  onChangeSubject,
  onBoardElementCountChange,
}: WorkspaceViewProps) {
  const [metrics, setMetrics] = useState<CanvasMetrics>(INITIAL_METRICS);
  const [isAssistantOpen, setIsAssistantOpen] = useState(true);
  const controllerRef = useRef<CanvasController | null>(null);

  const handleControllerReady = useCallback((controller: CanvasController | null) => {
    controllerRef.current = controller;
  }, []);

  const handleMetricsChange = useCallback(
    (nextMetrics: CanvasMetrics) => {
      setMetrics(nextMetrics);
      onBoardElementCountChange(nextMetrics.selection.totalCount);
    },
    [onBoardElementCountChange],
  );

  const handleUndo = useCallback(() => {
    controllerRef.current?.undo();
  }, []);

  const handleRedo = useCallback(() => {
    controllerRef.current?.redo();
  }, []);

  return (
    <div className="workspace-shell">
      <WorkspaceHeader
        boardTitle={board.title}
        subject={board.subject}
        history={metrics.history}
        isAssistantOpen={isAssistantOpen}
        onNavigateHome={onNavigateHome}
        onTitleChange={onUpdateTitle}
        onChangeSubject={onChangeSubject}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onToggleAssistant={() => setIsAssistantOpen((open) => !open)}
      />

      <div className="workspace-body">
        <AIModeToolbar activeMode={activeAIMode} onSelectMode={onSelectAIMode} />

        <main className="workspace-canvas-stage" aria-label="Whiteboard canvas">
          <WhiteboardCanvas
            key={board.id}
            boardTitle={board.title}
            onMetricsChange={handleMetricsChange}
            onControllerReady={handleControllerReady}
          />
        </main>

        {isAssistantOpen && (
          <AIAssistantPanel
            activeMode={activeAIMode}
            subject={board.subject}
            selection={metrics.selection}
          />
        )}
      </div>

      <WorkspaceStatusBar
        activeMode={activeAIMode}
        subject={board.subject}
        metrics={metrics}
      />
    </div>
  );
}
