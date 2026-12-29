import React, { useCallback, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
    ArrowRight,
    BookOpen,
    Flame,
    Layers,
    Search,
    SlidersHorizontal,
    Sparkles,
    X,
} from 'lucide-react';
import api from '@/lib/axios';
import { useAuth } from '@/contexts/AuthContext';
import { useStreakContext } from '@/contexts/StreakContext';
import { fetchAllPages } from '@/lib/fetchAllPages';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { type ActiveFilterChip, FilterField } from '@/components/manage/ManageToolbar';
import { categoryToneClasses } from '@/lib/categoryTone';
import { cn } from '@/lib/utils';

interface StudyDeck {
    id: string;
    title: string;
    description: string;
    category: string;
    cardCount: number;
}

interface DeckResponse {
    id: string;
    title: string;
    description?: string | null;
    subject?: string | null;
    category?: string | null;
    totalItems?: number;
    questions?: unknown[];
}

const toStudyDeck = (deck: DeckResponse): StudyDeck => ({
    id: deck.id,
    title: deck.title,
    description: deck.description || '',
    category: deck.category || 'No category',
    cardCount: deck.totalItems ?? deck.questions?.length ?? 0,
});

const NO_DECKS: StudyDeck[] = [];

/* -------------------------------------------------------------------------- */
/*  Small pieces                                                              */
/* -------------------------------------------------------------------------- */

const cardShell =
    'rounded-[20px] border border-flow-border bg-white shadow-none transition-colors';

const DeckCard: React.FC<{ deck: StudyDeck }> = ({ deck }) => (
    <Link
        to={`/study/${deck.id}/view`}
        className={cn(
            cardShell,
            'press group flex h-full min-h-[168px] flex-col p-3.5 hover:border-primary/30 hover:shadow-[0_14px_26px_-20px_rgba(90,16,16,0.45)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2',
        )}
    >
        <div className="flex items-center gap-1.5">
            <span
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[9px] bg-[#F1E4DA] text-primary"
                aria-hidden="true"
            >
                <Layers className="h-3.5 w-3.5" />
            </span>
            <span
                className={cn(
                    'min-w-0 truncate rounded-full border px-2 py-0.5 text-[11px] font-semibold uppercase tracking-[0.06em]',
                    categoryToneClasses(deck.category),
                )}
                title={deck.category}
            >
                {deck.category}
            </span>
        </div>

        <h3
            className="mt-2 line-clamp-2 font-serif text-[15px] font-semibold leading-[1.2] tracking-[-0.01em] text-flow-ink"
            title={deck.title}
        >
            {deck.title}
        </h3>

        {deck.description && (
            <p
                className="mt-1 line-clamp-2 text-[12px] leading-snug text-flow-muted"
                title={deck.description}
            >
                {deck.description}
            </p>
        )}

        <div className="mt-auto flex items-center justify-between gap-2 pt-3">
            <span className="text-[12px] tabular-nums text-flow-muted">
                {deck.cardCount} card{deck.cardCount !== 1 ? 's' : ''}
            </span>
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#FBF0DC] text-primary transition-transform duration-150 group-hover:translate-x-0.5">
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
        </div>
    </Link>
);

const DeckSkeleton = () => (
    <>
        <span role="status" className="sr-only">
            Loading study decks…
        </span>
        <div aria-hidden="true" className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="animate-pulse rounded-[20px] border border-flow-border bg-white p-3.5">
                    <div className="flex items-center gap-1.5">
                        <div className="h-7 w-7 rounded-[9px] bg-[#EFE4D8]" />
                        <div className="h-2.5 w-20 rounded-full bg-[#EFE4D8]" />
                    </div>
                    <div className="mt-3 h-3.5 w-3/4 rounded-full bg-[#EFE4D8]" />
                    <div className="mt-2 h-2.5 w-1/2 rounded-full bg-[#F4EDE4]" />
                    <div className="mt-5 h-2.5 w-16 rounded-full bg-[#EFE4D8]" />
                </div>
            ))}
        </div>
    </>
);

/* -------------------------------------------------------------------------- */
/*  Main page                                                                 */
/* -------------------------------------------------------------------------- */

