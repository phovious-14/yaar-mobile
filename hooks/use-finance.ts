import { useMemo } from 'react';
import { useAuth } from '../components/providers/AuthProvider';
import { Application, Drop } from '../types';
import { useMyApplications } from './use-applications';
import { useMyDrops } from './use-drops';
import { useProfile } from './use-profile';

export type ChartDataPoint = {
    label: string;
    value: number;
    date: Date;
};

export function useFinanceHistory(type: 'earned' | 'spent' = 'earned', period: 'week' | 'month' | 'year' = 'week') {
    const { user } = useAuth();

    // Fetch data based on type
    const { data: applications = [], isLoading: loadingApps, refetch: refetchApps } = useMyApplications(type === 'earned' ? user?.id : undefined);
    const { data: myDrops = [], isLoading: loadingDrops, refetch: refetchDrops } = useMyDrops(type === 'spent' ? user?.id : undefined);

    const transactions = useMemo(() => {
        if (type === 'earned') {
            // Earned: Completed & Paid Applications
            const paidApps = applications.filter((app: Application) => {
                return app.status === 'accepted' && app.drop?.paid === true;
            });
            return paidApps.map((app: Application) => ({
                id: app.id,
                amount: (app.drop?.bounty || 0) * 0.8, // Net earning
                date: new Date(app.drop?.created_at || new Date()),
                title: app.drop?.title || 'Unknown Drop',
                partyName: app.drop?.host?.name || 'Unknown Host'
            }));
        } else {
            // Spent: Paid Drops posted by me
            const paidDrops = myDrops.filter((drop: Drop) => drop.paid === true);
            return paidDrops.map((drop: Drop) => ({
                id: drop.id,
                amount: drop.bounty, // Full amount spent
                date: new Date(drop.created_at || new Date()),
                title: drop.title,
                partyName: 'Worker' // Could fetch worker name if needed, but keeping simple
            }));
        }
    }, [applications, myDrops, type]);

    const chartData = useMemo(() => {
        const now = new Date();
        const dataPoints: ChartDataPoint[] = [];

        if (period === 'week') {
            for (let i = 6; i >= 0; i--) {
                const d = new Date(now);
                d.setDate(d.getDate() - i);
                const dayLabel = d.toLocaleDateString('en-US', { weekday: 'short' });

                const dayTotal = transactions
                    .filter(t => t.date.getDate() === d.getDate() && t.date.getMonth() === d.getMonth() && t.date.getFullYear() === d.getFullYear())
                    .reduce((sum, t) => sum + t.amount, 0);

                dataPoints.push({ label: dayLabel, value: dayTotal, date: d });
            }
        } else if (period === 'month') {
            // Last 4 weeks approx, or just separate by days for the month?
            // Let's do last 30 days grouped by 5-day intervals or just last 4 weeks
            for (let i = 3; i >= 0; i--) {
                const d = new Date(now);
                d.setDate(d.getDate() - (i * 7));
                // Simplified logic, ideally would group by actual week ranges
                // For now, let's stick to simple day grouping for month too, maybe last 30 days is too wide for bar chart.
                // Let's do last 4 weeks.
            }
            // Actually, for simplicity in MVP, let's just stick to "Last 7 Days" for now as 'week' is the primary view requested often.
            // If month is requested, maybe group by week.
        }
        return dataPoints;
    }, [transactions, period]);

    // Use authoritative profile stats
    const { data: profile } = useProfile(user?.id);
    const totalAmount = type === 'earned' ? (profile?.total_earned || 0) : (profile?.total_spent || 0);

    const count = transactions.length;
    const avgPerItem = count > 0 ? totalAmount / count : 0;

    // Active count
    const activeCount = type === 'earned'
        ? applications.filter(a => a.status === 'accepted' && !a.drop?.paid).length
        : myDrops.filter(d => d.status === 'active' && !d.paid).length;

    return {
        chartData,
        transactions: transactions.sort((a, b) => b.date.getTime() - a.date.getTime()),
        totalAmount,
        avgPerItem,
        activeCount,
        isLoading: type === 'earned' ? loadingApps : loadingDrops,
        refetch: type === 'earned' ? refetchApps : refetchDrops
    };
}
