import type { ReactNode } from 'react';

type BadgeTone = 'neutral' | 'accent';

interface BadgeProps {
  tone?: BadgeTone;
  className?: string;
  children: ReactNode;
}

export function Badge({ tone = 'neutral', className = '', children }: BadgeProps) {
  const classes = ['ip-badge', `ip-badge--${tone}`, className].filter(Boolean).join(' ');
  return <span className={classes}>{children}</span>;
}
