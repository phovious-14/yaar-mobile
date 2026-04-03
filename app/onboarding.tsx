import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { MapPin, Zap } from 'lucide-react-native';
import { useRef, useState } from 'react';
import {
  Dimensions,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
  ViewToken,
} from 'react-native';

const ONBOARDING_KEY = '@yaar_has_seen_onboarding';
const { width } = Dimensions.get('window');

const SLIDES = [
  {
    id: '1',
    Icon: MapPin,
    headline: 'Your city,\non demand.',
    sub: 'Yaar is a reverse-bounty marketplace — drop your needs on the map and let nearby people and shops race to fulfil them.',
  },
  {
    id: '2',
    Icon: Zap,
    headline: 'Post a Drop.\nGet matched.',
    sub: 'Describe what you need in plain words. Our AI routes it to the right seekers and businesses within 5 km — instantly.',
  },
];

export default function Onboarding() {
  const router = useRouter();
  const flatListRef = useRef<FlatList>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const finish = async () => {
    await AsyncStorage.setItem(ONBOARDING_KEY, 'true');
    router.replace('/(tabs)');
  };

  const goNext = () => {
    flatListRef.current?.scrollToIndex({ index: 1, animated: true });
  };

  const onViewableItemsChanged = useRef(
    ({ viewableItems }: { viewableItems: ViewToken[] }) => {
      if (viewableItems.length > 0 && viewableItems[0].index !== null) {
        setActiveIndex(viewableItems[0].index);
      }
    }
  ).current;

  return (
    <View style={styles.container}>
      <FlatList
        ref={flatListRef}
        data={SLIDES}
        keyExtractor={item => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={{ itemVisiblePercentThreshold: 50 }}
        renderItem={({ item }) => (
          <View style={styles.slide}>
            <View style={styles.iconWrapper}>
              <item.Icon size={72} color="#FF5733" strokeWidth={1.5} />
            </View>
            <Text style={styles.headline}>{item.headline}</Text>
            <Text style={styles.sub}>{item.sub}</Text>
          </View>
        )}
      />

      {/* Dot indicators */}
      <View style={styles.dots}>
        {SLIDES.map((_, i) => (
          <View
            key={i}
            style={[styles.dot, i === activeIndex && styles.dotActive]}
          />
        ))}
      </View>

      {/* Action buttons */}
      <View style={styles.footer}>
        {activeIndex === 0 ? (
          <>
            <Pressable style={styles.btnOutline} onPress={goNext}>
              <Text style={styles.btnOutlineText}>Next →</Text>
            </Pressable>
            <Pressable onPress={finish}>
              <Text style={styles.skipText}>Skip</Text>
            </Pressable>
          </>
        ) : (
          <Pressable style={styles.btnFilled} onPress={finish}>
            <Text style={styles.btnFilledText}>Get Started</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  slide: {
    width,
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 36,
    paddingBottom: 160,
  },
  iconWrapper: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255, 87, 51, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 40,
  },
  headline: {
    fontFamily: 'Syne-ExtraBold',
    fontSize: 34,
    color: '#FFFFFF',
    textAlign: 'center',
    lineHeight: 42,
    marginBottom: 20,
  },
  sub: {
    fontFamily: 'Outfit-Regular',
    fontSize: 16,
    color: 'rgba(255,255,255,0.65)',
    textAlign: 'center',
    lineHeight: 26,
  },
  dots: {
    position: 'absolute',
    bottom: 140,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  dotActive: {
    backgroundColor: '#FF5733',
    width: 24,
  },
  footer: {
    position: 'absolute',
    bottom: 52,
    left: 36,
    right: 36,
    alignItems: 'center',
    gap: 16,
  },
  btnOutline: {
    width: '100%',
    height: 54,
    borderRadius: 0,
    borderWidth: 1,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnOutlineText: {
    fontFamily: 'Syne-Bold',
    fontSize: 16,
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  btnFilled: {
    width: '100%',
    height: 54,
    borderRadius: 0,
    backgroundColor: '#FF5733',
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnFilledText: {
    fontFamily: 'Syne-Bold',
    fontSize: 16,
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  skipText: {
    fontFamily: 'Outfit-Regular',
    fontSize: 14,
    color: 'rgba(255,255,255,0.45)',
    letterSpacing: 0.3,
  },
});
