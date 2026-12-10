import { CommunicationCard, MoodOption, RoutineStep, SupportProfile, UserPreferences } from '../types';

export const STITCH_ASSETS = {
  welcomeHero:
    'https://lh3.googleusercontent.com/aida/ALJJyrB2MDJstFim1R4EgMBZWUj67VId657buUZnTPDGMS_XlIXCbLh5wP0A8Btqak06GPyIehczKSA0RuNyXQM58w1H31iqWZbkuvN3RW_UQymBcz4bF9Hv0gkmrIeLovWPueG2jakOzAUF5CFTwiskukLePI1Lp0pKlmD7ck_sYYdpyniusaEa_3U9hn0qkkyeAtjch7AgdpRtBT3hGErlmdDGbE2ixUXWav5NHPB1Xgo22QkyEC3IIw2772i4',
  logo:
    'https://lh3.googleusercontent.com/aida/ALJJyrDctU1xmIPkSq5iA2rJunUjWFky8wMyEZh_Mn9FAM6CopybjkdXnRgGko7W3AljZ3Vi07f_pk5c9f0a9JpHyLvqLgY5w0m57VWVB92uA-BHNAYoyr_EwFIQwaRscUgChl37sPbl6VHf1fS7ky0lyKTnx1fsI_8kgurrASHBtEZPd1s36D8peK8K-tCng4E-qo7Fv0f8lNWPOaV4lAC_x-eGVCSNZ7nXmfm-aif6d0mIH04tEOI',
};

export const MOOD_OPTIONS: MoodOption[] = [
  {
    id: 'calm',
    label: 'Tranquilo(a)',
    description: 'Mente estável e ambiente confortável.',
    suggestion: 'Bom momento para seguir sua rotina no seu ritmo.',
  },
  {
    id: 'quiet',
    label: 'Preciso de silêncio',
    description: 'Menos estímulos e conversas curtas agora.',
    suggestion: 'Experimente os sons de conforto ou o Modo Calmo.',
  },
  {
    id: 'tired',
    label: 'Cansado(a)',
    description: 'Energia social ou física mais baixa hoje.',
    suggestion: 'Priorize apenas o essencial e faça pausas sem culpa.',
  },
  {
    id: 'overloaded',
    label: 'Sobrecarregado(a)',
    description: 'Muitos sons, luzes ou demandas ao mesmo tempo.',
    suggestion: 'Use a respiração 4-4-6 ou abra seu Cartão de Comunicação.',
  },
  {
    id: 'energized',
    label: 'Com energia',
    description: 'Disposição boa para foco ou interesses especiais.',
    suggestion: 'Aproveite para atividades que você gosta ou planejar o dia.',
  },
];

export const COMMON_TRIGGERS = [
  'Barulho intenso',
  'Luzes fortes',
  'Mudança inesperada',
  'Muitas pessoas',
  'Cheiros fortes',
  'Excesso de telas',
  'Fome ou sede',
  'Textura desconfortável',
];

export const DEFAULT_ROUTINE_STEPS: RoutineStep[] = [
  {
    id: 'r-1',
    title: 'Beber um copo de água ao acordar',
    period: 'manha',
    timeHint: 'Manhã',
    completed: true,
  },
  {
    id: 'r-2',
    title: 'Separar fones de ouvido antes de sair',
    period: 'manha',
    timeHint: 'Antes de sair',
    completed: false,
  },
  {
    id: 'r-3',
    title: 'Pausa sensorial de 10 minutos em silêncio',
    period: 'tarde',
    timeHint: 'Meio da tarde',
    completed: false,
  },
  {
    id: 'r-4',
    title: 'Tempo livre para interesse especial',
    period: 'tarde',
    timeHint: 'Fim da tarde',
    completed: false,
  },
  {
    id: 'r-5',
    title: 'Reduzir luzes e telas 30 min antes de dormir',
    period: 'noite',
    timeHint: 'Noite',
    completed: false,
  },
];

export const DEFAULT_COMMUNICATION_CARDS: CommunicationCard[] = [
  {
    id: 'c-1',
    title: 'Sobrecarga sensorial',
    message: 'Estou com sobrecarga sensorial agora. Não consigo falar no momento, mas estou ouvindo.',
    category: 'silencio',
  },
  {
    id: 'c-2',
    title: 'Preciso de silêncio',
    message: 'Preciso de alguns minutos em um lugar silencioso para me regular. Já retorno.',
    category: 'ambiente',
  },
  {
    id: 'c-3',
    title: 'Fale mais devagar',
    message: 'Por favor, fale mais devagar e apresente uma informação de cada vez.',
    category: 'social',
  },
  {
    id: 'c-4',
    title: 'Água e pouca luz',
    message: 'Gostaria de um pouco de água e, se possível, diminuir a luz ou o som do ambiente.',
    category: 'necessidade',
  },
  {
    id: 'c-5',
    title: 'Tempo sozinho(a)',
    message: 'Está tudo bem comigo, só preciso ficar sozinho(a) por um tempo sem perguntas agora.',
    category: 'silencio',
  },
  {
    id: 'c-6',
    title: 'Comunicação por texto',
    message: 'Prefiro responder por texto ou gestos neste momento. Obrigado(a) pela compreensão.',
    category: 'social',
  },
];

export const DEFAULT_SUPPORT_PROFILE: SupportProfile = {
  name: '',
  emergencyContactName: '',
  emergencyContactPhone: '',
  sensorySensitivities: 'Luzes fluorescentes, lugares com eco ou muitas vozes simultâneas.',
  whatHelpsMe: 'Ambiente calmo, água fresca, fones de ouvido e tempo sem pressão para responder.',
};

export const DEFAULT_PREFERENCES: UserPreferences = {
  lowStimulation: false,
  largeText: false,
  voiceReadout: true,
  hasCompletedWelcome: false,
};
