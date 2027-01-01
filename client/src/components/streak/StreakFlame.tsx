import React, { useContext, useId } from 'react';
import { MotionPreferenceContext } from '@/contexts/MotionContext';
import { cn } from '@/lib/utils';

export type StreakFlameVariant = 'ember' | 'snow' | 'cooling' | 'ended';

interface StreakFlameProps {
    size?: number;
    variant?: StreakFlameVariant;
    /** Allow the gentle breathe animation when the user has not reduced motion. */
    breathe?: boolean;
    className?: string;
}

/**
 * Layered flame mark for the Ember & Frost streak language. `snow` is the
 * distinct snowy-flame used for Snow Days and frozen streaks.
 */
export const StreakFlame: React.FC<StreakFlameProps> = ({
    size = 24,
    variant = 'ember',
    breathe = true,
    className,
}) => {
    const rawId = useId();
    const id = rawId.replace(/:/g, '');
    const reducedMotion = useContext(MotionPreferenceContext)?.reducedMotion ?? false;

    const outerFill =
        variant === 'snow'
            ? `url(#frost-outer-${id})`
            : variant === 'ended'
              ? 'var(--streak-ink)'
              : `url(#ember-outer-${id})`;
    const innerFill =
        variant === 'snow'
            ? 'var(--streak-frost-soft)'
            : variant === 'ended'
              ? 'var(--streak-ember-soft)'
              : 'var(--streak-gold)';
    const outerOpacity =
        variant === 'ended' ? 0.28 : variant === 'cooling' ? 0.72 : 1;
    const innerOpacity = variant === 'ended' ? 0.35 : variant === 'cooling' ? 0.8 : 1;

    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 48 64"
            fill="none"
            aria-hidden="true"
            className={cn(
                breathe && !reducedMotion && variant !== 'ended' && variant !== 'cooling' && 'streak-flame-breathe',
                className,
            )}
            style={{ overflow: 'visible' }}
        >
            <defs>
                <linearGradient id={`ember-outer-${id}`} x1="24" y1="4" x2="24" y2="60" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="var(--streak-ember)" />
                    <stop offset="100%" stopColor="var(--streak-ember-deep)" />
                </linearGradient>
                <linearGradient id={`frost-outer-${id}`} x1="24" y1="4" x2="24" y2="60" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="var(--streak-frost)" />
                    <stop offset="100%" stopColor="var(--streak-frost-deep)" />
                </linearGradient>
            </defs>
            <path
                d="M24 3C28.5 14 40 20 40 36.5C40 50 33 59.5 24 61C15 59.5 8 50 8 36.5C8 26.5 14.5 21 18 13.5C19.6 17.6 21 20.2 23 22.2C24 15.5 24 9.5 24 3Z"
                fill={outerFill}
                opacity={outerOpacity}
            />
            {variant === 'snow' ? (
                <path
                    d="M24 24C29.4 31 34 37 34 44.5C34 52.5 29.6 58 24 59C18.4 58 14 52.5 14 44.5C14 39 17.5 34.5 20 30.5C21 34 22 36 24 38C24 33 24 28.5 24 24Z"
                    fill={innerFill}
                    opacity={0.92}
                />
            ) : (
                <path
                    d="M25 28C29 33.5 33 38 33 45C33 53.5 29.2 58.5 24 59.5C18.8 58.5 15 53.5 15 45C15 40.5 17.8 36.5 20 32.5C21.2 36 22.3 38.2 24 40.2C24 36.2 24 32.2 25 28Z"
                    fill={innerFill}
                    opacity={innerOpacity}
                />
            )}
            {variant === 'snow' && (
                <ellipse cx="24" cy="47" rx="3.4" ry="5.2" fill="var(--streak-ember)" opacity="0.85" />
            )}
        </svg>
    );
};

export default StreakFlame;
