import type { AcademicSubjectOption, WhiteboardBoard } from '../types/workspace';

export const ACADEMIC_SUBJECTS: AcademicSubjectOption[] = [
  { id: 'mathematics', name: 'Mathematics', category: 'STEM' },
  { id: 'physics', name: 'Physics', category: 'STEM' },
  { id: 'chemistry', name: 'Chemistry', category: 'STEM' },
  { id: 'biology', name: 'Biology', category: 'Life Sciences' },
  { id: 'computer-science', name: 'Computer Science', category: 'Engineering' },
  { id: 'engineering', name: 'Electrical & Mechanical Engineering', category: 'Engineering' },
  { id: 'economics', name: 'Economics', category: 'Social Sciences' },
  { id: 'history', name: 'History', category: 'Humanities' },
  { id: 'literature', name: 'English & Literature', category: 'Humanities' },
];

export const INITIAL_RECENT_BOARDS: WhiteboardBoard[] = [
  {
    id: 'board-linear-algebra',
    title: 'Linear Algebra — Matrix Multiplication',
    subject: 'Mathematics',
    updatedAtLabel: 'Edited 2 hours ago',
    elementCount: 18,
    previewNote: '2×2 and 3×3 matrix product worked examples and determinant steps.',
    defaultMode: 'equation',
  },
  {
    id: 'board-cpu-arch',
    title: '8086 CPU Architecture Overview',
    subject: 'Computer Science',
    updatedAtLabel: 'Edited yesterday',
    elementCount: 24,
    previewNote: 'Block diagram of Bus Interface Unit (BIU) and Execution Unit (EU).',
    defaultMode: 'diagram',
  },
  {
    id: 'board-newtons-laws',
    title: "Newton's Laws & Free-Body Diagrams",
    subject: 'Physics',
    updatedAtLabel: 'Edited 3 days ago',
    elementCount: 14,
    previewNote: 'Inclined plane force vectors, friction decomposition, and key definitions.',
    defaultMode: 'diagram',
  },
  {
    id: 'board-cell-mitosis',
    title: 'Cell Division — Stages of Mitosis',
    subject: 'Biology',
    updatedAtLabel: 'Edited last week',
    elementCount: 11,
    previewNote: 'Summary notes covering prophase, metaphase, anaphase, and telophase.',
    defaultMode: 'text',
  },
];
