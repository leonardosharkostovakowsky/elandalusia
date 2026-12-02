'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, ChevronRight, Expand, Flag, LogOut, Radio, X } from 'lucide-react';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { ImageLightbox } from '@/components/ImageLightbox';
import { Corners, Label, Readout, Wordmark } from '@/components/primitives';
import { cn, fmtNum, pad2 } from '@/lib/cn';
import type { AnswerEvaluation, ExamSession, PublicQuestion } from '@/types/exam';

interface CockpitProps {
  session: ExamSession;
  questions: PublicQuestion[];
  index: number;
  selected: string | null;
  evaluation: AnswerEvaluation | null;
  submitting: boolean;
  streak: number;
  errorMsg: string | null;
  confirmEndOpen: boolean;
  endingEarly: boolean;
  onSelect: (optionId: string) => void;
  onNext: () => void;
  onRequestEnd: () => void;
  onCancelEnd: () => void;
  onConfirmEnd: () => void;
}

export function Cockpit({
  session,
  questions,
  index,
  selected,
  evaluation,
  submitting,
  streak,
  errorMsg,
  confirmEndOpen,
  endingEarly,
  onSelect,
  onNext,
  onRequestEnd,
  onCancelEnd,
  onConfirmEnd,
}: CockpitProps) {
  const q = questions[index];
  const total = questions.length;
  const isLast = index + 1 >= total;
  const progressPct = Math.round(((index + (evaluation ? 1 : 0)) / total) * 100);
  const completedLaps = session.correct_answers + session.incorrect_answers;
  const [lightbox, setLightbox] = useState<{ src: string; alt: string; caption: string } | null>(null);
  const debriefRef = useRef<HTMLElement>(null);

  // Reset scroll position on each new lap.
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [index]);

  // On stacked layouts, bring the debrief into view once an answer is evaluated.
  useEffect(() => {
    if (!evaluation) return;
    if (!window.matchMedia('(max-width: 1023px)').matches) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    debriefRef.current?.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' });
  }, [evaluation]);

  // Keyboard: A–E lock an answer, Enter / → advances after evaluation.
  useEffect(() => {
    if (!q) return;
    function onKey(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey || confirmEndOpen || lightbox) return;
      const target = e.target as HTMLElement | null;
      if (target && target.closest('input,textarea,select,button,a,[role="dialog"]')) return;
      if (!evaluation) {
        const letter = e.key.toUpperCase();
        if (!submitting && q.options.some((o) => o.id === letter)) {
          e.preventDefault();
          onSelect(letter);
        }
      } else if (e.key === 'Enter' || e.key === 'ArrowRight') {
        e.preventDefault();
        onNext();
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [q, evaluation, submitting, confirmEndOpen, lightbox, onSelect, onNext]);

  if (!q) return null;

  const nextButton = (
    <button type="button" onClick={onNext} className="btn btn-primary w-full sm:w-auto">
      {isLast ? (
        <>
          Finis &amp; Lihat Klasemen <Flag className="h-4 w-4" aria-hidden />
        </>
      ) : (
        <>
          Lanjut ke Lap Berikutnya <ChevronRight className="h-4 w-4" aria-hidden />
        </>
      )}
    </button>
  );

  return (
    <main className="min-h-screen bg-ink">
      <ConfirmDialog
        open={confirmEndOpen}
        eyebrow="Box this lap • Retire session"
        title="Akhiri Sesi Sekarang?"
        cancelLabel="Lanjut Balapan"
        confirmLabel="Ya, End Session"
        busyLabel="Menyimpan..."
        busy={endingEarly}
        onCancel={onCancelEnd}
        onConfirm={onConfirmEnd}
      >
        Kamu telah menyelesaikan{' '}
        <strong className="font-medium text-fg">
          {completedLaps} dari {total} lap
        </strong>{' '}
        dengan skor sementara{' '}
        <strong className="font-mono font-medium text-racing-bright">{session.total_score} PTS</strong>.
        Sesi akan langsung ditutup dan klasemen akhirmu akan disimpan.
      </ConfirmDialog>

      <ImageLightbox
        src={lightbox?.src ?? null}
        alt={lightbox?.alt ?? ''}
        caption={lightbox?.caption}
        onClose={() => setLightbox(null)}
      />

      {/* HUD */}
      <div className="sticky top-0 z-30 border-b border-line bg-ink-2/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3 md:gap-8 md:px-8">
          <div className="hidden lg:block">
            <Wordmark sub={false} />
          </div>
          <div className="lg:ml-2 lg:border-l lg:border-line lg:pl-8">
            <Label>Lap</Label>
            <div className="mt-2 font-mono text-xl font-medium tabular-nums leading-none text-fg">
              {pad2(index + 1)}
              <span className="text-fg-2"> / {pad2(total)}</span>
            </div>
          </div>

          <dl className="ml-auto flex items-center gap-5 md:gap-8">
            <div>
              <dt>
                <Label>Pts</Label>
              </dt>
              <dd className="mt-2 font-mono text-xl font-medium tabular-nums leading-none text-racing-bright">
                {session.total_score}
              </dd>
            </div>
            <div>
              <dt>
                <Label>Acc</Label>
              </dt>
              <dd className="mt-2 font-mono text-xl font-medium tabular-nums leading-none text-fg">
                {fmtNum(session.accuracy)}
                <span className="text-sm text-fg-2">%</span>
              </dd>
            </div>
            <div className={cn(streak >= 2 ? 'block' : 'hidden sm:block')}>
              <dt>
                <Label tone={streak >= 2 ? 'gold' : 'muted'}>{streak >= 2 ? 'DRS' : 'Streak'}</Label>
              </dt>
              <dd
                className={cn(
                  'mt-2 font-mono text-xl font-medium tabular-nums leading-none',
                  streak >= 2 ? 'text-gold' : 'text-fg-2'
                )}
              >
                {streak}x
              </dd>
            </div>
          </dl>

          <button
            type="button"
            onClick={onRequestEnd}
            disabled={endingEarly}
            title="Akhiri sesi dan lihat hasil kapan saja"
            aria-label="End session"
            className="btn btn-secondary !min-h-10 !px-3 sm:!px-4"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden />
            <span className="hidden sm:inline">End session</span>
          </button>
        </div>

        <div
          role="progressbar"
          aria-label="Progres ujian"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progressPct}
          className="relative h-[3px] bg-line/60"
        >
          <div className="h-full bg-racing transition-[width] duration-300" style={{ width: `${progressPct}%` }} />
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 pb-16 pt-8 md:px-8 md:pt-12">
        {errorMsg && (
          <div role="alert" className="mb-6 border border-bad/60 bg-bad/10 px-4 py-3 text-sm text-fg">
            {errorMsg}
          </div>
        )}

        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-12">
          {/* QUESTION */}
          <section aria-labelledby="question-text" className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <span className="border border-line px-2 py-1 font-mono text-[11px] tracking-[0.1em] text-fg-2">
                ID {q.id}
              </span>
              <Label>
                {q.source_section} • Hal. {q.source_page}
              </Label>
              <Label className="ml-auto hidden sm:inline">Single-lock</Label>
            </div>
            <p className="mt-2 font-dense text-[11px] text-fg-3">{q.source_document}</p>

            <h1
              id="question-text"
              className="mt-6 whitespace-pre-line font-display text-[1.375rem] font-medium leading-snug tracking-tight text-fg md:text-[1.75rem] md:leading-[1.35]"
            >
              {q.question_text}
            </h1>

            {q.images && q.images.length > 0 && (
              <div className="mt-7 space-y-4">
                {q.images.map((img, i) => {
                  const alt = img.description || `Ilustrasi ${q.id}`;
                  const caption = img.description
                    ? `${img.description} (Hal. ${img.original_page})`
                    : `Fig. ${pad2(i + 1)} (Hal. ${img.original_page})`;
                  return (
                    <figure key={img.id} className="border border-line bg-ink-2">
                      <button
                        type="button"
                        onClick={() => setLightbox({ src: img.image_url, alt, caption })}
                        aria-label={`Perbesar gambar: ${alt}`}
                        className="group relative block w-full cursor-zoom-in p-3"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={img.image_url}
                          alt={alt}
                          className="mx-auto max-h-80 w-auto max-w-full object-contain"
                        />
                        <span className="pointer-events-none absolute right-3 top-3 flex items-center gap-1.5 border border-line bg-ink/90 px-2 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-fg-2 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                          <Expand className="h-3 w-3" aria-hidden /> Perbesar
                        </span>
                      </button>
                      <figcaption className="border-t border-line px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.12em] text-fg-2">
                        Fig. {pad2(i + 1)} — {caption}
                      </figcaption>
                    </figure>
                  );
                })}
              </div>
            )}

            {/* OPTIONS */}
            <div role="group" aria-label="Pilihan jawaban" className="mt-8 space-y-2.5">
              {q.options.map((opt) => {
                const isSelected = selected === opt.id;
                const isCorrectOption = evaluation?.correct_answer === opt.id;
                const isWrongPick = !!evaluation && isSelected && !evaluation.is_correct;
                const pending = isSelected && !evaluation;
                const dim = !!evaluation && !isCorrectOption && !isWrongPick;

                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={!!evaluation || submitting}
                    onClick={() => onSelect(opt.id)}
                    aria-pressed={isSelected}
                    className={cn(
                      'group flex min-h-[3.5rem] w-full items-stretch border text-left transition-colors',
                      'enabled:cursor-pointer disabled:cursor-default',
                      !evaluation && !pending && 'border-line bg-ink-2 enabled:hover:border-fg-3 enabled:hover:bg-ink-3',
                      pending && 'border-racing bg-ink-3',
                      isCorrectOption && 'border-ok bg-ok/10',
                      isWrongPick && 'border-bad bg-bad/10',
                      dim && 'border-line/50 bg-ink opacity-50'
                    )}
                  >
                    <span
                      className={cn(
                        'flex w-12 shrink-0 items-center justify-center border-r font-mono text-sm font-semibold transition-colors sm:w-14',
                        !evaluation && !pending && 'border-line text-fg-2 group-enabled:group-hover:text-fg',
                        pending && 'border-racing bg-racing text-white',
                        isCorrectOption && 'border-ok/60 bg-ok/25 text-fg',
                        isWrongPick && 'border-bad/60 bg-bad/25 text-fg',
                        dim && 'border-line/50 text-fg-3'
                      )}
                    >
                      {opt.id}
                    </span>
                    <span className="flex-1 px-4 py-3.5 font-sans text-[15px] leading-snug text-fg md:text-base">
                      {opt.text}
                    </span>
                    {(isCorrectOption || isWrongPick) && (
                      <span className="flex items-center pr-4" aria-hidden>
                        {isCorrectOption ? (
                          <Check className="h-4 w-4 text-ok" />
                        ) : (
                          <X className="h-4 w-4 text-bad" />
                        )}
                      </span>
                    )}
                    {isCorrectOption && <span className="sr-only">Jawaban benar</span>}
                    {isWrongPick && <span className="sr-only">Jawaban kamu salah</span>}
                  </button>
                );
              })}
            </div>
            <p className="mt-4 hidden font-mono text-[10px] uppercase tracking-[0.14em] text-fg-3 lg:block">
              Tombol A–E mengunci jawaban • Enter lanjut
            </p>
          </section>

          {/* PIT WALL */}
          <aside
            ref={debriefRef}
            aria-label="Pit Wall debrief"
            className="scroll-mt-28 lg:sticky lg:top-28 lg:max-h-[calc(100vh-8rem)] lg:self-start lg:overflow-y-auto"
          >
            <div className="relative border border-line bg-ink-2">
              <Corners />
              <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
                <span className="flex items-center gap-2">
                  <Radio className="h-3.5 w-3.5 text-racing-bright" aria-hidden />
                  <Label tone="light">Pit Wall</Label>
                </span>
                <Label>Technical debrief</Label>
              </div>

              <div role="status" aria-live="polite" className="px-5 py-5">
                {!evaluation ? (
                  <div>
                    <p className="font-display text-lg font-medium tracking-tight text-fg-2">
                      {submitting ? 'Mengunci jawaban…' : 'Menunggu input pembalap'}
                    </p>
                    <p className="mt-2 font-dense text-[13px] leading-relaxed text-fg-2">
                      Pilih satu jawaban. Setelah dikunci, kunci jawaban dan pembahasan akan muncul di sini.
                    </p>
                  </div>
                ) : (
                  <div className="animate-rise">
                    <div
                      className={cn(
                        'flex items-start gap-3 border-l-2 pl-3.5',
                        evaluation.is_correct ? 'border-ok' : 'border-bad'
                      )}
                    >
                      <div>
                        <Label tone={evaluation.is_correct ? 'light' : 'red'}>
                          {evaluation.is_correct ? 'Purple sector' : 'Yellow flag'}
                        </Label>
                        <p className="mt-2 font-display text-lg font-semibold leading-tight tracking-tight text-fg">
                          {evaluation.is_correct
                            ? `Jawaban Benar (+${evaluation.points_earned} PTS)`
                            : `Kunci Jawaban: ${evaluation.correct_answer}`}
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 border-t border-line pt-4">
                      <Label>Pembahasan</Label>
                      <p className="mt-3 whitespace-pre-line font-dense text-sm leading-relaxed text-fg">
                        {evaluation.explanation}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <dl className="grid grid-cols-3 border-t border-line">
                <div className="px-5 py-4">
                  <Readout label="Benar" value={session.correct_answers} size="sm" tone="ok" />
                </div>
                <div className="border-l border-line px-5 py-4">
                  <Readout label="Salah" value={session.incorrect_answers} size="sm" />
                </div>
                <div className="border-l border-line px-5 py-4">
                  <Readout label="Streak" value={`${streak}x`} size="sm" tone={streak >= 2 ? 'gold' : 'light'} />
                </div>
              </dl>

              {evaluation && (
                <div className="flex flex-col gap-2.5 border-t border-line p-5">
                  {nextButton}
                  {!isLast && (
                    <button type="button" onClick={onRequestEnd} className="btn btn-ghost w-full">
                      <LogOut className="h-3.5 w-3.5" aria-hidden /> End session &amp; lihat hasil
                    </button>
                  )}
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
