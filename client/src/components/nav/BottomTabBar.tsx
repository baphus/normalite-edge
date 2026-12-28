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
    { label: 'Exam', icon: FileText, to: '/exams' },
    { label: 'Home', icon: Home, to: '/dashboard' },
    { label: 'Calendar', icon: CalendarDays, to: '/calendar' },
    { label: 'Profile', icon: User, to: '/profile' },
] as const;

const isTabActive = (to: string, pathname: string) =>
    to === '/dashboard' ? pathname === '/dashboard' : pathname === to || pathname.startsWith(`${to}/`);

/**
 * Floating dark bottom pill for mobile (below lg). The active tab grows into a
 * gold pill showing icon + label; inactive tabs stay icon-only. A shared
 * layoutId slides the pill between tabs while the label swaps.
 */
const BottomTabBar: React.FC = () => {
    const { pathname } = useLocation();
    const { reducedMotion } = useMotionPreference();

    return (
        <nav
            aria-label="Primary navigation"
            className="fixed inset-x-3 bottom-[max(10px,env(safe-area-inset-bottom))] z-50 lg:hidden"
        >
            <div className="mx-auto grid h-[54px] max-w-xl grid-cols-5 items-center rounded-[27px] bg-[#230f0f] px-2 shadow-[0_14px_26px_-12px_rgba(35,15,16,0.6)]">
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
                                    'relative flex h-[38px] items-center justify-center rounded-[19px]',
                                    active ? 'min-w-[82px] px-3' : 'w-11',
                                    'group-focus-visible:ring-2 group-focus-visible:ring-[#F2B744] group-focus-visible:ring-offset-2 group-focus-visible:ring-offset-[#230f0f]',
                                )}
                            >
                                {active && (
                                    <motion.span
                                        layoutId="bottom-tab-pill"
                                        className="absolute inset-0 rounded-[19px] bg-[#F2B744]"
                                        transition={
                                            reducedMotion
                                                ? { duration: 0 }
                                                : { type: 'spring', stiffness: 380, damping: 32, mass: 0.7 }
                                        }
                                    />
                                )}
                                <span
                                    className={cn(
                                        'relative z-10 flex items-center justify-center',
                                        active ? 'gap-1.5 text-[#230f0f]' : 'text-[#C4B0A6]',
                                    )}
                                >
                                    <Icon
                                        aria-hidden="true"
                                        className={cn(
                                            'shrink-0',
                                            active ? 'h-[17px] w-[17px]' : 'h-[18px] w-[18px]',
                                        )}
                                        strokeWidth={active ? 2.25 : 2}
                                    />
                                    {active && (
                                        <motion.span
                                            initial={reducedMotion ? false : { opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            transition={
                                                reducedMotion
                                                    ? { duration: 0 }
                                                    : { duration: 0.15, delay: 0.06 }
                                            }
                                            className="whitespace-nowrap text-xs font-semibold leading-none"
                                        >
                                            {tab.label}
                                        </motion.span>
                                    )}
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
