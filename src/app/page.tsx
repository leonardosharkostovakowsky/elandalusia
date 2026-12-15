'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { supabase, ensureAnonymousSession } from '@/lib/supabase';
import { errorMessage } from '@/lib/cn';
import { Paddock } from '@/components/Paddock';
import { Cockpit } from '@/components/Cockpit';
import { Results } from '@/components/Results';
import {
  ExamMode,
  PublicQuestion,
  AnswerEvaluation,
  ExamSession,
  LeaderboardEntry,
  LapRecord,
} from '@/types/exam';

export default function ElandalusiaSimulator() {
  const [userId, setUserId] = useState<string | null>(null);
  const [driverName, setDriverName] = useState('');
  const [savedProfile, setSavedProfile] = useState<{
    display_name: string;
    recovery_code: string;
  } | null>(null);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [splashDone, setSplashDone] = useState(false);
  const [splashDone, setSplashDone] = useState(false);
  const [splashKey, setSplashKey] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // State Ujian & Telemetri
  const [activeSession, setActiveSession] = useState<ExamSession | null>(null);
  const [questions, setQuestions] = useState<PublicQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [evaluation, setEvaluation] = useState<AnswerEvaluation | null>(null);
  const [submittingAnswer, setSubmittingAnswer] = useState(false);
  const [startingMode, setStartingMode] = useState<ExamMode | null>(null);
  const [lapHistory, setLapHistory] = useState<LapRecord[]>([]);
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
      } catch (err: unknown) {
        setErrorMsg(errorMessage(err, 'Gagal menghubungkan ke Supabase.'));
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

  async function handleSaveDriver(e: FormEvent) {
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
    setSplashKey((prev) => prev + 1); // Memaksa animasi CSS diputar ulang dari awal (0%)
    setSplashDone(false);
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
        .map((qid: string) => (qData as PublicQuestion[] | null)?.find((q) => q.id === qid))
        .filter(Boolean) as PublicQuestion[];

      setActiveSession(sessionData as ExamSession);
      setQuestions(orderedQuestions);
      setCurrentIndex(0);
      setSelectedOption(null);
      setEvaluation(null);
      setLapHistory([]);
      setStreak(0);
    } catch (err: unknown) {
      setErrorMsg(errorMessage(err, 'Gagal memulai sesi simulasi.'));
    } finally {
      setStartingMode(null);
    }
  }

  async function handleLockAnswer(optionId: string) {
    if (!activeSession || evaluation || submittingAnswer) return;
    const currentQ = questions[currentIndex];
    if (!currentQ) return;

    type ShuffledOption = PublicQuestion['options'][number] & { origin_id?: string };
    const optionsList = currentQ.options as ShuffledOption[];
    const chosenOpt = optionsList.find((o) => o.id === optionId);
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
      const matchedDisplayOpt = optionsList.find(
        (o) => (o.origin_id || o.id) === evalResult.correct_answer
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
          correct: evalResult.is_correct,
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
    } catch (err: unknown) {
      setErrorMsg(errorMessage(err, 'Gagal mengunci jawaban.'));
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
    } catch (err: unknown) {
      setErrorMsg(errorMessage(err, 'Gagal menyelesaikan sesi.'));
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

  return (
    <>
      {!splashDone && (
        <div
          key={splashKey}
          onAnimationEnd={(e) => {
            if (e.target === e.currentTarget && !loadingAuth && startingMode === null) {
              setSplashDone(true);
            }
          }}
          className="animate-splash-overlay fixed inset-0 z-50 flex flex-col items-center justify-center gap-6 bg-black px-4"
        >
          <div className="animate-logo-drift flex flex-col items-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/logonih.jpeg"
              alt="ELANDALUSIA Emblem"
              className="h-44 w-auto object-contain sm:h-56"
            />
          </div>
          <div role="status" className="font-mono text-[11px] uppercase tracking-[0.26em] text-fg-2">
            {startingMode ? 'Preparing starting grid…' : 'Initializing medical telemetry…'}
          </div>
        </div>
      )}
      
      {activeSession && activeSession.status === 'COMPLETED' ? (
        <Results
          session={activeSession}
          driverName={savedProfile?.display_name}
          lapHistory={lapHistory}
          onBack={handleBackToPaddock}
        />
      ) : activeSession && questions.length > 0 ? (
        <Cockpit
          session={activeSession}
          questions={questions}
          index={currentIndex}
          selected={selectedOption}
          evaluation={evaluation}
          submitting={submittingAnswer}
          streak={streak}
          errorMsg={errorMsg}
          confirmEndOpen={confirmEndOpen}
          endingEarly={endingEarly}
          onSelect={handleLockAnswer}
          onNext={handleNextOrFinish}
          onRequestEnd={() => setConfirmEndOpen(true)}
          onCancelEnd={() => setConfirmEndOpen(false)}
          onConfirmEnd={handleFinishSessionNow}
        />
      ) : (
        <Paddock
          userId={userId}
          driverName={driverName}
          onDriverNameChange={setDriverName}
          savedProfile={savedProfile}
          errorMsg={errorMsg}
          startingMode={startingMode}
          leaderboard={leaderboard}
          onSaveDriver={handleSaveDriver}
          onStartExam={handleStartExam}
        />
      )}
    </>
  );
}