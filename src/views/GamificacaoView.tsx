import React, { useState } from 'react';
import { useLearning } from '../store/LearningContext';

export function GamificacaoView() {
  const { stats, medals, history } = useLearning();
  const [activeTab, setActiveTab] = useState<'medals' | 'history'>('medals');

  const xpRemaining = Math.max(0, stats.nextLevelXp - stats.xp);
  const levelPct = Math.min(100, Math.round(((400 - xpRemaining) / 400) * 100));
  const dailyPct = Math.min(100, Math.round((stats.dailyMinutes / stats.dailyGoalMinutes) * 100));
  const weeklyPct = Math.min(100, Math.round((stats.weeklyXp / stats.weeklyGoalXp) * 100));

  const osiPct = Math.round((stats.osiChallengeDone / stats.osiChallengeGoal) * 100);
  const mapCardPct = Math.round((stats.mapCardChallengeDone / stats.mapCardChallengeGoal) * 100);
  const streakChallengePct = Math.round((stats.streakDays / 21) * 100);

  const medalToneStyles: Record<string, string> = {
    warning: 'bg-warning-container text-warning',
    secondary: 'bg-light-secondary-container text-light-secondary',
    success: 'bg-success-container text-success',
    primary: 'bg-ice-tint text-light-primary',
    locked: 'bg-light-surface-container-high text-light-outline',
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Page Header */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-display-lg-mobile md:text-headline-lg text-light-on-surface">
            Gamificação e Evolução
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Cada aula concluída, flashcard revisado e mapa mental editado alimenta seu nível e sequência.
          </p>
        </div>
        <div className="flex items-center gap-gutter-sm">
          <span className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-warning-container text-on-warning-container font-mono text-label-md tabular-nums whitespace-nowrap">
            <span
              className="material-symbols-outlined text-[18px]"
              style={{ fontVariationSettings: "'FILL' 1" }}
              aria-hidden="true"
            >
              local_fire_department
            </span>
            <span>Recorde: {stats.recordStreak} dias</span>
          </span>
        </div>
      </header>

      {/* XP & Streak Hero Grid */}
      <section
        aria-label="Nível, XP e sequência de estudos"
        className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg items-stretch"
      >
        {/* Level & XP Card (2 cols) */}
        <article className="lg:col-span-2 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col justify-between gap-gutter-md">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
            <div className="flex items-center gap-gutter-md">
              <div className="w-14 h-14 rounded-xl bg-light-primary text-light-on-primary flex items-center justify-center font-headline text-headline-md tabular-nums shrink-0">
                <span>{stats.level}</span>
              </div>
              <div>
                <span className="font-label text-label-sm text-light-secondary">NÍVEL ATUAL</span>
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  {stats.levelTitle}
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant tabular-nums">
                  {stats.xp.toLocaleString('pt-BR')} XP acumulados • {xpRemaining} XP para o Nível{' '}
                  {stats.level + 1}
                </p>
              </div>
            </div>
            <span className="inline-flex self-start items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-secondary-container text-light-on-secondary-container font-mono text-label-md tabular-nums whitespace-nowrap">
              <span>+{stats.weeklyXp} XP esta semana</span>
            </span>
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <div className="flex items-center justify-between font-mono text-label-sm text-light-on-surface-variant tabular-nums">
              <span>Progresso para Nível {stats.level + 1}</span>
              <span>{Math.max(10, levelPct)}%</span>
            </div>
            <div className="w-full h-3 rounded-full bg-light-surface-container overflow-hidden">
              <div
                className="h-full rounded-full bg-light-secondary transition-all duration-surface-enter"
                style={{ width: `${Math.max(10, levelPct)}%` }}
              />
            </div>
          </div>

          {/* Daily & Weekly Goals */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md pt-gutter-sm border-t border-light-outline-variant">
            <div className="flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-lg text-light-on-surface">Meta diária</span>
                <span className="font-mono text-label-md text-success tabular-nums">
                  {stats.dailyMinutes} / {stats.dailyGoalMinutes} min
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-light-surface-container overflow-hidden">
                <div
                  className="h-full rounded-full bg-success transition-all duration-surface-enter"
                  style={{ width: `${dailyPct}%` }}
                />
              </div>
              <span className="font-body text-body-md text-light-on-surface-variant tabular-nums">
                {stats.dailyFlashcardsDone}/{stats.dailyFlashcardsGoal} flashcards • 1/1 aula
              </span>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-lg text-light-on-surface">Meta semanal</span>
                <span className="font-mono text-label-md text-light-secondary tabular-nums">
                  {stats.weeklyXp} / {stats.weeklyGoalXp} XP
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-light-surface-container overflow-hidden">
                <div
                  className="h-full rounded-full bg-light-secondary transition-all duration-surface-enter"
                  style={{ width: `${weeklyPct}%` }}
                />
              </div>
              <span className="font-body text-body-md text-light-on-surface-variant tabular-nums">
                {stats.weeklyActiveDays} de 7 dias ativos na semana
              </span>
            </div>
          </div>
        </article>

        {/* Streak Card (1 col) */}
        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col justify-between gap-gutter-md">
          <div className="flex items-start justify-between gap-gutter-sm">
            <div>
              <span className="font-label text-label-sm text-warning">SEQUÊNCIA ATIVA</span>
              <h2 className="font-headline text-display-lg-mobile text-light-on-surface tabular-nums">
                {stats.streakDays} dias
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Você manteve o ritmo por 2 semanas seguidas.
              </p>
            </div>
            <span className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-warning-container text-warning shrink-0">
              <span
                className="material-symbols-outlined text-[24px]"
                style={{ fontVariationSettings: "'FILL' 1" }}
                aria-hidden="true"
              >
                local_fire_department
              </span>
            </span>
          </div>

          {/* 7-day Streak Strip */}
          <div className="grid grid-cols-7 gap-gutter-xs text-center">
            {['Seg', 'Ter', 'Qua', 'Qui', 'Hoje', 'Sáb', 'Dom'].map((label, i) => {
              const done = i < 4;
              const isToday = i === 4;
              return (
                <div key={label} className="flex flex-col items-center gap-gutter-xs">
                  <span
                    className={`w-8 h-8 rounded-full flex items-center justify-center font-label text-label-sm ${
                      done
                        ? 'bg-amber-highlight text-light-primary'
                        : isToday
                          ? 'bg-light-secondary text-light-on-secondary'
                          : 'bg-light-surface-container text-light-on-surface-variant'
                    }`}
                  >
                    {done ? (
                      <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                        check
                      </span>
                    ) : isToday ? (
                      <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                        bolt
                      </span>
                    ) : (
                      label[0]
                    )}
                  </span>
                  <span
                    className={`font-label text-label-sm ${
                      isToday ? 'text-light-secondary' : 'text-light-on-surface-variant'
                    }`}
                  >
                    {label}
                  </span>
                </div>
              );
            })}
          </div>
        </article>
      </section>

      {/* Personalized AI Challenges */}
      <section aria-label="Desafios personalizados" className="flex flex-col gap-gutter-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-xs">
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Desafios personalizados pela IA
          </h2>
          <span className="font-label text-label-md text-light-on-surface-variant">
            Adaptados aos seus tópicos de revisão
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md items-stretch">
          <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between">
                <span className="px-gutter-sm py-gutter-xs rounded-full bg-light-error-container text-light-on-error-container font-label text-label-sm">
                  Reforço Quiz
                </span>
                <span className="font-mono text-label-md text-light-secondary tabular-nums">
                  +150 XP
                </span>
              </div>
              <h3 className="font-headline text-headline-sm text-light-on-surface">
                Zero erros em Modelo OSI
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Acerte os 8 flashcards da Camada de Transporte sem usar dicas.
              </p>
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <div className="flex justify-between font-mono text-label-sm text-light-on-surface-variant tabular-nums">
                <span>Progresso</span>
                <span>
                  {stats.osiChallengeDone} / {stats.osiChallengeGoal}
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-light-surface-container overflow-hidden">
                <div
                  className="h-full rounded-full bg-light-secondary transition-all duration-surface-enter"
                  style={{ width: `${osiPct}%` }}
                />
              </div>
            </div>
          </article>

          <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between">
                <span className="px-gutter-sm py-gutter-xs rounded-full bg-ice-tint text-light-primary font-label text-label-sm">
                  Mapas + Cartões
                </span>
                <span className="font-mono text-label-md text-light-secondary tabular-nums">
                  +200 XP
                </span>
              </div>
              <h3 className="font-headline text-headline-sm text-light-on-surface">
                Conexão Completa
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Gere um mapa mental da Aula 08 e converta 2 ramos em flashcards.
              </p>
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <div className="flex justify-between font-mono text-label-sm text-light-on-surface-variant tabular-nums">
                <span>Progresso</span>
                <span>
                  {stats.mapCardChallengeDone} / {stats.mapCardChallengeGoal}
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-light-surface-container overflow-hidden">
                <div
                  className="h-full rounded-full bg-light-secondary transition-all duration-surface-enter"
                  style={{ width: `${mapCardPct}%` }}
                />
              </div>
            </div>
          </article>

          <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between">
                <span className="px-gutter-sm py-gutter-xs rounded-full bg-warning-container text-on-warning-container font-label text-label-sm">
                  Constância
                </span>
                <span className="font-mono text-label-md text-light-secondary tabular-nums">
                  +250 XP
                </span>
              </div>
              <h3 className="font-headline text-headline-sm text-light-on-surface">
                Maratona de 21 dias
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Complete sua meta diária por mais {Math.max(0, 21 - stats.streakDays)} dias
                consecutivos.
              </p>
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <div className="flex justify-between font-mono text-label-sm text-light-on-surface-variant tabular-nums">
                <span>Progresso</span>
                <span>{stats.streakDays} / 21</span>
              </div>
              <div className="w-full h-2 rounded-full bg-light-surface-container overflow-hidden">
                <div
                  className="h-full rounded-full bg-amber-highlight transition-all duration-surface-enter"
                  style={{ width: `${Math.min(100, streakChallengePct)}%` }}
                />
              </div>
            </div>
          </article>
        </div>
      </section>

      {/* Achievements & Evolution History (Tabs) */}
      <section
        aria-label="Medalhas e histórico de evolução"
        className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Conquistas e histórico
          </h2>
          <div
            role="tablist"
            aria-label="Seções de gamificação"
            className="inline-flex items-center gap-gutter-xs p-gutter-xs rounded-full bg-light-surface-container border border-light-outline-variant self-start sm:self-auto"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'medals'}
              onClick={() => setActiveTab('medals')}
              className={`px-gutter-md py-gutter-xs rounded-full font-label text-label-lg transition-colors duration-state-change whitespace-nowrap ${
                activeTab === 'medals'
                  ? 'bg-light-surface-container-lowest text-light-primary'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              Medalhas ({medals.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'history'}
              onClick={() => setActiveTab('history')}
              className={`px-gutter-md py-gutter-xs rounded-full font-label text-label-lg transition-colors duration-state-change whitespace-nowrap ${
                activeTab === 'history'
                  ? 'bg-light-surface-container-lowest text-light-primary'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              Histórico de evolução
            </button>
          </div>
        </div>

        {activeTab === 'medals' ? (
          <div
            role="tabpanel"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md"
          >
            {medals.map((m) => (
              <div
                key={m.id}
                className={`p-gutter-md rounded-md border border-light-outline-variant flex items-start gap-gutter-md ${
                  m.unlocked ? 'bg-light-surface-container-low' : 'bg-light-surface-container'
                }`}
              >
                <span
                  className={`inline-flex items-center justify-center w-11 h-11 rounded-full shrink-0 ${medalToneStyles[m.tone]}`}
                >
                  <span
                    className="material-symbols-outlined text-[22px]"
                    style={m.unlocked ? { fontVariationSettings: "'FILL' 1" } : undefined}
                    aria-hidden="true"
                  >
                    {m.icon}
                  </span>
                </span>
                <div>
                  <h3 className="font-headline text-headline-sm text-light-on-surface">{m.title}</h3>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    {m.description}
                  </p>
                  <span
                    className={`inline-block mt-gutter-xs font-mono text-label-sm tabular-nums ${
                      m.unlocked ? 'text-success' : 'text-light-on-surface-variant'
                    }`}
                  >
                    {m.id === 'med-6'
                      ? `${stats.xp.toLocaleString('pt-BR')} / 5.000 XP`
                      : m.statusLabel}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div role="tabpanel" className="flex flex-col gap-gutter-sm">
            {history.map((ev) => (
              <div
                key={ev.id}
                className="flex items-center justify-between p-gutter-md rounded-md bg-light-surface-container-low border border-light-outline-variant gap-gutter-md"
              >
                <div className="flex items-center gap-gutter-md min-w-0">
                  <span
                    className={`material-symbols-outlined text-[20px] shrink-0 ${ev.iconTone}`}
                    aria-hidden="true"
                  >
                    {ev.icon}
                  </span>
                  <div className="min-w-0">
                    <p className="font-label text-label-lg text-light-on-surface truncate">
                      {ev.title}
                    </p>
                    <p className="font-body text-body-md text-light-on-surface-variant truncate">
                      {ev.subtitle}
                    </p>
                  </div>
                </div>
                <span className="font-mono text-label-lg text-success tabular-nums shrink-0">
                  +{ev.xpDelta} XP
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
