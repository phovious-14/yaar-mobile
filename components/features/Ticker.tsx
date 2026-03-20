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
          duration: contentWidth * 50, // Higher number = slower scroll
          easing: Easing.linear,
          useNativeDriver: true,
        }).start(() => startAnimation());
      };
      startAnimation();
    }
  }, [contentWidth, scrollX]);

  const renderContent = (isDuplicate = false) => (
    <View 
      style={{ flexDirection: 'row' }} 
      onLayout={isDuplicate ? undefined : (e) => setContentWidth(e.nativeEvent.layout.width)}
    >
      {TICKER_MESSAGES.map((msg, index) => (
        <Text 
          key={isDuplicate ? `dup-${index}` : index} 
          style={{ 
            color: '#000', 
            fontFamily: 'SpaceGrotesk-Bold', 
            fontSize: 11, 
            paddingHorizontal: 20
          }}
        >
          {msg} •
        </Text>
      ))}
    </View>
  );

  return (
    <View style={{ height: 28, backgroundColor: '#FF5733', justifyContent: 'center', overflow: 'hidden' }}>
      <Animated.View style={{ flexDirection: 'row', transform: [{ translateX: scrollX }] }}>
        {renderContent()}
        {contentWidth > 0 && renderContent(true)}
      </Animated.View>
    </View>
  );
};
