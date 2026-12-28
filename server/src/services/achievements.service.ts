import prisma from '../config/db';

export const ACHIEVEMENT_IDS = ['profile', 'study', 'exam', 'daily', 'streak'] as const;
export type AchievementId = (typeof ACHIEVEMENT_IDS)[number];

export interface RevieweeAchievementInput {
    profileReady: boolean;
    hasCompletedDeckSession: boolean;
    hasSubmittedAttempt: boolean;
    hasAnsweredDailyQuestion: boolean;
    longestStreak: number;
}

export interface RevieweeAchievement {
    id: AchievementId;
    unlocked: boolean;
}

export interface RevieweeAchievementsPayload {
    unlocked: number;
    total: number;
    items: RevieweeAchievement[];
}

/** Derive the reviewee achievement card from existing activity records. */
export function computeRevieweeAchievements(input: RevieweeAchievementInput): RevieweeAchievementsPayload {
    const unlockedById: Record<AchievementId, boolean> = {
        profile: input.profileReady,
        study: input.hasCompletedDeckSession,
        exam: input.hasSubmittedAttempt,
        daily: input.hasAnsweredDailyQuestion,
        streak: input.longestStreak >= 3,
    };

    const items = ACHIEVEMENT_IDS.map((id) => ({ id, unlocked: unlockedById[id] }));
    return {
        unlocked: items.filter((item) => item.unlocked).length,
        total: items.length,
        items,
    };
}

export const achievementService = {
    async getRevieweeAchievements(userId: string): Promise<RevieweeAchievementsPayload> {
        const [user, completedDeckSessions, submittedAttempts, dailyQuestionDays, streak] =
            await Promise.all([
                prisma.user.findUnique({
                    where: { id: userId },
                    select: {
                        firstName: true,
                        lastName: true,
                        campusId: true,
                        trackId: true,
                        yearLevel: true,
                        section: true,
                        studentId: true,
                        contactNumber: true,
                    },
                }),
                prisma.deckSession.count({
                    where: { userId, status: 'COMPLETED' },
                }),
                prisma.attempt.count({
                    where: { userId, status: 'SUBMITTED' },
                }),
                prisma.streakDay.count({
                    where: { userId, activityType: 'DAILY_QUESTION' },
                }),
                prisma.userStreak.findUnique({
                    where: { userId },
                    select: { longestStreak: true },
                }),
            ]);

        const hasRealName =
            Boolean(user) &&
            user!.firstName.trim().length > 0 &&
            user!.lastName.trim().length > 0 &&
            !(user!.firstName === 'User' && user!.lastName === 'Account');
        const profileReady =
            hasRealName &&
            Boolean(
                user!.campusId &&
                    user!.trackId &&
                    user!.yearLevel &&
                    user!.section &&
                    user!.studentId &&
                    user!.contactNumber,
            );

        return computeRevieweeAchievements({
            profileReady,
            hasCompletedDeckSession: completedDeckSessions > 0,
            hasSubmittedAttempt: submittedAttempts > 0,
            hasAnsweredDailyQuestion: dailyQuestionDays > 0,
            longestStreak: streak?.longestStreak ?? 0,
        });
    },
};
