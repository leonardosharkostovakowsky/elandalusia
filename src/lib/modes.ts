import type { ExamMode } from '@/types/exam';

export interface ExamModeConfig {
  id: ExamMode;
  /** Session code shown as technical metadata. */
  code: string;
  title: string;
  subtitle: string;
  countLabel: string;
  /** Question count when fixed; null for the full archive (ENDLESS). */
  laps: number | null;
}

// Copy and lap counts are carried over unchanged from the original lobby.
export const EXAM_MODES: ExamModeConfig[] = [
  {
    id: 'QUICK',
    code: 'FP1',
    title: 'QUALIFYING SPRINT',
    subtitle: 'Pemanasan cepat konsep dasar & anatomi klinis FBS 2',
    countLabel: '10 LAPS',
    laps: 10,
  },
  {
    id: 'STANDARD',
    code: 'SPRINT',
    title: 'FEATURE RACE',
    subtitle: 'Simulasi evaluasi blok standar dengan telemetri skor langsung',
    countLabel: '25 LAPS',
    laps: 25,
  },
  {
    id: 'EXTENDED',
    code: 'GP-50',
    title: 'ENDURANCE STINT',
    subtitle: 'Uji ketahanan analisis fisiologi & biokimia terintegrasi',
    countLabel: '50 LAPS',
    laps: 50,
  },
  {
    id: 'FULL',
    code: 'FINAL',
    title: 'GRAND PRIX FULL',
    subtitle: 'Simulasi penuh ujian akhir semester FBS 2 tanpa kompromi',
    countLabel: '100 LAPS',
    laps: 100,
  },
  {
    id: 'ENDLESS',
    code: 'TEST',
    title: 'TEST TRACK UNLIMITED',
    subtitle: 'Seluruh arsip soal FBS 2 & HIS Tahun 2025 (130 Laps)',
    countLabel: 'ALL LAPS',
    laps: null,
  },
];

/** Archive size quoted in the original copy ("130 Soal"). */
export const ARCHIVE_SIZE = 130;
