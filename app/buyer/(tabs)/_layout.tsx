import { Tabs } from 'expo-router';
import { Home, ListTodo, PlusSquare, Settings } from 'lucide-react-native';
import { View } from 'react-native';
import { ProfessionalTabBar } from '../../../components/ui/ProfessionalTabBar';
import Theme from '../../../constants/Theme';

export default function BuyerTabs() {
    return <View style={{ flex: 1 }}><Tabs tabBar={props => <ProfessionalTabBar {...props} />} screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: Theme.colors.background } }}>
        <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: ({ color, size }) => <Home size={size} color={color} /> }} />
        <Tabs.Screen name="requests" options={{ title: 'Requests', tabBarIcon: ({ color, size }) => <ListTodo size={size} color={color} /> }} />
        <Tabs.Screen name="new" options={{ title: 'New', tabBarIcon: ({ color, size }) => <PlusSquare size={size} color={color} /> }} />
        <Tabs.Screen name="account" options={{ title: 'Account', tabBarIcon: ({ color, size }) => <Settings size={size} color={color} /> }} />
    </Tabs></View>;
}
