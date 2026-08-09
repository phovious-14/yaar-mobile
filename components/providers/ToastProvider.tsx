import { CheckCircle2, Info, XCircle } from 'lucide-react-native';
import React, { createContext, useCallback, useContext, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInUp, FadeOutUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type ToastType = 'success' | 'error' | 'info';

interface ToastOptions {
    message: string;
    type?: ToastType;
    duration?: number;
}

interface ToastContextType {
    showToast: (options: ToastOptions) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const useToast = () => {
    const context = useContext(ToastContext);
    if (!context) throw new Error('useToast must be used within a ToastProvider');
    return context;
};

// Global reference for access outside of React
let showToastGlobal: (options: ToastOptions) => void = () => {
    console.warn('ToastProvider not initialized');
};

export const toast = {
    show: (options: ToastOptions) => showToastGlobal(options),
    success: (message: string) => showToastGlobal({ message, type: 'success' }),
    error: (message: string) => showToastGlobal({ message, type: 'error' }),
    info: (message: string) => showToastGlobal({ message, type: 'info' }),
};

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [visible, setVisible] = useState(false);
    const [options, setOptions] = useState<ToastOptions>({ message: '', type: 'info' });
    const insets = useSafeAreaInsets();

    const showToast = useCallback(({ message, type = 'info', duration = 3000 }: ToastOptions) => {
        setOptions({ message, type, duration });
        setVisible(true);

        const timer = setTimeout(() => {
            setVisible(false);
        }, duration);

        return () => clearTimeout(timer);
    }, []);

    // Set the global reference
    showToastGlobal = showToast;

    return (
        <ToastContext.Provider value={{ showToast }}>
            {children}
            {visible && (
                <Animated.View
                    entering={FadeInUp.springify().damping(15)}
                    exiting={FadeOutUp}
                    style={[styles.container, { top: insets.top + 10 }]}
                >
                        <View style={styles.toast}>
                        <View style={styles.content}>
                            <ToastIcon type={options.type || 'info'} />
                            <Text style={styles.text}>{options.message}</Text>
                        </View>
                    </View>
                </Animated.View>
            )}
        </ToastContext.Provider>
    );
};

const ToastIcon = ({ type }: { type: ToastType }) => {
    const color = type === 'success' ? '#15803D' : type === 'error' ? '#C62828' : '#1565C0';
    if (type === 'success') return <CheckCircle2 size={20} color={color} strokeWidth={2.5} />;
    if (type === 'error') return <XCircle size={20} color={color} strokeWidth={2.5} />;
    return <Info size={20} color={color} strokeWidth={2.5} />;
};

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        left: 20,
        right: 20,
        zIndex: 9999,
        alignItems: 'center',
    },
    toast: {
        backgroundColor: '#fff',
        borderRadius: 8,
        width: 'auto',
        minWidth: 200,
        maxWidth: '90%',
        paddingHorizontal: 4,
        borderWidth: 1,
        borderColor: '#E1E4E8',
    },
    content: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 16,
        gap: 12,
    },
    text: {
        fontFamily: 'System', fontWeight: '700',
        color: '#111',
        fontSize: 13,
        letterSpacing: 0.3,
    }
});

