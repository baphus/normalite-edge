import React from 'react';
import { Check, Flame } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { StreakState } from '@/lib/streak';
import { StreakWeekStrip } from '@/components/streak/StreakWeekStrip';

interface StreakTileProps {
    currentStreak: number;
    /** Longest run of consecutive active days, in days. */
    longestStreak: number;
    /** Lifetime count of completed activity days ("Pulses"). */
    completedTotal: number;
    /** Active "YYYY-MM-DD" dates (the week strip shows only this Mon–Sun week). */
    activeDays: string[];
    /** Called when the user taps the tile while their streak is 0. */
    onStartStreak: () => void;
    /** When provided, an active card becomes a button that opens streak details. */
    onOpenDetails?: () => void;
    /** "YYYY-MM-DD" dates protected by a Snow Day. */
    snowDates?: string[];
    state?: StreakState;
    endedStreak?: number | null;
}

/**
 * Streak card: this week's Mon–Sun activity (a flame per active day, a
 * snowflake per protected day, a dot under today) plus two stat tiles —
 * completed total ("Pulses") and longest streak. When the streak is 0 the
 * whole card is a button that starts one.
 */
export const StreakTile: React.FC<StreakTileProps> = ({
    currentStreak,
    longestStreak,
    completedTotal,
    activeDays,
    onStartStreak,
    onOpenDetails,
    snowDates = [],
    state,
    endedStreak,
}) => {
    const shell =
        'flex w-full flex-col gap-2 rounded-[20px] border border-flow-border bg-white p-2.5 text-left';

    const content = (
        <>
            <StreakWeekStrip activeDays={activeDays} snowDates={snowDates} />

            {state === 'ENDED' && (
                <p className="rounded-xl bg-streak-ember-soft px-2 py-1.5 text-xs leading-snug text-streak-ink">
                    Your {endedStreak ?? longestStreak}-day streak ended — no pressure. Start again
                    whenever you're ready.
                </p>
            )}

            <div className="grid grid-cols-2 gap-1.5">
                <div className="rounded-[14px] border border-flow-border bg-white px-2 py-1.5">
                    <p className="flex items-center gap-1 text-xs leading-none text-flow-muted">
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
                    <p className="flex items-center gap-1 text-xs leading-none text-flow-muted">
                        <Flame
                            className="h-[15px] w-[15px] shrink-0 text-streak-ember"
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
        const ended = state === 'ENDED';
        return (
            <button
                type="button"
                onClick={onStartStreak}
                aria-label={ended ? 'Restart your streak' : 'Start your streak'}
                className={cn(
                    shell,
                    'press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2',
                )}
            >
                {content}
            </button>
        );
    }

    if (onOpenDetails) {
        return (
            <button
                type="button"
                onClick={onOpenDetails}
                aria-label={`${currentStreak}-day streak. View streak details`}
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