const StudyHubPage: React.FC = () => {
    const { user } = useAuth();
    const { streakCount } = useStreakContext();
    const [search, setSearch] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('all');

    // A single `limit=100` request silently dropped everything past the first
    // page. The server scopes reviewees to their own track, so the walked set
    // is already narrow. Keyed by user so an account switch starts clean.
    const decksQuery = useQuery({
        queryKey: ['decks', 'list', user?.id],
        enabled: Boolean(user?.id),
        staleTime: 60_000,
        queryFn: async () => {
            const { items } = await fetchAllPages<DeckResponse>((page, limit) =>
                api.get('/decks', { params: { page, limit } }),
            );
            return items.map(toStudyDeck);
        },
    });

    const decks = decksQuery.data ?? NO_DECKS;

    const loadState: 'loading' | 'error' | 'ready' = decksQuery.isPending
        ? 'loading'
        : decksQuery.isError && !decksQuery.data
          ? 'error'
          : 'ready';

    const categoryOptions = useMemo(
        () =>
            Array.from(new Set(decks.map((deck) => deck.category).filter(Boolean))).sort((a, b) =>
                a.localeCompare(b),
            ),
        [decks],
    );

    const visibleDecks = useMemo(() => {
        const term = search.trim().toLowerCase();
        return decks.filter((deck) => {
            const matchesSearch =
                !term ||
                deck.title.toLowerCase().includes(term) ||
                deck.description.toLowerCase().includes(term);
            const matchesCategory = categoryFilter === 'all' || deck.category === categoryFilter;
            return matchesSearch && matchesCategory;
        });
    }, [decks, search, categoryFilter]);

    const clearAllFilters = useCallback(() => {
        setSearch('');
        setCategoryFilter('all');
    }, []);

    const chips = useMemo(() => {
        const next: ActiveFilterChip[] = [];
        if (search.trim().length > 0) {
            next.push({ id: 'search', label: `Search: ${search.trim()}`, onClear: () => setSearch('') });
        }
        if (categoryFilter !== 'all') {
            next.push({
                id: 'category',
                label: `Category: ${categoryFilter}`,
                onClear: () => setCategoryFilter('all'),
            });
        }
        return next;
    }, [search, categoryFilter]);

    const activeFilterCount = chips.length;
    const totalCards = decks.reduce((sum, deck) => sum + deck.cardCount, 0);
    const categoryCount = categoryOptions.length;

    return (
        <div className="flex flex-col gap-4 pb-6 font-lexend">
            <header>
                <h1 className="font-serif text-[22px] font-semibold leading-[1.1] tracking-[-0.02em] text-flow-ink">
                    Study
                </h1>
                <p className="mt-1 text-xs text-flow-muted">
                    Flashcard decks and study sets matched to your track.
                </p>
            </header>

            {/* Stats strip — only once there is something to count. */}
            {loadState === 'ready' && decks.length > 0 && (
                <div className="grid grid-cols-3 gap-2">
                    <div className={cn(cardShell, 'p-3')}>
                        <span className="inline-flex h-6 w-6 items-center justify-center rounded-[8px] bg-[#F1E4DA] text-primary">
                            <Layers className="h-3 w-3" aria-hidden="true" />
                        </span>
                        <p className="mt-2 font-serif text-[19px] font-semibold leading-none tabular-nums text-flow-ink">
                            {decks.length}
                        </p>
                        <p className="mt-1 text-[11px] text-flow-muted">Decks</p>
                    </div>
                    <div className={cn(cardShell, 'p-3')}>
                        <span className="inline-flex h-6 w-6 items-center justify-center rounded-[8px] bg-flow-gold-soft text-primary">
                            <BookOpen className="h-3 w-3" aria-hidden="true" />
                        </span>
                        <p className="mt-2 font-serif text-[19px] font-semibold leading-none tabular-nums text-flow-ink">
                            {totalCards}
                        </p>
                        <p className="mt-1 text-[11px] text-flow-muted">Cards</p>
                    </div>
                    <div className={cn(cardShell, 'p-3')}>
                        <span className="inline-flex h-6 w-6 items-center justify-center rounded-[8px] bg-[#FBF0DC] text-primary">
                            <Flame className="h-3 w-3" aria-hidden="true" />
                        </span>
                        <p className="mt-2 font-serif text-[19px] font-semibold leading-none tabular-nums text-flow-ink">
                            {streakCount}
                        </p>
                        <p className="mt-1 text-[11px] text-flow-muted">Day streak</p>
                    </div>
                </div>
            )}

            {/* Search + filters */}
            <div className="flex items-center gap-2">
                <div className="relative min-w-0 flex-1">
                    <Search
                        size={16}
                        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-flow-muted"
                        aria-hidden="true"
                    />
                    <input
                        type="text"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Search decks or topics…"
                        aria-label="Search study decks"
                        className="h-11 w-full rounded-full border border-flow-border bg-white pl-10 pr-9 text-base text-flow-ink outline-none transition-colors placeholder:text-flow-muted focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 sm:text-[13px]"
                    />
                    {search && (
                        <button
                            type="button"
                            onClick={() => setSearch('')}
                            aria-label="Clear search"
                            className="absolute right-2 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-flow-muted transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                        >
                            <X className="h-4 w-4" aria-hidden="true" />
                        </button>
                    )}
                </div>

                <Popover>
                    <PopoverTrigger asChild>
                        <Button
                            variant="outline"
                            aria-label={
                                activeFilterCount > 0 ? `Filters, ${activeFilterCount} active` : 'Filters'
                            }
                            className={cn(
                                'press h-11 shrink-0 gap-1.5 rounded-full border-flow-border bg-white px-4 text-[12.5px] font-semibold text-flow-ink',
                                activeFilterCount > 0 && 'border-primary/30 text-primary',
                            )}
                        >
                            <SlidersHorizontal size={14} aria-hidden="true" />
                            <span className="hidden sm:inline">Filters</span>
                            {activeFilterCount > 0 && (
                                <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-primary/10 px-1 text-[11px] font-semibold text-primary">
                                    {activeFilterCount}
                                </span>
                            )}
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent align="end" className="w-[min(20rem,calc(100vw_-_2rem))] rounded-[20px] border-flow-border p-3">
                        <div className="space-y-3">
                            <FilterField label="Category">
                                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                                    <SelectTrigger
                                        className="h-10 w-full rounded-full border-flow-border bg-white text-[12.5px]"
                                        aria-label="Filter by category"
                                    >
                                        <SelectValue placeholder="All categories" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all" className="text-[12.5px]">
                                            All categories
                                        </SelectItem>
                                        {categoryOptions.map((category) => (
                                            <SelectItem
                                                key={category}
                                                value={category}
                                                className="text-[12.5px]"
                                            >
                                                {category}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </FilterField>
                            {categoryCount > 0 && (
                                <p className="px-1 text-[11px] text-flow-muted">
                                    {categoryCount} {categoryCount === 1 ? 'category' : 'categories'} across{' '}
                                    {decks.length} {decks.length === 1 ? 'deck' : 'decks'}
                                </p>
                            )}
                        </div>
                    </PopoverContent>
                </Popover>
            </div>

            {chips.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                    {chips.map((chip) => (
                        <span
                            key={chip.id}
                            className="inline-flex items-center gap-1 rounded-full border border-flow-border bg-white py-0.5 pl-2.5 pr-1 text-[12px] text-flow-ink"
                        >
                            {chip.label}
                            <button
                                type="button"
                                onClick={chip.onClear}
                                aria-label={`Remove filter: ${chip.label}`}
                                className="inline-flex h-6 w-6 items-center justify-center rounded-full text-flow-muted transition-colors hover:bg-[#F1E4DA] hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                            >
                                <X size={12} aria-hidden="true" />
                            </button>
                        </span>
                    ))}
                    <button
                        type="button"
                        onClick={clearAllFilters}
                        className="inline-flex h-6 items-center rounded-full px-2 text-[12px] font-semibold text-primary transition-colors hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    >
                        Clear all
                    </button>
                </div>
            )}

            {loadState === 'loading' && <DeckSkeleton />}

            {loadState === 'error' && (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                    <p className="text-[15px] font-semibold text-flow-ink">Could not load study decks</p>
                    <p className="mt-1 text-xs text-flow-muted">Check your connection and try again.</p>
                    <button
                        type="button"
                        onClick={() => void decksQuery.refetch()}
                        className="press mt-3 inline-flex h-9 items-center justify-center rounded-full border border-flow-border bg-white px-4 text-[12.5px] font-semibold text-flow-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                    >
                        Try again
                    </button>
                </div>
            )}

            {loadState === 'ready' && visibleDecks.length === 0 && (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                    <span className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#F1E4DA] text-primary">
                        {activeFilterCount > 0 ? (
                            <Search className="h-5 w-5" aria-hidden="true" />
                        ) : (
                            <Sparkles className="h-5 w-5" aria-hidden="true" />
                        )}
                    </span>
                    <p className="text-[15px] font-semibold text-flow-ink">
                        {activeFilterCount > 0 ? 'No decks match your filters' : 'No decks yet'}
                    </p>
                    <p className="mt-1 max-w-[260px] text-xs text-flow-muted">
                        {activeFilterCount > 0
                            ? 'Try a different search or clear the filters.'
                            : 'Study decks for your program will appear here once published.'}
                    </p>
                    {activeFilterCount > 0 && (
                        <button
                            type="button"
                            onClick={clearAllFilters}
                            className="press mt-3 inline-flex h-9 items-center justify-center rounded-full border border-flow-border bg-white px-4 text-[12.5px] font-semibold text-flow-ink"
                        >
                            Clear filters
                        </button>
                    )}
                </div>
            )}

            {loadState === 'ready' && visibleDecks.length > 0 && (
                <ul
                    className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3"
                    aria-label="Study decks available to you"
                >
                    {visibleDecks.map((deck) => (
                        <li key={deck.id} className="flex">
                            <DeckCard deck={deck} />
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
};

export default StudyHubPage;
