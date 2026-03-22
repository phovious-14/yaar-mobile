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
        <View style={{ 
            flexDirection: 'row', 
            backgroundColor: '#fff', 
            borderRadius: 0, 
            padding: 2, 
            borderWidth: 1, 
            borderColor: '#000',
            marginBottom: 20
        }}>
            <TouchableOpacity 
                onPress={() => handleRoleSwitch('host')} 
                style={{ 
                    flex: 1, 
                    paddingVertical: 14, 
                    borderRadius: 0, 
                    alignItems: 'center', 
                    backgroundColor: hubRole === 'host' ? '#000' : '#fff',
                    borderBottomWidth: hubRole === 'host' ? 4 : 0,
                    borderBottomColor: '#FF5733',
                }}
            >
                <Text style={{ 
                    fontFamily: hubRole === 'host' ? 'Syne-Bold' : 'SpaceGrotesk-Bold', 
                    fontSize: 11, 
                    color: hubRole === 'host' ? '#fff' : '#000', 
                    textTransform: 'uppercase', 
                    letterSpacing: 1.5,
                }}>HOST_MODE</Text>
            </TouchableOpacity>
            <TouchableOpacity 
                onPress={() => handleRoleSwitch('seeker')} 
                style={{ 
                    flex: 1, 
                    paddingVertical: 14, 
                    borderRadius: 0, 
                    alignItems: 'center', 
                    backgroundColor: hubRole === 'seeker' ? '#000' : '#fff',
                    borderBottomWidth: hubRole === 'seeker' ? 4 : 0,
                    borderBottomColor: '#FF5733',
                }}
            >
                <Text style={{ 
                    fontFamily: hubRole === 'seeker' ? 'Syne-Bold' : 'SpaceGrotesk-Bold', 
                    fontSize: 11, 
                    color: hubRole === 'seeker' ? '#fff' : '#000', 
                    textTransform: 'uppercase', 
                    letterSpacing: 1.5,
                }}>SEEKER_MODE</Text>
            </TouchableOpacity>
        </View>
    );
}
