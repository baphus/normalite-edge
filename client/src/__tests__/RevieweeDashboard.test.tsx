import type { ReactNode } from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MotionProvider } from '@/providers/MotionProvider';
import { StreakProvider } from '@/contexts/StreakContext';
import RevieweeDashboard from '@/pages/dashboards/RevieweeDashboard';
import api from '@/lib/axios';
import type { RevieweeStats } from '@/components/dashboard/reviewee/types';

vi.mock('@/lib/axios', () => ({
    default: {
        get: vi.fn(),
        post: vi.fn(),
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

const stats: RevieweeStats = {
    overallAverage: 68,
    totalMaterials: 12,
    totalExamsAvailable: 8,
    totalExamsTaken: 3,
    averagesBySubject: [
        { subject: 'General Education', average: 70 },
        { subject: 'Mathematics', average: 60 },
    ],
    recentAttempts: [
        {
            id: 'a1',
            score: 21,
            percentage: 70,
            status: 'SUBMITTED',
            submittedAt: '2026-08-01T10:00:00Z',
            submissionType: 'MANUAL',
            exam: {
                id: 'e1',
                title: 'LET General Education Mock 1',
                subject: 'General Education',
                timeLimitMinutes: 60,
            },
        },
        {
            id: 'a2',
            score: 15,
            percentage: 50,
            status: 'IN_PROGRESS',
            submittedAt: null,
            submissionType: 'AUTO',
            exam: {
                id: 'e2',
                title: 'Mathematics Mock 2',
                subject: 'Mathematics',
                timeLimitMinutes: 45,
            },
        },
    ],
    upcomingSessions: [],
    upcomingExams: [],
};

const achievements = {
    unlocked: 2,
    total: 5,
    items: [
        { id: 'profile', unlocked: true },
        { id: 'study', unlocked: true },
        { id: 'exam', unlocked: false },
        { id: 'daily', unlocked: false },
        { id: 'streak', unlocked: false },
    ],
};

const renderWithProviders = (ui: ReactNode) => {
    const queryClient = new QueryClient({
        defaultOptions: { queries: { retry: false } },
    });
    return render(
        <QueryClientProvider client={queryClient}>
            <MemoryRouter>
                <MotionProvider>
                    <StreakProvider>{ui}</StreakProvider>
                </MotionProvider>
            </MemoryRouter>
        </QueryClientProvider>,
    );
};

const renderDashboard = (overrides?: Partial<RevieweeStats>) =>
    renderWithProviders(<RevieweeDashboard stats={{ ...stats, ...overrides }} />);

beforeEach(() => {
    localStorage.clear();
    vi.mocked(api.get).mockReset();
    vi.mocked(api.post).mockReset();

    vi.mocked(api.get).mockImplementation((url: string) => {
        if (url === '/dashboard/daily-question') {
            return Promise.resolve({ data: { data: null } });
        }
        if (url === '/dashboard/stats') {
            return Promise.resolve({ data: { data: { averagesBySubject: stats.averagesBySubject } } });
        }
        if (url === '/dashboard/achievements') {
            return Promise.resolve({ data: { data: achievements } });
        }
        if (url === '/streak') {
            return Promise.resolve({ data: { data: { currentStreak: 0, longestStreak: 0, activeDays: [], completedTotal: 0, lastActiveDate: null } } });
        }
        return Promise.resolve({ data: { data: [] } });
    });
    vi.mocked(api.post).mockResolvedValue({ data: { data: null } });
});

describe('RevieweeDashboard', () => {
    it('renders the readiness tile and desktop stat tiles from the provided stats', async () => {
        renderDashboard();

        // Flush the self-fetching sections' effects so no act warnings remain.
        await screen.findByText('No question available today.');

        // Desktop stat tiles come from the provided stats.
        expect(screen.getByText('Total decks')).toBeInTheDocument();
        expect(screen.getByText('Exams taken')).toBeInTheDocument();
        expect(screen.getByText('Avg score')).toBeInTheDocument();

        const tiles = within(screen.getByTestId('reviewee-stat-tiles'));
        expect(tiles.getByText('12')).toBeInTheDocument();
        expect(tiles.getByText('3')).toBeInTheDocument();
        expect(tiles.getByText('68%')).toBeInTheDocument();

        // Readiness tile shows the average and distance to the 75% pass mark.
        expect(screen.getByText('Mock avg')).toBeInTheDocument();
        expect(screen.getByText('7 pts to 75%')).toBeInTheDocument();
        expect(screen.getAllByText('68%').length).toBeGreaterThan(0);
    });

    it('renders every dashboard section and the daily plan rows', async () => {
        renderDashboard();

        expect(screen.getByRole('region', { name: /today’s plan/i })).toBeInTheDocument();
        expect(screen.queryByText('Today’s plan')).not.toBeInTheDocument();
        expect(screen.getAllByText('Daily question').length).toBeGreaterThanOrEqual(2);
        expect(screen.getByText('Study · Mathematics')).toBeInTheDocument();
        expect(screen.getByText('60% average · review')).toBeInTheDocument();
        expect(screen.getAllByText('No mock scheduled').length).toBeGreaterThan(0);

        expect(
            await screen.findByText('No question available today.'),
        ).toBeInTheDocument();
        expect(document.querySelectorAll('#daily-challenge')).toHaveLength(1);
        expect(screen.getByText('Recent mock attempts')).toBeInTheDocument();

        // Sidebar sections (desktop-only).
        expect(screen.getAllByText('Upcoming exams').length).toBeGreaterThan(0);
        expect(screen.getAllByText('Upcoming conferences').length).toBeGreaterThan(0);
        expect(screen.queryByText('Quote of the day')).not.toBeInTheDocument();

        // Today's plan: the daily-question row is never marked "done" and never
        // shows a progress dot; incomplete rows are plain empty circles so the
        // three actions read as independent, not a required order.
        const plan = within(screen.getByRole('region', { name: /today’s plan/i }));
        expect(plan.getByText('0 of 3 done')).toBeInTheDocument();
        expect(plan.queryByRole('button', { name: /daily question/i })).toBeDisabled();
        // Rows are still individually reachable.
        expect(plan.getByRole('link', { name: /study/i })).toHaveAttribute('href', '/study');
        expect(plan.getByRole('link', { name: /no mock scheduled/i })).toHaveAttribute('href', '/exams');

        // Server-derived achievements sit at the bottom of the dashboard.
        expect(screen.getByRole('heading', { name: 'Achievements' })).toBeInTheDocument();
        expect(await screen.findByText('2 of 5 unlocked')).toBeInTheDocument();
        expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
        expect(screen.queryByText('Getting started')).not.toBeInTheDocument();
        expect(screen.getByText('Your student details are set.')).toBeInTheDocument();
        expect(screen.getByText('Submit your first mock exam.')).toBeInTheDocument();
    });

    it('shows the empty state when there are no attempts', async () => {
        renderDashboard({ recentAttempts: [], overallAverage: 0, totalExamsTaken: 0 });

        expect(await screen.findByText('No attempts yet')).toBeInTheDocument();
        expect(screen.getByText('No mocks yet')).toBeInTheDocument();
        // The "browse exams" CTA is reachable from the empty states.
        expect(screen.getAllByText('Browse exams').length).toBeGreaterThan(0);
    });

    it('renders the empty dashboard state when stats is null', async () => {
        renderWithProviders(<RevieweeDashboard stats={null} />);

        // Header still greets the learner by first name.
        expect(screen.getByRole('heading', { name: /good (morning|afternoon|evening), test/i })).toBeInTheDocument();

        // The readiness tile shows the no-mocks state.
        expect(await screen.findByText('No mocks yet')).toBeInTheDocument();
    });

    it('submits an OMR choice immediately in the answer sheet and caches the result', async () => {
        const question = {
            questionId: 'q1',
            examId: 'e1',
            examTitle: 'Mock Exam',
            subject: 'Professional Education',
            questionText: "Which assessment checks students' prior knowledge?",
            choices: {
                A: 'Summative test',
                B: 'Diagnostic assessment',
                C: 'Performance task',
                D: 'Portfolio review',
            },
        };
        const result = {
            questionId: 'q1',
            examId: 'e1',
            examTitle: 'Mock Exam',
            questionText: question.questionText,
            selectedChoice: 'B',
            correctChoice: 'B',
            isCorrect: true,
            rationalization: 'Diagnostic assessment checks what students already know before instruction begins.',
        };

        vi.mocked(api.get).mockImplementation((url: string) => {
            if (url === '/dashboard/daily-question') return Promise.resolve({ data: { data: question } });
            if (url === '/dashboard/achievements') {
                return Promise.resolve({ data: { data: achievements } });
            }
            if (url === '/streak') {
                return Promise.resolve({
                    data: { data: { currentStreak: 4, longestStreak: 4, activeDays: [], completedTotal: 12, lastActiveDate: null } },
                });
            }
            return Promise.resolve({ data: { data: [] } });
        });
        vi.mocked(api.post).mockResolvedValue({ data: { data: result } });

        renderDashboard();
        await screen.findByText(question.questionText);

        fireEvent.click(screen.getByRole('button', { name: /answer now/i }));

        const dialog = await screen.findByRole('dialog');
        fireEvent.click(
            within(dialog).getByRole('button', { name: 'Diagnostic assessment' }),
        );

        expect(api.post).toHaveBeenCalledTimes(1);
        expect(api.post).toHaveBeenCalledWith(
            '/dashboard/daily-question/answer',
            { questionId: 'q1', selectedChoice: 'B' },
            { params: { tz: expect.any(Number) } },
        );

        expect(await within(dialog).findByText(/Correct\./)).toBeInTheDocument();
        expect(
            within(dialog).getByText(/Diagnostic assessment checks what students already know/),
        ).toBeInTheDocument();

        // Optimistic/answered state is cached for a reload.
        const cached = JSON.parse(localStorage.getItem('reviewee-dashboard-daily-answer') || 'null');
        expect(cached?.questionId).toBe('q1');
        expect(cached?.result?.isCorrect).toBe(true);
    });

    it('falls back to the exam title when the subject is the unnamed-section placeholder', async () => {
        const question = {
            questionId: 'q2',
            examId: 'e2',
            examTitle: 'LET Mock Exam',
            // Exams created without named sections are seeded with this
            // placeholder — it must never reach the daily-question subtitle.
            subject: 'Main section',
            questionText: 'Which principle guides curriculum sequencing?',
            choices: { A: 'a', B: 'b', C: 'c', D: 'd' },
        };

        vi.mocked(api.get).mockImplementation((url: string) => {
            if (url === '/dashboard/daily-question') return Promise.resolve({ data: { data: question } });
            if (url === '/dashboard/achievements') return Promise.resolve({ data: { data: achievements } });
            if (url === '/dashboard/stats') {
                return Promise.resolve({ data: { data: { averagesBySubject: [] } } });
            }
            if (url === '/streak') {
                return Promise.resolve({ data: { data: { currentStreak: 0, longestStreak: 0, activeDays: [], completedTotal: 0, lastActiveDate: null } } });
            }
            return Promise.resolve({ data: { data: [] } });
        });

        renderDashboard();

        // The exam title stands in for the placeholder subject.
        expect(await screen.findByText('LET Mock Exam')).toBeInTheDocument();
        expect(screen.queryByText(/Main section/i)).not.toBeInTheDocument();
    });

    it('does not append "done" to the daily-question subtitle once answered', async () => {
        const question = {
            questionId: 'q3',
            examId: 'e3',
            examTitle: 'Mock Exam',
            subject: 'Professional Education',
            questionText: "Which assessment checks students' prior knowledge?",
            choices: { A: 'Summative test', B: 'Diagnostic assessment', C: 'Performance task', D: 'Portfolio review' },
        };

        vi.mocked(api.get).mockImplementation((url: string) => {
            if (url === '/dashboard/daily-question') return Promise.resolve({ data: { data: question } });
            if (url === '/dashboard/achievements') return Promise.resolve({ data: { data: achievements } });
            if (url === '/dashboard/stats') {
                return Promise.resolve({ data: { data: { averagesBySubject: [] } } });
            }
            if (url === '/streak') {
                return Promise.resolve({ data: { data: { currentStreak: 0, longestStreak: 0, activeDays: [], completedTotal: 0, lastActiveDate: null } } });
            }
            return Promise.resolve({ data: { data: [] } });
        });
        vi.mocked(api.post).mockResolvedValue({
            data: { data: { selectedChoice: 'B', correctChoice: 'B', isCorrect: true } },
        });

        renderDashboard();
        await screen.findByText(question.questionText);

        fireEvent.click(screen.getByRole('button', { name: /answer now/i }));
        const dialog = await screen.findByRole('dialog');
        fireEvent.click(within(dialog).getByRole('button', { name: 'Diagnostic assessment' }));
        await within(dialog).findByText(/Correct\./);

        // The row's check mark already carries completion; the subtitle stays
        // just the subject.
        expect(screen.getByText('Professional Education')).toBeInTheDocument();
        expect(screen.queryByText(/·\s*done/i)).not.toBeInTheDocument();
    });
});
