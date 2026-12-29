import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import api from '@/lib/axios';
import RevieweeMaterialViewPage from '@/pages/RevieweeMaterialViewPage';
import { MotionProvider } from '@/providers/MotionProvider';

vi.mock('@/lib/axios', () => ({
    default: {
        get: vi.fn(),
        post: vi.fn(),
        patch: vi.fn(),
    },
}));

vi.mock('@/contexts/AuthContext', () => ({
    useAuth: () => ({
        user: {
            id: 'user-1',
            name: 'Test Learner',
            email: 'learner@cnu.edu.ph',
            role: 'REVIEWEE' as const,
        },
    }),
}));

const mockCacheDeck = vi.fn().mockResolvedValue(undefined);
vi.mock('@/hooks/useDeckCache', () => ({
    useDeckCache: () => ({
        cachedDeck: null,
        cacheDeck: mockCacheDeck,
        isOffline: false,
    }),
}));

const MOCK_DECK = {
    id: 'deck-1',
    title: 'Gen Ed Set A',
    description: 'Core concepts for the LET.',
    category: 'General Education',
    visibility: 'PUBLISHED',
    createdAt: '2026-07-01T00:00:00Z',
    tracks: [{ id: 'track-1', name: 'BSED' }],
    creator: { id: 'admin-1', name: 'Admin User' },
    questions: [
        {
            id: 'q-1',
            orderNo: 1,
            questionText: 'What is 2 + 2?',
            choiceA: '3',
            choiceB: '4',
            choiceC: '5',
            choiceD: '6',
            correctChoice: 'B',
            rationalization: 'Basic arithmetic.',
        },
    ],
};

const renderPage = () =>
    render(
        <MotionProvider>
            <MemoryRouter initialEntries={['/study/deck-1/view']}>
                <Routes>
                    <Route path="/study/:id/view" element={<RevieweeMaterialViewPage />} />
                </Routes>
            </MemoryRouter>
        </MotionProvider>,
    );

beforeEach(() => {
    vi.mocked(api.get).mockReset();
    vi.mocked(api.get).mockResolvedValue({ data: { data: MOCK_DECK } });
    mockCacheDeck.mockReset();
    mockCacheDeck.mockResolvedValue(undefined);
});

