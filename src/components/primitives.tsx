import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

type Tone = 'muted' | 'red' | 'gold' | 'light';

/** Small uppercase technical label. */
export function Label({
  children,
  tone = 'muted',
  className,
}: {
  children: ReactNode;
  tone?: Tone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'font-mono text-[11px] uppercase leading-none tracking-[0.16em]',
        tone === 'muted' && 'text-fg-2',
        tone === 'red' && 'text-racing-bright',
        tone === 'gold' && 'text-gold',
        tone === 'light' && 'text-fg',
        className
      )}
    >
      {children}
    </span>
  );
}

/** Registration-mark corners for primary panels. Parent must be `relative`. */
export function Corners({ className }: { className?: string }) {
  const base = 'pointer-events-none absolute h-2.5 w-2.5 border-gold/70';
  return (
    <span aria-hidden className={className}>
      <span className={cn(base, '-left-px -top-px border-l border-t')} />
      <span className={cn(base, '-right-px -top-px border-r border-t')} />
      <span className={cn(base, '-bottom-px -left-px border-b border-l')} />
      <span className={cn(base, '-bottom-px -right-px border-b border-r')} />
    </span>
  );
}

/** Numbered section header with a hairline rule. */
export function SectionHead({
  index,
  label,
  title,
  aside,
}: {
  index: string;
  label: string;
  title: string;
  aside?: ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3 border-b border-line pb-4">
      <div>
        <div className="flex items-center gap-3">
          <span className="font-mono text-[11px] tracking-[0.16em] text-racing-bright">{index}</span>
          <span aria-hidden className="h-px w-6 bg-line" />
          <Label>{label}</Label>
        </div>
        <h2 className="mt-3 font-display text-2xl font-semibold uppercase tracking-tight text-fg md:text-[1.75rem]">
          {title}
        </h2>
      </div>
      {aside}
    </header>
  );
}

/** Original ELANDALUSIA monogram + wordmark (no third-party branding). */
export function Wordmark({ sub = true }: { sub?: boolean }) {
  return (
    <div className="flex items-center gap-3.5">
      <div
        aria-hidden
        className="relative flex h-9 w-9 items-center justify-center border border-line bg-ink-2"
      >
        <span className="font-display text-[15px] font-bold tracking-tight text-fg">EL</span>
        <span className="absolute -bottom-px left-0 h-[2px] w-4 bg-racing" />
      </div>
      <div className="leading-none">
        <div className="font-display text-[15px] font-semibold tracking-[0.28em] text-fg">
          ELANDALUSIA
        </div>
        {sub && (
          <div className="mt-1.5 hidden font-mono text-[10px] uppercase tracking-[0.18em] text-fg-2 sm:block">
            Medical Examination Telemetry
          </div>
        )}
      </div>
    </div>
  );
}

/** Five start lights. `ready` = lights out and go (green); otherwise red hold. */
export function StartLights({ ready, size = 'md' }: { ready: boolean; size?: 'sm' | 'md' }) {
  return (
    <div className="flex gap-2" aria-hidden>
      {[0, 1, 2, 3, 4].map((i) => (
        <span
          key={i}
          className={cn(
            'rounded-full border transition-colors duration-300',
            size === 'md' ? 'h-4 w-4' : 'h-2.5 w-2.5',
            ready
              ? 'border-ok bg-ok shadow-[0_0_12px_-2px_rgba(35,134,83,0.8)]'
              : 'border-racing bg-racing shadow-[0_0_12px_-2px_rgba(225,6,19,0.7)]'
          )}
        />
      ))}
    </div>
  );
}

export function Readout({
  label,
  value,
  unit,
  tone = 'light',
  align = 'left',
  size = 'md',
}: {
  label: string;
  value: ReactNode;
  unit?: string;
  tone?: 'light' | 'red' | 'gold' | 'ok';
  align?: 'left' | 'right';
  size?: 'sm' | 'md' | 'xl';
}) {
  return (
    <div className={cn('min-w-0', align === 'right' && 'text-right')}>
      <Label>{label}</Label>
      <div
        className={cn(
          'mt-2 font-mono font-medium tabular-nums leading-none',
          size === 'sm' && 'text-base',
          size === 'md' && 'text-xl',
          size === 'xl' && 'text-5xl md:text-6xl',
          tone === 'light' && 'text-fg',
          tone === 'red' && 'text-racing-bright',
          tone === 'gold' && 'text-gold',
          tone === 'ok' && 'text-ok'
        )}
      >
        {value}
        {unit && <span className="ml-1 text-[0.5em] text-fg-2">{unit}</span>}
      </div>
    </div>
  );
}
