import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { zustandStorage } from './storage';

// Mağaza ürün tipleri
export type ShopItemType = 'mascot' | 'sound' | 'title' | 'ringColor';

interface StoreState {
  // Temel Değişkenler
  totalXP: number;
  level: number;
  coins: number;
  
  // Mağaza Envanteri ve Aktif Kullanılanlar
  ownedMascots: string[];
  activeMascot: string;
  
  ownedSounds: string[];
  activeSound: string | null; // null ise ses çalmaz
  
  ownedTitles: string[];
  activeTitle: string | null; // Örn: "Zen Ustası"
  
  ownedRingColors: string[];
  activeRingColor: string; // Tailwind class name, Örn: "border-primary"

  // Fonksiyonlar
  addXP: (amount: number) => void;
  deductXP: (amount: number) => void;
  addCoins: (amount: number) => void;
  resetProgress: () => void;
  buyItem: (id: string, cost: number, type: ShopItemType) => boolean;
  equipItem: (id: string, type: ShopItemType) => void;
}

// Üstel eğri: Her seviye bir öncekinden ~%40 daha fazla XP gerektirir.
export const getRequiredXPForLevel = (currentLevel: number) => {
  return Math.floor(100 * Math.pow(1.4, currentLevel - 1));
};

export const useStateStore = create<StoreState>()(
  persist(
    (set, get) => ({
      totalXP: 0,
      level: 1,
      coins: 10000, // Başlangıç parası
      
      // Varsayılan Eşyalar
      ownedMascots: ['cat-1'],
      activeMascot: 'cat-1',
      ownedSounds: ['default-silent'],
      activeSound: null,
      ownedTitles: ['Çırak'],
      activeTitle: 'Çırak',
      ownedRingColors: ['border-primary'],
      activeRingColor: 'border-primary',

      addXP: (amount: number) => {
        set((state) => {
          const newTotalXP = state.totalXP + amount;
          let newLevel = 1;
          let remainingXP = newTotalXP;
          let requiredXP = getRequiredXPForLevel(newLevel);
          
          while (remainingXP >= requiredXP) {
            remainingXP -= requiredXP;
            newLevel++;
            requiredXP = getRequiredXPForLevel(newLevel);
          }

          return { totalXP: newTotalXP, level: newLevel };
        });
      },

      deductXP: (amount: number) => {
        set((state) => ({ totalXP: Math.max(0, state.totalXP - amount) }));
      },

      addCoins: (amount: number) => {
        set((state) => ({ coins: state.coins + amount }));
      },

      resetProgress: () => {
        set({ totalXP: 0, level: 1, coins: 0 });
      },

      // Satın Alma Mantığı
      buyItem: (id: string, cost: number, type: ShopItemType) => {
        const state = get();
        if (state.coins >= cost) {
          set({ coins: state.coins - cost });
          
          // Eşyayı ilgili envantere ekle
          if (type === 'mascot') set({ ownedMascots: [...state.ownedMascots, id] });
          if (type === 'sound') set({ ownedSounds: [...state.ownedSounds, id] });
          if (type === 'title') set({ ownedTitles: [...state.ownedTitles, id] });
          if (type === 'ringColor') set({ ownedRingColors: [...state.ownedRingColors, id] });
          
          return true; // Başarılı
        }
        return false; // Bakiye yetersiz
      },

      // Kullanma (Kuşanma) Mantığı
      equipItem: (id: string, type: ShopItemType) => {
        if (type === 'mascot') set({ activeMascot: id });
        if (type === 'sound') set({ activeSound: id === 'default-silent' ? null : id });
        if (type === 'title') set({ activeTitle: id });
        if (type === 'ringColor') set({ activeRingColor: id });
      },
    }),
    {
      name: 'user-state-storage', 
      storage: createJSONStorage(() => zustandStorage),
    }
  )
);