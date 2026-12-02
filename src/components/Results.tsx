'use client';

import { Activity, RotateCcw } from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Corners, Label, Readout, SectionHead, Wordmark } from '@/components/primitives';
import { cn, fmtNum, pad2 } from '@/lib/cn';
import type { ExamSession, LapRecord } from '@/types/exam';

export function Results({
  session,
  driverName,
  lapHistory,
  onBack,
}: {
  session: ExamSession;
  driverName: string | undefined;
  lapHistory: LapRecord[];
  onBack: () => void;
}) {
  const lapsRun = session.correct_answers + session.incorrect_answers;

  return (
    <main className="min-h-screen bg-ink">
      <div className="flex h-[3px] w-full">
        <span className="w-24 bg-racing" />
        <span className="w-8 bg-gold" />
        <span className="flex-1 bg-line/60" />
      </div>
      <header className="border-b border-line">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5 md:px-8">
          <Wordmark sub={false} />
          <Label>Post-session report</Label>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-4 pb-20 pt-10 md:px-8 md:pt-16">
        {/* Title block */}
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <div className="flex items-center gap-3">
              <span aria-hidden className="h-px w-10 bg-racing" />
              <Label tone="red">Chequered flag • Official classification</Label>
            </div>
            <h1 className="mt-6 font-display text-4xl font-semibold uppercase leading-none tracking-tight md:text-6xl">
              {driverName}
            </h1>
          </div>
          <div className="border border-line px-3.5 py-2.5">
            <Label>Mode</Label>
            <span className="ml-3 font-mono text-sm font-semibold tracking-[0.12em] text-fg">
              {session.mode}
            </span>
          </div>
        </div>

        {/* Metrics */}
        <dl className="relative mt-10 grid border border-line bg-ink-2 sm:grid-cols-3">
          <Corners />
          <div className="border-b border-line p-6 sm:border-b-0 md:p-8">
            <Readout label="Championship points" value={session.total_score} tone="red" size="xl" />
          </div>
          <div className="border-b border-line p-6 sm:border-b-0 sm:border-l md:p-8">
            <Readout label="Diagnostic accuracy" value={fmtNum(session.accuracy)} unit="%" size="xl" />
          </div>
          <div className="p-6 sm:border-l sm:border-line md:p-8">
            <Readout
              label="Sectors cleared"
              value={
                <>
                  {session.correct_answers}
                  <span className="text-[0.5em] text-fg-2">/{session.total_questions}</span>
                </>
              }
              tone="gold"
              size="xl"
            />
          </div>
        </dl>
        <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.14em] text-fg-2">
          {lapsRun} of {session.total_questions} laps run • {session.incorrect_answers} incorrect
        </p>

        {/* Telemetry curve */}
        <div className="mt-14">
          <SectionHead index="A" label="Telemetry" title="Accuracy curve" />
          {lapHistory.length > 1 ? (
            <div
              className="mt-6 h-64 w-full border border-line bg-ink-2 p-3 md:h-72 md:p-4"
              role="img"
              aria-label={`Kurva akurasi per lap, ${lapHistory.length} lap`}
            >
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={lapHistory} margin={{ top: 8, right: 8, bottom: 0, left: -12 }}>
                  <defs>
                    <linearGradient id="accGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#E10613" stopOpacity={0.3} />
                      <stop offset="100%" stopColor="#E10613" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#30343D" strokeOpacity={0.55} vertical={false} />
                  <XAxis
                    dataKey="lap"
                    stroke="#30343D"
                    tick={{ fill: '#A0A4AD', fontSize: 11, fontFamily: 'var(--font-plex-mono)' }}
                    tickLine={false}
                    interval="preserveStartEnd"
                    minTickGap={24}
                  />
                  <YAxis
                    domain={[0, 100]}
                    stroke="#30343D"
                    tick={{ fill: '#A0A4AD', fontSize: 11, fontFamily: 'var(--font-plex-mono)' }}
                    tickLine={false}
                    axisLine={false}
                    ticks={[0, 25, 50, 75, 100]}
                  />
                  <Tooltip
                    cursor={{ stroke: '#C7A76C', strokeOpacity: 0.6 }}
                    contentStyle={{
                      backgroundColor: '#101216',
                      border: '1px solid #30343D',
                      borderRadius: 2,
                      fontSize: 12,
                      fontFamily: 'var(--font-plex-mono)',
                      color: '#F5F3EE',
                    }}
                    labelStyle={{ color: '#C7A76C' }}
                    itemStyle={{ color: '#F5F3EE' }}
                    formatter={(v) => [`${fmtNum(v as number)}%`, 'Accuracy']}
                  />
                  <Area
                    type="monotone"
                    dataKey="accuracy"
                    stroke="#E10613"
                    strokeWidth={2}
                    fill="url(#accGrad)"
                    activeDot={{ r: 4, fill: '#C7A76C', stroke: '#07080A' }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="mt-6 flex items-center gap-3 border border-line bg-ink-2 px-5 py-8 text-sm text-fg-2">
              <Activity className="h-4 w-4 shrink-0 text-fg-3" aria-hidden />
              Data lap belum cukup untuk menampilkan kurva telemetri (minimal 2 lap).
            </div>
          )}
        </div>

        {/* Lap log */}
        {lapHistory.length > 0 && (
          <div className="mt-14">
            <SectionHead
              index="B"
              label="Lap history"
              title="Sector log"
              aside={
                <span className="flex items-center gap-4 font-mono text-[11px] uppercase tracking-[0.14em] text-fg-2">
                  <span className="flex items-center gap-2">
                    <span aria-hidden className="h-2.5 w-2.5 bg-ok" /> Benar
                  </span>
                  <span className="flex items-center gap-2">
                    <span aria-hidden className="h-2.5 w-2.5 bg-bad" /> Salah
                  </span>
                </span>
              }
            />
            <ol
              aria-label="Hasil per lap"
              className="mt-6 flex flex-wrap gap-1.5"
            >
              {lapHistory.map((l, i) => (
                <li
                  key={l.lap}
                  title={`${l.lap} • ${l.correct ? 'benar' : 'salah'} • ${l.score} PTS • ${fmtNum(l.accuracy)}%`}
                  className={cn(
                    'flex h-7 min-w-7 items-center justify-center px-1 font-mono text-[10px] tabular-nums text-fg',
                    l.correct ? 'bg-ok/30 ring-1 ring-ok/70' : 'bg-bad/25 ring-1 ring-bad/70'
                  )}
                >
                  <span className="sr-only">{l.correct ? 'Benar' : 'Salah'} lap </span>
                  {pad2(i + 1)}
                </li>
              ))}
            </ol>

            <div className="mt-6 max-h-80 overflow-auto border border-line">
              <table className="w-full border-collapse text-left">
                <caption className="sr-only">Riwayat skor dan akurasi per lap</caption>
                <thead className="sticky top-0 bg-ink-2">
                  <tr className="border-b border-line">
                    {['Lap', 'Result', 'Accuracy', 'Total pts'].map((h, i) => (
                      <th
                        key={h}
                        scope="col"
                        className={cn(
                          'px-4 py-3 font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-fg-2',
                          i > 1 && 'text-right'
                        )}
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {lapHistory.map((l) => (
                    <tr key={l.lap} className="border-b border-line/50 last:border-b-0">
                      <td className="px-4 py-2.5 font-mono text-sm tabular-nums text-fg">{l.lap}</td>
                      <td
                        className={cn(
                          'px-4 py-2.5 font-mono text-xs uppercase tracking-[0.12em]',
                          l.correct ? 'text-ok' : 'text-bad'
                        )}
                      >
                        {l.correct ? 'Correct' : 'Incorrect'}
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono text-sm tabular-nums text-fg-2">
                        {fmtNum(l.accuracy)}%
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono text-sm tabular-nums text-fg">
                        {l.score}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className="mt-14 border-t border-line pt-8">
          <button type="button" onClick={onBack} className="btn btn-primary w-full sm:w-auto sm:min-w-72">
            <RotateCcw className="h-4 w-4" aria-hidden /> Kembali ke Paddock Utama
          </button>
        </div>
      </div>
    </main>
  );
}
