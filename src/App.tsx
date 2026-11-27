import React from 'react';
import { AppShell } from './components/AppShell';
import { LearningProvider, useLearning } from './store/LearningContext';
import { AdminConteudosView } from './views/AdminConteudosView';
import { AdminDisciplinasView } from './views/AdminDisciplinasView';
import { DashboardView } from './views/DashboardView';
import { FlashcardsView } from './views/FlashcardsView';
import { GamificacaoView } from './views/GamificacaoView';
import { MapasMentaisView } from './views/MapasMentaisView';
import { QuizzesView } from './views/QuizzesView';
import { TrilhasAgendaView } from './views/TrilhasAgendaView';

function LearnFlowRouter() {
  const { route } = useLearning();

  switch (route) {
    case 'dashboard':
      return <DashboardView />;
    case 'gamificacao':
      return <GamificacaoView />;
    case 'mapas-mentais':
      return <MapasMentaisView />;
    case 'flashcards':
      return <FlashcardsView />;
    case 'trilhas':
      return <TrilhasAgendaView />;
    case 'quizzes':
      return <QuizzesView />;
    case 'admin-conteudos':
      return <AdminConteudosView />;
    case 'admin-disciplinas':
      return <AdminDisciplinasView />;
    default:
      return <DashboardView />;
  }
}

export default function App() {
  return (
    <LearningProvider>
      <AppShell>
        <LearnFlowRouter />
      </AppShell>
    </LearningProvider>
  );
}
