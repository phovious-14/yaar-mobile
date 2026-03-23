import React, { useEffect, useRef } from 'react';
import { View, Text, Animated, Easing, Dimensions } from 'react-native';

const { width } = Dimensions.get('window');

const TICKER_MESSAGES = [
  "Rahul earned ₹450 completing a drop in Mumbai",
  "Priya earned ₹720 completing a drop in Bangalore",
  "Ankit earned ₹300 completing a drop in Ahmedabad",
  "Sneha earned ₹550 completing a drop in Pune",
  "Vikram earned ₹1200 completing a drop in Hyderabad",
  "Suresh earned ₹250 completing a drop in Chennai",
  "Deepika earned ₹800 completing a drop in Kolkata",
];

export const Ticker = () => {
  const [contentWidth, setContentWidth] = React.useState(0);
  const scrollX = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (contentWidth > 0) {
      const startAnimation = () => {
        scrollX.setValue(0);
        Animated.timing(scrollX, {
          toValue: -contentWidth,
          duration: contentWidth * 50,
          easing: Easing.linear,
          useNativeDriver: true,
        }).start(() => startAnimation());
      };
      startAnimation();
    }
  }, [contentWidth, scrollX]);

  const renderContent = (isDuplicate = false) => (
    <View 
      style={{ flexDirection: 'row', alignItems: 'center' }} 
      onLayout={isDuplicate ? undefined : (e) => setContentWidth(e.nativeEvent.layout.width)}
    >
      {TICKER_MESSAGES.map((msg, index) => (
        <View key={isDuplicate ? `dup-${index}` : index} style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Text 
            style={{ 
              color: '#000', 
              fontFamily: 'SpaceGrotesk-Bold', 
              fontSize: 12, 
              paddingHorizontal: 32,
              textTransform: 'uppercase',
              letterSpacing: 1
            }}
          >
            {msg} ★ [LIVE_UPDATE]
          </Text>
          <View style={{ width: 8, height: 8, backgroundColor: '#FF5733', transform: [{ rotate: '45deg' }] }} />
        </View>
      ))}
    </View>
  );

  return (
    <View style={{ 
      height: 40, 
      backgroundColor: '#fff', 
      justifyContent: 'center', 
      overflow: 'hidden', 
      borderBottomWidth: 1, 
      borderBottomColor: '#000',
      borderTopWidth: 1,
      borderTopColor: '#000',
      marginBottom: 10
    }}>
      <Animated.View style={{ flexDirection: 'row', transform: [{ translateX: scrollX }] }}>
        {renderContent()}
        {contentWidth > 0 && renderContent(true)}
      </Animated.View>
    </View>
  );
};
