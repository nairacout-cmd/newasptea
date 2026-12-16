import { useEffect, useState } from 'react';
import { CalendarCheck2, Home, MessageSquareText, SlidersHorizontal, Wind, X } from 'lucide-react';
import { CommunicationScreen } from './components/CommunicationScreen';
import { HomeScreen } from './components/HomeScreenProps';
import { RoutineDiaryScreen } from './components/RoutineDiaryScreen';
import { SensoryScreen } from './components/SensoryScreen';
import { WelcomeScreen } from './components/WelcomeScreen';
import {
  DEFAULT_COMMUNICATION_CARDS,
  DEFAULT_PREFERENCES,
  DEFAULT_ROUTINE_STEPS,
  DEFAULT_SUPPORT_PROFILE,
} from './data/defaults';
import {
  AppScreen,
  CheckInEntry,
  CommunicationCard,
  RoutineStep,
  SupportProfile,
  UserPreferences,
} from './types';

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

const NAV_ITEMS: { id: Exclude<AppScreen, 'welcome'>; label: string; icon: typeof Home }[] = [
  { id: 'home', label: 'Início', icon: Home },
  { id: 'sensory', label: 'Sensorial', icon: Wind },
  { id: 'communication', label: 'Comunicar', icon: MessageSquareText },
  { id: 'routine', label: 'Rotina', icon: CalendarCheck2 },
];

