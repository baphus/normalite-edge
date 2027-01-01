import React, { useState } from 'react';
import { Flame, Snowflake } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toLocalDateKey } from '@/lib/streak';

const DAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

interface StreakWeekStripProps {
    /** Active "YYYY-MM-DD" dates; only the current Monday–Sunday week is rendered. */
    activeDays: string[];
    /** "YYYY-MM-DD" dates protected by a Snow Day. */
    snowDates?: string[];
    /** Injectable clock for tests. */
    today?: Date;
}

export const StreakWeekStrip: React.FC<StreakWeekStripProps> = ({
    activeDays,
    snowDates = [],
    today: todayProp,
}) => {
    const [today] = useState(() => todayProp ?? new Date());
    const todayStr = toLocalDateKey(today);

    // Monday-start week: JS getDay() is 0=Sunday, so shift Sunday back 6 days.
    const mondayOffset = (today.getDay() + 6) % 7;
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - mondayOffset);
    const weekDates = Array.from({ length: 7 }, (_, i) => {
        const d = new Date(startOfWeek);
        d.setDate(startOfWeek.getDate() + i);
        return toLocalDateKey(d);
    });

    return (
        <div className="grid grid-cols-7 gap-0.5" role="group" aria-label="Activity this week">
            {DAYS.map((label, i) => {
                const date = weekDates[i];
                const isActive = activeDays.includes(date);
                const isSnow = !isActive && snowDates.includes(date);
                const isToday = date === todayStr;
                const isFuture = date > todayStr;
                const stateLabel = isActive
                    ? 'active'
                    : isSnow
                      ? 'snow day'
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
                                    ? 'border-streak-ember/20 bg-streak-ember-soft'
                                    : isSnow
                                      ? 'border-streak-frost/50 bg-streak-frost-soft'
                                      : isFuture
                                        ? 'border-dashed border-flow-border bg-transparent'
                                        : 'border-primary/30 bg-white',
                                isToday && 'ring-2 ring-primary/20',
                            )}
                        >
                            {isActive ? (
                                <Flame className="h-3.5 w-3.5 text-streak-ember-deep" />
                            ) : isSnow ? (
                                <Snowflake className="h-3.5 w-3.5 text-streak-frost-deep" />
                            ) : null}
                        </span>
                        <span className="sr-only">
                            {DAY_NAMES[i]}: {stateLabel}
                        </span>
                    </div>
                );
            })}
        </div>
    );
};

export default StreakWeekStrip;
