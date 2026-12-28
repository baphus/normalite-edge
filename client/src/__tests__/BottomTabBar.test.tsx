import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { MotionProvider } from '@/providers/MotionProvider';
import BottomTabBar from '@/components/nav/BottomTabBar';

const renderBar = (path: string) =>
    render(
        <MemoryRouter initialEntries={[path]}>
            <MotionProvider>
                <BottomTabBar />
            </MotionProvider>
        </MemoryRouter>,
    );

describe('BottomTabBar', () => {
    it('shows the active tab label inside its pill and keeps inactive tabs icon-only', () => {
        renderBar('/dashboard');

        const home = screen.getByRole('link', { name: 'Home' });
        expect(home).toHaveAttribute('aria-current', 'page');
        expect(screen.getByText('Home')).toBeInTheDocument();

        // Inactive tabs keep their accessible name but no visible label.
        const study = screen.getByRole('link', { name: 'Study' });
        expect(study).not.toHaveAttribute('aria-current');
        expect(screen.queryByText('Study')).not.toBeInTheDocument();
        expect(screen.queryByText('Calendar')).not.toBeInTheDocument();

        // Five equal destinations survive in the redesigned bar.
        expect(screen.getAllByRole('link')).toHaveLength(5);
    });

    it('moves the active pill to nested reviewee routes', () => {
        renderBar('/study/deck-1');

        expect(screen.getByRole('link', { name: 'Study' })).toHaveAttribute('aria-current', 'page');
        expect(screen.getByText('Study')).toBeInTheDocument();
        expect(screen.queryByText('Home')).not.toBeInTheDocument();
    });
});
