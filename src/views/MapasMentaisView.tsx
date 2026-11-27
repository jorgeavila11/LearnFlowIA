import React, { useEffect, useState } from 'react';
import { useLearning } from '../store/LearningContext';
import type { MindMapData } from '../types/learning';

interface SelectedNodeState {
  id: string;
  isCentral: boolean;
  title: string;
  category: string;
  description: string;
}

export function MapasMentaisView() {
  const {
    mindmaps,
    activeMindMapId,
    setActiveMindMapId,
    updateMindMapNode,
    addMindMap,
    addManualFlashcard,
    lessons,
    setRoute,
  } = useLearning();

  const currentMap = mindmaps.find((m) => m.id === activeMindMapId) || mindmaps[0];

  const [zoom, setZoom] = useState(1);
  const [collapsedBranches, setCollapsedBranches] = useState<Record<string, boolean>>({});
  const [saveStatus, setSaveStatus] = useState('Salvo automaticamente');

  const defaultSelected: SelectedNodeState = {
    id: 'node-tcp',
    isCentral: false,
    title: 'TCP (Confiável)',
    category: 'Transporte • Revisão IA',
    description: 'Orientado à conexão, handshake em 3 vias e controle de fluxo.',
  };

  const [selected, setSelected] = useState<SelectedNodeState>(() => {
    const tcpNode = currentMap.branches[1]?.nodes[0];
    return tcpNode
      ? {
          id: tcpNode.id,
          isCentral: false,
          title: tcpNode.title,
          category: tcpNode.category,
          description: tcpNode.description,
        }
      : defaultSelected;
  });

  const [editTitle, setEditTitle] = useState(selected.title);
  const [editDesc, setEditDesc] = useState(selected.description);

  // Modal state for AI mind map generation
  const [showGenModal, setShowGenModal] = useState(false);
  const [genTopic, setGenTopic] = useState('Segurança da Informação e Criptografia');
  const [genSubject, setGenSubject] = useState('Informática');
  const [genContent, setGenContent] = useState(
    'Confidencialidade, integridade, disponibilidade, autenticidade. Criptografia simétrica (AES) vs assimétrica (RSA), hash SHA-256, assinatura digital e certificados SSL/TLS.',
  );
  const [genLoading, setGenLoading] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);

  useEffect(() => {
    const firstNode = currentMap.branches[0]?.nodes[0];
    if (currentMap.id === 'mm-osi') {
      const tcpNode = currentMap.branches[1]?.nodes[0];
      if (tcpNode) {
        setSelected({
          id: tcpNode.id,
          isCentral: false,
          title: tcpNode.title,
          category: tcpNode.category,
          description: tcpNode.description,
        });
        setEditTitle(tcpNode.title);
        setEditDesc(tcpNode.description);
        return;
      }
    }
    if (firstNode) {
      setSelected({
        id: firstNode.id,
        isCentral: false,
        title: firstNode.title,
        category: firstNode.category,
        description: firstNode.description,
      });
      setEditTitle(firstNode.title);
      setEditDesc(firstNode.description);
    }
  }, [currentMap.id]);

  const handleSelectNode = (
    id: string,
    title: string,
    category: string,
    description: string,
    isCentral = false,
  ) => {
    setSelected({ id, isCentral, title, category, description });
    setEditTitle(title);
    setEditDesc(description);
  };

  const handleApplyEdit = () => {
    updateMindMapNode(currentMap.id, selected.id, editTitle, editDesc, selected.isCentral);
    setSelected((prev) => ({ ...prev, title: editTitle, description: editDesc }));
    setSaveStatus('Alteração salva (+10 XP)');
  };

  const handleCreateFlashcardFromNode = () => {
    addManualFlashcard(
      `Explique o conceito de "${editTitle}" (${selected.category})`,
      editDesc,
      `Mapa Mental • ${selected.category}`,
      currentMap.lessonId,
    );
    setSaveStatus(`Flashcard criado a partir de "${editTitle}"`);
  };

  const handleExportMarkdown = () => {
    const lines: string[] = [
      `# ${currentMap.title}`,
      `> ${currentMap.centralTitle} — ${currentMap.centralDesc}`,
      '',
    ];
    currentMap.branches.forEach((b) => {
      lines.push(`## ${b.title} (${b.category})`);
      lines.push(b.description);
      b.nodes.forEach((n) => {
        lines.push(`- **${n.title}** (${n.subtitle}): ${n.description}`);
      });
      lines.push('');
    });
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${currentMap.id}.md`;
    a.click();
    URL.revokeObjectURL(url);
    setSaveStatus('Exportado em Markdown (.md)');
  };

  const handleGenerateMindMap = async (e: React.FormEvent) => {
    e.preventDefault();
    setGenLoading(true);
    setGenError(null);
    try {
      const response = await fetch('/api/ai/generate-mindmap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: genTopic,
          subject: genSubject,
          content: genContent,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Falha ao gerar mapa mental.');
      }

      const newId = `mm-ai-${Date.now()}`;
      const newMap: MindMapData = {
        id: newId,
        lessonId: lessons[0].id,
        lessonLabel: `IA • ${genSubject}`,
        title: `Mapa Mental: ${genTopic}`,
        centralTitle: data.centralTitle || genTopic,
        centralCategory: data.centralCategory || 'Conceito Central',
        centralDesc: data.centralDesc || genContent,
        branches: (data.branches || []).map((b: any, bIdx: number) => ({
          id: `${newId}-b-${bIdx}`,
          title: b.title,
          category: b.category,
          description: b.description,
          tone: b.tone === 'amber' || b.tone === 'green' ? b.tone : 'blue',
          badge: b.badge,
          nodes: (b.nodes || []).map((n: any, nIdx: number) => ({
            id: `${newId}-b-${bIdx}-n-${nIdx}`,
            title: n.title,
            subtitle: n.subtitle,
            category: n.category,
            description: n.description,
          })),
        })),
      };

      addMindMap(newMap);
      setShowGenModal(false);
      setSaveStatus('Novo mapa gerado pela IA');
    } catch (err) {
      setGenError(err instanceof Error ? err.message : 'Erro ao gerar mapa mental.');
    } finally {
      setGenLoading(false);
    }
  };

  const toggleBranch = (branchId: string) => {
    setCollapsedBranches((prev) => ({ ...prev, [branchId]: !prev[branchId] }));
  };

  return (
    <div className="flex flex-col gap-gutter-md">
      {/* Top Action Bar */}
      <header className="flex flex-col xl:flex-row xl:items-center justify-between gap-gutter-md">
        <div>
          <div className="flex flex-wrap items-center gap-gutter-sm mb-gutter-xs">
            <span className="px-gutter-sm py-gutter-xs rounded-full bg-ice-tint text-light-primary font-label text-label-sm">
              {currentMap.lessonLabel}
            </span>
            <span className="font-label text-label-sm text-success">{saveStatus}</span>
            {mindmaps.length > 1 && (
              <select
                aria-label="Selecionar mapa mental"
                value={currentMap.id}
                onChange={(e) => setActiveMindMapId(e.target.value)}
                className="rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-gutter-sm py-gutter-xs font-label text-label-sm text-light-on-surface"
              >
                {mindmaps.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.title}
                  </option>
                ))}
              </select>
            )}
          </div>
          <h1 className="font-headline text-display-lg-mobile md:text-headline-lg text-light-on-surface">
            {currentMap.title}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-sm">
          <button
            type="button"
            onClick={() => setShowGenModal(true)}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-full bg-light-secondary text-light-on-secondary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-state-change whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              auto_awesome
            </span>
            <span>Gerar de aula ou trilha</span>
          </button>

          <button
            type="button"
            onClick={() => setSaveStatus('Mapa salvo na trilha')}
            className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-full bg-light-surface-container-lowest text-light-primary border border-light-outline-variant font-label text-label-lg hover:bg-light-surface-container-low transition-colors duration-state-change whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              save
            </span>
            <span>Salvar</span>
          </button>

          <button
            type="button"
            onClick={handleExportMarkdown}
            className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-full bg-light-surface-container-lowest text-light-primary border border-light-outline-variant font-label text-label-lg hover:bg-light-surface-container-low transition-colors duration-state-change whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              ios_share
            </span>
            <span>Exportar</span>
          </button>
        </div>
      </header>

      {/* Category Legend + Zoom Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm bg-light-surface-container-lowest border border-light-outline-variant rounded-lg px-gutter-md py-gutter-sm">
        <div className="flex flex-wrap items-center gap-gutter-md">
          <span className="inline-flex items-center gap-gutter-xs font-label text-label-md text-light-on-surface-variant">
            <span className="w-3 h-3 rounded-full bg-light-secondary" />
            <span>Camadas Inferiores</span>
          </span>
          <span className="inline-flex items-center gap-gutter-xs font-label text-label-md text-light-on-surface-variant">
            <span className="w-3 h-3 rounded-full bg-amber-highlight" />
            <span>Transporte (Revisão IA)</span>
          </span>
          <span className="inline-flex items-center gap-gutter-xs font-label text-label-md text-light-on-surface-variant">
            <span className="w-3 h-3 rounded-full bg-success" />
            <span>Camadas Superiores</span>
          </span>
        </div>

        <div className="flex items-center gap-gutter-xs">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.1).toFixed(2))))}
            aria-label="Reduzir zoom"
            className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              zoom_out
            </span>
          </button>
          <span className="font-mono text-label-md text-light-on-surface px-gutter-xs tabular-nums">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.25, Number((z + 0.1).toFixed(2))))}
            aria-label="Ampliar zoom"
            className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              zoom_in
            </span>
          </button>
          <button
            type="button"
            onClick={() => setZoom(1)}
            className="px-gutter-sm py-gutter-xs rounded-full border border-light-outline-variant bg-light-surface-container-lowest font-label text-label-sm text-light-on-surface-variant hover:bg-light-surface-container-low whitespace-nowrap"
          >
            Centralizar
          </button>
        </div>
      </div>

      {/* Interactive Mind Map Canvas + Node Editor Split */}
      <section
        aria-label="Área interativa do mapa mental"
        className="grid grid-cols-1 lg:grid-cols-4 gap-gutter-md items-stretch"
      >
        {/* Interactive Canvas (3 cols) */}
        <div className="lg:col-span-3 rounded-lg border border-light-outline-variant bg-light-surface-container-low mindmap-grid p-gutter-lg overflow-auto min-h-[560px] flex items-center justify-center">
          <div
            style={{ transform: `scale(${zoom})` }}
            className="transition-transform duration-surface-enter origin-center w-full max-w-4xl flex flex-col lg:flex-row items-center justify-center gap-gutter-xl"
          >
            {/* Central Concept Node */}
            <div className="shrink-0 flex flex-col items-center gap-gutter-sm">
              <button
                type="button"
                onClick={() =>
                  handleSelectNode(
                    'central',
                    currentMap.centralTitle,
                    currentMap.centralCategory,
                    currentMap.centralDesc,
                    true,
                  )
                }
                className={`px-gutter-lg py-gutter-md rounded-xl bg-light-primary text-light-on-primary shadow-sm border-2 text-center min-w-[240px] transition-all ${
                  selected.isCentral
                    ? 'border-amber-highlight ring-2 ring-light-secondary'
                    : 'border-light-primary-container'
                }`}
              >
                <span className="block font-label text-label-sm text-light-on-primary-container mb-gutter-xs">
                  {currentMap.centralCategory.toUpperCase()}
                </span>
                <span className="block font-headline text-headline-sm">
                  {currentMap.centralTitle}
                </span>
              </button>
            </div>

            {/* Branches Column */}
            <div className="flex flex-col gap-gutter-lg w-full">
              {currentMap.branches.map((branch) => {
                const isCollapsed = !!collapsedBranches[branch.id];
                const toneConfig =
                  branch.tone === 'amber'
                    ? {
                        border: 'border-l-4 border-l-amber-highlight',
                        title: 'text-warning',
                        toggleBtn: 'bg-warning-container text-on-warning-container',
                        nodeBg: 'bg-warning-container border-amber-highlight',
                        nodeText: 'text-on-warning-container',
                      }
                    : branch.tone === 'green'
                      ? {
                          border: 'border-l-4 border-l-success',
                          title: 'text-success',
                          toggleBtn: 'bg-success-container text-on-success-container',
                          nodeBg: 'bg-success-container border-light-outline-variant',
                          nodeText: 'text-on-success-container',
                        }
                      : {
                          border: 'border-l-4 border-l-light-secondary',
                          title: 'text-light-secondary',
                          toggleBtn: 'bg-light-secondary-container text-light-on-secondary-container',
                          nodeBg: 'bg-ice-tint border-light-outline-variant hover:border-light-secondary',
                          nodeText: 'text-light-on-surface',
                        };

                return (
                  <div
                    key={branch.id}
                    className={`flex flex-col gap-gutter-sm p-gutter-md rounded-lg bg-light-surface-container-lowest border border-light-outline-variant ${toneConfig.border}`}
                  >
                    <div className="flex items-center justify-between gap-gutter-sm">
                      <div className="flex flex-wrap items-center gap-gutter-sm">
                        <button
                          type="button"
                          onClick={() =>
                            handleSelectNode(
                              branch.id,
                              branch.title,
                              branch.category,
                              branch.description,
                            )
                          }
                          className={`text-left font-headline text-headline-sm ${toneConfig.title} hover:underline`}
                        >
                          {branch.title}
                        </button>
                        {branch.badge && (
                          <span className="px-gutter-sm py-gutter-xs rounded-full bg-warning-container text-on-warning-container font-label text-label-sm">
                            {branch.badge}
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleBranch(branch.id)}
                        aria-expanded={!isCollapsed}
                        aria-label={`${isCollapsed ? 'Expandir' : 'Recolher'} ${branch.title}`}
                        className={`inline-flex items-center justify-center w-7 h-7 rounded-full ${toneConfig.toggleBtn}`}
                      >
                        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                          {isCollapsed ? 'expand_more' : 'expand_less'}
                        </span>
                      </button>
                    </div>

                    {!isCollapsed && (
                      <div
                        className={`grid grid-cols-1 ${
                          branch.nodes.length === 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-3'
                        } gap-gutter-sm pt-gutter-xs`}
                      >
                        {branch.nodes.map((node) => {
                          const isSelected = selected.id === node.id;
                          return (
                            <button
                              key={node.id}
                              type="button"
                              onClick={() =>
                                handleSelectNode(
                                  node.id,
                                  node.title,
                                  node.category,
                                  node.description,
                                )
                              }
                              className={`p-gutter-sm rounded-md border text-left transition-all ${toneConfig.nodeBg} ${
                                isSelected ? 'ring-2 ring-light-secondary' : ''
                              }`}
                            >
                              <span
                                className={`block font-label text-label-md ${toneConfig.nodeText}`}
                              >
                                {node.title}
                              </span>
                              <span
                                className={`block font-body text-body-md ${
                                  branch.tone === 'blue'
                                    ? 'text-light-on-surface-variant'
                                    : toneConfig.nodeText
                                }`}
                              >
                                {node.subtitle}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Inspector / Topic Editor Panel (1 col) */}
        <aside
          aria-label="Editor de tópico selecionado"
          className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col justify-between gap-gutter-md"
        >
          <div className="flex flex-col gap-gutter-md">
            <div>
              <span className="inline-block px-gutter-sm py-gutter-xs rounded-full bg-warning-container text-on-warning-container font-label text-label-sm mb-gutter-xs">
                {selected.category}
              </span>
              <h2 className="font-headline text-headline-sm text-light-on-surface">
                Editar tópico
              </h2>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <label
                htmlFor="input-node-title"
                className="font-label text-label-md text-light-on-surface-variant"
              >
                Título do nó
              </label>
              <input
                id="input-node-title"
                type="text"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-gutter-sm py-gutter-xs font-body text-body-md text-light-on-surface focus:border-light-secondary focus:ring-light-secondary"
              />
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <label
                htmlFor="input-node-desc"
                className="font-label text-label-md text-light-on-surface-variant"
              >
                Notas e resumo
              </label>
              <textarea
                id="input-node-desc"
                rows={4}
                value={editDesc}
                onChange={(e) => setEditDesc(e.target.value)}
                className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-gutter-sm py-gutter-xs font-body text-body-md text-light-on-surface focus:border-light-secondary focus:ring-light-secondary"
              />
            </div>

            <button
              type="button"
              onClick={handleApplyEdit}
              className="w-full inline-flex items-center justify-center px-gutter-md py-gutter-sm rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-state-change"
            >
              <span>Aplicar alteração</span>
            </button>
          </div>

          <div className="pt-gutter-md border-t border-light-outline-variant flex flex-col gap-gutter-sm">
            <p className="font-label text-label-md text-light-on-surface-variant">
              Estudo conectado
            </p>
            <button
              type="button"
              onClick={handleCreateFlashcardFromNode}
              className="w-full inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-lg hover:opacity-90 transition-opacity duration-state-change"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                style
              </span>
              <span>Criar flashcards</span>
            </button>
            <button
              type="button"
              onClick={() => setRoute('flashcards')}
              className="font-label text-label-sm text-light-secondary hover:underline text-center"
            >
              Ir para baralho de Flashcards
            </button>
          </div>
        </aside>
      </section>

      {/* AI Mind Map Generation Modal */}
      {showGenModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="gen-map-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-gutter-md"
        >
          <form
            onSubmit={handleGenerateMindMap}
            className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl max-w-lg w-full p-gutter-xl flex flex-col gap-gutter-md shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2 id="gen-map-title" className="font-headline text-headline-md text-light-on-surface">
                Gerar Mapa Mental com IA
              </h2>
              <button
                type="button"
                onClick={() => setShowGenModal(false)}
                aria-label="Fechar modal"
                className="w-8 h-8 rounded-full border border-light-outline-variant inline-flex items-center justify-center text-light-on-surface-variant"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            {genError && (
              <div className="p-gutter-sm rounded-md bg-light-error-container text-light-on-error-container font-label text-label-sm">
                {genError}
              </div>
            )}

            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="gen-subject" className="font-label text-label-md text-light-on-surface-variant">
                Disciplina
              </label>
              <input
                id="gen-subject"
                type="text"
                value={genSubject}
                onChange={(e) => setGenSubject(e.target.value)}
                required
                className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-gutter-sm py-gutter-xs font-body text-body-md"
              />
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="gen-topic" className="font-label text-label-md text-light-on-surface-variant">
                Tema ou Aula
              </label>
              <input
                id="gen-topic"
                type="text"
                value={genTopic}
                onChange={(e) => setGenTopic(e.target.value)}
                required
                className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-gutter-sm py-gutter-xs font-body text-body-md"
              />
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="gen-content" className="font-label text-label-md text-light-on-surface-variant">
                Conteúdo ou tópicos para estruturar
              </label>
              <textarea
                id="gen-content"
                rows={4}
                value={genContent}
                onChange={(e) => setGenContent(e.target.value)}
                required
                className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-gutter-sm py-gutter-xs font-body text-body-md"
              />
            </div>

            <div className="flex justify-end gap-gutter-sm pt-gutter-xs">
              <button
                type="button"
                onClick={() => setShowGenModal(false)}
                className="px-gutter-md py-gutter-sm rounded-full border border-light-outline-variant font-label text-label-lg text-light-on-surface"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={genLoading}
                className="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded-full bg-light-secondary text-light-on-secondary font-label text-label-lg hover:bg-light-primary-container disabled:opacity-60"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  auto_awesome
                </span>
                <span>{genLoading ? 'Estruturando...' : 'Gerar mapa mental'}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
