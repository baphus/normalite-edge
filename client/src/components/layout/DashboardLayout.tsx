import React, { Suspense, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import RouteFallback from '@/components/RouteFallback';
import { preloadRoute } from '@/lib/routePrefetch';
import { AnimatePresence, motion } from 'motion/react';
import Sidebar from './Sidebar';
import BottomTabBar from '@/components/nav/BottomTabBar';
import PageGuideOverlay from './PageGuideOverlay';
import { useAuth } from '@/contexts/AuthContext';
import { useMotionPreference } from '@/contexts/MotionContext';
import { cn } from '@/lib/utils';

const DashboardLayout: React.FC = () => {
    const { user } = useAuth();
    const location = useLocation();
    const { reducedMotion: shouldReduceMotion } = useMotionPreference();
    const showGuideOverlay = user?.role === 'REVIEWEE';
    const showBottomBar = showGuideOverlay && user?.role === 'REVIEWEE';

    // Warm the two primary destinations once the shell is idle so the first
    // tap on mobile (no hover) still navigates without waiting on a chunk.
    useEffect(() => {
        if (!user?.id) return;
        const routes = user.role === 'REVIEWEE' ? ['/study', '/exams'] : ['/materials', '/manage-exams'];
        const run = () => routes.forEach(preloadRoute);
        const win = window as typeof window & {
            requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
            cancelIdleCallback?: (id: number) => void;
        };
        const idleId = win.requestIdleCallback?.(run, { timeout: 3000 });
        const timeoutId = idleId === undefined ? window.setTimeout(run, 1200) : undefined;

        return () => {
            if (idleId !== undefined) win.cancelIdleCallback?.(idleId);
            if (timeoutId !== undefined) window.clearTimeout(timeoutId);
        };
    }, [user?.id, user?.role]);

    return (
        <div className="flex h-dvh items-stretch overflow-hidden bg-slate-50 dark:bg-slate-900 font-lexend">
            {/* ── Desktop sidebar (lg+) ── */}
            <div className="hidden lg:flex">
                <Sidebar />
            </div>

            {/* ── Main content ── */}
            <main className={cn("min-w-0 flex-1 overflow-x-hidden overflow-y-auto", showBottomBar && "pb-[calc(5.5rem+env(safe-area-inset-bottom))]")}>

                {/* Page content with transition */}
                <div
                    data-guide="page-content"
                    className="w-full max-w-screen-2xl mx-auto px-3 py-3 sm:px-4 sm:py-4 lg:px-5"
                >
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={location.pathname}
                            initial={shouldReduceMotion ? false : { opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={shouldReduceMotion ? {} : { opacity: 0 }}
                            transition={{ duration: 0.15 }}
                        >
                            {/* Suspense sits inside the layout so a lazy page chunk
                                never unmounts the sidebar or bottom tab bar. */}
                            <Suspense fallback={<RouteFallback />}>
                                <Outlet />
                            </Suspense>
                        </motion.div>
                    </AnimatePresence>
                </div>
            </main>

            {/* ── Mobile bottom tab bar (below lg, reviewee only) ── */}
            {showGuideOverlay && <BottomTabBar />}

            {/* ── Page guide overlay (reviewee only) ── */}
            {showGuideOverlay ? <PageGuideOverlay /> : null}
        </div>
    );
};

export default DashboardLayout;
