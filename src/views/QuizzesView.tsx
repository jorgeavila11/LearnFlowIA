import React, { useState } from 'react';
import { useLearning } from '../store/LearningContext';

export function QuizzesView() {
  const {
    lessons,
    activeLessonId,
    awardXp,
    updateLessonQuizResult,
    addCustomQuizToLesson,
    setRoute,
  } = useLearning();

  const activeLesson = lessons.find((l) => l.id === activeLessonId) || lessons[0];
  const questions = activeLesson.quizQuestions;

  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const currentQuestion = questions[currentIdx];

  const handleChooseOption = (idx: number) => {
    if (selectedOption !== null || !currentQuestion) return;
    setSelectedOption(idx);
    if (idx === currentQuestion.correctIndex) {
      setCorrectCount((prev) => prev + 1);
    }
  };

  const handleNext = () => {
    if (currentIdx + 1 < questions.length) {
      setCurrentIdx((prev) => prev + 1);
      setSelectedOption(null);
    } else {
      setFinished(true);
      const earned = 30 + correctCount * 15;
      updateLessonQuizResult(activeLesson.id, correctCount, questions.length);
      awardXp(
        earned,
        `Quiz Diagnóstico • ${activeLesson.subject}`,
        `Agora • ${correctCount}/${questions.length} acertos`,
        'quiz',
        'text-warning',
      );
    }
  };

  const handleRestart = () => {
    setCurrentIdx(0);
    setSelectedOption(null);
    setCorrectCount(0);
    setFinished(false);
  };

  const handleGenerateNewQuiz = async () => {
    setAiLoading(true);
    setAiError(null);
    try {
      const response = await fetch('/api/ai/generate-quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: activeLesson.title,
          subject: activeLesson.subject,
          content: activeLesson.content,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Erro ao gerar quiz com IA.');
      }
      if (Array.isArray(data.questions) && data.questions.length > 0) {
        const mapped = data.questions.map((q: any, idx: number) => ({
          id: `q-ai-${Date.now()}-${idx}`,
          question: q.question,
          options: q.options || [],
          correctIndex: Number(q.correctIndex ?? 0),
          explanation: q.explanation || '',
          topicTag: q.topicTag || activeLesson.subject,
        }));
        addCustomQuizToLesson(activeLesson.id, mapped);
        setCurrentIdx(0);
        setSelectedOption(null);
        setCorrectCount(0);
        setFinished(false);
      } else {
        throw new Error('Nenhuma questão foi retornada pela IA.');
      }
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Erro ao conectar com a IA.');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      <header className="flex flex-col xl:flex-row xl:items-center justify-between gap-gutter-md">
        <div>
          <span className="inline-block px-gutter-sm py-gutter-xs rounded-full bg-light-error-container text-light-on-error-container font-label text-label-sm mb-gutter-xs">
            Quiz Diagnóstico • {activeLesson.subject}
          </span>
          <h1 className="font-headline text-display-lg-mobile md:text-headline-lg text-light-on-surface">
            {activeLesson.title}
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Avaliação inteligente conectada ao seu mapa mental e fila de flashcards.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-sm">
          <button
            type="button"
            disabled={aiLoading}
            onClick={handleGenerateNewQuiz}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-full bg-light-secondary text-light-on-secondary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-state-change disabled:opacity-60 whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              {aiLoading ? 'hourglass_top' : 'auto_awesome'}
            </span>
            <span>{aiLoading ? 'Gerando questões...' : 'Gerar novo quiz com IA'}</span>
          </button>
        </div>
      </header>

      {aiError && (
        <div
          role="alert"
          className="px-gutter-md py-gutter-sm rounded-md bg-light-error-container border border-light-error text-light-on-error-container font-label text-label-md"
        >
          {aiError}
        </div>
      )}

      {questions.length === 0 ? (
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-xl text-center flex flex-col items-center gap-gutter-md">
          <span className="material-symbols-outlined text-[36px] text-light-secondary" aria-hidden="true">
            quiz
          </span>
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Nenhuma questão cadastrada para esta aula
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant max-w-md">
            Gere um quiz diagnóstico personalizado a partir do conteúdo desta aula usando a IA.
          </p>
          <button
            type="button"
            onClick={handleGenerateNewQuiz}
            disabled={aiLoading}
            className="px-gutter-lg py-gutter-sm rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container"
          >
            Gerar 5 questões com IA
          </button>
        </section>
      ) : finished ? (
        <section className="max-w-2xl w-full mx-auto bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-xl flex flex-col gap-gutter-md text-center">
          <span className="inline-flex self-center items-center justify-center w-14 h-14 rounded-full bg-success-container text-success">
            <span className="material-symbols-outlined text-[28px]" aria-hidden="true">
              task_alt
            </span>
          </span>
          <h2 className="font-headline text-headline-lg text-light-on-surface tabular-nums">
            Resultado: {correctCount} / {questions.length} acertos
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant">
            +{30 + correctCount * 15} XP adicionados ao seu perfil. As recomendações do Dashboard foram atualizadas.
          </p>
          <div className="flex flex-wrap justify-center gap-gutter-sm pt-gutter-sm">
            <button
              type="button"
              onClick={handleRestart}
              className="px-gutter-lg py-gutter-sm rounded-full border border-light-outline-variant font-label text-label-lg text-light-primary hover:bg-light-surface-container-low"
            >
              Refazer quiz
            </button>
            <button
              type="button"
              onClick={() => setRoute('flashcards')}
              className="px-gutter-lg py-gutter-sm rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container"
            >
              Revisar Flashcards
            </button>
          </div>
        </section>
      ) : (
        <section className="max-w-3xl w-full mx-auto flex flex-col gap-gutter-md">
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-xs">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-lg text-light-on-surface tabular-nums">
                Questão {currentIdx + 1} de {questions.length} • {currentQuestion.topicTag}
              </span>
              <span className="font-mono text-label-md text-success tabular-nums">
                {correctCount} acertos
              </span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-light-surface-container overflow-hidden">
              <div
                className="h-full rounded-full bg-light-secondary transition-all duration-surface-enter"
                style={{ width: `${Math.round(((currentIdx + 1) / questions.length) * 100)}%` }}
              />
            </div>
          </div>

          <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-xl flex flex-col gap-gutter-lg">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              {currentQuestion.question}
            </h2>

            <div className="flex flex-col gap-gutter-sm">
              {currentQuestion.options.map((opt, idx) => {
                const isSelected = selectedOption === idx;
                const isCorrect = idx === currentQuestion.correctIndex;
                let style =
                  'bg-light-surface-container-low border-light-outline-variant text-light-on-surface hover:border-light-secondary';

                if (selectedOption !== null) {
                  if (isCorrect) {
                    style = 'bg-success-container border-success text-on-success-container';
                  } else if (isSelected) {
                    style =
                      'bg-light-error-container border-light-error text-light-on-error-container';
                  }
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={selectedOption !== null}
                    onClick={() => handleChooseOption(idx)}
                    className={`w-full text-left p-gutter-md rounded-md border font-body text-body-md transition-colors flex items-center justify-between gap-gutter-sm ${style}`}
                  >
                    <span>
                      <strong className="font-mono mr-gutter-sm">
                        {String.fromCharCode(65 + idx)}.
                      </strong>
                      {opt}
                    </span>
                    {selectedOption !== null && isCorrect && (
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        check_circle
                      </span>
                    )}
                    {selectedOption !== null && isSelected && !isCorrect && (
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        cancel
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {selectedOption !== null && (
              <div className="p-gutter-md rounded-md bg-ice-tint border border-light-outline-variant flex flex-col gap-gutter-sm">
                <p className="font-label text-label-md text-light-primary">Explicação da IA</p>
                <p className="font-body text-body-md text-light-on-surface">
                  {currentQuestion.explanation}
                </p>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleNext}
                    className="px-gutter-lg py-gutter-sm rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container"
                  >
                    {currentIdx + 1 < questions.length ? 'Próxima questão' : 'Concluir quiz'}
                  </button>
                </div>
              </div>
            )}
          </article>
        </section>
      )}
    </div>
  );
}
