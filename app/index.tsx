import * as React from "react";
import { 
  View, 
  TouchableOpacity, 
  AppState, 
  type AppStateStatus, 
  TextInput, 
  Alert, 
  KeyboardAvoidingView, 
  Platform, 
  TouchableWithoutFeedback, 
  Keyboard 
} from "react-native";
import { Text } from "@/components/ui/text";
import { useTimerStore } from "../src/store/useTimerStore";
import { useStateStore } from "../src/store/useStateStore";
import { Button } from "@/components/ui/button";
import { Coins, Store } from "lucide-react-native";
import SuccessOverlay from "@/src/components/SuccessOverlay";
import LottieView from 'lottie-react-native';
import { useRouter } from 'expo-router';
import { useIsFocused } from '@react-navigation/native';
import Svg, { Circle } from 'react-native-svg';
import { useColorScheme } from 'nativewind';
import { RING_COLORS } from '@/lib/themes';

const MASCOT_ANIMATIONS = {
  'fire': require('@/src/assets/animations/fire.json'), 
  'cat-1': require('@/src/assets/animations/cat.json'),
  'cat-2': require('@/src/assets/animations/cat-2.json'),
  'cat-3': require('@/src/assets/animations/cat-3.json'),
  'loading-1': require('@/src/assets/animations/loading-1.json'),
  'loading-2': require('@/src/assets/animations/loading-2.json')
};

const MASCOT_STYLES = {
  'fire': { container: 'w-36 h-36 absolute -top-1', resizeMode: 'cover' as const },
  'cat-1': { container: 'w-40 h-40 absolute top-4', resizeMode: 'cover' as const },
  'cat-2': { container: 'w-40 h-40 absolute -top-2 left-10', resizeMode: 'cover' as const },
  'cat-3': { container: 'w-24 h-24 absolute top-10', resizeMode: 'cover' as const },
  'loading-1': { container: 'w-52 h-52 absolute -top-2', resizeMode: 'contain' as const },
  'loading-2': { container: 'w-32 h-32 absolute top-6', resizeMode: 'contain' as const },
};

// Updated preset options
const DURATION_OPTIONS = [15, 30, 45, 60];

const formatTime = (seconds: number) => {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
};

