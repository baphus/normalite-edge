import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    AlertTriangle,
    ArrowLeft,
    ArrowRight,
    CircleDot,
    Flag,
    Send,
    WifiOff,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from '@/components/ui/dialog';
import { useAuth } from '@/contexts/AuthContext';
import { useStreakContext } from '@/contexts/StreakContext';
import ExamLayout from '@/components/exam/ExamLayout';
import TimerHeader from '@/components/exam/TimerHeader';
import ItemReviewScreen from '@/components/exam/ItemReviewScreen';
import SubmitConfirmDialog from '@/components/exam/SubmitConfirmDialog';
import ExamInstructions, { KeyboardShortcutsHelp } from '@/components/exam/ExamInstructions';
import {
    FocusModeToggle,
    MobileBottomNav,
    MobileSectionTabs,
    QuestionGridSheet,
    useExamFocusMode,
} from '@/components/exam/MobileExamNav';
import { useExamSession } from '@/hooks/useExamSession';
import { CHOICE_LABELS } from '@/lib/examSession';

const TakeExamPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { user } = useAuth();
    const { refetchStreak } = useStreakContext();
    const { isFocusMode, onToggleFocusMode } = useExamFocusMode();

    const {
        exam,
        attemptId,
        loading,
        error,
        isOffline,
        hasReviewedInstructions,
        preflightExamInfo,
        preflightSingleTabEnabled,
        preflightTabSwitchGraceSeconds,
        preflightLoading,
        isSubmitting,
        saveStatus,
        answers,
        timeLeft,
        totalSeconds,
        timerWarning,
        showConfirm,
        showReview,
        showLeaveConfirm,
        keyboardEnabled,
        isOnline,
        currentQuestion,
        currentQuestionId,
        isFlagged,
        currentSectionName,
        currentSectionQuestionPosition,
        currentSectionAnsweredCount,
        currentSectionTotal,
        layoutSections,
        layoutQuestions,
        reviewQuestions,
        answeredCount,
        unansweredNumbers,
        totalQuestionCount,
        isFirstQuestion,
        isLastQuestion,
        startExam,
        selectQuestion,
        selectSection,
        goToPreviousQuestion,
        goToNextQuestion,
        requestSubmit,
        selectOption,
        toggleFlag,
        confirmSubmit,
        openReviewFromSubmit,
        closeReview,
        submitFromReview,
        reviewQuestionSelect,
        cancelLeave,
        confirmLeave,
        handleLeaveDialogOpenChange,
    } = useExamSession({
        examId: id,
        userId: user?.id,
        navigate,
        refetchStreak,
    });

    if (isOffline) {
        return (
            <div className="p-4 sm:p-6 md:p-8">
                <div className="mx-auto max-w-2xl overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                    <div className="border-b border-slate-200 px-6 py-5">
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Offline</p>
                        <h1 className="mt-1 text-lg font-semibold text-slate-900">Exams require an internet connection</h1>
                        <p className="mt-2 text-sm font-medium text-slate-500">
                            You are currently offline. Reconnect to the internet before starting or resuming an exam.
                        </p>
                    </div>
                    <div className="flex flex-col gap-3 border-t border-slate-200 bg-slate-50/60 px-6 py-4 sm:flex-row sm:justify-between">
                        <Button
                            variant="outline"
                            onClick={() => navigate('/exams')}
                            className="w-full sm:w-auto"
                        >
                            Back to Exams
                        </Button>
                        <Button
                            onClick={() => window.location.reload()}
                            className="w-full sm:w-auto"
                        >
                            <WifiOff size={14} className="mr-1.5" /> Retry Connection
                        </Button>
                    </div>
                </div>
            </div>
        );
    }

    if (!hasReviewedInstructions) {
        return (
            <div className="flex min-h-full flex-col bg-slate-50">
                <ExamInstructions
                    examTitle={preflightExamInfo?.title ?? ''}
                    subject={preflightExamInfo?.subject ?? ''}
                    totalQuestions={preflightExamInfo?.totalQuestions ?? 0}
                    timeLimitMinutes={preflightExamInfo?.timeLimit ?? 0}
                    enforceSingleTab={preflightSingleTabEnabled}
                    tabSwitchGraceSeconds={preflightTabSwitchGraceSeconds}
                    isOnline={isOnline}
                    onStart={startExam}
                    isLoading={preflightLoading}
                />
            </div>
        );
    }

    if (loading) {
        return (
            <div className="p-4 sm:p-6 md:p-8" data-testid="take-exam-skeleton">
                <div className="mx-auto max-w-4xl space-y-4">
                    <div className="flex items-center justify-between gap-4">
                        <div className="space-y-2">
                            <Skeleton className="h-5 w-44" />
                            <Skeleton className="h-3 w-64" />
                        </div>
                        <Skeleton className="h-9 w-28 rounded-lg" />
                    </div>
                    <Skeleton className="h-1.5 w-full rounded-full" />
                    <div className="flex min-h-[28vh] items-center justify-center rounded-xl border border-slate-200 bg-white">
                        <Skeleton className="h-6 w-3/4" />
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <Skeleton className="h-20 w-full rounded-xl" />
                        <Skeleton className="h-20 w-full rounded-xl" />
                        <Skeleton className="h-20 w-full rounded-xl" />
                        <Skeleton className="h-20 w-full rounded-xl" />
                    </div>
                    <div className="flex items-center justify-between border-t border-slate-200 pt-4">
                        <Skeleton className="h-11 w-28 rounded-xl" />
                        <Skeleton className="h-11 w-28 rounded-xl" />
                    </div>
                </div>
            </div>
        );
    }

    if (error || !exam || !attemptId) {
        return (
            <div className="p-6 space-y-4">
                <p className="text-sm text-red-600 font-semibold">{error || 'Unable to load exam attempt.'}</p>
                <Button onClick={() => navigate('/exams')} variant="outline">Back to Exams</Button>
            </div>
        );
    }

    if (!exam.questions || exam.questions.length === 0) {
        return (
            <div className="p-6 space-y-4">
                <p className="text-sm text-amber-700 font-semibold">This exam has no available questions yet.</p>
                <Button onClick={() => navigate('/exams')} variant="outline">Back to Exams</Button>
            </div>
        );
    }

    // The composed layout expects a concrete (non-null) question id; the page
    // only reaches this render when questions exist, so falling back to '' is
    // a pure type narrowing — an empty id simply never matches a question.
    const layoutCurrentQuestionId = currentQuestionId ?? '';
    const mobileGridQuestions = layoutQuestions.filter((question) => question.section === currentSectionName);

    return (
        <div className="fixed inset-0 z-50 flex flex-col overflow-hidden bg-slate-50">
            {/* Mobile-only section tabs (kept above the scroll container) */}
            <MobileSectionTabs
                sections={layoutSections}
                activeSection={currentSectionName}
                onSectionChange={selectSection}
            />

            <div className="min-h-0 flex-1">
                <ExamLayout
                    sections={layoutSections}
                    questions={layoutQuestions}
                    currentQuestionId={layoutCurrentQuestionId}
                    activeSection={currentSectionName}
                    onSectionChange={selectSection}
                    onQuestionClick={selectQuestion}
                    header={
                        <TimerHeader
                            remainingSeconds={timeLeft}
                            totalSeconds={totalSeconds}
                            timerWarning={timerWarning}
                            examTitle={exam.title}
                            subject={exam.subject}
                            sectionLabel={`${currentSectionName} (${currentSectionAnsweredCount}/${currentSectionTotal})`}
                            saveStatus={saveStatus}
                            isOnline={isOnline}
                        >
                            <KeyboardShortcutsHelp enabled={keyboardEnabled} />
                            <FocusModeToggle isFocusMode={isFocusMode} onToggleFocusMode={onToggleFocusMode} />
                        </TimerHeader>
                    }
                >
                    {timeLeft > 0 && timeLeft <= 60 && (
                        <div
                            role="alert"
                            className="sticky top-0 z-10 flex shrink-0 items-center justify-center gap-2 border-b border-amber-200 bg-amber-100 px-3 py-2 shadow-sm sm:px-5"
                        >
                            <AlertTriangle size={14} className="shrink-0 text-amber-800" />
                            <p className="text-center text-xs font-semibold text-amber-800 sm:text-sm">
                                Auto-submit in {timeLeft}s
                            </p>
                        </div>
                    )}

                    <div className="mx-auto flex h-full w-full max-w-4xl flex-col p-3 sm:p-4 md:p-6">
                        {/* Question & Image - Flex 1 allows it to take available space */}
                        <div data-guide="exam-take-question" className="mb-3 flex min-h-0 flex-1 flex-col items-center justify-center gap-3 py-1 sm:mb-4 sm:gap-4 sm:py-2">
                            <div className="flex flex-wrap items-center justify-center gap-2">
                                <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/15 bg-primary/5 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-primary">
                                    <CircleDot size={12} />
                                    {currentSectionName}
                                </span>
                                <span className="inline-flex items-center rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold uppercase tracking-widest text-slate-500">
                                    Section question {Math.max(currentSectionQuestionPosition + 1, 1)} of {currentSectionTotal}
                                </span>
                            </div>
                            <div className="flex max-h-[36vh] w-full items-center justify-center overflow-y-auto px-1 sm:max-h-[40vh] sm:px-2">
                                <h3 className="text-center text-lg font-semibold leading-tight text-slate-900 sm:text-xl md:text-3xl">
                                    {currentQuestion.text}
                                </h3>
                            </div>

                            {currentQuestion.imageUrl && (
                                <div className="flex min-h-0 w-full flex-1 items-center justify-center">
                                    <div className="inline-flex max-h-full overflow-hidden rounded-xl border border-slate-200 bg-white p-1.5 shadow-sm">
                                        <img
                                            src={currentQuestion.imageUrl}
                                            alt="Question attachment"
                                            className="h-full max-h-[26vh] w-auto rounded-lg object-contain sm:max-h-[30vh]"
                                        />
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Choices Grid - Fixed relative height */}
                        <div data-guide="exam-take-choices" className="grid shrink-0 grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3">
                            {(currentQuestion.choices || []).map((option, idx) => {
                                const optionLabel = CHOICE_LABELS[idx] || 'A';
                                const isSelected = answers[currentQuestion.id] === optionLabel;
                                const hasAnswer = Boolean(answers[currentQuestion.id]);
                                const label = String.fromCharCode(65 + idx);

                                const pastelThemes = [
                                    { bg: 'bg-rose-50', hover: 'hover:bg-rose-100', border: 'border-rose-200', text: 'text-rose-950', iconBg: 'bg-rose-100', iconText: 'text-rose-700', activeRing: 'ring-rose-400' },
                                    { bg: 'bg-blue-50', hover: 'hover:bg-blue-100', border: 'border-blue-200', text: 'text-blue-950', iconBg: 'bg-blue-100', iconText: 'text-blue-700', activeRing: 'ring-blue-400' },
                                    { bg: 'bg-amber-50', hover: 'hover:bg-amber-100', border: 'border-amber-200', text: 'text-amber-950', iconBg: 'bg-amber-100', iconText: 'text-amber-700', activeRing: 'ring-amber-400' },
                                    { bg: 'bg-emerald-50', hover: 'hover:bg-emerald-100', border: 'border-emerald-200', text: 'text-emerald-950', iconBg: 'bg-emerald-100', iconText: 'text-emerald-700', activeRing: 'ring-emerald-400' },
                                ];
                                const theme = pastelThemes[idx % pastelThemes.length];

                                return (
                                    <button
                                        key={idx}
                                        onClick={() => selectOption(idx)}
                                        className={`group relative flex min-h-18.5 items-center justify-start rounded-xl border-2 p-3 text-left transition-all duration-150 active:translate-y-0.5 sm:min-h-20 md:min-h-25 md:p-4 ${
                                            isSelected
                                                ? `z-10 scale-[1.01] ring-2 ring-offset-2 ${theme.activeRing} ${theme.bg} ${theme.border}`
                                                : `shadow-sm ${theme.bg} ${theme.border} ${theme.hover}`
                                        } ${hasAnswer && !isSelected ? 'opacity-50 grayscale-40' : 'opacity-100'} ${theme.text}`}
                                    >
                                        <div className={`mr-2.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm font-semibold transition-colors md:mr-4 md:h-10 md:w-10 md:text-base ${theme.iconBg} ${theme.iconText}`}>
                                            {label}
                                        </div>
                                        <span className="wrap-break-word flex-1 text-[13px] font-semibold leading-snug sm:text-sm md:text-base">
                                            {option}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>

                        {/* Flag for review */}
                        <div className="mt-2 flex shrink-0 justify-start sm:mt-3">
                            <button
                                type="button"
                                onClick={toggleFlag}
                                aria-pressed={isFlagged}
                                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                                    isFlagged
                                        ? 'border-red-200 bg-red-50 text-red-700 hover:bg-red-100'
                                        : 'border-slate-200 bg-white text-slate-500 shadow-sm hover:bg-slate-50 hover:text-slate-700'
                                }`}
                            >
                                <Flag size={14} fill={isFlagged ? 'currentColor' : 'none'} />
                                {isFlagged ? 'Unflag' : 'Flag for review'}
                            </button>
                        </div>

                        {/* Navigation Footer */}
                        <div data-guide="exam-take-question-nav" className="sticky bottom-0 mt-3 hidden shrink-0 border-t border-slate-200 bg-slate-50/95 pt-3 backdrop-blur supports-backdrop-filter:bg-slate-50/85 sm:mt-4 sm:pt-4 lg:block">
                            <div className="flex flex-wrap items-center justify-between gap-2 sm:flex-nowrap sm:gap-3">
                                <Button
                                    variant="outline"
                                    size="lg"
                                    onClick={goToPreviousQuestion}
                                    disabled={isFirstQuestion}
                                    className="h-10 gap-1.5 rounded-xl border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50 sm:h-11 sm:gap-2 sm:px-5 sm:text-sm"
                                >
                                    <ArrowLeft size={16} /> Previous
                                </Button>

                                <div className="ml-auto flex items-center gap-2 sm:gap-3">
                                    {!answers[currentQuestion.id] && (
                                        <span className="hidden text-xs font-semibold uppercase tracking-wider text-slate-400 sm:block">Not answered</span>
                                    )}
                                    {isLastQuestion ? (
                                        <Button
                                            size="lg"
                                            onClick={requestSubmit}
                                            disabled={isSubmitting}
                                            className="h-10 gap-1.5 rounded-xl bg-slate-900 px-4 text-xs font-semibold text-white shadow-sm hover:bg-slate-800 sm:h-11 sm:gap-2 sm:px-6 sm:text-sm"
                                        >
                                            Submit Exam <Send size={16} />
                                        </Button>
                                    ) : (
                                        <Button
                                            size="lg"
                                            onClick={goToNextQuestion}
                                            className="h-10 gap-1.5 rounded-xl bg-primary px-4 text-xs font-semibold text-white shadow-sm hover:bg-primary/90 sm:h-11 sm:gap-2 sm:px-6 sm:text-sm"
                                        >
                                            Next <ArrowRight size={16} />
                                        </Button>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </ExamLayout>
            </div>

            {/* Mobile pieces: bottom Prev/Flag/Next bar + question-grid bottom sheet */}
            <MobileBottomNav
                onPrev={goToPreviousQuestion}
                onNext={goToNextQuestion}
                hasPrev={!isFirstQuestion}
                hasNext={!isLastQuestion}
                isFlagged={isFlagged}
                onToggleFlag={toggleFlag}
            />
            <QuestionGridSheet
                sections={layoutSections}
                activeSection={currentSectionName}
                onSectionChange={selectSection}
                questions={mobileGridQuestions}
                currentQuestionId={layoutCurrentQuestionId}
                onQuestionClick={selectQuestion}
            />

            <Dialog
                open={showLeaveConfirm}
                onOpenChange={handleLeaveDialogOpenChange}
            >
                <DialogContent className="max-w-sm rounded-xl p-0 overflow-hidden gap-0">
                    <DialogHeader className="px-5 pt-5 pb-4 border-b border-slate-100">
                        <DialogTitle className="text-sm font-semibold text-slate-900">Leave this exam?</DialogTitle>
                        <DialogDescription className="text-xs text-slate-500 mt-1">
                            You have an exam in progress. If you leave, your work may be interrupted.
                        </DialogDescription>
                    </DialogHeader>

                    <DialogFooter className="px-5 pb-5 flex gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={cancelLeave}
                            className="flex-1 h-8 text-xs font-semibold rounded-lg border-slate-200"
                        >
                            Stay on Exam
                        </Button>
                        <Button
                            size="sm"
                            onClick={confirmLeave}
                            className="flex-1 h-8 text-xs font-semibold rounded-lg bg-red-600 hover:bg-red-700 text-white"
                        >
                            Leave Page
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <SubmitConfirmDialog
                open={showConfirm}
                totalQuestions={totalQuestionCount}
                answeredCount={answeredCount}
                unansweredNumbers={unansweredNumbers}
                onSubmit={confirmSubmit}
                onReview={openReviewFromSubmit}
                isSubmitting={isSubmitting}
            />

            {showReview && (
                <ItemReviewScreen
                    questions={reviewQuestions}
                    onQuestionClick={reviewQuestionSelect}
                    onBackToExam={closeReview}
                    onSubmit={submitFromReview}
                    isSubmitting={isSubmitting}
                />
            )}
        </div>
    );
};

export default TakeExamPage;
