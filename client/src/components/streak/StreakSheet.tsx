import React from 'react';
import { Snowflake } from 'lucide-react';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useStreakContext } from '@/contexts/StreakContext';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { nextMilestone, type StreakState } from '@/lib/streak';
import { StreakFlame } from '@/components/streak/StreakFlame';
import { StreakWeekStrip } from '@/components/streak/StreakWeekStrip';
import { StreakReminderControls } from '@/components/streak/StreakReminderControls';

interface StreakSheetProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onStartStreak: () => void;
}

function stateCopy(
    state: StreakState,
    currentStreak: number,
    longestStreak: number,
    endedStreak: number | null,
    endedOn: string | null,
): { label: string; headline: string; body: string } {
    switch (state) {
        case 'ON_TRACK':
            return {
                label: 'On track',
                headline: `${currentStreak} ${currentStreak === 1 ? 'day' : 'days'}`,
                body: "Today's spark is lit. One small action tomorrow keeps it glowing.",
            };
        case 'COOLING':
            return {
                label: 'Cooling',
                headline: `${currentStreak} ${currentStreak === 1 ? 'day' : 'days'}`,
                body: `Your ${currentStreak}-day streak is still alive. One daily question today keeps it warm — no pressure.`,
            };
        case 'FROZEN':
            return {
                label: 'Protected by a Snow Day',
                headline: `${currentStreak} ${currentStreak === 1 ? 'day' : 'days'}`,
                body: "A Snow Day covered yesterday. Today's action keeps your streak moving.",
            };
        case 'ENDED': {
            const ended = endedStreak ?? longestStreak;
            const endedDate = endedOn
                ? new Date(`${endedOn}T00:00:00`).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                  })
                : null;
            return {
                label: 'Ended',
                headline: `${ended} ${ended === 1 ? 'day' : 'days'}`,
                body: `Your ${ended}-day streak ended${endedDate ? ` on ${endedDate}` : ''}. Your best is still ${longestStreak} ${longestStreak === 1 ? 'day' : 'days'} — start again whenever you're ready.`,
            };
        }
        default:
            return {
                label: 'No streak yet',
                headline: 'Day 1 starts with one action',
                body: 'Daily questions, study decks, and mock exams all count. Pick whichever feels easiest today.',
            };
    }
}

function flameVariantFor(state: StreakState) {
    if (state === 'FROZEN') return 'snow' as const;
    if (state === 'COOLING') return 'cooling' as const;
    if (state === 'ENDED') return 'ended' as const;
    return 'ember' as const;
}

