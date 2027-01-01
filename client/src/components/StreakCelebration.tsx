import React, { useContext, useEffect, useRef } from 'react';
import { Flame, X } from 'lucide-react';
import { MotionPreferenceContext } from '@/contexts/MotionContext';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import type { StreakMoment } from '@/lib/streak';
import { StreakFlame } from '@/components/streak/StreakFlame';

interface StreakCelebrationProps {
    moment: StreakMoment | null;
    onDismiss: () => void;
}

const DAILY_DURATION_MS = 2800;
const SNOW_DURATION_MS = 6000;

const EMBER_PARTICLES = Array.from({ length: 14 }, (_, i) => ({
    left: `${8 + ((i * 37) % 84)}%`,
    bottom: `${10 + ((i * 23) % 30)}%`,
    delay: `${(i * 0.17) % 1.4}s`,
    duration: `${2.2 + ((i * 13) % 16) / 10}s`,
    drift: `${((i % 5) - 2) * 9}px`,
    size: 3 + (i % 3),
}));

const FROST_PARTICLES = Array.from({ length: 12 }, (_, i) => ({
    left: `${6 + ((i * 41) % 88)}%`,
    top: `${4 + ((i * 19) % 24)}%`,
    delay: `${(i * 0.21) % 1.6}s`,
    duration: `${2.6 + ((i * 17) % 18) / 10}s`,
    drift: `${((i % 5) - 2) * 8}px`,
    size: 3 + (i % 3),
}));

const Particles: React.FC<{ variant: 'ember' | 'snow' }> = ({ variant }) => {
    if (variant === 'snow') {
        return (
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
                {FROST_PARTICLES.map((p, i) => (
                    <span
                        key={`frost-${i}`}
                        className="streak-particle streak-particle--frost absolute rounded-sm bg-streak-frost"
                        style={
                            {
                                left: p.left,
                                top: p.top,
                                width: p.size,
                                height: p.size,
                                opacity: 0.7,
                                '--delay': p.delay,
                                '--dur': p.duration,
                                '--drift': p.drift,
                                transform: 'rotate(45deg)',
                            } as React.CSSProperties
                        }
                    />
                ))}
                {EMBER_PARTICLES.slice(0, 6).map((p, i) => (
                    <span
                        key={`snow-ember-${i}`}
                        className="streak-particle streak-particle--ember absolute rounded-full bg-streak-ember"
                        style={
                            {
                                left: p.left,
                                bottom: p.bottom,
                                width: p.size,
                                height: p.size,
                                opacity: 0.75,
                                '--delay': p.delay,
                                '--dur': p.duration,
                                '--drift': p.drift,
                            } as React.CSSProperties
                        }
                    />
                ))}
            </div>
        );
    }

    return (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            {EMBER_PARTICLES.map((p, i) => (
                <span
                    key={`ember-${i}`}
                    className="streak-particle streak-particle--ember absolute rounded-full bg-streak-ember"
                    style={
                        {
                            left: p.left,
                            bottom: p.bottom,
                            width: p.size,
                            height: p.size,
                            opacity: 0.8,
                            '--delay': p.delay,
                            '--dur': p.duration,
                            '--drift': p.drift,
                        } as React.CSSProperties
                    }
                />
            ))}
            {FROST_PARTICLES.slice(0, 4).map((p, i) => (
                <span
                    key={`ember-frost-${i}`}
                    className="streak-particle streak-particle--frost absolute rounded-sm bg-streak-gold"
                    style={
                        {
                            left: p.left,
                            top: p.top,
                            width: p.size,
                            height: p.size,
                            opacity: 0.6,
                            '--delay': p.delay,
                            '--dur': p.duration,
                            '--drift': p.drift,
                            transform: 'rotate(45deg)',
                        } as React.CSSProperties
                    }
                />
            ))}
        </div>
    );
};

/**
 * Tiered streak moments:
 * - daily: brief, non-blocking pill
 * - snow: distinct snowy-flame card
 * - milestone / personal-best: full dismissible dialog
 * Reduced motion swaps particles and motion for a calm fade/card.
 */
