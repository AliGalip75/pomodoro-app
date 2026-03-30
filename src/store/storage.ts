import { StateStorage } from 'zustand/middleware';
import { createMMKV } from 'react-native-mmkv';

// MMKV, React Native için son derece hızlı, senkron ve cihazın yerel hafızasına yazan bir veritabanıdır.
// AsyncStorage'a göre çok daha performanslıdır. Burada global storage nesnemizi oluşturuyoruz.
export const storage = createMMKV();

// Zustand kütüphanesinin state'leri otomatik olarak telefona (MMKV'ye) kaydedebilmesi için
// beklediği özel bir format (getItem, setItem, removeItem) var. Bu obje o köprüyü kurar.
export const zustandStorage: StateStorage = {
  // Zustand bir veriyi kaydetmek istediğinde bu fonksiyon çalışır ve veriyi MMKV'ye aktarır.
  setItem: (name, value) => {
    return storage.set(name, value);
  },
  // Zustand başlangıçta veriyi okumak istediğinde bu fonksiyon çalışır.
  getItem: (name) => {
    const value = storage.getString(name);
    return value ?? null;
  },
  // Zustand bir veriyi silmek istediğinde bu fonksiyon çalışır.
  removeItem: (name) => {
    return storage.remove(name);
  },
};

