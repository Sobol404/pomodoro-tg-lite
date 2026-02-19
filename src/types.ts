export interface TelegramUser {
  id: number;
  first_name: string;
}

export interface UserSettings {
  pomodoro: number;
  short_break: number;
  long_break: number;
  deep_work: number;
  sound: SoundType;
  auto_switch: boolean;
}

export const DEFAULT_SETTINGS: UserSettings = {
  pomodoro: 25,
  short_break: 5,
  long_break: 15,
  deep_work: 50,
  sound: 'bell',
  auto_switch: true,
};

export type TimerMode = 'pomodoro' | 'short_break' | 'long_break' | 'deep_work';
export type SoundType = 'bell' | 'piano' | 'birds' | 'water' | 'beep';

export interface Task {
  id: string;
  name: string;
  color: string;
  created_at: number;
}

export interface Session {
  id: string;
  task_id: string | null;
  task_name: string | null;
  task_color: string | null;
  mode: TimerMode;
  duration_seconds: number;
  completed_at: string;
}

export const PRESET_COLORS = [
  '#ef4444', '#f97316', '#eab308', '#22c55e',
  '#06b6d4', '#6366f1', '#8b5cf6', '#ec4899',
];

export const MODE_LABELS: Record<TimerMode, string> = {
  pomodoro: 'Focus',
  short_break: 'Short Break',
  long_break: 'Long Break',
  deep_work: 'Deep Work',
};

export const SOUND_LABELS: Record<SoundType, string> = {
  bell: 'Temple Bell',
  piano: 'Soft Piano',
  birds: 'Forest Birds',
  water: 'Water Drop',
  beep: 'UI Beep',
};