export default function App() {
  const [preferences, setPreferences] = useState<UserPreferences>(() =>
    loadFromStorage('suportea_preferences', DEFAULT_PREFERENCES)
  );
  const [screen, setScreen] = useState<AppScreen>(() =>
    preferences.hasCompletedWelcome ? 'home' : 'welcome'
  );
  const [routineSteps, setRoutineSteps] = useState<RoutineStep[]>(() =>
    loadFromStorage('suportea_routine', DEFAULT_ROUTINE_STEPS)
  );
  const [checkIns, setCheckIns] = useState<CheckInEntry[]>(() =>
    loadFromStorage('suportea_checkins', [])
  );
  const [cards, setCards] = useState<CommunicationCard[]>(() =>
    loadFromStorage('suportea_cards', DEFAULT_COMMUNICATION_CARDS)
  );
  const [supportProfile, setSupportProfile] = useState<SupportProfile>(() =>
    loadFromStorage('suportea_profile', DEFAULT_SUPPORT_PROFILE)
  );
  const [comfortOpen, setComfortOpen] = useState(false);

  useEffect(() => {
    window.localStorage.setItem('suportea_preferences', JSON.stringify(preferences));
    const root = document.documentElement;
    root.classList.toggle('low-stimulation', preferences.lowStimulation);
    root.classList.toggle('large-text-mode', preferences.largeText);
  }, [preferences]);

  useEffect(() => {
    window.localStorage.setItem('suportea_routine', JSON.stringify(routineSteps));
  }, [routineSteps]);

  useEffect(() => {
    window.localStorage.setItem('suportea_checkins', JSON.stringify(checkIns));
  }, [checkIns]);

  useEffect(() => {
    window.localStorage.setItem('suportea_cards', JSON.stringify(cards));
  }, [cards]);

  useEffect(() => {
    window.localStorage.setItem('suportea_profile', JSON.stringify(supportProfile));
  }, [supportProfile]);

  const handleStartFromWelcome = () => {
    setPreferences((prev) => ({ ...prev, hasCompletedWelcome: true }));
    setScreen('home');
  };

  const handleAddCheckIn = (entry: Omit<CheckInEntry, 'id' | 'timestamp'>) => {
    const newEntry: CheckInEntry = {
      ...entry,
      id: `ci-${Date.now()}`,
      timestamp: new Date().toISOString(),
    };
    setCheckIns((prev) => [newEntry, ...prev]);
  };

  const handleToggleRoutineStep = (id: string) => {
    setRoutineSteps((prev) =>
      prev.map((step) => (step.id === id ? { ...step, completed: !step.completed } : step))
    );
  };

  const handleAddRoutineStep = (step: Omit<RoutineStep, 'id' | 'completed'>) => {
    setRoutineSteps((prev) => [
      ...prev,
      {
        ...step,
        id: `r-${Date.now()}`,
        completed: false,
      },
    ]);
  };

  const handleDeleteRoutineStep = (id: string) => {
    setRoutineSteps((prev) => prev.filter((step) => step.id !== id));
  };

  const handleResetRoutineDay = () => {
    setRoutineSteps((prev) => prev.map((step) => ({ ...step, completed: false })));
  };

  const handleAddCard = (card: Omit<CommunicationCard, 'id'>) => {
    setCards((prev) => [
      {
        ...card,
        id: `c-${Date.now()}`,
      },
      ...prev,
    ]);
  };

  const handleDeleteCard = (id: string) => {
    setCards((prev) => prev.filter((card) => card.id !== id));
  };

  if (screen === 'welcome') {
    return <WelcomeScreen onStart={handleStartFromWelcome} />;
  }

  return (
    <div className="min-h-screen bg-background text-on-surface flex flex-col">
      {/* Top Navigation Bar (3-zone contract on desktop, clean compact bar on mobile) */}
      <header className="bg-surface-container-lowest/95 border-b border-outline-variant">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand wordmark */}
          <button
            type="button"
            onClick={() => setScreen('home')}
            className="font-display text-2xl font-extrabold text-on-primary-container tracking-tight whitespace-nowrap shrink-0 cursor-pointer"
          >
            SuporTEA
          </button>

          {/* Zone 2: Desktop Navigation Links */}
          <nav aria-label="Navegação principal" className="hidden md:flex items-center gap-6">
            {NAV_ITEMS.map((item) => {
              const active = screen === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setScreen(item.id)}
                  className={`min-h-[40px] px-2 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-2 ${
                    active
                      ? 'text-primary border-primary'
                      : 'text-on-surface-variant border-transparent hover:text-on-surface'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Comfort Control */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setComfortOpen(true)}
              className={`min-h-[40px] px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                preferences.lowStimulation
                  ? 'bg-primary text-on-primary border-primary'
                  : 'bg-primary-container text-on-primary-container border-primary/25 hover:bg-surface-container-high'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>Conforto</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 pb-24 md:pb-10">
        {screen === 'home' && (
          <HomeScreen
            routineSteps={routineSteps}
            checkIns={checkIns}
            lowStimulation={preferences.lowStimulation}
            onAddCheckIn={handleAddCheckIn}
            onToggleRoutineStep={handleToggleRoutineStep}
            onNavigate={setScreen}
            onToggleLowStimulation={() =>
              setPreferences((prev) => ({ ...prev, lowStimulation: !prev.lowStimulation }))
            }
          />
        )}

        {screen === 'sensory' && (
          <SensoryScreen
            lowStimulation={preferences.lowStimulation}
            onToggleLowStimulation={() =>
              setPreferences((prev) => ({ ...prev, lowStimulation: !prev.lowStimulation }))
            }
          />
        )}

        {screen === 'communication' && (
          <CommunicationScreen
            cards={cards}
            supportProfile={supportProfile}
            voiceReadout={preferences.voiceReadout}
            onAddCard={handleAddCard}
            onDeleteCard={handleDeleteCard}
            onUpdateSupportProfile={setSupportProfile}
            onToggleVoiceReadout={() =>
              setPreferences((prev) => ({ ...prev, voiceReadout: !prev.voiceReadout }))
            }
          />
        )}

        {screen === 'routine' && (
          <RoutineDiaryScreen
            routineSteps={routineSteps}
            checkIns={checkIns}
            onAddRoutineStep={handleAddRoutineStep}
            onToggleRoutineStep={handleToggleRoutineStep}
            onDeleteRoutineStep={handleDeleteRoutineStep}
            onResetRoutineDay={handleResetRoutineDay}
          />
        )}
      </main>

      {/* Mobile Bottom Tab Bar (Thumb-Zone Navigation) */}
      <nav
        aria-label="Navegação rápida"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-surface-container-lowest/95 backdrop-blur-md border-t border-outline-variant"
      >
        <div className="grid grid-cols-4 h-16 items-center">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = screen === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setScreen(item.id)}
                className={`h-full min-h-[44px] flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
                  active ? 'text-primary' : 'text-on-surface-variant'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[11px] font-semibold tracking-tight whitespace-nowrap">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Comfort & Accessibility Modal */}
      {comfortOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Preferências de conforto"
          className="fixed inset-0 z-50 bg-on-surface/35 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-6"
        >
          <div className="w-full sm:max-w-md bg-surface-container-lowest border border-outline-variant rounded-t-3xl sm:rounded-3xl p-6 shadow-sm space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-xl font-bold text-on-surface">Preferências de Conforto</h2>
                <p className="text-xs text-on-surface-variant mt-0.5">
                  Ajuste o ambiente visual ao seu bem-estar.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setComfortOpen(false)}
                aria-label="Fechar preferências"
                className="min-h-[44px] min-w-[44px] rounded-xl hover:bg-surface-container flex items-center justify-center text-on-surface cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <button
                type="button"
                onClick={() =>
                  setPreferences((prev) => ({ ...prev, lowStimulation: !prev.lowStimulation }))
                }
                aria-pressed={preferences.lowStimulation}
                className="w-full min-h-[56px] p-4 rounded-2xl bg-surface-container-low border border-outline-variant flex items-center justify-between gap-3 text-left cursor-pointer"
              >
                <div>
                  <p className="font-display font-bold text-sm text-on-surface">Modo Baixo Estímulo</p>
                  <p className="text-xs text-on-surface-variant">Cores mais suaves e zero animações</p>
                </div>
                <span className="text-xs font-bold text-primary">
                  {preferences.lowStimulation ? 'Ativo' : 'Desligado'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setPreferences((prev) => ({ ...prev, largeText: !prev.largeText }))}
                aria-pressed={preferences.largeText}
                className="w-full min-h-[56px] p-4 rounded-2xl bg-surface-container-low border border-outline-variant flex items-center justify-between gap-3 text-left cursor-pointer"
              >
                <div>
                  <p className="font-display font-bold text-sm text-on-surface">Texto Ampliado</p>
                  <p className="text-xs text-on-surface-variant">Aumenta o tamanho das letras para leitura calma</p>
                </div>
                <span className="text-xs font-bold text-primary">
                  {preferences.largeText ? 'Ativo' : 'Desligado'}
                </span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setPreferences((prev) => ({ ...prev, voiceReadout: !prev.voiceReadout }))
                }
                aria-pressed={preferences.voiceReadout}
                className="w-full min-h-[56px] p-4 rounded-2xl bg-surface-container-low border border-outline-variant flex items-center justify-between gap-3 text-left cursor-pointer"
              >
                <div>
                  <p className="font-display font-bold text-sm text-on-surface">Leitura Automática dos Cartões</p>
                  <p className="text-xs text-on-surface-variant">Lê a frase ao abrir um cartão de fala</p>
                </div>
                <span className="text-xs font-bold text-primary">
                  {preferences.voiceReadout ? 'Ativo' : 'Desligado'}
                </span>
              </button>
            </div>

            <div className="pt-2 border-t border-outline-variant flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  setComfortOpen(false);
                  setScreen('welcome');
                }}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-outline-variant text-sm font-medium text-on-surface hover:bg-surface-container cursor-pointer"
              >
                Ver tela de boas-vindas
              </button>
              <button
                type="button"
                onClick={() => setComfortOpen(false)}
                className="min-h-[44px] px-5 py-2 rounded-xl bg-primary hover:bg-on-primary-fixed-variant text-on-primary font-display font-bold text-sm cursor-pointer"
              >
                Concluir
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
