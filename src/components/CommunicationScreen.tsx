/*  */import { useState } from 'react';
import { Maximize2, Plus, ShieldAlert, Trash2, Volume2, X } from 'lucide-react';
import { CardCategory, CommunicationCard, SupportProfile } from '../types';

interface CommunicationScreenProps {
  cards: CommunicationCard[];
  supportProfile: SupportProfile;
  voiceReadout: boolean;
  onAddCard: (card: Omit<CommunicationCard, 'id'>) => void;
  onDeleteCard: (id: string) => void;
  onUpdateSupportProfile: (profile: SupportProfile) => void;
  onToggleVoiceReadout: () => void;
}

const CATEGORY_LABELS: { id: 'todos' | CardCategory; label: string }[] = [
  { id: 'todos', label: 'Todos' },
  { id: 'silencio', label: 'Silêncio' },
  { id: 'ambiente', label: 'Ambiente' },
  { id: 'social', label: 'Social' },
  { id: 'necessidade', label: 'Necessidades' },
  { id: 'meu', label: 'Meus cartões' },
];

export function CommunicationScreen({
  cards,
  supportProfile,
  voiceReadout,
  onAddCard,
  onDeleteCard,
  onUpdateSupportProfile,
  onToggleVoiceReadout,
}: CommunicationScreenProps) {
  const [filter, setFilter] = useState<'todos' | CardCategory>('todos');
  const [expandedCard, setExpandedCard] = useState<CommunicationCard | null>(null);
  const [showEmergencyView, setShowEmergencyView] = useState(false);
  const [editingProfile, setEditingProfile] = useState(false);

  const [newTitle, setNewTitle] = useState('');
  const [newMessage, setNewMessage] = useState('');
  const [showNewForm, setShowNewForm] = useState(false);

  const [draftProfile, setDraftProfile] = useState<SupportProfile>(supportProfile);

  const speakText = (text: string) => {
    if (!voiceReadout || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'pt-BR';
    utterance.rate = 0.92;
    window.speechSynthesis.speak(utterance);
  };

  const handleOpenCard = (card: CommunicationCard) => {
    setExpandedCard(card);
    if (voiceReadout) {
      speakText(card.message);
    }
  };

  const handleCreateCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newMessage.trim()) return;
    onAddCard({
      title: newTitle.trim(),
      message: newMessage.trim(),
      category: 'meu',
      isCustom: true,
    });
    setNewTitle('');
    setNewMessage('');
    setShowNewForm(false);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateSupportProfile(draftProfile);
    setEditingProfile(false);
  };

  const filteredCards = cards.filter((card) => (filter === 'todos' ? true : card.category === filter));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-[26px] md:text-[30px] font-extrabold text-on-surface leading-tight">
            Cartões de Comunicação
          </h1>
          <p className="text-on-surface-variant text-base mt-1">
            Toque em um cartão para exibir a mensagem em tela cheia quando falar for difícil.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onToggleVoiceReadout}
            aria-pressed={voiceReadout}
            className={`min-h-[44px] px-4 py-2 rounded-xl border text-sm font-medium flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
              voiceReadout
                ? 'bg-primary-container text-on-primary-container border-primary/40'
                : 'bg-surface-container-lowest text-on-surface border-outline-variant hover:bg-surface-container-low'
            }`}
          >
            <Volume2 className="w-4 h-4" />
            <span>{voiceReadout ? 'Leitura em voz ativa' : 'Leitura em voz desligada'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowNewForm((prev) => !prev)}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-primary hover:bg-on-primary-fixed-variant text-on-primary text-sm font-display font-bold flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Novo cartão</span>
          </button>
        </div>
      </div>

      {/* Custom Card Creation Form */}
      {showNewForm && (
        <form
          onSubmit={handleCreateCard}
          className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-6 shadow-sm space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-on-surface">Criar cartão personalizado</h2>
            <button
              type="button"
              onClick={() => setShowNewForm(false)}
              aria-label="Fechar formulário"
              className="min-h-[40px] min-w-[40px] rounded-xl hover:bg-surface-container flex items-center justify-center text-on-surface-variant cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="card-title" className="block text-sm font-semibold text-on-surface mb-1">
                Título curto
              </label>
              <input
                id="card-title"
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Ex.: Preciso sentar"
                className="w-full min-h-[44px] rounded-xl bg-surface-container-low border border-outline-variant px-3.5 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div>
              <label htmlFor="card-msg" className="block text-sm font-semibold text-on-surface mb-1">
                Mensagem para mostrar na tela
              </label>
              <input
                id="card-msg"
                type="text"
                required
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Ex.: Estou com tontura sensorial, preciso sentar um momento."
                className="w-full min-h-[44px] rounded-xl bg-surface-container-low border border-outline-variant px-3.5 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowNewForm(false)}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-outline-variant text-sm font-medium text-on-surface hover:bg-surface-container cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="min-h-[44px] px-5 py-2 rounded-xl bg-primary hover:bg-on-primary-fixed-variant text-on-primary text-sm font-display font-bold cursor-pointer"
            >
              Salvar cartão
            </button>
          </div>
        </form>
      )}

      {/* Category Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {CATEGORY_LABELS.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setFilter(cat.id)}
            className={`min-h-[40px] px-3.5 py-2 rounded-xl text-sm font-medium border transition-colors cursor-pointer whitespace-nowrap ${
              filter === cat.id
                ? 'bg-primary text-on-primary border-primary'
                : 'bg-surface-container-lowest text-on-surface-variant border-outline-variant hover:bg-surface-container-low'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredCards.map((card) => (
          <div
            key={card.id}
            className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-5 shadow-sm flex flex-col justify-between gap-4"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <h2 className="font-display text-lg font-bold text-on-surface">{card.title}</h2>
                {card.isCustom && (
                  <button
                    type="button"
                    onClick={() => onDeleteCard(card.id)}
                    aria-label={`Remover cartão ${card.title}`}
                    className="min-h-[36px] min-w-[36px] rounded-lg hover:bg-error-container text-on-surface-variant hover:text-on-error-container flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
              <p className="text-sm text-on-surface-variant leading-relaxed mt-2">{card.message}</p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleOpenCard(card)}
                className="flex-1 min-h-[44px] px-4 py-2 rounded-xl bg-primary-container hover:bg-surface-container-high text-on-primary-container font-display font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Maximize2 className="w-4 h-4" />
                <span>Mostrar na tela</span>
              </button>
              <button
                type="button"
                onClick={() => speakText(card.message)}
                aria-label={`Ouvir cartão ${card.title}`}
                className="min-h-[44px] min-w-[44px] rounded-xl bg-surface-container-low hover:bg-surface-container border border-outline-variant text-on-surface flex items-center justify-center transition-colors cursor-pointer"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Personal Support / Emergency Card */}
      <section className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="h-10 w-10 rounded-xl bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0">
              <ShieldAlert className="w-5 h-5" />
            </span>
            <div>
              <h2 className="font-display text-xl font-bold text-on-surface">Ficha de Apoio Pessoal</h2>
              <p className="text-sm text-on-surface-variant">
                Informações essenciais para situações de crise ou quando precisar de ajuda.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setDraftProfile(supportProfile);
                setEditingProfile((prev) => !prev);
              }}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-outline-variant bg-surface-container-low hover:bg-surface-container text-sm font-medium text-on-surface cursor-pointer"
            >
              {editingProfile ? 'Cancelar edição' : 'Editar ficha'}
            </button>
            <button
              type="button"
              onClick={() => setShowEmergencyView(true)}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-secondary hover:bg-on-secondary-container text-on-primary text-sm font-display font-bold cursor-pointer"
            >
              Abrir em tela cheia
            </button>
          </div>
        </div>

        {editingProfile ? (
          <form onSubmit={handleSaveProfile} className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div>
              <label htmlFor="prof-name" className="block text-xs font-semibold text-on-surface-variant mb-1">
                Seu nome ou apelido
              </label>
              <input
                id="prof-name"
                type="text"
                value={draftProfile.name}
                onChange={(e) => setDraftProfile({ ...draftProfile, name: e.target.value })}
                placeholder="Ex.: Lucas"
                className="w-full min-h-[44px] rounded-xl bg-surface-container-low border border-outline-variant px-3.5 text-sm text-on-surface"
              />
            </div>
            <div>
              <label htmlFor="prof-contact" className="block text-xs font-semibold text-on-surface-variant mb-1">
                Contato de confiança
              </label>
              <input
                id="prof-contact"
                type="text"
                value={draftProfile.emergencyContactName}
                onChange={(e) => setDraftProfile({ ...draftProfile, emergencyContactName: e.target.value })}
                placeholder="Ex.: Mariana (irmã)"
                className="w-full min-h-[44px] rounded-xl bg-surface-container-low border border-outline-variant px-3.5 text-sm text-on-surface"
              />
            </div>
            <div>
              <label htmlFor="prof-phone" className="block text-xs font-semibold text-on-surface-variant mb-1">
                Telefone do contato
              </label>
              <input
                id="prof-phone"
                type="tel"
                value={draftProfile.emergencyContactPhone}
                onChange={(e) => setDraftProfile({ ...draftProfile, emergencyContactPhone: e.target.value })}
                placeholder="Ex.: (11) 99999-0000"
                className="w-full min-h-[44px] rounded-xl bg-surface-container-low border border-outline-variant px-3.5 text-sm text-on-surface"
              />
            </div>
            <div>
              <label htmlFor="prof-sens" className="block text-xs font-semibold text-on-surface-variant mb-1">
                Principais gatilhos sensoriais
              </label>
              <input
                id="prof-sens"
                type="text"
                value={draftProfile.sensorySensitivities}
                onChange={(e) => setDraftProfile({ ...draftProfile, sensorySensitivities: e.target.value })}
                className="w-full min-h-[44px] rounded-xl bg-surface-container-low border border-outline-variant px-3.5 text-sm text-on-surface"
              />
            </div>
            <div className="md:col-span-2">
              <label htmlFor="prof-help" className="block text-xs font-semibold text-on-surface-variant mb-1">
                O que me ajuda a me regular
              </label>
              <textarea
                id="prof-help"
                rows={2}
                value={draftProfile.whatHelpsMe}
                onChange={(e) => setDraftProfile({ ...draftProfile, whatHelpsMe: e.target.value })}
                className="w-full rounded-xl bg-surface-container-low border border-outline-variant px-3.5 py-2.5 text-sm text-on-surface"
              />
            </div>
            <div className="md:col-span-2 flex justify-end">
              <button
                type="submit"
                className="min-h-[44px] px-5 py-2 rounded-xl bg-primary hover:bg-on-primary-fixed-variant text-on-primary text-sm font-display font-bold cursor-pointer"
              >
                Salvar ficha
              </button>
            </div>
          </form>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="bg-surface-container-low rounded-xl border border-outline-variant p-4">
              <p className="text-xs font-semibold text-on-surface-variant">Sensibilidades</p>
              <p className="text-on-surface mt-1">{supportProfile.sensorySensitivities}</p>
            </div>
            <div className="bg-surface-container-low rounded-xl border border-outline-variant p-4">
              <p className="text-xs font-semibold text-on-surface-variant">O que me ajuda</p>
              <p className="text-on-surface mt-1">{supportProfile.whatHelpsMe}</p>
            </div>
          </div>
        )}
      </section>

      {/* Full-Screen Card Modal */}
      {expandedCard && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={expandedCard.title}
          className="fixed inset-0 z-50 bg-background/95 backdrop-blur-sm flex flex-col items-center justify-between p-6 md:p-10"
        >
          <div className="w-full max-w-2xl flex items-center justify-between">
            <span className="font-display font-bold text-lg text-on-primary-container">SuporTEA</span>
            <button
              type="button"
              onClick={() => setExpandedCard(null)}
              className="min-h-[48px] px-4 py-2 rounded-2xl bg-surface-container-lowest border border-outline-variant text-on-surface font-medium flex items-center gap-2 cursor-pointer"
            >
              <X className="w-5 h-5" />
              <span>Fechar</span>
            </button>
          </div>

          <div className="w-full max-w-2xl bg-surface-container-lowest border border-outline-variant rounded-3xl p-8 md:p-12 shadow-sm text-center space-y-4">
            <p className="text-sm font-semibold text-primary">{expandedCard.title}</p>
            <p className="font-display text-2xl md:text-4xl font-extrabold text-on-surface leading-snug text-balance">
              {expandedCard.message}
            </p>
          </div>

          <div className="w-full max-w-2xl flex justify-center">
            <button
              type="button"
              onClick={() => speakText(expandedCard.message)}
              className="min-h-[52px] px-8 py-3 rounded-2xl bg-primary hover:bg-on-primary-fixed-variant text-on-primary font-display font-bold text-lg flex items-center gap-2.5 cursor-pointer"
            >
              <Volume2 className="w-5 h-5" />
              <span>Falar em voz alta</span>
            </button>
          </div>
        </div>
      )}

      {/* Full-Screen Support Profile Modal */}
      {showEmergencyView && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Ficha de apoio pessoal"
          className="fixed inset-0 z-50 bg-background/95 backdrop-blur-sm flex flex-col items-center justify-between p-6 md:p-10 overflow-y-auto"
        >
          <div className="w-full max-w-2xl flex items-center justify-between">
            <span className="font-display font-bold text-lg text-on-primary-container">
              Cartão de Apoio · SuporTEA
            </span>
            <button
              type="button"
              onClick={() => setShowEmergencyView(false)}
              className="min-h-[48px] px-4 py-2 rounded-2xl bg-surface-container-lowest border border-outline-variant text-on-surface font-medium flex items-center gap-2 cursor-pointer"
            >
              <X className="w-5 h-5" />
              <span>Fechar</span>
            </button>
          </div>

          <div className="w-full max-w-2xl bg-surface-container-lowest border border-outline-variant rounded-3xl p-7 md:p-10 shadow-sm space-y-5 my-6">
            <div>
              <p className="text-sm font-semibold text-primary">Informação de apoio</p>
              <h2 className="font-display text-2xl md:text-3xl font-extrabold text-on-surface mt-1">
                {supportProfile.name ? `Olá, sou ${supportProfile.name}.` : 'Estou em sobrecarga sensorial.'}
              </h2>
              <p className="text-base text-on-surface-variant mt-2">
                Sou uma pessoa neurodivergente (TEA) e posso ter dificuldade para falar ou processar muitas perguntas agora.
              </p>
            </div>

            <div className="space-y-3">
              <div className="bg-surface-container-low rounded-2xl border border-outline-variant p-4">
                <p className="text-xs font-semibold text-on-surface-variant">O que pode estar causando desconforto</p>
                <p className="text-base text-on-surface mt-1">{supportProfile.sensorySensitivities}</p>
              </div>
              <div className="bg-secondary-container/70 rounded-2xl border border-outline-variant p-4">
                <p className="text-xs font-semibold text-on-secondary-container">Como você pode me ajudar</p>
                <p className="text-base text-on-surface mt-1">{supportProfile.whatHelpsMe}</p>
              </div>
              {(supportProfile.emergencyContactName || supportProfile.emergencyContactPhone) && (
                <div className="bg-primary-container/60 rounded-2xl border border-outline-variant p-4">
                  <p className="text-xs font-semibold text-on-primary-container">Contato de confiança</p>
                  <p className="text-base font-bold text-on-surface mt-1">
                    {supportProfile.emergencyContactName || 'Contato'}{' '}
                    {supportProfile.emergencyContactPhone && (
                      <span className="tabular-nums">· {supportProfile.emergencyContactPhone}</span>
                    )}
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="h-4" />
        </div>
      )}
    </div>
  );
}
