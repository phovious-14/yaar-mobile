import * as Haptics from 'expo-haptics';
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import Theme from '../../constants/Theme';

interface RoleSelectorProps {
    hubRole: 'host' | 'seeker' | 'shop';
    onRoleChange: (role: 'host' | 'seeker' | 'shop') => void;
    isBusiness?: boolean;
}

export function RoleSelector({ hubRole, onRoleChange, isBusiness }: RoleSelectorProps) {

    const handleRoleSwitch = (role: 'host' | 'seeker' | 'shop') => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onRoleChange(role);
    };

    return (
        <View style={{ 
            flexDirection: 'row', 
            backgroundColor: '#F3F4F6', 
            borderRadius: 32, 
            padding: 4,
            marginBottom: 24
        }}>
            {/* Host Mode */}
            <View style={{ 
                flex: 1, 
                borderRadius: 28, 
                backgroundColor: hubRole === 'host' ? '#fff' : 'transparent',
                shadowColor: hubRole === 'host' ? '#000' : 'transparent', 
                shadowOffset: { width: 0, height: 4 }, 
                shadowOpacity: 0.1, 
                shadowRadius: 8, 
                elevation: hubRole === 'host' ? 4 : 0
            }}>
                <TouchableOpacity onPress={() => handleRoleSwitch('host')} activeOpacity={0.9} style={{ flex: 1, paddingVertical: 14, alignItems: 'center' }}>
                    <Text style={{ fontFamily: hubRole === 'host' ? 'Syne-Bold' : 'SpaceGrotesk-Bold', fontSize: 13, color: hubRole === 'host' ? '#111' : '#6B7280' }}>Host Mode</Text>
                </TouchableOpacity>
            </View>

            {/* Seeker Mode */}
            <View style={{ 
                flex: 1, 
                borderRadius: 28, 
                backgroundColor: hubRole === 'seeker' ? '#fff' : 'transparent',
                shadowColor: hubRole === 'seeker' ? '#000' : 'transparent', 
                shadowOffset: { width: 0, height: 4 }, 
                shadowOpacity: 0.1, 
                shadowRadius: 8, 
                elevation: hubRole === 'seeker' ? 4 : 0
            }}>
                <TouchableOpacity onPress={() => handleRoleSwitch('seeker')} activeOpacity={0.9} style={{ flex: 1, paddingVertical: 14, alignItems: 'center' }}>
                    <Text style={{ fontFamily: hubRole === 'seeker' ? 'Syne-Bold' : 'SpaceGrotesk-Bold', fontSize: 13, color: hubRole === 'seeker' ? '#111' : '#6B7280' }}>Seeker Mode</Text>
                </TouchableOpacity>
            </View>

            {/* Shop Mode (Conditional) */}
            {isBusiness && (
                <View style={{ 
                    flex: 1, 
                    borderRadius: 28, 
                    backgroundColor: hubRole === 'shop' ? '#fff' : 'transparent',
                    shadowColor: hubRole === 'shop' ? '#000' : 'transparent', 
                    shadowOffset: { width: 0, height: 4 }, 
                    shadowOpacity: 0.1, 
                    shadowRadius: 8, 
                    elevation: hubRole === 'shop' ? 4 : 0
                }}>
                    <TouchableOpacity onPress={() => handleRoleSwitch('shop')} activeOpacity={0.9} style={{ flex: 1, paddingVertical: 14, alignItems: 'center' }}>
                        <Text style={{ fontFamily: hubRole === 'shop' ? 'Syne-Bold' : 'SpaceGrotesk-Bold', fontSize: 13, color: hubRole === 'shop' ? '#111' : '#6B7280' }}>Shop Mode</Text>
                    </TouchableOpacity>
                </View>
            )}
        </View>
    );
}
