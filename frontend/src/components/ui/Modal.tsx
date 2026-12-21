import { useEffect, type ReactNode } from 'react';
import { Button } from './Button';
import { CloseIcon } from './Icons';

interface ModalProps {
  isOpen: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
}

export function Modal({ isOpen, title, subtitle, onClose, children, footer }: ModalProps) {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="ip-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ip-modal-title"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="ip-modal-dialog">
        <div className="ip-modal-header">
          <div>
            <h2 id="ip-modal-title" className="ip-modal-title">
              {title}
            </h2>
            {subtitle && <p className="ip-modal-subtitle">{subtitle}</p>}
          </div>
          <Button variant="ghost" iconOnly onClick={onClose} aria-label="Close dialog">
            <CloseIcon size={16} />
          </Button>
        </div>
        <div className="ip-modal-body">{children}</div>
        {footer && <div className="ip-modal-footer">{footer}</div>}
      </div>
    </div>
  );
}
