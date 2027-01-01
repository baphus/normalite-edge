import { render, screen, within, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import api from '@/lib/axios';
import { MotionPreferenceContext } from '@/contexts/MotionContext';
import { StreakProvider } from '@/contexts/StreakContext';
import StreakCelebration from '@/components/StreakCelebration';
import { StreakSheet } from '@/components/streak/StreakSheet';
import { StreakTile } from '@/components/dashboard/reviewee/StreakTile';
import {
    detectStreakMoment,
    nextMilestone,
    normalizeStreakData,
    type StreakData,
} from '@/lib/streak';
import { subscribeToStreakPush } from '@/lib/streakPush';

vi.mock('@/lib/axios', () => ({
    default: {
        get: vi.fn(),
        post: vi.fn(),
        patch: vi.fn(),
        delete: vi.fn(),
    },
}));

const baseStreak: StreakData = normalizeStreakData({
    currentStreak: 5,
    longestStreak: 9,
    activeDays: ['2026-08-12'],
    completedTotal: 14,
    lastActiveDate: '2026-08-12',
    today: '2026-08-13',
    state: 'COOLING',
    snowDays: {
        allowance: 2,
        usedThisMonth: 1,
        remainingThisMonth: 1,
        protectedDates: ['2026-08-11'],
    },
    history: [
        { date: '2026-08-11', status: 'snow' },
        { date: '2026-08-12', status: 'active' },
        { date: '2026-08-13', status: 'none' },
    ],
    notificationsEnabled: true,
    hasPushSubscription: false,
});

const toKey = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const monday = new Date();
monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
const weekKeys = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return toKey(d);
});

beforeEach(() => {
    vi.mocked(api.get).mockReset();
    vi.mocked(api.post).mockReset();
    vi.mocked(api.patch).mockReset();
    vi.mocked(api.delete).mockReset();
    vi.mocked(api.get).mockResolvedValue({ data: { data: baseStreak } });
    vi.mocked(api.patch).mockResolvedValue({ data: { data: { notificationsEnabled: false } } });
});

afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
});

describe('streak helpers', () => {
    it('normalizes legacy streak payloads with safe defaults', () => {
        const normalized = normalizeStreakData({
            currentStreak: 4,
            longestStreak: 4,
            activeDays: [],
            completedTotal: 12,
            lastActiveDate: null,
        });
        expect(normalized.state).toBe('ON_TRACK');
        expect(normalized.snowDays).toEqual({
            allowance: 2,
            usedThisMonth: 0,
            remainingThisMonth: 2,
            protectedDates: [],
        });
        expect(normalized.history).toEqual([]);
        expect(normalized.notificationsEnabled).toBe(true);
        expect(normalized.hasPushSubscription).toBe(false);
    });

    it('stays quiet on the first fetch', () => {
        expect(detectStreakMoment(null, baseStreak)).toBeNull();
    });

    it('prioritizes milestone over snow and daily extension', () => {
        const prev = normalizeStreakData({ ...baseStreak, currentStreak: 2, longestStreak: 2 });
        const next = normalizeStreakData({
            ...baseStreak,
            currentStreak: 3,
            longestStreak: 3,
            snowDays: { ...baseStreak.snowDays, protectedDates: ['2026-08-11', '2026-08-12'] },
        });
        expect(detectStreakMoment(prev, next)).toEqual({
            kind: 'milestone',
            streak: 3,
            milestone: 3,
        });
    });

    it('celebrates a new personal best only after returning past a prior best', () => {
        const climbing = normalizeStreakData({ ...baseStreak, currentStreak: 3, longestStreak: 3 });
        const nextClimb = normalizeStreakData({ ...baseStreak, currentStreak: 4, longestStreak: 4 });
        expect(detectStreakMoment(climbing, nextClimb)?.kind).toBe('daily');

        const returning = normalizeStreakData({ ...baseStreak, currentStreak: 8, longestStreak: 9 });
        const record = normalizeStreakData({ ...baseStreak, currentStreak: 10, longestStreak: 10 });
        expect(detectStreakMoment(returning, record)?.kind).toBe('personal-best');
    });

    it('shows a Snow Day moment when the server adds a protected date', () => {
        const prev = normalizeStreakData({ ...baseStreak, currentStreak: 5 });
        const next = normalizeStreakData({
            ...baseStreak,
            currentStreak: 5,
            snowDays: { ...baseStreak.snowDays, protectedDates: ['2026-08-11', '2026-08-12'] },
        });
        expect(detectStreakMoment(prev, next)).toEqual({
            kind: 'snow',
            streak: 5,
            snowDates: ['2026-08-12'],
        });
    });

    it('does not celebrate a Snow Day when the streak it covered has ended', () => {
        const prev = normalizeStreakData({
            ...baseStreak,
            currentStreak: 5,
            state: 'COOLING',
            snowDays: { ...baseStreak.snowDays, protectedDates: [] },
        });
        const next = normalizeStreakData({
            ...baseStreak,
            currentStreak: 0,
            state: 'ENDED',
            endedStreak: 5,
            endedOn: '2026-08-13',
            snowDays: { ...baseStreak.snowDays, protectedDates: ['2026-08-11'] },
        });
        expect(detectStreakMoment(prev, next)).toBeNull();
    });

    it('finds the next milestone', () => {
        expect(nextMilestone(0)).toBe(3);
        expect(nextMilestone(7)).toBe(14);
        expect(nextMilestone(365)).toBeNull();
    });
});

