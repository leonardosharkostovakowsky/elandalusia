'use client';

import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  Image as ImageIcon,
  PlusCircle,
  Search,
  ShieldCheck,
  Trash2,
  XCircle,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { Corners, Label, Readout, SectionHead, Wordmark } from '@/components/primitives';
import { cn } from '@/lib/cn';

interface QuestionItem {
  id: string;
  source_page: number;
  question_text: string;
  options: { id: string; text: string }[];
  correct_answer: string;
  explanation: string;
  question_images?: { image_url: string; description: string }[];
}

const LETTERS = ['A', 'B', 'C', 'D', 'E'] as const;

export default function AdminRaceControlPage() {
  const [questions, setQuestions] = useState<QuestionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [userId, setUserId] = useState<string>('');
  const [query, setQuery] = useState('');
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);

  // Form state (defaults unchanged from the original admin page)
  const [id, setId] = useState('FBS2-2025-051');
  const [sourcePage, setSourcePage] = useState(1);
  const [questionText, setQuestionText] = useState('');
  const [opts, setOpts] = useState<string[]>(['', '', '', '', '']);
  const [correctAnswer, setCorrectAnswer] = useState('A');
  const [explanation, setExplanation] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [imageDesc, setImageDesc] = useState('');

  const fetchQuestions = useCallback(async () => {
    let {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session) {
      const { data: anonData } = await supabase.auth.signInAnonymously();
      session = anonData.session;
    }
    if (session?.user?.id) setUserId(session.user.id);

    const { data, error } = await supabase
      .from('questions')
      .select(
        'id, source_page, question_text, options, correct_answer, explanation, question_images(image_url, description)'
      )
      .order('id', { ascending: true });

    if (error) {
      setStatusMsg({ type: 'err', text: `Gagal memuat soal: ${error.message}` });
    } else if (data) {
      setQuestions(data as QuestionItem[]);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial data load; state updates happen after awaits
    fetchQuestions();
  }, [fetchQuestions]);

  const handleAddQuestion = async (e: FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);

    const optionsJson = LETTERS.map((letter, idx) => ({
      id: letter,
      text: opts[idx],
      origin: correctAnswer === letter ? 'source_answer' : 'ai_generated',
    }));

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

    let imageWarning = '';
    if (imageUrl.trim()) {
      const { error: imgError } = await supabase.from('question_images').insert({
        question_id: id.trim(),
        image_url: imageUrl.trim(),
        original_page: Number(sourcePage),
        description: imageDesc.trim() || 'Gambar pendukung soal FBS 2',
      });
      if (imgError) imageWarning = ` Namun gambar gagal disimpan: ${imgError.message}`;
    }

    setStatusMsg({
      type: imageWarning ? 'err' : 'ok',
      text: `Soal ${id} berhasil disimpan!${imageWarning}`,
    });
    setQuestionText('');
    setOpts(['', '', '', '', '']);
    setExplanation('');
    setImageUrl('');
    setImageDesc('');
    fetchQuestions();
  };

  const confirmDelete = async () => {
    const qId = pendingDelete;
    setPendingDelete(null);
    if (!qId) return;
    const { error } = await supabase.from('questions').delete().eq('id', qId);
    if (error) {
      setStatusMsg({ type: 'err', text: `Gagal hapus: ${error.message}` });
    } else {
      fetchQuestions();
    }
  };

  const filtered = useMemo(() => {
    const t = query.trim().toLowerCase();
    if (!t) return questions;
    return questions.filter(
      (q) => q.id.toLowerCase().includes(t) || q.question_text.toLowerCase().includes(t)
    );
  }, [questions, query]);

  const illustrated = questions.filter((q) => q.question_images && q.question_images.length > 0).length;

  return (
    <div className="min-h-screen bg-ink">
      <div className="flex h-[3px] w-full">
        <span className="w-24 bg-racing" />
        <span className="w-8 bg-gold" />
        <span className="flex-1 bg-line/60" />
      </div>

      <ConfirmDialog
        open={pendingDelete !== null}
        eyebrow="Race control • Destructive action"
        title="Hapus Soal?"
        cancelLabel="Batal"
        confirmLabel="Ya, Hapus"
        onCancel={() => setPendingDelete(null)}
        onConfirm={confirmDelete}
      >
        Soal <strong className="font-mono font-medium text-fg">{pendingDelete}</strong> akan dihapus dari
        bank soal.
      </ConfirmDialog>

      <header className="border-b border-line">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 md:px-8">
          <Wordmark sub={false} />
          <Link href="/" className="btn btn-secondary !min-h-10">
            <ArrowLeft className="h-4 w-4" aria-hidden /> Simulator Utama
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 pb-20 pt-10 md:px-8 md:pt-14">
        {/* Title */}
        <div className="flex flex-wrap items-end justify-between gap-8">
          <div>
            <div className="flex items-center gap-3">
              <ShieldCheck className="h-4 w-4 text-racing-bright" aria-hidden />
              <Label tone="red">Race control • Admin</Label>
            </div>
            <h1 className="mt-5 font-display text-4xl font-semibold uppercase leading-none tracking-tight md:text-5xl">
              Race Control
            </h1>
            <p className="mt-4 max-w-xl font-dense text-sm leading-relaxed text-fg-2">
              Verifikasi &amp; input arsip SOAL FBS 2 Tahun 2025 (Hal. 1–11).
            </p>
          </div>
          <div className="flex gap-10">
            <Readout label="Bank soal" value={loading ? '—' : questions.length} />
            <Readout label="Bergambar" value={loading ? '—' : illustrated} tone="gold" />
          </div>
        </div>

        {/* RLS notice (unchanged logic: shown when no rows are visible) */}
        {!loading && questions.length === 0 && (
          <div role="note" className="mt-10 flex items-start gap-4 border border-gold/50 bg-gold/5 p-5">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden />
            <div className="min-w-0 text-sm">
              <p className="font-display text-base font-semibold text-fg">
                Sesi Admin Belum Terdaftar di Kebijakan RLS Supabase
              </p>
              <p className="mt-2 text-fg-2">
                Salin ID sesi browser ini:{' '}
                <code className="select-all border border-line bg-ink px-2 py-0.5 font-mono text-xs text-fg">
                  {userId || 'memuat...'}
                </code>{' '}
                lalu jalankan SQL berikut di Supabase:
              </p>
              <pre className="mt-3 overflow-x-auto border border-line bg-ink p-3 font-mono text-[11px] text-ok">
                {`INSERT INTO public.admin_users (user_id) VALUES ('${userId}') ON CONFLICT DO NOTHING;`}
              </pre>
            </div>
          </div>
        )}

        {statusMsg && (
          <div
            role="status"
            className={cn(
              'mt-8 flex items-start gap-3 border px-4 py-3 text-sm text-fg',
              statusMsg.type === 'ok' ? 'border-ok/60 bg-ok/10' : 'border-bad/60 bg-bad/10'
            )}
          >
            {statusMsg.type === 'ok' ? (
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-ok" aria-hidden />
            ) : (
              <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-bad" aria-hidden />
            )}
            <span>{statusMsg.text}</span>
          </div>
        )}

        <div className="mt-12 grid gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Entry form */}
          <form onSubmit={handleAddQuestion} className="h-fit lg:col-span-5">
            <SectionHead index="01" label="Input soal baru" title="Tambah butir soal" />
            <div className="relative mt-6 space-y-5 border border-line bg-ink-2 p-5 md:p-6">
              <Corners />
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="q-id">
                    <Label>ID soal</Label>
                  </label>
                  <input id="q-id" value={id} onChange={(e) => setId(e.target.value)} required className="field mt-2.5 font-mono" />
                </div>
                <div>
                  <label htmlFor="q-page">
                    <Label>Halaman PDF (1–11)</Label>
                  </label>
                  <input
                    id="q-page"
                    type="number"
                    min={1}
                    max={11}
                    value={sourcePage}
                    onChange={(e) => setSourcePage(Number(e.target.value))}
                    required
                    className="field mt-2.5 font-mono"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="q-text">
                  <Label>Pertanyaan</Label>
                </label>
                <textarea
                  id="q-text"
                  rows={4}
                  value={questionText}
                  onChange={(e) => setQuestionText(e.target.value)}
                  required
                  placeholder="Salin teks soal dari SOAL FBS 2 Tahun 2025.pdf..."
                  className="field mt-2.5"
                />
              </div>

              <fieldset>
                <legend>
                  <Label>Opsi jawaban</Label>
                </legend>
                <div className="mt-2.5 space-y-2">
                  {LETTERS.map((letter, idx) => (
                    <div key={letter} className="flex items-stretch">
                      <span
                        className={cn(
                          'flex w-11 shrink-0 items-center justify-center border border-r-0 font-mono text-sm',
                          correctAnswer === letter ? 'border-ok bg-ok/20 text-fg' : 'border-line text-fg-2'
                        )}
                      >
                        {letter}
                      </span>
                      <input
                        value={opts[idx]}
                        onChange={(e) =>
                          setOpts((prev) => prev.map((v, i) => (i === idx ? e.target.value : v)))
                        }
                        required
                        aria-label={`Opsi ${letter}`}
                        placeholder={`Opsi ${letter}`}
                        className="field"
                      />
                    </div>
                  ))}
                </div>
              </fieldset>

              <div>
                <label htmlFor="q-key">
                  <Label>Kunci jawaban</Label>
                </label>
                <select
                  id="q-key"
                  value={correctAnswer}
                  onChange={(e) => setCorrectAnswer(e.target.value)}
                  className="field mt-2.5"
                >
                  {LETTERS.map((l) => (
                    <option key={l} value={l}>
                      Pilihan {l}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="q-exp">
                  <Label>Pembahasan akademik</Label>
                </label>
                <textarea
                  id="q-exp"
                  rows={3}
                  value={explanation}
                  onChange={(e) => setExplanation(e.target.value)}
                  required
                  placeholder="Penjelasan konsep anatomi / fisiologi / biokimia..."
                  className="field mt-2.5"
                />
              </div>

              <div className="space-y-2.5 border-t border-line pt-5">
                <label htmlFor="q-img" className="flex items-center gap-2">
                  <ImageIcon className="h-3.5 w-3.5 text-fg-2" aria-hidden />
                  <Label>Path gambar opsional (folder public/)</Label>
                </label>
                <input
                  id="q-img"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="/images/questions/fbs2-hal1-giardia.png"
                  className="field font-mono text-xs"
                />
                <input
                  value={imageDesc}
                  onChange={(e) => setImageDesc(e.target.value)}
                  aria-label="Keterangan gambar"
                  placeholder="Keterangan gambar (opsional)"
                  className="field"
                />
              </div>

              <button type="submit" className="btn btn-primary w-full">
                <PlusCircle className="h-4 w-4" aria-hidden /> Simpan &amp; publish soal
              </button>
            </div>
          </form>

          {/* Question bank */}
          <section className="lg:col-span-7" aria-labelledby="bank-title">
            <SectionHead
              index="02"
              label="Arsip"
              title="Bank soal FBS 2"
              aside={
                <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-fg-2">
                  {loading ? 'Memuat…' : `${filtered.length} / ${questions.length} butir`}
                </span>
              }
            />
            <h3 id="bank-title" className="sr-only">
              Daftar soal
            </h3>

            <div className="relative mt-6">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-3" aria-hidden />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Cari soal berdasarkan ID atau teks"
                placeholder="Cari ID atau teks soal"
                className="field !pl-10"
              />
            </div>

            <ul className="mt-4 max-h-[78vh] space-y-3 overflow-y-auto pr-1">
              {filtered.map((q) => (
                <li key={q.id} className="border border-line bg-ink-2 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="border border-racing/50 px-2 py-0.5 font-mono text-xs text-racing-bright">
                        {q.id}
                      </span>
                      <Label>Hal. {q.source_page}</Label>
                      <span className="border border-ok/60 px-2 py-0.5 font-mono text-[11px] uppercase tracking-[0.12em] text-ok">
                        Kunci {q.correct_answer}
                      </span>
                      {q.question_images && q.question_images.length > 0 && (
                        <span className="flex items-center gap-1.5 border border-line px-2 py-0.5 font-mono text-[11px] uppercase tracking-[0.12em] text-fg-2">
                          <ImageIcon className="h-3 w-3" aria-hidden /> Bergambar
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setPendingDelete(q.id)}
                      className="flex h-9 w-9 items-center justify-center text-fg-2 transition-colors hover:text-bad"
                      title="Hapus soal"
                      aria-label={`Hapus soal ${q.id}`}
                    >
                      <Trash2 className="h-4 w-4" aria-hidden />
                    </button>
                  </div>

                  <p className="mt-3 whitespace-pre-line font-sans text-sm leading-relaxed text-fg">
                    {q.question_text}
                  </p>

                  <details className="group mt-3">
                    <summary className="cursor-pointer select-none font-mono text-[11px] uppercase tracking-[0.14em] text-fg-2 hover:text-gold">
                      Opsi &amp; pembahasan
                    </summary>
                    <ul className="mt-3 space-y-1.5 font-dense text-[13px]">
                      {q.options?.map((o) => (
                        <li
                          key={o.id}
                          className={cn('flex gap-3', o.id === q.correct_answer ? 'text-fg' : 'text-fg-2')}
                        >
                          <span className={cn('w-4 font-mono', o.id === q.correct_answer && 'text-ok')}>
                            {o.id}
                          </span>
                          <span>{o.text}</span>
                        </li>
                      ))}
                    </ul>
                    <p className="mt-3 border-t border-line pt-3 font-dense text-[13px] leading-relaxed text-fg-2">
                      <span className="text-fg">Pembahasan:</span> {q.explanation}
                    </p>
                  </details>
                </li>
              ))}
              {!loading && filtered.length === 0 && questions.length > 0 && (
                <li className="border border-line px-4 py-8 text-center font-mono text-xs uppercase tracking-[0.14em] text-fg-2">
                  Tidak ada soal yang cocok
                </li>
              )}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
