import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowLeft, BookOpen, Brain, ChevronLeft, ChevronRight, Search, WifiOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from '@/components/ui/dialog';
import { CollectionEmpty } from '@/components/manage/CollectionState';
import { useDeckCache } from '@/hooks/useDeckCache';
import { useAuth } from '@/contexts/AuthContext';
import { useMotionPreference } from '@/contexts/MotionContext';
import { loadStudyDeck } from '@/lib/offlineStudy';
import { cn } from '@/lib/utils';

interface DeckQuestion {
    id: string;
    orderNo?: number;
    questionText: string;
    imageUrl?: string | null;
    choiceA?: string | null;
    choiceB?: string | null;
    choiceC?: string | null;
    choiceD?: string | null;
    correctChoice?: 'A' | 'B' | 'C' | 'D' | null;
    rationalization?: string | null;
}

interface DeckTrack {
    id?: string;
    name: string;
    code?: string | null;
}

interface DeckCreator {
    id?: string;
    firstName?: string;
    lastName?: string;
    name?: string;
}

/**
 * The page's render model. Both the server's `DeckDetails` shape and the
 * offline store's `DeckCache` are assignable to it, so fetched and cached
 * material render through the same JSX.
 */
interface DeckView {
    id: string;
    title: string;
    description?: string | null;
    category?: string | null;
    visibility?: string | null;
    tracks?: DeckTrack[];
    program_track?: string | null;
    creator?: DeckCreator;
    createdAt?: string | null;
    questions: DeckQuestion[];
}

const BackToStudyHub: React.FC = () => (
    <Link
        to="/study"
        className="inline-flex w-fit items-center gap-1 rounded-full text-[12px] font-medium text-flow-muted transition-colors hover:text-primary active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-1"
    >
        <ArrowLeft size={12} aria-hidden="true" /> Study
    </Link>
);

const getCorrectAnswer = (question: DeckQuestion) => {
    const optionMap = {
        A: question.choiceA,
        B: question.choiceB,
        C: question.choiceC,
        D: question.choiceD,
    } as const;

    const correctKey = question.correctChoice || 'A';
    const correctValue = optionMap[correctKey] || 'No answer available.';

    return { label: correctKey, value: correctValue };
};

