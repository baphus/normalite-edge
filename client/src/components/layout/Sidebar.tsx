import React, { useMemo, useState } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import {
    LayoutDashboard,
    BookOpen,
    FileText,
    Video,
    Bell,
    Settings,
    ShieldCheck,
    Users,
    LogOut,
    CalendarDays,
    GraduationCap,
    Building2,
    Tags,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useNotifications } from '@/contexts/NotificationContext';
import { useMotionPreference } from '@/contexts/MotionContext';
import { formatUserDisplayName } from '@/lib/formatUserDisplayName';
import { preloadRoute } from '@/lib/routePrefetch';
import { cn } from '@/lib/utils';

/* ─── Types ─────────────────────────────────────────────────────────── */

interface NavItemDef {
    name: string;
    href: string;
    icon: React.ElementType;
    roles: string[];
}

interface NavGroup {
    label: string;
    roles: string[];
    items: NavItemDef[];
}

interface SidebarProps {
    isMobile?: boolean;
    isOpen?: boolean;
    onClose?: () => void;
}

/* ─── Navigation structure ──────────────────────────────────────────── */

const navGroups: NavGroup[] = [
    {
        label: 'General',
        roles: ['ADMIN', 'REVIEWER', 'REVIEWEE'],
        items: [
            { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, roles: ['ADMIN', 'REVIEWER', 'REVIEWEE'] },
        ],
    },
    {
        label: 'Review',
        roles: ['REVIEWEE'],
        items: [
            { name: 'Study Hub', href: '/study', icon: BookOpen, roles: ['REVIEWEE'] },
            { name: 'Exams', href: '/exams', icon: FileText, roles: ['REVIEWEE'] },
        ],
    },
    {
        label: 'Campus',
        roles: ['REVIEWEE'],
        items: [
            { name: 'Calendar', href: '/calendar', icon: CalendarDays, roles: ['REVIEWEE'] },
            { name: 'Conferences', href: '/conferences', icon: Video, roles: ['REVIEWEE'] },
        ],
    },
    {
        label: 'Account',
        roles: ['REVIEWEE'],
        items: [
            { name: 'Notifications', href: '/notifications', icon: Bell, roles: ['REVIEWEE'] },
            { name: 'Settings', href: '/settings', icon: Settings, roles: ['REVIEWEE'] },
        ],
    },
    {
        label: 'Content',
        roles: ['ADMIN', 'REVIEWER'],
        items: [
            { name: 'Materials', href: '/materials', icon: BookOpen, roles: ['ADMIN', 'REVIEWER'] },
            { name: 'Exams', href: '/manage-exams', icon: FileText, roles: ['ADMIN', 'REVIEWER'] },
            { name: 'Students', href: '/students', icon: Users, roles: ['ADMIN', 'REVIEWER'] },
            { name: 'Calendar', href: '/calendar', icon: CalendarDays, roles: ['ADMIN', 'REVIEWER'] },
            { name: 'Conferences', href: '/conferences', icon: Video, roles: ['ADMIN', 'REVIEWER'] },
        ],
    },
    {
        label: 'Admin',
        roles: ['ADMIN'],
        items: [
            { name: 'Programs', href: '/admin/programs', icon: GraduationCap, roles: ['ADMIN'] },
            { name: 'Campuses', href: '/admin/campuses', icon: Building2, roles: ['ADMIN'] },
            { name: 'Categories', href: '/admin/categories', icon: Tags, roles: ['ADMIN'] },
            { name: 'User Management', href: '/admin/users', icon: Users, roles: ['ADMIN'] },
            { name: 'Audit Logs', href: '/admin/logs', icon: ShieldCheck, roles: ['ADMIN'] },
        ],
    },
    {
        label: 'System',
        roles: ['ADMIN', 'REVIEWER'],
        items: [
            { name: 'Notifications', href: '/notifications', icon: Bell, roles: ['ADMIN', 'REVIEWER'] },
            { name: 'Settings', href: '/settings', icon: Settings, roles: ['ADMIN', 'REVIEWER'] },
        ],
    },
];

/* ─── Row ───────────────────────────────────────────────────────────── */

interface SidebarRowProps {
    to: string;
    icon: React.ElementType;
    label: string;
    count?: number;
    onNavigate?: () => void;
}

/**
 * One destination. Instagram's row anatomy in the app's warm palette:
 * 24px glyph, 15px label, 48px row. The active row takes a maroon edge rail
 * and a tinted pill, with the glyph turning solid — the glyph's `fill` is
 * what carries the state, exactly as the reference does it.
 *
 * The rail is a pseudo-element so the row needs no extra DOM, and the pill
 * fades in over 150ms — inside the 120-180ms press/hover window, never the
 * slow end of the scale.
 */
