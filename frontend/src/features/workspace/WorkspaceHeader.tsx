import { useState, type KeyboardEvent } from 'react';
import { Button } from '../../components/ui/Button';
import {
  ArrowLeftIcon,
  BookOpenIcon,
  BrandMarkIcon,
  EditPencilIcon,
  PanelRightIcon,
  RedoIcon,
  UndoIcon,
} from '../../components/ui/Icons';
import type { CanvasHistoryState } from '../../types/canvas';

interface WorkspaceHeaderProps {
  boardTitle: string;
  subject: string;
  history: CanvasHistoryState;
  isAssistantOpen: boolean;
  onNavigateHome: () => void;
  onTitleChange: (nextTitle: string) => void;
  onChangeSubject: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onToggleAssistant: () => void;
}

export function WorkspaceHeader({
  boardTitle,
  subject,
  history,
  isAssistantOpen,
  onNavigateHome,
  onTitleChange,
  onChangeSubject,
  onUndo,
  onRedo,
  onToggleAssistant,
}: WorkspaceHeaderProps) {
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [draftTitle, setDraftTitle] = useState(boardTitle);

  const startEditing = () => {
    setDraftTitle(boardTitle);
    setIsEditingTitle(true);
  };

  const commitTitle = () => {
    const trimmed = draftTitle.trim();
    if (trimmed && trimmed !== boardTitle) {
      onTitleChange(trimmed);
    }
    setIsEditingTitle(false);
  };

  const cancelEditing = () => {
    setDraftTitle(boardTitle);
    setIsEditingTitle(false);
  };

  const handleTitleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      commitTitle();
    } else if (event.key === 'Escape') {
      cancelEditing();
    }
  };

  return (
    <header className="ws-header">
      <div className="ws-header-left">
        <button
          type="button"
          className="ws-brand-btn"
          onClick={onNavigateHome}
          title="Back to InkPilot Home"
        >
          <ArrowLeftIcon size={15} className="ws-back-icon" />
          <BrandMarkIcon size={24} className="ws-brand-mark" />
          <span className="ws-brand-name">InkPilot</span>
        </button>

        <span className="ws-divider" aria-hidden="true" />

        <div className="ws-title-group">
          {isEditingTitle ? (
            <input
              type="text"
              className="ws-title-input"
              value={draftTitle}
              onChange={(event) => setDraftTitle(event.target.value)}
              onBlur={commitTitle}
              onKeyDown={handleTitleKeyDown}
              aria-label="Whiteboard title"
              autoFocus
              maxLength={80}
            />
          ) : (
            <button
              type="button"
              className="ws-title-display"
              onClick={startEditing}
              title="Click to rename whiteboard"
            >
              <span className="ws-title-text">{boardTitle}</span>
              <EditPencilIcon size={13} className="ws-title-edit-icon" />
            </button>
          )}
        </div>

        <button
          type="button"
          className="ws-subject-pill"
          onClick={onChangeSubject}
          title="Click to change teaching subject"
        >
          <BookOpenIcon size={13} />
          <span>{subject}</span>
        </button>
      </div>

      <div className="ws-header-right">
        <div
          className="ws-save-status"
          title="Local frontend session only — persistence is planned for a later phase"
        >
          <span className="ws-save-dot" aria-hidden="true" />
          <span>Local session</span>
        </div>

        <span className="ws-divider" aria-hidden="true" />

        <div className="ws-history-controls" role="group" aria-label="Canvas history">
          <Button
            variant="ghost"
            iconOnly
            onClick={onUndo}
            disabled={!history.canUndo}
            title="Undo (Ctrl+Z)"
            aria-label="Undo"
          >
            <UndoIcon size={16} />
          </Button>
          <Button
            variant="ghost"
            iconOnly
            onClick={onRedo}
            disabled={!history.canRedo}
            title="Redo (Ctrl+Shift+Z)"
            aria-label="Redo"
          >
            <RedoIcon size={16} />
          </Button>
        </div>

        <span className="ws-divider" aria-hidden="true" />

        <Button
          variant={isAssistantOpen ? 'secondary' : 'ghost'}
          size="sm"
          onClick={onToggleAssistant}
          aria-pressed={isAssistantOpen}
          title={isAssistantOpen ? 'Hide AI Assistant Panel' : 'Show AI Assistant Panel'}
        >
          <PanelRightIcon size={15} />
          <span>Assistant</span>
        </Button>
      </div>
    </header>
  );
}
