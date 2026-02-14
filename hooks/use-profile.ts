import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchProfile, fetchUserDropStats, incrementReputation, updateProfile } from '../lib/api';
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

export function useIncrementReputation() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ userId, amount }: { userId: string; amount: number }) => incrementReputation(userId, amount),
        onSuccess: (_, { userId }) => {
            queryClient.invalidateQueries({ queryKey: ['profile', userId] });
        },
    });
}
