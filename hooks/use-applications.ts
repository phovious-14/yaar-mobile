import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { acceptApplicant, applyToDrop, checkIfApplied, fetchDropApplications, fetchMyApplications, withdrawApplication } from '../lib/api';

export function useMyApplications(userId?: string) {
    return useQuery({
        queryKey: ['my-applications', userId],
        queryFn: fetchMyApplications,
        enabled: !!userId,
    });
}

export function useDropApplications(dropId: string) {
    return useQuery({
        queryKey: ['applicants', dropId],
        queryFn: () => fetchDropApplications(dropId),
        enabled: !!dropId,
    });
}

export function useCheckIfApplied(dropId: string) {
    return useQuery({
        queryKey: ['applied-status', dropId],
        queryFn: () => checkIfApplied(dropId),
        enabled: !!dropId,
    });
}

export function useApplyToDrop() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ dropId, message }: { dropId: string; message?: string }) => applyToDrop(dropId, message),
        onSuccess: (_, { dropId }) => {
            queryClient.invalidateQueries({ queryKey: ['my-applications'] });
            queryClient.invalidateQueries({ queryKey: ['applied-status', dropId] });
            queryClient.invalidateQueries({ queryKey: ['drop', dropId] }); // Update applicant count on drop detail
            queryClient.invalidateQueries({ queryKey: ['drops'] }); // Update applicant counts on lists
        },
    });
}

export function useWithdrawApplication() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (appId: string) => withdrawApplication(appId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['my-applications'] });
        },
    });
}

export function useAcceptApplicant() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ dropId, seekerId }: { dropId: string; seekerId: string }) => acceptApplicant(dropId, seekerId),
        onSuccess: (_, { dropId, seekerId }) => {
            queryClient.invalidateQueries({ queryKey: ['my-drops'] });
            queryClient.invalidateQueries({ queryKey: ['drop', dropId] });
            queryClient.invalidateQueries({ queryKey: ['applicants', dropId] });
            // Also invalidate potential application lists
            queryClient.invalidateQueries({ queryKey: ['my-applications'] });
        },
    });
}