describe('RevieweeMaterialViewPage', () => {
    it('shows a loading skeleton while the deck is being fetched', async () => {
        renderPage();

        // Loading skeleton is visible synchronously before the promise chain drains
        expect(screen.getByRole('status')).toHaveTextContent('Loading material…');

        // Once the fetch resolves (via the default beforeEach mock), the heading appears
        const heading = await screen.findByRole('heading', { level: 1 });
        expect(heading).toHaveTextContent('Gen Ed Set A');
    });

    it('renders the material header and facts from a loaded deck', async () => {
        renderPage();

        const heading = await screen.findByRole('heading', { level: 1 });
        expect(heading).toHaveTextContent('Gen Ed Set A');
        expect(screen.getByText(/1 card/)).toBeInTheDocument();
        expect(screen.getByText('Core concepts for the LET.')).toBeInTheDocument();
    });

    it('shows an empty state when the deck has no questions', async () => {
        vi.mocked(api.get).mockResolvedValue({
            data: { data: { ...MOCK_DECK, questions: [] } },
        });

        renderPage();

        expect(await screen.findByText('No questions yet')).toBeInTheDocument();
        const studyButton = screen.getByRole('button', { name: /study/i });
        expect(studyButton).toBeDisabled();
    });

    it('renders a question with its correct answer and rationalization', async () => {
        renderPage();

        const list = await screen.findByRole('region', { name: 'Questions' });
        expect(within(list).getByText('What is 2 + 2?')).toBeInTheDocument();
        expect(within(list).getByText('B. 4')).toBeInTheDocument();
        expect(within(list).getByText('Basic arithmetic.')).toBeInTheDocument();
    });

    it('hides and restores every answer from the sticky pill toggle', async () => {
        renderPage();

        const list = await screen.findByRole('region', { name: 'Questions' });
        const toggle = screen.getByRole('button', { name: 'Hide answers' });
        expect(toggle).toHaveAttribute('aria-pressed', 'false');
        fireEvent.click(toggle);

        const show = screen.getByRole('button', { name: 'Show answers' });
        expect(show).toHaveAttribute('aria-pressed', 'true');
        expect(within(list).queryByText('B. 4')).not.toBeInTheDocument();
        expect(within(list).queryByText('Basic arithmetic.')).not.toBeInTheDocument();

        // Hiding only removes answers; question cards stay static.
        expect(within(list).getByText('What is 2 + 2?')).toBeInTheDocument();
        expect(within(list).queryByRole('button')).not.toBeInTheDocument();

        fireEvent.click(show);
        expect(within(list).getByText('B. 4')).toBeInTheDocument();
        expect(within(list).getByText('Basic arithmetic.')).toBeInTheDocument();
    });

    it('flips the preview card, advances it, and resets back to the question', async () => {
        vi.mocked(api.get).mockResolvedValue({
            data: {
                data: {
                    ...MOCK_DECK,
                    questions: [
                        ...MOCK_DECK.questions,
                        {
                            id: 'q-2',
                            orderNo: 2,
                            questionText: 'What is the capital of the Philippines?',
                            choiceA: 'Cebu',
                            choiceB: 'Davao',
                            choiceC: 'Manila',
                            choiceD: 'Baguio',
                            correctChoice: 'C',
                            rationalization: 'Manila is the capital.',
                        },
                    ],
                },
            },
        });

        renderPage();

        const preview = await screen.findByRole('region', { name: 'Flashcard preview' });
        const frontQuestion = within(preview).getByText('What is 2 + 2?');
        const backAnswer = within(preview).getByText('B. 4');
        const backRationale = within(preview).getByText('Basic arithmetic.');
        expect(frontQuestion.closest('[aria-hidden="true"]')).toBeNull();
        expect(backAnswer.closest('[aria-hidden="true"]')).not.toBeNull();
        expect(backRationale.closest('[aria-hidden="true"]')).not.toBeNull();
        expect(within(preview).getByText('1 / 2')).toBeInTheDocument();

        const flipButton = within(preview).getByRole('button', { name: /show answer/i });
        expect(flipButton).toHaveAttribute('data-flipped', 'false');
        fireEvent.click(flipButton);
        expect(within(preview).getByRole('button', { name: /show question/i })).toHaveAttribute(
            'data-flipped',
            'true',
        );
        expect(frontQuestion.closest('[aria-hidden="true"]')).not.toBeNull();
        expect(backAnswer.closest('[aria-hidden="true"]')).toBeNull();
        expect(backRationale.closest('[aria-hidden="true"]')).toBeNull();

        fireEvent.click(within(preview).getByRole('button', { name: 'Next flashcard' }));
        expect(within(preview).getByRole('button', { name: /show answer/i })).toHaveAttribute(
            'data-flipped',
            'false',
        );
        expect(
            within(preview)
                .getByText('What is the capital of the Philippines?')
                .closest('[aria-hidden="true"]'),
        ).toBeNull();
        expect(
            within(preview).getByText('C. Manila').closest('[aria-hidden="true"]'),
        ).not.toBeNull();
        expect(within(preview).getByText('2 / 2')).toBeInTheDocument();
    });

    it('shows an error state with retry when the fetch fails', async () => {
        vi.mocked(api.get).mockRejectedValueOnce(new Error('network down'));

        renderPage();

        expect(await screen.findByText('Unable to load material details right now.')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /retry/i })).toBeInTheDocument();

        vi.mocked(api.get).mockResolvedValue({ data: { data: MOCK_DECK } });
        screen.getByRole('button', { name: /retry/i }).click();
        expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('Gen Ed Set A');
    });
});
