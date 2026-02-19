import React from 'react';
import { TimerMode, MODE_LABELS, Task } from '../types';
import { haptic } from '../lib/telegram';

interface Props {
  mode: TimerMode;
  remainingSeconds: number;
  totalSeconds: number;
  progress: number;
  isRunning: boolean;
  isPaused: boolean;
  activeTask: Task | null;
  onStart: () => void;
  onPause: () => void;
  onReset: () => void;
  onSwitchMode: (m: TimerMode) => void;
}

const MODES: TimerMode[] = ['pomodoro', 'short_break', 'long_break', 'deep_work'];

function fmt(s: number) {
  return `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;
}

const Timer: React.FC<Props> = ({ mode, remainingSeconds, totalSeconds, progress, isRunning, isPaused, activeTask, onStart, onPause, onReset, onSwitchMode }) => {
  const accent = activeTask?.color || '#6366f1';
  const R = 120, SW = 8, r = R - SW / 2, C = 2 * Math.PI * r;
  const offset = C * (1 - progress);

  return (
    <div className="timer-container">
      {/* Mode pills */}
      <div className="mode-pills">
        {MODES.map((m) => (
          <button
            key={m}
            className={`mode-pill ${mode === m ? 'active' : ''}`}
            onClick={() => { haptic(); onSwitchMode(m); }}
            disabled={isRunning}
            style={mode === m ? { background: accent + '20', color: accent, borderColor: accent + '40' } : {}}
          >
            {MODE_LABELS[m]}
          </button>
        ))}
      </div>

      {/* Timer card */}
      <div className="timer-card" style={{ borderColor: accent + '18', boxShadow: isRunning ? `0 0 80px ${accent}12` : undefined }}>
        {activeTask && (
          <div className="active-task-badge" style={{ background: accent + '15', color: accent }}>
            <span className="dot" style={{ background: accent }} />
            {activeTask.name}
          </div>
        )}

        <div className="timer-ring-wrap">
          <svg width={R * 2} height={R * 2} viewBox={`0 0 ${R * 2} ${R * 2}`}>
            <defs>
              <filter id="gl"><feGaussianBlur stdDeviation="4" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
              <linearGradient id="ag" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={accent} />
                <stop offset="100%" stopColor={accent} stopOpacity="0.5" />
              </linearGradient>
            </defs>
            <circle cx={R} cy={R} r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth={SW} />
            <circle cx={R} cy={R} r={r} fill="none" stroke="url(#ag)" strokeWidth={SW} strokeLinecap="round"
              strokeDasharray={C} strokeDashoffset={offset} transform={`rotate(-90 ${R} ${R})`} filter="url(#gl)"
              style={{ transition: 'stroke-dashoffset 0.3s ease-out' }}
            />
            {isRunning && <circle cx={R} cy={R} r={r - 24} fill={accent} opacity={0.04 + progress * 0.06} style={{ transition: 'opacity 0.5s' }} />}
          </svg>
          <div className="timer-center">
            <div className="timer-digits" style={isRunning ? { color: accent } : {}}>{fmt(remainingSeconds)}</div>
            <div className="timer-mode-label">{MODE_LABELS[mode]}</div>
          </div>
        </div>

        <div className="timer-controls">
          {!isRunning && !isPaused && (
            <button className="btn btn-primary" onClick={() => { haptic('medium'); onStart(); }} style={{ background: accent }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
              Start
            </button>
          )}
          {isRunning && (
            <button className="btn btn-secondary" onClick={() => { haptic(); onPause(); }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" /><rect x="14" y="4" width="4" height="16" /></svg>
              Pause
            </button>
          )}
          {isPaused && (
            <>
              <button className="btn btn-primary" onClick={() => { haptic('medium'); onStart(); }} style={{ background: accent }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
                Resume
              </button>
              <button className="btn btn-ghost" onClick={() => { haptic(); onReset(); }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M3 3v5h5" /></svg>
                Reset
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Timer;
