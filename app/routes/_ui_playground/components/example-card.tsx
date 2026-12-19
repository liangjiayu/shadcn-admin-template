import type { ReactNode } from 'react';

type ExampleCardProps = {
  title: string;
  description?: string;
  children: ReactNode;
};

export function ExampleCard({ title, description, children }: ExampleCardProps) {
  return (
    <div className="min-w-0 space-y-4 rounded-2xl border border-border/70 bg-card p-6 text-sm">
      <div>
        <div className="mb-0.5 text-base font-semibold">{title}</div>
        {description && (
          <div className="text-sm leading-6 text-muted-foreground">{description}</div>
        )}
      </div>
      <div>{children}</div>
    </div>
  );
}
