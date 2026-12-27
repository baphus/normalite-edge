import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { BookOpenCheck, Compass, X } from 'lucide-react';
import api from '@/lib/axios';
import { useAuth } from '@/contexts/AuthContext';
import { resolvePageGuide } from '../../lib/pageGuides';

type Rect = {
    top: number;
    left: number;
    width: number;
    height: number;
};

const SPOTLIGHT_PADDING = 8;
const TOOLTIP_WIDTH = 340;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const isVisibleGuideTarget = (element: HTMLElement) => {
    const rect = element.getBoundingClientRect();
    const styles = window.getComputedStyle(element);

    return rect.width > 0 && rect.height > 0 && styles.display !== 'none' && styles.visibility !== 'hidden';
};

const findGuideTarget = (selectors: string[]) => {
    for (const selector of selectors) {
        const element = document.querySelector(selector) as HTMLElement | null;
        if (element && isVisibleGuideTarget(element)) {
            return element;
        }
    }

    return null;
};

const PageGuideOverlay: React.FC = () => {
    const location = useLocation();
    const { user, updateUser } = useAuth();
    const role = user?.role;
    const isReviewee = role === 'REVIEWEE';
    const [open, setOpen] = useState(false);
    const [saving, setSaving] = useState(false);
    const [stepIndex, setStepIndex] = useState(0);
    const [targetRect, setTargetRect] = useState<Rect | null>(null);
    const dialogRef = useRef<HTMLDivElement>(null);

    const guide = useMemo(() => {
        if (!role || !isReviewee) {
            return null;
        }

        return resolvePageGuide(location.pathname, role);
    }, [isReviewee, location.pathname, role]);

    const currentStep = useMemo(() => {
        if (!guide || !guide.steps.length) {
            return null;
        }

        return guide.steps[stepIndex] || null;
    }, [guide, stepIndex]);

    const firstStepSelectors = useMemo(() => guide?.steps[0]?.selectors || null, [guide]);

    useEffect(() => {
        if (!user?.isOnboarded || !guide?.id) {
            // Reset the tour UI from a microtask so the effect body performs no
            // synchronous state updates (react-hooks/set-state-in-effect).
            Promise.resolve().then(() => {
                setOpen(false);
                setStepIndex(0);
            });
            return;
        }

        const completedTours = user.completedTours || [];
        const shouldOpen = !completedTours.includes(guide.id);

        if (!shouldOpen) {
            Promise.resolve().then(() => {
                setOpen(false);
                setStepIndex(0);
            });
            return;
        }

        Promise.resolve().then(() => setStepIndex(0));

        let pollInterval: number | null = null;
        const openWhenFirstTargetIsReady = () => {
            if (!firstStepSelectors || findGuideTarget(firstStepSelectors)) {
                if (pollInterval !== null) {
                    window.clearInterval(pollInterval);
                    pollInterval = null;
                }
                setOpen(true);
            } else {
                setOpen(false);
            }
        };

        Promise.resolve().then(() => openWhenFirstTargetIsReady());
        pollInterval = window.setInterval(openWhenFirstTargetIsReady, 500);

        return () => {
            if (pollInterval !== null) {
                window.clearInterval(pollInterval);
            }
        };
    }, [firstStepSelectors, guide?.id, user?.completedTours, user?.isOnboarded]);

    useEffect(() => {
        if (!open || !currentStep) {
            // Clear the spotlight measurement from a microtask so the effect body
            // performs no synchronous state updates.
            Promise.resolve().then(() => setTargetRect(null));
            return;
        }

        const updateTargetRect = () => {
            const target = findGuideTarget(currentStep.selectors);
            if (!target) {
                setTargetRect(null);
                return;
            }

            const rect = target.getBoundingClientRect();
            setTargetRect({
                top: Math.max(0, rect.top - SPOTLIGHT_PADDING),
                left: Math.max(0, rect.left - SPOTLIGHT_PADDING),
                width: rect.width + SPOTLIGHT_PADDING * 2,
                height: rect.height + SPOTLIGHT_PADDING * 2,
            });
        };

        Promise.resolve().then(() => updateTargetRect());
        window.addEventListener('resize', updateTargetRect);
        window.addEventListener('scroll', updateTargetRect, true);

        return () => {
            window.removeEventListener('resize', updateTargetRect);
            window.removeEventListener('scroll', updateTargetRect, true);
        };
    }, [open, currentStep]);

    useEffect(() => {
        if (!open || !currentStep) {
            return;
        }

        const target = findGuideTarget(currentStep.selectors);
        if (!target) {
            return;
        }

        const timeout = window.setTimeout(() => {
            target.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
        }, 80);

        return () => window.clearTimeout(timeout);
    }, [open, currentStep, stepIndex]);

    useEffect(() => {
        if (!open) {
            return;
        }

        const previouslyFocused = document.activeElement as HTMLElement | null;
        dialogRef.current?.focus();

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setOpen(false);
                setStepIndex(0);
                return;
            }

            if (event.key !== 'Tab') {
                return;
            }

            const dialog = dialogRef.current;
            if (!dialog) {
                return;
            }

            const focusable = Array.from(
                dialog.querySelectorAll<HTMLElement>(
                    'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
                ),
            ).filter((element) => element.offsetParent !== null);

            if (focusable.length === 0) {
                event.preventDefault();
                dialog.focus();
                return;
            }

            const first = focusable[0];
            const last = focusable[focusable.length - 1];

            if (document.activeElement === dialog || !dialog.contains(document.activeElement)) {
                event.preventDefault();
                (event.shiftKey ? last : first).focus();
                return;
            }

            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        };

        window.addEventListener('keydown', onKeyDown);
        return () => {
            window.removeEventListener('keydown', onKeyDown);
            previouslyFocused?.focus?.();
        };
    }, [open]);

    const markAsCompleted = async () => {
        if (!guide?.id || saving) {
            return;
        }

        setSaving(true);
        try {
            const response = await api.post('/auth/me/tours', { tourId: guide.id });
            if (response.data?.data) {
                updateUser(response.data.data);
            }
            setOpen(false);
        } catch (error) {
            console.error('Failed to mark guide as completed', error);
        } finally {
            setSaving(false);
        }
    };

    if (!isReviewee || !open || !guide) {
        return null;
    }

    const tooltipTop = targetRect
        ? clamp(targetRect.top + targetRect.height + 12, 12, window.innerHeight - 280)
        : 24;
    const tooltipLeft = targetRect
        ? clamp(targetRect.left, 12, Math.max(12, window.innerWidth - TOOLTIP_WIDTH - 12))
        : Math.max(12, (window.innerWidth - TOOLTIP_WIDTH) / 2);
    const isLastStep = stepIndex >= guide.steps.length - 1;
    const stepLabel = `${stepIndex + 1}/${guide.steps.length}`;

    const closeForNow = () => {
        setOpen(false);
        setStepIndex(0);
    };

    return (
        <>
            <div className="fixed inset-0 z-40 bg-black/40" />
            {targetRect && (
                <div
                    className="pointer-events-none fixed z-50 rounded-xl border-2 border-emerald-300/90 shadow-[0_0_0_9999px_rgba(2,6,23,0.45),0_0_0_3px_rgba(16,185,129,0.25)]"
                    style={{
                        top: targetRect.top,
                        left: targetRect.left,
                        width: targetRect.width,
                        height: targetRect.height,
                    }}
                />
            )}
            <div
                ref={dialogRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby="page-guide-title"
                tabIndex={-1}
                className="fixed z-50 w-[340px] max-w-[calc(100vw-24px)] rounded-xl border border-slate-200 bg-white p-5 shadow-2xl focus:outline-none"
                style={{ top: tooltipTop, left: tooltipLeft }}
            >
            <button
                type="button"
                className="absolute right-2 top-2 flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                onClick={closeForNow}
                aria-label="Close guide"
            >
                <X size={18} aria-hidden="true" />
            </button>

            <p className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                <Compass size={13} aria-hidden="true" />
                First-time page guide {stepLabel}
            </p>
            <h3 id="page-guide-title" className="mt-3 text-lg font-semibold text-slate-900">{currentStep?.title || guide.title}</h3>
            <p className="mt-1 text-sm text-slate-600">{currentStep?.description || 'Explore this page with confidence.'}</p>

            <div className="mt-4 flex items-center gap-2">
                <button
                    type="button"
                    className="inline-flex h-10 items-center justify-center rounded-lg border border-slate-200 px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                    onClick={closeForNow}
                >
                    Later
                </button>
                {stepIndex > 0 && (
                    <button
                        type="button"
                        className="inline-flex h-10 items-center justify-center rounded-lg border border-slate-200 px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                        onClick={() => setStepIndex((prev) => Math.max(0, prev - 1))}
                    >
                        Back
                    </button>
                )}
                <button
                    type="button"
                    className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-slate-900 px-3 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                    onClick={() => {
                        if (isLastStep) {
                            void markAsCompleted();
                            return;
                        }

                        setStepIndex((prev) => Math.min(guide.steps.length - 1, prev + 1));
                    }}
                    disabled={saving}
                >
                    <BookOpenCheck size={14} aria-hidden="true" />
                    {saving ? 'Saving...' : isLastStep ? 'Finish guide' : 'Next'}
                </button>
            </div>
            </div>
        </>
    );
};

export default PageGuideOverlay;
