import React, { useState } from 'react';
import { Check, Flame } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StreakTileProps {
    currentStreak: number;
    /** Longest run of consecutive active days, in days. */
    longestStreak: number;
    /** Lifetime count of completed activity days ("Pulses"). */
    completedTotal: number;
    /** "YYYY-MM-DD" dates the user was active this week (Mon–Sun). */
    activeDays: string[];
    /** Called when the user taps the tile while their streak is 0. */
    onStartStreak: () => void;
}

/** Mon–Sun, matching the reference design. */
const DAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

/** Format a Date as "YYYY-MM-DD" in the user's local timezone (not UTC). */
function toLocalDateString(d: Date): string {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
}

/**
 * Streak card: this week's Mon–Sun activity (a flame per active day, a dot
 * under today) plus two stat tiles — completed total ("Pulses") and longest
 * streak. When the streak is 0 the whole card is a button that starts one.
 */
export const StreakTile: React.FC<StreakTileProps> = ({
    currentStreak,
    longestStreak,
    completedTotal,
    activeDays,
    onStartStreak,
}) => {
    const [today] = useState(() => new Date());
    const todayStr = toLocalDateString(today);

    // Monday-start week: JS getDay() is 0=Sunday, so shift Sunday back 6 days.
    const mondayOffset = (today.getDay() + 6) % 7;
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - mondayOffset);
    const weekDates = Array.from({ length: 7 }, (_, i) => {
        const d = new Date(startOfWeek);
        d.setDate(startOfWeek.getDate() + i);
        return toLocalDateString(d);
    });

    const shell =
        'flex w-full flex-col gap-2 rounded-[20px] border border-flow-border bg-white p-2.5 text-left';

    const content = (
        <>
            <div
                className="grid grid-cols-7 gap-0.5"
                role="group"
                aria-label="Activity this week"
            >
                {DAYS.map((label, i) => {
                    const date = weekDates[i];
                    const isActive = activeDays.includes(date);
                    const isToday = date === todayStr;
                    const isFuture = date > todayStr;
                    const stateLabel = isActive
                        ? 'active'
                        : isToday
                          ? 'today, not yet active'
                          : isFuture
                            ? 'upcoming'
                            : 'inactive';

                    return (
                        <div key={i} className="flex flex-col items-center gap-1">
                            <span
                                aria-hidden="true"
                                className="text-[11px] font-semibold leading-none text-flow-ink"
                            >
                                {label}
                            </span>
                            <span
                                aria-hidden="true"
                                className={cn(
                                    'relative inline-flex h-[26px] w-[26px] items-center justify-center rounded-full border',
                                    isActive
                                        ? 'border-primary/15 bg-primary/10'
                                        : isFuture
                                          ? 'border-flow-border bg-flow-bg'
                                          : 'border-primary/30 bg-white',
                                )}
                            >
                                {isActive ? (
                                    <Flame className="h-3.5 w-3.5 text-primary" />
                                ) : isFuture ? (
                                    // Future days: muted placeholder, never a check.
                                    <span className="h-[5px] w-[5px] rounded-full bg-[#D8CABE]" />
                                ) : null}
                            </span>
                            {/* Today marker: a small dot under the day circle. */}
                            <span
                                aria-hidden="true"
                                className={cn(
                                    'h-[5px] w-[5px] rounded-full',
                                    isToday && !isActive ? 'bg-primary' : 'bg-transparent',
                                )}
                            />
                            <span className="sr-only">
                                {DAY_NAMES[i]}: {stateLabel}
                            </span>
                        </div>
                    );
                })}
            </div>

            <div className="grid grid-cols-2 gap-1.5">
                <div className="rounded-[14px] border border-flow-border bg-white px-2 py-1.5">
                    <p className="flex items-center gap-1 text-[10.5px] leading-none text-flow-muted sm:text-[11px]">
                        <span
                            aria-hidden="true"
                            className="inline-flex h-[15px] w-[15px] shrink-0 items-center justify-center rounded-full bg-primary"
                        >
                            <Check className="h-[9px] w-[9px] text-white" strokeWidth={3.5} />
                        </span>
                        <span className="truncate">Completed total</span>
                    </p>
                    <p className="mt-1 text-[13px] font-semibold leading-tight text-flow-ink tabular-nums">
                        {completedTotal} {completedTotal === 1 ? 'Pulse' : 'Pulses'}
                    </p>
                </div>
                <div className="rounded-[14px] border border-flow-border bg-white px-2 py-1.5">
                    <p className="flex items-center gap-1 text-[10.5px] leading-none text-flow-muted sm:text-[11px]">
                        <Flame
                            className="h-[15px] w-[15px] shrink-0 text-secondary"
                            aria-hidden="true"
                        />
                        <span className="truncate">Longest streak</span>
                    </p>
                    <p className="mt-1 text-[13px] font-semibold leading-tight text-flow-ink tabular-nums">
                        {longestStreak} {longestStreak === 1 ? 'day' : 'days'}
                    </p>
                </div>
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
