import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { zustandStorage } from './storage';
import { useStateStore } from './useStateStore';
import * as Notifications from 'expo-notifications';

export type TimerStatus = 'idle' | 'running' | 'paused' | 'failed' | 'success';

// Sabit süreler (saniye cinsinden)
const DEFAULT_FOCUS_DURATION = 25 * 60; // Varsayılan odaklanma süresi: 25 dakika

interface TimerState {
  timeLeft: number; // Kalan süre (Saniye cinsinden)
  status: TimerStatus; // Sayacın genel durumu (Boşta, çalışıyor, duraklatıldı, başarısız, başarılı)
  focusDuration: number; // Kullanıcının seçtiği odaklanma süresi (saniye)
  targetEndTime: number | null; // Başladıktan sonra hedeflenen bitiş zamanı
  lastEarnedXP: number;    // Son seansta kazanılan XP (overlay için)
  lastEarnedCoins: number; // Son seansta kazanılan coin (overlay için)
  notificationId: string | null; // Bildirim ID'si

  start: () => void;
  pauseAndPenalize: () => Promise<void>;
  pause: () => void;
  resume: () => void;
  tick: () => void; 
  reset: () => void;
  setFocusDuration: (minutes: number) => void;
  completeSession: () => void;
  failSession: () => void;
}

export const useTimerStore = create<TimerState>()(
  persist(
    (set, get) => ({
      timeLeft: DEFAULT_FOCUS_DURATION,
      status: 'idle',
      targetEndTime: null,
      focusDuration: DEFAULT_FOCUS_DURATION,
      lastEarnedXP: 0,
      lastEarnedCoins: 0,
      notificationId: null,

      // Sayacı Başlatma Fonksiyonu
      start: async () => {
        const { timeLeft } = get();
        const endTime = Date.now() + timeLeft * 1000;
        // Schedule push notification
        const identifier = await Notifications.scheduleNotificationAsync({
          content: {
            title: "Tebrikler!",
            body: "Odaklanma süren bitti, ödülünü almak için uygulamaya dön.",
            sound: true,
          },
          trigger: { 
            type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
            seconds: timeLeft 
          },
        });

        set({
          status: 'running',
          targetEndTime: endTime,
          notificationId: identifier,
        });
      },

      // Triggered when user switches to another app (not lock screen)
      pauseAndPenalize: async () => {
        const { notificationId } = get();
        // Cancel the scheduled notification because user failed
        if (notificationId) {
          await Notifications.cancelScheduledNotificationAsync(notificationId);
        }
        set({
          status: 'paused',
          targetEndTime: null, // Stop background tracking
          notificationId: null,
        });
        // Deduct 15 XP as penalty
        useStateStore.getState().deductXP(15);
      },

      pause: () => {
        set({
          status: 'paused',
          targetEndTime: null, // Wipe target EndTime since timer is frozen
        });
      },

      resume: () => {
        get().start(); 
      },

      // Saniye saniye (Ticker) çalışan fonksiyon. Uygulama açık kaldığı sürece her saniye çağrılır.
      tick: () => {
        const { status, timeLeft, targetEndTime } = get();

        // Çalışmıyorsa saniye düşürmeye gerek yok.
        if (status !== 'running' || !targetEndTime) return;

        // Kalan süreyi sadece "-1" eksilterek değil, hedeflenen bitiş zamanı ile şu anki zamanı çıkararak kesin (exact) hesaplıyoruz.
        const now = Date.now();
        const newTimeLeft = Math.max(0, Math.ceil((targetEndTime - now) / 1000));

        // Eğer süre sıfırlandıysa başarıyla tamamla, değilse yeni süreyi kaydet
        if (newTimeLeft === 0) {
          get().completeSession();
        } else {
          set({ timeLeft: newTimeLeft });
        }
      },

      reset: () => {
        const { focusDuration } = get();
        // Odaklanma modunda kullanıcının seçtiği süreye dön, molada sabit süreler
        const resetTime = focusDuration;
        set({
          timeLeft: resetTime,
          status: 'idle',
          targetEndTime: null,
        });
      },

      // Kullanıcının odaklanma süresini dakika cinsinden ayarlar (sadece idle modunda gerekli)
      setFocusDuration: (minutes: number) => {
        const seconds = minutes * 60;
        set({ focusDuration: seconds, timeLeft: seconds });
      },

      // Başarı durumunu yönetir.
      completeSession: () => {
        const { focusDuration } = get();

        // Her dakika 1 XP, her 5 dakika 1 coin
        const focusMinutes = Math.round(focusDuration / 60);
        const earned = { xp: Math.max(1, focusMinutes * 10), coins: Math.max(1, focusMinutes) };

        set({
          status: 'success',
          timeLeft: 0,
          targetEndTime: null,
          lastEarnedXP: earned.xp,
          lastEarnedCoins: earned.coins,
        });

        useStateStore.getState().addXP(earned.xp);
        useStateStore.getState().addCoins(earned.coins);
      },

      // Hile Koruması (Anti-Cheat) - Uygulamadan çıkma (Pes etme) durumunda cezayı keser.
      failSession: () => {
        set({
          status: 'failed',
          targetEndTime: null,
        });

        // Sadece odaklanma anında çıkarsa XP cezası uygular (Molasındayken çıkanı cezalandırmaz).
        useStateStore.getState().deductXP(15);
      },

    }),
    {
      name: 'timer-storage', // Save timer states inside MMKV
      storage: createJSONStorage(() => zustandStorage),
    }
  )
);
