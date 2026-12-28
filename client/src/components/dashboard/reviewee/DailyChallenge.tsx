import React, { useEffect, useRef, useState } from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { animate, motion, useMotionValue, useTransform, type PanInfo } from 'motion/react';
import { ArrowRight, CheckCircle2, X, XCircle, Zap } from 'lucide-react';
import { useMotionPreference } from '@/contexts/MotionContext';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import type { ChoiceKey } from './types';
import type { DailyQuestionState } from './useDailyQuestion';

const CHOICES: ChoiceKey[] = ['A', 'B', 'C', 'D'];

interface DailyChallengeProps {
    daily: DailyQuestionState;
    streakCount: number;
}

/**
 * Daily question card + bottom-sheet answer surface. Tapping "Answer now"
 * opens a draggable sheet (grab handle, scrim follows the drag, velocity
 * dismissal). Choosing an option submits immediately; the result, correct
 * answer and rationalization appear in the same sheet.
 */
export const DailyChallenge: React.FC<DailyChallengeProps> = ({ daily, streakCount }) => {
    const { question, loading, error, result, submitting } = daily;

    const openSheet = () => {
        daily.clearError();
        daily.setSheetOpen(true);
    };

    return (
        <>
            <Card
                id="daily-challenge"
                data-guide="dashboard-daily-challenge"
                className="rounded-[20px] border border-flow-border bg-white p-3 shadow-none"
            >
                <div className="flex items-center gap-2">
                    <span
                        className={cn(
                            'inline-flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-[9px]',
                            result
                                ? result.isCorrect
                                    ? 'bg-[#EAF4EC] text-[#1B4B31]'
                                    : 'bg-[#FBECEA] text-[#7A1D16]'
                                : 'bg-flow-gold-soft text-primary',
                        )}
                    >
                        {result ? (
                            result.isCorrect ? (
                                <CheckCircle2 className="h-[15px] w-[15px]" aria-hidden="true" />
                            ) : (
                                <XCircle className="h-[15px] w-[15px]" aria-hidden="true" />
                            )
                        ) : (
                            <Zap className="h-[15px] w-[15px]" aria-hidden="true" />
                        )}
                    </span>
                    <p className="text-[13px] font-semibold leading-tight text-flow-ink">
                        Daily question
                    </p>
                    {result && (
                        <span
                            className={cn(
                                'inline-flex items-center gap-1 text-xs font-semibold leading-none',
                                result.isCorrect ? 'text-[#1B4B31]' : 'text-[#7A1D16]',
                            )}
                        >
                            {result.isCorrect ? (
                                <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                            ) : (
                                <XCircle className="h-3 w-3" aria-hidden="true" />
                            )}
                            {result.isCorrect ? 'Correct' : 'Not quite'}
                        </span>
                    )}
                </div>

                {loading ? (
                    <div className="my-2 space-y-1.5" aria-hidden="true">
                        <div className="h-3 w-full rounded-full bg-flow-track" />
                        <div className="h-3 w-4/5 rounded-full bg-flow-track" />
                        <span className="sr-only">Loading today&apos;s question…</span>
                    </div>
                ) : question ? (
                    <p className="mb-3 mt-2 font-serif text-[17px] font-medium leading-[1.25] tracking-[-0.01em] text-flow-ink">
                        {question.questionText}
                    </p>
                ) : (
                    <p className="mb-2 mt-1.5 text-[12.5px] leading-[1.42] text-flow-muted">
                        {error || 'No question available today.'}
                    </p>
                )}

                {question && result ? (
                    <button
                        type="button"
                        onClick={openSheet}
                        className="press ml-auto flex items-center gap-1 text-[12.5px] font-semibold text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                    >
                        See why
                        <ArrowRight className="h-[14px] w-[14px]" aria-hidden="true" />
                    </button>
                ) : question ? (
                    <button
                        type="button"
                        onClick={openSheet}
                        disabled={loading}
                        className="press ml-auto flex h-9 items-center justify-center gap-2 rounded-full bg-primary px-4 text-[13px] font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:opacity-60"
                    >
                        Answer now
                        <ArrowRight className="h-[15px] w-[15px]" aria-hidden="true" />
                    </button>
                ) : null}
            </Card>

            {question && (
                <DailyChallengeSheet
                    open={daily.sheetOpen}
                    onOpenChange={daily.setSheetOpen}
                    question={question}
                    result={result}
                    submitting={submitting}
                    error={error}
                    onAnswer={daily.answer}
                    onClearError={daily.clearError}
                    streakCount={streakCount}
                />
            )}
        </>
    );
};

interface DailyChallengeSheetProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    question: NonNullable<DailyQuestionState['question']>;
    result: DailyQuestionState['result'];
    submitting: boolean;
    error: string;
    onAnswer: (choice: ChoiceKey) => void;
    onClearError: () => void;
    streakCount: number;
}

