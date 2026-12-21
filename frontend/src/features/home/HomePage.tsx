import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import {
  ArrowRightIcon,
  BookOpenIcon,
  BrandMarkIcon,
  ClockIcon,
  DiagramIcon,
  EquationIcon,
  LayersIcon,
  PlusIcon,
  PromptIcon,
  TextModeIcon,
} from '../../components/ui/Icons';
import type { WhiteboardBoard } from '../../types/workspace';
import './HomePage.css';

interface HomePageProps {
  boards: WhiteboardBoard[];
  onCreateNewBoard: () => void;
  onOpenBoard: (boardId: string) => void;
}

const MODE_OVERVIEW = [
  {
    id: 'equation',
    label: 'Equation',
    description: 'Recognize handwritten math and prepare step-by-step solutions.',
    icon: EquationIcon,
    toneClass: 'home-mode-icon--equation',
  },
  {
    id: 'text',
    label: 'Text',
    description: 'Refine lecture definitions, grammar, and student-friendly explanations.',
    icon: TextModeIcon,
    toneClass: 'home-mode-icon--text',
  },
  {
    id: 'diagram',
    label: 'Diagram',
    description: 'Interpret rough sketches and organize clear, editable diagrams.',
    icon: DiagramIcon,
    toneClass: 'home-mode-icon--diagram',
  },
  {
    id: 'prompt',
    label: 'Prompt',
    description: 'Give natural-language teaching instructions tailored to your subject.',
    icon: PromptIcon,
    toneClass: 'home-mode-icon--prompt',
  },
] as const;

export function HomePage({ boards, onCreateNewBoard, onOpenBoard }: HomePageProps) {
  const scrollToSection = (sectionId: string) => {
    const target = document.getElementById(sectionId);
    target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="home-page">
      <header className="home-nav">
        <div className="home-nav-inner">
          <div className="home-brand">
            <BrandMarkIcon size={28} className="home-brand-mark" />
            <div className="home-brand-text">
              <span className="home-brand-name">InkPilot</span>
              <span className="home-brand-tag">Educational Whiteboard</span>
            </div>
          </div>

          <nav className="home-nav-links" aria-label="Primary navigation">
            <button
              type="button"
              className="home-nav-link"
              onClick={() => scrollToSection('recent-boards')}
            >
              Recent Boards
            </button>
            <button
              type="button"
              className="home-nav-link"
              onClick={() => scrollToSection('ai-modes')}
            >
              AI Modes
            </button>
          </nav>

          <div className="home-nav-actions">
            <Button variant="primary" size="md" onClick={onCreateNewBoard}>
              <PlusIcon size={16} />
              Create New Whiteboard
            </Button>
          </div>
        </div>
      </header>

      <main className="home-main">
        <section className="home-hero">
          <div className="home-hero-copy">
            <Badge tone="accent" className="home-eyebrow">
              The teacher teaches. AI assists.
            </Badge>
            <h1 className="home-title">
              An intelligent whiteboard workspace built for teaching.
            </h1>
            <p className="home-lead">
              InkPilot pairs the Excalidraw canvas with subject-aware AI modes for equations,
              written notes, diagrams, and classroom prompts—keeping the teacher in full control of
              every board change.
            </p>
            <div className="home-hero-actions">
              <Button variant="primary" size="lg" onClick={onCreateNewBoard}>
                <PlusIcon size={17} />
                Create New Whiteboard
              </Button>
              {boards.length > 0 && (
                <Button
                  variant="secondary"
                  size="lg"
                  onClick={() => onOpenBoard(boards[0].id)}
                >
                  Resume Latest Board
                  <ArrowRightIcon size={16} />
                </Button>
              )}
            </div>
          </div>

          <div className="home-preview-frame" aria-hidden="true">
            <div className="home-preview-topbar">
              <div className="home-preview-dots">
                <span />
                <span />
                <span />
              </div>
              <span className="home-preview-title">Linear Algebra — Matrix Multiplication</span>
              <span className="home-preview-pill">Mathematics</span>
            </div>
            <div className="home-preview-body">
              <div className="home-preview-rail">
                <span className="home-preview-rail-item home-preview-rail-item--active">Σ</span>
                <span className="home-preview-rail-item">T</span>
                <span className="home-preview-rail-item">◫</span>
                <span className="home-preview-rail-item">✦</span>
              </div>
              <div className="home-preview-canvas">
                <div className="home-preview-equation">
                  <span className="home-preview-label">Selected Region</span>
                  <code>[ 1  2 ] × [ 5  6 ] = ?</code>
                  <code>[ 3  4 ]   [ 7  8 ]</code>
                </div>
              </div>
              <div className="home-preview-panel">
                <div className="home-preview-panel-heading">Equation Mode</div>
                <div className="home-preview-panel-btn">Solve equation</div>
                <div className="home-preview-panel-btn">Show steps</div>
                <div className="home-preview-panel-btn">Final answer</div>
              </div>
            </div>
          </div>
        </section>

        <section id="recent-boards" className="home-section">
          <div className="home-section-header">
            <div>
              <h2 className="home-section-title">Recent Whiteboards</h2>
              <p className="home-section-subtitle">
                Sample lecture boards stored in local session state. Select a board to open its
                workspace or start a fresh one.
              </p>
            </div>
            <Badge tone="neutral">{boards.length} boards</Badge>
          </div>

          <div className="home-boards-grid">
            {boards.map((board) => (
              <button
                key={board.id}
                type="button"
                className="board-card"
                onClick={() => onOpenBoard(board.id)}
              >
                <div className="board-card-surface">
                  <Badge tone="accent" className="board-card-subject">
                    <BookOpenIcon size={12} />
                    {board.subject}
                  </Badge>
                  <p className="board-card-preview-note">{board.previewNote}</p>
                </div>

                <div className="board-card-body">
                  <h3 className="board-card-title">{board.title}</h3>
                  <div className="board-card-meta">
                    <span className="board-card-meta-item">
                      <ClockIcon size={13} />
                      {board.updatedAtLabel}
                    </span>
                    <span className="board-card-meta-item">
                      <LayersIcon size={13} />
                      {board.elementCount} {board.elementCount === 1 ? 'element' : 'elements'}
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>

        <section id="ai-modes" className="home-section home-section--modes">
          <div className="home-section-header">
            <div>
              <h2 className="home-section-title">Four Contextual AI Modes</h2>
              <p className="home-section-subtitle">
                Switch modes inside the workspace to guide how InkPilot interprets selected canvas
                content.
              </p>
            </div>
          </div>

          <div className="home-modes-grid">
            {MODE_OVERVIEW.map((mode) => {
              const Icon = mode.icon;
              return (
                <div key={mode.id} className="home-mode-card">
                  <div className={`home-mode-icon ${mode.toneClass}`}>
                    <Icon size={18} />
                  </div>
                  <h3 className="home-mode-title">{mode.label}</h3>
                  <p className="home-mode-desc">{mode.description}</p>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <footer className="home-footer">
        <div className="home-footer-inner">
          <span>InkPilot · Frontend Foundation (Local Session Only)</span>
          <span>Powered by Excalidraw</span>
        </div>
      </footer>
    </div>
  );
}