describe('streakPush', () => {
    it('fails instead of hanging when no service worker is active', async () => {
        vi.useFakeTimers();
        vi.stubGlobal('PushManager', function PushManager() {});
        vi.stubGlobal('Notification', {
            requestPermission: vi.fn().mockResolvedValue('granted'),
        });
        vi.stubGlobal('navigator', {
            serviceWorker: { ready: new Promise(() => {}) },
        });

        const pending = subscribeToStreakPush('BOrq7Y2s_valid-key_123');
        await vi.advanceTimersByTimeAsync(5000);
        await expect(pending).resolves.toEqual({ ok: false, reason: 'error' });
    });
});

describe('StreakCelebration', () => {
    it('renders a full milestone dialog without particles when motion is reduced', () => {
        render(
            <MotionPreferenceContext.Provider value={{ reducedMotion: true, source: 'user' }}>
                <StreakCelebration
                    moment={{ kind: 'milestone', streak: 7, milestone: 7 }}
                    onDismiss={vi.fn()}
                />
            </MotionPreferenceContext.Provider>,
        );

        const dialog = screen.getByRole('dialog');
        expect(within(dialog).getByText('7-day milestone')).toBeInTheDocument();
        expect(within(dialog).getByText('7')).toBeInTheDocument();
        expect(document.querySelectorAll('.streak-particle')).toHaveLength(0);
    });

    it('renders particles for full celebrations when motion is allowed', () => {
        render(
            <MotionPreferenceContext.Provider value={{ reducedMotion: false, source: 'user' }}>
                <StreakCelebration
                    moment={{ kind: 'personal-best', streak: 12 }}
                    onDismiss={vi.fn()}
                />
            </MotionPreferenceContext.Provider>,
        );

        expect(screen.getByText('New personal best')).toBeInTheDocument();
        expect(document.querySelectorAll('.streak-particle').length).toBeGreaterThan(0);
    });

    it('renders the Snow Day moment with its distinct copy', () => {
        render(
            <MotionPreferenceContext.Provider value={{ reducedMotion: true, source: 'user' }}>
                <StreakCelebration
                    moment={{ kind: 'snow', streak: 5, snowDates: ['2026-08-11'] }}
                    onDismiss={vi.fn()}
                />
            </MotionPreferenceContext.Provider>,
        );

        expect(screen.getByText(/Snow Day covered a missed day/i)).toBeInTheDocument();
        expect(screen.getByText(/5-day streak is still safe/i)).toBeInTheDocument();
    });
});