const DailyChallengeSheet: React.FC<DailyChallengeSheetProps> = ({
    open,
    onOpenChange,
    question,
    result,
    submitting,
    error,
    onAnswer,
    onClearError,
    streakCount,
}) => {
    const { reducedMotion } = useMotionPreference();
    const y = useMotionValue(0);
    const [distance] = useState(() =>
        typeof window === 'undefined' ? 600 : window.innerHeight,
    );
    const scrimOpacity = useTransform(y, [0, 360], [1, 0]);
    const closingRef = useRef(false);
    const draggedRef = useRef(false);

    // Slide in when opened; jump straight to the resting position when
    // reduced motion is requested.
    useEffect(() => {
        if (!open) return;
        closingRef.current = false;
        const viewport = typeof window === 'undefined' ? 600 : window.innerHeight;
        if (reducedMotion) {
            y.set(0);
            return;
        }
        y.set(Math.max(viewport * 0.9, 320));
        const controls = animate(y, 0, { type: 'spring', stiffness: 420, damping: 34 });
        return () => controls.stop();
    }, [open, reducedMotion, y]);

    const requestClose = () => {
        if (closingRef.current || submitting) return;
        closingRef.current = true;
        if (reducedMotion || typeof window === 'undefined') {
            onOpenChange(false);
            return;
        }
        animate(y, Math.max(distance, window.innerHeight), {
            duration: 0.24,
            ease: [0.32, 0.72, 0, 1],
            onComplete: () => {
                if (closingRef.current) onOpenChange(false);
            },
        });
    };

    const handleDragEnd = (_: unknown, info: PanInfo) => {
        if (info.offset.y > 110 || info.velocity.y > 650) {
            requestClose();
            return;
        }
        if (reducedMotion) {
            y.set(0);
            return;
        }
        animate(y, 0, { type: 'spring', stiffness: 420, damping: 34 });
    };

    return (
        <DialogPrimitive.Root
            open={open}
            onOpenChange={(next) => {
                if (!next) requestClose();
            }}
        >
            <DialogPrimitive.Portal>
                {open && (
                    <>
                        <DialogPrimitive.Overlay asChild>
                            <motion.div
                                className="fixed inset-0 z-50 bg-[#1a0e0e]/50"
                                style={{ opacity: scrimOpacity }}
                            />
                        </DialogPrimitive.Overlay>
                        <DialogPrimitive.Content asChild>
                            <motion.div
                                drag="y"
                                dragConstraints={{ top: 0, bottom: distance }}
                                dragElastic={0}
                                dragMomentum={false}
                                onPointerDown={() => {
                                    draggedRef.current = false;
                                }}
                                onDrag={(_, info) => {
                                    if (Math.abs(info.offset.y) > 8) draggedRef.current = true;
                                }}
                                onDragEnd={handleDragEnd}
                                style={{ y }}
                                className="fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[88dvh] w-full max-w-lg touch-none flex-col gap-2.5 overflow-y-auto overscroll-contain rounded-t-[26px] bg-flow-card px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-2 font-lexend shadow-[0_-16px_40px_rgba(35,15,15,0.28)] outline-none"
                            >
                                <div
                                    aria-hidden="true"
                                    className="mx-auto h-1 w-[38px] shrink-0 rounded-full bg-[#D8CABE]"
                                />
                                <div className="flex items-center gap-2">
                                    <span className="text-sm font-semibold text-flow-ink">
                                        Daily question
                                    </span>
                                    <DialogPrimitive.Close asChild>
                                        <button
                                            type="button"
                                            aria-label="Close"
                                            disabled={submitting}
                                            className="press -my-2 -mr-2 ml-auto inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-60"
                                        >
                                            <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#F1E7DC] text-[#5B4A45]">
                                                <X className="h-3.5 w-3.5" aria-hidden="true" />
                                            </span>
                                        </button>
                                    </DialogPrimitive.Close>
                                </div>

                                <DialogPrimitive.Title asChild>
                                    <h3 className="font-serif text-[18px] font-semibold leading-[1.22] text-flow-ink">
                                        {question.questionText}
                                    </h3>
                                </DialogPrimitive.Title>
                                <DialogPrimitive.Description className="sr-only">
                                    Choose one answer. It submits as soon as you tap it.
                                </DialogPrimitive.Description>

                                <div
                                    className="flex flex-col gap-1.5"
                                    role="group"
                                    aria-label="Answer choices"
                                >
                                    {CHOICES.map((choiceKey) => {
                                        const isCorrectChoice = result?.correctChoice === choiceKey;
                                        const isWrongSelection =
                                            result?.selectedChoice === choiceKey && !result.isCorrect;
                                        const isDimmed =
                                            Boolean(result) && !isCorrectChoice && !isWrongSelection;

                                        return (
                                            <button
                                                key={choiceKey}
                                                type="button"
                                                disabled={Boolean(result) || submitting}
                                                onClick={() => {
                                                    if (result || submitting || draggedRef.current) return;
                                                    onClearError();
                                                    onAnswer(choiceKey);
                                                }}
                                                className={cn(
                                                    'press flex min-h-[44px] w-full items-center gap-2.5 rounded-[14px] border-[1.5px] px-2.5 py-2.5 text-left text-[13px] font-medium leading-[1.3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:cursor-default',
                                                    !result &&
                                                        'border-[#E6D9C8] bg-white text-[#2A1C1C]',
                                                    isCorrectChoice &&
                                                        'border-[#2E7D4F] bg-[#EAF4EC] text-[#1B4B31]',
                                                    isWrongSelection &&
                                                        'border-[#B3261E] bg-[#FBECEA] text-[#7A1D16]',
                                                    isDimmed && 'border-[#E6D9C8] bg-white opacity-50',
                                                )}
                                            >
                                                <span
                                                    aria-hidden="true"
                                                    className={cn(
                                                        'inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-[1.5px] text-xs font-bold',
                                                        !result && 'border-[#D8CABE] text-[#7A5F55]',
                                                        isCorrectChoice &&
                                                            'border-[#2E7D4F] bg-[#2E7D4F] text-white',
                                                        isWrongSelection &&
                                                            'border-[#B3261E] bg-[#B3261E] text-white',
                                                        isDimmed && 'border-[#D8CABE] text-[#7A5F55]',
                                                    )}
                                                >
                                                    {choiceKey}
                                                </span>
                                                <span className="flex-1">{question.choices[choiceKey]}</span>
                                                {result && isCorrectChoice && (
                                                    <CheckCircle2
                                                        className="h-4 w-4 shrink-0 text-[#1B4B31]"
                                                        aria-hidden="true"
                                                    />
                                                )}
                                                {result && isWrongSelection && (
                                                    <XCircle
                                                        className="h-4 w-4 shrink-0 text-[#7A1D16]"
                                                        aria-hidden="true"
                                                    />
                                                )}
                                                {result && isCorrectChoice && (
                                                    <span className="sr-only">Correct answer</span>
                                                )}
                                                {result && isWrongSelection && (
                                                    <span className="sr-only">Your answer, incorrect</span>
                                                )}
                                            </button>
                                        );
                                    })}
                                </div>

                                {submitting && !result && (
                                    <p
                                        className="flex items-center gap-2 px-1 text-xs font-medium text-flow-muted"
                                        role="status"
                                    >
                                        <span
                                            aria-hidden="true"
                                            className="inline-block h-3 w-3 animate-spin rounded-full border-2 border-primary/25 border-t-primary"
                                        />
                                        Checking your answer…
                                    </p>
                                )}

                                {error && (
                                    <p
                                        role="alert"
                                        className="px-1 text-xs font-medium text-[#B3261E]"
                                    >
                                        {error}
                                    </p>
                                )}

                                {result && (
                                    <div
                                        role="status"
                                        aria-live="polite"
                                        className={cn(
                                            'rounded-[14px] px-3 py-2.5 text-[12.5px] leading-[1.45]',
                                            result.isCorrect
                                                ? 'bg-[#EAF4EC] text-[#1B4B31]'
                                                : 'bg-[#FBECEA] text-[#7A1D16]',
                                        )}
                                    >
                                        <p className="flex items-start gap-2">
                                            {result.isCorrect ? (
                                                <CheckCircle2
                                                    className="mt-0.5 h-4 w-4 shrink-0"
                                                    aria-hidden="true"
                                                />
                                            ) : (
                                                <XCircle
                                                    className="mt-0.5 h-4 w-4 shrink-0"
                                                    aria-hidden="true"
                                                />
                                            )}
                                            <span>
                                                <span className="font-semibold">
                                                    {result.isCorrect
                                                        ? 'Correct.'
                                                        : `Not quite. The correct answer is ${result.correctChoice}.`}
                                                </span>{' '}
                                                {result.rationalization ||
                                                    (result.isCorrect
                                                        ? 'Well done.'
                                                        : 'Review the explanation in the exam result.')}
                                            </span>
                                        </p>
                                    </div>
                                )}

                                {result && (
                                    <DialogPrimitive.Close asChild>
                                        <button
                                            type="button"
                                            disabled={submitting}
                                            className="press flex h-10 w-full items-center justify-center gap-1.5 rounded-[14px] bg-primary text-[13.5px] font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:opacity-60"
                                        >
                                            Done
                                            {streakCount > 0 ? ` · streak now ${streakCount}` : ''}
                                        </button>
                                    </DialogPrimitive.Close>
                                )}
                            </motion.div>
                        </DialogPrimitive.Content>
                    </>
                )}
            </DialogPrimitive.Portal>
        </DialogPrimitive.Root>
    );
};

export default DailyChallenge;
