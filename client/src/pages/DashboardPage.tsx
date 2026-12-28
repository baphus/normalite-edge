import React, { lazy, Suspense } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useDashboardStats } from '@/hooks/useDashboardStats';
import RevieweeDashboard from './dashboards/RevieweeDashboard';
import { Skeleton } from '@/components/ui/skeleton';

// Recharts is heavy and only management roles render charts, so keep it out of
// the dashboard chunk every reviewee downloads.
const ManagementDashboard = lazy(() => import('./dashboards/ManagementDashboard'));

const DashboardSkeleton: React.FC<{ reviewee?: boolean }> = ({ reviewee = false }) => {
    if (!reviewee) {
        return (
            <div className="flex flex-col gap-5 pb-6">
                <div className="flex justify-between items-center">
                    <Skeleton className="h-12 w-64" />
                    <Skeleton className="h-9 w-32" />
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                    {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-28 rounded-xl" />)}
                </div>
                <div className="grid grid-cols-1 gap-4 xl:grid-cols-5">
                    <Skeleton className="h-80 xl:col-span-3 rounded-xl" />
                    <Skeleton className="h-80 xl:col-span-2 rounded-xl" />
                </div>
            </div>
        );
    }

    // Mirrors the Daily Flow dashboard's block layout so loading does not shift.
    return (
        <div className="flex flex-col gap-2.5 pb-6">
            <div className="flex items-center gap-2.5">
                <Skeleton className="h-8 w-8 rounded-full" />
                <div className="flex-1 space-y-1.5">
                    <Skeleton className="h-3.5 w-44" />
                    <Skeleton className="h-3 w-28" />
                </div>
                <Skeleton className="h-6 w-12 rounded-full" />
            </div>
            <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1.4fr_1fr]">
                <div className="flex flex-col gap-2.5 sm:gap-3">
                    <Skeleton className="h-[190px] rounded-[24px]" />
                    <div className="grid grid-cols-2 gap-2">
                        <Skeleton className="h-[72px] rounded-[20px]" />
                        <Skeleton className="h-[72px] rounded-[20px]" />
                    </div>
                    <Skeleton className="h-[140px] rounded-[20px]" />
                    <Skeleton className="h-[52px] rounded-[18px]" />
                    <div className="hidden lg:grid lg:grid-cols-3 lg:gap-3">
                        {[1, 2, 3].map(i => <Skeleton key={i} className="h-24 rounded-xl" />)}
                    </div>
                    <Skeleton className="h-40 rounded-xl" />
                </div>
                <div className="hidden flex-col gap-3 lg:flex">
                    <Skeleton className="h-48 rounded-xl" />
                    <Skeleton className="h-40 rounded-xl" />
                    <Skeleton className="h-24 rounded-xl" />
                </div>
            </div>
        </div>
    );
};

const DashboardPage: React.FC = () => {
    const { user } = useAuth();
    const { stats, loading } = useDashboardStats(user?.id);
    const isReviewee = !user?.role || user.role === 'REVIEWEE';

    if (loading) {
        return <DashboardSkeleton reviewee={isReviewee} />;
    }

    switch (user?.role) {
        case 'ADMIN':
            return (
                <Suspense fallback={<DashboardSkeleton />}>
                    <ManagementDashboard stats={stats} role="ADMIN" displayName={user?.name || 'Admin'} firstName={user?.name?.split(' ')[0] || 'Admin'} profilePicture={user?.picture} />
                </Suspense>
            );
        case 'REVIEWER':
            return (
                <Suspense fallback={<DashboardSkeleton />}>
                    <ManagementDashboard stats={stats} role="REVIEWER" displayName={user?.name || 'Reviewer'} firstName={user?.name?.split(' ')[0] || 'Reviewer'} profilePicture={user?.picture} />
                </Suspense>
            );
        case 'REVIEWEE':
        default:
            return <RevieweeDashboard stats={stats} />;
    }
};

export default DashboardPage;
