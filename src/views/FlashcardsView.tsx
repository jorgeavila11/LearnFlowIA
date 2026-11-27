import React, { useState } from 'react';
import { useLearning } from '../store/LearningContext';

export function FlashcardsView() {
  const {
    flashcards,
    lessons,
    activeLessonId,
    rateFlashcard,
    addManualFlashcard,
    addGeneratedFlashcards,
    setRoute,
  } = useLearning();

  const [currentIdx, setCurrentIdx] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [sessionXp, setSessionXp] = useState(0);
  const [showManualPanel, setShowManualPanel] = useState(false);
  const [newFront, setNewFront] = useState('');
  const [newBack, setNewBack] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiStatus, setAiStatus] = useState<string | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  const activeLesson = lessons.find((l) => l.id === activeLessonId) || lessons[0];
  const safeIdx = flashcards.length > 0 ? currentIdx % flashcards.length : 0;
  const currentCard = flashcards[safeIdx];
  const progressPct =
    flashcards.length > 0 ? Math.round(((safeIdx + 1) / flashcards.length) * 100) : 0;

  const handleRate = (xp: number, intervalLabel: string) => {
    if (!currentCard) return;
    rateFlashcard(currentCard.id, xp, intervalLabel);
    setSessionXp((prev) => prev + xp);
    setIsFlipped(false);
    setCurrentIdx((prev) => (prev + 1) % flashcards.length);
  };

  const handleSaveManual = () => {
    const q = newFront.trim();
    const a = newBack.trim();
    if (!q || !a) return;
    addManualFlashcard(q, a, 'Criado manualmente', activeLesson.id);
    setNewFront('');
    setNewBack('');
    setShowManualPanel(false);
    setIsFlipped(false);
    setCurrentIdx(flashcards.length);
    setAiStatus('Cartão manual adicionado ao baralho.');
    setAiError(null);
  };

  const handleAiGenerate = async () => {
    setAiLoading(true);
    setAiError(null);
    setAiStatus(null);
    try {
      const response = await fetch('/api/ai/generate-flashcards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: activeLesson.title,
          subject: activeLesson.subject,
          content: activeLesson.content,
          existingQuestions: flashcards.map((c) => c.q),
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Falha ao gerar flashcards com IA.');
      }
      if (Array.isArray(data.cards) && data.cards.length > 0) {
        const nextIdx = flashcards.length;
        addGeneratedFlashcards(data.cards, activeLesson.id);
        setCurrentIdx(nextIdx);
        setIsFlipped(false);
        setAiStatus(`${data.cards.length} novos cartões gerados pela IA para ${activeLesson.title}.`);
      } else {
        throw new Error('A IA não retornou novos cartões.');
      }
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Erro ao conectar com a IA.');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Header */}
      <header className="flex flex-col xl:flex-row xl:items-center justify-between gap-gutter-md">
        <div>
          <span className="inline-block px-gutter-sm py-gutter-xs rounded-full bg-warning-container text-on-warning-container font-label text-label-sm mb-gutter-xs">
            Revisão Espaçada • {activeLesson.title.split('•')[0].trim()}
          </span>
          <h1 className="font-headline text-display-lg-mobile md:text-headline-lg text-light-on-surface">
            Flashcards: {activeLesson.summary.headline.replace('Redes de Computadores: ', '')}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-sm">
          <button
            type="button"
            disabled={aiLoading}
            onClick={handleAiGenerate}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-full bg-light-secondary text-light-on-secondary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-state-change disabled:opacity-60 whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              {aiLoading ? 'hourglass_top' : 'auto_awesome'}
            </span>
            <span>{aiLoading ? 'Gerando com IA...' : 'Gerar cartões com IA'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowManualPanel((prev) => !prev)}
            className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-full bg-light-surface-container-lowest text-light-primary border border-light-outline-variant font-label text-label-lg hover:bg-light-surface-container-low transition-colors duration-state-change whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              add
            </span>
            <span>Criar cartão manual</span>
          </button>
        </div>
      </header>

      {(aiStatus || aiError) && (
        <div
          role={aiError ? 'alert' : 'status'}
          className={`px-gutter-md py-gutter-sm rounded-md border font-label text-label-md flex items-center justify-between gap-gutter-sm ${
            aiError
              ? 'bg-light-error-container border-light-error text-light-on-error-container'
              : 'bg-success-container border-success text-on-success-container'
          }`}
        >
          <span>{aiError || aiStatus}</span>
          <button
            type="button"
            onClick={() => {
              setAiError(null);
              setAiStatus(null);
            }}
            aria-label="Dispensar aviso"
            className="material-symbols-outlined text-[18px]"
          >
            close
          </button>
        </div>
      )}

      {/* Progress Indicator Bar */}
      <section
        aria-label="Progresso da revisão"
        className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-xs"
      >
        <div className="flex items-center justify-between">
          <span className="font-label text-label-lg text-light-on-surface tabular-nums">
            Cartão {safeIdx + 1} de {flashcards.length} • Revisão crítica
          </span>
          <span className="font-mono text-label-md text-success tabular-nums">
            +{sessionXp} XP nesta sessão
          </span>
        </div>
        <div className="w-full h-2.5 rounded-full bg-light-surface-container overflow-hidden">
          <div
            className="h-full rounded-full bg-light-secondary transition-all duration-surface-enter"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </section>

      {/* Interactive Flip Card + Spaced Repetition Area */}
      <section
        aria-label="Cartão de estudo interativo"
        className="max-w-3xl w-full mx-auto flex flex-col gap-gutter-lg"
      >
        {currentCard && (
          <div className="card-scene w-full">
            <div
              role="button"
              tabIndex={0}
              aria-label="Virar cartão de estudo"
              onClick={(e) => {
                if ((e.target as HTMLElement).closest('button[data-nav-link]')) return;
                setIsFlipped((prev) => !prev);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setIsFlipped((prev) => !prev);
                }
              }}
              className={`card-inner relative w-full min-h-[340px] cursor-pointer ${
                isFlipped ? 'is-flipped' : ''
              }`}
            >
              {/* Front Face (Question) */}
              <div className="card-face absolute inset-0 bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-xl flex flex-col justify-between shadow-sm">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <span className="px-gutter-sm py-gutter-xs rounded-full bg-ice-tint text-light-primary font-label text-label-sm">
                    {currentCard.tag}
                  </span>
                  <span className="font-mono text-label-sm text-light-on-surface-variant">
                    FRENTE
                  </span>
                </div>

                <div className="my-auto py-gutter-lg text-center">
                  <h2 className="font-headline text-headline-md text-light-on-surface text-balance">
                    {currentCard.q}
                  </h2>
                </div>

                <div className="flex items-center justify-between text-light-on-surface-variant">
                  <span className="inline-flex items-center gap-gutter-xs font-label text-label-sm">
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                      touch_app
                    </span>
                    <span>Clique no cartão para ver a resposta</span>
                  </span>
                  <button
                    type="button"
                    data-nav-link="true"
                    onClick={(e) => {
                      e.stopPropagation();
                      setRoute('mapas-mentais');
                    }}
                    className="font-label text-label-sm text-light-secondary hover:underline"
                  >
                    Ver no Mapa Mental
                  </button>
                </div>
              </div>

              {/* Back Face (Answer) */}
              <div className="card-face card-face-back absolute inset-0 bg-light-primary text-light-on-primary border border-light-primary-container rounded-xl p-gutter-xl flex flex-col justify-between shadow-sm">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <span className="px-gutter-sm py-gutter-xs rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-sm">
                    Resposta • {activeLesson.title.split('•')[0].trim()}
                  </span>
                  <span className="font-mono text-label-sm text-light-on-primary-container">
                    VERSO
                  </span>
                </div>

                <div className="my-auto py-gutter-lg text-center">
                  <p className="font-body text-body-lg text-light-on-primary text-pretty">
                    {currentCard.a}
                  </p>
                </div>

                <div className="flex items-center justify-between text-light-on-primary-container">
                  <span className="font-label text-label-sm">
                    Classifique a dificuldade abaixo para agendar a revisão
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Spaced Repetition Difficulty Buttons */}
        <div aria-label="Classificar dificuldade" className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-sm">
          <button
            type="button"
            onClick={() => handleRate(10, '< 1 min')}
            className="flex flex-col items-center gap-gutter-xs p-gutter-md rounded-lg bg-light-error-container text-light-on-error-container border border-light-outline-variant hover:opacity-90 transition-opacity duration-state-change"
          >
            <span className="font-label text-label-lg">Errei</span>
            <span className="font-mono text-label-sm tabular-nums">&lt; 1 min</span>
          </button>

          <button
            type="button"
            onClick={() => handleRate(15, '12 horas')}
            className="flex flex-col items-center gap-gutter-xs p-gutter-md rounded-lg bg-warning-container text-on-warning-container border border-light-outline-variant hover:opacity-90 transition-opacity duration-state-change"
          >
            <span className="font-label text-label-lg">Difícil</span>
            <span className="font-mono text-label-sm tabular-nums">12 horas</span>
          </button>

          <button
            type="button"
            onClick={() => handleRate(20, '3 dias')}
            className="flex flex-col items-center gap-gutter-xs p-gutter-md rounded-lg bg-light-secondary-container text-light-on-secondary-container border border-light-outline-variant hover:opacity-90 transition-opacity duration-state-change"
          >
            <span className="font-label text-label-lg">Bom</span>
            <span className="font-mono text-label-sm tabular-nums">3 dias</span>
          </button>

          <button
            type="button"
            onClick={() => handleRate(25, '7 dias')}
            className="flex flex-col items-center gap-gutter-xs p-gutter-md rounded-lg bg-success-container text-on-success-container border border-light-outline-variant hover:opacity-90 transition-opacity duration-state-change"
          >
            <span className="font-label text-label-lg">Fácil</span>
            <span className="font-mono text-label-sm tabular-nums">7 dias</span>
          </button>
        </div>

        {/* Manual Card Creator Panel (Toggleable) */}
        {showManualPanel && (
          <section
            aria-label="Criar cartão manual"
            className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-sm text-light-on-surface">
                Novo cartão manual
              </h2>
              <button
                type="button"
                onClick={() => setShowManualPanel(false)}
                aria-label="Fechar formulário"
                className="text-light-on-surface-variant hover:text-light-on-surface"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <label
                  htmlFor="new-front"
                  className="font-label text-label-md text-light-on-surface-variant"
                >
                  Pergunta (Frente)
                </label>
                <textarea
                  id="new-front"
                  rows={3}
                  value={newFront}
                  onChange={(e) => setNewFront(e.target.value)}
                  placeholder="Ex: Qual porta padrão é usada pelo protocolo HTTPS?"
                  className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-gutter-sm py-gutter-xs font-body text-body-md text-light-on-surface"
                />
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <label
                  htmlFor="new-back"
                  className="font-label text-label-md text-light-on-surface-variant"
                >
                  Resposta (Verso)
                </label>
                <textarea
                  id="new-back"
                  rows={3}
                  value={newBack}
                  onChange={(e) => setNewBack(e.target.value)}
                  placeholder="Ex: Porta 443 com criptografia TLS."
                  className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-gutter-sm py-gutter-xs font-body text-body-md text-light-on-surface"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleSaveManual}
                className="inline-flex items-center justify-center px-gutter-lg py-gutter-sm rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-state-change"
              >
                <span>Adicionar ao baralho</span>
              </button>
            </div>
          </section>
        )}
      </section>
    </div>
  );
}
