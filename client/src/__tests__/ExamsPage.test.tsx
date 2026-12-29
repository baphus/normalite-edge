import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ExamsPage from '@/pages/ExamsPage';
import api from '@/lib/axios';
import type { ReactNode } from 'react';

vi.mock('@/lib/axios', () => ({
    default: {
        get: vi.fn(),
        post: vi.fn(),
    },
}));

vi.mock('@/hooks/useCurrentTime', () => ({
    useCurrentTime: () => Date.parse('2026-01-01T12:00:00Z'),
}));

vi.mock('@/contexts/AuthContext', () => ({
    useAuth: () => ({
        user: { id: 'user-1', name: 'Test Learner', email: 'learner@cnu.edu.ph', role: 'REVIEWEE' },
    }),
}));

const renderPage = () => {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    return render(
        <QueryClientProvider client={queryClient}>
            <MemoryRouter>{renderPageShell()}</MemoryRouter>
        </QueryClientProvider>,
    );
};

const renderPageShell = (): ReactNode => <ExamsPage />;

const baseExam = {
    id: 'e1',
    title: 'LET General Education Mock 1',
    category: 'General Education',
    subject: 'General Education',
    questionCount: 50,
    duration: 60,
    status: 'LIVE',
    isAvailable: true,
    allowRetakes: false,
    feedbackMode: 'IMMEDIATE',
};

beforeEach(() => {
    vi.mocked(api.get).mockReset();
    vi.mocked(api.get).mockResolvedValue({
        data: {
            data: {
                items: [baseExam],
                meta: { total: 1, page: 1, limit: 100 },
            },
        },
    });
});

describe('ExamsPage', () => {
    it('renders the page title and an open exam card', async () => {
        renderPage();

        expect(screen.getByRole('status')).toHaveTextContent('Loading exams…');
        expect(await screen.findByText('Mock exams')).toBeInTheDocument();
        expect(await screen.findByText('LET General Education Mock 1')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /take exam/i })).toBeInTheDocument();
    });

    it('shows remaining hours for a deadline inside 24 hours', async () => {
        vi.mocked(api.get).mockResolvedValue({
            data: {
                data: {
                    items: [{ ...baseExam, deadline: '2026-01-01T14:00:00Z' }],
                    meta: { total: 1, page: 1, limit: 100 },
                },
            },
        });

        renderPage();

        expect(await screen.findByText('Ends in 2 hours')).toBeInTheDocument();
    });

    it('filters exams by search and clears the query', async () => {
        renderPage();

        expect(await screen.findByText('LET General Education Mock 1')).toBeInTheDocument();
        fireEvent.change(screen.getByRole('textbox', { name: 'Search exams' }), {
            target: { value: 'nursing' },
        });
        expect(screen.getByText('No exams match your search')).toBeInTheDocument();

        fireEvent.click(screen.getByRole('button', { name: 'Clear search' }));
        expect(screen.getByText('LET General Education Mock 1')).toBeInTheDocument();
    });

    it('shows the empty state when there are no exams', async () => {
        vi.mocked(api.get).mockResolvedValue({
            data: { data: { items: [], meta: { total: 0, page: 1, limit: 100 } } },
        });

        renderPage();

        expect(await screen.findByText('No exams assigned yet')).toBeInTheDocument();
    });

    it('shows an error state when exams fail to load', async () => {
        vi.mocked(api.get).mockRejectedValue(new Error('network down'));

        renderPage();

        expect(await screen.findByText('Could not load exams')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
    });
});
