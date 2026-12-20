import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchProfile, updateProfile } from '../lib/api';
import { Profile } from '../types';

export function useProfile(userId?: string) {
    return useQuery({ queryKey: ['profile', userId], queryFn: () => fetchProfile(userId!), enabled: !!userId });
}

export function useUpdateProfile() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, updates }: { id: string; updates: Partial<Profile> }) => updateProfile(id, updates),
        onSuccess: data => queryClient.setQueryData(['profile', data.id], data),
    });
}
