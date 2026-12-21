import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement> & {
  size?: number;
};

function createSvgProps(size: number, props: SVGProps<SVGSVGElement>): SVGProps<SVGSVGElement> {
  return {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
    ...props,
  };
}

export function BrandMarkIcon({ size = 24, ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true" {...props}>
      <rect x="2" y="2" width="24" height="24" rx="7" fill="currentColor" />
      <path
        d="M8.5 18.5L12 9.5L15.5 18.5M9.7 15.5H14.3"
        stroke="#ffffff"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M18 9.5L20 11.5M20 9.5L18 11.5M19 14V18.5"
        stroke="#93c5fd"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function EquationIcon({ size = 18, ...props }: IconProps) {
  return (
    <svg {...createSvgProps(size, props)}>
      <path d="M18 4H6l6 8-6 8h12" />
    </svg>
  );
}

export function TextModeIcon({ size = 18, ...props }: IconProps) {
  return (
    <svg {...createSvgProps(size, props)}>
      <path d="M4 6h16" />
      <path d="M12 6v13" />
      <path d="M9 19h6" />
    </svg>
  );
}

export function DiagramIcon({ size = 18, ...props }: IconProps) {
  return (
    <svg {...createSvgProps(size, props)}>
      <rect x="3" y="4" width="7" height="6" rx="1.5" />
      <rect x="14" y="14" width="7" height="6" rx="1.5" />
      <rect x="14" y="4" width="7" height="5" rx="1.5" />
      <path d="M10 7h4" />
      <path d="M6.5 10v7H14" />
    </svg>
  );
}

export function PromptIcon({ size = 18, ...props }: IconProps) {
  return (
    <svg {...createSvgProps(size, props)}>
      <path d="M12 3l1.7 4.3L18 9l-4.3 1.7L12 15l-1.7-4.3L6 9l4.3-1.7L12 3z" />
      <path d="M5 17l.9 2.1L8 20l-2.1.9L5 23l-.9-2.1L2 20l2.1-.9L5 17z" />
    </svg>
  );
}

export function PlusIcon({ size = 16, ...props }: IconProps) {
  return (
    <svg {...createSvgProps(size, props)}>
      <path d="M12 5v14" />
      <path d="M5 12h14" />
    </svg>
  );
}

export function UndoIcon({ size = 16, ...props }: IconProps) {
  return (
    <svg {...createSvgProps(size, props)}>
      <path d="M9 14L4 9l5-5" />
      <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />
    </svg>
  );
}

export function RedoIcon({ size = 16, ...props }: IconProps) {
  return (
    <svg {...createSvgProps(size, props)}>
      <path d="M15 14l5-5-5-5" />
      <path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13" />
    </svg>
  );
}

export function ArrowLeftIcon({ size = 16, ...props }: IconProps) {
  return (
    <svg {...createSvgProps(size, props)}>
      <path d="M19 12H5" />
      <path d="M12 19l-7-7 7-7" />
    </svg>
  );
}

export function ArrowRightIcon({ size = 16, ...props }: IconProps) {
  return (
    <svg {...createSvgProps(size, props)}>
      <path d="M5 12h14" />
      <path d="M12 5l7 7-7 7" />
    </svg>
  );
}

export function CloseIcon({ size = 16, ...props }: IconProps) {
  return (
    <svg {...createSvgProps(size, props)}>
      <path d="M18 6L6 18" />
      <path d="M6 6l12 12" />
    </svg>
  );
}

export function BookOpenIcon({ size = 15, ...props }: IconProps) {
  return (
    <svg {...createSvgProps(size, props)}>
      <path d="M2 5.5A2.5 2.5 0 0 1 4.5 3H10a2 2 0 0 1 2 2v14a1.5 1.5 0 0 0-1.5-1.5H4.5A2.5 2.5 0 0 0 2 20V5.5z" />
      <path d="M22 5.5A2.5 2.5 0 0 0 19.5 3H14a2 2 0 0 0-2 2v14a1.5 1.5 0 0 1 1.5-1.5h6A2.5 2.5 0 0 1 22 20V5.5z" />
    </svg>
  );
}

export function PanelRightIcon({ size = 16, ...props }: IconProps) {
  return (
    <svg {...createSvgProps(size, props)}>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M15 4v16" />
    </svg>
  );
}

export function EditPencilIcon({ size = 14, ...props }: IconProps) {
  return (
    <svg {...createSvgProps(size, props)}>
      <path d="M17 3a2.8 2.8 0 0 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" />
    </svg>
  );
}

export function LayersIcon({ size = 14, ...props }: IconProps) {
  return (
    <svg {...createSvgProps(size, props)}>
      <path d="M12 2L2 7l10 5 10-5-10-5z" />
      <path d="M2 12l10 5 10-5" />
      <path d="M2 17l10 5 10-5" />
    </svg>
  );
}

export function ClockIcon({ size = 14, ...props }: IconProps) {
  return (
    <svg {...createSvgProps(size, props)}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}

export function CheckCircleIcon({ size = 15, ...props }: IconProps) {
  return (
    <svg {...createSvgProps(size, props)}>
      <circle cx="12" cy="12" r="9" />
      <path d="M9 12l2 2 4-4" />
    </svg>
  );
}

export function ZoomIcon({ size = 14, ...props }: IconProps) {
  return (
    <svg {...createSvgProps(size, props)}>
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-3.5-3.5" />
    </svg>
  );
}
