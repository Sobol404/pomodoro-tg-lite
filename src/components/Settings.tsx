import React, { useState } from 'react';
import { UserSettings, TimerMode, SoundType, MODE_LABELS, SOUND_LABELS } from '../types';
import { playSound } from '../lib/sounds';
import { haptic } from '../lib/telegram';

interface Props {
  settings: UserSettings;
  onUpdate: (s: UserSettings) => void;
}

const MODES: TimerMode[] = ['pomodoro', 'short_break', 'long_break', 'deep_work'];
const SOUNDS: SoundType[] = ['bell', 'piano', 'birds', 'water', 'beep'];
const ICONS: Record<SoundType, string> = { bell: '🔔', piano: '🎹', birds: '🐦', water: '💧', beep: '🔊' };
const MIN: Record<TimerMode, number> = { pomodoro: 5, short_break: 1, long_break: 5, deep_work: 10 };
const MAX: Record<TimerMode, number> = { pomodoro: 90, short_break: 30, long_break: 60, deep_work: 120 };

const Settings: React.FC<Props> = ({ settings, onUpdate }) => {
  const [playing, setPlaying] = useState<SoundType | null>(null);

  const adj = (m: TimerMode, d: number) => {
    const v = Math.max(MIN[m], Math.min(MAX[m], settings[m] + d));
    if (v !== settings[m]) { haptic(); onUpdate({ ...settings, [m]: v }); }
  };

  const preview = (s: SoundType) => {
    haptic(); setPlaying(s); playSound(s);
    setTimeout(() => setPlaying(null), 2000);
  };

  return (
    <div className="settings">
      <div className="section-header"><h2 className="section-title">Settings</h2></div>

      <div className="card">
        <h3 className="card-title">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>
          Timer Durations
        </h3>
        {MODES.map((m) => (
          <div key={m} className="dur-row">
            <span className="dur-label">{MODE_LABELS[m]}</span>
            <div className="dur-ctrl">
              <button className="dur-btn" onClick={() => adj(m, -5)} disabled={settings[m] <= MIN[m]}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14" /></svg>
              </button>
              <span className="dur-val">{settings[m]}m</span>
              <button className="dur-btn" onClick={() => adj(m, 5)} disabled={settings[m] >= MAX[m]}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 5v14M5 12h14" /></svg>
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="card">
        <h3 className="card-title">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" /><path d="M15.54 8.46a5 5 0 0 1 0 7.07" /></svg>
          Completion Sound
        </h3>
        <div className="sound-list">
          {SOUNDS.map((s) => (
            <div key={s} className={`sound-item ${settings.sound === s ? 'active' : ''}`} onClick={() => { haptic(); onUpdate({ ...settings, sound: s }); }}>
              <div className="sound-info"><span className="sound-ico">{ICONS[s]}</span><span>{SOUND_LABELS[s]}</span></div>
              <div className="sound-right">
                <button className={`preview-btn ${playing === s ? 'on' : ''}`} onClick={(e) => { e.stopPropagation(); preview(s); }}>
                  {playing === s ? '⏸' : '▶'}
                </button>
                {settings.sound === s && <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#6366f1" strokeWidth="2.5"><path d="M20 6L9 17l-5-5" /></svg>}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <h3 className="card-title">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="17 1 21 5 17 9" /><path d="M3 11V9a4 4 0 0 1 4-4h14" /><polyline points="7 23 3 19 7 15" /><path d="M21 13v2a4 4 0 0 1-4 4H3" /></svg>
          Auto Mode Switch
        </h3>
        <div className="toggle-row">
          <span className="toggle-lbl">Auto-switch between Focus and Breaks</span>
          <button className={`toggle ${settings.auto_switch ? 'on' : ''}`} onClick={() => { haptic(); onUpdate({ ...settings, auto_switch: !settings.auto_switch }); }}>
            <span className="toggle-thumb" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Settings;
