import React, { useCallback, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
    ArrowRight,
    CalendarClock,
    CalendarDays,
    CheckCircle2,
    ClipboardList,
    Clock3,
    PlayCircle,
    RotateCcw,
    Search,
    XCircle,
} from 'lucide-react';
import api from '@/lib/axios';
import { useAuth } from '@/contexts/AuthContext';
import { fetchAllPages } from '@/lib/fetchAllPages';
import { formatShortDate } from '@/lib/formatters';
import { useCurrentTime } from '@/hooks/useCurrentTime';
import { getExamOutcome } from '@/lib/examOutcome';
import { cn } from '@/lib/utils';

/* -------------------------------------------------------------------------- */
/*  Types                                                                     */
/* -------------------------------------------------------------------------- */

interface Exam {
    id: string;
    title: string;
    description?: string;
    category: string;
    subject?: string;
    categoryCode?: string | null;
    questionCount: number;
    duration: number;
    status: 'LIVE' | 'DRAFT' | 'ARCHIVED' | 'CLOSED' | string;
    hasSubmitted?: boolean;
    userAttemptStatus?: 'IN_PROGRESS' | 'SUBMITTED' | 'GRADING' | string;
    latestSubmittedAttemptId?: string | null;
    latestSubmittedScore?: number | null;
    lastScore?: number;
    deadline?: string;
    scheduledDate?: string;
    scheduleStart?: string;
    scheduleEnd?: string;
    feedbackMode?: 'IMMEDIATE' | 'AFTER_SUBMIT' | string;
    isScheduled?: boolean;
    isAvailable?: boolean;
    allowRetakes?: boolean;
    sections?: Array<{ id?: string; title?: string; orderNo?: number }>;
    createdAt?: string;
    answeredCount?: number | null;
    _count?: { attempts?: number; questions?: number };
}

/* -------------------------------------------------------------------------- */
/*  Helpers                                                                   */
/* -------------------------------------------------------------------------- */

const DAY_MS = 1000 * 60 * 60 * 24;

const PASS_MARK = 75;

function scoreTone(score: number): 'pass' | 'near' | 'low' {
    if (score >= PASS_MARK) return 'pass';
    if (score >= 50) return 'near';
    return 'low';
}

const scoreTextClass: Record<'pass' | 'near' | 'low', string> = {
    pass: 'text-[#1B4B31]',
    near: 'text-[#7A5A12]',
    low: 'text-[#7A1D16]',
};

const scoreRingStroke: Record<'pass' | 'near' | 'low', string> = {
    pass: '#2E7D4F',
    near: '#C9942A',
    low: '#B3261E',
};

const PASS_MARK_LABEL = (score: number) =>
    score >= PASS_MARK ? 'Passed' : `${Math.max(0, PASS_MARK - Math.round(score))} to pass`;

/** "Ends in 2 hours" / "Ends in 3 days" / "Ends Oct 5" */
function endsLabel(deadline: string | undefined, currentTime: number): string {
    if (!deadline) return '';
    const diffMs = new Date(deadline).getTime() - currentTime;
    if (diffMs <= 0) return 'Ended';

    const diffHours = Math.ceil(diffMs / (1000 * 60 * 60));
    if (diffHours <= 24) {
        return `Ends in ${diffHours} ${diffHours === 1 ? 'hour' : 'hours'}`;
    }

    const diffDays = Math.ceil(diffMs / DAY_MS);
    if (diffDays <= 7) return `Ends in ${diffDays} days`;
    return `Ends ${formatShortDate(deadline)}`;
}

function startDateLabel(exam: Exam): string {
    const date = exam.scheduleStart || exam.scheduledDate;
    return date ? formatShortDate(date) : 'TBA';
}

/**
 * Bucket an exam into one of three visual sections.
 *
 * - **Upcoming**: scheduled (future start), or `isScheduled` flag
 * - **Active**: live, start passed, deadline not passed, not scheduled
 * - **Past**: deadline passed, status CLOSED/ARCHIVED, or already submitted
 */
