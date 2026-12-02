'use client';

import type { ReactNode } from 'react';
import { AlertTriangle } from 'lucide-react';
import { Dialog } from '@/components/Dialog';
import { Corners, Label } from '@/components/primitives';

export function ConfirmDialog({
  open,
  eyebrow,
  title,
  children,
  cancelLabel,
  confirmLabel,
  busyLabel,
  busy = false,
  onCancel,
  onConfirm,
}: {
  open: boolean;
  eyebrow: string;
  title: string;
  children: ReactNode;
  cancelLabel: string;
  confirmLabel: string;
  busyLabel?: string;
  busy?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <Dialog
      open={open}
      onClose={onCancel}
      labelledBy="confirm-title"
      className="relative w-full max-w-md border border-line bg-ink-3 p-6 md:p-7"
    >
      <Corners />
      <div className="flex items-start gap-3.5">
        <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center border border-racing/50 text-racing-bright">
          <AlertTriangle className="h-4 w-4" aria-hidden />
        </span>
        <div>
          <Label tone="red">{eyebrow}</Label>
          <h2
            id="confirm-title"
            className="mt-2.5 font-display text-xl font-semibold uppercase tracking-tight"
          >
            {title}
          </h2>
        </div>
      </div>

      <div className="mt-5 text-sm leading-relaxed text-fg-2">{children}</div>

      <div className="mt-7 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
        <button type="button" data-autofocus onClick={onCancel} className="btn btn-secondary">
          {cancelLabel}
        </button>
        <button type="button" onClick={onConfirm} disabled={busy} className="btn btn-primary">
          {busy && busyLabel ? busyLabel : confirmLabel}
        </button>
      </div>
    </Dialog>
  );
}
