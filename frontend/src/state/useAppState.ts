import { useCallback, useState } from 'react';
import type { AIMode } from '../types/ai';
import type { AppView, WhiteboardBoard } from '../types/workspace';
import { INITIAL_RECENT_BOARDS } from './mockBoards';

export interface CreateBoardInput {
  subject: string;
  title?: string;
}

export function useAppState() {
  const [view, setView] = useState<AppView>('home');
  const [boards, setBoards] = useState<WhiteboardBoard[]>(INITIAL_RECENT_BOARDS);
  const [activeBoardId, setActiveBoardId] = useState<string | null>(null);
  const [activeAIMode, setActiveAIMode] = useState<AIMode>('equation');
  const [isSubjectModalOpen, setIsSubjectModalOpen] = useState(false);
  const [subjectModalMode, setSubjectModalMode] = useState<'create' | 'change'>('create');

  const activeBoard = boards.find((board) => board.id === activeBoardId) ?? null;

  const openNewBoardFlow = useCallback(() => {
    setSubjectModalMode('create');
    setIsSubjectModalOpen(true);
  }, []);

  const openChangeSubjectFlow = useCallback(() => {
    setSubjectModalMode('change');
    setIsSubjectModalOpen(true);
  }, []);

  const closeSubjectModal = useCallback(() => {
    setIsSubjectModalOpen(false);
  }, []);

  const createBoard = useCallback(({ subject, title }: CreateBoardInput) => {
    const trimmedSubject = subject.trim();
    const trimmedTitle = title?.trim();
    const resolvedTitle =
      trimmedTitle && trimmedTitle.length > 0
        ? trimmedTitle
        : `Untitled ${trimmedSubject} Board`;

    const newBoard: WhiteboardBoard = {
      id: `board-${Date.now()}`,
      title: resolvedTitle,
      subject: trimmedSubject,
      updatedAtLabel: 'Just created (local)',
      elementCount: 0,
      previewNote: `New ${trimmedSubject} lecture whiteboard session.`,
      defaultMode: 'equation',
    };

    setBoards((prev) => [newBoard, ...prev]);
    setActiveBoardId(newBoard.id);
    setActiveAIMode('equation');
    setIsSubjectModalOpen(false);
    setView('workspace');
  }, []);

  const openBoard = useCallback(
    (boardId: string) => {
      const target = boards.find((board) => board.id === boardId);
      if (!target) return;
      setActiveBoardId(target.id);
      setActiveAIMode(target.defaultMode ?? 'equation');
      setView('workspace');
    },
    [boards],
  );

  const navigateHome = useCallback(() => {
    setView('home');
  }, []);

  const updateActiveBoardTitle = useCallback(
    (nextTitle: string) => {
      if (!activeBoardId) return;
      const cleaned = nextTitle.trim();
      if (!cleaned) return;

      setBoards((prev) =>
        prev.map((board) =>
          board.id === activeBoardId
            ? { ...board, title: cleaned, updatedAtLabel: 'Edited just now (local)' }
            : board,
        ),
      );
    },
    [activeBoardId],
  );

  const updateActiveBoardSubject = useCallback(
    (nextSubject: string) => {
      if (!activeBoardId) return;
      const cleaned = nextSubject.trim();
      if (!cleaned) return;

      setBoards((prev) =>
        prev.map((board) =>
          board.id === activeBoardId
            ? { ...board, subject: cleaned, updatedAtLabel: 'Edited just now (local)' }
            : board,
        ),
      );
      setIsSubjectModalOpen(false);
    },
    [activeBoardId],
  );

  const updateActiveBoardElementCount = useCallback(
    (elementCount: number) => {
      if (!activeBoardId) return;
      setBoards((prev) =>
        prev.map((board) =>
          board.id === activeBoardId && board.elementCount !== elementCount
            ? { ...board, elementCount }
            : board,
        ),
      );
    },
    [activeBoardId],
  );

  return {
    view,
    boards,
    activeBoard,
    activeAIMode,
    isSubjectModalOpen,
    subjectModalMode,
    setActiveAIMode,
    openNewBoardFlow,
    openChangeSubjectFlow,
    closeSubjectModal,
    createBoard,
    openBoard,
    navigateHome,
    updateActiveBoardTitle,
    updateActiveBoardSubject,
    updateActiveBoardElementCount,
  };
}