const StreakCelebration: React.FC<StreakCelebrationProps> = ({ moment, onDismiss }) => {
    const reducedMotion = useContext(MotionPreferenceContext)?.reducedMotion ?? false;
    const onDismissRef = useRef(onDismiss);

    useEffect(() => {
        onDismissRef.current = onDismiss;
    }, [onDismiss]);

    const kind = moment?.kind;
    useEffect(() => {
        if (kind !== 'daily' && kind !== 'snow') return;
        const timer = window.setTimeout(
            () => onDismissRef.current(),
            kind === 'daily' ? DAILY_DURATION_MS : SNOW_DURATION_MS,
        );
        return () => window.clearTimeout(timer);
    }, [kind, moment]);

    if (!moment) return null;

    if (moment.kind === 'milestone' || moment.kind === 'personal-best') {
        const isMilestone = moment.kind === 'milestone';
        return (
            <Dialog open onOpenChange={(open) => !open && onDismiss()}>
                <DialogContent
                    className="overflow-hidden border-streak-ember/25 bg-white p-0 sm:max-w-md"
                    data-testid="streak-celebration"
                >
                    {!reducedMotion && <Particles variant="ember" />}
                    <div className="relative flex flex-col items-center gap-3 px-6 pb-6 pt-9 text-center">
                        <StreakFlame size={56} variant={isMilestone ? 'ember' : 'snow'} />
                        <div
                            className={cn(
                                'text-[72px] font-semibold leading-none text-streak-ink',
                                !reducedMotion && 'animate-[streak-numeral-in_500ms_cubic-bezier(0.32,0.72,0,1)_both]',
                            )}
                            aria-label={`${moment.streak} day streak`}
                        >
                            {moment.streak}
                        </div>
                        <DialogTitle className="text-base font-semibold text-streak-ink">
                            {isMilestone
                                ? `${moment.streak}-day milestone`
                                : 'New personal best'}
                        </DialogTitle>
                        <DialogDescription className="max-w-xs text-xs leading-relaxed text-flow-muted">
                            {isMilestone
                                ? `${moment.streak} days of steady practice. That's worth pausing for — your future self will thank you.`
                                : `You just beat your best run. ${moment.streak} days and counting — keep going at your own pace.`}
                        </DialogDescription>
                        <button
                            type="button"
                            onClick={onDismiss}
                            className="press mt-2 inline-flex min-h-10 items-center justify-center rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                        >
                            Keep going
                        </button>
                    </div>
                </DialogContent>
            </Dialog>
        );
    }

    if (moment.kind === 'snow') {
        return (
            <div
                role="status"
                aria-live="polite"
                data-testid="streak-celebration"
                className={cn(
                    'fixed bottom-4 left-1/2 z-[90] flex w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 items-start gap-3 rounded-2xl border border-streak-frost/40 bg-white p-4 shadow-lg',
                    !reducedMotion && 'animate-[streak-card-in_300ms_cubic-bezier(0.32,0.72,0,1)_both]',
                )}
            >
                {!reducedMotion && (
                    <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl">
                        <Particles variant="snow" />
                    </div>
                )}
                <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-streak-frost-soft">
                    <StreakFlame size={28} variant="snow" />
                </div>
                <div className="relative min-w-0 flex-1">
                    <p className="text-xs font-semibold text-streak-ink">
                        A Snow Day covered a missed day
                    </p>
                    <p className="mt-0.5 text-xs leading-relaxed text-flow-muted">
                        {moment.streak > 0
                            ? `We used one of your monthly Snow Days automatically. Your ${moment.streak}-day streak is still safe.`
                            : 'We used one of your monthly Snow Days automatically to protect your progress.'}
                    </p>
                </div>
                <button
                    type="button"
                    onClick={onDismiss}
                    aria-label="Dismiss Snow Day notice"
                    className="relative inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-flow-muted hover:bg-streak-frost-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-streak-frost-deep"
                >
                    <X className="h-4 w-4" aria-hidden="true" />
                </button>
            </div>
        );
    }

    return (
        <div
            role="status"
            aria-live="polite"
            data-testid="streak-celebration"
            className={cn(
                'pointer-events-none fixed bottom-5 left-1/2 z-[90] flex -translate-x-1/2 items-center gap-2 rounded-full border border-streak-ember/20 bg-white px-4 py-2 shadow-md',
                !reducedMotion && 'animate-[streak-daily-in_2800ms_ease-out_both]',
            )}
        >
            <StreakFlame size={22} variant="ember" />
            <span className="text-xs font-semibold text-streak-ink">
                Day {moment.streak} — today's spark is lit.
            </span>
            <Flame className="h-3.5 w-3.5 text-streak-ember" aria-hidden="true" />
        </div>
    );
};

export default StreakCelebration;
