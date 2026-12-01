'use client';

import React, { useEffect, useState } from 'react';
import {
  Flag,
  Gauge,
  Trophy,
  Zap,
  CheckCircle2,
  XCircle,
  ChevronRight,
  RotateCcw,
  ShieldCheck,
  UserCheck,
  Timer,
  Flame,
  Activity,
  Award,
  Radio,
  LogOut,
  AlertTriangle,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts';
import { supabase, ensureAnonymousSession } from '@/lib/supabase';
import {
  ExamMode,
  PublicQuestion,
  AnswerEvaluation,
  ExamSession,
  LeaderboardEntry,
} from '@/types/exam';

const EXAM_MODES: {
  id: ExamMode;
  code: string;
  title: string;
  subtitle: string;
  countLabel: string;
  tireColor: string;
  badgeBg: string;
  glow: string;
}[] = [
  {
    id: 'QUICK',
    code: 'FP1',
    title: 'QUALIFYING SPRINT',
    subtitle: 'Pemanasan cepat konsep dasar & anatomi klinis FBS 2',
    countLabel: '10 LAPS',
    tireColor: 'text-red-400 border-red-500/40 bg-red-500/10',
    badgeBg: 'bg-red-600',
    glow: 'hover:border-red-500/70 hover:shadow-[0_0_30px_-10px_rgba(239,68,68,0.45)]',
  },
  {
    id: 'STANDARD',
    code: 'SPRINT',
    title: 'FEATURE RACE',
    subtitle: 'Simulasi evaluasi blok standar dengan telemetri skor langsung',
    countLabel: '25 LAPS',
    tireColor: 'text-amber-400 border-amber-500/40 bg-amber-500/10',
    badgeBg: 'bg-amber-500 text-zinc-950',
    glow: 'hover:border-amber-500/70 hover:shadow-[0_0_30px_-10px_rgba(245,158,11,0.4)]',
  },
  {
    id: 'EXTENDED',
    code: 'GP-50',
    title: 'ENDURANCE STINT',
    subtitle: 'Uji ketahanan analisis fisiologi & biokimia terintegrasi',
    countLabel: '50 LAPS',
    tireColor: 'text-cyan-400 border-cyan-500/40 bg-cyan-500/10',
    badgeBg: 'bg-cyan-500 text-zinc-950',
    glow: 'hover:border-cyan-500/70 hover:shadow-[0_0_30px_-10px_rgba(6,182,212,0.4)]',
  },
  {
    id: 'FULL',
    code: 'FINAL',
    title: 'GRAND PRIX FULL',
    subtitle: 'Simulasi penuh ujian akhir semester FBS 2 tanpa kompromi',
    countLabel: '100 LAPS',
    tireColor: 'text-emerald-400 border-emerald-500/40 bg-emerald-500/10',
    badgeBg: 'bg-emerald-500 text-zinc-950',
    glow: 'hover:border-emerald-500/70 hover:shadow-[0_0_30px_-10px_rgba(16,185,129,0.4)]',
  },
  {
    id: 'ENDLESS',
    code: 'TEST',
    title: 'TEST TRACK UNLIMITED',
    subtitle: 'Seluruh arsip soal FBS 2 & HIS Tahun 2025 (130 Laps)',
    countLabel: 'ALL LAPS',
    tireColor: 'text-purple-400 border-purple-500/40 bg-purple-500/10',
    badgeBg: 'bg-purple-500 text-white',
    glow: 'hover:border-purple-500/70 hover:shadow-[0_0_30px_-10px_rgba(168,85,247,0.4)]',
  },
];

export default function ElandalusiaSimulator() {
  const [userId, setUserId] = useState<string | null>(null);
  const [driverName, setDriverName] = useState('');
  const [savedProfile, setSavedProfile] = useState<{
    display_name: string;
    recovery_code: string;
  } | null>(null);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // State Ujian & Telemetri
  const [activeSession, setActiveSession] = useState<ExamSession | null>(null);
  const [questions, setQuestions] = useState<PublicQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [evaluation, setEvaluation] = useState<AnswerEvaluation | null>(null);
  const [submittingAnswer, setSubmittingAnswer] = useState(false);
  const [startingMode, setStartingMode] = useState<ExamMode | null>(null);
  const [lapHistory, setLapHistory] = useState<{ lap: string; accuracy: number; score: number }[]>([]);
  const [streak, setStreak] = useState(0);

  // State End Session Lebih Awal
  const [confirmEndOpen, setConfirmEndOpen] = useState(false);
  const [endingEarly, setEndingEarly] = useState(false);

  // Leaderboard
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);

  useEffect(() => {
    async function init() {
      try {
        const user = await ensureAnonymousSession();
        if (user) {
          setUserId(user.id);
          const { data: profile } = await supabase
            .from('profiles')
            .select('display_name, recovery_code')
            .eq('id', user.id)
            .maybeSingle();

          if (profile) {
            setSavedProfile(profile);
            setDriverName(profile.display_name);
          }
        }
        await fetchLeaderboard();
      } catch (err: any) {
        setErrorMsg(err?.message || 'Gagal menghubungkan ke Supabase.');
      } finally {
        setLoadingAuth(false);
      }
    }
    init();
  }, []);

  async function fetchLeaderboard() {
    const { data } = await supabase
      .from('global_leaderboard')
      .select('*')
      .order('rank', { ascending: true })
      .limit(15);
    if (data) setLeaderboard(data as LeaderboardEntry[]);
  }

  async function handleSaveDriver(e: React.FormEvent) {
    e.preventDefault();
    if (!userId || driverName.trim().length < 2) return;
    setErrorMsg(null);

    const { data, error } = await supabase
      .from('profiles')
      .upsert({ id: userId, display_name: driverName.trim() })
      .select('display_name, recovery_code')
      .single();

    if (error) {
      setErrorMsg(error.message);
      return;
    }
    setSavedProfile(data);
  }

  async function handleStartExam(mode: ExamMode) {
    if (!savedProfile) {
      setErrorMsg('Kunci nama pembalap (mahasiswa) di kotak Driver Registration terlebih dahulu.');
      return;
    }
    setErrorMsg(null);
    setStartingMode(mode);
    setConfirmEndOpen(false);

    try {
      const { data: sessionId, error: rpcError } = await supabase.rpc('start_exam_session', {
        p_mode: mode,
      });
      if (rpcError) throw rpcError;

      const { data: sessionData, error: sessionErr } = await supabase
        .from('exam_sessions')
        .select('*')
        .eq('id', sessionId)
        .single();
      if (sessionErr) throw sessionErr;

      const { data: qData, error: qErr } = await supabase
        .from('public_questions')
        .select('*')
        .in('id', sessionData.question_ids);
      if (qErr) throw qErr;

      const orderedQuestions = sessionData.question_ids
        .map((qid: string) => qData?.find((q: any) => q.id === qid))
        .filter(Boolean) as PublicQuestion[];

      setActiveSession(sessionData as ExamSession);
      setQuestions(orderedQuestions);
      setCurrentIndex(0);
      setSelectedOption(null);
      setEvaluation(null);
      setLapHistory([]);
      setStreak(0);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Gagal memulai sesi simulasi.');
    } finally {
      setStartingMode(null);
    }
  }

  async function handleLockAnswer(optionId: string) {
    if (!activeSession || evaluation || submittingAnswer) return;
    const currentQ = questions[currentIndex];
    if (!currentQ) return;

    const chosenOpt = currentQ.options.find((o) => o.id === optionId) as any;
    const answerToSubmit = chosenOpt?.origin_id || optionId;

    setSelectedOption(optionId);
    setSubmittingAnswer(true);
    setErrorMsg(null);

    try {
      const { data, error } = await supabase.rpc('submit_exam_answer', {
        p_session_id: activeSession.id,
        p_question_id: currentQ.id,
        p_selected_answer: answerToSubmit,
      });
      if (error) throw error;

      const evalResult = data as AnswerEvaluation;
      const matchedDisplayOpt = currentQ.options.find(
        (o: any) => (o.origin_id || o.id) === evalResult.correct_answer
      );

      setEvaluation({
        ...evalResult,
        correct_answer: matchedDisplayOpt ? matchedDisplayOpt.id : evalResult.correct_answer,
      });
      setStreak((prev) => (evalResult.is_correct ? prev + 1 : 0));
      setLapHistory((prev) => [
        ...prev,
        {
          lap: `L${currentIndex + 1}`,
          accuracy: evalResult.accuracy,
          score: evalResult.total_score,
        },
      ]);
      setActiveSession((prev) =>
        prev
          ? {
              ...prev,
              total_score: evalResult.total_score,
              accuracy: evalResult.accuracy,
              correct_answers: prev.correct_answers + (evalResult.is_correct ? 1 : 0),
              incorrect_answers: prev.incorrect_answers + (evalResult.is_correct ? 0 : 1),
            }
          : null
      );
    } catch (err: any) {
      setErrorMsg(err?.message || 'Gagal mengunci jawaban.');
    } finally {
      setSubmittingAnswer(false);
    }
  }

  async function handleFinishSessionNow() {
    if (!activeSession || endingEarly) return;
    setEndingEarly(true);
    setConfirmEndOpen(false);
    setErrorMsg(null);

    try {
      const { data, error } = await supabase.rpc('complete_exam_session', {
        p_session_id: activeSession.id,
      });
      if (error) throw error;
      setActiveSession(data as ExamSession);
      await fetchLeaderboard();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Gagal menyelesaikan sesi.');
    } finally {
      setEndingEarly(false);
    }
  }

  async function handleNextOrFinish() {
    if (!activeSession) return;

    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
      setEvaluation(null);
    } else {
      await handleFinishSessionNow();
    }
  }

  function handleBackToPaddock() {
    setActiveSession(null);
    setQuestions([]);
    setCurrentIndex(0);
    setSelectedOption(null);
    setEvaluation(null);
    setConfirmEndOpen(false);
    setErrorMsg(null);
  }

  if (loadingAuth) {
    return (
      <div className="min-h-screen bg-[#07080a] text-zinc-100 flex flex-col items-center justify-center gap-4">
        <div className="flex gap-2">
          {[0, 1, 2, 3, 4].map((i) => (
            <span
              key={i}
              className="w-3.5 h-3.5 rounded-full bg-red-600 animate-pulse"
              style={{ animationDelay: `${i * 150}ms` }}
            />
          ))}
        </div>
        <div className="text-red-500 font-mono tracking-[0.25em] uppercase text-xs">
          Initializing FIA Medical Telemetry...
        </div>
      </div>
    );
  }

  // =========================================================================
  // 1. LAYAR HASIL AKHIR BALAPAN (CHEQUERED FLAG)
  // =========================================================================
  if (activeSession && activeSession.status === 'COMPLETED') {
    return (
      <main className="min-h-screen bg-[#07080a] text-zinc-100 p-6 md:p-12 relative overflow-hidden">
        <div className="max-w-4xl mx-auto relative z-10">
          <div className="bg-zinc-900/90 border border-zinc-800 rounded-3xl p-8 md:p-10 shadow-2xl backdrop-blur">
            <div className="flex items-center justify-between flex-wrap gap-4 pb-6 border-b border-zinc-800">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-600/15 border border-red-500/30 text-red-400 font-mono text-xs uppercase tracking-widest mb-3">
                  <Flag className="w-3.5 h-3.5" /> Chequered Flag • Official Classification
                </div>
                <h1 className="text-3xl md:text-4xl font-black tracking-tight uppercase">
                  {savedProfile?.display_name}
                </h1>
              </div>
              <div className="px-4 py-2 rounded-xl bg-zinc-950 border border-zinc-800 font-mono text-xs text-zinc-400">
                MODE: <span className="text-white font-bold">{activeSession.mode}</span>
              </div>
            </div>

            <div className="grid sm:grid-cols-3 gap-4 my-8">
              <div className="bg-gradient-to-br from-red-950/50 to-zinc-950 border border-red-500/30 rounded-2xl p-5">
                <div className="text-xs text-red-300/80 font-mono uppercase tracking-wider">
                  Championship Points
                </div>
                <div className="text-4xl font-black text-red-500 mt-1 font-mono">
                  {activeSession.total_score}
                </div>
              </div>
              <div className="bg-gradient-to-br from-emerald-950/40 to-zinc-950 border border-emerald-500/30 rounded-2xl p-5">
                <div className="text-xs text-emerald-300/80 font-mono uppercase tracking-wider">
                  Diagnostic Accuracy
                </div>
                <div className="text-4xl font-black text-emerald-400 mt-1 font-mono">
                  {activeSession.accuracy}%
                </div>
              </div>
              <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5">
                <div className="text-xs text-zinc-400 font-mono uppercase tracking-wider">
                  Sectors Cleared
                </div>
                <div className="text-4xl font-black text-white mt-1 font-mono">
                  {activeSession.correct_answers}
                  <span className="text-xl text-zinc-500">/{activeSession.total_questions}</span>
                </div>
              </div>
            </div>

            {lapHistory.length > 1 && (
              <div className="bg-zinc-950 border border-zinc-800/80 rounded-2xl p-5 mb-8">
                <div className="text-xs font-mono text-zinc-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                  <Activity className="w-4 h-4 text-red-500" /> Telemetry Accuracy Curve
                </div>
                <div className="h-44 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={lapHistory}>
                      <defs>
                        <linearGradient id="accGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#ef4444" stopOpacity={0.45} />
                          <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="lap" stroke="#52525b" fontSize={11} />
                      <YAxis domain={[0, 100]} stroke="#52525b" fontSize={11} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#09090b',
                          borderColor: '#27272a',
                          borderRadius: '12px',
                          fontSize: '12px',
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="accuracy"
                        stroke="#ef4444"
                        strokeWidth={2.5}
                        fill="url(#accGrad)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            <button
              onClick={handleBackToPaddock}
              className="w-full py-4 px-6 bg-red-600 hover:bg-red-500 text-white font-black uppercase tracking-wider rounded-2xl flex items-center justify-center gap-2 transition shadow-lg shadow-red-600/20 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" /> Kembali ke Paddock Utama
            </button>
          </div>
        </div>
      </main>
    );
  }

  // =========================================================================
  // 2. ARENA SIMULASI UJIAN AKTIF (COCKPIT VIEW)
  // =========================================================================
  if (activeSession && questions.length > 0) {
    const currentQ = questions[currentIndex];
    const progressPct = Math.round(((currentIndex + (evaluation ? 1 : 0)) / questions.length) * 100);
    const completedLaps = activeSession.correct_answers + activeSession.incorrect_answers;

    return (
      <main className="min-h-screen bg-[#07080a] text-zinc-100 p-4 md:p-8">
        {/* Modal Konfirmasi Box / End Session */}
        {confirmEndOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
            <div className="w-full max-w-md rounded-3xl border border-zinc-800 bg-zinc-900 p-6 md:p-7 shadow-2xl">
              <div className="flex items-center gap-3 mb-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-red-600/15 border border-red-500/30 text-red-400">
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-[10px] font-mono uppercase tracking-widest text-red-400">
                    BOX THIS LAP • RETIRE SESSION
                  </div>
                  <h3 className="text-lg font-black uppercase tracking-wide text-white">
                    Akhiri Sesi Sekarang?
                  </h3>
                </div>
              </div>

              <p className="text-sm text-zinc-300 leading-relaxed">
                Kamu telah menyelesaikan{' '}
                <strong className="text-white">
                  {completedLaps} dari {questions.length} lap
                </strong>{' '}
                dengan skor sementara{' '}
                <strong className="text-red-400">{activeSession.total_score} PTS</strong>. Sesi akan
                langsung ditutup dan klasemen akhirmu akan disimpan.
              </p>

              <div className="mt-6 flex flex-col sm:flex-row justify-end gap-2.5">
                <button
                  onClick={() => setConfirmEndOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 hover:border-zinc-700 text-xs font-mono uppercase font-bold text-zinc-300 cursor-pointer"
                >
                  Lanjut Balapan
                </button>
                <button
                  onClick={handleFinishSessionNow}
                  disabled={endingEarly}
                  className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-xs font-mono uppercase font-black text-white shadow-lg shadow-red-600/25 cursor-pointer disabled:opacity-50"
                >
                  {endingEarly ? 'Menyimpan...' : 'Ya, End Session'}
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="max-w-4xl mx-auto">
          {/* Cockpit Telemetry HUD */}
          <div className="bg-zinc-900/95 border border-zinc-800 rounded-2xl p-4 mb-6 shadow-xl">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-3">
              <div className="flex items-center gap-3">
                <span className="px-3 py-1 bg-red-600 text-white font-mono text-xs font-black rounded-lg tracking-wider">
                  LAP {currentIndex + 1} / {questions.length}
                </span>
                <span className="text-xs font-mono text-zinc-400">
                  {currentQ.source_section} • HAL. {currentQ.source_page}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 font-mono text-xs md:text-sm">
                {streak >= 2 && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-500/40 text-amber-400 font-bold">
                    <Flame className="w-3.5 h-3.5" /> {streak}x DRS STREAK
                  </span>
                )}
                <div className="px-3 py-1 rounded-lg bg-zinc-950 border border-zinc-800">
                  PTS: <span className="text-red-400 font-black">{activeSession.total_score}</span>
                </div>
                <div className="px-3 py-1 rounded-lg bg-zinc-950 border border-zinc-800">
                  ACC: <span className="text-emerald-400 font-black">{activeSession.accuracy}%</span>
                </div>
                <button
                  onClick={() => setConfirmEndOpen(true)}
                  disabled={endingEarly}
                  title="Akhiri sesi dan lihat hasil kapan saja"
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-red-950/70 hover:bg-red-600 border border-red-500/50 text-red-200 hover:text-white font-bold text-xs transition cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" /> END SESSION
                </button>
              </div>
            </div>

            {/* Track Progress Bar */}
            <div className="w-full h-2 bg-zinc-950 rounded-full overflow-hidden border border-zinc-800">
              <div
                className="h-full bg-gradient-to-r from-red-600 via-amber-500 to-emerald-500 transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          {errorMsg && (
            <div className="mb-4 p-4 rounded-xl bg-red-950/80 border border-red-700 text-red-200 text-sm">
              {errorMsg}
            </div>
          )}

          {/* Question Telemetry Card */}
          <div className="bg-zinc-900/90 border border-zinc-800 rounded-3xl p-6 md:p-8 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-mono px-2.5 py-1 rounded bg-zinc-950 border border-zinc-800 text-zinc-400">
                ID: {currentQ.id}
              </span>
              <span className="text-xs font-mono text-zinc-500">SINGLE-LOCK TELEMETRY</span>
            </div>

            <p className="text-lg md:text-xl font-medium leading-relaxed text-zinc-100 mb-7">
              {currentQ.question_text}
            </p>
            {currentQ.images && currentQ.images.length > 0 && (
              <div className="mb-7 space-y-3">
                {currentQ.images.map((img) => (
                  <figure
                    key={img.id}
                    className="rounded-2xl overflow-hidden border border-zinc-800 bg-zinc-950 p-3"
                  >
                    <img
                      src={img.image_url}
                      alt={img.description || `Ilustrasi ${currentQ.id}`}
                      className="max-h-80 mx-auto rounded-xl object-contain"
                    />
                    {img.description && (
                      <figcaption className="text-xs font-mono text-zinc-400 text-center mt-2">
                        {img.description} (Hal. {img.original_page})
                      </figcaption>
                    )}
                  </figure>
                ))}
              </div>
            )}
            {/* Answer Options */}
            <div className="space-y-3">
              {currentQ.options.map((opt) => {
                const isSelected = selectedOption === opt.id;
                const isCorrectOption = evaluation?.correct_answer === opt.id;
                let btnStyle =
                  'bg-zinc-950/90 border-zinc-800 hover:border-red-500/60 hover:bg-zinc-900 text-zinc-200';
                let badgeStyle = 'bg-zinc-800 text-zinc-300';

                if (evaluation) {
                  if (isCorrectOption) {
                    btnStyle = 'bg-emerald-950/50 border-emerald-500 text-emerald-100';
                    badgeStyle = 'bg-emerald-500 text-zinc-950';
                  } else if (isSelected && !evaluation.is_correct) {
                    btnStyle = 'bg-red-950/50 border-red-500 text-red-100';
                    badgeStyle = 'bg-red-500 text-white';
                  } else {
                    btnStyle = 'bg-zinc-950/40 border-zinc-800/50 text-zinc-500';
                    badgeStyle = 'bg-zinc-900 text-zinc-600';
                  }
                } else if (isSelected) {
                  btnStyle = 'bg-zinc-800 border-red-500 text-white';
                  badgeStyle = 'bg-red-600 text-white';
                }

                return (
                  <button
                    key={opt.id}
                    disabled={!!evaluation || submittingAnswer}
                    onClick={() => handleLockAnswer(opt.id)}
                    className={`w-full text-left p-4 rounded-2xl border transition flex items-start gap-4 cursor-pointer disabled:cursor-default ${btnStyle}`}
                  >
                    <span
                      className={`font-mono font-black text-sm w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition ${badgeStyle}`}
                    >
                      {opt.id}
                    </span>
                    <span className="leading-snug pt-0.5">{opt.text}</span>
                  </button>
                );
              })}
            </div>

            {/* Pit Wall Debrief (Explanation) */}
            {evaluation && (
              <div
                className={`mt-7 p-6 rounded-2xl border ${
                  evaluation.is_correct
                    ? 'bg-emerald-950/25 border-emerald-600/50'
                    : 'bg-red-950/25 border-red-600/50'
                }`}
              >
                <div className="flex items-center gap-2.5 font-black uppercase tracking-wide text-sm mb-2.5">
                  {evaluation.is_correct ? (
                    <>
                      <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                      <span className="text-emerald-300">
                        PURPLE SECTOR! Jawaban Benar (+{evaluation.points_earned} PTS)
                      </span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-5 h-5 text-red-400" />
                      <span className="text-red-300">
                        YELLOW FLAG! Kunci Jawaban: {evaluation.correct_answer}
                      </span>
                    </>
                  )}
                </div>
                <p className="text-sm text-zinc-300 leading-relaxed">{evaluation.explanation}</p>

                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <button
                    onClick={handleNextOrFinish}
                    className="px-6 py-3.5 bg-red-600 hover:bg-red-500 text-white font-black uppercase tracking-wider text-xs rounded-xl inline-flex items-center gap-2 transition shadow-lg shadow-red-600/20 cursor-pointer"
                  >
                    {currentIndex + 1 < questions.length ? (
                      <>
                        Lanjut ke Lap Berikutnya <ChevronRight className="w-4 h-4" />
                      </>
                    ) : (
                      <>
                        Finis & Lihat Klasemen <Flag className="w-4 h-4" />
                      </>
                    )}
                  </button>

                  {currentIndex + 1 < questions.length && (
                    <button
                      onClick={() => setConfirmEndOpen(true)}
                      className="px-4 py-3.5 bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 font-mono uppercase tracking-wider text-xs rounded-xl inline-flex items-center gap-2 transition cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5 text-red-400" /> End Session & Lihat Hasil
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    );
  }

  // =========================================================================
  // 3. PADDOCK UTAMA (LOBBY & LEADERBOARD)
  // =========================================================================
  return (
    <main className="min-h-screen bg-[#07080a] text-zinc-100 selection:bg-red-600 selection:text-white">
      {/* Top Racing Stripe */}
      <div className="h-1 w-full bg-gradient-to-r from-red-600 via-amber-500 to-red-600" />

      {/* Header Navbar */}
      <header className="border-b border-zinc-800/80 bg-zinc-950/90 backdrop-blur-md sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-500 to-red-700 flex items-center justify-center font-black italic text-white text-lg shadow-lg shadow-red-600/30">
              EL
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-black tracking-widest text-lg leading-none">ELANDALUSIA</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-red-600/20 border border-red-500/40 text-red-400 font-bold">
                  F1-MED
                </span>
              </div>
              <div className="text-[11px] font-mono text-zinc-400 uppercase tracking-widest mt-1">
                Medical Examination Telemetry Simulator
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 text-xs font-mono text-zinc-400 bg-zinc-900 border border-zinc-800 px-3.5 py-1.5 rounded-full">
              <Radio className="w-3.5 h-3.5 text-red-500 animate-pulse" /> LIVE TELEMETRY
            </div>
            <div className="flex items-center gap-2 text-xs font-mono text-emerald-400 bg-emerald-950/40 border border-emerald-700/50 px-3.5 py-1.5 rounded-full">
              <ShieldCheck className="w-3.5 h-3.5" /> SOAL FBS 2 & HIS 2025
            </div>
          </div>
        </div>
      </header>

      {/* Hero Banner */}
      <section className="border-b border-zinc-800/60 bg-gradient-to-b from-red-950/20 via-zinc-950 to-[#07080a]">
        <div className="max-w-7xl mx-auto px-6 py-10 md:py-12 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-mono text-red-400 uppercase tracking-widest mb-3">
              <Gauge className="w-4 h-4" /> Semester 1 • Blok Fundamental Biomedical Sciences 2 & HIS
            </div>
            <h1 className="text-3xl md:text-5xl font-black tracking-tight uppercase leading-[1.1]">
              Uji Presisi Klinis <span className="text-red-500">Secepat Lap Kualifikasi.</span>
            </h1>
            <p className="text-zinc-400 text-sm md:text-base mt-3 leading-relaxed">
              Latihan soal berbasis arsip resmi{' '}
              <strong className="text-zinc-200">SOAL FBS 2 & HIS Tahun 2025 (130 Soal)</strong>{' '}
              dengan evaluasi kunci jawaban instan, pembahasan pit-wall, dan peringkat global mahasiswa.
            </p>
          </div>

          {/* 5-Red Lights F1 Indicator */}
          <div className="bg-zinc-900/90 border border-zinc-800 rounded-2xl p-4 flex flex-col items-center gap-2.5 shrink-0">
            <div className="flex gap-2.5">
              {[0, 1, 2, 3, 4].map((light) => (
                <div
                  key={light}
                  className={`w-5 h-5 rounded-full border ${
                    savedProfile
                      ? 'bg-emerald-500 border-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.8)]'
                      : 'bg-red-600 border-red-400 shadow-[0_0_12px_rgba(239,68,68,0.8)]'
                  }`}
                />
              ))}
            </div>
            <span className="text-[11px] font-mono uppercase tracking-widest text-zinc-400">
              {savedProfile ? 'LIGHTS OUT • READY TO RACE' : 'REGISTER DRIVER TO START'}
            </span>
          </div>
        </div>
      </section>

      {/* Main Content Grid */}
      <div className="max-w-7xl mx-auto px-6 py-10 grid lg:grid-cols-12 gap-8">
        {/* Left 8 Cols: Driver Setup & Race Modes */}
        <div className="lg:col-span-8 space-y-8">
          {errorMsg && (
            <div className="p-4 rounded-2xl bg-red-950/80 border border-red-600/70 text-red-200 text-sm flex items-center gap-3">
              <XCircle className="w-5 h-5 text-red-400 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Driver Registration Card */}
          <section className="bg-zinc-900/80 border border-zinc-800 rounded-3xl p-6 md:p-7 shadow-xl">
            <div className="flex items-center justify-between flex-wrap gap-2 mb-4">
              <div>
                <div className="flex items-center gap-2 text-xs font-mono text-red-400 uppercase tracking-widest mb-1">
                  <UserCheck className="w-4 h-4" /> Step 01 • Super License Registration
                </div>
                <h2 className="text-xl font-black uppercase tracking-wide">
                  Identitas Pembalap (Mahasiswa)
                </h2>
              </div>
              {savedProfile && (
                <span className="px-3 py-1 rounded-lg bg-zinc-950 border border-zinc-800 font-mono text-xs text-zinc-400">
                  CODE: <strong className="text-amber-400">{savedProfile.recovery_code}</strong>
                </span>
              )}
            </div>

            <form onSubmit={handleSaveDriver} className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                placeholder="Ketik nama lengkap atau panggilanmu di leaderboard..."
                value={driverName}
                onChange={(e) => setDriverName(e.target.value)}
                maxLength={40}
                className="flex-1 px-4 py-3.5 rounded-xl bg-zinc-950 border border-zinc-700/80 focus:border-red-500 focus:outline-none text-sm placeholder:text-zinc-600"
              />
              <button
                type="submit"
                className="px-7 py-3.5 bg-white hover:bg-zinc-200 text-zinc-950 font-black uppercase tracking-wider rounded-xl text-xs transition cursor-pointer shrink-0"
              >
                {savedProfile ? 'Update Driver' : 'Kunci Identitas'}
              </button>
            </form>
          </section>

          {/* Race Session Modes */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 text-xs font-mono text-zinc-400 uppercase tracking-widest">
                <Zap className="w-4 h-4 text-red-500" /> Step 02 • Pilih Format Balapan
              </div>
              <span className="text-xs font-mono text-zinc-500">+100 PTS / JAWABAN BENAR</span>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              {EXAM_MODES.map((m) => (
                <button
                  key={m.id}
                  disabled={startingMode !== null}
                  onClick={() => handleStartExam(m.id)}
                  className={`group text-left p-6 rounded-3xl bg-zinc-900/80 border border-zinc-800 transition-all duration-200 flex flex-col justify-between cursor-pointer ${m.glow}`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span
                        className={`text-[10px] font-mono font-black px-2.5 py-1 rounded-md tracking-wider ${m.badgeBg}`}
                      >
                        {m.code}
                      </span>
                      <span
                        className={`text-xs font-mono font-bold px-2.5 py-0.5 rounded-full border ${m.tireColor}`}
                      >
                        {m.countLabel}
                      </span>
                    </div>
                    <h3 className="font-black tracking-wide text-lg text-white group-hover:text-red-400 transition">
                      {m.title}
                    </h3>
                    <p className="text-xs text-zinc-400 mt-1.5 leading-relaxed">{m.subtitle}</p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-zinc-800/80 flex items-center justify-between text-xs font-mono">
                    <span className="text-zinc-500">FBS 2 + HIS ARCHIVE</span>
                    <span className="text-red-400 font-bold flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                      {startingMode === m.id ? (
                        <>
                          <Timer className="w-3.5 h-3.5 animate-spin" /> LOADING GRID...
                        </>
                      ) : (
                        <>
                          START SESSION <ChevronRight className="w-4 h-4" />
                        </>
                      )}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </section>
        </div>

        {/* Right 4 Cols: World Championship Standings */}
        <aside className="lg:col-span-4">
          <div className="bg-zinc-900/80 border border-zinc-800 rounded-3xl p-6 shadow-xl sticky top-24">
            <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
              <div className="flex items-center gap-2.5">
                <Trophy className="w-5 h-5 text-amber-400" />
                <h2 className="font-black uppercase tracking-wide text-base">
                  World Standings
                </h2>
              </div>
              <span className="text-[10px] font-mono text-zinc-500 uppercase">TOP 15</span>
            </div>

            {leaderboard.length === 0 ? (
              <div className="py-12 text-center text-xs font-mono text-zinc-500">
                Belum ada catatan balapan. Jadilah pembalap pertama di klasemen!
              </div>
            ) : (
              <div className="mt-4 space-y-2.5">
                {leaderboard.map((entry: any) => (
                  <div
                    key={entry.user_id || entry.id || entry.rank}
                    className="flex items-center justify-between gap-3 rounded-2xl bg-zinc-950/90 border border-zinc-800/80 px-4 py-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-6 h-6 rounded-lg font-mono text-xs font-black flex items-center justify-center shrink-0 ${
                          entry.rank === 1
                            ? 'bg-amber-400 text-zinc-950'
                            : entry.rank === 2
                            ? 'bg-zinc-300 text-zinc-950'
                            : entry.rank === 3
                            ? 'bg-amber-700 text-white'
                            : 'bg-zinc-900 text-zinc-400'
                        }`}
                      >
                        {entry.rank}
                      </span>
                      <div className="truncate">
                        <div className="text-sm font-bold text-zinc-100 truncate">
                          {entry.display_name}
                        </div>
                        <div className="text-[11px] font-mono text-zinc-500">
                          ACC {entry.best_accuracy ?? entry.accuracy ?? entry.avg_accuracy ?? 0}% •{' '}
                          {entry.sessions_completed ?? entry.total_sessions ?? entry.races_completed ?? 1} RACE
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="font-mono text-sm font-black text-red-400 flex items-center gap-1 justify-end">
                        {entry.rank === 1 && <Award className="w-3.5 h-3.5 text-amber-400" />}
                        {entry.best_score ?? entry.high_score ?? entry.total_score ?? 0}
                      </div>
                      <div className="text-[10px] font-mono text-zinc-500">PTS</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </aside>
      </div>
    </main>
  );
}