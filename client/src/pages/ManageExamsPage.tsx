import React, { useCallback, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
    Plus,
    MoreHorizontal,
    Edit,
    Trash2,
    Copy,
    BookOpen,
    Eye,
    ChevronDown,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    ManageToolbar,
    CheckboxFilterGroup,
    type ActiveFilterChip,
    type ManageView,
    type ToolbarSegment,
} from '@/components/manage/ManageToolbar';
import { ResourceTable, type ResourceColumn } from '@/components/manage/ResourceTable';
import { StatusPill, type StatusTone } from '@/components/manage/StatusPill';
import { ResourceGrid } from '@/components/manage/ResourceGrid';
import { isAxiosError } from 'axios';
import api from '@/lib/axios';
import { queryClient } from '@/lib/queryClient';
import { fetchAllPages, extractListPayload } from '@/lib/fetchAllPages';
import { formatShortDate, formatDurationMinutes } from '@/lib/formatters';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';

interface Exam {
    id: string;
    title: string;
    category: string;
    program: string;
    tracks: Array<{ id: string; name: string; code?: string | null }>;
    questionCount: number;
    duration: number;
    status: 'live' | 'draft' | 'archived' | 'closed';
    publishedAt?: string;
    openDate?: string;
    deadline?: string;
    authorId: string;
    authorName: string;
    authorAvatar: string | null;
    sectionTitles: string[];
}

interface TrackOption {
    id: string;
    name: string;
    code?: string | null;
}

interface ManagedExamApi {
    id: string;
    title: string;
    category?: string;
    program_track?: string | null;
    totalItems?: number;
    timeLimit?: number;
    status?: 'LIVE' | 'DRAFT' | 'ARCHIVED' | 'CLOSED' | 'PUBLISHED';
    scheduledDate?: string | null;
    createdAt?: string;
    deadline?: string | null;
    subject?: string;
    feedbackMode?: 'IMMEDIATE' | 'AFTER_SUBMIT';
    categoryCode?: string | null;
    questions?: Array<{
        questionText?: string;
        imageUrl?: string;
        choiceA?: string;
        choiceB?: string;
        choiceC?: string;
        choiceD?: string;
        correctChoice?: string;
        rationalization?: string;
        sectionId?: string;
        section?: { id?: string; title?: string } | null;
    }>;
    tracks?: Array<{ id: string; name: string; code?: string | null }>;
    sections?: Array<{ id?: string; title?: string; orderNo?: number }>;
    creator?: {
        id?: string;
        firstName?: string;
        lastName?: string;
        name?: string;
        avatarUrl?: string;
        profilePicture?: string;
    };
}

const STATUS_TO_API: Record<Exam['status'], 'LIVE' | 'DRAFT' | 'CLOSED' | 'ARCHIVED'> = {
    live: 'LIVE',
    draft: 'DRAFT',
    closed: 'CLOSED',
    archived: 'ARCHIVED',
};

const STATUS_LABEL: Record<Exam['status'], string> = {
    live: 'Live',
    draft: 'Draft',
    closed: 'Closed',
    archived: 'Archived',
};

const STATUS_TONE: Record<Exam['status'], StatusTone> = {
    live: 'live',
    draft: 'draft',
    closed: 'closed',
    archived: 'archived',
};

/** Explains the consequence of each transition so the confirm is worth reading. */
const STATUS_CONSEQUENCE: Record<Exam['status'], string> = {
    live: 'Reviewees will be able to take this exam, and it can no longer be edited.',
    draft: 'This exam will be hidden from reviewees and become editable again.',
    closed: 'Reviewees will no longer be able to start or continue this exam.',
    archived: 'This exam will be hidden from reviewees and moved out of active use.',
};

const ALL_PROGRAMS_FILTER = '__all_programs__';
const LEGACY_PROGRAM_PREFIX = '__legacy__:';


const getAuthorAvatar = (creator?: ManagedExamApi['creator']) =>
    creator?.profilePicture || creator?.avatarUrl || null;

const resolveProgramLabel = (programText?: string | null, tracks: TrackOption[] = []) => {
    if (!programText) return 'All Programs';
    const parts = programText.split(',').map((part) => part.trim()).filter(Boolean);
    if (parts.length === 0) return 'All Programs';

    return parts
        .map((part) => {
            const match = tracks.find(
                (track) =>
                    track.name.toLowerCase() === part.toLowerCase()
                    || (track.code || '').toLowerCase() === part.toLowerCase(),
            );
            return match?.name || part;
        })
        .join(', ');
};

