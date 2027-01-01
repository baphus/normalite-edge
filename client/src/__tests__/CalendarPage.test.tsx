import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { AxiosRequestConfig } from 'axios';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MotionProvider } from '@/providers/MotionProvider';
import { StreakProvider } from '@/contexts/StreakContext';
import CalendarPage from '@/pages/CalendarPage';
import api from '@/lib/axios';

const { authState } = vi.hoisted(() => ({
    authState: {
        user: {
            id: 'u1',
            email: 'learner@cnu.edu.ph',
            name: 'Test Learner',
            role: 'REVIEWEE' as 'ADMIN' | 'REVIEWER' | 'REVIEWEE',
            status: 'ACTIVE' as const,
        },
    },
}));

vi.mock('@/contexts/AuthContext', () => ({
    useAuth: () => authState,
}));

vi.mock('@/lib/axios', () => ({
    default: {
        get: vi.fn(),
        post: vi.fn(),
        put: vi.fn(),
        patch: vi.fn(),
        delete: vi.fn(),
    },
}));

const now = new Date();
const year = now.getFullYear();
const month = now.getMonth() + 1;
const monthName = now.toLocaleDateString('en-US', { month: 'long' });
const monthPrefix = `${year}-${String(month).padStart(2, '0')}-`;
const todayKey = `${monthPrefix}${String(now.getDate()).padStart(2, '0')}`;

const eventDay = now.getDate() === 15 ? 16 : 15;
const eventDateKey = `${monthPrefix}${String(eventDay).padStart(2, '0')}`;

const nextMonthDate = new Date(year, month, 1);
const nextYear = nextMonthDate.getFullYear();
const nextMonth = nextMonthDate.getMonth() + 1;
const nextMonthName = nextMonthDate.toLocaleDateString('en-US', { month: 'long' });
const nextMonthPrefix = `${nextYear}-${String(nextMonth).padStart(2, '0')}-`;
const nextEventDay = 20;
const nextEventDateKey = `${nextMonthPrefix}${String(nextEventDay).padStart(2, '0')}`;

const twoMonthsDate = new Date(year, month + 1, 1);
const twoMonthsYear = twoMonthsDate.getFullYear();
const twoMonthsMonth = twoMonthsDate.getMonth() + 1;

const dateLabel = (day: number) =>
    new Date(year, month - 1, day).toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
    });

const cellLabel = (day: number) => {
    const base = dateLabel(day);
    return day === now.getDate() ? `${base}, today` : base;
};

const fullDateLabel = (y: number, m: number, d: number) =>
    new Date(y, m - 1, d).toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
    });

const makeEvent = (date = eventDateKey, overrides: Record<string, unknown> = {}) => ({
    id: `ev-${date}`,
    type: 'conference' as const,
    title: 'LET Review Session',
    date,
    time: '09:00',
    color: 'violet' as const,
    meta: {
        conferenceId: `conf-${date}`,
        meetingLink: 'https://meet.google.com/abc-defg-hij',
        host: 'Coach',
        programTrack: 'General Education',
        description: 'Live review',
    },
    ...overrides,
});

const baseStreak = {
    currentStreak: 4,
    longestStreak: 9,
    activeDays: [todayKey],
    completedTotal: 20,
    lastActiveDate: todayKey,
    today: todayKey,
    state: 'ON_TRACK',
    snowDays: {
        allowance: 2,
        usedThisMonth: 0,
        remainingThisMonth: 2,
        protectedDates: [],
    },
    history: [{ date: todayKey, status: 'active' }],
    notificationsEnabled: false,
    hasPushSubscription: false,
};

type CalendarHandler = (params?: { year: number; month: number }) => Promise<{
    data: { data: unknown[] };
}>;