describe('StreakSheet', () => {
    it('shows status, Snow Day balance, milestone progress, history, and updates reminders', async () => {
        const user = userEvent.setup();
        render(
            <StreakProvider>
                <StreakSheet open onOpenChange={vi.fn()} onStartStreak={vi.fn()} />
            </StreakProvider>,
        );

        const sheet = await screen.findByRole('dialog');
        expect(await within(sheet).findByText('Cooling')).toBeInTheDocument();
        expect(within(sheet).getByText('5 days')).toBeInTheDocument();
        expect(within(sheet).getByText(/1 of 2 left this month/i)).toBeInTheDocument();
        expect(within(sheet).getByText('5 / 7 days')).toBeInTheDocument();
        expect(
            within(sheet).getByRole('img', {
                name: /Last 30 days: 1 active day and 1 Snow Day/i,
            }),
        ).toBeInTheDocument();
        expect(within(sheet).getByText('Active')).toBeInTheDocument();
        expect(within(sheet).getByText('Snow Day')).toBeInTheDocument();

        const toggle = within(sheet).getByRole('switch', { name: /streak reminders/i });
        expect(toggle).toBeChecked();
        await user.click(toggle);
        await waitFor(() => {
            expect(api.patch).toHaveBeenCalledWith('/streak/settings', {
                notificationsEnabled: false,
            });
        });
    });

    it('offers one-tap restart when the streak ended', async () => {
        vi.mocked(api.get).mockResolvedValue({
            data: {
                data: normalizeStreakData({
                    ...baseStreak,
                    currentStreak: 0,
                    state: 'ENDED',
                    endedStreak: 9,
                    endedOn: '2026-08-12',
                }),
            },
        });
        const onStartStreak = vi.fn();
        render(
            <StreakProvider>
                <StreakSheet open onOpenChange={vi.fn()} onStartStreak={onStartStreak} />
            </StreakProvider>,
        );

        const sheet = await screen.findByRole('dialog');
        expect(await within(sheet).findByText('Ended')).toBeInTheDocument();
        expect(within(sheet).getByText(/Your 9-day streak ended/i)).toBeInTheDocument();
        within(sheet).getByRole('button', { name: /start again/i }).click();
        expect(onStartStreak).toHaveBeenCalledTimes(1);
    });

    it('slides the streak details from the bottom on mobile', async () => {
        render(
            <StreakProvider>
                <StreakSheet open onOpenChange={vi.fn()} onStartStreak={vi.fn()} />
            </StreakProvider>,
        );

        const sheet = await screen.findByRole('dialog');
        expect(sheet.className).toContain('bottom-0');
        expect(sheet.className).toContain('rounded-t-[26px]');
    });

    it('keeps the streak details as a side panel on desktop', async () => {
        vi.stubGlobal(
            'matchMedia',
            vi.fn().mockImplementation((query: string) => ({
                matches: true,
                media: query,
                onchange: null,
                addListener: vi.fn(),
                removeListener: vi.fn(),
                addEventListener: vi.fn(),
                removeEventListener: vi.fn(),
                dispatchEvent: vi.fn(),
            })),
        );
        render(
            <StreakProvider>
                <StreakSheet open onOpenChange={vi.fn()} onStartStreak={vi.fn()} />
            </StreakProvider>,
        );

        const sheet = await screen.findByRole('dialog');
        expect(sheet.className).toContain('right-0');
        expect(sheet.className).toContain('border-l');
    });
});

describe('StreakTile snow markers', () => {
    it('labels Snow Day dates in the week strip', () => {
        render(
            <StreakTile
                currentStreak={4}
                longestStreak={4}
                completedTotal={10}
                activeDays={[weekKeys[0]]}
                snowDates={[weekKeys[1]]}
                onStartStreak={vi.fn()}
            />,
        );

        expect(screen.getByText(/Monday: active/)).toBeInTheDocument();
        expect(screen.getByText(/Tuesday: snow day/)).toBeInTheDocument();
    });
});
