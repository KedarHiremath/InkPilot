/**
 * Core AI mode definitions and future backend request/response contracts.
 * Aligned with docs/00_Project_Vision/Vision_01.md (Sections 4 & 8).
 *
 * NOTE: No AI processing or backend communication is executed in Phase 1.
 * These contracts establish clean boundaries for future AI integration.
 */

export type AIMode = 'equation' | 'text' | 'diagram' | 'prompt';

export type EquationOperation = 'solve_equation' | 'show_steps' | 'final_answer';

export type TextOperation = 'correct_grammar' | 'improve_wording' | 'simplify_text';

export type DiagramOperation = 'understand_diagram' | 'beautify_diagram' | 'generate_diagram';

export type PromptOperation = 'generate';

export type AIOperation =
  | EquationOperation
  | TextOperation
  | DiagramOperation
  | PromptOperation;

export interface AIRequestSource {
  elementIds: string[];
  image?: string;
}

export interface AIRequestContext {
  subject: string;
  boardTitle: string;
}

export interface EquationAIRequest {
  mode: 'equation';
  source: AIRequestSource;
  context: AIRequestContext;
  operation: EquationOperation;
}

export interface TextAIRequest {
  mode: 'text';
  source: AIRequestSource;
  context: AIRequestContext;
  operation: TextOperation;
}

export interface DiagramAIRequest {
  mode: 'diagram';
  source: AIRequestSource;
  context: AIRequestContext;
  operation: DiagramOperation;
}

export interface PromptAIRequest {
  mode: 'prompt';
  source: AIRequestSource;
  context: AIRequestContext;
  instruction: string;
}

export type AIRequestPayload =
  | EquationAIRequest
  | TextAIRequest
  | DiagramAIRequest
  | PromptAIRequest;

export interface AIResponseContract {
  taskId: string;
  mode: AIMode;
  status: 'pending_approval' | 'completed' | 'failed';
  result?: {
    content?: string;
    imageUrl?: string;
  };
  errorMessage?: string;
}
