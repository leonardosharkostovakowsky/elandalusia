'use client';

import { X } from 'lucide-react';
import { Dialog } from '@/components/Dialog';
import { Label } from '@/components/primitives';

export function ImageLightbox({
  src,
  alt,
  caption,
  onClose,
}: {
  src: string | null;
  alt: string;
  caption?: string;
  onClose: () => void;
}) {
  return (
    <Dialog
      open={!!src}
      onClose={onClose}
      labelledBy="lightbox-title"
      className="relative flex max-h-full w-full max-w-5xl flex-col border border-line bg-ink-2"
    >
      <div className="flex items-center justify-between gap-4 border-b border-line px-4 py-3">
        <h2 id="lightbox-title">
          <Label>{caption || 'Figure'}</Label>
        </h2>
        <button type="button" data-autofocus onClick={onClose} className="btn btn-secondary !min-h-9 !px-3">
          <X className="h-3.5 w-3.5" aria-hidden /> Tutup
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-auto bg-ink p-3">
        {src && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src} alt={alt} className="mx-auto max-h-[75vh] w-auto max-w-full object-contain" />
        )}
      </div>
    </Dialog>
  );
}
