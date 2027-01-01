import React, { useState } from 'react';
import { CalendarClock, CalendarDays, ChevronRight, Flame, Video } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { SectionLabel } from '@/components/dashboard/reviewee/SectionLabel';
import { StatTiles } from '@/components/dashboard/reviewee/StatTiles';
import { TodayPlan } from '@/components/dashboard/reviewee/TodayPlan';
import { ReadinessTile } from '@/components/dashboard/reviewee/ReadinessTile';
import { StreakTile } from '@/components/dashboard/reviewee/StreakTile';
import { DailyChallenge } from '@/components/dashboard/reviewee/DailyChallenge';
import { RecentAttempts } from '@/components/dashboard/reviewee/RecentAttempts';
import { useDailyQuestion } from '@/components/dashboard/reviewee/useDailyQuestion';
import { Achievements } from '@/components/Achievements';
import { useStreakContext } from '@/contexts/StreakContext';
import { subjectLabel } from '@/lib/subjectLabel';
import { StartStreakModal } from '@/components/StartStreakModal';
import { StreakSheet } from '@/components/streak/StreakSheet';
import type { RevieweeStats } from '@/components/dashboard/reviewee/types';

interface RevieweeDashboardProps {
    stats: RevieweeStats | null;
}

const toLocalDateKey = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const RevieweeDashboard: React.FC<RevieweeDashboardProps> = ({ stats }) => {
    const { user } = useAuth();
    const firstName = user?.name?.split(' ')[0] || 'Learner';

    const upcomingSessions = stats?.upcomingSessions || [];
    const recentAttempts = stats?.recentAttempts || [];
    const upcomingExams = stats?.upcomingExams || [];

    const [today] = useState(() => new Date());
    const hour = today.getHours();
    const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
    const dateLabel = today.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

    const hasAttempts = recentAttempts.length > 0 || (stats?.overallAverage ?? 0) > 0;
    const average = Math.round(Number(stats?.overallAverage ?? 0));
    const submittedCount = recentAttempts.filter((a) => a.status === 'SUBMITTED').length;

    const {
        streakCount,
        longestStreak,
        activeDays,
        completedTotal,
        refetchStreak,
        state,
        snowDays,
        endedStreak,
    } = useStreakContext();
    const daily = useDailyQuestion(refetchStreak);
    const navigate = useNavigate();

    const [streakModalOpen, setStreakModalOpen] = useState(false);
    const [streakSheetOpen, setStreakSheetOpen] = useState(false);
    const streakEnded = state === 'ENDED';

    const formatDateTime = (dateValue: string) => {
        const date = new Date(dateValue);
        if (Number.isNaN(date.getTime())) return 'TBD';
        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: 'numeric',
            minute: '2-digit',
        });
    };

    // Conference startAt/endAt store the chosen wall-clock time as UTC.
    const utcDateKey = (d: Date) => d.toISOString().slice(0, 10);

    const formatDateRange = (startAt: string, endAt: string) => {
        const start = new Date(startAt);
        const end = new Date(endAt);
        const sameDay = utcDateKey(start) === utcDateKey(end);
        if (sameDay) {
            return `${start.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })}, ${start.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' })} - ${end.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' })}`;
        }
        return `${start.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'UTC' })} - ${end.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'UTC' })}`;
    };

    const todayDateKey = toLocalDateKey(today);
    const isTodaySession = (startAt: string) =>
        utcDateKey(new Date(startAt)) === todayDateKey;

    const handleStreakChoice = (choice: 'daily-question' | 'study-deck' | 'take-exam') => {
        switch (choice) {
            case 'daily-question': {
                if (daily.question) {
                    daily.clearError();
                    daily.setSheetOpen(true);
                    break;
                }
                // DailyChallenge is rendered exactly once, but keep the
                // querySelectorAll + visibility check as a defensive measure
                // in case another instance ever sneaks in.
                const targets = Array.from(document.querySelectorAll<HTMLElement>('#daily-challenge'));
                const visible = targets.find((node) => node.offsetParent !== null);
                (visible ?? targets[0])?.scrollIntoView({ behavior: 'smooth' });
                break;
            }
            case 'study-deck':
                navigate('/study');
                break;
            case 'take-exam':
                navigate('/exams');
                break;
        }
    };

    // Study focus: the weakest subject from real mock averages, else the
    // published deck count.
    const subjectAverages = (stats?.averagesBySubject ?? []).filter(
        (s) => subjectLabel(s.subject) !== null,
    );
    const weakest = subjectAverages.reduce<(typeof subjectAverages)[number] | null>(
        (lowest, item) => (!lowest || item.average < lowest.average ? item : lowest),
        null,
    );
    const totalMaterials = stats?.totalMaterials ?? 0;
    const studyTitle = weakest ? `Study · ${weakest.subject}` : 'Study decks';
    const studySubtitle = weakest
        ? `${Math.round(weakest.average)}% average · review`
        : totalMaterials > 0
          ? `${totalMaterials} study deck${totalMaterials === 1 ? '' : 's'} available`
          : 'No decks published yet';

    const nextExam = upcomingExams[0];
    const examTitle = nextExam ? `Next: ${nextExam.title}` : 'No mock scheduled';
    const examSubtitle = nextExam
        ? formatDateTime(nextExam.scheduleStart)
        : 'Browse available exams';

    const mockDoneToday = recentAttempts.some(
        (attempt) =>
            attempt.status === 'SUBMITTED' &&
            attempt.submittedAt !== null &&
            toLocalDateKey(new Date(attempt.submittedAt)) === todayDateKey,
    );
    const dailyDone = Boolean(daily.result);
    const studyDone = stats?.lastStudySessionAt
        ? toLocalDateKey(new Date(stats.lastStudySessionAt)) === todayDateKey
        : false;
    const doneCount = (dailyDone ? 1 : 0) + (studyDone ? 1 : 0) + (mockDoneToday ? 1 : 0);
    const headline =
        streakCount >= 5
            ? 'One mock from a steady week.'
            : hasAttempts
              ? 'Steady practice beats cramming.'
              : 'Start with one small win.';

    return (
        <div className="flex flex-col gap-3 pb-6 font-lexend">
            {/* ── Header: greeting + date + streak pill ── */}
            <header data-guide="dashboard-header" className="flex items-center gap-2.5">
                <span
                    aria-hidden="true"
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-secondary"
                >
                    {firstName.charAt(0).toUpperCase()}
                </span>
                <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline gap-x-2">
                        <h1 className="truncate text-[18px] font-semibold leading-tight tracking-tight text-flow-ink">
                            {greeting}, {firstName}
                        </h1>
                        <p className="hidden text-sm text-flow-muted lg:block">
                            Here is the clearest next step for your LET preparation.
                        </p>
                    </div>
                    <p className="text-xs leading-snug text-flow-muted">{dateLabel}</p>
                </div>
                {streakCount > 0 ? (
                    <button
                        type="button"
                        onClick={() => setStreakSheetOpen(true)}
                        aria-label={`${streakCount}-day streak. View streak details`}
                        className="press inline-flex min-h-11 shrink-0 items-center gap-1 rounded-full border border-streak-gold/70 bg-streak-ember-soft px-2.5 text-xs font-semibold leading-tight text-streak-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                    >
                        <Flame className="h-[13px] w-[13px] text-streak-ember-deep" aria-hidden="true" />
                        {streakCount}
                    </button>
                ) : (
                    <button
                        type="button"
                        onClick={() => setStreakModalOpen(true)}
                        className="press inline-flex min-h-11 shrink-0 items-center gap-1 rounded-full border border-streak-gold/70 bg-streak-ember-soft px-2.5 text-xs font-semibold text-streak-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                    >
                        <Flame className="h-[13px] w-[13px] text-streak-ember-deep" aria-hidden="true" />
                        {streakEnded ? 'Start again' : 'Start streak'}
                    </button>
                )}
            </header>

            {/* ── Dashboard body ─────────────────────────────────────────── */}
            {/* Single responsive grid visible at every breakpoint. The daily
                challenge renders exactly once, so DailyChallenge mounts a
                single #daily-challenge node (one fetch, one tour target).
                StatTiles and the side panel are desktop-only. */}
            <div className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)] lg:items-start">
                {/* Main column */}
                <section data-guide="dashboard-primary-panel" className="flex flex-col gap-3">
                    <TodayPlan
                        daily={daily}
                        studyTitle={studyTitle}
                        studySubtitle={studySubtitle}
                        studyDone={studyDone}
                        examTitle={examTitle}
                        examSubtitle={examSubtitle}
                        examDone={mockDoneToday}
                        doneCount={doneCount}
                        headline={headline}
                    />

                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        <ReadinessTile
                            average={average}
                            submittedCount={submittedCount}
                            hasAttempts={hasAttempts}
                        />
                        <StreakTile
                            currentStreak={streakCount}
                            longestStreak={longestStreak}
                            completedTotal={completedTotal}
                            activeDays={activeDays}
                            onStartStreak={() => setStreakModalOpen(true)}
                            onOpenDetails={() => setStreakSheetOpen(true)}
                            snowDates={snowDays.protectedDates}
                            state={state}
                            endedStreak={endedStreak}
                        />
                    </div>

                    <DailyChallenge daily={daily} streakCount={streakCount} />

                    <Link
                        to="/exams"
                        className="press flex min-h-[44px] items-center gap-2.5 rounded-[20px] border border-flow-border bg-white px-2.5 py-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                    >
                        <span className="inline-flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-[10px] bg-[#F1E4DA] text-primary">
                            <CalendarDays className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <span className="min-w-0 flex-1">
                            <span className="block truncate text-[12.5px] font-semibold leading-tight text-flow-ink">
                                {examTitle}
                            </span>
                            <span className="block truncate text-xs leading-tight text-flow-muted">
                                {examSubtitle}
                            </span>
                        </span>
                        <ChevronRight className="h-4 w-4 shrink-0 text-[#8A7468]" aria-hidden="true" />
                    </Link>

                    {/* Stat tiles (desktop only) */}
                    <div className="hidden lg:block">
                        <StatTiles
                            totalMaterials={totalMaterials}
                            totalExamsTaken={stats?.totalExamsTaken ?? recentAttempts.length}
                            average={hasAttempts ? average : null}
                        />
                    </div>

                </section>

                {/* Side column: upcoming panels on desktop, achievements on every size */}
                <div data-guide="dashboard-side-panel" className="flex flex-col gap-3">
                    {/* Upcoming exams (desktop only) */}
                    <div className="hidden lg:block">
                        <SectionLabel
                            action={
                                <Link to="/exams" className="text-xs font-semibold text-primary hover:underline">
                                    View all
                                </Link>
                            }
                        >
                            <span className="inline-flex items-center gap-1.5">
                                <CalendarClock className="h-3 w-3 text-primary" /> Upcoming exams
                            </span>
                        </SectionLabel>
                        <Card className="rounded-[20px] border-flow-border bg-white shadow-none">
                            <CardContent className="divide-y divide-flow-border p-0">
                                {upcomingExams.length > 0 ? (
                                    upcomingExams.slice(0, 5).map((exam) => {
                                        const subject = subjectLabel(exam.subject);
                                        return (
                                            <Link
                                                key={exam.id}
                                                to="/exams"
                                                className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-[#FBF7F1]"
                                            >
                                                <div className="shrink-0 rounded-[10px] bg-[#F1E4DA] p-2 text-primary">
                                                    <CalendarClock className="h-3.5 w-3.5" />
                                                </div>
                                                <div className="min-w-0 flex-1">
                                                    <p className="truncate text-sm font-semibold text-flow-ink">
                                                        {exam.title}
                                                    </p>
                                                    <div className="mt-0.5 flex items-center gap-1.5">
                                                        {subject && (
                                                            <span className="inline-flex items-center rounded-full bg-flow-bg px-2 py-0.5 text-[11px] font-semibold text-flow-muted">
                                                                {subject}
                                                            </span>
                                                        )}
                                                        <span className="truncate text-xs text-flow-muted">
                                                            {formatDateTime(exam.scheduleStart)}
                                                        </span>
                                                    </div>
                                                </div>
                                            </Link>
                                        );
                                    })
                                ) : (
                                    <div className="px-4 py-6 text-center">
                                        <p className="text-xs font-semibold text-flow-muted">No upcoming exams</p>
                                        <Link to="/exams">
                                            <Button variant="outline" size="sm" className="mt-2">
                                                Browse exams
                                            </Button>
                                        </Link>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>

                    {/* Upcoming conferences (desktop only) */}
                    <div className="hidden lg:block">
                        <SectionLabel
                            action={
                                <Link
                                    to="/conferences"
                                    className="text-xs font-semibold text-primary hover:underline"
                                >
                                    View all
                                </Link>
                            }
                        >
                            Upcoming conferences
                        </SectionLabel>
                        <Card className="rounded-[20px] border-flow-border bg-white shadow-none">
                            <CardContent className="divide-y divide-flow-border p-0">
                                {upcomingSessions.length > 0 ? (
                                    upcomingSessions.slice(0, 3).map((session) => (
                                        <Link
                                            to="/conferences"
                                            key={session.id}
                                            className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-[#FBF7F1]"
                                        >
                                            <div className="shrink-0 rounded-[10px] bg-primary/5 p-2 text-primary">
                                                <Video className="h-3.5 w-3.5" />
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <p className="truncate text-sm font-semibold text-flow-ink">
                                                    {session.title}
                                                </p>
                                                <p className="truncate text-xs text-flow-muted">
                                                    {formatDateRange(session.startAt, session.endAt)}
                                                </p>
                                            </div>
                                            {isTodaySession(session.startAt) && (
                                                <span className="shrink-0 rounded-md bg-primary/10 px-1.5 py-0.5 text-[11px] font-semibold text-primary">
                                                    Today
                                                </span>
                                            )}
                                        </Link>
                                    ))
                                ) : (
                                    <div className="px-4 py-8 text-center text-xs font-medium text-flow-muted">
                                        No upcoming conferences.
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>

                    <Achievements />
                </div>
            </div>

            {/* Recent attempts — full-width band so rows use the whole canvas */}
            <RecentAttempts attempts={recentAttempts} maxVisible={3} />

            <StreakSheet
                open={streakSheetOpen}
                onOpenChange={setStreakSheetOpen}
                onStartStreak={() => {
                    setStreakSheetOpen(false);
                    setStreakModalOpen(true);
                }}
            />

            <StartStreakModal
                open={streakModalOpen}
                onOpenChange={setStreakModalOpen}
                onSelect={handleStreakChoice}
                title={streakEnded ? 'Start again' : undefined}
                description={
                    streakEnded
                        ? `Your best is still ${longestStreak} ${longestStreak === 1 ? 'day' : 'days'}. Pick one small action — it all counts.`
                        : undefined
                }
            />
        </div>
    );
};

export default RevieweeDashboard;
