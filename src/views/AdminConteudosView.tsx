import React, { useRef, useState } from 'react';
import { useLearning } from '../store/LearningContext';
import type { FlashcardItem, LessonItem, MindMapData } from '../types/learning';

export function AdminConteudosView() {
  const { disciplines, lessons, flashcards, publishLesson, setRoute, setActiveLessonId } =
    useLearning();

  const [subject, setSubject] = useState(disciplines[0]?.name || 'Informática');
  const [dayLabel, setDayLabel] = useState('DIA 09');
  const [format, setFormat] = useState('Aula regular');
  const [title, setTitle] = useState('Aula 09 • Segurança da Informação e Criptografia');
  const [content, setContent] = useState(
    'Conceitos de confidencialidade, integridade, disponibilidade e autenticidade. Criptografia simétrica (AES) vs assimétrica (RSA), assinatura digital e certificados SSL/TLS.',
  );

  const [optSummary, setOptSummary] = useState(true);
  const [optMindmap, setOptMindmap] = useState(true);
  const [optFlashcards, setOptFlashcards] = useState(true);
  const [optQuiz, setOptQuiz] = useState(true);

  const [pipeStep1, setPipeStep1] = useState('Pronto');
  const [pipeStep2, setPipeStep2] = useState('Aguardando');
  const [pipeStep3, setPipeStep3] = useState('Aguardando');
  const [isPublishing, setIsPublishing] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [attachedFileName, setAttachedFileName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAttachedFileName(file.name);
    if (file.type.startsWith('text/') || file.name.endsWith('.md') || file.name.endsWith('.txt')) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string' && reader.result.trim()) {
          setContent(reader.result.slice(0, 4000));
        }
      };
      reader.readAsText(file);
    }
  };

  const handleSaveDraft = () => {
    const lessonId = `lesson-draft-${Date.now()}`;
    const draftLesson: LessonItem = {
      id: lessonId,
      dayLabel,
      lessonLabel: `${title.split('•')[0].trim()} • ${subject}`,
      subject,
      title: title.trim() || 'Nova Aula',
      format,
      content,
      status: 'Rascunho',
      mindmapId: 'mm-osi',
      flashcardCount: 0,
      summary: {
        headline: title.trim() || 'Nova Aula',
        overview: content.slice(0, 140),
        readTime: '3 min',
        keyPoints: [content.slice(0, 180)],
      },
      quizQuestions: [],
    };
    publishLesson(draftLesson);
    setErrorMsg('');
    setFeedback('Rascunho salvo.');
  };

  const handlePublishWithAi = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsPublishing(true);
    setFeedback('');
    setErrorMsg('');
    setPipeStep1('Extraindo...');
    setPipeStep2('Processando...');
    setPipeStep3('Aguardando');

    try {
      const response = await fetch('/api/ai/generate-lesson-bundle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject,
          day: dayLabel,
          format,
          title,
          content,
          options: {
            summary: optSummary,
            mindmap: optMindmap,
            flashcards: optFlashcards,
            quiz: optQuiz,
          },
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Erro ao executar a esteira de IA.');
      }

      setPipeStep1('Concluído');
      setPipeStep2('Gerado');
      setPipeStep3('Gerado');

      const lessonId = `lesson-${Date.now()}`;
      const mapId = `mm-${Date.now()}`;

      const generatedMap: MindMapData | undefined = optMindmap && data.mindmap
        ? {
            id: mapId,
            lessonId,
            lessonLabel: `${title.split('•')[0].trim()} • ${subject}`,
            title: `Mapa Mental: ${title.replace(/^Aula \d+\s*•\s*/i, '')}`,
            centralTitle: data.mindmap.centralTitle || title,
            centralCategory: data.mindmap.centralCategory || 'Conceito Central',
            centralDesc: data.mindmap.centralDesc || content.slice(0, 120),
            branches: (data.mindmap.branches || []).map((b: any, bIdx: number) => ({
              id: `${mapId}-b-${bIdx}`,
              title: b.title,
              category: b.category,
              description: b.description,
              tone: b.tone === 'amber' || b.tone === 'green' ? b.tone : 'blue',
              nodes: (b.nodes || []).map((n: any, nIdx: number) => ({
                id: `${mapId}-b-${bIdx}-n-${nIdx}`,
                title: n.title,
                subtitle: n.subtitle,
                category: n.category,
                description: n.description,
              })),
            })),
          }
        : undefined;

      const generatedCards: FlashcardItem[] =
        optFlashcards && Array.isArray(data.flashcards)
          ? data.flashcards.map((fc: any, idx: number) => ({
              id: `fc-${lessonId}-${idx}`,
              lessonId,
              tag: fc.tag || `${subject} • Gerado pela IA`,
              q: fc.q,
              a: fc.a,
            }))
          : [];

      const generatedQuiz =
        optQuiz && Array.isArray(data.quiz)
          ? data.quiz.map((q: any, idx: number) => ({
              id: `q-${lessonId}-${idx}`,
              question: q.question,
              options: q.options || [],
              correctIndex: Number(q.correctIndex ?? 0),
              explanation: q.explanation || '',
              topicTag: q.topicTag || subject,
            }))
          : [];

      const newLesson: LessonItem = {
        id: lessonId,
        dayLabel,
        lessonLabel: `${title.split('•')[0].trim()} • ${subject}`,
        subject,
        title: title.trim() || 'Nova Aula',
        format,
        content,
        status: 'Publicado',
        mindmapId: generatedMap ? generatedMap.id : 'mm-osi',
        flashcardCount: generatedCards.length,
        quizScore: undefined,
        summary: data.summary || {
          headline: title,
          overview: content.slice(0, 140),
          readTime: '4 min',
          keyPoints: [content],
        },
        quizQuestions: generatedQuiz,
      };

      publishLesson(newLesson, generatedCards, generatedMap);
      setFeedback('Aula publicada e artefatos gerados pela IA.');
    } catch (err) {
      setPipeStep1('Pronto');
      setPipeStep2('Erro');
      setPipeStep3('Erro');
      setErrorMsg(err instanceof Error ? err.message : 'Erro ao publicar aula.');
    } finally {
      setIsPublishing(false);
    }
  };

  const handleLoadIntoForm = (lesson: LessonItem) => {
    setSubject(lesson.subject);
    setDayLabel(lesson.dayLabel);
    setFormat(lesson.format);
    setTitle(lesson.title);
    setContent(lesson.content);
    setFeedback(`Editando "${lesson.title}"`);
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Page Header */}
      <header className="flex flex-col xl:flex-row xl:items-center justify-between gap-gutter-md">
        <div>
          <span className="inline-block px-gutter-sm py-gutter-xs rounded-full bg-ice-tint text-light-primary font-label text-label-sm mb-gutter-xs">
            Área Administrativa
          </span>
          <h1 className="font-headline text-display-lg-mobile md:text-headline-lg text-light-on-surface">
            Gestão de Conteúdos e IA
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Cadastre aulas, PDFs ou roteiros e gere automaticamente resumos, mapas mentais, flashcards e quizzes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-sm">
          <span className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-lowest border border-light-outline-variant font-mono text-label-md text-light-on-surface tabular-nums whitespace-nowrap">
            {16 + lessons.length} aulas ativas
          </span>
          <span className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-secondary-container text-light-on-secondary-container font-mono text-label-md tabular-nums whitespace-nowrap">
            {138 + flashcards.length} cartões gerados
          </span>
        </div>
      </header>

      {/* Content Creation Form + AI Pipeline Preview */}
      <section
        aria-label="Cadastro de novo conteúdo"
        className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg items-stretch"
      >
        {/* Form Card (2 cols) */}
        <form
          onSubmit={handlePublishWithAi}
          className="lg:col-span-2 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md"
        >
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Inserir nova aula ou material
            </h2>
            {feedback && <span className="font-label text-label-md text-success">{feedback}</span>}
            {errorMsg && (
              <span className="font-label text-label-md text-light-error">{errorMsg}</span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between gap-gutter-xs">
                <label
                  htmlFor="input-subject"
                  className="font-label text-label-md text-light-on-surface-variant"
                >
                  Disciplina
                </label>
                <button
                  type="button"
                  onClick={() => setRoute('admin-disciplinas')}
                  className="font-label text-label-sm text-light-secondary hover:underline whitespace-nowrap"
                >
                  + Nova disciplina
                </button>
              </div>
              <select
                id="input-subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-gutter-sm py-gutter-xs font-body text-body-md text-light-on-surface focus:border-light-secondary focus:ring-light-secondary"
              >
                {disciplines.map((d) => (
                  <option key={d.id} value={d.name}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <label
                htmlFor="input-day"
                className="font-label text-label-md text-light-on-surface-variant"
              >
                Dia no Calendário
              </label>
              <select
                id="input-day"
                value={dayLabel}
                onChange={(e) => setDayLabel(e.target.value)}
                className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-gutter-sm py-gutter-xs font-body text-body-md text-light-on-surface focus:border-light-secondary focus:ring-light-secondary"
              >
                <option value="DIA 09">DIA 09</option>
                <option value="DIA 10">DIA 10</option>
                <option value="DIA 11">DIA 11</option>
                <option value="DIA 14 • Revisão">DIA 14 • Revisão</option>
                <option value="DIA 15">DIA 15</option>
              </select>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <label
                htmlFor="input-type"
                className="font-label text-label-md text-light-on-surface-variant"
              >
                Formato
              </label>
              <select
                id="input-type"
                value={format}
                onChange={(e) => setFormat(e.target.value)}
                className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-gutter-sm py-gutter-xs font-body text-body-md text-light-on-surface focus:border-light-secondary focus:ring-light-secondary"
              >
                <option value="Aula regular">Aula regular</option>
                <option value="Revisão">Revisão</option>
                <option value="Revisão + Simulado">Revisão + Simulado</option>
              </select>
            </div>
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <label
              htmlFor="input-title"
              className="font-label text-label-md text-light-on-surface-variant"
            >
              Título da aula
            </label>
            <input
              id="input-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-gutter-sm py-gutter-xs font-body text-body-md text-light-on-surface focus:border-light-secondary focus:ring-light-secondary"
            />
          </div>

          {/* File Upload / Base Text */}
          <div className="flex flex-col gap-gutter-xs">
            <label
              htmlFor="input-content"
              className="font-label text-label-md text-light-on-surface-variant"
            >
              Conteúdo base, transcrição ou material de apoio
            </label>
            <div className="p-gutter-md rounded-md border border-dashed border-light-outline-variant bg-ice-tint flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm mb-gutter-xs">
              <div className="flex items-center gap-gutter-sm">
                <span className="material-symbols-outlined text-light-primary text-[22px]" aria-hidden="true">
                  upload_file
                </span>
                <div>
                  <p className="font-label text-label-md text-light-on-surface">
                    {attachedFileName
                      ? `Arquivo anexado: ${attachedFileName}`
                      : 'Anexar PDF, slides ou arquivo de texto'}
                  </p>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    A IA extrai os conceitos-chave automaticamente.
                  </p>
                </div>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept=".txt,.md,.pdf,.doc,.docx"
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-md text-light-primary hover:bg-light-surface-container-low whitespace-nowrap"
              >
                Selecionar arquivo
              </button>
            </div>
            <textarea
              id="input-content"
              rows={3}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-gutter-sm py-gutter-xs font-body text-body-md text-light-on-surface focus:border-light-secondary focus:ring-light-secondary"
            />
          </div>

          {/* AI Auto-generation Toggles */}
          <div className="flex flex-col gap-gutter-sm pt-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface-variant">
              Gerar automaticamente com IA ao publicar
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
              <label className="flex items-center gap-gutter-sm p-gutter-sm rounded-md bg-light-surface-container-low border border-light-outline-variant cursor-pointer">
                <input
                  type="checkbox"
                  checked={optSummary}
                  onChange={(e) => setOptSummary(e.target.checked)}
                  className="rounded border-light-outline-variant text-light-secondary focus:ring-light-secondary"
                />
                <span className="font-label text-label-md text-light-on-surface">
                  Resumo estruturado
                </span>
              </label>
              <label className="flex items-center gap-gutter-sm p-gutter-sm rounded-md bg-light-surface-container-low border border-light-outline-variant cursor-pointer">
                <input
                  type="checkbox"
                  checked={optMindmap}
                  onChange={(e) => setOptMindmap(e.target.checked)}
                  className="rounded border-light-outline-variant text-light-secondary focus:ring-light-secondary"
                />
                <span className="font-label text-label-md text-light-on-surface">
                  Mapa Mental interativo
                </span>
              </label>
              <label className="flex items-center gap-gutter-sm p-gutter-sm rounded-md bg-light-surface-container-low border border-light-outline-variant cursor-pointer">
                <input
                  type="checkbox"
                  checked={optFlashcards}
                  onChange={(e) => setOptFlashcards(e.target.checked)}
                  className="rounded border-light-outline-variant text-light-secondary focus:ring-light-secondary"
                />
                <span className="font-label text-label-md text-light-on-surface">
                  Baralho de Flashcards
                </span>
              </label>
              <label className="flex items-center gap-gutter-sm p-gutter-sm rounded-md bg-light-surface-container-low border border-light-outline-variant cursor-pointer">
                <input
                  type="checkbox"
                  checked={optQuiz}
                  onChange={(e) => setOptQuiz(e.target.checked)}
                  className="rounded border-light-outline-variant text-light-secondary focus:ring-light-secondary"
                />
                <span className="font-label text-label-md text-light-on-surface">
                  Quiz Diagnóstico
                </span>
              </label>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-gutter-sm pt-gutter-sm">
            <button
              type="button"
              onClick={handleSaveDraft}
              className="inline-flex items-center justify-center px-gutter-lg py-gutter-sm rounded-full bg-light-surface-container-lowest text-light-primary border border-light-outline-variant font-label text-label-lg hover:bg-light-surface-container-low transition-colors duration-state-change whitespace-nowrap"
            >
              Salvar rascunho
            </button>
            <button
              type="submit"
              disabled={isPublishing}
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-state-change disabled:opacity-60 whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                {isPublishing ? 'hourglass_top' : 'auto_awesome'}
              </span>
              <span>{isPublishing ? 'Gerando com IA...' : 'Publicar e gerar com IA'}</span>
            </button>
          </div>
        </form>

        {/* AI Pipeline Status Card (1 col) */}
        <aside
          aria-label="Pipeline de geração IA"
          className="bg-light-primary text-light-on-primary rounded-lg p-gutter-lg flex flex-col justify-between gap-gutter-md"
        >
          <div className="flex flex-col gap-gutter-md">
            <header className="flex items-center gap-gutter-sm">
              <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-primary-container text-light-on-primary-container shrink-0">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  neurology
                </span>
              </span>
              <div>
                <h2 className="font-headline text-headline-sm text-light-on-primary">
                  Esteira LearnFlow IA
                </h2>
                <p className="font-label text-label-sm text-light-on-primary-container">
                  Conteúdo único, múltiplos formatos
                </p>
              </div>
            </header>

            <div className="flex flex-col gap-gutter-sm">
              <div className="p-gutter-sm rounded-md bg-light-primary-container flex items-center justify-between">
                <span className="font-label text-label-md text-light-on-primary">
                  1. Extração de conceitos
                </span>
                <span className="font-mono text-label-sm text-amber-highlight">{pipeStep1}</span>
              </div>
              <div className="p-gutter-sm rounded-md bg-light-primary-container flex items-center justify-between">
                <span className="font-label text-label-md text-light-on-primary">
                  2. Resumo + Mapa Mental
                </span>
                <span className="font-mono text-label-sm text-light-on-primary-container">
                  {pipeStep2}
                </span>
              </div>
              <div className="p-gutter-sm rounded-md bg-light-primary-container flex items-center justify-between">
                <span className="font-label text-label-md text-light-on-primary">
                  3. Flashcards + Quiz
                </span>
                <span className="font-mono text-label-sm text-light-on-primary-container">
                  {pipeStep3}
                </span>
              </div>
            </div>
          </div>

          <p className="font-body text-body-md text-light-on-primary-container text-pretty">
            Ao publicar, a aula entra automaticamente no Calendário de Estudos do aluno e libera os artefatos conectados.
          </p>
        </aside>
      </section>

      {/* Published Content Table */}
      <section
        aria-label="Conteúdos publicados"
        className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Aulas e materiais cadastrados
          </h2>
          <span className="font-label text-label-md text-light-on-surface-variant">
            Sincronizados com Dashboard, Mapas e Flashcards
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-light-outline-variant">
                <th className="py-gutter-sm pr-gutter-md font-label text-label-md text-light-on-surface-variant">
                  Dia
                </th>
                <th className="py-gutter-sm pr-gutter-md font-label text-label-md text-light-on-surface-variant">
                  Aula e Disciplina
                </th>
                <th className="py-gutter-sm pr-gutter-md font-label text-label-md text-light-on-surface-variant">
                  Artefatos IA
                </th>
                <th className="py-gutter-sm pr-gutter-md font-label text-label-md text-light-on-surface-variant">
                  Status
                </th>
                <th className="py-gutter-sm font-label text-label-md text-light-on-surface-variant text-right">
                  Ações
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {lessons.map((lesson) => (
                <tr key={lesson.id}>
                  <td className="py-gutter-md pr-gutter-md font-mono text-label-md text-light-primary tabular-nums whitespace-nowrap">
                    {lesson.dayLabel}
                  </td>
                  <td className="py-gutter-md pr-gutter-md">
                    <p className="font-label text-label-lg text-light-on-surface">{lesson.title}</p>
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      {lesson.subject}
                    </p>
                  </td>
                  <td className="py-gutter-md pr-gutter-md">
                    <div className="flex flex-wrap gap-gutter-xs">
                      <span className="px-gutter-sm py-gutter-xs rounded-full bg-ice-tint text-light-primary font-label text-label-sm">
                        Resumo
                      </span>
                      <span className="px-gutter-sm py-gutter-xs rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm tabular-nums">
                        Mapa
                      </span>
                      <span className="px-gutter-sm py-gutter-xs rounded-full bg-warning-container text-on-warning-container font-label text-label-sm tabular-nums">
                        {lesson.flashcardCount} cartões
                      </span>
                    </div>
                  </td>
                  <td className="py-gutter-md pr-gutter-md">
                    <span
                      className={`px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm whitespace-nowrap ${
                        lesson.status === 'Rascunho'
                          ? 'bg-light-surface-container text-light-on-surface-variant'
                          : 'bg-success-container text-on-success-container'
                      }`}
                    >
                      {lesson.status}
                    </span>
                  </td>
                  <td className="py-gutter-md text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-gutter-md">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveLessonId(lesson.id);
                          setRoute('dashboard');
                        }}
                        className="font-label text-label-md text-light-primary hover:underline"
                      >
                        Abrir
                      </button>
                      <button
                        type="button"
                        onClick={() => handleLoadIntoForm(lesson)}
                        className="font-label text-label-md text-light-secondary hover:underline"
                      >
                        Editar
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
