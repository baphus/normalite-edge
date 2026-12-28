import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Bell, Plus } from 'lucide-react';
import { useNotifications } from '@/contexts/NotificationContext';
import { preloadRoute } from '@/lib/routePrefetch';
import { cn } from '@/lib/utils';

/* ─── Route → title ─────────────────────────────────────────────────── */

/**
 * The header centres the wordmark on the dashboard and names the page
 * everywhere else, so the title doubles as orientation — the way Instagram
 * swaps its wordmark for a section name on a sub-screen.
 */
const TITLES: Array<[prefix: string, title: string]> = [
    ['/study', 'Study Hub'],
    ['/exams', 'Exams'],
    ['/manage-exams', 'Exams'],
    ['/calendar', 'Calendar'],
    ['/conferences', 'Conferences'],
    ['/notifications', 'Notifications'],
    ['/settings', 'Settings'],
    ['/profile', 'Profile'],
    ['/materials', 'Materials'],
    ['/students', 'Students'],
    ['/admin/programs', 'Programs'],
    ['/admin/campuses', 'Campuses'],
    ['/admin/categories', 'Categories'],
    ['/admin/users', 'User Management'],
    ['/admin/logs', 'Audit Logs'],
];

const titleFor = (pathname: string): string => {
    if (pathname === '/dashboard') return 'Normalite EDGE';
    const match = TITLES.find(([prefix]) => pathname === prefix || pathname.startsWith(`${prefix}/`));
    return match ? match[1] : 'Normalite EDGE';
};

/* ─── MobileTopBar ──────────────────────────────────────────────────── */

/**
 * Instagram's mobile header, below `lg`: a create action on the left, the
 * wordmark (or the current page name) centred, and the bell on the right.
 *
 * The header is sticky and translucent so content scrolls underneath it —
 * the same relationship the sidebar has with the page on desktop. It only
 * exists below `lg`, where the sidebar is gone and this is the only chrome
 * carrying the brand.
 */
const MobileTopBar: React.FC = () => {
    const { pathname } = useLocation();
    const { unreadCount } = useNotifications();
    const title = titleFor(pathname);
    const isWordmark = title === 'Normalite EDGE';

    return (
        <header
            data-guide="mobile-topbar"
            className="sticky top-0 z-40 flex h-[54px] shrink-0 items-center gap-2.5 border-b border-flow-border bg-flow-bg/92 px-3 backdrop-blur-xl backdrop-saturate-150 lg:hidden"
        >
            {/* Create — the composer entry point, mirroring the sidebar's
                "+" on Instagram. Kept as a link so it preloads like a route. */}
            <Link
                to="/study"
                aria-label="Start a study session"
                onMouseEnter={() => preloadRoute('/study')}
                onFocus={() => preloadRoute('/study')}
                onTouchStart={() => preloadRoute('/study')}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-flow-ink transition-[background-color,transform] duration-150 ease-out hover:bg-[#f1e8dc] active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-flow-bg"
            >
                <Plus className="h-6 w-6" aria-hidden="true" strokeWidth={1.9} />
            </Link>

            <span
                className={cn(
                    'min-w-0 flex-1 truncate text-center',
                    isWordmark
                        ? 'font-serif text-[22px] font-semibold tracking-[-0.026em] leading-none text-flow-ink'
                        : 'text-[17px] font-semibold tracking-[-0.02em] leading-none text-flow-ink',
                )}
            >
                {title}
            </span>

            <Link
                to="/notifications"
                aria-label={
                    unreadCount > 0
                        ? `Notifications, ${unreadCount} unread`
                        : 'Notifications'
                }
                onMouseEnter={() => preloadRoute('/notifications')}
                onFocus={() => preloadRoute('/notifications')}
                onTouchStart={() => preloadRoute('/notifications')}
                className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-flow-ink transition-[background-color,transform] duration-150 ease-out hover:bg-[#f1e8dc] active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-flow-bg"
            >
                <Bell className="h-6 w-6" aria-hidden="true" strokeWidth={1.9} />
                {unreadCount > 0 && (
                    <span
                        aria-hidden="true"
                        className="absolute right-[9px] top-[9px] h-2 w-2 rounded-full bg-primary shadow-[0_0_0_2px_var(--color-flow-bg)]"
                    />
                )}
            </Link>
        </header>
    );
};

export default MobileTopBar;
