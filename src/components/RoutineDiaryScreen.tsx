import { useState } from 'react';
import { Check, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { MOOD_OPTIONS } from '../data/defaults';
import { CheckInEntry, RoutinePeriod, RoutineStep } from '../types';

interface RoutineDiaryScreenProps {
  routineSteps: RoutineStep[];
  checkIns: CheckInEntry[];
  onAddRoutineStep: (step: Omit<RoutineStep, 'id' | 'completed'>) => void;
  onToggleRoutineStep: (id: string) => void;
  onDeleteRoutineStep: (id: string) => void;
  onResetRoutineDay: () => void;
}

const PERIODS: { id: RoutinePeriod; label: string }[] = [
  { id: 'manha', label: 'Manhã' },
  { id: 'tarde', label: 'Tarde' },
  { id: 'noite', label: 'Noite' },
];

export function RoutineDiaryScreen({
  routineSteps,
  checkIns,
  onAddRoutineStep,
  onToggleRoutineStep,
  onDeleteRoutineStep,
  onResetRoutineDay,
}: RoutineDiaryScreenProps) {
  const [selectedPeriod, setSelectedPeriod] = useState<RoutinePeriod>('manha');
  const [newTitle, setNewTitle] = useState('');
  const [newTimeHint, setNewTimeHint] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onAddRoutineStep({
      title: newTitle.trim(),
      period: selectedPeriod,
      timeHint: newTimeHint.trim() || PERIODS.find((p) => p.id === selectedPeriod)?.label || 'Hoje',
    });
    setNewTitle('');
    setNewTimeHint('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-[26px] md:text-[30px] font-extrabold text-on-surface leading-tight">
            Rotina Visual & Diário
          </h1>
          <p className="text-on-surface-variant text-base mt-1">
            Previsibilidade gentil para organizar seu dia e observar seus padrões de energia.
          </p>
        </div>

        <button
          type="button"
          onClick={onResetRoutineDay}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-surface-container-lowest hover:bg-surface-container-low border border-outline-variant text-sm font-medium text-on-surface flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap self-start sm:self-auto"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Reiniciar passos de hoje</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Visual Routine Planner */}
        <section className="lg:col-span-7 bg-surface-container-lowest border border-outline-variant rounded-2xl p-6 shadow-sm space-y-5">
          <div>
            <h2 className="font-display text-xl font-bold text-on-surface">Passos do dia</h2>
            <p className="text-sm text-on-surface-variant mt-0.5">
              Adicione pequenos passos previsíveis para cada período.
            </p>
          </div>

          <form onSubmit={handleAdd} className="bg-surface-container-low border border-outline-variant rounded-2xl p-4 space-y-3">
            <div className="flex flex-wrap gap-2">
              {PERIODS.map((period) => (
                <button
                  key={period.id}
                  type="button"
                  onClick={() => setSelectedPeriod(period.id)}
                  className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-sm font-medium border transition-colors cursor-pointer ${
                    selectedPeriod === period.id
                      ? 'bg-primary text-on-primary border-primary'
                      : 'bg-surface-container-lowest text-on-surface-variant border-outline-variant hover:bg-surface-container'
                  }`}
                >
                  {period.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Novo passo (ex.: Pausa com água e silêncio)"
                aria-label="Descrição do passo da rotina"
                className="sm:col-span-7 min-h-[44px] rounded-xl bg-surface-container-lowest border border-outline-variant px-3.5 text-sm text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <input
                type="text"
                value={newTimeHint}
                onChange={(e) => setNewTimeHint(e.target.value)}
                placeholder="Horário ou momento"
                aria-label="Horário ou momento"
                className="sm:col-span-3 min-h-[44px] rounded-xl bg-surface-container-lowest border border-outline-variant px-3.5 text-sm text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <button
                type="submit"
                className="sm:col-span-2 min-h-[44px] px-4 rounded-xl bg-primary hover:bg-on-primary-fixed-variant text-on-primary font-display font-bold text-sm flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Incluir</span>
              </button>
            </div>
          </form>

          <div className="space-y-5">
            {PERIODS.map((period) => {
              const items = routineSteps.filter((step) => step.period === period.id);
              return (
                <div key={period.id} className="space-y-2.5">
                  <div className="flex items-center justify-between border-b border-outline-variant/60 pb-1.5">
                    <h3 className="font-display font-bold text-base text-on-surface">{period.label}</h3>
                    <span className="text-xs text-on-surface-variant tabular-nums">
                      {items.filter((i) => i.completed).length} / {items.length}
                    </span>
                  </div>

                  {items.length === 0 ? (
                    <p className="text-sm text-on-surface-variant py-2">
                      Nenhum passo cadastrado para este período.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {items.map((step) => (
                        <div
                          key={step.id}
                          className={`rounded-xl border px-3.5 py-2.5 flex items-center justify-between gap-3 transition-colors ${
                            step.completed
                              ? 'bg-secondary-container/60 border-secondary/30'
                              : 'bg-surface-container-low border-outline-variant'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => onToggleRoutineStep(step.id)}
                            className="flex-1 min-h-[40px] flex items-center gap-3 text-left cursor-pointer"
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
                            <div className="min-w-0">
                              <p className={`text-sm font-medium text-on-surface ${step.completed ? 'line-through opacity-75' : ''}`}>
                                {step.title}
                              </p>
                              <p className="text-xs text-on-surface-variant">{step.timeHint}</p>
                            </div>
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteRoutineStep(step.id)}
                            aria-label={`Remover passo ${step.title}`}
                            className="min-h-[40px] min-w-[40px] rounded-lg hover:bg-error-container text-on-surface-variant hover:text-on-error-container flex items-center justify-center transition-colors cursor-pointer shrink-0"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Check-in Diary History */}
        <section className="lg:col-span-5 bg-surface-container-lowest border border-outline-variant rounded-2xl p-6 shadow-sm space-y-4">
          <div>
            <h2 className="font-display text-xl font-bold text-on-surface">Diário Sensorial</h2>
            <p className="text-sm text-on-surface-variant mt-0.5">
              Seus registros recentes de bem-estar e gatilhos do ambiente.
            </p>
          </div>

          {checkIns.length === 0 ? (
            <div className="bg-surface-container-low border border-outline-variant rounded-2xl p-5 text-sm text-on-surface-variant">
              Você ainda não salvou registros hoje. Quando quiser, use a tela Início para anotar como está se sentindo.
            </div>
          ) : (
            <div className="space-y-3">
              {checkIns.map((entry) => {
                const moodLabel = MOOD_OPTIONS.find((m) => m.id === entry.mood)?.label ?? entry.mood;
                const date = new Date(entry.timestamp);
                const formattedDate = date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
                const formattedTime = date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

                return (
                  <article
                    key={entry.id}
                    className="bg-surface-container-low border border-outline-variant rounded-2xl p-4 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display font-bold text-base text-on-surface">{moodLabel}</h3>
                      <span className="text-xs text-on-surface-variant tabular-nums">
                        {formattedDate} · {formattedTime}
                      </span>
                    </div>
                    <p className="text-xs font-medium text-primary tabular-nums">
                      Carga sensorial: {entry.sensoryLoad} de 5
                    </p>
                    {entry.triggers.length > 0 && (
                      <p className="text-xs text-on-surface-variant">
                        Gatilhos: {entry.triggers.join(' · ')}
                      </p>
                    )}
                    {entry.note && <p className="text-sm text-on-surface leading-relaxed">{entry.note}</p>}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
