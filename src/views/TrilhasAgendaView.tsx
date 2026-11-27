import React, { useState } from 'react';
import { useLearning } from '../store/LearningContext';

export function TrilhasAgendaView() {
  const { schedule, completeScheduleDay, setRoute } = useLearning();
  const [selectedDay, setSelectedDay] = useState(14);

  const doneCount = schedule.filter((s) => s.done).length;
  const pct = Math.round((doneCount / schedule.length) * 100);
  const currentDetail = schedule.find((s) => s.day === selectedDay) || schedule[13];

  const dayStr = String(currentDetail.day).padStart(2, '0');
  const detailTitle =
    currentDetail.lessonTitle ||
    (currentDetail.day === 14
      ? 'Revisão 02 • Semana 2'
      : `${currentDetail.subject} • ${currentDetail.code}`);

  const detailSubtitle =
    currentDetail.type === 'simulado'
      ? 'Revisão geral acumulada + simulado cronometrado de 30 questões.'
      : currentDetail.type === 'revision'
        ? 'Revisão espaçada dos conteúdos da semana + flashcards críticos.'
        : 'Aula programada com resumo IA, mapa mental e flashcards conectados.';

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Page Header */}
      <header className="flex flex-col xl:flex-row xl:items-center justify-between gap-gutter-md">
        <div>
          <div className="flex flex-wrap items-center gap-gutter-sm mb-gutter-xs">
            <span className="px-gutter-md py-gutter-xs rounded-full bg-light-primary text-light-on-primary font-label text-label-md tabular-nums">
              CALENDÁRIO • DIAS 1 A 35
            </span>
            <span className="px-gutter-md py-gutter-xs rounded-full bg-warning-container text-on-warning-container font-label text-label-md">
              Revisão
            </span>
            <span className="px-gutter-md py-gutter-xs rounded-full bg-amber-highlight text-light-primary font-label text-label-md">
              Revisão + simulado
            </span>
          </div>
          <h1 className="font-headline text-display-lg-mobile md:text-headline-lg text-light-on-surface">
            Trilha de Estudos • Ciclo 35 Dias
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Clique em qualquer dia para abrir o resumo, mapa mental e flashcards da aula programada.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-sm">
          <span className="px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-lowest border border-light-outline-variant font-mono text-label-md text-light-on-surface tabular-nums whitespace-nowrap">
            {doneCount} / 35 dias ({pct}%)
          </span>
        </div>
      </header>

      {/* Selected Day Action Bar */}
      <section
        aria-label="Detalhes do dia selecionado"
        className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-md flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-md"
      >
        <div className="flex items-center gap-gutter-md">
          <span className="px-gutter-md py-gutter-xs rounded-md bg-light-secondary text-light-on-secondary font-mono text-label-lg tabular-nums shrink-0">
            DIA {dayStr}
          </span>
          <div>
            <h2 className="font-headline text-headline-sm text-light-on-surface">{detailTitle}</h2>
            <p className="font-body text-body-md text-light-on-surface-variant">{detailSubtitle}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-sm">
          <button
            type="button"
            onClick={() => setRoute('mapas-mentais')}
            className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-low border border-light-outline-variant font-label text-label-md text-light-on-surface hover:border-light-secondary whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              hub
            </span>
            <span>Mapa Mental</span>
          </button>
          <button
            type="button"
            onClick={() => setRoute('flashcards')}
            className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              style
            </span>
            <span>Flashcards do dia</span>
          </button>
          <button
            type="button"
            disabled={currentDetail.done}
            onClick={() => completeScheduleDay(currentDetail.day)}
            className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full font-label text-label-md whitespace-nowrap transition-opacity ${
              currentDetail.done
                ? 'bg-success-container text-on-success-container opacity-75 cursor-default'
                : 'bg-success-container text-on-success-container hover:opacity-90'
            }`}
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              check_circle
            </span>
            <span>{currentDetail.done ? 'Dia concluído' : 'Concluir (+25 XP)'}</span>
          </button>
        </div>
      </section>

      {/* Full 35-Day Calendar Grid (5 weeks x 7 days) */}
      <section
        aria-label="Grade do calendário de 35 dias"
        className="bg-light-surface-container-lowest border-t-4 border-t-amber-highlight border border-light-outline-variant rounded-lg p-gutter-md"
      >
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-gutter-sm">
          {schedule.map((item) => {
            const dStr = String(item.day).padStart(2, '0');
            const isSelected = item.day === selectedDay;

            let bgClass = 'bg-ice-tint border-light-outline-variant';
            let textClass = 'text-light-on-surface';
            let codeClass = 'text-light-secondary';

            if (item.type === 'revision') {
              bgClass = 'bg-warning-container border-amber-highlight';
              textClass = 'text-on-warning-container';
              codeClass = 'text-on-warning-container';
            } else if (item.type === 'simulado') {
              bgClass = 'bg-amber-highlight border-amber-highlight';
              textClass = 'text-light-primary';
              codeClass = 'text-light-primary';
            }

            return (
              <button
                key={item.day}
                type="button"
                onClick={() => setSelectedDay(item.day)}
                className={`rounded-md overflow-hidden border ${bgClass} ${
                  isSelected ? 'ring-2 ring-light-secondary' : ''
                } flex flex-col text-left transition-colors duration-state-change hover:border-light-secondary`}
              >
                <div
                  className={`w-full ${
                    item.today
                      ? 'bg-light-secondary text-light-on-secondary'
                      : 'bg-light-primary text-light-on-primary'
                  } px-gutter-sm py-gutter-xs flex items-center justify-between`}
                >
                  <span className="font-label text-label-sm tabular-nums">DIA {dStr}</span>
                  {item.done && (
                    <span
                      className="material-symbols-outlined text-[14px] text-success-container"
                      aria-hidden="true"
                    >
                      check_circle
                    </span>
                  )}
                </div>
                <div className="w-full p-gutter-sm text-center flex flex-col items-center justify-center gap-gutter-xs min-h-[68px]">
                  <span className={`font-label text-label-md ${textClass}`}>{item.subject}</span>
                  <span className={`font-mono text-label-sm ${codeClass} tabular-nums`}>
                    {item.code}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
