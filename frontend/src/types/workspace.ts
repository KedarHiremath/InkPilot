import type { AIMode } from './ai';

export type AppView = 'home' | 'workspace';

export type SaveStatus = 'local-draft' | 'unsaved';

export interface AcademicSubjectOption {
  id: string;
  name: string;
  category: string;
}

export interface WhiteboardBoard {
  id: string;
  title: string;
  subject: string;
  updatedAtLabel: string;
  elementCount: number;
  previewNote: string;
  defaultMode?: AIMode;
}
