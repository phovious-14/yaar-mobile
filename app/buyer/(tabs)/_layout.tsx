import { Tabs } from 'expo-router';
import { Bell, Home, ListTodo, Settings } from 'lucide-react-native';
import { View } from 'react-native';
import { ProfessionalTabBar } from '../../../components/ui/ProfessionalTabBar';
import Theme from '../../../constants/Theme';

export default function BuyerTabs() {
    return <View style={{ flex: 1 }}><Tabs tabBar={props => <ProfessionalTabBar {...props} />} screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: Theme.colors.background } }}>
        <Tabs.Screen name="index" options={{ title: 'Desk', tabBarIcon: ({ color, size }) => <Home size={size} color={color} /> }} />
        <Tabs.Screen name="requests" options={{ title: 'Requests', tabBarIcon: ({ color, size }) => <ListTodo size={size} color={color} /> }} />
        <Tabs.Screen name="inbox" options={{ title: 'Activity', tabBarIcon: ({ color, size }) => <Bell size={size} color={color} /> }} />
        <Tabs.Screen name="account" options={{ title: 'Account', tabBarIcon: ({ color, size }) => <Settings size={size} color={color} /> }} />
        <Tabs.Screen name="new" options={{ href: null }} />
    </Tabs></View>;
}
