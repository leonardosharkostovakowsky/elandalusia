export type ExamMode = 'QUICK' | 'STANDARD' | 'EXTENDED' | 'FULL' | 'ENDLESS';

export interface QuestionOption {
  id: 'A' | 'B' | 'C' | 'D' | 'E';
  text: string;
  origin?: 'source_text' | 'ai_generated' | 'source_answer';
}

export interface QuestionImage {
  id: string;
  image_url: string;
  original_page: number;
  description?: string | null;
}

export interface PublicQuestion {
  id: string;
  source_document: string;
  source_section: string;
  source_page: number;
  question_text: string;
  options: QuestionOption[];
  images: QuestionImage[];
}

export interface AnswerEvaluation {
  is_correct: boolean;
  correct_answer: string;
  explanation: string;
  points_earned: number;
  total_score: number;
  accuracy: number;
}

export interface ExamSession {
  id: string;
  user_id: string;
  mode: ExamMode;
  question_ids: string[];
  total_questions: number;
  correct_answers: number;
  incorrect_answers: number;
  total_score: number;
  accuracy: number;
  status: 'IN_PROGRESS' | 'COMPLETED' | 'ABANDONED';
  started_at: string;
  completed_at?: string | null;
}

export interface LeaderboardEntry {
  rank: number;
  user_id: string;
  display_name: string;
  /** Columns the lobby has always read from the `global_leaderboard` view. */
  best_score: number;
  best_accuracy: number;
  sessions_completed: number;
  /** Legacy fields kept for compatibility; not read by the UI. */
  points?: number;
  accuracy?: number;
}

/** One entry per answered question, built client-side from real evaluations. */
export interface LapRecord {
  lap: string;
  accuracy: number;
  score: number;
  correct: boolean;
}