function classifyExam(exam: Exam, currentTime: number) {
    const hasSubmitted = Boolean(
        exam.hasSubmitted || exam.userAttemptStatus === 'SUBMITTED',
    );
    const hasInProgress = exam.userAttemptStatus === 'IN_PROGRESS';
    const isGrading = exam.userAttemptStatus?.toUpperCase() === 'GRADING';

    const isLive = exam.status === 'LIVE';
    const isClosed = exam.status === 'CLOSED' || exam.status === 'ARCHIVED';

    const startDate = exam.scheduleStart || exam.scheduledDate;
    const isScheduled = Boolean(
        exam.isScheduled || (startDate && new Date(startDate).getTime() > currentTime),
    );

    const deadlineMs = exam.deadline ? new Date(exam.deadline).getTime() : null;
    const deadlinePassed = deadlineMs !== null && deadlineMs <= currentTime;

    const startPassed = !startDate || new Date(startDate).getTime() <= currentTime;

    const isActive = isLive && startPassed && !deadlinePassed && !isScheduled;

    const isPast = isClosed || deadlinePassed || hasSubmitted;

    return {
        isUpcoming: !isPast && isScheduled,
        isActive: isActive && !isPast && !hasSubmitted,
        isPast: isPast || (hasSubmitted && !isActive),
        hasSubmitted,
        hasInProgress,
        isGrading,
        isScheduled,
    };
}

/* -------------------------------------------------------------------------- */
/*  Small pieces                                                              */
/* -------------------------------------------------------------------------- */

const cardShell =
    'rounded-[20px] border border-flow-border bg-white shadow-none transition-colors';

const pill =
    'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold leading-none';

const actionButton =
    'press inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-full px-4 text-[12.5px] font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2';

/** Tiny circular score dial. Filled arc against the 75% pass mark track. */
const ScoreDial: React.FC<{ score: number; size?: number }> = ({ score, size = 46 }) => {
    const clamped = Math.min(100, Math.max(0, score));
    const radius = 17;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference * (1 - clamped / 100);
    const tone = scoreTone(clamped);

    return (
        <span
            className="relative inline-flex shrink-0 items-center justify-center"
            style={{ width: size, height: size }}
            aria-hidden="true"
        >
            <svg width={size} height={size} viewBox="0 0 44 44" className="-rotate-90">
                <circle cx="22" cy="22" r={radius} fill="none" stroke="#EFE4D8" strokeWidth="4.5" />
                <circle
                    cx="22"
                    cy="22"
                    r={radius}
                    fill="none"
                    stroke={scoreRingStroke[tone]}
                    strokeWidth="4.5"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={offset}
                />
            </svg>
            <span className={cn('absolute font-serif text-[13px] font-semibold tabular-nums', scoreTextClass[tone])}>
                {Math.round(clamped)}
            </span>
        </span>
    );
};

const SegmentHeader: React.FC<{ title: string; count: number; tone?: 'default' | 'live' }> = ({
    title,
    count,
    tone = 'default',
}) => (
    <div className="flex items-center gap-2 px-1 pb-1">
        <h2
            className={cn(
                'text-[12px] font-semibold uppercase tracking-[0.08em]',
                tone === 'live' ? 'text-primary' : 'text-flow-muted',
            )}
        >
            {title}
        </h2>
        <span className="rounded-full bg-[#EFE4D8] px-1.5 py-px text-[11px] font-semibold leading-none text-[#5A463E]">
            {count}
        </span>
    </div>
);

/* -------------------------------------------------------------------------- */
/*  Exam cards                                                                */
/* -------------------------------------------------------------------------- */

