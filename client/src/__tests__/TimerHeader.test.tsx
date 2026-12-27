import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { ComponentProps } from 'react';
import TimerHeader from '@/components/exam/TimerHeader';

type TimerHeaderProps = ComponentProps<typeof TimerHeader>;

const makeProps = (overrides: Partial<TimerHeaderProps> = {}): TimerHeaderProps => ({
    remainingSeconds: 3600,
    totalSeconds: 3600,
    timerWarning: null,
    examTitle: 'Mock Exam 3',
    subject: 'Professional Education',
    sectionLabel: 'Section A (3/5)',
    saveStatus: 'saved',
    isOnline: true,
    ...overrides,
});

describe('TimerHeader', () => {
    it('renders the exam title and subject', () => {
        render(<TimerHeader {...makeProps()} />);

        expect(screen.getByRole('heading', { name: 'Mock Exam 3' })).toBeInTheDocument();
        expect(screen.getByText('Professional Education · Section A (3/5)')).toBeInTheDocument();
    });

    it('formats the remaining time as HH:MM:SS at or above one hour', () => {
        render(<TimerHeader {...makeProps()} />);

        expect(screen.getByText('01:00:00')).toBeInTheDocument();
    });

    it('formats the remaining time as MM:SS below one hour', () => {
        render(<TimerHeader {...makeProps({ remainingSeconds: 3599 })} />);

        expect(screen.getByText('59:59')).toBeInTheDocument();
    });

    it('renders the countdown ring with role="timer"', () => {
        render(<TimerHeader {...makeProps()} />);

        const timer = screen.getByRole('timer');
        expect(timer).toHaveAttribute('aria-label', 'Time remaining: 01:00:00');
    });

    it('renders an aria-live region and announces the provided warning', () => {
        const { rerender } = render(<TimerHeader {...makeProps()} />);

        const liveRegion = screen.getByTestId('timer-live-region');
        expect(liveRegion).toHaveAttribute('aria-live', 'polite');
        expect(liveRegion).toHaveClass('sr-only');
        expect(liveRegion).toBeEmptyDOMElement();

        rerender(<TimerHeader {...makeProps({ timerWarning: '5 minutes remaining' })} />);
        expect(screen.getByText('5 minutes remaining')).toBeInTheDocument();
    });

    it('shows the save status indicator', () => {
        render(<TimerHeader {...makeProps({ saveStatus: 'pending' })} />);

        expect(screen.getByText('Pending sync')).toBeInTheDocument();
    });

    it('shows the online/offline status', () => {
        const { rerender } = render(<TimerHeader {...makeProps({ isOnline: true })} />);
        expect(screen.getByText('Online')).toBeInTheDocument();

        rerender(<TimerHeader {...makeProps({ isOnline: false })} />);
        expect(screen.getByText('Offline')).toBeInTheDocument();
    });

    it('switches the ring to amber below 20% time remaining', () => {
        const { container } = render(<TimerHeader {...makeProps({ remainingSeconds: 600, totalSeconds: 3600 })} />);

        expect(container.querySelector('circle.stroke-amber-500')).toBeInTheDocument();
    });

    it('renders an empty ring at zero remaining without triggering work', () => {
        render(<TimerHeader {...makeProps({ remainingSeconds: 0, totalSeconds: 3600 })} />);

        expect(screen.getByText('00:00')).toBeInTheDocument();
        expect(screen.getByRole('timer')).toHaveAttribute('aria-label', 'Time remaining: 00:00');
    });
});
