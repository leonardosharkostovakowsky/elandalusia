'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@supabase/supabase-js';
import { ShieldCheck, PlusCircle, Trash2, ArrowLeft, Image as ImageIcon, FileText, AlertTriangle } from 'lucide-react';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

interface QuestionItem {
  id: string;
  source_page: number;
  question_text: string;
  options: { id: string; text: string }[];
  correct_answer: string;
  explanation: string;
  question_images?: { image_url: string; description: string }[];
}

export default function AdminRaceControlPage() {
  const [questions, setQuestions] = useState<QuestionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [userId, setUserId] = useState<string>('');

  // Form state
  const [id, setId] = useState('FBS2-2025-051');
  const [sourcePage, setSourcePage] = useState(1);
  const [questionText, setQuestionText] = useState('');
  const [optA, setOptA] = useState('');
  const [optB, setOptB] = useState('');
  const [optC, setOptC] = useState('');
  const [optD, setOptD] = useState('');
  const [optE, setOptE] = useState('');
  const [correctAnswer, setCorrectAnswer] = useState('A');
  const [explanation, setExplanation] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [imageDesc, setImageDesc] = useState('');

  const initAndLoad = async () => {
    setLoading(true);
    let { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      const { data: anonData } = await supabase.auth.signInAnonymously();
      session = anonData.session;
    }
    if (session?.user?.id) {
      setUserId(session.user.id);
    }

    const { data, error } = await supabase
      .from('questions')
      .select('id, source_page, question_text, options, correct_answer, explanation, question_images(image_url, description)')
      .order('id', { ascending: true });

    if (error) {
      setStatusMsg({ type: 'err', text: `Gagal memuat soal: ${error.message}` });
    } else if (data) {
      setQuestions(data as QuestionItem[]);
    }
    setLoading(false);
  };

  useEffect(() => {
    initAndLoad();
  }, []);

  const handleAddQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);

    const optionsJson = [
      { id: 'A', text: optA, origin: correctAnswer === 'A' ? 'source_answer' : 'ai_generated' },
      { id: 'B', text: optB, origin: correctAnswer === 'B' ? 'source_answer' : 'ai_generated' },
      { id: 'C', text: optC, origin: correctAnswer === 'C' ? 'source_answer' : 'ai_generated' },
      { id: 'D', text: optD, origin: correctAnswer === 'D' ? 'source_answer' : 'ai_generated' },
      { id: 'E', text: optE, origin: correctAnswer === 'E' ? 'source_answer' : 'ai_generated' },
    ];

    const { error } = await supabase.from('questions').insert({
      id: id.trim(),
      source_document: 'SOAL FBS 2 Tahun 2025_2.pdf',
      source_section: 'SOAL MDE FBS 2',
      source_page: Number(sourcePage),
      question_text: questionText,
      options: optionsJson,
      correct_answer: correctAnswer,
      explanation,
      source_type: 'question_with_answer',
      verification_status: 'PUBLISHED',
      is_published: true,
    });

    if (error) {
      setStatusMsg({ type: 'err', text: `Error simpan: ${error.message}` });
      return;
    }

    if (imageUrl.trim()) {
      await supabase.from('question_images').insert({
        question_id: id.trim(),
        image_url: imageUrl.trim(),
        original_page: Number(sourcePage),
        description: imageDesc.trim() || 'Gambar pendukung soal FBS 2',
      });
    }

    setStatusMsg({ type: 'ok', text: `Soal ${id} berhasil disimpan!` });
    setQuestionText('');
    setOptA('');
    setOptB('');
    setOptC('');
    setOptD('');
    setOptE('');
    setExplanation('');
    setImageUrl('');
    setImageDesc('');
    initAndLoad();
  };

  const handleDelete = async (qId: string) => {
    if (!confirm(`Hapus soal ${qId}?`)) return;
    const { error } = await supabase.from('questions').delete().eq('id', qId);
    if (error) {
      setStatusMsg({ type: 'err', text: `Gagal hapus: ${error.message}` });
    } else {
      initAndLoad();
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0C10] text-zinc-100 p-6 font-sans">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-[#14161D] border border-zinc-800 rounded-2xl p-5 mb-6">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-8 h-8 text-[#E10600]" />
            <div>
              <h1 className="text-lg font-black tracking-wider uppercase">ELANDALUSIA • RACE CONTROL ADMIN</h1>
              <p className="text-xs text-zinc-400">Verifikasi & Input Arsip SOAL FBS 2 Tahun 2025 (Hal. 1–11)</p>
            </div>
          </div>
          <Link
            href="/"
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold transition"
          >
            <ArrowLeft className="w-4 h-4" /> Simulator Utama
          </Link>
        </div>

        {/* Peringatan jika masih 0 butir */}
        {!loading && questions.length === 0 && (
          <div className="bg-amber-950/50 border border-amber-500/40 rounded-2xl p-4 mb-6 text-xs text-amber-200 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold mb-1">Sesi Admin Belum Terdaftar di Kebijakan RLS Supabase</p>
              <p className="text-amber-300/90">
                Salin ID sesi browser ini: <code className="bg-black/50 px-2 py-0.5 rounded text-white select-all">{userId || 'memuat...'}</code> lalu jalankan SQL berikut di Supabase:
              </p>
              <pre className="mt-2 bg-black/70 p-2.5 rounded-lg text-[11px] text-emerald-300 overflow-x-auto">
                {`INSERT INTO public.admin_users (user_id) VALUES ('${userId}') ON CONFLICT DO NOTHING;`}
              </pre>
            </div>
          </div>
        )}

        {statusMsg && (
          <div className={`p-3.5 rounded-xl mb-6 text-xs font-medium ${statusMsg.type === 'ok' ? 'bg-emerald-950/60 border border-emerald-500/40 text-emerald-300' : 'bg-red-950/60 border border-red-500/40 text-red-300'}`}>
            {statusMsg.text}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Form Input */}
          <form onSubmit={handleAddQuestion} className="lg:col-span-5 bg-[#14161D] border border-zinc-800 rounded-2xl p-6 space-y-4 h-fit">
            <div className="flex items-center gap-2 text-[#E10600] text-xs font-bold tracking-wider uppercase">
              <PlusCircle className="w-4 h-4" /> Input Soal Baru
            </div>
            <h2 className="text-xl font-black">TAMBAH BUTIR SOAL FBS 2</h2>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] text-zinc-400 block mb-1">ID Soal</label>
                <input value={id} onChange={(e) => setId(e.target.value)} required className="w-full bg-[#0B0C10] border border-zinc-800 rounded-xl px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="text-[11px] text-zinc-400 block mb-1">Halaman PDF (1–11)</label>
                <input type="number" min={1} max={11} value={sourcePage} onChange={(e) => setSourcePage(Number(e.target.value))} required className="w-full bg-[#0B0C10] border border-zinc-800 rounded-xl px-3 py-2 text-sm" />
              </div>
            </div>

            <div>
              <label className="text-[11px] text-zinc-400 block mb-1">Pertanyaan</label>
              <textarea rows={3} value={questionText} onChange={(e) => setQuestionText(e.target.value)} required placeholder="Salin teks soal dari SOAL FBS 2 Tahun 2025.pdf..." className="w-full bg-[#0B0C10] border border-zinc-800 rounded-xl px-3 py-2 text-sm" />
            </div>

            {(['A', 'B', 'C', 'D', 'E'] as const).map((letter, idx) => {
              const vals = [optA, optB, optC, optD, optE];
              const setters = [setOptA, setOptB, setOptC, setOptD, setOptE];
              return (
                <input
                  key={letter}
                  value={vals[idx]}
                  onChange={(e) => setters[idx](e.target.value)}
                  required
                  placeholder={`Opsi ${letter}`}
                  className="w-full bg-[#0B0C10] border border-zinc-800 rounded-xl px-3 py-2 text-sm"
                />
              );
            })}

            <div>
              <label className="text-[11px] text-zinc-400 block mb-1">Kunci Jawaban</label>
              <select value={correctAnswer} onChange={(e) => setCorrectAnswer(e.target.value)} className="w-full bg-[#0B0C10] border border-zinc-800 rounded-xl px-3 py-2 text-sm">
                {['A', 'B', 'C', 'D', 'E'].map((l) => (
                  <option key={l} value={l}>Pilihan {l}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[11px] text-zinc-400 block mb-1">Pembahasan Akademik</label>
              <textarea rows={2} value={explanation} onChange={(e) => setExplanation(e.target.value)} required placeholder="Penjelasan konsep anatomi / fisiologi / biokimia..." className="w-full bg-[#0B0C10] border border-zinc-800 rounded-xl px-3 py-2 text-sm" />
            </div>

            <div className="space-y-2 pt-1">
              <label className="text-[11px] text-zinc-400 flex items-center gap-1.5">
                <ImageIcon className="w-3.5 h-3.5" /> Path Gambar Opsional (di folder public/)
              </label>
              <input value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="/images/questions/fbs2-hal1-giardia.png" className="w-full bg-[#0B0C10] border border-zinc-800 rounded-xl px-3 py-2 text-sm" />
              <input value={imageDesc} onChange={(e) => setImageDesc(e.target.value)} placeholder="Keterangan gambar (opsional)" className="w-full bg-[#0B0C10] border border-zinc-800 rounded-xl px-3 py-2 text-sm" />
            </div>

            <button type="submit" className="w-full bg-[#E10600] hover:bg-red-700 text-white font-bold py-3 rounded-xl text-sm tracking-wide transition">
              SIMPAN & PUBLISH SOAL
            </button>
          </form>

          {/* Daftar Bank Soal */}
          <div className="lg:col-span-7 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold tracking-wider uppercase text-zinc-400 mb-2">
              <FileText className="w-4 h-4 text-amber-400" />
              BANK SOAL FBS 2 ({loading ? 'MEMUAT...' : `${questions.length} BUTIR`})
            </div>

            <div className="space-y-3 max-h-[82vh] overflow-y-auto pr-1">
              {questions.map((q) => (
                <div key={q.id} className="bg-[#14161D] border border-zinc-800 rounded-2xl p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-md bg-red-950 text-[#E10600] font-mono text-xs font-bold">{q.id}</span>
                      <span className="text-[11px] text-zinc-400">Hal. {q.source_page}</span>
                      <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 text-[11px] font-bold">Kunci: {q.correct_answer}</span>
                      {q.question_images && q.question_images.length > 0 && (
                        <span className="px-2 py-0.5 rounded bg-sky-950 text-sky-300 text-[11px] flex items-center gap-1">
                          <ImageIcon className="w-3 h-3" /> Bergambar
                        </span>
                      )}
                    </div>
                    <button onClick={() => handleDelete(q.id)} className="text-zinc-500 hover:text-red-400 p-1" title="Hapus soal">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-sm text-zinc-200 leading-relaxed">{q.question_text}</p>
                  <p className="text-xs text-zinc-400 bg-[#0B0C10] p-2.5 rounded-xl border border-zinc-800/80">
                    <strong className="text-zinc-300">Pembahasan:</strong> {q.explanation}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}