import * as Haptics from 'expo-haptics';
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';

interface RoleSelectorProps {
    hubRole: 'host' | 'seeker';
    onRoleChange: (role: 'host' | 'seeker') => void;
}

export function RoleSelector({ hubRole, onRoleChange }: RoleSelectorProps) {

    const handleRoleSwitch = (role: 'host' | 'seeker') => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onRoleChange(role);
    };

    return (
        <View style={{ flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 16, padding: 4, borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)' }}>
            <TouchableOpacity onPress={() => handleRoleSwitch('host')} style={{ flex: 1, paddingVertical: 10, borderRadius: 12, alignItems: 'center', backgroundColor: hubRole === 'host' ? '#FF5733' : 'transparent' }}>
                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', fontSize: 12, color: hubRole === 'host' ? '#000' : '#666', textTransform: 'uppercase', letterSpacing: 1 }}>Host Actions</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => handleRoleSwitch('seeker')} style={{ flex: 1, paddingVertical: 10, borderRadius: 12, alignItems: 'center', backgroundColor: hubRole === 'seeker' ? '#C1FF72' : 'transparent' }}>
                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', fontSize: 12, color: hubRole === 'seeker' ? '#000' : '#666', textTransform: 'uppercase', letterSpacing: 1 }}>Seeker Missions</Text>
            </TouchableOpacity>
        </View>
    );
}
