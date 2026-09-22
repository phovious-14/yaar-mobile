import { StatusBar } from 'expo-status-bar';
import React from 'react';
import {
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    ScrollViewProps,
    StyleProp,
    View,
    ViewStyle,
} from 'react-native';
import { Edge, SafeAreaView } from 'react-native-safe-area-context';

import Theme from '../../constants/Theme';
import { MotionView } from '../ui/Motion';
import { Screen } from './DesignSystem';

type FrameProps = {
    children: React.ReactNode;
    edges?: Edge[];
    style?: StyleProp<ViewStyle>;
};

function TemplateFrame({ children, edges = ['top'], style }: FrameProps) {
    return (
        <Screen>
            <StatusBar style="dark" />
            <SafeAreaView edges={edges} style={[styles.flex, style]}>{children}</SafeAreaView>
        </Screen>
    );
}

// Six templates cover every route while routes remain separate for deep links and navigation state.
export function LaunchTemplate({ children }: { children: React.ReactNode }) {
    return <Screen><MotionView style={styles.center}>{children}</MotionView></Screen>;
}

export function OnboardingTemplate({ children }: FrameProps) {
    return <TemplateFrame edges={['top', 'bottom']}><MotionView style={styles.flex}>{children}</MotionView></TemplateFrame>;
}

export function AuthTemplate({ children }: FrameProps) {
    return <TemplateFrame edges={['top', 'bottom']}><KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.flex}>{children}</KeyboardAvoidingView></TemplateFrame>;
}

export function WorkspaceTemplate({ header, children }: { header?: React.ReactNode; children: React.ReactNode }) {
    return <TemplateFrame>{header}<MotionView style={styles.flex}>{children}</MotionView></TemplateFrame>;
}

export function ConversationTemplate({
    header,
    children,
    footer,
    edges = ['top', 'bottom'],
    keyboardAware = false,
    contentContainerStyle,
    ...scrollProps
}: ScrollViewProps & {
    header: React.ReactNode;
    footer?: React.ReactNode;
    edges?: Edge[];
    keyboardAware?: boolean;
}) {
    const conversation = (
        <View style={styles.flex}>
            {header}
            <ScrollView
                style={styles.flex}
                keyboardDismissMode="on-drag"
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={contentContainerStyle}
                {...scrollProps}
            >
                {children}
            </ScrollView>
            {footer}
        </View>
    );

    return (
        <TemplateFrame edges={edges}>
            {keyboardAware && Platform.OS === 'ios' ? (
                <KeyboardAvoidingView behavior="padding" style={styles.flex}>
                    {conversation}
                </KeyboardAvoidingView>
            ) : conversation}
        </TemplateFrame>
    );
}

export function SettingsTemplate({ header, children }: { header?: React.ReactNode; children: React.ReactNode }) {
    return <TemplateFrame edges={['top', 'bottom']}>{header}<MotionView style={styles.flex}>{children}</MotionView></TemplateFrame>;
}

const styles = {
    flex: { flex: 1 } as ViewStyle,
    center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: Theme.colors.background } as ViewStyle,
};
