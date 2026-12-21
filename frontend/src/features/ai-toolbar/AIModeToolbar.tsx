import {
  DiagramIcon,
  EquationIcon,
  PromptIcon,
  TextModeIcon,
} from '../../components/ui/Icons';
import type { AIMode } from '../../types/ai';
import { AI_MODE_LIST } from '../ai-assistant/aiModeConfig';
import './AIModeToolbar.css';

interface AIModeToolbarProps {
  activeMode: AIMode;
  onSelectMode: (mode: AIMode) => void;
}

function renderModeIcon(mode: AIMode) {
  switch (mode) {
    case 'equation':
      return <EquationIcon size={19} />;
    case 'text':
      return <TextModeIcon size={19} />;
    case 'diagram':
      return <DiagramIcon size={19} />;
    case 'prompt':
      return <PromptIcon size={19} />;
  }
}

export function AIModeToolbar({ activeMode, onSelectMode }: AIModeToolbarProps) {
  return (
    <aside className="ai-mode-toolbar" aria-label="AI Mode Selector">
      <div className="ai-mode-toolbar-heading">AI Mode</div>

      <div className="ai-mode-toolbar-list" role="radiogroup" aria-label="Select AI Mode">
        {AI_MODE_LIST.map((mode) => {
          const isSelected = activeMode === mode.id;
          return (
            <button
              key={mode.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              title={`${mode.label} — ${mode.description}`}
              className={`ai-mode-btn ai-mode-btn--${mode.id} ${
                isSelected ? 'ai-mode-btn--active' : ''
              }`}
              onClick={() => onSelectMode(mode.id)}
            >
              <span className="ai-mode-btn-icon">{renderModeIcon(mode.id)}</span>
              <span className="ai-mode-btn-label">{mode.shortLabel}</span>
            </button>
          );
        })}
      </div>
    </aside>
  );
}
