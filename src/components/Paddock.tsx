'use client';

import { useState, type FormEvent } from 'react';
import { ArrowUpRight, Check, Copy, Loader2, Radio, XCircle } from 'lucide-react';
import { Corners, Label, SectionHead, StartLights, Wordmark } from '@/components/primitives';
import { Standings } from '@/components/Standings';
import { cn, pad2 } from '@/lib/cn';
import { ARCHIVE_SIZE, EXAM_MODES } from '@/lib/modes';
import type { ExamMode, LeaderboardEntry } from '@/types/exam';

interface PaddockProps {
  userId: string | null;
  driverName: string;
  onDriverNameChange: (v: string) => void;
  savedProfile: { display_name: string; recovery_code: string } | null;
  errorMsg: string | null;
  startingMode: ExamMode | null;
  leaderboard: LeaderboardEntry[];
  onSaveDriver: (e: FormEvent) => void;
  onStartExam: (mode: ExamMode) => void;
}

const MAX_LAPS = 100;

export function Paddock({
  userId,
  driverName,
  onDriverNameChange,
  savedProfile,
  errorMsg,
  startingMode,
  leaderboard,
  onSaveDriver,
  onStartExam,
}: PaddockProps) {
  const [copied, setCopied] = useState(false);
  const nameTooShort = driverName.trim().length < 2;

  async function copyCode() {
    if (!savedProfile) return;
    try {
      await navigator.clipboard.writeText(savedProfile.recovery_code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard unavailable: the code stays visible for manual copy */
    }
  }

  return (
    <main className="min-h-screen bg-ink">
      {/* Top hairline */}
      <div className="flex h-[3px] w-full">
        <span className="w-24 bg-racing" />
        <span className="w-8 bg-gold" />
        <span className="flex-1 bg-line/60" />
      </div>

      <header className="sticky top-0 z-30 border-b border-line bg-ink/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 md:px-8">
          <Wordmark />
          <div className="flex items-center gap-5">
            <span className="hidden items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-fg-2 sm:flex">
              <Radio className="animate-blink h-3.5 w-3.5 text-racing-bright" aria-hidden />
              Live telemetry
            </span>
            <span className="border border-line px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-gold sm:text-[11px]">
              Soal FBS 2 &amp; HIS 2025
            </span>
          </div>
        </div>
      </header>

      {/* HERO */}
      <section className="relative overflow-hidden border-b border-line">
        <div aria-hidden className="bg-grid mask-fade-b pointer-events-none absolute inset-0" />
        <div className="relative mx-auto grid max-w-7xl gap-10 px-4 pb-14 pt-12 md:px-8 md:pb-20 md:pt-20 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-8">
            <div className="flex items-center gap-3">
              <span aria-hidden className="h-px w-10 bg-racing" />
              <Label>Semester 1 • Blok Fundamental Biomedical Sciences 2 &amp; HIS</Label>
            </div>
            <h1 className="mt-7 font-display text-[2.5rem] font-semibold uppercase leading-[0.98] tracking-tight text-fg sm:text-6xl lg:text-[4.75rem]">
              Uji presisi klinis
              <span className="block text-fg-2">secepat lap</span>
              <span className="block">
                kualifikasi<span className="text-racing">.</span>
              </span>
            </h1>
            <p className="mt-7 max-w-xl font-dense text-[15px] leading-relaxed text-fg-2 md:text-base">
              Latihan soal berbasis arsip resmi{' '}
              <span className="text-fg">SOAL FBS 2 &amp; HIS Tahun 2025 ({ARCHIVE_SIZE} Soal)</span>{' '}
              dengan evaluasi kunci jawaban instan, pembahasan pit-wall, dan peringkat global
              mahasiswa.
            </p>
          </div>

          {/* Grid status */}
          <aside className="lg:col-span-4 lg:self-end" aria-label="Status grid">
            <div className="relative border border-line bg-ink-2 p-5">
              <Corners />
              <div className="flex items-center justify-between">
                <Label>Grid status</Label>
                <Label tone={savedProfile ? 'light' : 'red'}>
                  {savedProfile ? 'Lights out' : 'Hold'}
                </Label>
              </div>
              <div className="mt-5">
                <StartLights ready={!!savedProfile} />
              </div>
              <p className="mt-5 font-mono text-[11px] uppercase leading-relaxed tracking-[0.14em] text-fg-2">
                {savedProfile ? 'Ready to race' : 'Register driver to start'}
              </p>
              <dl className="mt-5 grid grid-cols-2 gap-px border-t border-line pt-4">
                <div>
                  <dt>
                    <Label>Archive</Label>
                  </dt>
                  <dd className="mt-2 font-mono text-lg tabular-nums text-fg">{ARCHIVE_SIZE}</dd>
                </div>
                <div>
                  <dt>
                    <Label>Per correct</Label>
                  </dt>
                  <dd className="mt-2 font-mono text-lg tabular-nums text-fg">+100 PTS</dd>
                </div>
              </dl>
            </div>
          </aside>
        </div>
      </section>

      {/* BODY */}
      <div className="mx-auto max-w-7xl px-4 py-12 md:px-8 md:py-16">
        {errorMsg && (
          <div
            role="alert"
            className="mb-10 flex items-start gap-3 border border-bad/60 bg-bad/10 px-4 py-3.5 text-sm text-fg"
          >
            <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-bad" aria-hidden />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
          {/* 01 — Driver registration */}
          <section aria-labelledby="driver-title" className="lg:col-span-4">
            <div className="lg:sticky lg:top-24">
              <SectionHead index="01" label="Super License" title="Identitas Pembalap" />
              <h3 id="driver-title" className="sr-only">
                Registrasi pembalap
              </h3>

              <div className="relative mt-6 border border-line bg-ink-2 p-5">
                <Corners />
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Label>Driver</Label>
                    <p
                      className={cn(
                        'mt-2.5 truncate font-display text-xl font-semibold tracking-tight',
                        savedProfile ? 'text-fg' : 'text-fg-3'
                      )}
                    >
                      {savedProfile ? savedProfile.display_name : 'Belum terdaftar'}
                    </p>
                  </div>
                  <span
                    className={cn(
                      'shrink-0 border px-2 py-1 font-mono text-[10px] uppercase tracking-[0.14em]',
                      savedProfile ? 'border-ok/70 text-ok' : 'border-line text-fg-2'
                    )}
                  >
                    {savedProfile ? 'Active' : 'Pending'}
                  </span>
                </div>

                {savedProfile && (
                  <div className="mt-5 flex items-center justify-between gap-3 border-t border-line pt-4">
                    <div>
                      <Label>Recovery code</Label>
                      <p className="mt-2.5 select-all font-mono text-base font-medium tracking-[0.08em] text-gold">
                        {savedProfile.recovery_code}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={copyCode}
                      className="btn btn-secondary !min-h-9 !px-3"
                      aria-label="Salin recovery code"
                    >
                      {copied ? (
                        <Check className="h-3.5 w-3.5" aria-hidden />
                      ) : (
                        <Copy className="h-3.5 w-3.5" aria-hidden />
                      )}
                      <span aria-live="polite">{copied ? 'Tersalin' : 'Salin'}</span>
                    </button>
                  </div>
                )}

                <form onSubmit={onSaveDriver} className="mt-5 border-t border-line pt-5">
                  <label htmlFor="driver-name">
                    <Label>Nama di klasemen</Label>
                  </label>
                  <input
                    id="driver-name"
                    type="text"
                    autoComplete="off"
                    placeholder="Nama lengkap atau panggilanmu"
                    value={driverName}
                    onChange={(e) => onDriverNameChange(e.target.value)}
                    maxLength={40}
                    className="field mt-3"
                  />
                  <div className="mt-2 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-fg-2">
                    <span>{nameTooShort && driverName.length > 0 ? 'Minimal 2 karakter' : ' '}</span>
                    <span className="tabular-nums">{driverName.length}/40</span>
                  </div>
                  <button
                    type="submit"
                    disabled={nameTooShort || !userId}
                    className="btn btn-light mt-4 w-full"
                  >
                    {savedProfile ? 'Update Driver' : 'Kunci Identitas'}
                  </button>
                </form>
              </div>
            </div>
          </section>

          {/* 02 — Race formats */}
          <section aria-labelledby="modes-title" className="lg:col-span-8">
            <SectionHead
              index="02"
              label="Select format"
              title="Pilih Format Balapan"
              aside={
                <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-gold">
                  +100 PTS / jawaban benar
                </span>
              }
            />
            <h3 id="modes-title" className="sr-only">
              Format ujian
            </h3>

            <ul className="mt-2 divide-y divide-line border-b border-line">
              {EXAM_MODES.map((m, i) => {
                const loading = startingMode === m.id;
                const widthPct = m.laps === null ? 100 : Math.round((m.laps / MAX_LAPS) * 100);
                return (
                  <li key={m.id}>
                    <button
                      type="button"
                      disabled={startingMode !== null}
                      onClick={() => onStartExam(m.id)}
                      aria-label={`${m.title}, ${m.countLabel}. Mulai sesi`}
                      className="group relative grid w-full cursor-pointer grid-cols-[auto_1fr_auto] items-center gap-x-4 gap-y-3 px-2 py-5 text-left transition-colors hover:bg-ink-2 disabled:cursor-wait disabled:opacity-60 sm:gap-x-6 sm:px-4 sm:py-6"
                    >
                      <span
                        aria-hidden
                        className="absolute inset-y-0 left-0 w-[2px] origin-top scale-y-0 bg-racing transition-transform duration-200 group-hover:scale-y-100 group-focus-visible:scale-y-100"
                      />
                      <span className="self-start pt-1 font-mono text-sm tabular-nums text-fg-3 transition-colors group-hover:text-racing-bright">
                        {pad2(i + 1)}
                      </span>

                      <span className="min-w-0">
                        <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                          <span className="font-display text-lg font-semibold uppercase tracking-tight text-fg sm:text-xl">
                            {m.title}
                          </span>
                          <span className="border border-line px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-fg-2">
                            {m.code}
                          </span>
                        </span>
                        <span className="mt-1.5 block font-dense text-[13px] leading-relaxed text-fg-2">
                          {m.subtitle}
                        </span>
                        <span aria-hidden className="mt-4 block h-[3px] max-w-xs bg-line/70">
                          <span
                            className="block h-full bg-fg-3 transition-colors group-hover:bg-racing"
                            style={{ width: `${widthPct}%` }}
                          />
                        </span>
                      </span>

                      <span className="flex flex-col items-end gap-2 text-right">
                        <span className="font-mono text-base font-medium tabular-nums text-fg sm:text-lg">
                          {m.countLabel}
                        </span>
                        <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-fg-2 transition-colors group-hover:text-gold">
                          {loading ? (
                            <>
                              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
                              Loading grid
                            </>
                          ) : (
                            <>
                              Start
                              <ArrowUpRight
                                className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                                aria-hidden
                              />
                            </>
                          )}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
            {!savedProfile && (
              <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.14em] text-fg-2">
                Kunci identitas pembalap terlebih dahulu sebelum memulai sesi.
              </p>
            )}
          </section>
        </div>

        <div className="mt-16 md:mt-20">
          <Standings entries={leaderboard} currentUserId={userId} />
        </div>
      </div>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-6 md:px-8">
          <Label>ELANDALUSIA • Medical Examination Telemetry</Label>
          <Label>Archive SOAL FBS 2 &amp; HIS 2025</Label>
        </div>
      </footer>
    </main>
  );
}
