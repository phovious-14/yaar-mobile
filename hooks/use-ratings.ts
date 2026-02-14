import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchDropRatings, fetchUserAverageRating, fetchUserRatings, hasUserRated, submitRating } from '../lib/api/ratings';

export function useSubmitRating() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ dropId, rateeId, rating, comment }: {
            dropId: string; rateeId: string; rating: number; comment?: string;
        }) => submitRating(dropId, rateeId, rating, comment),
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ['has-rated', variables.dropId] });
            queryClient.invalidateQueries({ queryKey: ['profile', variables.rateeId] });
            queryClient.invalidateQueries({ queryKey: ['user-avg-rating', variables.rateeId] });
        },
    });
}

export function useHasRated(dropId?: string) {
    return useQuery({
        queryKey: ['has-rated', dropId],
        queryFn: () => hasUserRated(dropId!),
        enabled: !!dropId,
    });
}

export function useUserAverageRating(userId?: string) {
    return useQuery({
        queryKey: ['user-avg-rating', userId],
        queryFn: () => fetchUserAverageRating(userId!),
        enabled: !!userId,
    });
}

export function useDropRatings(dropId?: string) {
    return useQuery({
        queryKey: ['drop-ratings', dropId],
        queryFn: () => fetchDropRatings(dropId!),
        enabled: !!dropId,
    });
}

export function useUserRatings(userId?: string) {
    return useQuery({
        queryKey: ['user-ratings', userId],
        queryFn: () => fetchUserRatings(userId!),
        enabled: !!userId,
    });
}