const SidebarRow: React.FC<SidebarRowProps> = ({
    to,
    icon: Icon,
    label,
    count,
    onNavigate,
}) => {
    const { reducedMotion } = useMotionPreference();

    return (
        <NavLink
            to={to}
            data-guide-nav={to}
            onMouseEnter={() => preloadRoute(to)}
            onFocus={() => preloadRoute(to)}
            onTouchStart={() => preloadRoute(to)}
            onClick={onNavigate}
            className={({ isActive }) =>
                cn(
                    'group relative flex min-h-12 w-full items-center gap-4 rounded-xl px-3 py-2.5',
                    'text-[15px] font-medium tracking-[-0.012em]',
                    'transition-colors duration-150 ease-out',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-flow-card',
                    'active:scale-[0.985]',
                    reducedMotion && 'active:scale-100',
                    isActive
                        ? 'bg-primary/10 text-primary'
                        : 'text-flow-ink hover:bg-[#f1e8dc]',
                )
            }
        >
            {({ isActive }) => (
                <>
                    {/* Active edge rail — pseudo-element rather than a node. */}
                    <span
                        aria-hidden="true"
                        className={cn(
                            'absolute left-0 top-1/2 h-[22px] w-[3px] -translate-y-1/2 rounded-r-[3px] bg-primary',
                            'origin-center transition-[opacity,transform] duration-150 ease-out',
                            isActive
                                ? 'opacity-100 scale-y-100'
                                : 'opacity-0 scale-y-50 group-hover:opacity-0',
                        )}
                    />
                    <Icon
                        aria-hidden="true"
                        className={cn(
                            'relative z-10 h-6 w-6 shrink-0 transition-colors duration-150 ease-out',
                            isActive ? 'text-primary' : 'text-flow-ink/70 group-hover:text-flow-ink',
                        )}
                        strokeWidth={isActive ? 2.25 : 1.9}
                        fill={isActive ? 'currentColor' : 'none'}
                        fillOpacity={isActive ? 0.28 : 0}
                    />
                    <span className={cn('min-w-0 flex-1 truncate', isActive && 'font-semibold')}>
                        {label}
                    </span>
                    {count ? (
                        <span className="flex h-[22px] min-w-[22px] items-center justify-center rounded-full bg-flow-gold-soft px-1.5 text-[11.5px] font-semibold tabular-nums text-primary">
                            {count > 99 ? '99+' : count}
                        </span>
                    ) : null}
                </>
            )}
        </NavLink>
    );
};

/* ─── Component ─────────────────────────────────────────────────────── */

