import React, { useState } from 'react';
import { useLearning } from '../store/LearningContext';

export function DashboardView() {
  const {
    stats,
    lessons,
    activeLessonId,
    setActiveLessonId,
    mindmaps,
    schedule,
    dueBadgeCount,
    setRoute,
  } = useLearning();

  const [showSummaryDrawer, setShowSummaryDrawer] = useState(false);

  const activeLesson = lessons.find((l) => l.id === activeLessonId) || lessons[0];
  const activeMap = mindmaps.find((m) => m.id === activeLesson.mindmapId) || mindmaps[0];
  const nodeCount = activeMap
    ? 1 + activeMap.branches.length + activeMap.branches.reduce((acc, b) => acc + b.nodes.length, 0)
    : 18;

  const xpRemaining = Math.max(0, stats.nextLevelXp - stats.xp);
  const levelPct = Math.min(100, Math.round(((400 - xpRemaining) / 400) * 100));
  const dailyPct = Math.min(100, Math.round((stats.dailyMinutes / stats.dailyGoalMinutes) * 100));

  const weekOneStrip = schedule.slice(0, 7);

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Top Header */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-display-lg-mobile md:text-headline-lg text-light-on-surface text-balance">
            Bom dia, Marina
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Seu sistema de aprendizado conectou a {activeLesson.title.split('•')[0].trim()} ao mapa mental, flashcards e revisão de hoje.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-sm">
          <span className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-warning-container text-on-warning-container font-mono text-label-md tabular-nums whitespace-nowrap">
            <span
              className="material-symbols-outlined text-[18px]"
              style={{ fontVariationSettings: "'FILL' 1" }}
              aria-hidden="true"
            >
              local_fire_department
            </span>
            <span>{stats.streakDays} dias seguidos</span>
          </span>
          <span className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-secondary-container text-light-on-secondary-container font-mono text-label-md tabular-nums whitespace-nowrap">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              bolt
            </span>
            <span>{stats.xp.toLocaleString('pt-BR')} XP</span>
          </span>
          <button
            type="button"
            onClick={() => setRoute('flashcards')}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-state-change whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              play_arrow
            </span>
            <span>Iniciar revisão ({dueBadgeCount})</span>
          </button>
        </div>
      </header>

      {/* Top Metrics Row (Gamification Summary) */}
      <section
        aria-label="Resumo de progresso"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-md items-stretch"
      >
        <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col justify-between gap-gutter-sm">
          <header className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-label text-label-md text-light-on-surface-variant">Nível atual</h2>
            <span
              className="material-symbols-outlined text-light-secondary text-[20px]"
              aria-hidden="true"
            >
              military_tech
            </span>
          </header>
          <div>
            <p className="font-headline text-headline-md text-light-on-surface tabular-nums">
              Nível {stats.level}
            </p>
            <p className="font-body text-body-md text-light-on-surface-variant tabular-nums">
              Faltam {xpRemaining} XP para o Nível {stats.level + 1}
            </p>
          </div>
          <div className="w-full h-2 rounded-full bg-light-surface-container overflow-hidden">
            <div
              className="h-full rounded-full bg-light-secondary transition-all duration-surface-enter"
              style={{ width: `${Math.max(12, levelPct)}%` }}
            />
          </div>
        </article>

        <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col justify-between gap-gutter-sm">
          <header className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-label text-label-md text-light-on-surface-variant">Meta diária</h2>
            <span className="material-symbols-outlined text-success text-[20px]" aria-hidden="true">
              track_changes
            </span>
          </header>
          <div>
            <p className="font-headline text-headline-md text-light-on-surface tabular-nums">
              {stats.dailyMinutes} / {stats.dailyGoalMinutes} min
            </p>
            <p className="font-body text-body-md text-light-on-surface-variant tabular-nums">
              {stats.dailyFlashcardsDone} de {stats.dailyFlashcardsGoal} flashcards concluídos
            </p>
          </div>
          <div className="w-full h-2 rounded-full bg-light-surface-container overflow-hidden">
            <div
              className="h-full rounded-full bg-success transition-all duration-surface-enter"
              style={{ width: `${dailyPct}%` }}
            />
          </div>
        </article>

        <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col justify-between gap-gutter-sm">
          <header className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-label text-label-md text-light-on-surface-variant">
              Retenção espaçada
            </h2>
            <span
              className="material-symbols-outlined text-light-primary text-[20px]"
              aria-hidden="true"
            >
              psychology
            </span>
          </header>
          <div>
            <p className="font-headline text-headline-md text-light-on-surface tabular-nums">
              {stats.retentionRate}%
            </p>
            <p className="font-body text-body-md text-light-on-surface-variant tabular-nums">
              {stats.masteredCards} cartões dominados no mês
            </p>
          </div>
          <span className="inline-flex self-start items-center px-gutter-sm py-gutter-xs rounded-full bg-success-container text-on-success-container font-label text-label-sm">
            +4% esta semana
          </span>
        </article>

        <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col justify-between gap-gutter-sm">
          <header className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-label text-label-md text-light-on-surface-variant">
              Desafio semanal
            </h2>
            <span
              className="material-symbols-outlined text-warning text-[20px]"
              style={{ fontVariationSettings: "'FILL' 1" }}
              aria-hidden="true"
            >
              workspace_premium
            </span>
          </header>
          <div>
            <p className="font-headline text-headline-md text-light-on-surface tabular-nums">
              {stats.weeklyChallengeDone} / {stats.weeklyChallengeGoal}
            </p>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Cartões sem erro (+200 XP)
            </p>
          </div>
          <button
            type="button"
            onClick={() => setRoute('gamificacao')}
            className="text-left font-label text-label-md text-light-secondary hover:underline"
          >
            Ver conquistas
          </button>
        </article>
      </section>

      {/* Unified Learning OS: Connected Lesson Hub + AI Recommendation */}
      <section
        aria-label="Ecossistema de conteúdo conectado"
        className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg items-stretch"
      >
        {/* Active Lesson Unified Outputs (2 cols) */}
        <article className="lg:col-span-2 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col justify-between gap-gutter-lg">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-gutter-sm">
            <div>
              <span className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-ice-tint text-light-primary font-label text-label-sm mb-gutter-xs">
                {activeLesson.lessonLabel}
              </span>
              <h2 className="font-headline text-headline-md text-light-on-surface">
                {activeLesson.summary.headline}
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Um único conteúdo, quatro formas integradas de consolidar o aprendizado.
              </p>
            </div>

            {lessons.length > 1 && (
              <select
                aria-label="Selecionar aula ativa"
                value={activeLesson.id}
                onChange={(e) => setActiveLessonId(e.target.value)}
                className="rounded-md border border-light-outline-variant bg-light-surface-container-low px-gutter-sm py-gutter-xs font-label text-label-sm text-light-on-surface shrink-0"
              >
                {lessons.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.title}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            {/* 1. Resumo IA */}
            <button
              type="button"
              onClick={() => setShowSummaryDrawer(true)}
              className="text-left p-gutter-md rounded-md bg-light-surface-container-low border border-light-outline-variant hover:border-light-secondary transition-colors duration-state-change flex flex-col justify-between gap-gutter-sm"
            >
              <div className="flex items-center justify-between w-full">
                <span className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-light-on-surface">
                  <span
                    className="material-symbols-outlined text-[18px] text-light-primary"
                    aria-hidden="true"
                  >
                    description
                  </span>
                  <span>Resumo Estruturado</span>
                </span>
                <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-full bg-success-container text-on-success-container font-label text-label-sm">
                  Gerado
                </span>
              </div>
              <p className="font-body text-body-md text-light-on-surface-variant">
                {activeLesson.summary.overview}
              </p>
              <span className="font-label text-label-md text-light-primary">
                Leitura de {activeLesson.summary.readTime}
              </span>
            </button>

            {/* 2. Mapa Mental */}
            <button
              type="button"
              onClick={() => setRoute('mapas-mentais')}
              className="text-left p-gutter-md rounded-md bg-light-surface-container-low border border-light-outline-variant hover:border-light-secondary transition-colors duration-state-change flex flex-col justify-between gap-gutter-sm"
            >
              <div className="flex items-center justify-between w-full">
                <span className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-light-on-surface">
                  <span
                    className="material-symbols-outlined text-[18px] text-light-secondary"
                    aria-hidden="true"
                  >
                    hub
                  </span>
                  <span>Mapa Mental IA</span>
                </span>
                <span className="font-mono text-label-sm text-light-on-surface-variant tabular-nums">
                  {nodeCount} nós
                </span>
              </div>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Explore ramificações por categoria de camada e edite subtópicos.
              </p>
              <span className="font-label text-label-md text-light-secondary">
                Abrir mapa interativo
              </span>
            </button>

            {/* 3. Flashcards */}
            <button
              type="button"
              onClick={() => setRoute('flashcards')}
              className="text-left p-gutter-md rounded-md bg-light-surface-container-low border border-light-outline-variant hover:border-light-secondary transition-colors duration-state-change flex flex-col justify-between gap-gutter-sm"
            >
              <div className="flex items-center justify-between w-full">
                <span className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-light-on-surface">
                  <span
                    className="material-symbols-outlined text-[18px] text-light-secondary"
                    aria-hidden="true"
                  >
                    style
                  </span>
                  <span>Flashcards Espaçados</span>
                </span>
                <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-full bg-warning-container text-on-warning-container font-mono text-label-sm tabular-nums">
                  {dueBadgeCount} hoje
                </span>
              </div>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Cartões gerados automaticamente da aula + cartões manuais.
              </p>
              <span className="font-label text-label-md text-light-secondary">
                Revisar baralho
              </span>
            </button>

            {/* 4. Quiz */}
            <button
              type="button"
              onClick={() => setRoute('quizzes')}
              className="text-left p-gutter-md rounded-md bg-light-surface-container-low border border-light-outline-variant hover:border-light-secondary transition-colors duration-state-change flex flex-col justify-between gap-gutter-sm"
            >
              <div className="flex items-center justify-between w-full">
                <span className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-light-on-surface">
                  <span
                    className="material-symbols-outlined text-[18px] text-light-error"
                    aria-hidden="true"
                  >
                    quiz
                  </span>
                  <span>Quiz Diagnóstico</span>
                </span>
                <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-full bg-light-error-container text-light-on-error-container font-mono text-label-sm tabular-nums">
                  {activeLesson.quizScore
                    ? `${activeLesson.quizScore.correct} / ${activeLesson.quizScore.total}`
                    : `${activeLesson.quizQuestions.length}q`}
                </span>
              </div>
              <p className="font-body text-body-md text-light-on-surface-variant">
                2 erros identificados na Camada de Transporte (TCP vs UDP).
              </p>
              <span className="font-label text-label-md text-light-error">
                Reforço automático ativo
              </span>
            </button>
          </div>
        </article>

        {/* AI Recommendation Card (1 col) */}
        <article className="bg-light-primary text-light-on-primary rounded-lg p-gutter-lg flex flex-col justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-md">
            <header className="flex items-center gap-gutter-sm">
              <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-primary-container text-light-on-primary-container shrink-0">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  auto_awesome
                </span>
              </span>
              <div>
                <h2 className="font-headline text-headline-sm text-light-on-primary">
                  Recomendação da IA
                </h2>
                <p className="font-label text-label-sm text-light-on-primary-container">
                  Baseada nos erros do último quiz
                </p>
              </div>
            </header>
            <p className="font-body text-body-md text-light-on-primary text-pretty">
              Você errou 2 questões sobre controle de fluxo e portas na Camada de Transporte. Separei 4 flashcards específicos e destaquei o ramo TCP vs UDP no seu mapa mental.
            </p>
          </div>
          <footer className="flex flex-col gap-gutter-sm pt-gutter-sm">
            <button
              type="button"
              onClick={() => setRoute('flashcards')}
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded-full bg-amber-highlight text-light-primary font-label text-label-lg hover:opacity-95 transition-opacity duration-state-change whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                style
              </span>
              <span>Revisar 4 cartões críticos</span>
            </button>
            <button
              type="button"
              onClick={() => setRoute('mapas-mentais')}
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded-full border border-light-on-primary-container text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-state-change whitespace-nowrap"
            >
              <span>Ver ramo no Mapa Mental</span>
            </button>
          </footer>
        </article>
      </section>

      {/* Study Calendar Strip */}
      <section
        id="calendario"
        aria-label="Calendário semanal de estudos"
        className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <span className="px-gutter-md py-gutter-xs rounded-full bg-light-primary text-light-on-primary font-label text-label-md tabular-nums">
              CALENDÁRIO • DIAS 01 A 07
            </span>
            <span className="px-gutter-md py-gutter-xs rounded-full bg-warning-container text-on-warning-container font-label text-label-md">
              Revisão + Simulado
            </span>
          </div>
          <button
            type="button"
            onClick={() => setRoute('trilhas')}
            className="font-label text-label-md text-light-secondary hover:underline text-left sm:text-right"
          >
            Trilha Integrada • Abrir 35 dias
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-gutter-sm">
          {weekOneStrip.map((item, idx) => {
            const isTodayHighlight = idx === 3;
            const isRevision = item.type === 'revision';
            return (
              <button
                key={item.day}
                type="button"
                onClick={() => setRoute('trilhas')}
                className={`rounded-md overflow-hidden text-left flex flex-col transition-colors duration-state-change hover:border-light-secondary ${
                  isTodayHighlight
                    ? 'border-2 border-light-secondary bg-light-surface-container-lowest'
                    : isRevision
                      ? 'border border-amber-highlight bg-warning-container'
                      : 'border border-light-outline-variant bg-ice-tint'
                }`}
              >
                <div
                  className={`w-full px-gutter-sm py-gutter-xs flex items-center justify-between ${
                    isTodayHighlight
                      ? 'bg-light-secondary text-light-on-secondary'
                      : 'bg-light-primary text-light-on-primary'
                  }`}
                >
                  <span className="font-label text-label-sm tabular-nums">
                    DIA {String(item.day).padStart(2, '0')}
                    {isTodayHighlight ? ' • HOJE' : ''}
                  </span>
                  {isTodayHighlight ? (
                    <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                      bolt
                    </span>
                  ) : item.done ? (
                    <span
                      className="material-symbols-outlined text-[14px] text-success-container"
                      aria-hidden="true"
                    >
                      check_circle
                    </span>
                  ) : null}
                </div>
                <div className="w-full p-gutter-sm text-center flex flex-col gap-gutter-xs">
                  <span
                    className={`font-body text-body-md ${
                      isTodayHighlight
                        ? 'font-semibold text-light-on-surface'
                        : isRevision
                          ? 'font-semibold text-on-warning-container'
                          : 'text-light-on-surface'
                    }`}
                  >
                    {idx === 0
                      ? 'Língua Portuguesa'
                      : idx === 1
                        ? 'Legislação'
                        : idx === 2
                          ? 'Informática'
                          : idx === 3
                            ? 'Informática'
                            : idx === 4
                              ? 'Língua Portuguesa'
                              : idx === 5
                                ? 'Legislação'
                                : 'Revisão 01'}
                  </span>
                  <span
                    className={`font-mono text-label-sm tabular-nums ${
                      isRevision ? 'text-on-warning-container' : 'text-light-secondary'
                    }`}
                  >
                    {idx === 0
                      ? 'Aula 05'
                      : idx === 1
                        ? 'Aula 04'
                        : idx === 2
                          ? 'Aula 07'
                          : idx === 3
                            ? 'Aula 08'
                            : idx === 4
                              ? 'Aula 06'
                              : idx === 5
                                ? 'Aula 05'
                                : '+ Simulado'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Structured Summary Modal */}
      {showSummaryDrawer && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="summary-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-gutter-md"
        >
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl max-w-2xl w-full p-gutter-xl flex flex-col gap-gutter-md shadow-xl max-h-[85vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-gutter-md">
              <div>
                <span className="inline-block px-gutter-sm py-gutter-xs rounded-full bg-success-container text-on-success-container font-label text-label-sm mb-gutter-xs">
                  Resumo Estruturado • {activeLesson.summary.readTime}
                </span>
                <h2
                  id="summary-modal-title"
                  className="font-headline text-headline-md text-light-on-surface"
                >
                  {activeLesson.summary.headline}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowSummaryDrawer(false)}
                aria-label="Fechar resumo"
                className="w-9 h-9 rounded-full border border-light-outline-variant inline-flex items-center justify-center text-light-on-surface-variant hover:text-light-on-surface"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            <p className="font-body text-body-lg text-light-on-surface-variant">
              {activeLesson.summary.overview}
            </p>

            <div className="flex flex-col gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
              <h3 className="font-label text-label-lg text-light-primary">Pontos-chave da aula</h3>
              <ul className="flex flex-col gap-gutter-sm">
                {activeLesson.summary.keyPoints.map((pt, i) => (
                  <li
                    key={i}
                    className="p-gutter-md rounded-md bg-light-surface-container-low border border-light-outline-variant flex items-start gap-gutter-sm"
                  >
                    <span className="font-mono text-label-md text-light-secondary tabular-nums">
                      {String(i + 1).padStart(2, '0')}.
                    </span>
                    <span className="font-body text-body-md text-light-on-surface">{pt}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-wrap justify-end gap-gutter-sm pt-gutter-sm">
              <button
                type="button"
                onClick={() => {
                  setShowSummaryDrawer(false);
                  setRoute('mapas-mentais');
                }}
                className="px-gutter-md py-gutter-sm rounded-full border border-light-outline-variant font-label text-label-lg text-light-primary hover:bg-light-surface-container-low"
              >
                Abrir Mapa Mental
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowSummaryDrawer(false);
                  setRoute('flashcards');
                }}
                className="px-gutter-lg py-gutter-sm rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container"
              >
                Praticar Flashcards
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
