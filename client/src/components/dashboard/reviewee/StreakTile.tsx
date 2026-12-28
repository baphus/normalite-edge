import React, { useState } from 'react';
import { Flame } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StreakTileProps {
    currentStreak: number;
    /** "YYYY-MM-DD" dates the user was active this week (Sun–Sat). */
    activeDays: string[];
    /** Called when the user taps the tile while their streak is 0. */
    onStartStreak: () => void;
}

const DAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/** Format a Date as "YYYY-MM-DD" in the user's local timezone (not UTC). */
function toLocalDateString(d: Date): string {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
}

/**
 * Compact streak tile: current streak plus this week's Sun–Sat activity.
 * When the streak is 0 the whole tile is a button that starts one.
 */
export const StreakTile: React.FC<StreakTileProps> = ({
    currentStreak,
    activeDays,
    onStartStreak,
}) => {
    const [today] = useState(() => new Date());
    const todayStr = toLocalDateString(today);

    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay()); // Sunday
    const weekDates = Array.from({ length: 7 }, (_, i) => {
        const d = new Date(startOfWeek);
        d.setDate(startOfWeek.getDate() + i);
        return toLocalDateString(d);
    });

    const shell =
        'flex min-h-[72px] w-full flex-col justify-center gap-1.5 rounded-[20px] border border-flow-border bg-white px-2.5 py-2 text-left';

    const content = (
        <>
            <div className="flex items-center justify-between gap-1">
                <span className="text-[12.5px] font-semibold leading-tight text-flow-ink">
                    {currentStreak > 0 ? `${currentStreak}-day streak` : 'Start a streak'}
                </span>
                <Flame className="h-[15px] w-[15px] shrink-0 text-primary" aria-hidden="true" />
            </div>
            <div className="flex justify-between px-px" role="group" aria-label="Activity this week">
                {DAYS.map((day, i) => {
                    const isActive = activeDays.includes(weekDates[i]);
                    const isToday = weekDates[i] === todayStr;

                    return (
                        <span
                            key={i}
                            className="relative inline-flex h-[22px] w-[15px] items-center justify-center text-xs font-medium"
                        >
                            <span
                                aria-hidden="true"
                                className={cn(
                                    isActive
                                        ? 'font-bold text-primary'
                                        : isToday
                                          ? 'text-flow-ink'
                                          : 'text-[#B5A49A]',
                                )}
                            >
                                {day}
                            </span>
                            {isActive && (
                                <span
                                    aria-hidden="true"
                                    className="absolute bottom-0 h-[5px] w-[5px] rounded-full border border-[#C8921F] bg-secondary"
                                />
                            )}
                            <span className="sr-only">
                                {DAY_NAMES[i]}: {isActive ? 'active' : isToday ? 'today, not yet active' : 'inactive'}
                            </span>
                        </span>
                    );
                })}
            </div>
        </>
    );

    if (currentStreak === 0) {
        return (
            <button
                type="button"
                onClick={onStartStreak}
                aria-label="Start your streak"
                className={cn(
                    shell,
                    'press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2',
                )}
            >
                {content}
            </button>
        );
    }

    return <div className={shell}>{content}</div>;
};

export default StreakTile;
