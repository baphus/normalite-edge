import React from 'react';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';

/** The LET headline passing mark is a 75% general average. */
const PASS_MARK = 75;

/** Ring geometry — viewBox "0 0 44 44", r=17 at (22,22), stroke-width 5. */
const RADIUS = 17;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

interface ReadinessTileProps {
    /** Overall average across submitted mocks, 0–100. */
    average: number;
    /** Number of submitted mock attempts. */
    submittedCount: number;
    /** True when there is at least one score to show. */
    hasAttempts: boolean;
}

const ringShell = 'flex min-h-[72px] items-center gap-2 rounded-[20px] border border-flow-border bg-white p-2.5';

/**
 * Compact readiness tile for the reviewee dashboard: the overall mock average
 * against the 75% LET pass mark. Status is stated in text (not colour alone).
 */
export const ReadinessTile: React.FC<ReadinessTileProps> = ({
    average,
    submittedCount,
    hasAttempts,
}) => {
    if (!hasAttempts) {
        return (
            <Link
                to="/exams"
                className={cn(
                    ringShell,
                    'press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2',
                )}
            >
                <svg width="44" height="44" viewBox="0 0 44 44" className="shrink-0" aria-hidden="true">
                    <circle cx="22" cy="22" r={RADIUS} fill="none" stroke="#EFE4D8" strokeWidth="5" />
                    <text
                        x="22"
                        y="26.3"
                        textAnchor="middle"
                        fill="#230f0f"
                        style={{ fontFamily: 'Lexend, sans-serif', fontWeight: 700, fontSize: 12 }}
                    >
                        —
                    </text>
                </svg>
                <div className="min-w-0">
                    <p className="text-xs leading-tight text-flow-muted">Mock avg</p>
                    <p className="text-[12.5px] font-semibold leading-snug text-flow-ink">No mocks yet</p>
                    <p className="text-xs font-semibold leading-snug text-primary">Browse exams</p>
                </div>
            </Link>
        );
    }

    const clamped = Math.min(100, Math.max(0, average));
    const meetsPassMark = average >= PASS_MARK;
    const pointsToPass = Math.max(0, PASS_MARK - average);
    const dashOffset = CIRCUMFERENCE * (1 - clamped / 100);

    return (
        <div className={ringShell}>
            <svg width="44" height="44" viewBox="0 0 44 44" className="shrink-0" aria-hidden="true">
                <circle cx="22" cy="22" r={RADIUS} fill="none" stroke="#EFE4D8" strokeWidth="5" />
                <circle
                    cx="22"
                    cy="22"
                    r={RADIUS}
                    fill="none"
                    stroke={meetsPassMark ? '#2E7D4F' : '#7A1E1E'}
                    strokeWidth="5"
                    strokeLinecap="round"
                    strokeDasharray={CIRCUMFERENCE}
                    strokeDashoffset={dashOffset}
                    transform="rotate(-90 22 22)"
                    className="flow-ring"
                />
                <text
                    x="22"
                    y="26.3"
                    textAnchor="middle"
                    fill="#230f0f"
                    style={{ fontFamily: 'Lexend, sans-serif', fontWeight: 700, fontSize: 12 }}
                >
                    {average}
                </text>
            </svg>
            <div className="min-w-0">
                <p className="text-xs leading-tight text-flow-muted">Mock avg</p>
                <p
                    className={cn(
                        'text-[12.5px] font-semibold leading-snug',
                        meetsPassMark ? 'text-emerald-700' : 'text-primary',
                    )}
                >
                    {meetsPassMark
                        ? `Above ${PASS_MARK}%`
                        : `${pointsToPass} pt${pointsToPass === 1 ? '' : 's'} to ${PASS_MARK}%`}
                </p>
                <span className="sr-only">
                    {average}% average
                    {submittedCount > 0
                        ? ` across ${submittedCount} submitted mock${submittedCount === 1 ? '' : 's'}`
                        : ''}
                </span>
            </div>
        </div>
    );
};

export default ReadinessTile;
