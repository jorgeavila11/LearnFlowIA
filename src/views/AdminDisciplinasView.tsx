import React, { useState } from 'react';
import { useLearning } from '../store/LearningContext';

export function AdminDisciplinasView() {
  const { disciplines, addDiscipline, setRoute } = useLearning();

  const [name, setName] = useState('');
  const [colorClass, setColorClass] = useState('bg-light-secondary');
  const [plannedLessons, setPlannedLessons] = useState(10);
  const [description, setDescription] = useState('');
  const [feedback, setFeedback] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    addDiscipline({
      name: trimmed,
      colorClass,
      plannedLessons: Number(plannedLessons) || 10,
      description: description.trim() || 'Nova trilha de estudos.',
    });
    setFeedback(`"${trimmed}" cadastrada com sucesso.`);
    setName('');
    setDescription('');
    setPlannedLessons(10);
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
            Gestão de Disciplinas
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Cadastre e organize as disciplinas, cores de categoria para mapas mentais e metas de aulas.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-sm">
          <span className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-lowest border border-light-outline-variant font-mono text-label-md text-light-on-surface tabular-nums whitespace-nowrap">
            {disciplines.length} disciplinas ativas
          </span>
          <button
            type="button"
            onClick={() => setRoute('admin-conteudos')}
            className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-full bg-light-surface-container-lowest text-light-primary border border-light-outline-variant font-label text-label-lg hover:bg-light-surface-container-low transition-colors duration-state-change whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              folder_managed
            </span>
            <span>Ir para Conteúdos</span>
          </button>
        </div>
      </header>

      {/* Create Discipline Form + Registered Disciplines Grid */}
      <section
        aria-label="Cadastro e listagem de disciplinas"
        className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg items-start"
      >
        {/* New Discipline Form (1 col) */}
        <form
          onSubmit={handleSubmit}
          className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md"
        >
          <div>
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Nova disciplina
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Defina identidade visual e trilha de estudo.
            </p>
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <label
              htmlFor="disc-name"
              className="font-label text-label-md text-light-on-surface-variant"
            >
              Nome da disciplina
            </label>
            <input
              id="disc-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Raciocínio Lógico"
              required
              className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-gutter-sm py-gutter-xs font-body text-body-md text-light-on-surface focus:border-light-secondary focus:ring-light-secondary"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <label
                htmlFor="disc-color"
                className="font-label text-label-md text-light-on-surface-variant"
              >
                Cor da categoria (Mapas e Tags)
              </label>
              <select
                id="disc-color"
                value={colorClass}
                onChange={(e) => setColorClass(e.target.value)}
                className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-gutter-sm py-gutter-xs font-body text-body-md text-light-on-surface focus:border-light-secondary focus:ring-light-secondary"
              >
                <option value="bg-light-secondary">Azul Cobalto</option>
                <option value="bg-light-primary">Azul Marinho</option>
                <option value="bg-amber-highlight">Âmbar Revisão</option>
                <option value="bg-success">Verde Esmeralda</option>
              </select>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <label
                htmlFor="disc-lessons"
                className="font-label text-label-md text-light-on-surface-variant"
              >
                Aulas previstas na trilha
              </label>
              <input
                id="disc-lessons"
                type="number"
                min={1}
                value={plannedLessons}
                onChange={(e) => setPlannedLessons(Number(e.target.value))}
                className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-gutter-sm py-gutter-xs font-mono text-body-md text-light-on-surface tabular-nums focus:border-light-secondary focus:ring-light-secondary"
              />
            </div>
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <label
              htmlFor="disc-desc"
              className="font-label text-label-md text-light-on-surface-variant"
            >
              Ementa ou descrição
            </label>
            <textarea
              id="disc-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ex: Proposições lógicas, tabelas-verdade e análise combinatória."
              className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-gutter-sm py-gutter-xs font-body text-body-md text-light-on-surface focus:border-light-secondary focus:ring-light-secondary"
            />
          </div>

          <div className="flex flex-col gap-gutter-xs pt-gutter-xs">
            {feedback && <span className="font-label text-label-sm text-success">{feedback}</span>}
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                add
              </span>
              <span>Cadastrar disciplina</span>
            </button>
          </div>
        </form>

        {/* Registered Disciplines List (2 cols) */}
        <section
          aria-label="Disciplinas cadastradas"
          className="lg:col-span-2 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Disciplinas cadastradas
            </h2>
            <span className="font-label text-label-md text-light-on-surface-variant">
              Sincronizadas com Conteúdos e Calendário
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            {disciplines.map((d) => (
              <article
                key={d.id}
                className="p-gutter-md rounded-md bg-light-surface-container-low border border-light-outline-variant flex flex-col justify-between gap-gutter-md"
              >
                <div className="flex flex-col gap-gutter-xs">
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <span className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-light-on-surface">
                      <span className={`w-3 h-3 rounded-full ${d.colorClass} shrink-0`} />
                      <span>{d.name}</span>
                    </span>
                    <span className="px-gutter-sm py-gutter-xs rounded-full bg-success-container text-on-success-container font-label text-label-sm shrink-0">
                      {d.status}
                    </span>
                  </div>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    {d.description}
                  </p>
                </div>
                <div className="flex items-center justify-between pt-gutter-sm border-t border-light-outline-variant">
                  <span className="font-mono text-label-sm text-light-on-surface-variant tabular-nums">
                    {d.activeLessons > 0
                      ? `${d.activeLessons} aulas • ${d.flashcardCount} cartões`
                      : `0/${d.plannedLessons} aulas`}
                  </span>
                  <button
                    type="button"
                    onClick={() => setRoute('admin-conteudos')}
                    className="font-label text-label-md text-light-secondary hover:underline"
                  >
                    Ver aulas
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      </section>
    </div>
  );
}
