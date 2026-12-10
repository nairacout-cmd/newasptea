import { useEffect, useState } from 'react';
import { Check, Pause, Play, RotateCcw, Volume2, VolumeX, Wind } from 'lucide-react';
import { SoundId, soundscapeEngine } from '../utils/soundscapeEngine';

interface SensoryScreenProps {
  lowStimulation: boolean;
  onToggleLowStimulation: () => void;
}

interface BreathingPattern {
  id: string;
  label: string;
  subtitle: string;
  inhale: number;
  hold: number;
  exhale: number;
}

const BREATHING_PATTERNS: BreathingPattern[] = [
  { id: 'calm', label: 'Acalmar 4-4-6', subtitle: 'Expiração longa para reduzir tensão', inhale: 4, hold: 4, exhale: 6 },
  { id: 'box', label: 'Caixa 4-4-4', subtitle: 'Ritmo estável e previsível', inhale: 4, hold: 4, exhale: 4 },
  { id: 'gentle', label: 'Suave 3-2-5', subtitle: 'Ciclo curto e leve', inhale: 3, hold: 2, exhale: 5 },
];

const SOUND_CARDS: { id: SoundId; title: string; subtitle: string }[] = [
  { id: 'brown', title: 'Ruído Marrom', subtitle: 'Som grave e constante para mascarar barulhos' },
  { id: 'rain', title: 'Chuva Suave', subtitle: 'Textura contínua e tranquila de chuva fina' },
  { id: 'wind', title: 'Brisa na Floresta', subtitle: 'Ondulação lenta que lembra vento nas folhas' },
  { id: 'harmonic', title: 'Tom Calmo 432 Hz', subtitle: 'Ressonância suave e acolhedora sem batidas' },
];

const GROUNDING_STEPS = [
  { count: 5, sense: 'Visão', prompt: 'Observe 5 objetos calmos ou cores suaves ao seu redor.' },
  { count: 4, sense: 'Tato', prompt: 'Sinta 4 texturas: sua roupa, os pés no chão, a cadeira ou suas mãos.' },
  { count: 3, sense: 'Audição', prompt: 'Identifique 3 sons discretos, próximos ou distantes.' },
  { count: 2, sense: 'Olfato', prompt: 'Perceba 2 aromas suaves ou apenas o ar fresco ao respirar.' },
  { count: 1, sense: 'Conforto', prompt: 'Escolha 1 pensamento gentil: você está seguro(a) no seu ritmo.' },
];

