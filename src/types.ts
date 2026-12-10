export type AppScreen = 'welcome' | 'home' | 'sensory' | 'communication' | 'routine';

export type MoodId = 'calm' | 'tired' | 'quiet' | 'overloaded' | 'energized';

export interface MoodOption {
  id: MoodId;
  label: string;
  description: string;
  suggestion: string;
}

export interface CheckInEntry {
  id: string;
  timestamp: string;
  mood: MoodId;
  sensoryLoad: number; // 1 to 5
  triggers: string[];
  note: string;
}

export type RoutinePeriod = 'manha' | 'tarde' | 'noite';

export interface RoutineStep {
  id: string;
  title: string;
  period: RoutinePeriod;
  timeHint: string;
  completed: boolean;
}

export type CardCategory = 'silencio' | 'ambiente' | 'social' | 'necessidade' | 'meu';

export interface CommunicationCard {
  id: string;
  title: string;
  message: string;
  category: CardCategory;
  isCustom?: boolean;
}

export interface SupportProfile {
  name: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  sensorySensitivities: string;
  whatHelpsMe: string;
}

export interface UserPreferences {
  lowStimulation: boolean;
  largeText: boolean;
  voiceReadout: boolean;
  hasCompletedWelcome: boolean;
}
