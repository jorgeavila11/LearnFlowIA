import React, { useState } from 'react';
import { useLearning } from '../store/LearningContext';
import type { AppRoute } from '../types/learning';

interface NavItem {
  id: AppRoute;
  label: string;
  icon: string;
}

const STUDENT_NAV: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
  { id: 'gamificacao', label: 'Gamificação', icon: 'emoji_events' },
  { id: 'mapas-mentais', label: 'Mapas Mentais', icon: 'hub' },
  { id: 'flashcards', label: 'Flashcards', icon: 'style' },
  { id: 'trilhas', label: 'Trilhas e Agenda', icon: 'calendar_month' },
  { id: 'quizzes', label: 'Quizzes IA', icon: 'quiz' },
];

const ADMIN_NAV: NavItem[] = [
  { id: 'admin-conteudos', label: 'Conteúdos', icon: 'folder_managed' },
  { id: 'admin-disciplinas', label: 'Disciplinas', icon: 'menu_book' },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const { route, setRoute, stats, dueBadgeCount } = useLearning();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isAdminRoute = route === 'admin-conteudos' || route === 'admin-disciplinas';

  const handleNavigate = (target: AppRoute) => {
    setRoute(target);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-light-surface text-light-on-surface">
      {/* Mobile Top Header */}
      <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between px-gutter-md py-gutter-sm bg-light-surface-container-lowest border-b border-light-outline-variant">
        <button
          type="button"
          onClick={() => handleNavigate('dashboard')}
          className="flex items-center gap-gutter-sm text-left"
        >
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-sm bg-light-primary text-light-on-primary">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              auto_awesome
            </span>
          </span>
          <span className="font-headline text-headline-sm text-light-primary whitespace-nowrap">
            LearnFlow AI
          </span>
        </button>
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-label={mobileMenuOpen ? 'Fechar navegação' : 'Abrir navegação'}
          aria-expanded={mobileMenuOpen}
          className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-light-outline-variant text-light-on-surface"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            {mobileMenuOpen ? 'close' : 'menu'}
          </span>
        </button>
      </header>

      {/* Persistent Left Sidebar */}
      <aside
        id="app-sidebar"
        className={`${
          mobileMenuOpen ? 'flex fixed inset-y-0 left-0 top-[57px] z-40 w-72 shadow-lg' : 'hidden'
        } lg:flex lg:sticky lg:top-0 lg:h-screen w-64 shrink-0 bg-light-surface-container-lowest border-r border-light-outline-variant flex-col justify-between p-gutter-md overflow-y-auto`}
      >
        <div className="flex flex-col gap-gutter-lg">
          {/* Brand */}
          <button
            type="button"
            onClick={() => handleNavigate('dashboard')}
            className="hidden lg:flex items-center justify-between px-gutter-sm pt-gutter-xs text-left"
          >
            <div className="flex items-center gap-gutter-sm">
              <span className="inline-flex items-center justify-center w-9 h-9 rounded-sm bg-light-primary text-light-on-primary shrink-0">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  auto_awesome
                </span>
              </span>
              <div>
                <span className="block font-headline text-headline-sm text-light-primary whitespace-nowrap">
                  LearnFlow AI
                </span>
                <span className="block font-label text-label-sm text-light-on-surface-variant whitespace-nowrap">
                  Learning OS
                </span>
              </div>
            </div>
          </button>

          {/* Primary Nav */}
          <nav aria-label="Navegação principal" className="flex flex-col gap-gutter-xs">
            {STUDENT_NAV.map((item) => {
              const active = route === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`w-full flex items-center justify-between px-gutter-md py-gutter-sm rounded-full font-label text-label-lg transition-colors duration-state-change whitespace-nowrap ${
                    active
                      ? 'bg-light-primary text-light-on-primary'
                      : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'
                  }`}
                >
                  <span className="flex items-center gap-gutter-sm">
                    <span
                      className="material-symbols-outlined text-[20px]"
                      style={active ? { fontVariationSettings: "'FILL' 1" } : undefined}
                      aria-hidden="true"
                    >
                      {item.icon}
                    </span>
                    <span>{item.label}</span>
                  </span>

                  {item.id === 'gamificacao' && (
                    <span
                      className={`font-mono text-label-sm tabular-nums ${
                        active ? 'text-amber-highlight' : 'text-warning'
                      }`}
                    >
                      Nv. {stats.level}
                    </span>
                  )}

                  {item.id === 'flashcards' && (
                    <span
                      role="status"
                      className={`inline-flex items-center justify-center min-w-[24px] h-6 px-gutter-sm rounded-full font-mono text-label-sm tabular-nums ${
                        active
                          ? 'bg-light-secondary text-light-on-secondary'
                          : 'bg-light-secondary-container text-light-on-secondary-container'
                      }`}
                    >
                      {dueBadgeCount}
                    </span>
                  )}
                </button>
              );
            })}

            {/* Admin Section */}
            <div className="pt-gutter-md mt-gutter-sm border-t border-light-outline-variant flex flex-col gap-gutter-xs">
              <span className="px-gutter-md font-label text-label-sm text-light-on-surface-variant tracking-wide">
                ADMINISTRAÇÃO
              </span>
              {ADMIN_NAV.map((item) => {
                const active = route === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavigate(item.id)}
                    aria-current={active ? 'page' : undefined}
                    className={`w-full flex items-center justify-between px-gutter-md py-gutter-sm rounded-full font-label text-label-lg transition-colors duration-state-change whitespace-nowrap ${
                      active
                        ? 'bg-light-primary text-light-on-primary'
                        : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'
                    }`}
                  >
                    <span className="flex items-center gap-gutter-sm">
                      <span
                        className="material-symbols-outlined text-[20px]"
                        style={active ? { fontVariationSettings: "'FILL' 1" } : undefined}
                        aria-hidden="true"
                      >
                        {item.icon}
                      </span>
                      <span>{item.label}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </nav>
        </div>

        {/* Student Profile Footer */}
        <div className="pt-gutter-md border-t border-light-outline-variant flex flex-col gap-gutter-sm mt-gutter-md">
          <div className="p-gutter-sm rounded-md bg-light-surface-container-low flex items-center gap-gutter-sm">
            <div className="w-9 h-9 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center font-headline text-label-lg shrink-0">
              <span>{stats.initials}</span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-label text-label-lg text-light-on-surface truncate">
                {stats.name}
              </p>
              <p className="font-mono text-label-sm text-light-on-surface-variant tabular-nums truncate">
                {isAdminRoute
                  ? 'Admin • Curadoria'
                  : `${stats.xp.toLocaleString('pt-BR')} XP • ${stats.streakDays} dias`}
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile backdrop */}
      {mobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 top-[57px] z-30 bg-black/30"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Main Workspace */}
      <main className="flex-1 min-w-0 p-gutter-md lg:p-gutter-xl max-w-[1280px] mx-auto w-full flex flex-col gap-gutter-lg">
        {children}
      </main>
    </div>
  );
}
