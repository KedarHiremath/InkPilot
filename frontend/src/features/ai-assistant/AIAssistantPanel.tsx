import { useState, type FormEvent } from 'react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import {
  BookOpenIcon,
  DiagramIcon,
  EquationIcon,
  LayersIcon,
  PromptIcon,
  TextModeIcon,
} from '../../components/ui/Icons';
import type { AIMode } from '../../types/ai';
import type { CanvasSelectionSummary } from '../../types/canvas';
import { AI_MODE_MAP } from './aiModeConfig';
import './AIAssistantPanel.css';

interface AIAssistantPanelProps {
  activeMode: AIMode;
  subject: string;
  selection: CanvasSelectionSummary;
}

interface PlaceholderInteraction {
  mode: AIMode;
  actionLabel: string;
  detail?: string;
}

function renderModeHeaderIcon(mode: AIMode) {
  switch (mode) {
    case 'equation':
      return <EquationIcon size={17} />;
    case 'text':
      return <TextModeIcon size={17} />;
    case 'diagram':
      return <DiagramIcon size={17} />;
    case 'prompt':
      return <PromptIcon size={17} />;
  }
}

function formatTypeBreakdown(typeCounts: Record<string, number>): string {
  const entries = Object.entries(typeCounts);
  if (entries.length === 0) return '';
  return entries.map(([type, count]) => `${count} ${type}`).join(', ');
}

export function AIAssistantPanel({
  activeMode,
  subject,
  selection,
}: AIAssistantPanelProps) {
  const [promptInput, setPromptInput] = useState('');
  const [lastInteraction, setLastInteraction] = useState<PlaceholderInteraction | null>(null);

  const modeConfig = AI_MODE_MAP[activeMode];
  const visibleInteraction =
    lastInteraction && lastInteraction.mode === activeMode ? lastInteraction : null;

  const selectionBreakdown = formatTypeBreakdown(selection.typeCounts);

  const handlePlaceholderAction = (actionLabel: string) => {
    setLastInteraction({
      mode: activeMode,
      actionLabel,
      detail:
        selection.selectedCount > 0
          ? `${selection.selectedCount} selected canvas ${
              selection.selectedCount === 1 ? 'element' : 'elements'
            } ready for future processing.`
          : 'Tip: Select elements on the whiteboard before running an AI action.',
    });
  };

  const handlePromptSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = promptInput.trim();
    if (!trimmed) return;

    setLastInteraction({
      mode: 'prompt',
      actionLabel: 'Generate',
      detail: `Prompt captured locally: "${trimmed}"`,
    });
  };

  return (
    <aside className="ai-panel" aria-label="AI Assistant Panel">
      <div className="ai-panel-header">
        <div className="ai-panel-mode-row">
          <div
            className="ai-panel-mode-icon"
            style={{
              color: modeConfig.accentVar,
              backgroundColor: modeConfig.softBgVar,
            }}
          >
            {renderModeHeaderIcon(activeMode)}
          </div>
          <div>
            <h2 className="ai-panel-title">{modeConfig.label}</h2>
            <p className="ai-panel-subtitle">AI Assistant</p>
          </div>
        </div>
        <Badge tone="neutral" className="ai-panel-subject-badge">
          <BookOpenIcon size={12} />
          {subject}
        </Badge>
      </div>

      <div className="ai-panel-content">
        <p className="ai-panel-description">{modeConfig.description}</p>

        <div className="ai-panel-selection-card">
          <div className="ai-panel-selection-header">
            <LayersIcon size={14} />
            <span>Canvas Context</span>
          </div>
          {selection.selectedCount > 0 ? (
            <div className="ai-panel-selection-body">
              <strong>
                {selection.selectedCount}{' '}
                {selection.selectedCount === 1 ? 'element' : 'elements'} selected
              </strong>
              {selectionBreakdown && (
                <span className="ai-panel-selection-types">{selectionBreakdown}</span>
              )}
            </div>
          ) : (
            <p className="ai-panel-selection-empty">{modeConfig.guidance}</p>
          )}
        </div>

        <section className="ai-panel-section" aria-label={`${modeConfig.label} actions`}>
          <div className="ai-panel-section-label">
            <span>{activeMode === 'prompt' ? 'Instruction' : 'Actions'}</span>
            <span className="ai-panel-placeholder-tag">UI Placeholder</span>
          </div>

          {activeMode === 'prompt' ? (
            <form className="ai-prompt-form" onSubmit={handlePromptSubmit}>
              <label htmlFor="ai-prompt-textarea" className="ai-sr-only">
                Natural-language prompt
              </label>
              <textarea
                id="ai-prompt-textarea"
                className="ai-prompt-textarea"
                rows={4}
                value={promptInput}
                onChange={(event) => setPromptInput(event.target.value)}
                placeholder={`Ask InkPilot to help with ${subject}—e.g., "Write a five-point short note on key principles" or "Draw a labeled architecture diagram."`}
              />
              <Button
                type="submit"
                variant="primary"
                size="md"
                className="ai-prompt-submit"
                disabled={promptInput.trim().length === 0}
              >
                <PromptIcon size={15} />
                Generate
              </Button>
            </form>
          ) : (
            <div className="ai-action-list">
              {modeConfig.actions.map((action) => (
                <button
                  key={action.id}
                  type="button"
                  className="ai-action-btn"
                  onClick={() => handlePlaceholderAction(action.label)}
                >
                  <span className="ai-action-btn-title">{action.label}</span>
                  <span className="ai-action-btn-desc">{action.description}</span>
                </button>
              ))}
            </div>
          )}
        </section>

        <section className="ai-panel-section">
          <div className="ai-panel-section-label">
            <span>Teacher Review &amp; Preview</span>
          </div>

          {visibleInteraction ? (
            <div className="ai-preview-notice" role="status">
              <div className="ai-preview-notice-top">
                <span className="ai-preview-notice-action">
                  {visibleInteraction.actionLabel}
                </span>
                <button
                  type="button"
                  className="ai-preview-clear"
                  onClick={() => setLastInteraction(null)}
                >
                  Clear
                </button>
              </div>
              <p className="ai-preview-notice-text">
                AI processing is not connected in this frontend-only milestone. When backend
                services are integrated, proposed results will appear here for your approval before
                being added to the canvas.
              </p>
              {visibleInteraction.detail && (
                <p className="ai-preview-notice-detail">{visibleInteraction.detail}</p>
              )}
            </div>
          ) : (
            <div className="ai-preview-empty">
              <p>
                Proposed AI results will appear here for teacher review before any change is applied
                to the whiteboard.
              </p>
            </div>
          )}
        </section>
      </div>
    </aside>
  );
}
