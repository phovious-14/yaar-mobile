import React, { createContext, useCallback, useContext, useState } from 'react';
import { StyleSheet } from 'react-native';
import { Portal, Snackbar } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Theme from '../../constants/Theme';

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
    }, []);

    // Set the global reference
    showToastGlobal = showToast;

    return (
        <ToastContext.Provider value={{ showToast }}>
            {children}
            <Portal>
                <Snackbar
                    visible={visible}
                    onDismiss={() => setVisible(false)}
                    duration={options.duration}
                    elevation={3}
                    wrapperStyle={[styles.container, { top: insets.top + 10 }]}
                    style={[styles.toast, { backgroundColor: toastColor(options.type || 'info') }]}
                    theme={{ colors: { inverseSurface: toastColor(options.type || 'info'), inverseOnSurface: '#FFFFFF' } }}
                >
                    {options.message}
                </Snackbar>
            </Portal>
        </ToastContext.Provider>
    );
};

const toastColor = (type: ToastType) => type === 'success' ? Theme.colors.success : type === 'error' ? Theme.colors.danger : Theme.colors.info;

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: undefined,
        zIndex: 9999,
        alignItems: 'center',
    },
    toast: {
        borderRadius: 8,
        minHeight: 52,
        width: '90%',
        maxWidth: 420,
        marginHorizontal: 0,
    }
});

