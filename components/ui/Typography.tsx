import { forwardRef } from 'react';
import {
    StyleSheet,
    Text as NativeText,
    TextInput as NativeTextInput,
    type TextInputProps,
    type TextProps,
} from 'react-native';

import { spaceGroteskFont } from '../../constants/Typography';

export const Text = forwardRef<NativeText, TextProps>(function Text({ style, ...props }, ref) {
    const weight = StyleSheet.flatten(style)?.fontWeight;
    return <NativeText ref={ref} {...props} style={[style, { fontFamily: spaceGroteskFont(weight), fontWeight: 'normal' }]} />;
});

export const TextInput = forwardRef<NativeTextInput, TextInputProps>(function TextInput({ style, ...props }, ref) {
    const weight = StyleSheet.flatten(style)?.fontWeight;
    return <NativeTextInput ref={ref} {...props} style={[style, { fontFamily: spaceGroteskFont(weight), fontWeight: 'normal' }]} />;
});