export const StreakSheet: React.FC<StreakSheetProps> = ({ open, onOpenChange, onStartStreak }) => {
    const isDesktop = useMediaQuery('(min-width: 1024px)');
    const {
        streakCount,
        longestStreak,
        activeDays,
        state,
        endedStreak,
        endedOn,
        snowDays,
        history,
    } = useStreakContext();

    const copy = stateCopy(state, streakCount, longestStreak, endedStreak, endedOn);
    const next = nextMilestone(streakCount);
    const progressPct = next ? Math.min(100, Math.round((streakCount / next) * 100)) : 100;
    const activeHistoryCount = history.filter((day) => day.status === 'active').length;
    const snowHistoryCount = history.filter((day) => day.status === 'snow').length;
    const canStart = state === 'ENDED' || state === 'NONE';

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent
                side={isDesktop ? 'right' : 'bottom'}
                className={cn(
                    'flex flex-col gap-0 overflow-hidden bg-white p-0 font-lexend',
                    isDesktop
                        ? 'w-full max-w-md border-l border-flow-border'
                        : 'mx-auto max-h-[88dvh] w-full max-w-lg rounded-t-[26px] border-0',
                )}
            >
                <div
                    className={cn(
                        'min-h-0 flex-1 space-y-5 overflow-y-auto',
                        isDesktop ? 'p-5 pt-6' : 'px-4 pb-5 pt-2',
                    )}
                >
                <SheetHeader className="pr-8">
                    <SheetTitle className="text-base font-semibold text-flow-ink">
                        Streak details
                    </SheetTitle>
                    <SheetDescription className="text-xs text-flow-muted">
                        Your Ember &amp; Frost progress, Snow Days, and reminders.
                    </SheetDescription>
                </SheetHeader>

                {/* Status hero */}
                <section
                    aria-label="Current streak status"
                    className="flex items-center gap-4 rounded-2xl border border-streak-ember/20 bg-gradient-to-br from-streak-ember-soft to-white p-4"
                >
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-streak-ember/15 bg-white">
                        <StreakFlame size={42} variant={flameVariantFor(state)} />
                    </div>
                    <div className="min-w-0">
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-streak-ember-deep">
                            {copy.label}
                        </p>
                        {state === 'NONE' ? (
                            <p className="mt-0.5 text-lg leading-tight text-streak-ink">
                                {copy.headline}
                            </p>
                        ) : (
                            <p className="mt-0.5 text-[32px] leading-none text-streak-ink">
                                {copy.headline}
                            </p>
                        )}
                        <p className="mt-1.5 text-xs leading-relaxed text-flow-muted">{copy.body}</p>
                    </div>
                </section>

                {canStart && (
                    <Button
                        type="button"
                        onClick={onStartStreak}
                        className="min-h-11 w-full rounded-xl bg-primary text-xs font-semibold text-primary-foreground"
                    >
                        {state === 'ENDED' ? 'Start again' : 'Start your streak'}
                    </Button>
                )}

                {/* This week */}
                <section aria-label="This week" className="space-y-2">
                    <h3 className="text-xs font-semibold text-flow-ink">This week</h3>
                    <div className="rounded-2xl border border-flow-border bg-white p-3">
                        <StreakWeekStrip activeDays={activeDays} snowDates={snowDays.protectedDates} />
                    </div>
                </section>

                {/* Snow Day balance */}
                <section
                    aria-label="Snow Days"
                    className="rounded-2xl border border-streak-frost/40 bg-streak-frost-soft p-4"
                >
                    <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                            <Snowflake
                                className="h-4 w-4 text-streak-frost-deep"
                                aria-hidden="true"
                            />
                            <h3 className="text-xs font-semibold text-streak-frost-deep">Snow Days</h3>
                        </div>
                        <span className="text-xs font-semibold text-streak-frost-deep tabular-nums">
                            {snowDays.remainingThisMonth} of {snowDays.allowance} left this month
                        </span>
                    </div>
                    <div className="mt-2.5 flex items-center gap-1.5" aria-hidden="true">
                        {Array.from({ length: snowDays.allowance }, (_, i) => {
                            const available = i < snowDays.remainingThisMonth;
                            return (
                                <span
                                    key={i}
                                    className={cn(
                                        'inline-flex h-7 w-7 items-center justify-center rounded-full border',
                                        available
                                            ? 'border-streak-frost-deep/25 bg-white text-streak-frost-deep'
                                            : 'border-streak-frost-deep/10 bg-streak-frost-deep/10 text-streak-frost-deep/35',
                                    )}
                                >
                                    <Snowflake className="h-3.5 w-3.5" />
                                </span>
                            );
                        })}
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-streak-frost-deep/85">
                        Two Snow Days arrive automatically each month — no need to equip them. They protect
                        missed days, including in a row, without adding to your streak count.
                    </p>
                </section>

                {/* Milestone progress */}
                <section aria-label="Milestone progress" className="space-y-2">
                    <h3 className="text-xs font-semibold text-flow-ink">Next milestone</h3>
                    <div className="rounded-2xl border border-flow-border bg-white p-3">
                        {next ? (
                            <>
                                <div className="flex items-baseline justify-between gap-2">
                                    <span className="text-xs font-semibold text-flow-ink tabular-nums">
                                        {streakCount} / {next} days
                                    </span>
                                    <span className="text-[11px] text-flow-muted">
                                        {next - streakCount}{' '}
                                        {next - streakCount === 1 ? 'day' : 'days'} to go
                                    </span>
                                </div>
                                <div
                                    className="mt-2 h-2 overflow-hidden rounded-full bg-flow-track"
                                    role="progressbar"
                                    aria-label={`Progress to ${next}-day milestone`}
                                    aria-valuemin={0}
                                    aria-valuemax={next}
                                    aria-valuenow={Math.min(streakCount, next)}
                                >
                                    <div
                                        className="h-full rounded-full bg-streak-ember transition-[width]"
                                        style={{ width: `${progressPct}%` }}
                                    />
                                </div>
                            </>
                        ) : (
                            <p className="text-xs leading-relaxed text-flow-muted">
                                Every milestone reached — {streakCount} days and counting.
                            </p>
                        )}
                    </div>
                </section>

                {/* History */}
                <section aria-label="Last 30 days" className="space-y-2">
                    <h3 className="text-xs font-semibold text-flow-ink">Last 30 days</h3>
                    <div className="rounded-2xl border border-flow-border bg-white p-3">
                        {history.length > 0 ? (
                            <div
                                role="img"
                                aria-label={`Last 30 days: ${activeHistoryCount} active ${activeHistoryCount === 1 ? 'day' : 'days'} and ${snowHistoryCount} Snow ${snowHistoryCount === 1 ? 'Day' : 'Days'}.`}
                                className="grid grid-cols-[repeat(15,minmax(0,1fr))] gap-1.5"
                            >
                                {history.map((day) => (
                                    <span
                                        key={day.date}
                                        aria-hidden="true"
                                        title={`${day.date}: ${day.status}`}
                                        className={cn(
                                            'aspect-square w-full',
                                            day.status === 'active'
                                                ? 'rounded-full bg-streak-ember'
                                                : day.status === 'snow'
                                                  ? 'rotate-45 rounded-[3px] bg-streak-frost-deep'
                                                  : 'rounded-full border border-flow-border bg-flow-bg',
                                        )}
                                    />
                                ))}
                            </div>
                        ) : (
                            <p className="text-xs leading-relaxed text-flow-muted">
                                No history yet — your first active day starts the map.
                            </p>
                        )}
                        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-flow-muted">
                            <span className="inline-flex items-center gap-1.5">
                                <span
                                    aria-hidden="true"
                                    className="h-2.5 w-2.5 rounded-full bg-streak-ember"
                                />
                                Active
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                                <span
                                    aria-hidden="true"
                                    className="h-2.5 w-2.5 rotate-45 rounded-[2px] bg-streak-frost-deep"
                                />
                                Snow Day
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                                <span
                                    aria-hidden="true"
                                    className="h-2.5 w-2.5 rounded-full border border-flow-border bg-flow-bg"
                                />
                                No activity
                            </span>
                        </div>
                    </div>
                </section>

                {/* Reminders */}
                <section aria-label="Reminders" className="space-y-2">
                    <h3 className="text-xs font-semibold text-flow-ink">Reminders</h3>
                    <div className="rounded-2xl border border-flow-border bg-white p-4">
                        <StreakReminderControls />
                    </div>
                </section>
                </div>
            </SheetContent>
        </Sheet>
    );
};

export default StreakSheet;
