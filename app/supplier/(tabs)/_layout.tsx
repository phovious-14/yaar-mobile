import { Tabs } from 'expo-router';
import { Bell, BookOpen, Home, PackageSearch, Settings } from 'lucide-react-native';
import { View } from 'react-native';
import { ProfessionalTabBar } from '../../../components/ui/ProfessionalTabBar';
import Theme from '../../../constants/Theme';

export default function SupplierTabs() {
    return <View style={{ flex: 1 }}><Tabs tabBar={props => <ProfessionalTabBar {...props} />} screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: Theme.colors.background } }}>
        <Tabs.Screen name="index" options={{ title: 'Desk', tabBarIcon: ({ color, size }) => <Home size={size} color={color} /> }} />
        <Tabs.Screen name="leads" options={{ title: 'Leads', tabBarIcon: ({ color, size }) => <PackageSearch size={size} color={color} /> }} />
        <Tabs.Screen name="catalog" options={{ title: 'Catalog', tabBarIcon: ({ color, size }) => <BookOpen size={size} color={color} /> }} />
        <Tabs.Screen name="inbox" options={{ title: 'Activity', tabBarIcon: ({ color, size }) => <Bell size={size} color={color} /> }} />
        <Tabs.Screen name="account" options={{ title: 'Account', tabBarIcon: ({ color, size }) => <Settings size={size} color={color} /> }} />
        <Tabs.Screen name="earnings" options={{ href: null }} />
    </Tabs></View>;
}
