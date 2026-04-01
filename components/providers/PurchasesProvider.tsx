import React, { createContext, useContext, useEffect, useState } from 'react';
import { Platform } from 'react-native';
import Purchases, { CustomerInfo, LOG_LEVEL } from 'react-native-purchases';
import { useAuth } from './AuthProvider';

interface PurchasesContextType {
    isPro: boolean;
    customerInfo: CustomerInfo | null;
    isLoading: boolean;
    activeProductId: string | null;
    purchasePackage: (pack: any) => Promise<void>;
    restorePurchases: () => Promise<void>;
}

const PurchasesContext = createContext<PurchasesContextType | undefined>(undefined);

export const PurchasesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const { user } = useAuth();
    const [customerInfo, setCustomerInfo] = useState<CustomerInfo | null>(null);
    const [isPro, setIsPro] = useState(false);
    const [activeProductId, setActiveProductId] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    const updateInfo = (info: CustomerInfo) => {
        setCustomerInfo(info);
        
        const activeEntitlement = info.entitlements.active['Yaar Pro'];
        if (activeEntitlement) {
            setIsPro(true);
            setActiveProductId(activeEntitlement.productIdentifier);
            console.log("Subscription Active. Plan:", activeEntitlement.productIdentifier);
        } else {
            setIsPro(false);
            setActiveProductId(null);
        }
    };

    useEffect(() => {
        const setup = async () => {
            // temporarily disable RevenueCat initial rendering
            // setIsLoading(false);
            // return;

            // Avoid logic on Web as RevenueCat Paywalls/SDK have limited support or different setup there
            if (Platform.OS === 'web') {
                setIsLoading(false);
                return;
            }

            try {
                Purchases.setLogLevel(LOG_LEVEL.DEBUG);

                const isConfigured = await Purchases.isConfigured();
                if (!isConfigured) {
                    // test_wnRzxHkxRmZwjVInDBlRyhAMBmN is the test API key provided by the user
                    Purchases.configure({ apiKey: 'test_wnRzxHkxRmZwjVInDBlRyhAMBmN' });
                }

                // Identify user if logged in to sync across devices
                if (user?.id) {
                    const { customerInfo } = await Purchases.logIn(user!.id);
                    updateInfo(customerInfo);
                } else {
                    // Only log out if we are currently logged in with a different ID
                    // This helps reduce redundant network calls
                    const info = await Purchases.getCustomerInfo();
                    updateInfo(info);
                }
            } catch (e) {
                console.error("RevenueCat setup error:", e);
            } finally {
                setIsLoading(false);
            }
        };

        setup();

        // Listen for customer info updates (e.g. from background or other devices)
        const listener = (info: CustomerInfo) => {
            updateInfo(info);
        };
        Purchases.addCustomerInfoUpdateListener(listener);

        // Cleanup listener on unmount
        return () => {
            // Purchases.removeCustomerInfoUpdateListener(listener); // Usually handled by the SDK or not required if using listeners correctly
        };
    }, [user?.id]);

    const purchasePackage = async (pack: any) => {
        try {
            const { customerInfo } = await Purchases.purchasePackage(pack);
            updateInfo(customerInfo);
        } catch (e: any) {
            if (!e.userCancelled) {
                console.error("Purchase error:", e);
                throw e;
            }
        }
    };

    const restorePurchases = async () => {
        try {
            const info = await Purchases.restorePurchases();
            updateInfo(info);
        } catch (e) {
            console.error("Restore error:", e);
            throw e;
        }
    };

    return (
        <PurchasesContext.Provider value={{ isPro, customerInfo, isLoading, activeProductId, purchasePackage, restorePurchases }}>
            {children}
        </PurchasesContext.Provider>
    );
};

export const usePurchases = () => {
    const context = useContext(PurchasesContext);
    if (!context) {
        throw new Error('usePurchases must be used within a PurchasesProvider');
    }
    return context;
};
