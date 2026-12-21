import { LayersIcon, ZoomIcon } from '../../components/ui/Icons';
import type { AIMode } from '../../types/ai';
import type { CanvasMetrics } from '../../types/canvas';
import { AI_MODE_MAP } from '../ai-assistant/aiModeConfig';

interface WorkspaceStatusBarProps {
  activeMode: AIMode;
  subject: string;
  metrics: CanvasMetrics;
}

export function WorkspaceStatusBar({
  activeMode,
  subject,
  metrics,
}: WorkspaceStatusBarProps) {
  const modeInfo = AI_MODE_MAP[activeMode];
  const { selectedCount, totalCount } = metrics.selection;

  return (
    <footer className="ws-statusbar" aria-label="Workspace status">
      <div className="ws-statusbar-left">
        <div className="ws-status-item">
          <span
            className="ws-status-mode-dot"
            style={{ backgroundColor: modeInfo.accentVar }}
            aria-hidden="true"
          />
          <span className="ws-status-label">Mode:</span>
          <strong className="ws-status-value">{modeInfo.shortLabel}</strong>
        </div>

        <span className="ws-status-sep" aria-hidden="true" />

        <div className="ws-status-item">
          <LayersIcon size={13} />
          <span>
            <strong className="ws-status-value">{selectedCount}</strong>{' '}
            {selectedCount === 1 ? 'element' : 'elements'} selected
          </span>
          <span className="ws-status-muted">({totalCount} total)</span>
        </div>

        <span className="ws-status-sep" aria-hidden="true" />

        <div className="ws-status-item">
          <ZoomIcon size={13} />
          <span className="ws-status-label">Zoom:</span>
          <strong className="ws-status-value ws-status-mono">{metrics.zoomPercent}%</strong>
        </div>
      </div>

      <div className="ws-statusbar-right">
        <span className="ws-status-muted">Subject: {subject}</span>
      </div>
    </footer>
  );
}