export default function IndexScreen() {
  const router = useRouter();
  const isFocused = useIsFocused();
  const {
    timeLeft,
    status: timerStatus,
    start,
    pause,
    resume,
    tick,
    reset,
    failSession,
    focusDuration,
    setFocusDuration,
    lastEarnedXP,
    lastEarnedCoins,
  } = useTimerStore();

  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const currentThemeColors = isDark ? RING_COLORS.dark : RING_COLORS.light;

  const { level, totalXP, coins, activeTitle, activeRingColor, activeMascot } = useStateStore();

  // State for custom time input
  const [customMinutes, setCustomMinutes] = React.useState("");

  const getRingColor = () => {
    if (timerStatus === 'failed') return '#ef4444'; 
    if (timerStatus === 'running' || timerStatus === 'paused') {
      return currentThemeColors[activeRingColor as keyof typeof currentThemeColors] || currentThemeColors['border-primary'];
    }
    return currentThemeColors['idle-track']; 
  };

  React.useEffect(() => {
    const interval = setInterval(() => {
      tick();
    }, 1000);
    return () => clearInterval(interval);
  }, [tick]);

  const inactiveTimestamp = React.useRef<number>(0);

  React.useEffect(() => {
    const handleAppStateChange = (nextAppState: AppStateStatus) => {
      const state = useTimerStore.getState();

      if (nextAppState === 'inactive') {
        inactiveTimestamp.current = Date.now();
      } 
      else if (nextAppState === 'background') {
        const timeDiff = inactiveTimestamp.current > 0 
          ? Date.now() - inactiveTimestamp.current 
          : 0;

        if (
          timeDiff >= 500 && 
          (state.status === 'running' || state.status === 'paused')
        ) {
          state.pauseAndPenalize();
        }
        inactiveTimestamp.current = 0;
      }
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);
    
    return () => {
      subscription.remove();
    };
  }, []);

  const handlePressAction = () => {
    if (timerStatus === 'idle') {
      // Prevent starting if duration is invalid (e.g. empty custom input)
      if (focusDuration <= 0) {
        Alert.alert("Invalid Time", "Please select or enter a valid duration.");
        return;
      }
      start(); 
    } else if (timerStatus === 'running') {
      pause(); 
    } else if (timerStatus === 'paused') {
      resume(); 
    } else {
      reset();
    }
  };

  const getButtonText = () => {
    switch (timerStatus) {
      case 'idle': return 'Odaklanmaya Başla';
      case 'running': return 'Duraklat';
      case 'paused': return 'Devam Et';
      case 'failed': return 'Pes Ettin - Yeniden Dene';
      default: return 'Başla';
    }
  };

  const size = 256; 
  const strokeWidth = 10; 
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI; 
  const progressRatio = timerStatus === 'idle' ? 1 : Math.max(0, timeLeft / focusDuration);
  const strokeDashoffset = circumference - (progressRatio * circumference);

  return (
    // YENİ: Klavye açıldığında ekranı yukarı iter
    <KeyboardAvoidingView 
      style={{ flex: 1 }} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {/* YENİ: Ekranda boş bir yere basınca klavyeyi kapatır */}
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View className="flex-1 items-center justify-center bg-background p-6">
          
          {/* Top Header */}
          <View className="absolute top-12 left-6 right-6 flex-row justify-between items-center z-10">
            <View className="flex-col">
              <Text className="text-xl font-bold text-foreground">Lv {level}</Text>
              <Text className="mt-1 text-sm text-muted-foreground">{totalXP} XP</Text>
              {activeTitle && <Text className="mt-1 text-xs font-bold text-yellow-500 uppercase tracking-widest">{activeTitle}</Text>}
            </View>

            <View className="flex-row items-center space-x-2">
              <View className="bg-secondary px-3 py-1 rounded-full flex-row items-center space-x-1">
                <Coins size={16} color="#eab308" />
                <Text className="ms-1 text-primary font-semibold">{coins}</Text>
              </View>
              <TouchableOpacity 
                onPress={() => router.push('/StoreScreen')} 
                className="bg-secondary p-2 ms-1 rounded-full"
              >
                <Store size={20} color={currentThemeColors['store-icon']} />
              </TouchableOpacity>
            </View>
          </View>
          
          {/* SVG Circular Timer */}
          <View className="w-64 h-64 mb-6 relative items-center justify-center">
            <View className="absolute inset-0 bg-secondary rounded-full" />

            <View className="absolute inset-0 items-center justify-center" style={{ transform: [{ rotate: '-90deg' }] }}>
              <Svg width={size} height={size}>
                <Circle
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  stroke={currentThemeColors['base-track']}
                  strokeWidth={strokeWidth}
                  fill="none"
                />
                <Circle
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  stroke={getRingColor()}
                  strokeWidth={strokeWidth}
                  fill="none"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                />
              </Svg>
            </View>

            <View className={MASCOT_STYLES[activeMascot as keyof typeof MASCOT_STYLES]?.container || 'w-32 h-32 absolute top-4'}>
              <LottieView
                source={MASCOT_ANIMATIONS[activeMascot as keyof typeof MASCOT_ANIMATIONS]}
                autoPlay={timerStatus === 'running' && isFocused}
                loop
                style={{ width: '100%', height: '100%' }}
                resizeMode={MASCOT_STYLES[activeMascot as keyof typeof MASCOT_STYLES]?.resizeMode || 'contain'}
              />
            </View>

            <Text className={`text-5xl font-black mt-20 ${timerStatus === 'running' ? 'text-primary' : 'text-foreground'}`}>
              {formatTime(timeLeft)}
            </Text>
          </View>

          {/* Duration Selector with Custom Input */}
          {timerStatus === 'idle' && (
            <View className="flex-row flex-wrap justify-center items-center gap-2 mb-6">
              
              {/* Preset Buttons */}
              {DURATION_OPTIONS.map((min) => {
                const isSelected = focusDuration === min * 60 && customMinutes === "";
                return (
                  <TouchableOpacity
                    key={min}
                    onPress={() => {
                      setFocusDuration(min);
                      setCustomMinutes(""); // Reset custom input when a preset is picked
                      Keyboard.dismiss(); // Hazır butona basınca klavyeyi kapat
                    }}
                    className={`py-2 px-5 rounded-full border-2 ${
                      isSelected
                        ? 'bg-foreground border-foreground'
                        : 'bg-transparent border-border'
                    }`}
                  >
                    <Text className={`text-sm font-bold ${
                      isSelected ? 'text-background' : 'text-muted-foreground'
                    }`}>{min}dk</Text>
                  </TouchableOpacity>
                );
              })}

              {/* Custom Time Input */}
              <View className={`flex-row items-center py-1 px-4 rounded-full border-2 ${
                customMinutes !== ""
                  ? 'bg-foreground border-foreground'
                  : 'bg-transparent border-border'
              }`}>
                <TextInput
                  value={customMinutes}
                  onChangeText={(text) => {
                    const numericText = text.replace(/[^0-9]/g, '');
                    setCustomMinutes(numericText);
                    
                    const mins = parseInt(numericText, 10);
                    if (!isNaN(mins) && mins > 0) {
                      setFocusDuration(mins);
                    } else {
                      setFocusDuration(0); 
                    }
                  }}
                  keyboardType="number-pad"
                  placeholder="Özel"
                  placeholderTextColor="#9ca3af"
                  maxLength={3}
                  className={`text-sm font-bold w-10 text-center ${
                    customMinutes !== "" ? 'text-background' : 'text-foreground'
                  }`}
                />
                <Text className={`text-sm font-bold ${
                  customMinutes !== "" ? 'text-background' : 'text-muted-foreground'
                }`}>dk</Text>
              </View>

            </View>
          )}

          <Button 
            onPress={() => {
              Keyboard.dismiss(); // Başlaya basınca klavyeyi kesin kapat
              handlePressAction();
            }}
            size="lg"
            variant={timerStatus === 'failed' ? 'destructive' : timerStatus === 'running' ? 'secondary' : 'default'}
          >
            <Text className="text-[16px] font-bold">
              {getButtonText()}
            </Text>
          </Button>

          {(timerStatus === 'paused' || timerStatus === 'failed') && (
            <TouchableOpacity onPress={reset} className="mt-4 py-2 px-6">
              <Text className="text-muted-foreground font-medium underline">Sıfırla</Text>
            </TouchableOpacity>
          )}

          {timerStatus === 'success' && (
            <SuccessOverlay
              earnedXP={lastEarnedXP}
              earnedCoins={lastEarnedCoins}
              totalXP={totalXP}
              level={level}
              onContinue={() => {
                reset();
              }}
            />
          )}
        </View>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
}