import { Task, Session, UserSettings, DEFAULT_SETTINGS } from '../types';

// ─── Generic helpers ────────────────────────────────────

function get<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function set(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

// ─── Settings ───────────────────────────────────────────

export function loadSettings(): UserSettings {
  return { ...DEFAULT_SETTINGS, ...get<Partial<UserSettings>>('pomo_settings', {}) };
}

export function saveSettings(s: UserSettings): void {
  set('pomo_settings', s);
}

// ─── Tasks ──────────────────────────────────────────────

export function loadTasks(): Task[] {
  return get<Task[]>('pomo_tasks', []);
}

export function saveTasks(tasks: Task[]): void {
  set('pomo_tasks', tasks);
}

export function addTask(name: string, color: string): Task {
  const tasks = loadTasks();
  const task: Task = {
    id: crypto.randomUUID?.() || `t_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    name,
    color,
    created_at: Date.now(),
  };
  tasks.push(task);
  saveTasks(tasks);
  return task;
}

export function deleteTask(id: string): void {
  saveTasks(loadTasks().filter((t) => t.id !== id));
}

export function updateTask(id: string, updates: Partial<Pick<Task, 'name' | 'color'>>): void {
  saveTasks(loadTasks().map((t) => (t.id === id ? { ...t, ...updates } : t)));
}

// ─── Sessions ───────────────────────────────────────────

export function loadSessions(): Session[] {
  return get<Session[]>('pomo_sessions', []);
}

export function addSession(session: Omit<Session, 'id'>): Session {
  const sessions = loadSessions();
  const full: Session = {
    ...session,
    id: crypto.randomUUID?.() || `s_${Date.now()}`,
  };
  sessions.unshift(full); // newest first
  // Keep last 2000 sessions max
  if (sessions.length > 2000) sessions.length = 2000;
  set('pomo_sessions', sessions);
  return full;
}

// ─── Timer state (for persistence across closes) ────────

export interface TimerSnapshot {
  mode: string;
  totalSeconds: number;
  remainingSeconds: number;
  isRunning: boolean;
  isPaused: boolean;
  activeTaskId: string | null;
  savedAt: number;
}

export function loadTimerState(): TimerSnapshot | null {
  const snap = get<TimerSnapshot | null>('pomo_timer', null);
  if (!snap) return null;
  // If it was running, subtract elapsed time
  if (snap.isRunning && snap.savedAt) {
    const elapsed = Math.floor((Date.now() - snap.savedAt) / 1000);
    snap.remainingSeconds = Math.max(0, snap.remainingSeconds - elapsed);
    if (snap.remainingSeconds <= 0) {
      snap.isRunning = false;
      snap.isPaused = false;
    }
  }
  return snap;
}

export function saveTimerState(snap: TimerSnapshot): void {
  set('pomo_timer', { ...snap, savedAt: Date.now() });
}
