import { TelegramUser } from '../types';

declare global {
  interface Window {
    Telegram?: {
      WebApp: {
        ready: () => void;
        expand: () => void;
        initDataUnsafe?: {
          user?: { id: number; first_name: string };
        };
        themeParams?: Record<string, string>;
        HapticFeedback?: {
          impactOccurred: (s: 'light' | 'medium' | 'heavy') => void;
          notificationOccurred: (t: 'error' | 'success' | 'warning') => void;
        };
      };
    };
  }
}

export function initTelegram(): void {
  try {
    window.Telegram?.WebApp?.ready();
    window.Telegram?.WebApp?.expand();
  } catch {}
}

export function getTelegramUser(): TelegramUser {
  try {
    const u = window.Telegram?.WebApp?.initDataUnsafe?.user;
    if (u) return { id: u.id, first_name: u.first_name };
  } catch {}
  return { id: 0, first_name: 'Guest' };
}

export function haptic(type: 'light' | 'medium' | 'heavy' = 'light'): void {
  try { window.Telegram?.WebApp?.HapticFeedback?.impactOccurred(type); } catch {}
}

export function hapticNotify(type: 'success' | 'warning' | 'error' = 'success'): void {
  try { window.Telegram?.WebApp?.HapticFeedback?.notificationOccurred(type); } catch {}
}