const mapExam = (exam: ManagedExamApi, tracks: TrackOption[]): Exam => {
    const authorName =
        exam.creator?.name
        || `${exam.creator?.firstName || ''} ${exam.creator?.lastName || ''}`.trim()
        || 'Unknown';

    return {
        id: exam.id,
        title: exam.title,
        category: exam.category || exam.categoryCode || 'No Category',
        program:
            exam.tracks && exam.tracks.length > 0
                ? exam.tracks.map((track) => track.name).join(', ')
                : resolveProgramLabel(exam.program_track, tracks),
        questionCount: exam.totalItems || 0,
        duration: exam.timeLimit || 0,
        status:
            exam.status === 'LIVE' || exam.status === 'PUBLISHED'
                ? 'live'
                : exam.status === 'ARCHIVED'
                    ? 'archived'
                    : exam.status === 'CLOSED'
                        ? 'closed'
                        : 'draft',
        publishedAt: exam.scheduledDate || exam.createdAt || undefined,
        openDate: exam.scheduledDate || undefined,
        deadline: exam.deadline || undefined,
        tracks: exam.tracks || [],
        authorId: exam.creator?.id || '',
        authorName,
        authorAvatar: getAuthorAvatar(exam.creator),
        sectionTitles: (exam.sections || [])
            .slice()
            .sort((a, b) => (a.orderNo || 0) - (b.orderNo || 0))
            .map((section) => section.title?.trim())
            .filter((title): title is string => Boolean(title)),
    };
};

const EMPTY_TRACK_OPTIONS: TrackOption[] = [];