const QuestionCard: React.FC<{
    question: DeckQuestion;
    index: number;
    showAnswer: boolean;
}> = ({ question, index, showAnswer }) => {
    const correctAnswer = getCorrectAnswer(question);

    return (
        <li className="overflow-hidden rounded-[20px] border border-flow-border bg-white shadow-[0_12px_26px_-24px_rgba(90,16,16,0.4)]">
            <div
                className={cn(
                    'grid',
                    showAnswer && 'sm:grid-cols-[45%_55%]',
                )}
            >
                <div className="flex items-start gap-3 p-4 sm:p-5">
                    <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#F1E4DA] text-[11px] font-semibold tabular-nums text-primary">
                        {index + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                        <p className="text-[16px] font-semibold leading-snug text-flow-ink sm:text-[17px]">
                            {question.questionText || 'No question text available.'}
                        </p>
                        {question.imageUrl ? (
                            <div className="mt-3 rounded-lg border border-flow-border bg-white p-2">
                                <img
                                    src={question.imageUrl}
                                    alt={`Question ${index + 1}`}
                                    className="max-h-56 w-auto max-w-full rounded-md object-contain"
                                />
                            </div>
                        ) : null}
                    </div>
                </div>

                {showAnswer && (
                    <div className="border-t border-[#EFE4D8] bg-[#FBF6EF] p-4 sm:border-l sm:border-t-0 sm:p-5">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-flow-muted">
                            Answer
                        </p>
                        <p className="mt-1.5 text-[16px] font-semibold leading-snug text-flow-ink sm:text-[17px]">
                            {correctAnswer.label}. {correctAnswer.value}
                        </p>
                        {question.rationalization ? (
                            <p className="mt-2.5 text-[13.5px] leading-relaxed text-flow-muted">
                                {question.rationalization}
                            </p>
                        ) : null}
                    </div>
                )}
            </div>
        </li>
    );
};

const RevieweeMaterialViewPage: React.FC = () => {
    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();
    const { user } = useAuth();
    const { reducedMotion } = useMotionPreference();

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [deck, setDeck] = useState<DeckView | null>(null);
    const [fromCache, setFromCache] = useState(false);
    const [studyModalOpen, setStudyModalOpen] = useState(false);
    const [shuffle, setShuffle] = useState(false);
    const [showAnswers, setShowAnswers] = useState(true);
    const [questionFilter, setQuestionFilter] = useState('');
    const [previewIndex, setPreviewIndex] = useState(0);
    const [previewFlipped, setPreviewFlipped] = useState(false);

    const { isOffline } = useDeckCache(id, user?.id);

    // The fetch effect must not re-run when connectivity settles, so read it
    // through a ref.
    const isOfflineRef = useRef(isOffline);
    useEffect(() => {
        isOfflineRef.current = isOffline;
    }, [isOffline]);

    const loadDeck = useCallback(() => {
        if (!id) {
            Promise.resolve().then(() => {
                setError('Missing material ID.');
                setLoading(false);
            });
            return Promise.resolve();
        }

        // All state updates run in promise callbacks so the effect that kicks
        // off the load performs no synchronous setState calls.
        return Promise.resolve()
            .then(() => {
                setLoading(true);
                setError('');
                setFromCache(false);
                return loadStudyDeck<DeckView>(id, user?.id, isOfflineRef.current);
            })
            .then(({ deck: loadedDeck, fromCache: cached }) => {
                setDeck(loadedDeck);
                setFromCache(cached);
                setPreviewIndex(0);
                setPreviewFlipped(false);
            })
            .catch((loadErr) => {
                console.error('Failed to load reviewee material details', loadErr);
                setError('Unable to load material details right now.');
                setDeck(null);
            })
            .finally(() => {
                setLoading(false);
            });
    }, [id, user?.id]);

    useEffect(() => {
        void loadDeck();
    }, [loadDeck]);

    const questions = useMemo(
        () =>
            (deck?.questions || [])
                .slice()
                .sort((first, second) => (first.orderNo || 0) - (second.orderNo || 0)),
        [deck],
    );

    const questionCount = questions.length;
    const questionIndexById = useMemo(
        () => new Map(questions.map((question, index) => [question.id, index])),
        [questions],
    );

    // Find-a-question filter for long decks; matches the stem or the answer.
    const visibleQuestions = useMemo(() => {
        const term = questionFilter.trim().toLowerCase();
        if (!term) return questions;
        return questions.filter((question) => {
            const answer = getCorrectAnswer(question);
            return (
                question.questionText.toLowerCase().includes(term) ||
                answer.value.toLowerCase().includes(term) ||
                (question.rationalization || '').toLowerCase().includes(term)
            );
        });
    }, [questions, questionFilter]);

    const safePreviewIndex = Math.min(previewIndex, Math.max(questionCount - 1, 0));
    const previewQuestion = questions[safePreviewIndex];
    const previewAnswer = previewQuestion ? getCorrectAnswer(previewQuestion) : null;

    const movePreview = (delta: number) => {
        setPreviewIndex(safePreviewIndex + delta);
        setPreviewFlipped(false);
    };

    if (loading) {
        return (
            <div className="flex flex-col gap-3 pb-6 font-lexend">
                <BackToStudyHub />
                <div className="flex flex-col gap-2">
                    <Skeleton className="h-5 w-72" />
                    <Skeleton className="h-3 w-64" />
                </div>
                <Skeleton className="h-9 w-80 rounded-lg" />
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {Array.from({ length: 4 }).map((_, index) => (
                        <Skeleton key={index} className="h-[92px] rounded-xl" />
                    ))}
                </div>
                <span className="sr-only" role="status">Loading material…</span>
            </div>
        );
    }

    if (error || !deck) {
        return (
            <div className="flex flex-col gap-3 pb-6 font-lexend">
                {/* The header is not rendered on this branch, so the only route
                    back would otherwise be the sidebar. */}
                <BackToStudyHub />
                <CollectionEmpty
                    filtersActive={false}
                    emptyTitle={error || 'Material not found'}
                    emptyDescription={
                        error
                            ? 'Check your connection and try again.'
                            : 'This material may have been removed.'
                    }
                    emptyAction={
                        error ? (
                            <Button
                                variant="outline"
                                className="press h-9 rounded-full border-flow-border bg-white px-4 text-[12.5px] font-semibold text-flow-ink hover:border-primary/30"
                                onClick={() => void loadDeck()}
                            >
                                Retry
                            </Button>
                        ) : undefined
                    }
                />
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-3 pb-6 font-lexend">
            {/* Offline notice — the cached copy is served, say so up front. */}
            {fromCache && (
                <div className="flex items-center gap-2 rounded-[14px] border border-amber-200 bg-amber-50 px-3 py-2">
                    <WifiOff size={13} className="shrink-0 text-amber-600" aria-hidden="true" />
                    <p className="text-[12px] font-medium text-amber-800">
                        You're offline — showing the last saved version of this material.
                    </p>
                </div>
            )}

            {/* Header */}
            <header data-guide="material-header" className="flex flex-col gap-1.5">
                <BackToStudyHub />
                <h1 className="font-serif text-[22px] font-semibold leading-[1.1] tracking-[-0.02em] text-flow-ink">
                    {deck.title || 'Untitled material'}
                </h1>
                <p className="text-xs text-flow-muted">
                    {questionCount} card{questionCount !== 1 ? 's' : ''}
                    {deck.category ? ` · ${deck.category}` : ''}
                </p>
                {deck.description && (
                    <p className="mt-1 border-l-2 border-[#EADFD3] pl-3 text-[13px] leading-relaxed text-flow-muted">
                        {deck.description}
                    </p>
                )}
            </header>

            {/* Study modes — quick jump, like a deck's "study with" row. */}
            {questionCount > 0 && (
                <div className="grid grid-cols-2 gap-2">
                    <button
                        type="button"
                        onClick={() => navigate(`/study/${id}?mode=flashcards${shuffle ? '&shuffle=1' : ''}`)}
                        className="press flex items-center gap-2 rounded-[16px] border border-flow-border bg-white px-3 py-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                    >
                        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-[#F1E4DA] text-primary">
                            <BookOpen className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <span className="min-w-0">
                            <span className="block text-[12.5px] font-semibold leading-tight text-flow-ink">
                                Flashcards
                            </span>
                            <span className="block truncate text-[11px] leading-snug text-flow-muted">
                                Flip through cards
                            </span>
                        </span>
                    </button>
                    <button
                        type="button"
                        onClick={() => navigate(`/study/${id}?mode=study${shuffle ? '&shuffle=1' : ''}`)}
                        className="press flex items-center gap-2 rounded-[16px] border border-flow-border bg-white px-3 py-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                    >
                        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-flow-gold-soft text-primary">
                            <Brain className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <span className="min-w-0">
                            <span className="block text-[12.5px] font-semibold leading-tight text-flow-ink">
                                Quiz
                            </span>
                            <span className="block truncate text-[11px] leading-snug text-flow-muted">
                                Answer and score
                            </span>
                        </span>
                    </button>
                </div>
            )}

            {/* Flashcard preview — big flip card, one deck card at a time. */}
            {questionCount > 0 && previewQuestion && previewAnswer && (
                <section
                    aria-label="Flashcard preview"
                    data-guide="material-preview"
                    className="flex flex-col gap-3"
                >
                    <button
                        type="button"
                        onClick={() => setPreviewFlipped((flipped) => !flipped)}
                        data-flipped={previewFlipped}
                        className="press w-full rounded-[24px] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                    >
                        <span className="relative block w-full" style={{ perspective: '1200px' }}>
                            <motion.span
                                className="grid w-full"
                                style={{ transformStyle: 'preserve-3d' }}
                                initial={false}
                                animate={{ rotateY: previewFlipped ? 180 : 0 }}
                                transition={
                                    reducedMotion
                                        ? { duration: 0 }
                                        : { type: 'spring', stiffness: 240, damping: 26 }
                                }
                            >
                                {/* Front — question */}
                                <span
                                    className="col-start-1 row-start-1 flex min-h-[300px] flex-col rounded-[24px] border border-flow-border bg-white p-4 shadow-[0_22px_44px_-34px_rgba(90,16,16,0.55)] sm:min-h-[380px] sm:p-7 lg:min-h-[420px]"
                                    style={{
                                        backfaceVisibility: 'hidden',
                                        WebkitBackfaceVisibility: 'hidden',
                                    }}
                                    aria-hidden={previewFlipped}
                                >
                                    <span className="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-flow-muted">
                                        <span>Question</span>
                                        <span className="normal-case tracking-normal text-primary">
                                            Show answer
                                        </span>
                                    </span>
                                    <span className="flex flex-1 flex-col items-center justify-center gap-4 py-5 text-center">
                                        {previewQuestion.imageUrl ? (
                                            <img
                                                src={previewQuestion.imageUrl}
                                                alt={`Question ${safePreviewIndex + 1}`}
                                                className="max-h-[150px] w-auto max-w-full rounded-lg border border-flow-border bg-white object-contain p-1 sm:max-h-[200px]"
                                            />
                                        ) : null}
                                        <span className="max-w-3xl font-serif text-[22px] font-semibold leading-snug text-flow-ink sm:text-[28px] lg:text-[32px]">
                                            {previewQuestion.questionText ||
                                                'No question text available.'}
                                        </span>
                                    </span>
                                </span>

                                {/* Back — answer + rationale */}
                                <span
                                    className="col-start-1 row-start-1 flex min-h-[300px] flex-col rounded-[24px] border border-primary/25 bg-[#FBF6EF] p-4 shadow-[0_22px_44px_-34px_rgba(90,16,16,0.55)] sm:min-h-[380px] sm:p-7 lg:min-h-[420px]"
                                    style={{
                                        backfaceVisibility: 'hidden',
                                        WebkitBackfaceVisibility: 'hidden',
                                        transform: 'rotateY(180deg)',
                                    }}
                                    aria-hidden={!previewFlipped}
                                >
                                    <span className="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-flow-muted">
                                        <span>Answer</span>
                                        <span className="normal-case tracking-normal text-primary">
                                            Show question
                                        </span>
                                    </span>
                                    <span className="flex flex-1 flex-col items-center justify-center gap-4 py-5 text-center">
                                        <span className="max-w-3xl font-serif text-[22px] font-semibold leading-snug text-flow-ink sm:text-[28px] lg:text-[32px]">
                                            {previewAnswer.label}. {previewAnswer.value}
                                        </span>
                                        {previewQuestion.rationalization ? (
                                            <span className="max-w-2xl text-[13.5px] leading-relaxed text-flow-muted sm:text-[15px]">
                                                {previewQuestion.rationalization}
                                            </span>
                                        ) : null}
                                    </span>
                                </span>
                            </motion.span>
                        </span>
                    </button>
                    <div className="flex items-center justify-center gap-3">
                        <button
                            type="button"
                            aria-label="Previous flashcard"
                            onClick={() => movePreview(-1)}
                            disabled={safePreviewIndex === 0}
                            className="press inline-flex h-8 w-8 items-center justify-center rounded-full border border-flow-border bg-white text-flow-ink transition-colors hover:border-primary/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-40"
                        >
                            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <span
                            className="min-w-[3.5rem] text-center text-[12px] font-semibold tabular-nums text-flow-muted"
                            aria-live="polite"
                        >
                            {safePreviewIndex + 1} / {questionCount}
                        </span>
                        <button
                            type="button"
                            aria-label="Next flashcard"
                            onClick={() => movePreview(1)}
                            disabled={safePreviewIndex >= questionCount - 1}
                            className="press inline-flex h-8 w-8 items-center justify-center rounded-full border border-flow-border bg-white text-flow-ink transition-colors hover:border-primary/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-40"
                        >
                            <ChevronRight className="h-4 w-4" aria-hidden="true" />
                        </button>
                    </div>
                </section>
            )}

            {/* Questions */}
            <section
                aria-label="Questions"
                data-guide="material-question-list"
                className="flex flex-col gap-2.5"
            >
                {questions.length === 0 ? (
                    <CollectionEmpty
                        filtersActive={false}
                        emptyTitle="No questions yet"
                        emptyDescription="This material has no questions yet."
                    />
                ) : (
                    <>
                        <h2 className="px-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-flow-muted">
                            Questions
                        </h2>
                        {questionCount > 6 && (
                            <div className="relative">
                                <Search
                                    size={14}
                                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-flow-muted"
                                    aria-hidden="true"
                                />
                                <input
                                    type="text"
                                    value={questionFilter}
                                    onChange={(event) => setQuestionFilter(event.target.value)}
                                    placeholder="Find a question…"
                                    aria-label="Find a question"
                                    className="h-9 w-full rounded-full border border-flow-border bg-white pl-9 pr-3 text-base text-flow-ink outline-none transition-colors placeholder:text-flow-muted focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 sm:text-[13px]"
                                />
                            </div>
                        )}

                        {visibleQuestions.length === 0 ? (
                            <p className="px-2 py-6 text-center text-[12.5px] text-flow-muted">
                                No questions match “{questionFilter.trim()}”.
                            </p>
                        ) : (
                            <ul className="flex flex-col gap-2.5">
                                {visibleQuestions.map((question) => (
                                    <QuestionCard
                                        key={question.id}
                                        question={question}
                                        index={questionIndexById.get(question.id) ?? 0}
                                        showAnswer={showAnswers}
                                    />
                                ))}
                            </ul>
                        )}
                    </>
                )}
            </section>

            {/* Study mode picker */}
            <Dialog open={studyModalOpen} onOpenChange={setStudyModalOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Start studying</DialogTitle>
                        <DialogDescription>Choose a study mode for this deck.</DialogDescription>
                    </DialogHeader>
                    <div className="flex items-center justify-between pt-2">
                        <label htmlFor="shuffle-toggle" className="text-[13px] font-semibold text-flow-ink">
                            Shuffle cards
                        </label>
                        <Switch
                            id="shuffle-toggle"
                            checked={shuffle}
                            onCheckedChange={setShuffle}
                        />
                    </div>
                    <div className="flex flex-col gap-2 pt-1">
                        <Button
                            variant="outline"
                            className="press h-10 justify-start gap-2 rounded-full border-flow-border bg-white text-[13px] font-semibold text-flow-ink hover:border-primary/30"
                            onClick={() => navigate(`/study/${id}?mode=study${shuffle ? '&shuffle=1' : ''}`)}
                        >
                            <Brain size={14} aria-hidden="true" /> Quiz
                        </Button>
                        <Button
                            variant="outline"
                            className="press h-10 justify-start gap-2 rounded-full border-flow-border bg-white text-[13px] font-semibold text-flow-ink hover:border-primary/30"
                            onClick={() => navigate(`/study/${id}?mode=flashcards${shuffle ? '&shuffle=1' : ''}`)}
                        >
                            <BookOpen size={14} aria-hidden="true" /> Flashcard
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>

            {/* Sticky study bar — Show/Hide answers on the left, Study on the right. */}
            <div className="pointer-events-none fixed inset-x-4 bottom-24 z-40 flex justify-center pb-[env(safe-area-inset-bottom)] lg:sticky lg:bottom-6 lg:z-30 lg:inset-x-auto lg:top-auto lg:mx-auto lg:w-fit lg:block lg:pb-0">
                <div className="pointer-events-auto flex w-full items-center gap-2 rounded-[18px] border border-flow-border bg-[#FCFAF6] p-2 shadow-[0_14px_26px_-18px_rgba(90,16,16,0.45)] lg:w-auto">
                    <button
                        type="button"
                        onClick={() => setShowAnswers((shown) => !shown)}
                        aria-pressed={!showAnswers}
                        disabled={questionCount === 0}
                        className="press flex h-10 flex-1 items-center justify-center rounded-full border border-flow-border bg-white px-4 text-[12.5px] font-semibold text-flow-ink transition-colors hover:border-primary/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-50 lg:flex-none"
                    >
                        {showAnswers ? 'Hide answers' : 'Show answers'}
                    </button>
                    <Button
                        data-guide="material-start-btn"
                        className="press h-10 gap-2 rounded-full bg-primary px-6 text-[13px] font-semibold text-white hover:bg-[#5a1010] disabled:opacity-50"
                        onClick={() => setStudyModalOpen(true)}
                        disabled={questionCount === 0}
                    >
                        <BookOpen size={15} aria-hidden="true" /> Study
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default RevieweeMaterialViewPage;
