import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import StudyHubPage from '@/pages/StudyHubPage';
import api from '@/lib/axios';

vi.mock('@/lib/axios', () => ({
    default: {
        get: vi.fn(),
        post: vi.fn(),
    },
}));

vi.mock('@/contexts/AuthContext', () => ({
    useAuth: () => ({
        user: { id: 'user-1', name: 'Test Learner', email: 'learner@cnu.edu.ph', role: 'REVIEWEE' },
    }),
}));

vi.mock('@/contexts/StreakContext', () => ({
    useStreakContext: () => ({ streakCount: 3 }),
}));

const renderPage = () => {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    return render(
        <QueryClientProvider client={queryClient}>
            <MemoryRouter>
                <StudyHubPage />
            </MemoryRouter>
        </QueryClientProvider>,
    );
};

const deck = {
    id: 'deck-1',
    title: 'Foundations of Education',
    description: 'Core theories and thinkers',
    category: 'General Education',
    totalItems: 24,
};

beforeEach(() => {
    vi.mocked(api.get).mockReset();
    vi.mocked(api.get).mockResolvedValue({
        data: { data: { items: [deck], meta: { total: 1, page: 1, limit: 100 } } },
    });
});

describe('StudyHubPage', () => {
    it('shows the deck grid and a stats strip', async () => {
        renderPage();

        expect(screen.getByRole('status')).toHaveTextContent('Loading study decks…');
        expect(await screen.findByText('Foundations of Education')).toBeInTheDocument();
        expect(screen.getByRole('heading', { name: 'Study' })).toBeInTheDocument();
        expect(screen.getByText('24 cards')).toBeInTheDocument();
        expect(screen.getByText('Decks')).toBeInTheDocument();
        expect(screen.getByText('Cards')).toBeInTheDocument();
        expect(screen.getByText('Day streak')).toBeInTheDocument();
    });

    it('names the filters button for mobile and renders the category as a tone badge', async () => {
        renderPage();

        expect(await screen.findByText('Foundations of Education')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Filters' })).toHaveAttribute(
            'aria-label',
            'Filters',
        );
        const category = screen.getByText('General Education');
        expect(category).not.toHaveAttribute('style');
        expect(category.className).toContain('border-blue-200');
    });

    it('filters decks by search and clears a no-match state', async () => {
        renderPage();

        expect(await screen.findByText('Foundations of Education')).toBeInTheDocument();
        fireEvent.change(screen.getByRole('textbox', { name: 'Search study decks' }), {
            target: { value: 'nursing' },
        });
        expect(screen.getByText('No decks match your filters')).toBeInTheDocument();

        fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }));
        expect(screen.getByText('Foundations of Education')).toBeInTheDocument();
    });

    it('shows the empty state when there are no decks', async () => {
        vi.mocked(api.get).mockResolvedValue({
            data: { data: { items: [], meta: { total: 0, page: 1, limit: 100 } } },
        });

        renderPage();

        expect(await screen.findByText('No decks yet')).toBeInTheDocument();
    });

    it('shows an error state when decks fail to load', async () => {
        vi.mocked(api.get).mockRejectedValue(new Error('network down'));

        renderPage();

        expect(await screen.findByText('Could not load study decks')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
    });
});
