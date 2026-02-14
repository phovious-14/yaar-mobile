import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchProfile, fetchUserDropStats, updateProfile } from '../lib/api';
import { Profile } from '../types';

export function useProfile(userId?: string) {
    return useQuery({
        queryKey: ['profile', userId],
        queryFn: () => fetchProfile(userId!),
        enabled: !!userId,
    });
}

export function useUserDropStats(userId?: string) {
    return useQuery({
        queryKey: ['user-drop-stats', userId],
        queryFn: () => fetchUserDropStats(userId!),
        enabled: !!userId,
    });
}

export function useUpdateProfile() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, updates }: { id: string; updates: Partial<Profile> }) => updateProfile(id, updates),
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: ['profile', data.id] });
        },
    });
}
