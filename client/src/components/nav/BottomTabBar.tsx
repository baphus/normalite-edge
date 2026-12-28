import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import { BookOpen, CalendarDays, FileText, Home, User } from 'lucide-react';
import { useMotionPreference } from '@/contexts/MotionContext';
import { preloadRoute } from '@/lib/routePrefetch';
import { cn } from '@/lib/utils';

/* ─── BottomTabBar ──────────────────────────────────────────────────── */

const tabs = [
    { label: 'Study', icon: BookOpen, to: '/study' },
    { label: 'Exams', icon: FileText, to: '/exams' },
    { label: 'Home', icon: Home, to: '/dashboard' },
    { label: 'Calendar', icon: CalendarDays, to: '/calendar' },
    { label: 'Profile', icon: User, to: '/profile' },
] as const;

const isTabActive = (to: string, pathname: string) =>
    to === '/dashboard' ? pathname === '/dashboard' : pathname === to || pathname.startsWith(`${to}/`);

/**
 * Instagram's mobile tab pill, in the app's warm palette.
 *
 * Every tab keeps its glyph *and* its label at all times — that is what
 * Instagram actually ships, and it means a destination is never a mystery
 * glyph. The active tab gets a tinted pill behind it and a solid glyph; the
 * pill slides between tabs on a shared layoutId so the eye can follow it.
 *
 * The pill floats clear of the home indicator (`env(safe-area-inset-bottom)`),
 * and every tab is a 44px+ hit target.
 */
const BottomTabBar: React.FC = () => {
    const { pathname } = useLocation();
    const { reducedMotion } = useMotionPreference();

    return (
        <nav
            aria-label="Primary navigation"
            className="fixed inset-x-0 bottom-[max(10px,env(safe-area-inset-bottom))] z-50 px-2.5 lg:hidden"
        >
            <div className="mx-auto grid h-[60px] max-w-[420px] grid-cols-5 items-center rounded-full border border-flow-border bg-flow-card/92 px-1.5 shadow-[0_14px_28px_-14px_rgba(90,16,16,0.22)] backdrop-blur-xl backdrop-saturate-150">
                {tabs.map((tab) => {
                    const active = isTabActive(tab.to, pathname);
                    const Icon = tab.icon;
                    return (
                        <Link
                            key={tab.to}
                            to={tab.to}
                            aria-label={tab.label}
                            aria-current={active ? 'page' : undefined}
                            data-guide-nav={tab.to}
                            onMouseEnter={() => preloadRoute(tab.to)}
                            onFocus={() => preloadRoute(tab.to)}
                            onTouchStart={() => preloadRoute(tab.to)}
                            className="group flex h-full items-center justify-center focus-visible:outline-none"
                        >
                            <span
                                className={cn(
                                    'relative flex h-[46px] w-full items-center justify-center rounded-full',
                                    'transition-[transform,background-color] duration-150 ease-out',
                                    'group-active:scale-[0.94]',
                                    'group-focus-visible:ring-2 group-focus-visible:ring-primary group-focus-visible:ring-offset-2 group-focus-visible:ring-offset-flow-card',
                                    reducedMotion && 'group-active:scale-100',
                                )}
                            >
                                {active && (
                                    <motion.span
                                        layoutId="bottom-tab-pill"
                                        className="absolute inset-0 rounded-full bg-primary/10"
                                        transition={
                                            reducedMotion
                                                ? { duration: 0 }
                                                : { type: 'spring', stiffness: 420, damping: 34, mass: 0.7 }
                                        }
                                    />
                                )}
                                <span
                                    className={cn(
                                        'relative z-10 flex flex-col items-center justify-center gap-[3px]',
                                        active ? 'text-primary' : 'text-flow-muted',
                                    )}
                                >
                                    <Icon
                                        aria-hidden="true"
                                        className="h-[21px] w-[21px] shrink-0 transition-colors duration-150"
                                        strokeWidth={active ? 2.25 : 1.9}
                                        fill={active ? 'currentColor' : 'none'}
                                        fillOpacity={active ? 0.28 : 0}
                                    />
                                    <span
                                        className={cn(
                                            'text-[10px] leading-none tracking-[-0.005em] transition-colors duration-150',
                                            active ? 'font-semibold' : 'font-medium',
                                        )}
                                    >
                                        {tab.label}
                                    </span>
                                </span>
                            </span>
                        </Link>
                    );
                })}
            </div>
        </nav>
    );
};

export default BottomTabBar;
