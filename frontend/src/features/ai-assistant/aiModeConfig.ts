import type { AIMode, AIOperation } from '../../types/ai';

export interface ModeActionPlaceholder {
  id: AIOperation;
  label: string;
  description: string;
}

export interface AIModeDefinition {
  id: AIMode;
  label: string;
  shortLabel: string;
  description: string;
  guidance: string;
  accentVar: string;
  softBgVar: string;
  actions: ModeActionPlaceholder[];
}

export const AI_MODE_LIST: AIModeDefinition[] = [
  {
    id: 'equation',
    label: 'Equation Mode',
    shortLabel: 'Equation',
    description: 'Recognize and work through handwritten or typed mathematical equations.',
    guidance:
      'Write or draw an equation on the whiteboard, select it with Excalidraw, then choose an action.',
    accentVar: 'var(--mode-equation)',
    softBgVar: 'var(--mode-equation-soft)',
    actions: [
      {
        id: 'solve_equation',
        label: 'Solve equation',
        description: 'Recognize the selected expression and compute the solution.',
      },
      {
        id: 'show_steps',
        label: 'Show steps',
        description: 'Present a clear, step-by-step derivation for classroom teaching.',
      },
      {
        id: 'final_answer',
        label: 'Final answer',
        description: 'Display only the concise final result for quick verification.',
      },
    ],
  },
  {
    id: 'text',
    label: 'Text Mode',
    shortLabel: 'Text',
    description: 'Correct, refine, and clarify written lecture definitions and notes.',
    guidance:
      'Select typed text or handwritten notes on the canvas to prepare text refinements.',
    accentVar: 'var(--mode-text)',
    softBgVar: 'var(--mode-text-soft)',
    actions: [
      {
        id: 'correct_grammar',
        label: 'Correct grammar',
        description: 'Fix spelling and grammatical mistakes while preserving meaning.',
      },
      {
        id: 'improve_wording',
        label: 'Improve wording',
        description: 'Polish phrasing for clearer academic and classroom readability.',
      },
      {
        id: 'simplify_text',
        label: 'Simplify text',
        description: 'Rewrite dense notes into concise, student-friendly language.',
      },
    ],
  },
  {
    id: 'diagram',
    label: 'Diagram Mode',
    shortLabel: 'Diagram',
    description: 'Interpret rough classroom sketches and prepare clean editable diagrams.',
    guidance:
      'Select a hand-drawn sketch or diagram elements on the board, or prepare a new diagram.',
    accentVar: 'var(--mode-diagram)',
    softBgVar: 'var(--mode-diagram-soft)',
    actions: [
      {
        id: 'understand_diagram',
        label: 'Understand diagram',
        description: 'Identify components, labels, and relationships in the selected sketch.',
      },
      {
        id: 'beautify_diagram',
        label: 'Beautify diagram',
        description: 'Clean up spacing, alignment, and shapes into editable canvas elements.',
      },
      {
        id: 'generate_diagram',
        label: 'Generate diagram',
        description: 'Draft an educational diagram tailored to the current subject.',
      },
    ],
  },
  {
    id: 'prompt',
    label: 'Prompt Mode',
    shortLabel: 'Prompt',
    description: 'Give natural-language instructions to generate educational content.',
    guidance:
      'Describe what you need for the lesson—optionally alongside selected elements for context.',
    accentVar: 'var(--mode-prompt)',
    softBgVar: 'var(--mode-prompt-soft)',
    actions: [],
  },
];

export const AI_MODE_MAP: Record<AIMode, AIModeDefinition> = {
  equation: AI_MODE_LIST[0],
  text: AI_MODE_LIST[1],
  diagram: AI_MODE_LIST[2],
  prompt: AI_MODE_LIST[3],
};
