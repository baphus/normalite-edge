import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Lock } from 'lucide-react';
import api from '@/lib/axios';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';

type AchievementId = 'profile' | 'study' | 'exam' | 'daily' | 'streak';

interface AchievementState {
    id: string;
    unlocked: boolean;
}

interface AchievementsPayload {
    unlocked: number;
    total: number;
    items: AchievementState[];
}

const ACHIEVEMENTS: Array<{
    id: AchievementId;
    title: string;
    unlockedHint: string;
    nudge: string;
    to: string;
}> = [
    {
        id: 'profile',
        title: 'Profile ready',
        unlockedHint: 'Your student details are set.',
        nudge: 'Finish your profile details.',
        to: '/profile',
    },
    {
        id: 'study',
        title: 'First study session',
        unlockedHint: 'You finished a study session.',
        nudge: 'Complete one study session.',
        to: '/study',
    },
    {
        id: 'exam',
        title: 'First mock exam',
        unlockedHint: 'You submitted a mock exam.',
        nudge: 'Submit your first mock exam.',
        to: '/exams',
    },
    {
        id: 'daily',
        title: 'Daily question answered',
        unlockedHint: 'You answered a daily question.',
        nudge: 'Answer today’s question on Home.',
        to: '/dashboard',
    },
    {
        id: 'streak',
        title: '3-day streak',
        unlockedHint: 'You studied three days in a row.',
        nudge: 'Practice on three days in a row.',
        to: '/dashboard',
    },
];

/**
 * Server-derived reviewee achievements. Unlocked state comes from real
 * activity records so there is nothing for the user to tick manually.
 */
export const Achievements: React.FC<{ className?: string }> = ({ className }) => {
    const { user } = useAuth();
    const achievementsQuery = useQuery({
        queryKey: ['achievements', user?.id],
        queryFn: async () => {
            const res = await api.get('/dashboard/achievements');
            return res.data?.data as AchievementsPayload | undefined;
        },
    });

    const payload = achievementsQuery.data;
    const unlockedIds = new Set(
        (payload?.items ?? []).filter((item) => item.unlocked).map((item) => item.id),
    );
    const unlockedCount = payload?.unlocked ?? 0;
    const total = payload?.total ?? ACHIEVEMENTS.length;

    return (
        <section
            aria-labelledby="achievements-title"
            className={cn(
                'rounded-[20px] border border-flow-border bg-white p-4 shadow-none',
                className,
            )}
        >
            <div className="flex items-center justify-between gap-3">
                <h2 id="achievements-title" className="text-[13px] font-semibold text-flow-ink">
                    Achievements
                </h2>
                <span className="shrink-0 rounded-full bg-flow-gold-soft px-2 py-1 text-xs font-semibold leading-none text-[#5A3D00]">
                    {unlockedCount} of {total} unlocked
                </span>
            </div>

            {achievementsQuery.isError && (
                <p className="mt-3 text-xs leading-snug text-flow-muted">
                    Achievements are unavailable right now.
                </p>
            )}

            {!achievementsQuery.isError && (
                <ul className="mt-2 divide-y divide-[#F1E7DC]">
                    {ACHIEVEMENTS.map((achievement) => {
                        const unlocked = unlockedIds.has(achievement.id);
                        return (
                            <li
                                key={achievement.id}
                                data-achievement={achievement.id}
                                data-unlocked={unlocked ? 'true' : 'false'}
                                className="flex items-center gap-3 py-2.5"
                            >
                                <span
                                    aria-hidden="true"
                                    className={cn(
                                        'flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full',
                                        unlocked
                                            ? 'bg-primary text-secondary'
                                            : 'border border-[#E5D8CE] text-[#B7A79E]',
                                    )}
                                >
                                    {unlocked ? (
                                        <Check className="h-3.5 w-3.5" strokeWidth={3} />
                                    ) : (
                                        <Lock className="h-3 w-3" />
                                    )}
                                </span>
                                <div className="min-w-0 flex-1">
                                    <p
                                        className={cn(
                                            'text-[13px] font-semibold leading-tight',
                                            unlocked ? 'text-flow-ink' : 'text-flow-muted',
                                        )}
                                    >
                                        {achievement.title}
                                    </p>
                                    <p className="mt-0.5 text-xs leading-snug text-flow-muted">
                                        {unlocked ? achievement.unlockedHint : achievement.nudge}
                                    </p>
                                </div>
                                {!unlocked && (
                                    <Link
                                        to={achievement.to}
                                        aria-label={`Open ${achievement.title}`}
                                        className="press inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-flow-border text-flow-muted hover:border-primary/30 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                                    >
                                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                                    </Link>
                                )}
                            </li>
                        );
                    })}
                </ul>
            )}
        </section>
    );
};

export default Achievements;
