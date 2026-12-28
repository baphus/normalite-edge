import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import RevieweeProfileSetup from '@/pages/auth/RevieweeProfileSetup';
import api from '@/lib/axios';

vi.mock('@/lib/axios', () => ({
    default: {
        get: vi.fn(),
        post: vi.fn(),
    },
}));

const authMocks = vi.hoisted(() => ({
    refreshProfile: vi.fn(),
    logout: vi.fn(),
}));

vi.mock('@/contexts/AuthContext', () => ({
    useAuth: () => authMocks,
}));

const renderSetup = (overrides?: {
    email?: string;
    suggestedFirstName?: string | null;
    suggestedLastName?: string | null;
}) => {
    const queryClient = new QueryClient({
        defaultOptions: { queries: { retry: false } },
    });
    return render(
        <QueryClientProvider client={queryClient}>
            <MemoryRouter>
                <RevieweeProfileSetup
                    email={overrides?.email ?? 'learner@cnu.edu.ph'}
                    suggestedFirstName={
                        overrides?.suggestedFirstName === undefined
                            ? 'Ana'
                            : overrides.suggestedFirstName
                    }
                    suggestedLastName={
                        overrides?.suggestedLastName === undefined ? null : overrides.suggestedLastName
                    }
                    suggestedPicture={null}
                />
            </MemoryRouter>
        </QueryClientProvider>,
    );
};

beforeEach(() => {
    localStorage.clear();
    vi.mocked(api.get).mockReset().mockImplementation((url: string) => {
        if (url === '/tracks') {
            return Promise.resolve({ data: { data: [{ id: 'track-1', name: 'Elementary Education' }] } });
        }
        if (url === '/campuses') {
            return Promise.resolve({ data: { data: [{ id: 'campus-1', name: 'Main Campus' }] } });
        }
        return Promise.resolve({ data: { data: [] } });
    });
    vi.mocked(api.post).mockReset().mockResolvedValue({ data: { data: {} } });
    authMocks.refreshProfile.mockReset().mockResolvedValue(undefined);
    authMocks.logout.mockReset();
});

afterEach(() => {
    cleanup();
});

describe('RevieweeProfileSetup', () => {
    it('steps through the three intro screens and lets Skip persist', async () => {
        const user = userEvent.setup();
        const { unmount } = renderSetup();

        expect(
            screen.getByRole('heading', { name: 'Everything you need to review' }),
        ).toBeInTheDocument();

        await user.click(screen.getByRole('button', { name: 'Continue' }));
        expect(
            screen.getByRole('heading', { name: "Practice like it's exam day" }),
        ).toBeInTheDocument();

        await user.click(screen.getByRole('button', { name: 'Continue' }));
        expect(
            screen.getByRole('heading', { name: 'One small step every day' }),
        ).toBeInTheDocument();

        await user.click(screen.getByRole('button', { name: 'Skip' }));

        expect(screen.getByRole('heading', { name: 'Is this you?' })).toBeInTheDocument();
        expect(localStorage.getItem('reviewee-intro-skipped:learner@cnu.edu.ph')).toBe('1');

        unmount();
        renderSetup();
        expect(screen.getByRole('heading', { name: 'Is this you?' })).toBeInTheDocument();
        expect(
            screen.queryByRole('heading', { name: 'Everything you need to review' }),
        ).not.toBeInTheDocument();
    });

    it('reaches the profile setup from the last intro CTA', async () => {
        const user = userEvent.setup();
        renderSetup();

        await user.click(screen.getByRole('button', { name: 'Continue' }));
        await user.click(screen.getByRole('button', { name: 'Continue' }));
        await user.click(screen.getByRole('button', { name: 'Set up my profile' }));

        expect(screen.getByRole('heading', { name: 'Is this you?' })).toBeInTheDocument();
        expect(screen.getByText('Step 1 of 3')).toBeInTheDocument();
    });

    it('validates each profile step before advancing', async () => {
        localStorage.setItem('reviewee-intro-skipped:learner@cnu.edu.ph', '1');
        const user = userEvent.setup();
        renderSetup({ suggestedFirstName: 'Ana', suggestedLastName: null });

        const firstName = screen.getByLabelText('First name');
        await waitFor(() => expect(firstName).toHaveValue('Ana'));

        // Missing last name blocks the first step.
        await user.click(screen.getByRole('button', { name: 'Continue' }));
        expect(await screen.findByText('Last name is required')).toBeInTheDocument();
        expect(screen.getByRole('heading', { name: 'Is this you?' })).toBeInTheDocument();

        await user.type(screen.getByLabelText('Last name'), 'Cruz');
        await user.click(screen.getByRole('button', { name: 'Continue' }));
        expect(
            screen.getByRole('heading', { name: 'Where do you study?' }),
        ).toBeInTheDocument();

        // Step two requires the school selects.
        await user.click(screen.getByRole('button', { name: 'Continue' }));
        expect(await screen.findByText('Campus is required')).toBeInTheDocument();
        expect(screen.getByRole('heading', { name: 'Where do you study?' })).toBeInTheDocument();

        // Back returns to the first step with the entered value preserved.
        await user.click(screen.getByRole('button', { name: 'Back' }));
        expect(screen.getByRole('heading', { name: 'Is this you?' })).toBeInTheDocument();
        expect(screen.getByLabelText('Last name')).toHaveValue('Cruz');
    });
});