function ActiveExamCard({
    exam,
    currentTime,
    onNavigate,
}: {
    exam: Exam;
    currentTime: number;
    onNavigate: (exam: Exam, action: 'take' | 'result' | 'resume') => void;
}) {
    const { hasInProgress } = classifyExam(exam, currentTime);
    const deadline = endsLabel(exam.deadline, currentTime);

    return (
        <article className={cn(cardShell, 'p-3.5')}>
            <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-primary">
                        {exam.subject || exam.category}
                    </span>
                </div>
                <h3 className="mt-1 font-serif text-[17px] font-semibold leading-[1.2] tracking-[-0.01em] text-flow-ink">
                    {exam.title}
                </h3>
                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-flow-muted">
                    <span className="inline-flex items-center gap-1">
                        <ClipboardList className="h-3.5 w-3.5" aria-hidden="true" />
                        {exam.questionCount} questions
                    </span>
                    <span className="inline-flex items-center gap-1">
                        <Clock3 className="h-3.5 w-3.5" aria-hidden="true" />
                        {exam.duration} min
                    </span>
                    {deadline && (
                        <span className="inline-flex items-center gap-1 font-medium text-[#7A5A12]">
                            <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
                            {deadline}
                        </span>
                    )}
                </div>
            </div>

            <div className="mt-3 flex items-center justify-between gap-2">
                <span className={cn(pill, 'bg-flow-gold-soft text-[#5A3D00]')}>
                    <span className="h-1.5 w-1.5 rounded-full bg-[#C9942A]" aria-hidden="true" />
                    {hasInProgress ? 'In progress' : 'Open now'}
                </span>
                <button
                    type="button"
                    onClick={() => onNavigate(exam, hasInProgress ? 'resume' : 'take')}
                    className={cn(actionButton, 'bg-primary text-white hover:bg-[#5a1010] active:scale-[0.98]')}
                >
                    {hasInProgress ? (
                        <>
                            <PlayCircle className="h-4 w-4" aria-hidden="true" />
                            Resume
                        </>
                    ) : (
                        <>
                            Take exam
                            <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </>
                    )}
                </button>
            </div>
        </article>
    );
}

function UpcomingExamCard({ exam }: { exam: Exam }) {
    return (
        <article className={cn(cardShell, 'flex items-center gap-3 p-3.5')}>
            <span className="flex h-[42px] w-[42px] shrink-0 flex-col items-center justify-center rounded-[14px] bg-[#F1E4DA] text-primary">
                <CalendarDays className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-flow-muted">
                        {exam.subject || exam.category}
                    </span>
                    <span className={cn(pill, 'bg-[#EFE4D8] text-[#5A463E]')}>Scheduled</span>
                </div>
                <h3
                    className="mt-0.5 truncate text-[14px] font-semibold leading-tight text-flow-ink"
                    title={exam.title}
                >
                    {exam.title}
                </h3>
                <p className="mt-1 flex items-center gap-1 text-xs text-flow-muted">
                    <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
                    {startDateLabel(exam)} · {exam.questionCount} questions · {exam.duration} min
                </p>
            </div>
        </article>
    );
}

