import { Trophy } from 'lucide-react';
import { Label, SectionHead } from '@/components/primitives';
import { cn, fmtNum, pad2 } from '@/lib/cn';
import type { LeaderboardEntry } from '@/types/exam';

type ExtendedLeaderboardEntry = LeaderboardEntry & {
  session_id?: string;
  mode?: string;
};

export function Standings({
  entries,
  currentUserId,
}: {
  entries: LeaderboardEntry[];
  currentUserId: string | null;
}) {
  const rows = entries as ExtendedLeaderboardEntry[];

  return (
    <section aria-labelledby="standings-title">
      <SectionHead
        index="03"
        label="Official Classification"
        title="World Standings"
        aside={
          <span className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-fg-2">
            <Trophy className="h-3.5 w-3.5 text-gold" aria-hidden />
            Top 15 Runs
          </span>
        }
      />
      <h3 id="standings-title" className="sr-only">
        World Standings, top 15 runs
      </h3>

      {rows.length === 0 ? (
        <div className="border-x border-b border-line bg-ink-2 px-6 py-14 text-center">
          <Label>Belum ada catatan balapan</Label>
          <p className="mx-auto mt-3 max-w-sm text-sm text-fg-2">
            Jadilah pembalap pertama di klasemen.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[320px] border-collapse text-left">
            <caption className="sr-only">
              Ranking, driver, mode, score, and accuracy per session
            </caption>
            <thead>
              <tr className="border-b border-line">
                <Th className="w-12 pl-3 sm:w-16 sm:pl-4">Pos</Th>
                <Th>Driver</Th>
                <Th className="hidden sm:table-cell sm:w-28">Mode</Th>
                <Th className="text-right">Score</Th>
                <Th className="w-16 pr-3 text-right sm:w-24 sm:pr-4">Acc</Th>
              </tr>
            </thead>
            <tbody>
              {rows.map((entry, idx) => {
                const isYou = currentUserId !== null && entry.user_id === currentUserId;
                const podium = entry.rank === 1;
                const rowKey = entry.session_id || `${entry.user_id}-${entry.rank}-${idx}`;

                return (
                  <tr
                    key={rowKey}
                    className={cn(
                      'group border-b border-line/60 transition-colors hover:bg-ink-2',
                      isYou && 'bg-ink-2'
                    )}
                  >
                    <td className="relative py-3.5 pl-3 sm:pl-4">
                      {podium && <span aria-hidden className="absolute inset-y-0 left-0 w-[2px] bg-gold" />}
                      {isYou && !podium && (
                        <span aria-hidden className="absolute inset-y-0 left-0 w-[2px] bg-racing" />
                      )}
                      <span
                        className={cn(
                          'font-mono text-sm tabular-nums',
                          podium ? 'font-semibold text-gold' : entry.rank <= 3 ? 'text-fg' : 'text-fg-2'
                        )}
                      >
                        {pad2(entry.rank)}
                      </span>
                    </td>
                    <td className="max-w-0 py-3.5 pr-3">
                      <div className="flex items-center gap-2">
                        <span
                          className={cn(
                            'truncate font-display text-[15px] tracking-tight',
                            podium ? 'font-semibold text-fg' : 'font-medium text-fg'
                          )}
                        >
                          {entry.display_name}
                        </span>
                        {isYou && (
                          <span className="shrink-0 border border-racing/60 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em] text-racing-bright">
                            You
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="hidden py-3.5 sm:table-cell">
                      <span className="border border-line px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-fg-2">
                        {entry.mode || 'RACE'}
                      </span>
                    </td>
                    <td className="py-3.5 pr-3 text-right font-mono text-sm font-medium tabular-nums text-fg">
                      {fmtNum(entry.best_score)} <span className="text-[11px] text-fg-2">PTS</span>
                    </td>
                    <td className="py-3.5 pr-3 text-right font-mono text-sm tabular-nums text-fg-2 sm:pr-4">
                      {fmtNum(entry.best_accuracy)}%
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function Th({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <th
      scope="col"
      className={cn(
        'py-3 font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-fg-2',
        className
      )}
    >
      {children}
    </th>
  );
}