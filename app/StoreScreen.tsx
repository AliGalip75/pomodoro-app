import React, { useState } from 'react';
import { View, ScrollView, TouchableOpacity } from 'react-native';
import { Text } from "@/components/ui/text";
import { useStateStore, ShopItemType } from '../src/store/useStateStore'; 
import { Coins, Check, XCircle, CheckCircle } from 'lucide-react-native';
import { MotiView, AnimatePresence } from 'moti';
import LottieView from 'lottie-react-native'; // YENİ: Lottie eklendi

// YENİ: Animasyon yollarını buraya da ekledik
const MASCOT_ANIMATIONS: Record<string, any> = {
  'fire': require('@/src/assets/animations/fire.json'), 
  'cat-1': require('@/src/assets/animations/cat.json'),
  'cat-2': require('@/src/assets/animations/cat-2.json'),
  'cat-3': require('@/src/assets/animations/cat-3.json'),
  'loading-1': require('@/src/assets/animations/loading-1.json'),
  'loading-2': require('@/src/assets/animations/loading-2.json')
};

const SHOP_ITEMS = {
  mascot: [
    { id: 'loading-1', name: 'Maket Uçak', cost: 150 },
    { id: 'cat-2', name: 'Siyah Kedi', cost: 300 },
    { id: 'cat-3', name: 'Turuncu Kedi', cost: 500 },
    { id: 'fire', name: 'Kamp Ateşi', cost: 150 },
  ],
  sound: [
    { id: 'rain-sound', name: 'Yağmur Sesi', cost: 50 },
    { id: 'cafe-sound', name: 'Kafe Ortamı', cost: 100 },
  ],
  title: [
    { id: 'Odak Makinesi', name: 'Odak Makinesi', cost: 200 },
    { id: 'Zaman Bükücü', name: 'Zaman Bükücü', cost: 500 },
  ],
  ringColor: [
    { id: 'border-green-500', name: 'Zehir Yeşili Çember', cost: 100 },
    { id: 'border-purple-500', name: 'Neon Mor Çember', cost: 150 },
    { id: 'border-yellow-400', name: 'Altın Sarısı Çember', cost: 250 },
  ]
};

const CATEGORY_TITLES = {
  mascot: 'Maskotlar (Animasyonlar)',
  sound: 'Odaklanma Sesleri',
  title: 'Profil Ünvanları',
  ringColor: 'Sayaç Çemberi Renkleri'
};

