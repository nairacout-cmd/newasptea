import { useState } from 'react';
import { STITCH_ASSETS } from '../data/defaults';

interface WelcomeScreenProps {
  onStart: () => void;
}

export function WelcomeScreen({ onStart }: WelcomeScreenProps) {
  const [heroError, setHeroError] = useState(false);
  const [logoError, setLogoError] = useState(false);

  return (
    <div className="relative min-h-screen w-full flex flex-col items-center justify-between overflow-hidden px-5 py-8 md:py-10 bg-background">
      {/* Background Illustration matching Stitch Boas-vindas__Nova_.html */}
      {!heroError ? (
        <img
          src={STITCH_ASSETS.welcomeHero}
          alt="Pessoa relaxando com fones de ouvido em uma poltrona confortável"
          referrerPolicy="no-referrer"
          onError={() => setHeroError(true)}
          className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none select-none"
        />
      ) : (
        <div
          aria-hidden="true"
          className="absolute inset-0 w-full h-full bg-gradient-to-b from-primary-container/60 via-background to-secondary-container/70 pointer-events-none"
        />
      )}

      {/* Top Brand Card */}
      <header className="relative z-10 w-full max-w-md flex justify-center pt-2">
        <div className="bg-surface-container-lowest/95 border border-outline-variant rounded-2xl px-7 py-3.5 shadow-sm inline-flex items-center justify-center gap-3">
          <span className="font-display text-[30px] leading-[1.2] font-extrabold text-on-primary-container tracking-tight">
            SuporTEA
          </span>
          {!logoError ? (
            <img
              src={STITCH_ASSETS.logo}
              alt="Logo SuporTEA"
              referrerPolicy="no-referrer"
              onError={() => setLogoError(true)}
              className="h-10 w-auto object-contain"
            />
          ) : (
            <span
              aria-hidden="true"
              className="h-9 w-9 rounded-xl bg-primary-container text-on-primary-container flex items-center justify-center font-display font-extrabold text-lg"
            >
              S
            </span>
          )}
        </div>
      </header>

      {/* Spacer for Central Illustration */}
      <main className="relative z-10 flex-1 w-full max-w-md" />

      {/* Bottom Message & Primary Action */}
      <footer className="relative z-10 w-full max-w-md flex flex-col items-center gap-4 pb-2">
        <div className="w-[313.026px] h-[84.094px] text-[13px] bg-surface-container-lowest/95 border border-outline-variant rounded-2xl flex items-center justify-center shadow-sm text-center">
          <p className="w-[256.283px] h-[60.3281px] leading-[1.55] font-normal text-on-surface text-pretty flex items-center justify-center">
            Um espaço seguro para você se cuidar, no seu tempo e do seu jeito.
          </p>
        </div>

        <button
          type="button"
          onClick={onStart}
          className="w-full min-h-12 py-3.5 px-8 rounded-2xl bg-primary hover:bg-on-primary-fixed-variant active:scale-[0.99] text-on-primary font-display text-[22px] leading-[1.3] font-bold flex items-center justify-center shadow-sm transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          Começar
        </button>
      </footer>
    </div>
  );
}
