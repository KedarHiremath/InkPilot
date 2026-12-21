import { useState, type FormEvent } from 'react';
import { Button } from '../../components/ui/Button';
import { BookOpenIcon, CheckCircleIcon } from '../../components/ui/Icons';
import { Modal } from '../../components/ui/Modal';
import { ACADEMIC_SUBJECTS } from '../../state/mockBoards';
import './SubjectSelectionModal.css';

interface SubjectSelectionModalProps {
  isOpen: boolean;
  mode: 'create' | 'change';
  initialSubject?: string;
  onClose: () => void;
  onConfirm: (selection: { subject: string; title?: string }) => void;
}

const CUSTOM_SUBJECT_KEY = '__custom__';

function isPresetSubject(subject: string | undefined): boolean {
  if (!subject) return false;
  return ACADEMIC_SUBJECTS.some((item) => item.name === subject);
}

export function SubjectSelectionModal({
  isOpen,
  mode,
  initialSubject,
  onClose,
  onConfirm,
}: SubjectSelectionModalProps) {
  const [selectedPreset, setSelectedPreset] = useState<string>(() => {
    if (!initialSubject) return ACADEMIC_SUBJECTS[0].name;
    return isPresetSubject(initialSubject) ? initialSubject : CUSTOM_SUBJECT_KEY;
  });

  const [customSubject, setCustomSubject] = useState<string>(() => {
    if (!initialSubject || isPresetSubject(initialSubject)) return '';
    return initialSubject;
  });

  const [boardTitle, setBoardTitle] = useState('');

  const isCustomSelected = selectedPreset === CUSTOM_SUBJECT_KEY;
  const resolvedSubject = isCustomSelected ? customSubject.trim() : selectedPreset;
  const canSubmit = resolvedSubject.length > 0;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!canSubmit) return;

    onConfirm({
      subject: resolvedSubject,
      title: mode === 'create' ? boardTitle.trim() : undefined,
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={mode === 'create' ? 'Create New Whiteboard' : 'Change Teaching Subject'}
      subtitle={
        mode === 'create'
          ? 'Select the subject you intend to teach so InkPilot can frame your workspace context.'
          : 'Update the active subject context for this whiteboard session.'
      }
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="primary"
            type="submit"
            form="subject-selection-form"
            disabled={!canSubmit}
          >
            {mode === 'create' ? 'Open Whiteboard' : 'Save Subject'}
          </Button>
        </>
      }
    >
      <form id="subject-selection-form" className="subject-form" onSubmit={handleSubmit}>
        <div className="subject-field">
          <label className="subject-label">Which subject are you teaching?</label>
          <div className="subject-grid" role="radiogroup" aria-label="Academic subjects">
            {ACADEMIC_SUBJECTS.map((subject) => {
              const isSelected = selectedPreset === subject.name;
              return (
                <button
                  key={subject.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  className={`subject-tile ${isSelected ? 'subject-tile--selected' : ''}`}
                  onClick={() => setSelectedPreset(subject.name)}
                >
                  <div className="subject-tile-top">
                    <span className="subject-tile-name">{subject.name}</span>
                    {isSelected && (
                      <CheckCircleIcon size={15} className="subject-tile-check" />
                    )}
                  </div>
                  <span className="subject-tile-category">{subject.category}</span>
                </button>
              );
            })}

            <button
              type="button"
              role="radio"
              aria-checked={isCustomSelected}
              className={`subject-tile ${isCustomSelected ? 'subject-tile--selected' : ''}`}
              onClick={() => setSelectedPreset(CUSTOM_SUBJECT_KEY)}
            >
              <div className="subject-tile-top">
                <span className="subject-tile-name">Custom Subject</span>
                {isCustomSelected && (
                  <CheckCircleIcon size={15} className="subject-tile-check" />
                )}
              </div>
              <span className="subject-tile-category">Enter your own</span>
            </button>
          </div>
        </div>

        {isCustomSelected && (
          <div className="subject-field">
            <label htmlFor="custom-subject-input" className="subject-label">
              Custom subject name
            </label>
            <input
              id="custom-subject-input"
              type="text"
              className="subject-input"
              placeholder="e.g., Organic Chemistry, Discrete Mathematics, Microeconomics"
              value={customSubject}
              onChange={(event) => setCustomSubject(event.target.value)}
              autoFocus
              maxLength={60}
            />
          </div>
        )}

        {mode === 'create' && (
          <div className="subject-field">
            <label htmlFor="board-title-input" className="subject-label">
              Whiteboard title <span className="subject-label-optional">(optional)</span>
            </label>
            <input
              id="board-title-input"
              type="text"
              className="subject-input"
              placeholder={
                resolvedSubject
                  ? `Untitled ${resolvedSubject} Board`
                  : 'e.g., Matrix Multiplication — Lecture 04'
              }
              value={boardTitle}
              onChange={(event) => setBoardTitle(event.target.value)}
              maxLength={80}
            />
          </div>
        )}

        <div className="subject-context-note">
          <BookOpenIcon size={15} />
          <span>
            Subject context is stored in frontend session state for now and will inform future AI
            explanations and diagrams.
          </span>
        </div>
      </form>
    </Modal>
  );
}
