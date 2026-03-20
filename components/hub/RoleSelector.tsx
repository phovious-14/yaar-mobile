import * as Haptics from 'expo-haptics';
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import Theme from '../../constants/Theme';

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
        <View style={{ flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: Theme.radius.lg, padding: Theme.spacing[1], borderWidth: 1, borderColor: Theme.colors.border.subtle }}>
            <TouchableOpacity 
                onPress={() => handleRoleSwitch('host')} 
                style={{ 
                    flex: 1, 
                    paddingVertical: Theme.spacing[2.5] || 10, 
                    borderRadius: Theme.radius.md, 
                    alignItems: 'center', 
                    backgroundColor: hubRole === 'host' ? Theme.colors.primary : 'transparent' 
                }}
            >
                <Text style={{ fontFamily: Theme.typography.fontFamily.spaceGroteskBold, fontSize: Theme.typography.fontSize.xs, color: hubRole === 'host' ? '#000' : Theme.colors.text.muted, textTransform: 'uppercase', letterSpacing: 1 }}>Host Actions</Text>
            </TouchableOpacity>
            <TouchableOpacity 
                onPress={() => handleRoleSwitch('seeker')} 
                style={{ 
                    flex: 1, 
                    paddingVertical: Theme.spacing[2.5] || 10, 
                    borderRadius: Theme.radius.md, 
                    alignItems: 'center', 
                    backgroundColor: hubRole === 'seeker' ? Theme.colors.primary : 'transparent' 
                }}
            >
                <Text style={{ fontFamily: Theme.typography.fontFamily.spaceGroteskBold, fontSize: Theme.typography.fontSize.xs, color: hubRole === 'seeker' ? '#000' : Theme.colors.text.muted, textTransform: 'uppercase', letterSpacing: 1 }}>Seeker Actions</Text>
            </TouchableOpacity>
        </View>
    );
}
