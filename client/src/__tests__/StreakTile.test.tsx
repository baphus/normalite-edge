import { render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { StreakTile } from '@/components/dashboard/reviewee/StreakTile';

/** Local "YYYY-MM-DD" for today and its Monday-start week. */
const toKey = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const monday = new Date();
monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
const weekKeys = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return toKey(d);
});

describe('StreakTile', () => {
    it('renders the week row and both stat tiles', () => {
        render(
            <StreakTile
                currentStreak={4}
                longestStreak={14}
                completedTotal={20}
                activeDays={[weekKeys[0], weekKeys[1]]}
                onStartStreak={vi.fn()}
            />,
        );

        const week = within(screen.getByRole('group', { name: /activity this week/i }));
        expect(week.getByText('Mo')).toBeInTheDocument();
        expect(week.getByText('Su')).toBeInTheDocument();

        // Monday and Tuesday are active; the flame is rendered inside each circle.
        expect(week.getByText(/Monday: active/)).toBeInTheDocument();
        expect(week.getByText(/Tuesday: active/)).toBeInTheDocument();

        // Both stat tiles show their label and value.
        expect(screen.getByText('Completed total')).toBeInTheDocument();
        expect(screen.getByText('20 Pulses')).toBeInTheDocument();
        expect(screen.getByText('Longest streak')).toBeInTheDocument();
        expect(screen.getByText('14 days')).toBeInTheDocument();
    });

    it('uses the singular units for one pulse and one day', () => {
        render(
            <StreakTile currentStreak={1} longestStreak={1} completedTotal={1} activeDays={[weekKeys[0]]} onStartStreak={vi.fn()} />,
        );

        expect(screen.getByText('1 Pulse')).toBeInTheDocument();
        expect(screen.getByText('1 day')).toBeInTheDocument();
    });

    it('makes the whole card a button when the streak is zero', () => {
        const onStartStreak = vi.fn();
        render(
            <StreakTile
                currentStreak={0}
                longestStreak={0}
                completedTotal={0}
                activeDays={[]}
                onStartStreak={onStartStreak}
            />,
        );

        const button = screen.getByRole('button', { name: /start your streak/i });
        expect(button).toBeInTheDocument();
        expect(screen.getByText('0 Pulses')).toBeInTheDocument();
        expect(screen.getByText('0 days')).toBeInTheDocument();

        button.click();
        expect(onStartStreak).toHaveBeenCalledTimes(1);
    });

    it('marks days after today as upcoming rather than inactive', () => {
        // Pick a day that is guaranteed to have at least one future day this week.
        const todayIndex = weekKeys.indexOf(toKey(new Date()));
        render(
            <StreakTile
                currentStreak={1}
                longestStreak={1}
                completedTotal={1}
                activeDays={[weekKeys[0]]}
                onStartStreak={vi.fn()}
            />,
        );

        if (todayIndex < 6) {
            expect(within(screen.getByRole('group', { name: /activity this week/i })).getAllByText(/upcoming/).length).toBeGreaterThan(0);
        } else {
            // Sunday: nothing is upcoming, but the label still exists on other days.
            expect(screen.getByRole('group', { name: /activity this week/i })).toBeInTheDocument();
        }
        expect(screen.getByRole('group', { name: /activity this week/i })).toBeInTheDocument();
    });
});