const renderCalendar = () => {
    const queryClient = new QueryClient({
        defaultOptions: { queries: { retry: false } },
    });
    return render(
        <QueryClientProvider client={queryClient}>
            <MemoryRouter>
                <MotionProvider>
                    <StreakProvider>
                        <CalendarPage />
                    </StreakProvider>
                </MotionProvider>
            </MemoryRouter>
        </QueryClientProvider>,
    );
};

let calendarHandler: CalendarHandler;
let streakPayload: typeof baseStreak;

beforeEach(() => {
    localStorage.clear();
    vi.mocked(api.get).mockReset();
    vi.mocked(api.post).mockReset();
    vi.mocked(api.put).mockReset();
    vi.mocked(api.patch).mockReset();
    vi.mocked(api.delete).mockReset();

    authState.user = {
        id: 'u1',
        email: 'learner@cnu.edu.ph',
        name: 'Test Learner',
        role: 'REVIEWEE',
        status: 'ACTIVE',
    };
    streakPayload = baseStreak;
    calendarHandler = () => Promise.resolve({ data: { data: [] } });

    vi.mocked(api.get).mockImplementation((url: string, config?: AxiosRequestConfig) => {
        if (url === '/streak') {
            return Promise.resolve({ data: { data: streakPayload } }) as never;
        }
        if (url === '/calendar') {
            const params = config?.params as { year: number; month: number } | undefined;
            return calendarHandler(params) as never;
        }
        return Promise.resolve({ data: { data: null } }) as never;
    });
});

