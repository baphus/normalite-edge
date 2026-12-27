import React from 'react';
import { CircularProgressRing } from '@/components/exam/CircularProgressRing';
import { cn } from '@/lib/utils';

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'pending' | 'error';

export interface TimerHeaderProps {
    /** Remaining seconds from the session's authoritative clock. */
    remainingSeconds: number;
    /** Total seconds of the current countdown, used for the ring fraction. */
    totalSeconds: number;
    /** Threshold warning message announced through the live region. */
    timerWarning?: string | null;
    examTitle: string;
    subject: string;
    /** e.g. "Section A (3/5)". */
    sectionLabel: string;
    saveStatus: SaveStatus;
    isOnline: boolean;
    /** Extra header controls (flag, submit, etc.) rendered on the right. */
    children?: React.ReactNode;
}

const SAVE_STATUS_LABELS: Record<SaveStatus, string> = {
    idle: 'Idle',
    saving: 'Saving…',
    saved: 'Saved',
    pending: 'Pending sync',
    error: 'Save failed',
};

const SAVE_STATUS_TONES: Record<SaveStatus, string> = {
    idle: 'border-slate-200 bg-slate-100 text-slate-500',
    saving: 'border-slate-200 bg-slate-100 text-slate-700',
    saved: 'border-slate-200 bg-slate-100 text-slate-600',
    pending: 'border-amber-200 bg-amber-50 text-amber-700',
    error: 'border-red-200 bg-red-50 text-red-700',
};

/** `< 1h` → `MM:SS`, `≥ 1h` → `HH:MM:SS`. */
const formatClockTime = (seconds: number): string => {
    const total = Math.max(0, Math.floor(seconds));
    const hours = Math.floor(total / 3600);
    const minutes = Math.floor((total % 3600) / 60);
    const secs = total % 60;
    const pad = (value: number) => String(value).padStart(2, '0');
    return hours > 0
        ? `${pad(hours)}:${pad(minutes)}:${pad(secs)}`
        : `${pad(minutes)}:${pad(secs)}`;
};

const TimerHeader: React.FC<TimerHeaderProps> = ({
    remainingSeconds,
    totalSeconds,
    timerWarning,
    examTitle,
    subject,
    sectionLabel,
    saveStatus,
    isOnline,
    children,
}) => {
    const value = Math.min(1, Math.max(0, remainingSeconds / Math.max(1, totalSeconds)));
    const label = formatClockTime(remainingSeconds);

    return (
        <header className="flex shrink-0 items-center justify-between gap-2 border-b border-slate-100 bg-white px-3 py-2.5 sm:px-5">
            <CircularProgressRing
                value={value}
                label={label}
                sizeRem={3.5}
            />

            <div className="min-w-0 flex-1 text-center">
                <h2 className="truncate text-xs font-semibold leading-tight text-slate-900 sm:text-sm">
                    {examTitle}
                </h2>
                <p className="truncate text-xs font-medium text-slate-400">
                    {subject} · {sectionLabel}
                </p>
            </div>

            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
                <span
                    className={cn(
                        'inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-semibold',
                        isOnline
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                            : 'border-amber-200 bg-amber-50 text-amber-700',
                    )}
                >
                    <span
                        className={cn(
                            'h-1.5 w-1.5 rounded-full',
                            isOnline ? 'bg-emerald-500' : 'bg-amber-500',
                        )}
                        aria-hidden="true"
                    />
                    {isOnline ? 'Online' : 'Offline'}
                </span>

                <span
                    data-guide="exam-take-save-status"
                    role="status"
                    className={cn(
                        'inline-flex items-center whitespace-nowrap rounded-md border px-1.5 py-0.5 text-[11px] font-semibold sm:px-2',
                        SAVE_STATUS_TONES[saveStatus],
                    )}
                >
                    {SAVE_STATUS_LABELS[saveStatus]}
                </span>

                {children}
            </div>

            {/* Visually-hidden live region announcing 5m / 2m / 30s warnings. */}
            <span
                aria-live="polite"
                role="status"
                className="sr-only"
                data-testid="timer-live-region"
            >
                {timerWarning}
            </span>
        </header>
    );
};

export default TimerHeader;
