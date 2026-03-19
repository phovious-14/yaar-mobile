import React, { useEffect, useRef } from 'react';
import { View, Text, Animated, Easing, Dimensions } from 'react-native';

const { width } = Dimensions.get('window');

const TICKER_MESSAGES = [
  "Rahul earned ₹450 completing a drop in Mumbai",
  "Priya earned ₹720 completing a drop in Bangalore",
  "Ankit earned ₹300 completing a drop in Delhi",
  "Sneha earned ₹550 completing a drop in Pune",
  "Vikram earned ₹1200 completing a drop in Hyderabad",
  "Suresh earned ₹250 completing a drop in Chennai",
  "Deepika earned ₹800 completing a drop in Kolkata",
];

export const Ticker = () => {
  const scrollX = useRef(new Animated.Value(0)).current;
  
  // We double the messages to create a seamless loop
  const content = [...TICKER_MESSAGES, ...TICKER_MESSAGES].join('   •   ');

  useEffect(() => {
    const startAnimation = () => {
      scrollX.setValue(0);
      Animated.timing(scrollX, {
        toValue: -width, // Adjust this based on content width if possible, but -width is a safe start
        duration: 20000,
        easing: Easing.linear,
        useNativeDriver: true,
      }).start(() => startAnimation());
    };

    startAnimation();
  }, [scrollX]);

  return (
    <View style={{ height: 28, backgroundColor: '#FF5733', justifyContent: 'center', overflow: 'hidden' }}>
      <Animated.View style={{ flexDirection: 'row', transform: [{ translateX: scrollX }] }}>
        <Text 
          numberOfLines={1}
          style={{ 
            color: '#000', 
            fontFamily: 'SpaceGrotesk-Bold', 
            fontSize: 11, 
            paddingHorizontal: 10,
            whiteSpace: 'nowrap'
          } as any}
        >
          {content}
        </Text>
      </Animated.View>
    </View>
  );
};