const Sidebar: React.FC<SidebarProps> = ({
    isMobile = false,
    isOpen = false,
    onClose,
}) => {
    const { user, logout } = useAuth();
    const { unreadCount } = useNotifications();
    const { pathname } = useLocation();
    const { reducedMotion } = useMotionPreference();
    const [imgError, setImgError] = useState(false);
    const normalizedRole = (user?.role || '').trim().toUpperCase();

    const visibleGroups = useMemo(() => {
        if (!user) return [];
        return navGroups
            .filter(group => group.roles.includes(normalizedRole))
            .map(group => ({
                ...group,
                items: group.items.filter(item => item.roles.includes(normalizedRole)),
            }))
            .filter(group => group.items.length > 0);
    }, [user, normalizedRole]);

    const displayName = formatUserDisplayName({
        name: user?.name,
        firstName: user?.firstName,
        middleInitial: user?.middleInitial,
        lastName: user?.lastName,
        suffix: user?.suffix,
    });

    const userInitials = displayName
        ? displayName.trim().split(' ').filter(Boolean).map(p => p[0]).slice(0, 2).join('').toUpperCase()
        : 'U';

    const profileMeta = useMemo(() => {
        if (!user) return { lineOne: '', lineTwo: '' };

        if (normalizedRole === 'REVIEWEE') {
            const lineOne = user.campus || 'Campus not set';
            const lineTwo = [
                user.program || user.programTrack || user.program_track || '',
                [user.yearLevel, user.section ? `Section ${user.section}` : ''].filter(Boolean).join(' - '),
            ]
                .filter(Boolean)
                .join(' • ');
            return { lineOne, lineTwo };
        }

        if (normalizedRole === 'REVIEWER') {
            return { lineOne: user.campus || 'Reviewer Portal', lineTwo: '' };
        }

        if (normalizedRole === 'ADMIN') {
            return { lineOne: 'Admin Portal', lineTwo: '' };
        }

        return { lineOne: normalizedRole, lineTwo: '' };
    }, [user, normalizedRole]);

    const profileActive = pathname === '/profile' || pathname.startsWith('/profile/');

    return (
        <aside
            data-guide="sidebar-nav"
            className={cn(
                'flex flex-col bg-flow-card text-flow-ink border-r border-flow-border',
                isMobile
                    ? 'fixed inset-y-0 left-0 z-50 h-dvh w-72 max-w-[86vw] shrink-0 shadow-2xl transition-transform duration-200 ease-out lg:hidden'
                    : 'sticky top-0 h-dvh w-[264px] shrink-0 self-start',
                isMobile && (isOpen ? 'translate-x-0' : '-translate-x-full')
            )}
        >
            {/* ── Brand ── */}
            <Link
                to="/dashboard"
                className="flex items-center gap-2.5 px-5 pb-5 pt-5 shrink-0 transition-opacity duration-150 hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-flow-card"
                onClick={() => {
                    if (isMobile) onClose?.();
                }}
            >
                <img
                    src="/NormaliteEdgeLogo.svg"
                    alt=""
                    className="h-8 w-8 shrink-0"
                />
                <span className="flex min-w-0 flex-col leading-[1.05]">
                    <span className="truncate font-serif text-[19px] font-semibold tracking-[-0.022em] text-flow-ink">
                        Normalite EDGE
                    </span>
                    <span className="mt-0.5 truncate font-mono text-[9px] font-medium uppercase tracking-[0.16em] text-primary">
                        LET Review
                    </span>
                </span>
            </Link>

            {/* ── Nav ── */}
            <nav className="flex-1 overflow-y-auto px-2.5 pb-2">
                {visibleGroups.map((group, index) => (
                    <motion.div
                        key={group.label}
                        initial={reducedMotion ? false : { opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={
                            reducedMotion
                                ? { duration: 0 }
                                : { duration: 0.22, ease: [0.2, 0.8, 0.2, 1], delay: index * 0.03 }
                        }
                        className={index > 0 ? 'mt-3.5' : undefined}
                    >
                        <p className="select-none px-3 pb-1.5 pt-1 font-mono text-[9.5px] font-medium uppercase tracking-[0.14em] text-flow-muted/70">
                            {group.label}
                        </p>
                        <div className="flex flex-col gap-0.5">
                            {group.items.map((item) => (
                                <SidebarRow
                                    key={item.href}
                                    to={item.href}
                                    icon={item.icon}
                                    label={item.name}
                                    count={
                                        item.href === '/notifications' && unreadCount > 0
                                            ? unreadCount
                                            : undefined
                                    }
                                    onNavigate={() => {
                                        if (isMobile) onClose?.();
                                    }}
                                />
                            ))}
                        </div>
                    </motion.div>
                ))}
            </nav>

            {/* ── Account footer ── */}
            <div className="shrink-0 border-t border-flow-border p-2.5">
                <NavLink
                    to="/profile"
                    data-guide="profile-entry"
                    onMouseEnter={() => preloadRoute('/profile')}
                    onFocus={() => preloadRoute('/profile')}
                    onClick={() => {
                        if (isMobile) onClose?.();
                    }}
                    className={cn(
                        'relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5',
                        'transition-colors duration-150 ease-out active:scale-[0.985]',
                        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-flow-card',
                        reducedMotion && 'active:scale-100',
                        profileActive ? 'bg-primary/10' : 'hover:bg-[#f1e8dc]',
                    )}
                >
                    {profileActive && (
                        <span
                            aria-hidden="true"
                            className="absolute left-0 top-1/2 h-[22px] w-[3px] -translate-y-1/2 rounded-r-[3px] bg-primary"
                        />
                    )}
                    {user?.picture && !imgError ? (
                        <img
                            src={user.picture}
                            alt=""
                            className={cn(
                                'h-9 w-9 shrink-0 rounded-full object-cover',
                                profileActive ? 'ring-2 ring-primary/40' : 'ring-1 ring-flow-border',
                            )}
                            onError={() => setImgError(true)}
                        />
                    ) : (
                        <div
                            className={cn(
                                'flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-[11px] font-semibold text-white',
                                profileActive && 'ring-2 ring-primary/40',
                            )}
                        >
                            {userInitials}
                        </div>
                    )}
                    <div className="min-w-0 flex-1 space-y-0.5">
                        <p
                            className={cn(
                                'truncate text-[12.5px] leading-tight',
                                profileActive
                                    ? 'font-semibold text-primary'
                                    : 'font-semibold text-flow-ink',
                            )}
                        >
                            {displayName}
                        </p>
                        {profileMeta.lineOne && (
                            <p className="truncate text-[11.5px] font-medium leading-tight text-flow-muted">
                                {profileMeta.lineOne}
                            </p>
                        )}
                        {profileMeta.lineTwo && (
                            <p className="line-clamp-2 text-[11.5px] font-medium leading-tight text-flow-muted/75">
                                {profileMeta.lineTwo}
                            </p>
                        )}
                    </div>
                </NavLink>
                <button
                    type="button"
                    onClick={() => {
                        if (isMobile) onClose?.();
                        logout();
                    }}
                    className="mt-1 flex h-9 w-full items-center gap-2.5 rounded-xl px-3 text-[12.5px] font-medium text-flow-muted transition-colors duration-150 hover:bg-red-50 hover:text-red-600 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-flow-card"
                >
                    <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
                    Sign out
                </button>
            </div>
        </aside>
    );
};

export default Sidebar;
