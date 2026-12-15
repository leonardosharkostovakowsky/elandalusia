'use client';

import { useState, type FormEvent } from 'react';
import { ArrowUpRight, Check, Copy, Loader2, Radio, XCircle } from 'lucide-react';
import { Corners, Label, SectionHead, StartLights } from '@/components/primitives';
import { Standings } from '@/components/Standings';
import { cn, pad2 } from '@/lib/cn';
import { EXAM_MODES } from '@/lib/modes';
import type { ExamMode, LeaderboardEntry } from '@/types/exam';

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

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

const MAX_LAPS = 73;
const CURRENT_ARCHIVE_SIZE = 73;

const TOP_FOUNDERS = [
  {
    title: 'Lord Yang Mulia Maharaja Paduka',
    name: 'ILHAM RAMADHAN',
    uppercase: true,
    role: 'Founder • Lead Architect',
    image: '/images/Ilham_Ferrari.jpeg',
    imgClass: 'object-top group-hover:scale-[1.045]',
    instagram: 'https://instagram.com/iaamramadhan',
    handle: '@iaamramadhan',
  },
  {
    title: 'King il Predestinato',
    name: 'EL FAROUQ',
    uppercase: true,
    role: 'Founder • Operations',
    image: '/images/Farouq_Ferrari.jpeg',
    imgClass: 'object-top translate-y-6 scale-[1.06] group-hover:scale-[1.105]',
    instagram: 'https://instagram.com/elvarouq',
    handle: '@elvarouq',
  },
  {
    title: 'Supreme Emperor',
    name: 'NASYWAN AJMALY',
    uppercase: true,
    role: 'Founder • Technical Dev',
    image: '/images/Nasywan_Ferrari.jpeg',
    imgClass: 'object-top group-hover:scale-[1.045]',
    instagram: 'https://www.instagram.com/nasywan_haratnanbungas/',
    handle: '@nasywan_haratnanbungas',
  },
];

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
      /* clipboard unavailable */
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

      {/* Ferrari-style Top Navigation Bar with Centered Emblem */}
      <header className="sticky top-0 z-30 border-b border-line bg-black/95 backdrop-blur-sm">
        <div className="mx-auto grid max-w-7xl grid-cols-3 items-center px-4 py-2.5 md:px-8">
          {/* Left: Brand Title */}
          <div className="flex items-center gap-3">
            <span className="h-4 w-[2px] bg-racing" aria-hidden />
            <div>
              <span className="block font-display text-sm font-bold tracking-[0.18em] text-fg sm:text-base">
                ELANDALUSIA
              </span>
              <span className="hidden font-mono text-[9px] uppercase tracking-[0.2em] text-fg-2 sm:block">
                Scuderia Medica
              </span>
            </div>
          </div>

          {/* Center: Asclepius Logo */}
          <div className="flex justify-center">
            <div className="flex items-center justify-center overflow-hidden rounded-sm px-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/logonih.jpeg"
                alt="ELANDALUSIA Logo"
                className="h-11 w-auto object-contain sm:h-12"
              />
            </div>
          </div>

          {/* Right: Telemetry & Archive Badge */}
          <div className="flex items-center justify-end gap-4">
            <span className="hidden items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-fg-2 md:flex">
              <Radio className="animate-blink h-3.5 w-3.5 text-racing-bright" aria-hidden />
              Live telemetry
            </span>
            <span className="border border-line px-2 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-gold sm:px-2.5 sm:py-1.5 sm:text-[11px]">
              FBS 2 • 2026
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
              <Label>Semester 1 • Blok Fundamental Biomedical Sciences 2</Label>
            </div>
            <h1 className="mt-7 font-display text-[2.5rem] font-semibold uppercase leading-[0.98] tracking-tight text-fg sm:text-6xl lg:text-[4.75rem]">
              Uji presisi klinis
              <span className="block text-fg-2">secepat lap</span>
              <span className="block">
                kualifikasi<span className="text-racing">.</span>
              </span>
            </h1>
            <p className="mt-7 max-w-xl font-dense text-[15px] leading-relaxed text-fg-2 md:text-base">
              Latihan soal berbasis arsip{' '}
              <span className="text-fg">Rekap SOAL FBS 2 Tahun 2026 ({CURRENT_ARCHIVE_SIZE} Soal)</span>{' '}
              dengan opsi acak otomatis, evaluasi kunci jawaban instan, pembahasan pit-wall, dan
              peringkat balapan mahasiswa.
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
                  <dd className="mt-2 font-mono text-lg tabular-nums text-fg">
                    {CURRENT_ARCHIVE_SIZE}
                  </dd>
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
                const displayLaps =
                  m.laps === null ? CURRENT_ARCHIVE_SIZE : Math.min(m.laps, CURRENT_ARCHIVE_SIZE);
                const widthPct = Math.round((displayLaps / MAX_LAPS) * 100);
                const countText =
                  m.laps === null
                    ? `${CURRENT_ARCHIVE_SIZE} Laps`
                    : `${displayLaps} Laps`;

                return (
                  <li key={m.id}>
                    <button
                      type="button"
                      disabled={startingMode !== null}
                      onClick={() => onStartExam(m.id)}
                      aria-label={`${m.title}, ${countText}. Mulai sesi`}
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
                          {countText}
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

        {/* 03 — World Standings (Per Session Run) */}
        <div className="mt-16 md:mt-20">
          <Standings entries={leaderboard} currentUserId={userId} />
        </div>

        {/* 04 — FOUNDERS (3-Column Horizontal Lineup) */}
        <section aria-labelledby="founders-title" className="mt-20 md:mt-24">
          <SectionHead
            index="04"
            label="Scuderia Lineup"
            title="Founders"
            aside={
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-fg-2">
                Founding Team
              </span>
            }
          />
          <h3 id="founders-title" className="sr-only">
            Founders
          </h3>

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
            {TOP_FOUNDERS.map((founder) => (
              <article
                key={founder.name}
                className="group relative aspect-[3/4] overflow-hidden border border-line bg-[#180507]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={founder.image}
                  alt={founder.name}
                  className={cn(
                    'h-full w-full object-cover transition-transform duration-[1400ms] ease-out',
                    founder.imgClass
                  )}
                />
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-transparent"
                />
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#2b0508]/60 via-transparent to-transparent"
                />
                <div className="absolute inset-x-0 bottom-0 flex flex-col justify-end p-5 sm:p-6">
                  <p className="font-sans text-xs font-semibold tracking-wide text-fg/95 drop-shadow sm:text-sm">
                    {founder.title}
                  </p>
                  <h4
                    className={cn(
                      'mt-1 font-display text-2xl font-bold leading-none tracking-tight text-white drop-shadow sm:text-[1.75rem]',
                      founder.uppercase && 'uppercase'
                    )}
                  >
                    {founder.name}
                  </h4>
                  <div className="mt-3 flex flex-wrap items-center gap-2.5">
                    <span className="border border-white/25 bg-black/45 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.16em] text-fg-2 backdrop-blur-xs">
                      {founder.role}
                    </span>
                    {founder.instagram && (
                      <a
                        href={founder.instagram}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.14em] text-gold transition-colors hover:text-white"
                      >
                        {founder.handle} <ArrowUpRight className="h-3 w-3" aria-hidden />
                      </a>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>

      {/* EDITORIAL FOOTER (Heritage Twin style adapted for ELANDALUSIA) */}
      <footer className="relative overflow-hidden border-t border-line bg-black">
        <div aria-hidden className="bg-grid pointer-events-none absolute inset-0 opacity-60" />
        <div className="relative mx-auto max-w-7xl px-4 py-12 md:px-8 md:py-16">
          <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
            {/* Left column: Emblem, Description, Creator & Instagram */}
            <div className="max-w-lg">
              <div className="flex items-center gap-3.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/logonih.jpeg"
                  alt="ELANDALUSIA Emblem"
                  className="h-12 w-auto object-contain"
                />
                <div>
                  <span className="block font-display text-lg font-bold tracking-[0.12em] text-fg">
                    ELANDALUSIA
                  </span>
                  <span className="font-mono text-[11px] text-fg-2">v2.1.1</span>
                </div>
              </div>

              <p className="mt-5 font-dense text-sm leading-relaxed text-fg-2">
                ELANDALUSIA menghadirkan platform simulasi ujian medis interaktif dengan telemetri
                performa secara real-time untuk membantu mahasiswa kedokteran menguji ketepatan
                analisis klinis secara cepat dan terukur.
              </p>

              <div className="mt-6">
                <p className="font-sans text-xs font-semibold text-fg">
                  Dikembangkan oleh Muhammad Ilham Ramadhan
                </p>
                <a
                  href="https://instagram.com/iaamramadhan"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-2 rounded-full bg-racing px-5 py-2.5 font-sans text-xs font-semibold text-white transition-colors hover:bg-racing-bright"
                >
                  <InstagramIcon className="h-4 w-4" aria-hidden />
                  <span>@iaamramadhan</span>
                </a>
              </div>
            </div>

            {/* Right column: Navigation & Social */}
            <div className="flex flex-col gap-8 sm:flex-row sm:gap-16">
              <div>
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-fg">
                  Tentang ELANDALUSIA
                </p>
                <ul className="mt-3.5 space-y-2.5 font-dense text-sm text-fg-2">
                  <li>
                    <a href="#driver-title" className="transition-colors hover:text-fg">
                      Registrasi Pembalap
                    </a>
                  </li>
                  <li>
                    <a href="#modes-title" className="transition-colors hover:text-fg">
                      Format Simulasi
                    </a>
                  </li>
                  <li>
                    <a href="#standings-title" className="transition-colors hover:text-fg">
                      World Standings
                    </a>
                  </li>
                  <li>
                    <a href="#founders-title" className="transition-colors hover:text-fg">
                      Founders
                    </a>
                  </li>
                </ul>
              </div>

              <div>
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-fg">
                  Terhubung Dengan Kami!
                </p>
                <div className="mt-3.5 flex items-center gap-3">
                  <a
                    href="https://instagram.com/iaamramadhan"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Instagram Muhammad Ilham Ramadhan"
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-fg text-ink transition-transform hover:scale-105 hover:bg-gold"
                  >
                    <InstagramIcon className="h-5 w-5" aria-hidden />
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-12 border-t border-line/70 pt-6 text-center font-dense text-xs text-fg-2">
            © 2026 ELANDALUSIA • Muhammad Ilham Ramadhan. Hak cipta dilindungi.
          </div>
        </div>
      </footer>
    </main>
  );
}