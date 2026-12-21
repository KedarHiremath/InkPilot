import { HomePage } from './features/home/HomePage';
import { SubjectSelectionModal } from './features/subject-selection/SubjectSelectionModal';
import { WorkspaceView } from './features/workspace/WorkspaceView';
import { useAppState } from './state/useAppState';

export default function App() {
  const {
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
  } = useAppState();

  return (
    <>
      {view === 'workspace' && activeBoard ? (
        <WorkspaceView
          board={activeBoard}
          activeAIMode={activeAIMode}
          onSelectAIMode={setActiveAIMode}
          onNavigateHome={navigateHome}
          onUpdateTitle={updateActiveBoardTitle}
          onChangeSubject={openChangeSubjectFlow}
          onBoardElementCountChange={updateActiveBoardElementCount}
        />
      ) : (
        <HomePage
          boards={boards}
          onCreateNewBoard={openNewBoardFlow}
          onOpenBoard={openBoard}
        />
      )}

      {isSubjectModalOpen && (
        <SubjectSelectionModal
          key={`${subjectModalMode}-${activeBoard?.subject ?? 'new'}`}
          isOpen={isSubjectModalOpen}
          mode={subjectModalMode}
          initialSubject={subjectModalMode === 'change' ? activeBoard?.subject : undefined}
          onClose={closeSubjectModal}
          onConfirm={({ subject, title }) => {
            if (subjectModalMode === 'create') {
              createBoard({ subject, title });
            } else {
              updateActiveBoardSubject(subject);
            }
          }}
        />
      )}
    </>
  );
}