const ManageExamsPage: React.FC = () => {
    const { user } = useAuth();
    const isReviewer = user?.role === 'REVIEWER';

    const [view, setView] = useState<ManageView>('table');

    const [statusFilters, setStatusFilters] = useState<Exam['status'][]>([]);
    const [search, setSearch] = useState('');
    const [categoryFilters, setCategoryFilters] = useState<string[]>([]);
    const [programFilters, setProgramFilters] = useState<string[]>([]);
    const [authorFilters, setAuthorFilters] = useState<string[]>([]);
    // Lazy initialiser covers a remount where the session is already known; the
    // render-time guard below covers the first load, where `user` is still null.
    const [ownershipFilter, setOwnershipFilter] = useState<'all' | 'mine' | 'others'>(
        () => (isReviewer ? 'mine' : 'all'),
    );
    const [deadlineFilters, setDeadlineFilters] = useState<Array<'with-deadline' | 'without-deadline'>>([]);
    const [publishedFilters, setPublishedFilters] = useState<Array<'last_7_days' | 'last_30_days'>>([]);

    const [examToDelete, setExamToDelete] = useState<Exam | null>(null);
    const [actionExamId, setActionExamId] = useState<string | null>(null);
    const [statusChange, setStatusChange] = useState<{ exam: Exam; next: Exam['status'] } | null>(null);

    // Reviewers land on their own exams; admins oversee everything. The role arrives
    // asynchronously with the session, so this reacts to it during render rather than
    // in an effect, avoiding a paint of the wrong default.
    const [lastKnownIsReviewer, setLastKnownIsReviewer] = useState(isReviewer);
    if (lastKnownIsReviewer !== isReviewer) {
        setLastKnownIsReviewer(isReviewer);
        setOwnershipFilter(isReviewer ? 'mine' : 'all');
    }

    // Captured once per mount so the published-relative filters stay pure
    // during render while still tracking "now" for this page session.
    const [now] = useState(() => Date.now());

    const tracksQuery = useQuery({
        queryKey: ['tracks'],
        queryFn: async () => {
            const response = await api.get('/tracks');
            return extractListPayload<TrackOption>(response);
        },
        staleTime: 10 * 60_000,
    });
    const trackOptions = tracksQuery.data ?? EMPTY_TRACK_OPTIONS;

    const categoriesQuery = useQuery({
        queryKey: ['categories'],
        queryFn: async () => {
            const response = await api.get('/categories');
            return extractListPayload<{ id: string; name: string }>(response);
        },
        staleTime: 10 * 60_000,
    });
    const categories = useMemo(() => categoriesQuery.data ?? [], [categoriesQuery.data]);

    const examsQuery = useQuery({
        queryKey: ['exams', 'manage', user?.id],
        enabled: Boolean(user),
        queryFn: async () => {
            const result = await fetchAllPages<ManagedExamApi>((page, limit) =>
                api.get('/exams/managed', { params: { page, limit } }),
            );
            if (result.truncated) {
                toast.warning('This exam library is unusually large — some exams may not be shown.');
            }
            return result.items;
        },
    });
    const exams = useMemo(
        () => (examsQuery.data ?? []).map((exam) => mapExam(exam, trackOptions)),
        [examsQuery.data, trackOptions],
    );
    const loading = examsQuery.isLoading;
    const loadError = examsQuery.isError ? 'Could not load exams' : null;

    const categoryOptions = useMemo(
        () =>
            Array.from(
                new Set([...exams.map((exam) => exam.category), ...categories.map((category) => category.name)]),
            ).sort((a, b) => a.localeCompare(b)),
        [exams, categories],
    );

    const programOptions = useMemo(() => {
        const tracked = Array.from(
            new Map(exams.flatMap((exam) => exam.tracks || []).map((track) => [track.id, track])).values(),
        ).sort((a, b) => a.name.localeCompare(b.name));

        const legacy = Array.from(
            new Set(
                exams
                    .filter((exam) => (exam.tracks || []).length === 0)
                    .map((exam) => exam.program)
                    .filter((program) => program && program !== 'All Programs'),
            ),
        ).sort((a, b) => a.localeCompare(b));

        return { tracked, legacy };
    }, [exams]);

    const authorOptions = useMemo(
        () =>
            Array.from(
                new Set(exams.map((exam) => exam.authorName).filter((name) => name && name.trim().length > 0)),
            ).sort((a, b) => a.localeCompare(b)),
        [exams],
    );

    /** Every filter except ownership — so the segmented control can show honest counts. */
    const examsBeforeOwnership = useMemo(
        () =>
            exams.filter((exam) => {
                const matchesStatus = statusFilters.length === 0 || statusFilters.includes(exam.status);
                const matchesSearch = exam.title.toLowerCase().includes(search.trim().toLowerCase());
                const matchesCategory = categoryFilters.length === 0 || categoryFilters.includes(exam.category);
                const matchesProgram =
                    programFilters.length === 0
                    || programFilters.some((programFilter) =>
                        (programFilter === ALL_PROGRAMS_FILTER
                            && ((exam.tracks || []).length === 0 || exam.program === 'All Programs'))
                        || (programFilter.startsWith(LEGACY_PROGRAM_PREFIX)
                            && exam.program === programFilter.slice(LEGACY_PROGRAM_PREFIX.length))
                        || (exam.tracks || []).some((track) => track.id === programFilter),
                    );
                const matchesAuthor = authorFilters.length === 0 || authorFilters.includes(exam.authorName);
                const matchesDeadline =
                    deadlineFilters.length === 0
                    || (deadlineFilters.includes('with-deadline') && Boolean(exam.deadline))
                    || (deadlineFilters.includes('without-deadline') && !exam.deadline);

                const publishedTimestamp = new Date(exam.publishedAt || 0).getTime();
                const sevenDaysAgo = now - 1000 * 60 * 60 * 24 * 7;
                const thirtyDaysAgo = now - 1000 * 60 * 60 * 24 * 30;
                const matchesPublished =
                    publishedFilters.length === 0
                    || (publishedFilters.includes('last_7_days') && publishedTimestamp >= sevenDaysAgo)
                    || (publishedFilters.includes('last_30_days') && publishedTimestamp >= thirtyDaysAgo);

                return (
                    matchesStatus
                    && matchesSearch
                    && matchesCategory
                    && matchesProgram
                    && matchesAuthor
                    && matchesDeadline
                    && matchesPublished
                );
            }),
        [
            exams,
            statusFilters,
            search,
            categoryFilters,
            programFilters,
            authorFilters,
            deadlineFilters,
            publishedFilters,
            now,
        ],
    );

    const segments = useMemo<ToolbarSegment[] | undefined>(() => {
        if (!isReviewer) return undefined;
        return [
            {
                value: 'mine',
                label: 'Mine',
                count: examsBeforeOwnership.filter((exam) => exam.authorId === user?.id).length,
            },
            { value: 'all', label: 'All', count: examsBeforeOwnership.length },
            {
                value: 'others',
                label: 'Others',
                count: examsBeforeOwnership.filter((exam) => exam.authorId !== user?.id).length,
            },
        ];
    }, [isReviewer, examsBeforeOwnership, user?.id]);

    /** Newest first by default; column headers take over once the user sorts. */
    const visibleExams = useMemo(() => {
        const scoped = examsBeforeOwnership.filter((exam) => {
            if (!isReviewer || ownershipFilter === 'all') return true;
            if (ownershipFilter === 'mine') return exam.authorId === user?.id;
            return exam.authorId !== user?.id;
        });

        return [...scoped].sort(
            (a, b) => new Date(b.publishedAt || 0).getTime() - new Date(a.publishedAt || 0).getTime(),
        );
    }, [examsBeforeOwnership, isReviewer, ownershipFilter, user?.id]);

    const clearAllFilters = useCallback(() => {
        setStatusFilters([]);
        setCategoryFilters([]);
        setProgramFilters([]);
        setAuthorFilters([]);
        setDeadlineFilters([]);
        setPublishedFilters([]);
        setSearch('');
    }, []);

    const programLabelFor = useCallback(
        (value: string) => {
            if (value === ALL_PROGRAMS_FILTER) return 'All programs (public)';
            if (value.startsWith(LEGACY_PROGRAM_PREFIX)) {
                return resolveProgramLabel(value.slice(LEGACY_PROGRAM_PREFIX.length), trackOptions);
            }
            return programOptions.tracked.find((track) => track.id === value)?.name || value;
        },
        [programOptions.tracked, trackOptions],
    );

    const chips = useMemo(() => {
        const next: ActiveFilterChip[] = [];
        if (search.trim().length > 0) {
            next.push({ id: 'search', label: `Search: ${search.trim()}`, onClear: () => setSearch('') });
        }
        statusFilters.forEach((status) => next.push({ id: `status-${status}`, label: `Status: ${STATUS_LABEL[status]}`, onClear: () => setStatusFilters((current) => current.filter((value) => value !== status)) }));
        categoryFilters.forEach((category) => next.push({ id: `category-${category}`, label: `Category: ${category}`, onClear: () => setCategoryFilters((current) => current.filter((value) => value !== category)) }));
        programFilters.forEach((program) => next.push({ id: `program-${program}`, label: `Visible to: ${programLabelFor(program)}`, onClear: () => setProgramFilters((current) => current.filter((value) => value !== program)) }));
        authorFilters.forEach((author) => next.push({ id: `author-${author}`, label: `Author: ${author}`, onClear: () => setAuthorFilters((current) => current.filter((value) => value !== author)) }));
        deadlineFilters.forEach((deadline) => next.push({ id: `deadline-${deadline}`, label: deadline === 'with-deadline' ? 'With deadline' : 'Without deadline', onClear: () => setDeadlineFilters((current) => current.filter((value) => value !== deadline)) }));
        publishedFilters.forEach((published) => next.push({ id: `published-${published}`, label: published === 'last_7_days' ? 'Published: last 7 days' : 'Published: last 30 days', onClear: () => setPublishedFilters((current) => current.filter((value) => value !== published)) }));
        return next;
    }, [
        search,
        statusFilters,
        categoryFilters,
        programFilters,
        authorFilters,
        deadlineFilters,
        publishedFilters,
        programLabelFor,
    ]);

    const canManageExam = useCallback(
        (exam: Exam) => user?.role === 'ADMIN' || exam.authorId === user?.id,
        [user?.id, user?.role],
    );

    const canEditExam = useCallback(
        (exam: Exam) => exam.status !== 'live' && canManageExam(exam),
        [canManageExam],
    );

    const getDisplayAuthorName = useCallback(
        (exam: Exam) => (isReviewer && exam.authorId === user?.id ? 'You' : exam.authorName),
        [isReviewer, user?.id],
    );

    const handleDelete = async () => {
        if (!examToDelete) return;
        const target = examToDelete;
        setExamToDelete(null);
        try {
            await api.delete(`/exams/${target.id}`);
            queryClient.setQueryData<ManagedExamApi[]>(['exams', 'manage', user?.id], (prev) =>
                (prev ?? []).filter((exam) => exam.id !== target.id),
            );
            void queryClient.invalidateQueries({ queryKey: ['exams'] });
            void queryClient.invalidateQueries({ queryKey: ['calendar'] });
            toast.success('Exam deleted successfully.');
        } catch (error) {
            console.error('Failed to delete exam', error);
            toast.error('Failed to delete exam. Please try again.');
        }
    };

    const handleConfirmStatusChange = async () => {
        if (!statusChange) return;
        const { exam, next } = statusChange;
        setStatusChange(null);
        setActionExamId(exam.id);
        try {
            await api.put(`/exams/${exam.id}`, { status: STATUS_TO_API[next] });
            queryClient.setQueryData<ManagedExamApi[]>(['exams', 'manage', user?.id], (prev) =>
                (prev ?? []).map((candidate) =>
                    candidate.id === exam.id ? { ...candidate, status: STATUS_TO_API[next] } : candidate,
                ),
            );
            void queryClient.invalidateQueries({ queryKey: ['exams'] });
            void queryClient.invalidateQueries({ queryKey: ['calendar'] });
            toast.success(`Exam moved to ${STATUS_LABEL[next].toLowerCase()}.`);
        } catch (error) {
            console.error('Failed to update exam status', error);
            toast.error('Failed to update exam status. Please try again.');
        } finally {
            setActionExamId(null);
        }
    };

    const userId = user?.id;
    const handleDuplicate = useCallback(async (examId: string) => {
        setActionExamId(examId);
        try {
            const detailResponse = await api.get(`/exams/${examId}?questions=true`);
            const exam = detailResponse.data?.data as ManagedExamApi;
            const questions = exam.questions || [];

            const sectionMap = new Map(
                (exam.sections || [])
                    .map((section) => [section.id, section.title?.trim()])
                    .filter((entry): entry is [string, string] => Boolean(entry[0] && entry[1])),
            );

            const sectionTitles = (exam.sections || [])
                .slice()
                .sort((a, b) => (a.orderNo || 0) - (b.orderNo || 0))
                .map((section) => section.title?.trim())
                .filter((title): title is string => Boolean(title));

            const payload = {
                title: `${exam.title} (Copy)`,
                subject: exam.subject || 'General Education',
                categoryId: exam.categoryCode || null,
                trackIds: exam.tracks?.map((track) => track.id) || [],
                timeLimit: exam.timeLimit || 60,
                feedbackMode: exam.feedbackMode || 'IMMEDIATE',
                isPublished: false,
                sections: sectionTitles.length > 0 ? sectionTitles : undefined,
                questions: questions.map((question) => ({
                    text: question.questionText || 'Untitled question',
                    imageUrl: question.imageUrl || undefined,
                    choices: [
                        question.choiceA || '',
                        question.choiceB || '',
                        question.choiceC || '',
                        question.choiceD || '',
                    ],
                    correctAnswer: (question.correctChoice || 'A').toUpperCase(),
                    explanation: question.rationalization || undefined,
                    section:
                        question.section?.title?.trim() || sectionMap.get(question.sectionId || '') || undefined,
                })),
            };

            const createResponse = await api.post('/exams', payload);
            const created = createResponse.data?.data as ManagedExamApi;
            queryClient.setQueryData<ManagedExamApi[]>(['exams', 'manage', userId], (prev) => [created, ...(prev ?? [])]);
            void queryClient.invalidateQueries({ queryKey: ['exams'] });
            void queryClient.invalidateQueries({ queryKey: ['calendar'] });
            toast.success('Exam duplicated as draft.');
        } catch (error) {
            console.error('Failed to duplicate exam', error);
            toast.error('Failed to duplicate exam. Please try again.');
        } finally {
            setActionExamId(null);
        }
    }, [userId]);

    const handleExportToStudyMaterial = useCallback(async (examId: string) => {
        setActionExamId(examId);
        try {
            const response = await api.post(`/exams/${examId}/export-to-deck`);
            void queryClient.invalidateQueries({ queryKey: ['decks'] });
            const deck = response.data?.data as { title?: string } | undefined;
            toast.success(
                deck?.title
                    ? `Exported to study materials as "${deck.title}".`
                    : 'Mock exam exported to study materials.',
            );
        } catch (error) {
            console.error('Failed to export exam to study materials', error);
            toast.error(
                (isAxiosError<{ message?: string }>(error) && error.response?.data?.message)
                    || 'Failed to export exam to study materials. Please try again.',
            );
        } finally {
            setActionExamId(null);
        }
    }, []);

    const renderStatusCell = useCallback(
        (exam: Exam) => {
            const pill = <StatusPill tone={STATUS_TONE[exam.status]} label={STATUS_LABEL[exam.status]} />;
            if (!canManageExam(exam)) return pill;

            const transitions = (Object.keys(STATUS_LABEL) as Exam['status'][]).filter(
                (status) => status !== exam.status,
            );

            return (
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <button
                            type="button"
                            disabled={actionExamId === exam.id}
                            aria-label={`Change status of ${exam.title}. Currently ${STATUS_LABEL[exam.status]}`}
                            className="inline-flex items-center gap-1 rounded-md transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-1 disabled:opacity-50"
                        >
                            {pill}
                            <ChevronDown size={11} className="text-slate-400" aria-hidden="true" />
                        </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start" className="w-44 rounded-lg">
                        {transitions.map((status) => (
                            <DropdownMenuItem
                                key={status}
                                onClick={() => setStatusChange({ exam, next: status })}
                                className="gap-2 py-2 text-[12px] font-semibold"
                            >
                                Move to {STATUS_LABEL[status].toLowerCase()}
                            </DropdownMenuItem>
                        ))}
                    </DropdownMenuContent>
                </DropdownMenu>
            );
        },
        [actionExamId, canManageExam],
    );

    const renderRowActions = useCallback(
        (exam: Exam) => {
            const manageable = canManageExam(exam);
            const editable = canEditExam(exam);

            return (
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 rounded-lg text-slate-400 hover:text-slate-700"
                            aria-label={`Actions for ${exam.title}`}
                            disabled={actionExamId === exam.id}
                        >
                            <MoreHorizontal size={15} aria-hidden="true" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-52 rounded-lg">
                        <DropdownMenuItem asChild className="cursor-pointer gap-2 py-2 text-[12px] font-semibold">
                            <Link to={`/manage-exams/${exam.id}/view`}>
                                <Eye size={13} aria-hidden="true" /> View details
                            </Link>
                        </DropdownMenuItem>
                        {editable && (
                            <DropdownMenuItem asChild className="cursor-pointer gap-2 py-2 text-[12px] font-semibold">
                                <Link to={`/manage-exams/${exam.id}/edit`}>
                                    <Edit size={13} aria-hidden="true" /> Edit exam
                                </Link>
                            </DropdownMenuItem>
                        )}
                        {manageable && (
                            <>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                    className="gap-2 py-2 text-[12px] font-semibold"
                                    onClick={() => handleDuplicate(exam.id)}
                                >
                                    <Copy size={13} aria-hidden="true" /> Duplicate
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                    className="gap-2 py-2 text-[12px] font-semibold"
                                    onClick={() => handleExportToStudyMaterial(exam.id)}
                                >
                                    <BookOpen size={13} aria-hidden="true" /> Export as study material
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                    className="gap-2 py-2 text-[12px] font-semibold text-red-600 focus:bg-red-50 focus:text-red-600"
                                    onClick={() => setExamToDelete(exam)}
                                >
                                    <Trash2 size={13} aria-hidden="true" /> Delete
                                </DropdownMenuItem>
                            </>
                        )}
                    </DropdownMenuContent>
                </DropdownMenu>
            );
        },
        [actionExamId, canEditExam, canManageExam, handleDuplicate, handleExportToStudyMaterial],
    );

    const columns = useMemo<ResourceColumn<Exam>[]>(
        () => [
            {
                id: 'title',
                header: 'Title',
                primary: true,
                sortable: true,
                sortValue: (exam) => exam.title,
                className: 'min-w-[260px]',
                cell: (exam) => (
                    <div className="min-w-0">
                            <Link
                                to={`/manage-exams/${exam.id}/view`}
                                className="block truncate font-semibold text-slate-900 transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-1"
                            >
                                {exam.title}
                            </Link>
                            <p className="mt-0.5 truncate text-[12px] text-slate-400">
                                {exam.tracks.length > 0
                                    ? exam.tracks.map((track) => track.name).join(', ')
                                    : exam.program || 'All programs'}
                            </p>
                    </div>
                ),
            },
            {
                id: 'status',
                header: 'Status',
                status: true,
                sortable: true,
                sortValue: (exam) => exam.status,
                className: 'w-[130px]',
                cell: renderStatusCell,
            },
            {
                id: 'author',
                header: 'Author',
                sortable: true,
                sortValue: (exam) => getDisplayAuthorName(exam),
                className: 'w-[180px]',
                cell: (exam) => (
                    <div className="flex min-w-0 items-center gap-2">
                        <Avatar className="h-6 w-6 shrink-0">
                            <AvatarImage src={exam.authorAvatar ?? undefined} alt="" />
                            <AvatarFallback className="text-[11px] font-semibold">
                                {getDisplayAuthorName(exam).slice(0, 1).toUpperCase()}
                            </AvatarFallback>
                        </Avatar>
                        <span className="block truncate">{getDisplayAuthorName(exam)}</span>
                    </div>
                ),
            },
            {
                id: 'category',
                header: 'Category',
                sortable: true,
                stacked: true,
                sortValue: (exam) => exam.category,
                className: 'w-[150px]',
                cell: (exam) => <span className="block truncate">{exam.category}</span>,
            },
            {
                id: 'items',
                header: 'Items',
                sortable: true,
                stacked: true,
                sortValue: (exam) => exam.questionCount,
                className: 'w-[80px] tabular-nums',
                cell: (exam) => exam.questionCount,
                stackedCell: (exam) => `${exam.questionCount} items`,
            },
            {
                id: 'duration',
                header: 'Time',
                sortable: true,
                stacked: true,
                sortValue: (exam) => exam.duration,
                className: 'w-[80px] whitespace-nowrap',
                cell: (exam) => formatDurationMinutes(exam.duration),
            },
            {
                id: 'openDate',
                header: 'Opens',
                sortable: true,
                stacked: true,
                sortValue: (exam) => new Date(exam.openDate || 0).getTime(),
                className: 'w-[130px] whitespace-nowrap',
                cell: (exam) => (
                    <span>{formatShortDate(exam.openDate)}</span>
                ),
                stackedCell: (exam) => (exam.openDate ? `opens ${formatShortDate(exam.openDate)}` : 'no open date'),
            },
            {
                id: 'deadline',
                header: 'Closes',
                sortable: true,
                stacked: true,
                sortValue: (exam) => new Date(exam.deadline || 0).getTime(),
                className: 'w-[130px] whitespace-nowrap',
                cell: (exam) => (
                    <span>{formatShortDate(exam.deadline)}</span>
                ),
                stackedCell: (exam) => (exam.deadline ? `closes ${formatShortDate(exam.deadline)}` : 'no close date'),
            },
        ],
        [getDisplayAuthorName, renderStatusCell],
    );

    const renderExamCard = useCallback(
        (exam: Exam) => (
            <Card className="h-full w-full rounded-xl border-slate-200 bg-white shadow-none transition-colors hover:border-primary/30">
                <CardContent className="flex h-full flex-col gap-2 p-3">
                    <div className="flex items-start justify-between gap-2">
                        {renderStatusCell(exam)}
                        {renderRowActions(exam)}
                    </div>
                    <div className="min-w-0">
                        <Link
                            to={`/manage-exams/${exam.id}/view`}
                            className="line-clamp-2 text-[13px] font-semibold text-slate-900 transition-colors hover:text-primary"
                        >
                            {exam.title}
                        </Link>
                        <p className="mt-0.5 truncate text-[12px] text-slate-400">
                            {getDisplayAuthorName(exam)} ·{' '}
                            {exam.tracks.length > 0
                                ? exam.tracks.map((track) => track.name).join(', ')
                                : exam.program || 'All programs'}
                        </p>
                    </div>
                    <dl className="mt-auto grid grid-cols-2 gap-x-3 gap-y-1 border-t border-slate-100 pt-2 text-[12px]">
                        <div className="flex justify-between gap-2">
                            <dt className="text-slate-400">Items</dt>
                            <dd className="font-semibold text-slate-700 tabular-nums">{exam.questionCount}</dd>
                        </div>
                        <div className="flex justify-between gap-2">
                            <dt className="text-slate-400">Time</dt>
                            <dd className="font-semibold text-slate-700">{formatDurationMinutes(exam.duration)}</dd>
                        </div>
                        <div className="flex justify-between gap-2">
                            <dt className="text-slate-400">Opens</dt>
                            <dd className="font-semibold text-slate-700">{formatShortDate(exam.openDate)}</dd>
                        </div>
                        <div className="flex justify-between gap-2">
                            <dt className="text-slate-400">Closes</dt>
                            <dd className="font-semibold text-slate-700">{formatShortDate(exam.deadline)}</dd>
                        </div>
                    </dl>
                </CardContent>
            </Card>
        ),
        [getDisplayAuthorName, renderRowActions, renderStatusCell],
    );

    const createAction = (
        <Button asChild className="h-8 gap-1.5 rounded-lg bg-primary px-3 text-[12px] font-semibold text-white hover:bg-primary/90">
            <Link to="/manage-exams/create">
                <Plus size={13} aria-hidden="true" /> Create exam
            </Link>
        </Button>
    );

    const tableState = loading ? 'loading' : loadError ? 'error' : 'ready';

    return (
        <div className="flex flex-col gap-3 pb-6 font-lexend">
            <ManageToolbar
                title="Exam library"
                description="Manage and organise all LET preparation exams."
                search={search}
                onSearchChange={setSearch}
                searchPlaceholder="Search exams…"
                searchLabel="Search exams"
                segments={segments}
                segmentValue={ownershipFilter}
                onSegmentChange={(value) => setOwnershipFilter(value as typeof ownershipFilter)}
                segmentLabel="Filter by owner"
                filterPopoverTitle="Filter exams"
                popoverFilters={
                    <>
                        <CheckboxFilterGroup label="Status" options={Object.values(STATUS_LABEL)} value={statusFilters.map((status) => STATUS_LABEL[status])} onValueChange={(labels) => setStatusFilters((Object.entries(STATUS_LABEL) as Array<[Exam['status'], string]>).filter(([, label]) => labels.includes(label)).map(([status]) => status))} />
                        <CheckboxFilterGroup label="Category" options={categoryOptions} value={categoryFilters} onValueChange={setCategoryFilters} />
                        <CheckboxFilterGroup label="Visible to" options={["All programs (public)", ...programOptions.tracked.map((track) => track.name), ...programOptions.legacy.map((program) => resolveProgramLabel(program, trackOptions))]} value={programFilters.map(programLabelFor)} onValueChange={(labels) => setProgramFilters(labels.map((label) => label === 'All programs (public)' ? ALL_PROGRAMS_FILTER : programOptions.tracked.find((track) => track.name === label)?.id || `${LEGACY_PROGRAM_PREFIX}${programOptions.legacy.find((program) => resolveProgramLabel(program, trackOptions) === label) || label}`))} />
                        <CheckboxFilterGroup label="Author" options={authorOptions} value={authorFilters} onValueChange={setAuthorFilters} />
                        <CheckboxFilterGroup label="Deadline" options={['With deadline', 'Without deadline']} value={deadlineFilters.map((value) => value === 'with-deadline' ? 'With deadline' : 'Without deadline')} onValueChange={(labels) => setDeadlineFilters(labels.map((label) => label === 'With deadline' ? 'with-deadline' : 'without-deadline'))} />
                        <CheckboxFilterGroup label="Date published" options={['Last 7 days', 'Last 30 days']} value={publishedFilters.map((value) => value === 'last_7_days' ? 'Last 7 days' : 'Last 30 days')} onValueChange={(labels) => setPublishedFilters(labels.map((label) => label === 'Last 7 days' ? 'last_7_days' : 'last_30_days'))} />
                    </>
                }
                activeFilterCount={chips.length}
                chips={chips}
                onClearAll={clearAllFilters}
                view={view}
                onViewChange={setView}
                createAction={createAction}
            />

            {view === 'table' ? (
                <ResourceTable
                    rows={visibleExams}
                    columns={columns}
                    getRowId={(exam) => exam.id}
                    caption="Mock exams you manage"
                    state={tableState}
                    error={loadError}
                    onRetry={() => void examsQuery.refetch()}
                    filtersActive={chips.length > 0 || ownershipFilter !== 'all'}
                    onClearFilters={clearAllFilters}
                    emptyTitle="No exams yet"
                    emptyDescription="Create your first mock exam to get started."
                    emptyAction={createAction}
                    rowActions={renderRowActions}
                    resetKey={`${search}|${statusFilters.join(',')}|${categoryFilters.join(',')}|${programFilters.join(',')}|${authorFilters.join(',')}|${deadlineFilters.join(',')}|${publishedFilters.join(',')}|${ownershipFilter}`}
                />
            ) : (
                <ResourceGrid
                    rows={visibleExams}
                    getRowId={(exam) => exam.id}
                    renderCard={renderExamCard}
                    caption="Mock exams you manage"
                    state={tableState}
                    error={loadError}
                    onRetry={() => void examsQuery.refetch()}
                    filtersActive={chips.length > 0 || ownershipFilter !== 'all'}
                    onClearFilters={clearAllFilters}
                    emptyTitle="No exams yet"
                    emptyDescription="Create your first mock exam to get started."
                    emptyAction={createAction}
                />
            )}

            <ConfirmDialog
                open={examToDelete !== null}
                onOpenChange={(open) => {
                    if (!open) setExamToDelete(null);
                }}
                title="Delete exam?"
                description={`Delete "${examToDelete?.title ?? ''}"? This cannot be undone and all student results will be lost.`}
                confirmLabel="Yes, delete"
                variant="destructive"
                onConfirm={handleDelete}
            />

            <ConfirmDialog
                open={statusChange !== null}
                onOpenChange={(open) => {
                    if (!open) setStatusChange(null);
                }}
                title={statusChange ? `Move to ${STATUS_LABEL[statusChange.next].toLowerCase()}?` : ''}
                description={statusChange ? STATUS_CONSEQUENCE[statusChange.next] : ''}
                confirmLabel={statusChange ? `Move to ${STATUS_LABEL[statusChange.next].toLowerCase()}` : 'Confirm'}
                variant={
                    statusChange && (statusChange.next === 'closed' || statusChange.next === 'archived')
                        ? 'destructive'
                        : 'default'
                }
                onConfirm={handleConfirmStatusChange}
            />
        </div>
    );
};

export default ManageExamsPage;