export function SensoryScreen({ lowStimulation, onToggleLowStimulation }: SensoryScreenProps) {
  const [selectedPatternId, setSelectedPatternId] = useState<string>('calm');
  const [isBreathing, setIsBreathing] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);

  const [activeSounds, setActiveSounds] = useState<Record<SoundId, boolean>>({
    brown: false,
    rain: false,
    wind: false,
    harmonic: false,
  });

  const [volumes, setVolumes] = useState<Record<SoundId, number>>({
    brown: 0.55,
    rain: 0.45,
    wind: 0.4,
    harmonic: 0.35,
  });

  const [completedGrounding, setCompletedGrounding] = useState<number[]>([]);

  const pattern = BREATHING_PATTERNS.find((p) => p.id === selectedPatternId) ?? BREATHING_PATTERNS[0];
  const cycleLength = pattern.inhale + pattern.hold + pattern.exhale;
  const cyclePos = elapsedSec % cycleLength;

  let phaseLabel = 'Pronto para começar';
  let phaseRemaining = pattern.inhale;
  let circleScale = 0.78;

  if (isBreathing) {
    if (cyclePos < pattern.inhale) {
      phaseLabel = 'Inspire devagar';
      phaseRemaining = pattern.inhale - cyclePos;
      circleScale = 0.78 + ((cyclePos + 1) / pattern.inhale) * 0.28;
    } else if (cyclePos < pattern.inhale + pattern.hold) {
      phaseLabel = 'Segure com leveza';
      phaseRemaining = pattern.inhale + pattern.hold - cyclePos;
      circleScale = 1.06;
    } else {
      phaseLabel = 'Expire soltando os ombros';
      phaseRemaining = cycleLength - cyclePos;
      const exhaleProgress = (cyclePos - pattern.inhale - pattern.hold + 1) / pattern.exhale;
      circleScale = 1.06 - exhaleProgress * 0.28;
    }
  }

  useEffect(() => {
    if (!isBreathing) return;
    const interval = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isBreathing]);

  const toggleSound = (id: SoundId) => {
    setActiveSounds((prev) => {
      const nextActive = !prev[id];
      if (nextActive) {
        soundscapeEngine.startSound(id, volumes[id]);
      } else {
        soundscapeEngine.stopSound(id);
      }
      return { ...prev, [id]: nextActive };
    });
  };

  const handleVolumeChange = (id: SoundId, value: number) => {
    setVolumes((prev) => ({ ...prev, [id]: value }));
    if (activeSounds[id]) {
      soundscapeEngine.setVolume(id, value);
    }
  };

  const stopAllSounds = () => {
    soundscapeEngine.stopAll();
    setActiveSounds({ brown: false, rain: false, wind: false, harmonic: false });
  };

  const toggleGroundingStep = (count: number) => {
    setCompletedGrounding((prev) =>
      prev.includes(count) ? prev.filter((item) => item !== count) : [...prev, count]
    );
  };

  const anySoundPlaying = Object.values(activeSounds).some(Boolean);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-[26px] md:text-[30px] font-extrabold text-on-surface leading-tight">
            Regulação Sensorial
          </h1>
          <p className="text-on-surface-variant text-base mt-1">
            Ferramentas calmas de respiração, sons contínuos e aterramento no seu tempo.
          </p>
        </div>

        <button
          type="button"
          onClick={onToggleLowStimulation}
          className={`min-h-[44px] px-4 py-2 rounded-xl border text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            lowStimulation
              ? 'bg-primary text-on-primary border-primary'
              : 'bg-surface-container-lowest text-on-surface border-outline-variant hover:bg-surface-container-low'
          }`}
        >
          {lowStimulation ? 'Modo Baixo Estímulo ativo' : 'Ativar Baixo Estímulo'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Breathing Pacer */}
        <section className="lg:col-span-6 bg-surface-container-lowest border border-outline-variant rounded-2xl p-6 shadow-sm space-y-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="font-display text-xl font-bold text-on-surface">Respiração Guiada</h2>
              <p className="text-sm text-on-surface-variant mt-0.5">{pattern.subtitle}</p>
            </div>
            <span className="text-xs font-medium text-on-surface-variant tabular-nums">
              {Math.floor(elapsedSec / 60)}:{String(elapsedSec % 60).padStart(2, '0')}
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {BREATHING_PATTERNS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSelectedPatternId(item.id);
                  setElapsedSec(0);
                }}
                className={`min-h-[40px] px-3.5 py-2 rounded-xl text-sm font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                  selectedPatternId === item.id
                    ? 'bg-primary-container text-on-primary-container border-primary/40'
                    : 'bg-surface-container-low text-on-surface-variant border-outline-variant hover:bg-surface-container'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="py-6 flex flex-col items-center justify-center">
            <div className="relative h-52 w-52 flex items-center justify-center">
              <div
                aria-hidden="true"
                style={{
                  transform: `scale(${lowStimulation ? 0.95 : circleScale})`,
                  transition: lowStimulation ? 'none' : 'transform 900ms cubic-bezier(0.16, 1, 0.3, 1)',
                }}
                className="absolute inset-4 rounded-full bg-primary-container/80 border border-primary/25"
              />
              <div
                aria-hidden="true"
                style={{
                  transform: `scale(${lowStimulation ? 0.95 : circleScale * 0.86})`,
                  transition: lowStimulation ? 'none' : 'transform 900ms cubic-bezier(0.16, 1, 0.3, 1)',
                }}
                className="absolute inset-8 rounded-full bg-secondary-container/90 border border-primary/20"
              />
              <div className="relative z-10 text-center px-4">
                <p className="font-display text-3xl font-extrabold text-on-primary-container tabular-nums">
                  {isBreathing ? phaseRemaining : `${pattern.inhale}-${pattern.hold}-${pattern.exhale}`}
                </p>
                <p className="text-sm font-medium text-on-surface mt-1">{phaseLabel}</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsBreathing((prev) => !prev)}
              className="flex-1 min-h-[48px] px-6 py-3 rounded-2xl bg-primary hover:bg-on-primary-fixed-variant text-on-primary font-display text-lg font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              {isBreathing ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
              <span>{isBreathing ? 'Pausar' : 'Iniciar respiração'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setIsBreathing(false);
                setElapsedSec(0);
              }}
              aria-label="Reiniciar respiração"
              className="min-h-[48px] min-w-[48px] px-4 rounded-2xl bg-surface-container-low hover:bg-surface-container border border-outline-variant text-on-surface flex items-center justify-center transition-colors cursor-pointer"
            >
              <RotateCcw className="w-5 h-5" />
            </button>
          </div>
        </section>

        {/* Soundscapes */}
        <section className="lg:col-span-6 bg-surface-container-lowest border border-outline-variant rounded-2xl p-6 shadow-sm space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="font-display text-xl font-bold text-on-surface">Sons de Conforto</h2>
              <p className="text-sm text-on-surface-variant mt-0.5">
                Misture camadas suaves para reduzir ruídos externos.
              </p>
            </div>
            {anySoundPlaying && (
              <button
                type="button"
                onClick={stopAllSounds}
                className="min-h-[40px] px-3.5 py-2 rounded-xl bg-surface-container-low hover:bg-surface-container border border-outline-variant text-sm font-medium text-on-surface flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <VolumeX className="w-4 h-4" />
                <span>Silenciar</span>
              </button>
            )}
          </div>

          <div className="space-y-3">
            {SOUND_CARDS.map((sound) => {
              const active = activeSounds[sound.id];
              return (
                <div
                  key={sound.id}
                  className={`rounded-2xl border p-4 transition-colors ${
                    active
                      ? 'bg-primary-container/45 border-primary/40'
                      : 'bg-surface-container-low border-outline-variant'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-display font-bold text-base text-on-surface">{sound.title}</p>
                      <p className="text-sm text-on-surface-variant">{sound.subtitle}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleSound(sound.id)}
                      aria-pressed={active}
                      className={`min-h-[44px] min-w-[88px] px-4 py-2 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer shrink-0 ${
                        active
                          ? 'bg-primary text-on-primary'
                          : 'bg-surface-container-lowest border border-outline-variant text-on-surface hover:bg-surface-container'
                      }`}
                    >
                      {active ? <Volume2 className="w-4 h-4" /> : <Wind className="w-4 h-4" />}
                      <span>{active ? 'Ativo' : 'Ouvir'}</span>
                    </button>
                  </div>

                  <div className="mt-3 flex items-center gap-3">
                    <span className="text-xs text-on-surface-variant w-14">Volume</span>
                    <input
                      type="range"
                      min={0.1}
                      max={1}
                      step={0.05}
                      value={volumes[sound.id]}
                      onChange={(e) => handleVolumeChange(sound.id, Number(e.target.value))}
                      aria-label={`Volume de ${sound.title}`}
                      className="flex-1 accent-primary cursor-pointer"
                    />
                    <span className="text-xs font-medium text-on-surface-variant tabular-nums w-10 text-right">
                      {Math.round(volumes[sound.id] * 100)}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Grounding 5-4-3-2-1 */}
      <section className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-bold text-on-surface">Aterramento 5-4-3-2-1</h2>
            <p className="text-sm text-on-surface-variant mt-0.5">
              Toque em cada etapa conforme for observando o ambiente ao seu redor.
            </p>
          </div>
          {completedGrounding.length > 0 && (
            <button
              type="button"
              onClick={() => setCompletedGrounding([])}
              className="min-h-[40px] px-3.5 py-2 rounded-xl bg-surface-container-low hover:bg-surface-container border border-outline-variant text-sm font-medium text-on-surface cursor-pointer self-start sm:self-auto"
            >
              Limpar marcações
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          {GROUNDING_STEPS.map((step) => {
            const done = completedGrounding.includes(step.count);
            return (
              <button
                key={step.count}
                type="button"
                onClick={() => toggleGroundingStep(step.count)}
                aria-pressed={done}
                className={`text-left rounded-2xl border p-4 transition-colors cursor-pointer flex flex-col justify-between min-h-[124px] ${
                  done
                    ? 'bg-secondary-container border-secondary/40 text-on-secondary-container'
                    : 'bg-surface-container-low border-outline-variant hover:bg-surface-container text-on-surface'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-display text-2xl font-extrabold tabular-nums">{step.count}</span>
                  <span
                    className={`h-7 w-7 rounded-full flex items-center justify-center border ${
                      done
                        ? 'bg-secondary text-on-primary border-secondary'
                        : 'bg-surface-container-lowest border-outline-variant text-transparent'
                    }`}
                  >
                    <Check className="w-4 h-4" />
                  </span>
                </div>
                <div className="mt-3">
                  <p className="font-display font-bold text-sm">{step.sense}</p>
                  <p className="text-xs leading-relaxed opacity-90 mt-1">{step.prompt}</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
