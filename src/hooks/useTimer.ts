import { useState, useRef, useCallback, useEffect } from 'react';
import { TimerMode, UserSettings } from '../types';
import { playSound } from '../lib/sounds';
import { hapticNotify } from '../lib/telegram';
import { saveTimerState, loadTimerState } from '../lib/storage';

const MODE_SEQ: TimerMode[] = ['pomodoro', 'short_break', 'pomodoro', 'short_break', 'pomodoro', 'long_break'];

function modeSecs(mode: TimerMode, s: UserSettings): number {
  return s[mode] * 60;
}

export function useTimer(settings: UserSettings, onComplete?: (mode: TimerMode, secs: number) => void) {
  const saved = loadTimerState();

  const [mode, setMode] = useState<TimerMode>((saved?.mode as TimerMode) || 'pomodoro');
  const [totalSeconds, setTotalSeconds] = useState(saved?.totalSeconds || modeSecs('pomodoro', settings));
  const [remainingSeconds, setRemainingSeconds] = useState(saved?.remainingSeconds ?? modeSecs('pomodoro', settings));
  const [isRunning, setIsRunning] = useState(saved?.isRunning || false);
  const [isPaused, setIsPaused] = useState(saved?.isPaused || false);
  const [activeTaskId, setActiveTaskId] = useState<string | null>(saved?.activeTaskId || null);

  const intervalRef = useRef<number | null>(null);
  const targetEndRef = useRef<number | null>(null);
  const seqRef = useRef(0);

  // Persist
  useEffect(() => {
    saveTimerState({ mode, totalSeconds, remainingSeconds, isRunning, isPaused, activeTaskId, savedAt: Date.now() });
  }, [mode, totalSeconds, remainingSeconds, isRunning, isPaused, activeTaskId]);

  const tick = useCallback(() => {
    if (!targetEndRef.current) return;
    const rem = Math.max(0, Math.ceil((targetEndRef.current - Date.now()) / 1000));
    setRemainingSeconds(rem);

    if (rem <= 0) {
      if (intervalRef.current) { clearInterval(intervalRef.current); intervalRef.current = null; }
      setIsRunning(false);
      setIsPaused(false);
      playSound(settings.sound);
      hapticNotify('success');
      onComplete?.(mode, totalSeconds);

      if (settings.auto_switch) {
        const next = (seqRef.current + 1) % MODE_SEQ.length;
        seqRef.current = next;
        const nm = MODE_SEQ[next];
        const ns = modeSecs(nm, settings);
        setMode(nm); setTotalSeconds(ns); setRemainingSeconds(ns);
      }
    }
  }, [mode, totalSeconds, settings, onComplete]);

  const start = useCallback(() => {
    targetEndRef.current = Date.now() + remainingSeconds * 1000;
    setIsRunning(true); setIsPaused(false);
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = window.setInterval(tick, 200);
  }, [remainingSeconds, tick]);

  const pause = useCallback(() => {
    if (intervalRef.current) { clearInterval(intervalRef.current); intervalRef.current = null; }
    targetEndRef.current = null;
    setIsRunning(false); setIsPaused(true);
  }, []);

  const reset = useCallback(() => {
    if (intervalRef.current) { clearInterval(intervalRef.current); intervalRef.current = null; }
    targetEndRef.current = null;
    const s = modeSecs(mode, settings);
    setTotalSeconds(s); setRemainingSeconds(s);
    setIsRunning(false); setIsPaused(false);
  }, [mode, settings]);

  const switchMode = useCallback((m: TimerMode) => {
    if (intervalRef.current) { clearInterval(intervalRef.current); intervalRef.current = null; }
    targetEndRef.current = null;
    const s = modeSecs(m, settings);
    setMode(m); setTotalSeconds(s); setRemainingSeconds(s);
    setIsRunning(false); setIsPaused(false);
  }, [settings]);

  // Background tab recovery
  useEffect(() => {
    const h = () => { if (!document.hidden && isRunning && targetEndRef.current) tick(); };
    document.addEventListener('visibilitychange', h);
    return () => document.removeEventListener('visibilitychange', h);
  }, [isRunning, tick]);

  // Cleanup
  useEffect(() => () => { if (intervalRef.current) clearInterval(intervalRef.current); }, []);

  // Settings change → reset idle timer
  useEffect(() => {
    if (!isRunning && !isPaused) {
      const s = modeSecs(mode, settings);
      setTotalSeconds(s); setRemainingSeconds(s);
    }
  }, [settings, mode, isRunning, isPaused]);

  return {
    mode, totalSeconds, remainingSeconds, isRunning, isPaused,
    progress: totalSeconds > 0 ? (totalSeconds - remainingSeconds) / totalSeconds : 0,
    activeTaskId, setActiveTaskId, start, pause, reset, switchMode,
  };
}
