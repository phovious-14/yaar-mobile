import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { activateReferral, ensureReferralCode, fetchReferralStats } from '../lib/api/referrals';

export function useReferralStats(userId?: string) {
    return useQuery({
        queryKey: ['referral-stats', userId],
        queryFn: () => fetchReferralStats(userId!),
        enabled: !!userId,
    });
}

export function useActivateReferral() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ userId, code }: { userId: string; code: string }) => activateReferral(userId, code),
        onSuccess: (_, { userId }) => {
            queryClient.invalidateQueries({ queryKey: ['referral-stats', userId] });
            queryClient.invalidateQueries({ queryKey: ['profile', userId] });
        },
    });
}

export function useEnsureReferralCode() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (userId: string) => ensureReferralCode(userId),
        onSuccess: (_, userId) => {
            queryClient.invalidateQueries({ queryKey: ['profile', userId] });
        },
    });
}
