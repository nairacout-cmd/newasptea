import { useState } from 'react';
import { Check, MessageSquareText, Sparkles, Volume2, Wind } from 'lucide-react';
import { COMMON_TRIGGERS, MOOD_OPTIONS } from '../data/defaults';
import { AppScreen, CheckInEntry, MoodId, RoutineStep } from '../types';

interface HomeScreenProps {
  routineSteps: RoutineStep[];
  checkIns: CheckInEntry[];
  lowStimulation: boolean;
  onAddCheckIn: (entry: Omit<CheckInEntry, 'id' | 'timestamp'>) => void;
  onToggleRoutineStep: (id: string) => void;
  onNavigate: (screen: AppScreen) => void;
  onToggleLowStimulation: () => void;
}

export function HomeScreen({
  routineSteps,
  checkIns,
  lowStimulation,
  onAddCheckIn,
  onToggleRoutineStep,
  onNavigate,
  onToggleLowStimulation,
}: HomeScreenProps) {
  const [selectedMood, setSelectedMood] = useState<MoodId>('calm');
  const [sensoryLoad, setSensoryLoad] = useState<number>(2);
  const [selectedTriggers, setSelectedTriggers] = useState<string[]>([]);
  const [note, setNote] = useState('');
  const [savedFeedback, setSavedFeedback] = useState(false);

  const activeMoodOption = MOOD_OPTIONS.find((m) => m.id === selectedMood) ?? MOOD_OPTIONS[0];
  const completedCount = routineSteps.filter((step) => step.completed).length;
  const latestCheckIn = checkIns[0];

  const toggleTrigger = (trigger: string) => {
    setSelectedTriggers((prev) =>
      prev.includes(trigger) ? prev.filter((t) => t !== trigger) : [...prev, trigger]
    );
  };

  const handleSaveCheckIn = () => {
    onAddCheckIn({
      mood: selectedMood,
      sensoryLoad,
      triggers: selectedTriggers,
      note: note.trim(),
    });
    setNote('');
    setSelectedTriggers([]);
    setSavedFeedback(true);
    window.setTimeout(() => setSavedFeedback(false), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Greeting Header */}
      <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-[26px] md:text-[30px] font-extrabold text-on-surface leading-tight">
            Seu espaço de cuidado
          </h1>
          <p className="text-on-surface-variant text-base mt-1">
            Sem pressa. Escolha o que faz sentido para o seu momento agora.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('communication')}
            className="min-h-[44px] px-4 py-2.5 rounded-xl bg-primary hover:bg-on-primary-fixed-variant text-on-primary font-display font-bold text-sm flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
          >
            <MessageSquareText className="w-4 h-4" />
            <span>Cartão rápido de fala</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('sensory')}
            className="min-h-[44px] px-4 py-2.5 rounded-xl bg-primary-container hover:bg-surface-container-high text-on-primary-container font-display font-bold text-sm flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Wind className="w-4 h-4" />
            <span>Respirar agora</span>
          </button>
        </div>
      </div>

      {/* Main 2-column grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Check-in Card */}
        <section className="lg:col-span-7 bg-surface-container-lowest border border-outline-variant rounded-2xl p-6 shadow-sm space-y-5">
          <div>
            <h2 className="font-display text-xl font-bold text-on-surface">Como você está agora?</h2>
            <p className="text-sm text-on-surface-variant mt-0.5">
              Registre seu estado emocional e carga sensorial sem julgamentos.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {MOOD_OPTIONS.map((mood) => {
              const active = selectedMood === mood.id;
              return (
                <button
                  key={mood.id}
                  type="button"
                  onClick={() => setSelectedMood(mood.id)}
                  aria-pressed={active}
                  className={`text-left rounded-2xl border p-3.5 min-h-[60px] transition-colors cursor-pointer ${
                    active
                      ? 'bg-primary-container border-primary/50 text-on-primary-container'
                      : 'bg-surface-container-low border-outline-variant hover:bg-surface-container text-on-surface'
                  }`}
                >
                  <p className="font-display font-bold text-base">{mood.label}</p>
                  <p className="text-xs opacity-85 mt-0.5">{mood.description}</p>
                </button>
              );
            })}
          </div>

          <div className="bg-surface-container-low rounded-2xl border border-outline-variant p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-on-surface">Nível de carga sensorial</span>
              <span className="text-sm font-bold text-primary tabular-nums">{sensoryLoad} / 5</span>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {[1, 2, 3, 4, 5].map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setSensoryLoad(level)}
                  className={`min-h-[44px] rounded-xl font-display font-bold text-base border transition-colors cursor-pointer tabular-nums ${
                    sensoryLoad === level
                      ? 'bg-primary text-on-primary border-primary'
                      : 'bg-surface-container-lowest text-on-surface border-outline-variant hover:bg-surface-container'
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>
            <div className="flex justify-between text-xs text-on-surface-variant">
              <span>Confortável</span>
              <span>Moderada</span>
              <span>Intensa</span>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-sm font-semibold text-on-surface">Algo incomodando no ambiente? (opcional)</p>
            <div className="flex flex-wrap gap-2">
              {COMMON_TRIGGERS.map((trigger) => {
                const selected = selectedTriggers.includes(trigger);
                return (
                  <button
                    key={trigger}
                    type="button"
                    onClick={() => toggleTrigger(trigger)}
                    aria-pressed={selected}
                    className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                      selected
                        ? 'bg-secondary-container text-on-secondary-container border-secondary/40'
                        : 'bg-surface-container-low text-on-surface-variant border-outline-variant hover:bg-surface-container'
                    }`}
                  >
                    {trigger}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="home-checkin-note" className="block text-sm font-semibold text-on-surface">
              Anotação breve (opcional)
            </label>
            <textarea
              id="home-checkin-note"
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Ex.: O som da rua aumentou, coloquei meus fones..."
              className="w-full rounded-xl bg-surface-container-low border border-outline-variant px-3.5 py-2.5 text-sm text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="bg-secondary-container/70 border border-outline-variant rounded-xl px-4 py-3 text-sm text-on-secondary-container">
            <span className="font-semibold">Sugestão gentil:</span> {activeMoodOption.suggestion}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleSaveCheckIn}
              className="min-h-[48px] px-6 py-3 rounded-2xl bg-primary hover:bg-on-primary-fixed-variant text-on-primary font-display font-bold text-base transition-colors cursor-pointer"
            >
              Salvar registro de agora
            </button>
            {savedFeedback && (
              <span className="text-sm font-medium text-secondary flex items-center gap-1.5">
                <Check className="w-4 h-4" />
                Registro salvo no seu diário
              </span>
            )}
          </div>
        </section>

        {/* Right Column: Quick Tools + Today's Gentle Routine */}
        <div className="lg:col-span-5 space-y-6">
          <section className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-6 shadow-sm space-y-4">
            <h2 className="font-display text-xl font-bold text-on-surface">Apoio imediato</h2>
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={onToggleLowStimulation}
                className="w-full min-h-[56px] px-4 py-3 rounded-2xl bg-surface-container-low hover:bg-surface-container border border-outline-variant flex items-center justify-between gap-3 text-left transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <span className="h-10 w-10 rounded-xl bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                    <Sparkles className="w-5 h-5" />
                  </span>
                  <div>
                    <p className="font-display font-bold text-sm text-on-surface">Modo Baixo Estímulo</p>
                    <p className="text-xs text-on-surface-variant">
                      Suaviza cores e pausa animações na tela
                    </p>
                  </div>
                </div>
                <span className="text-xs font-semibold text-primary shrink-0">
                  {lowStimulation ? 'Ligado' : 'Desligado'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('sensory')}
                className="w-full min-h-[56px] px-4 py-3 rounded-2xl bg-surface-container-low hover:bg-surface-container border border-outline-variant flex items-center justify-between gap-3 text-left transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <span className="h-10 w-10 rounded-xl bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0">
                    <Volume2 className="w-5 h-5" />
                  </span>
                  <div>
                    <p className="font-display font-bold text-sm text-on-surface">Sons de Conforto</p>
                    <p className="text-xs text-on-surface-variant">
                      Ruído marrom, chuva suave e brisa contínua
                    </p>
                  </div>
                </div>
                <span className="text-xs font-semibold text-primary shrink-0">Abrir</span>
              </button>
            </div>
          </section>

          <section className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-xl font-bold text-on-surface">Rotina de hoje</h2>
                <p className="text-xs text-on-surface-variant tabular-nums mt-0.5">
                  {completedCount} de {routineSteps.length} passos concluídos
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('routine')}
                className="min-h-[40px] px-3 py-1.5 rounded-xl bg-surface-container-low hover:bg-surface-container border border-outline-variant text-xs font-semibold text-on-surface cursor-pointer"
              >
                Gerenciar
              </button>
            </div>

            <div className="space-y-2">
              {routineSteps.slice(0, 5).map((step) => (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => onToggleRoutineStep(step.id)}
                  className={`w-full min-h-[52px] px-3.5 py-2.5 rounded-xl border flex items-center gap-3 text-left transition-colors cursor-pointer ${
                    step.completed
                      ? 'bg-secondary-container/60 border-secondary/30 text-on-secondary-container'
                      : 'bg-surface-container-low border-outline-variant hover:bg-surface-container text-on-surface'
                  }`}
                >
                  <span
                    className={`h-6 w-6 rounded-lg border flex items-center justify-center shrink-0 ${
                      step.completed
                        ? 'bg-secondary border-secondary text-on-primary'
                        : 'bg-surface-container-lowest border-outline-variant text-transparent'
                    }`}
                  >
                    <Check className="w-4 h-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className={`text-sm font-medium ${step.completed ? 'line-through opacity-75' : ''}`}>
                      {step.title}
                    </p>
                    <p className="text-xs text-on-surface-variant">{step.timeHint}</p>
                  </div>
                </button>
              ))}
            </div>
          </section>

          {latestCheckIn && (
            <section className="bg-surface-container-low border border-outline-variant rounded-2xl p-4">
              <p className="text-xs text-on-surface-variant">
                Último registro ·{' '}
                <span className="tabular-nums">
                  {new Date(latestCheckIn.timestamp).toLocaleTimeString('pt-BR', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </p>
              <p className="font-display font-bold text-sm text-on-surface mt-1">
                {MOOD_OPTIONS.find((m) => m.id === latestCheckIn.mood)?.label} · Carga{' '}
                <span className="tabular-nums">{latestCheckIn.sensoryLoad}/5</span>
              </p>
              {latestCheckIn.note && (
                <p className="text-xs text-on-surface-variant mt-1">{latestCheckIn.note}</p>
              )}
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