function PastExamCard({
    exam,
    currentTime,
    onNavigate,
}: {
    exam: Exam;
    currentTime: number;
    onNavigate: (exam: Exam, action: 'take' | 'result' | 'resume') => void;
}) {
    const { hasSubmitted, isGrading } = classifyExam(exam, currentTime);
    const score = exam.latestSubmittedScore ?? exam.lastScore;
    const outcome = getExamOutcome(
        {
            submitted: hasSubmitted,
            attemptNo: 1,
            feedbackMode: exam.feedbackMode,
            scheduleEnd: exam.scheduleEnd,
            allowRetakes: exam.allowRetakes,
            score,
        },
        currentTime,
    );
    const missed = !hasSubmitted && !isGrading;

    if (missed) {
        return (
            <article className={cn(cardShell, 'flex items-center gap-3 p-3.5')}>
                <span className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-[14px] bg-[#F2ECE7] text-flow-muted">
                    <XCircle className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-flow-muted">
                            {exam.subject || exam.category}
                        </span>
                        <span className={cn(pill, 'bg-[#F2ECE7] text-[#5A463E]')}>Missed</span>
                    </div>
                    <h3
                        className="mt-0.5 truncate text-[14px] font-semibold leading-tight text-flow-ink"
                        title={exam.title}
                    >
                        {exam.title}
                    </h3>
                    <p className="mt-1 text-xs text-flow-muted">
                        {exam.questionCount} questions · deadline passed
                    </p>
                </div>
            </article>
        );
    }

    if (isGrading) {
        return (
            <article className={cn(cardShell, 'flex items-center gap-3 p-3.5')}>
                <span className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-[14px] bg-[#F1E4DA] text-primary">
                    <Clock3 className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                    <h3
                        className="truncate text-[14px] font-semibold leading-tight text-flow-ink"
                        title={exam.title}
                    >
                        {exam.title}
                    </h3>
                    <p className="mt-1 text-xs text-flow-muted">Grading your answers…</p>
                </div>
            </article>
        );
    }

    const resultsPending = outcome.resultsPending;
    const canRetake = outcome.canRetake;
    const hasScore = !resultsPending && score != null;
    const tone = hasScore ? scoreTone(score) : 'near';

    return (
        <article className={cn(cardShell, 'p-3.5')}>
            <div className="flex items-start gap-3">
                {hasScore ? (
                    <ScoreDial score={score} />
                ) : (
                    <span className="flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-full border-2 border-[#EFE4D8] text-flow-muted">
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    </span>
                )}
                <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-flow-muted">
                            {exam.subject || exam.category}
                        </span>
                        {hasScore && (
                            <span className={cn(pill, 'bg-[#FBF3E2]', scoreTextClass[tone])}>
                                {PASS_MARK_LABEL(score)}
                            </span>
                        )}
                    </div>
                    <h3
                        className="mt-0.5 truncate text-[14px] font-semibold leading-tight text-flow-ink"
                        title={exam.title}
                    >
                        {exam.title}
                    </h3>
                    <p className="mt-1 text-xs text-flow-muted">
                        {resultsPending
                            ? 'Results release after the exam window closes'
                            : hasScore
                              ? `Score ${Math.round(score)}%`
                              : 'Submitted'}
                    </p>
                </div>
            </div>

            <div className="mt-3 flex items-center gap-2">
                <button
                    type="button"
                    onClick={() => onNavigate(exam, 'result')}
                    className={cn(
                        actionButton,
                        'flex-1 border border-flow-border bg-white text-flow-ink hover:border-primary/30',
                    )}
                >
                    View result
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                {canRetake && (
                    <button
                        type="button"
                        onClick={() => onNavigate(exam, 'take')}
                        className={cn(actionButton, 'bg-primary/10 px-3 text-primary hover:bg-primary/15')}
                        aria-label={`Retake ${exam.title} for practice`}
                    >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        Retake
                    </button>
                )}
            </div>
        </article>
    );
}

/* -------------------------------------------------------------------------- */
/*  Empty / loading states                                                    */
/* -------------------------------------------------------------------------- */

function EmptyState({ isSearching }: { isSearching: boolean }) {
    return (
        <div className="flex flex-col items-center justify-center py-16 text-center">
            <span className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#F1E4DA] text-primary">
                <ClipboardList className="h-5 w-5" aria-hidden="true" />
            </span>
            <p className="text-[15px] font-semibold text-flow-ink">
                {isSearching ? 'No exams match your search' : 'No exams assigned yet'}
            </p>
            {!isSearching && (
                <p className="mt-1 max-w-[240px] text-xs text-flow-muted">
                    Check back soon — new mock exams appear here as they are published.
                </p>
            )}
        </div>
    );
}

function LoadingSkeleton() {
    return (
        <>
            <span role="status" className="sr-only">
                Loading exams…
            </span>
            <div aria-hidden="true" className="flex flex-col gap-3 py-2">
                {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="animate-pulse rounded-[20px] border border-flow-border bg-white p-3.5">
                        <div className="flex items-start gap-3">
                            <div className="h-[46px] w-[46px] shrink-0 rounded-full bg-[#EFE4D8]" />
                            <div className="flex-1 space-y-2">
                                <div className="h-2.5 w-20 rounded-full bg-[#EFE4D8]" />
                                <div className="h-3.5 w-3/4 rounded-full bg-[#EFE4D8]" />
                                <div className="h-2.5 w-1/2 rounded-full bg-[#F4EDE4]" />
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </>
    );
}

/* -------------------------------------------------------------------------- */
/*  Main Component                                                            */
/* -------------------------------------------------------------------------- */

const NO_EXAMS: Exam[] = [];

const ExamsPage: React.FC = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [search, setSearch] = useState('');
    const currentTime = useCurrentTime();

    const examsQuery = useQuery({
        queryKey: ['exams', 'list', user?.id],
        enabled: Boolean(user?.id),
        staleTime: 30_000,
        queryFn: async () => {
            const { items } = await fetchAllPages<Exam>((page, limit) =>
                api.get('/exams', { params: { page, limit } }),
            );
            return items;
        },
    });

    const exams = examsQuery.data ?? NO_EXAMS;
    const loadState: 'loading' | 'error' | 'ready' = examsQuery.isPending
        ? 'loading'
        : examsQuery.isError && !examsQuery.data
          ? 'error'
          : 'ready';

    const term = search.trim().toLowerCase();
    const filteredExams = useMemo(() => {
        if (!term) return exams;
        return exams.filter(
            (exam) =>
                exam.title.toLowerCase().includes(term) ||
                (exam.description || '').toLowerCase().includes(term) ||
                (exam.category || '').toLowerCase().includes(term) ||
                (exam.subject || '').toLowerCase().includes(term),
        );
    }, [exams, term]);

    const { upcoming, active, past } = useMemo(() => {
        const up: Exam[] = [];
        const ac: Exam[] = [];
        const pa: Exam[] = [];

        for (const exam of filteredExams) {
            const c = classifyExam(exam, currentTime);
            if (c.isUpcoming) up.push(exam);
            else if (c.isActive || c.hasInProgress) ac.push(exam);
            else pa.push(exam);
        }

        return { upcoming: up, active: ac, past: pa };
    }, [filteredExams, currentTime]);

    const allEmpty = upcoming.length === 0 && active.length === 0 && past.length === 0;
    const isSearching = term.length > 0;

    const handleNavigate = useCallback(
        (exam: Exam, action: 'take' | 'result' | 'resume') => {
            if (action === 'result') {
                const query = exam.latestSubmittedAttemptId
                    ? `?attemptId=${exam.latestSubmittedAttemptId}`
                    : '';
                navigate(`/exams/${exam.id}/result${query}`);
            } else {
                navigate(`/exams/${exam.id}/take`);
            }
        },
        [navigate],
    );

    return (
        <div className="flex flex-col gap-4 pb-6 font-lexend">
            <header>
                <h1 className="font-serif text-[22px] font-semibold leading-[1.1] tracking-[-0.02em] text-flow-ink">
                    Mock exams
                </h1>
                <p className="mt-1 text-xs text-flow-muted">
                    Timed LET practice — scored against the 75% pass mark.
                </p>
            </header>

            {/* Search */}
            <div className="relative">
                <Search
                    size={16}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-flow-muted"
                    aria-hidden="true"
                />
                <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search exams…"
                    aria-label="Search exams"
                    className="h-11 w-full rounded-full border border-flow-border bg-white pl-10 pr-9 text-base text-flow-ink outline-none transition-colors placeholder:text-flow-muted focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 sm:text-[13px]"
                />
                {search && (
                    <button
                        type="button"
                        onClick={() => setSearch('')}
                        aria-label="Clear search"
                        className="absolute right-2 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-flow-muted transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    >
                        <XCircle className="h-4 w-4" aria-hidden="true" />
                    </button>
                )}
            </div>

            {loadState === 'loading' && <LoadingSkeleton />}

            {loadState === 'error' && (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                    <p className="text-[15px] font-semibold text-flow-ink">Could not load exams</p>
                    <p className="mt-1 text-xs text-flow-muted">Check your connection and try again.</p>
                    <button
                        type="button"
                        onClick={() => void examsQuery.refetch()}
                        className={cn(actionButton, 'mt-3 border border-flow-border bg-white px-4 text-flow-ink')}
                    >
                        Try again
                    </button>
                </div>
            )}

            {loadState === 'ready' && (
                <>
                    {allEmpty ? (
                        <EmptyState isSearching={isSearching} />
                    ) : (
                        <div className="flex flex-col gap-5">
                            {active.length > 0 && (
                                <section aria-label="Open now" className="flex flex-col gap-2">
                                    <SegmentHeader title="Open now" count={active.length} tone="live" />
                                    {active.map((exam) => (
                                        <ActiveExamCard
                                            key={exam.id}
                                            exam={exam}
                                            currentTime={currentTime}
                                            onNavigate={handleNavigate}
                                        />
                                    ))}
                                </section>
                            )}

                            {upcoming.length > 0 && (
                                <section aria-label="Upcoming" className="flex flex-col gap-2">
                                    <SegmentHeader title="Upcoming" count={upcoming.length} />
                                    {upcoming.map((exam) => (
                                        <UpcomingExamCard key={exam.id} exam={exam} />
                                    ))}
                                </section>
                            )}

                            {past.length > 0 && (
                                <section aria-label="Completed and past" className="flex flex-col gap-2">
                                    <SegmentHeader title="Completed" count={past.length} />
                                    {past.map((exam) => (
                                        <PastExamCard
                                            key={exam.id}
                                            exam={exam}
                                            currentTime={currentTime}
                                            onNavigate={handleNavigate}
                                        />
                                    ))}
                                </section>
                            )}
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default ExamsPage;
