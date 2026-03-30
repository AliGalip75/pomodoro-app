import * as React from 'react';
import { View, TouchableOpacity } from 'react-native';
import { Text } from '@/components/ui/text';
import { MotiView } from 'moti';
import Rive from 'rive-react-native';
import { Coins, Zap } from 'lucide-react-native';

// Başarı ekranında gösterilecek motivasyon cümlelerinden biri rastgele seçilir
const MOTIVATIONAL_QUOTES = [
  'Harika iş çıkardın! 🔥',
  'Odağın keskin kılıcın! ⚔️',
  'Bir adım daha ileri! 🚀',
  'Bu momentumu koru! 💪',
  'Konsantrasyonun efsanevi seviyede! 🧠',
];

interface SuccessOverlayProps {
  earnedXP: number;
  earnedCoins: number;
  totalXP: number;
  level: number;
  onContinue: () => void;
}

export default function SuccessOverlay({
  earnedXP,
  earnedCoins,
  totalXP,
  level,
  onContinue,
}: SuccessOverlayProps) {
  // Rastgele motivasyon cümlesi - bileşen her açıldığında değişir
  const quote = React.useMemo(
    () => MOTIVATIONAL_QUOTES[Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length)],
    []
  );

  return (
    // Tam ekran arka plan overlay
    <MotiView
      from={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ type: 'timing', duration: 400 }}
      style={{
        position: 'absolute',
        top: 0, left: 0, right: 0, bottom: 0,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(0,0,0,0.85)',
        paddingHorizontal: 32,
        zIndex: 50,
      }}
    >
      {/* Hareketli Rive İkonu */}
      <MotiView
        from={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 120, damping: 10, delay: 100 }}
        style={{ width: 120, height: 120, marginBottom: 8 }}
      >
        <Rive
          resourceName="icons"
          artboardName="04_Blink"
          autoplay={true}
          style={{ flex: 1 }}
        />
      </MotiView>

      {/* Başarı başlığı */}
      <MotiView
        from={{ translateY: 20, opacity: 0 }}
        animate={{ translateY: 0, opacity: 1 }}
        transition={{ type: 'timing', duration: 500, delay: 200 }}
      >
        <Text
          style={{
            fontSize: 28,
            fontWeight: '900',
            color: '#ffffff',
            textAlign: 'center',
            marginBottom: 8,
          }}
        >
          Seans Tamamlandı!
        </Text>
        <Text
          style={{
            fontSize: 16,
            color: '#a3a3a3',
            textAlign: 'center',
            marginBottom: 32,
          }}
        >
          {quote}
        </Text>
      </MotiView>

      {/* Ödül Kartları */}
      <MotiView
        from={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 150, damping: 12, delay: 350 }}
        style={{ flexDirection: 'row', gap: 16, marginBottom: 40 }}
      >
        {/* XP Kartı */}
        <View
          style={{
            flex: 1,
            backgroundColor: '#1c1c1e',
            borderRadius: 16,
            borderWidth: 1,
            borderColor: '#2a2a2a',
            paddingVertical: 20,
            paddingHorizontal: 16,
            alignItems: 'center',
            gap: 6,
          }}
        >
          <Zap size={24} color="#a78bfa" />
          <Text style={{ fontSize: 26, fontWeight: '900', color: '#a78bfa' }}>
            +{earnedXP}
          </Text>
          <Text style={{ fontSize: 13, color: '#6b7280' }}>Deneyim Puanı</Text>
        </View>

        {/* Coin Kartı */}
        <View
          style={{
            flex: 1,
            backgroundColor: '#1c1c1e',
            borderRadius: 16,
            borderWidth: 1,
            borderColor: '#2a2a2a',
            paddingVertical: 20,
            paddingHorizontal: 16,
            alignItems: 'center',
            gap: 6,
          }}
        >
          <Coins size={24} color="#fbbf24" />
          <Text style={{ fontSize: 26, fontWeight: '900', color: '#fbbf24' }}>
            +{earnedCoins}
          </Text>
          <Text style={{ fontSize: 13, color: '#6b7280' }}>Altın</Text>
        </View>
      </MotiView>

      {/* Toplam XP / Level bilgisi */}
      <MotiView
        from={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ type: 'timing', duration: 500, delay: 500 }}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 8,
          marginBottom: 40,
          backgroundColor: '#1c1c1e',
          paddingVertical: 10,
          paddingHorizontal: 20,
          borderRadius: 32,
          borderWidth: 1,
          borderColor: '#2a2a2a',
        }}
      >
        <Text style={{ fontSize: 14, color: '#6b7280' }}>Seviye {level}</Text>
        <Text style={{ fontSize: 14, color: '#374151' }}>•</Text>
        <Text style={{ fontSize: 14, color: '#9ca3af' }}>{totalXP} XP</Text>
      </MotiView>

      {/* Devam Et Butonu */}
      <MotiView
        from={{ translateY: 20, opacity: 0 }}
        animate={{ translateY: 0, opacity: 1 }}
        transition={{ type: 'timing', duration: 400, delay: 600 }}
        style={{ width: '100%' }}
      >
        <TouchableOpacity
          onPress={onContinue}
          style={{
            backgroundColor: '#ffffff',
            borderRadius: 14,
            paddingVertical: 16,
            alignItems: 'center',
          }}
          activeOpacity={0.85}
        >
          <Text style={{ fontSize: 16, fontWeight: '800', color: '#000000' }}>
            Devam Et →
          </Text>
        </TouchableOpacity>
      </MotiView>
    </MotiView>
  );
}