describe('CalendarPage', () => {
    it('shows a state-aware streak summary and selected-day study status for reviewees', async () => {
        calendarHandler = () => Promise.resolve({ data: { data: [makeEvent()] } });
        renderCalendar();

        const summary = await screen.findByRole('region', { name: 'Streak summary' });
        expect(await within(summary).findByText('On track')).toBeInTheDocument();
        expect(within(summary).getByText('4-day streak')).toBeInTheDocument();
        expect(within(summary).getByText(/2\/2 left/)).toBeInTheDocument();

        const panel = screen.getByRole('region', { name: 'Selected day' });
        expect(within(panel).getByText('Studied')).toBeInTheDocument();

        const grid = screen.getByRole('grid', { name: `${monthName} ${year} calendar` });
        expect(within(grid).getAllByRole('img', { name: 'Studied' }).length).toBeGreaterThan(0);

        fireEvent.click(within(summary).getByRole('button'));
        const sheet = await screen.findByRole('dialog');
        expect(within(sheet).getByText('Streak details')).toBeInTheDocument();
    });

    it('shows a calm skeleton instead of "No streak yet" while the streak is loading', async () => {
        let resolveStreak!: (value: unknown) => void;
        const deferred = new Promise((resolve) => {
            resolveStreak = resolve;
        });
        vi.mocked(api.get).mockImplementation((url: string) => {
            if (url === '/streak') return deferred as never;
            return Promise.resolve({ data: { data: [] } }) as never;
        });
        renderCalendar();

        const summary = await screen.findByRole('region', { name: 'Streak summary' });
        expect(summary).toHaveAttribute('aria-busy', 'true');
        expect(within(summary).queryByText('No streak yet')).not.toBeInTheDocument();

        await act(async () => {
            resolveStreak({ data: { data: baseStreak } });
        });
        expect(await within(summary).findByText('On track')).toBeInTheDocument();
        expect(summary).not.toHaveAttribute('aria-busy');
    });

    it('keeps the streak layer visible even when a reviewee has no streak yet', async () => {
        streakPayload = {
            ...baseStreak,
            currentStreak: 0,
            longestStreak: 0,
            activeDays: [],
            state: 'NONE',
            history: [],
        };
        renderCalendar();

        const summary = await screen.findByRole('region', { name: 'Streak summary' });
        expect(await within(summary).findByText('No streak yet')).toBeInTheDocument();
        expect(within(summary).getByText('Day 1 starts with one action')).toBeInTheDocument();
    });

    it('hides streak UI and shows event management controls for admins', async () => {
        authState.user = { ...authState.user, role: 'ADMIN' };
        renderCalendar();

        await screen.findByRole('grid', { name: `${monthName} ${year} calendar` });
        expect(screen.queryByRole('region', { name: 'Streak summary' })).not.toBeInTheDocument();
        expect(screen.queryByText('Studied')).not.toBeInTheDocument();
        expect(screen.getAllByRole('button', { name: /add exam/i }).length).toBeGreaterThan(0);
        expect(screen.getAllByRole('button', { name: /add conference/i }).length).toBeGreaterThan(0);

        fireEvent.click(screen.getAllByRole('button', { name: /add exam/i })[0]);
        expect(await screen.findByText('New Exam')).toBeInTheDocument();
    });

    it('selects a day in the inline panel and opens the day detail sheet from an event', async () => {
        calendarHandler = () => Promise.resolve({ data: { data: [makeEvent()] } });
        renderCalendar();

        await screen.findByRole('button', { name: /LET Review Session/ });
        const targetCell = screen.getByRole('gridcell', { name: cellLabel(eventDay) });
        fireEvent.click(targetCell);

        const panel = screen.getByRole('region', { name: 'Selected day' });
        expect(within(panel).getByRole('heading', { name: fullDateLabel(year, month, eventDay) })).toBeInTheDocument();
        expect(within(panel).getByText('LET Review Session')).toBeInTheDocument();

        fireEvent.click(within(panel).getByRole('button', { name: /LET Review Session/ }));
        const sheet = await screen.findByRole('dialog');
        expect(within(sheet).getByText('LET Review Session')).toBeInTheDocument();
        expect(within(sheet).getByText('Hosted by Coach')).toBeInTheDocument();
    });

    it('shows an error with Retry while keeping the streak layer, then recovers on retry', async () => {
        let calls = 0;
        calendarHandler = () => {
            calls += 1;
            if (calls === 1) return Promise.reject(new Error('network down'));
            return Promise.resolve({ data: { data: [makeEvent()] } });
        };
        renderCalendar();

        const alert = await screen.findByRole('alert');
        expect(within(alert).getByText(/couldn't load events/i)).toBeInTheDocument();
        const summary = screen.getByRole('region', { name: 'Streak summary' });
        expect(await within(summary).findByText('On track')).toBeInTheDocument();

        fireEvent.click(within(alert).getByRole('button', { name: /retry/i }));
        await waitFor(() => expect(screen.queryByRole('alert')).not.toBeInTheDocument());
        expect(await screen.findByRole('button', { name: /LET Review Session/ })).toBeInTheDocument();
    });

    it('selects today on load and picks first event or first of month when changing months', async () => {
        calendarHandler = (params) => {
            if (params?.year === nextYear && params.month === nextMonth) {
                return Promise.resolve({ data: { data: [makeEvent(nextEventDateKey, { id: 'ev-next' })] } });
            }
            return Promise.resolve({ data: { data: [] } });
        };
        renderCalendar();

        const panel = screen.getByRole('region', { name: 'Selected day' });
        expect(await within(panel).findByRole('heading', { name: fullDateLabel(year, month, now.getDate()) })).toBeInTheDocument();

        fireEvent.click(screen.getByRole('button', { name: /next month/i }));
        expect(await screen.findByRole('heading', { level: 1, name: new RegExp(nextMonthName) })).toBeInTheDocument();
        expect(
            await within(panel).findByRole('heading', { name: fullDateLabel(nextYear, nextMonth, nextEventDay) }),
        ).toBeInTheDocument();

        fireEvent.click(screen.getByRole('button', { name: /next month/i }));
        expect(
            await within(panel).findByRole('heading', {
                name: fullDateLabel(twoMonthsYear, twoMonthsMonth, 1),
            }),
        ).toBeInTheDocument();

        fireEvent.click(screen.getByRole('button', { name: 'Today' }));
        expect(await within(panel).findByRole('heading', { name: fullDateLabel(year, month, now.getDate()) })).toBeInTheDocument();
    });

    it('toggles Month and Agenda on mobile and lists month events grouped by day', async () => {
        calendarHandler = () => Promise.resolve({ data: { data: [makeEvent()] } });
        renderCalendar();

        await screen.findByRole('button', { name: /LET Review Session/ });
        fireEvent.click(screen.getByRole('button', { name: 'Agenda' }));
        expect(screen.getByRole('button', { name: 'Agenda' })).toHaveAttribute('aria-pressed', 'true');

        const agenda = screen.getByRole('region', { name: 'Month agenda' });
        expect(within(agenda).getByText('LET Review Session')).toBeInTheDocument();
        expect(
            within(agenda).getByText(
                new Date(year, month - 1, eventDay).toLocaleDateString('en-US', {
                    weekday: 'short',
                    month: 'short',
                    day: 'numeric',
                }),
            ),
        ).toBeInTheDocument();

        fireEvent.click(within(agenda).getByRole('button', { name: /LET Review Session/ }));
        const sheet = await screen.findByRole('dialog');
        expect(within(sheet).getByText('LET Review Session')).toBeInTheDocument();
        fireEvent.click(within(sheet).getByRole('button', { name: 'Close' }));

        fireEvent.click(screen.getByRole('button', { name: 'Month' }));
        expect(screen.getByRole('button', { name: 'Month' })).toHaveAttribute('aria-pressed', 'true');
    });

    it('supports roving focus, arrow keys, Home/End, and Enter/Space in the month grid', async () => {
        renderCalendar();
        await screen.findByText('On track');

        const grid = await screen.findByRole('grid', { name: `${monthName} ${year} calendar` });
        const cellForDay = (day: number) => within(grid).getByRole('gridcell', { name: cellLabel(day) });

        expect(cellForDay(now.getDate())).toHaveAttribute('tabindex', '0');

        const day10 = cellForDay(10);
        fireEvent.click(day10);
        expect(day10).toHaveAttribute('tabindex', '0');

        day10.focus();
        fireEvent.keyDown(day10, { key: 'ArrowRight' });
        const day11 = cellForDay(11);
        expect(day11).toHaveFocus();
        expect(day11).toHaveAttribute('aria-selected', 'true');
        expect(day11).toHaveAttribute('tabindex', '0');
        expect(day10).toHaveAttribute('aria-selected', 'false');

        fireEvent.keyDown(day11, { key: 'ArrowDown' });
        const day18 = cellForDay(18);
        expect(day18).toHaveFocus();

        const day18Date = new Date(year, month - 1, 18);
        const homeDay = 18 - day18Date.getDay();
        fireEvent.keyDown(day18, { key: 'Home' });
        const homeCell = cellForDay(homeDay);
        expect(homeCell).toHaveFocus();
        expect(homeCell).toHaveAttribute('aria-selected', 'true');

        const endDay = homeDay + 6;
        fireEvent.keyDown(homeCell, { key: 'End' });
        expect(cellForDay(endDay)).toHaveFocus();

        const nonTodayDays = [10, 11, 12, 13].filter((day) => day !== now.getDate());
        const [firstDay, secondDay] = nonTodayDays;
        const firstCell = cellForDay(firstDay);
        firstCell.focus();
        fireEvent.keyDown(firstCell, { key: 'Enter' });
        expect(firstCell).toHaveAttribute('aria-selected', 'true');

        const secondCell = cellForDay(secondDay);
        secondCell.focus();
        fireEvent.keyDown(secondCell, { key: ' ' });
        expect(secondCell).toHaveAttribute('aria-selected', 'true');
        expect(firstCell).toHaveAttribute('tabindex', '-1');
        expect(secondCell).toHaveAttribute('tabindex', '0');
    });
});