export default function StoreScreen() {
  const { 
    coins, 
    buyItem, 
    equipItem,
    ownedMascots, activeMascot,
    ownedSounds, activeSound,
    ownedTitles, activeTitle,
    ownedRingColors, activeRingColor
  } = useStateStore();

  const [isConfirmationOpen, setIsConfirmationOpen] = useState(false); 
  const [selectedItem, setSelectedItem] = useState<{ id: string, cost: number, type: ShopItemType, name: string } | null>(null);
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false); 
  const [feedbackStatus, setFeedbackStatus] = useState<'success' | 'error' | null>(null); 

  // name bilgisini de parametre olarak alıyoruz ki popup'ta gösterebilelim
  const handleOpenAlert = (id: string, cost: number, type: ShopItemType, name: string) => {
    setSelectedItem({ id, cost, type, name });
    setIsConfirmationOpen(true);
  };

  const executeBuy = () => {
    if (selectedItem) {
      const success = buyItem(selectedItem.id, selectedItem.cost, selectedItem.type);
      setIsConfirmationOpen(false); 

      if (success) {
        setFeedbackStatus('success');
      } else {
        setFeedbackStatus('error');
      }
      setIsFeedbackOpen(true); 
    }
  };

  const closeFeedback = () => {
    setIsFeedbackOpen(false);
    setFeedbackStatus(null);
    setSelectedItem(null); 
  };

  const checkOwnership = (id: string, type: ShopItemType) => {
    switch (type) {
      case 'mascot': return ownedMascots.includes(id);
      case 'sound': return ownedSounds.includes(id);
      case 'title': return ownedTitles.includes(id);
      case 'ringColor': return ownedRingColors.includes(id);
      default: return false;
    }
  };

  const checkActive = (id: string, type: ShopItemType) => {
    switch (type) {
      case 'mascot': return activeMascot === id;
      case 'sound': return activeSound === id;
      case 'title': return activeTitle === id;
      case 'ringColor': return activeRingColor === id;
      default: return false;
    }
  };

  const renderCategory = (type: ShopItemType, items: typeof SHOP_ITEMS['mascot']) => (
    <View className="mb-8" key={type}>
      <Text className="text-lg font-bold text-foreground mb-4">{CATEGORY_TITLES[type]}</Text>
      
      {items.map((item) => {
        const isOwned = checkOwnership(item.id, type);
        const isActive = checkActive(item.id, type);

        return (
          <View key={item.id} className="flex-row justify-between items-center bg-secondary p-4 rounded-2xl mb-3">
            <View className="flex-row items-center">
              
              {/* YENİ: Sadece Maskotlar için Listede Küçük Animasyon Önizlemesi */}
              {type === 'mascot' && (
                <View className="w-14 h-14 bg-background rounded-xl mr-4 items-center justify-center overflow-hidden border border-border">
                  <LottieView
                    source={MASCOT_ANIMATIONS[item.id]}
                    autoPlay
                    loop
                    style={{ width: '100%', height: '100%' }} // Kutuya tam sığması için biraz büyütüldü
                    resizeMode="cover"
                  />
                </View>
              )}

              <View>
                <Text className="text-base font-semibold text-foreground">{item.name}</Text>
                {!isOwned ? (
                  <Text className="text-sm font-medium text-yellow-500 mt-1">{item.cost} Coin</Text>
                ) : null}
              </View>
            </View>

            {!isOwned ? (
              <TouchableOpacity 
                onPress={() => handleOpenAlert(item.id, item.cost, type, item.name)}
                className="flex-row items-center bg-primary px-4 py-2 rounded-xl"
              >
                <Text className="text-secondary font-bold">Elde Et</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity 
                onPress={() => equipItem(item.id, type)}
                disabled={isActive}
                className={`flex-row items-center px-4 py-2 rounded-xl ${isActive ? 'bg-green-500/20' : 'bg-primary'}`}
              >
                {isActive ? <Check size={16} color="#22c55e" /> : null}
                <Text className={`font-bold ml-1 ${isActive ? 'text-green-500' : 'text-primary-foreground'}`}>
                  {isActive ? 'Kullanımda' : 'Kullan'}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        );
      })}
    </View>
  );

  return (
    <>
      <ScrollView className="flex-1 bg-background p-6">
        <View className="flex-row justify-between items-center mb-8 mt-6">
          <Text className="text-3xl font-black text-foreground">Mağaza</Text>
          <View className="bg-secondary px-4 py-2 rounded-full flex-row items-center">
            <Coins size={20} color="#eab308" />
            <Text className="ml-2 text-lg font-extrabold text-primary">{coins}</Text>
          </View>
        </View>

        {renderCategory('mascot', SHOP_ITEMS.mascot)}
        {renderCategory('title', SHOP_ITEMS.title)}
        {renderCategory('ringColor', SHOP_ITEMS.ringColor)}
        {renderCategory('sound', SHOP_ITEMS.sound)}
        
        <View className="h-10" />
      </ScrollView>

      {/* MERKEZİ ALERT DIALOG'LAR (60 FPS) */}
      <AnimatePresence>
        
        {/* 1. ONAY POPUP'I */}
        {isConfirmationOpen && selectedItem && (
          <MotiView
            key="modal-overlay-confirmation"
            from={{ opacity: 0, zIndex: -10 }}
            animate={{ opacity: 1, zIndex: 50 }}
            exit={{ opacity: 0, zIndex: -10 }}
            transition={{ type: 'timing', duration: 200 }}
            pointerEvents={isConfirmationOpen ? 'auto' : 'none'}
            className="absolute top-0 bottom-0 left-0 right-0 bg-black/70 items-center justify-center px-6"
          >
            <MotiView
              from={{ opacity: 0, scale: 0.8, translateY: 20 }}
              animate={{ opacity: 1, scale: 1, translateY: 0 }}
              exit={{ opacity: 0, scale: 0.2, translateY: 20 }}
              transition={{ type: 'timing', duration: 200 }}
              className="bg-secondary w-full p-6 rounded-3xl items-center border border-border shadow-xl"
            >
              
              {/* YENİ: Popup'ın içinde büyük animasyon önizlemesi */}
              {selectedItem.type === 'mascot' && (
                <View className="w-32 h-32 mb-4 bg-background rounded-2xl items-center justify-center overflow-hidden border border-border">
                  <LottieView
                    source={MASCOT_ANIMATIONS[selectedItem.id]}
                    autoPlay
                    loop
                    style={{ width: '150%', height: '150%' }}
                    resizeMode="cover"
                  />
                </View>
              )}

              <Text className="text-2xl font-black text-foreground mb-2">Satın Alma Onayı</Text>
              
              <Text className="text-base text-muted-foreground text-center mb-8 px-2">
                <Text className="font-bold text-foreground">{selectedItem.name}</Text> eşyasını <Text className="font-bold text-yellow-500">{selectedItem.cost} Coin</Text> karşılığında almak istiyor musun?
              </Text>

              {/* Butonlar */}
              <View className="flex-row w-full justify-between gap-4">
                <TouchableOpacity 
                  onPress={() => setIsConfirmationOpen(false)}
                  className="flex-1 bg-background py-3 rounded-xl items-center border border-border"
                >
                  <Text className="text-foreground font-bold">İptal</Text>
                </TouchableOpacity>

                <TouchableOpacity 
                  onPress={executeBuy}
                  className="flex-1 bg-primary py-3 rounded-xl items-center"
                >
                  <Text className="text-secondary font-bold text-base">Satın Al</Text>
                </TouchableOpacity>
              </View>
            </MotiView>
          </MotiView>
        )}

        {/* 2. GERİ BİLDİRİM POPUP'LARI (BAŞARI/HATA) */}
        {isFeedbackOpen && feedbackStatus && (
          <MotiView
            key="modal-overlay-feedback"
            from={{ opacity: 0, zIndex: -10 }}
            animate={{ opacity: 1, zIndex: 50 }}
            exit={{ opacity: 0, zIndex: -10 }}
            transition={{ type: 'timing', duration: 200 }}
            pointerEvents={isFeedbackOpen ? 'auto' : 'none'}
            className="absolute top-0 bottom-0 left-0 right-0 bg-black/70 items-center justify-center px-6"
          >
            <MotiView
              from={{ opacity: 0, scale: 0.8, translateY: 20 }}
              animate={{ opacity: 1, scale: 1, translateY: 0 }}
              exit={{ opacity: 0, scale: 0.8, translateY: 20 }}
              transition={{ type: 'timing', duration: 200 }}
              className="bg-secondary w-full p-6 rounded-3xl items-center border border-border shadow-xl"
            >
              {feedbackStatus === 'success' ? (
                <>
                  <CheckCircle size={64} color="#22c55e" strokeWidth={1.5} style={{marginBottom: 24}} />
                  <Text className="text-3xl font-extrabold text-foreground mb-3">Tebrikler!</Text>
                  <Text className="text-base text-muted-foreground text-center mb-8 px-4">
                    Eşya başarıyla envanterine eklendi. Ana sayfadan kullanabilirsin.
                  </Text>
                  <TouchableOpacity onPress={closeFeedback} className="bg-primary w-full py-3.5 rounded-2xl items-center">
                    <Text className="text-secondary font-bold text-lg">Harika!</Text>
                  </TouchableOpacity>
                </>
              ) : (
                <>
                  <XCircle size={64} color="#ef4444" strokeWidth={1.5} style={{marginBottom: 24}} />
                  <Text className="text-3xl font-extrabold text-foreground mb-3">Hata!</Text>
                  <Text className="text-base text-muted-foreground text-center mb-8 px-4">
                    Yeterli coinin bulunmuyor. Daha fazla odaklanıp coin kazanmalısın!
                  </Text>
                  <TouchableOpacity onPress={closeFeedback} className="bg-destructive w-full py-3.5 rounded-2xl items-center">
                    <Text className="text-destructive-foreground font-bold text-lg">Tamam</Text>
                  </TouchableOpacity>
                </>
              )}
            </MotiView>
          </MotiView>
        )}

      </AnimatePresence>
    </>
  );
}