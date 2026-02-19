import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Timer from './components/Timer';
import TaskList from './components/TaskList';
import Analytics from './components/Analytics';
import Settings from './components/Settings';
import { useTimer } from './hooks/useTimer';
import { useTasks } from './hooks/useTasks';
import { useAnalytics } from './hooks/useAnalytics';
import { initTelegram, getTelegramUser } from './lib/telegram';
import { initAudio } from './lib/sounds';
import { loadSettings, saveSettings, addSession } from './lib/storage';
import { UserSettings, TimerMode, TelegramUser } from './types';

type Tab = 'timer' | 'tasks' | 'analytics' | 'settings';

const NAV: { key: Tab; label: string; icon: React.ReactNode }[] = [
  { key: 'timer', label: 'Timer', icon: <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg> },
  { key: 'tasks', label: 'Tasks', icon: <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M9 11l3 3L22 4" /><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" /></svg> },
  { key: 'analytics', label: 'Stats', icon: <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M18 20V10M12 20V4M6 20v-6" /></svg> },
  { key: 'settings', label: 'Settings', icon: <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09a1.65 1.65 0 0 0-1.08-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" /></svg> },
];

const App: React.FC = () => {
  const [tab, setTab] = useState<Tab>('timer');
  const [user, setUser] = useState<TelegramUser | null>(null);
  const [settings, setSettings] = useState<UserSettings>(loadSettings);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    initTelegram();
    initAudio();
    setUser(getTelegramUser());
  }, []);

  const updateSettings = useCallback((s: UserSettings) => {
    setSettings(s);
    saveSettings(s);
  }, []);

  const handleComplete = useCallback((mode: TimerMode, secs: number) => {
    const task = tasks.find((t) => t.id === timer.activeTaskId);
    addSession({
      task_id: timer.activeTaskId,
      task_name: task?.name || null,
      task_color: task?.color || null,
      mode,
      duration_seconds: secs,
      completed_at: new Date().toISOString(),
    });
    setRefreshKey((k) => k + 1);
  }, []);

  const timer = useTimer(settings, handleComplete);
  const { tasks, add, remove, edit } = useTasks();
  const analytics = useAnalytics(tasks);

  const activeTask = useMemo(() => tasks.find((t) => t.id === timer.activeTaskId) || null, [tasks, timer.activeTaskId]);
  const accent = activeTask?.color || '#6366f1';

  return (
    <div className="app">
      <header className="header">
        <div className="header-inner">
          <div className="header-left">
            <div className="logo" style={{ background: accent + '18', color: accent }}>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10 10-4.5 10-10S17.5 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm.5-13H11v6l5.2 3.2.8-1.3-4.5-2.7V7z" /></svg>
            </div>
            <span className="app-name">Pomodoro</span>
          </div>
          {user && user.first_name !== 'Guest' && <span className="greeting">Hi, {user.first_name}</span>}
        </div>
      </header>

      <main className="main" key={tab === 'analytics' ? refreshKey : undefined}>
        {tab === 'timer' && <Timer mode={timer.mode} remainingSeconds={timer.remainingSeconds} totalSeconds={timer.totalSeconds} progress={timer.progress} isRunning={timer.isRunning} isPaused={timer.isPaused} activeTask={activeTask} onStart={timer.start} onPause={timer.pause} onReset={timer.reset} onSwitchMode={timer.switchMode} />}
        {tab === 'tasks' && <TaskList tasks={tasks} activeTaskId={timer.activeTaskId} onSelect={timer.setActiveTaskId} onAdd={add} onDelete={remove} onEdit={edit} />}
        {tab === 'analytics' && <Analytics filter={analytics.filter} onFilterChange={analytics.setFilter} totalFocusSeconds={analytics.totalFocusSeconds} focusChange={analytics.focusChange} sessionCount={analytics.sessionCount} prevSessionCount={analytics.prevSessionCount} taskTimeData={analytics.taskTimeData} heatmapData={analytics.heatmapData} />}
        {tab === 'settings' && <Settings settings={settings} onUpdate={updateSettings} />}
      </main>

      <nav className="nav">
        {NAV.map((n) => (
          <button key={n.key} className={`nav-btn ${tab === n.key ? 'active' : ''}`} onClick={() => setTab(n.key)} style={tab === n.key ? { color: accent } : {}}>
            {n.icon}
            <span className="nav-lbl">{n.label}</span>
            {tab === n.key && <span className="nav-dot" style={{ background: accent }} />}
          </button>
        ))}
      </nav>
    </div>
  );
};

export default App;
