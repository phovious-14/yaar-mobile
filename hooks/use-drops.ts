import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { confirmExchangeStats, createDrop, CreateDropParams, fetchDropById, fetchDrops, FetchDropsParams, fetchMyDrops, updateDrop, updateDropPaid, updateDropStatus } from '../lib/api';
import { Drop } from '../types';

export function useDrops(params: FetchDropsParams = {}) {
    return useQuery({
        queryKey: ['drops', params],
        queryFn: () => fetchDrops(params),
    });
}

export function useDrop(id: string) {
    return useQuery({
        queryKey: ['drop', id],
        queryFn: () => fetchDropById(id),
        enabled: !!id,
    });
}

export function useMyDrops(userId?: string) {
    return useQuery({
        queryKey: ['my-drops', userId],
        queryFn: fetchMyDrops,
        enabled: !!userId,
    });
}

export function useUpdateDropStatus() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, status }: { id: string; status: Drop['status'] }) => updateDropStatus(id, status),
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: ['my-drops'] });
            queryClient.invalidateQueries({ queryKey: ['drop', data.id] });
            queryClient.invalidateQueries({ queryKey: ['drops'] });
        },
    });
}

export function useUpdateDropPaid() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, paid }: { id: string; paid: boolean }) => updateDropPaid(id, paid),
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: ['my-drops'] });
            queryClient.invalidateQueries({ queryKey: ['drop', data.id] });
            // Invalidate worker's profile to update Aura
            if (data.worker_id) {
                queryClient.invalidateQueries({ queryKey: ['profile', data.worker_id] });
                // Invalidate applications so Seeker dashboard updates immediately
                queryClient.invalidateQueries({ queryKey: ['my-applications'] });
            }
        },
    });
}

export function useCreateDrop() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (data: CreateDropParams) => createDrop(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['my-drops'] });
            queryClient.invalidateQueries({ queryKey: ['drops'] });
        },
    });
}

export function useUpdateDrop() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, data }: { id: string; data: Partial<CreateDropParams> }) => updateDrop(id, data),
        onSuccess: (data: Drop) => {
            queryClient.invalidateQueries({ queryKey: ['my-drops'] });
            queryClient.invalidateQueries({ queryKey: ['drop', data.id] });
            queryClient.invalidateQueries({ queryKey: ['drops'] });
        },
    });
}

export function useConfirmExchangeStats() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ hostId, workerId, bounty }: { hostId: string; workerId: string; bounty: number }) => confirmExchangeStats(hostId, workerId, bounty),
        onSuccess: (_, { hostId, workerId }) => {
            queryClient.invalidateQueries({ queryKey: ['profile', hostId] });
            queryClient.invalidateQueries({ queryKey: ['profile', workerId] });
        },
    });
}
