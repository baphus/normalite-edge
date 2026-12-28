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
    it('keeps every tab label visible and marks the active one', () => {
        renderBar('/dashboard');

        const home = screen.getByRole('link', { name: 'Home' });
        expect(home).toHaveAttribute('aria-current', 'page');

        // Instagram's tab bar labels every destination, not just the active
        // one — a glyph alone leaves the user guessing.
        expect(screen.getByText('Home')).toBeInTheDocument();
        expect(screen.getByText('Study')).toBeInTheDocument();
        expect(screen.getByText('Calendar')).toBeInTheDocument();

        // Inactive tabs are labelled but not current.
        const study = screen.getByRole('link', { name: 'Study' });
        expect(study).not.toHaveAttribute('aria-current');

        // Five equal destinations survive in the redesigned bar.
        expect(screen.getAllByRole('link')).toHaveLength(5);
    });

    it('moves the active pill to nested reviewee routes', () => {
        renderBar('/study/deck-1');

        expect(screen.getByRole('link', { name: 'Study' })).toHaveAttribute('aria-current', 'page');
        expect(screen.getByRole('link', { name: 'Home' })).not.toHaveAttribute('aria-current');
    });
});
