import { Request, Response } from 'express';
import { catchAsync } from '../utils/catchAsync';
import { ApiResponse } from '../utils/ApiResponse';
import { dashboardService } from '../services/dashboard.service';
import { achievementService } from '../services/achievements.service';

export const dashboardController = {
    getStats: catchAsync(async (req: Request, res: Response) => {
        const role = req.user!.role;
        let stats;

        switch (role) {
            case 'REVIEWEE':
                stats = await dashboardService.getRevieweeStats(req.user!.userId);
                break;
            case 'REVIEWER':
                stats = await dashboardService.getReviewerStats(req.user!.userId);
                break;
            case 'ADMIN':
                stats = await dashboardService.getAdminStats();
                break;
            default:
                return ApiResponse.error(res, 400, 'Invalid role');
        }

        ApiResponse.success(res, stats);
    }),

    getDailyQuestion: catchAsync(async (req: Request, res: Response) => {
        const question = await dashboardService.getDailyQuestion(req.user!.userId);
        ApiResponse.success(res, question);
    }),

    submitDailyQuestionAnswer: catchAsync(async (req: Request, res: Response) => {
        // `tz` is the client's UTC offset in minutes (e.g. -480 for UTC+8).
        const tzParsed = parseInt(String(req.query.tz), 10);
        const timezoneOffset = Number.isNaN(tzParsed) ? 0 : tzParsed;
        const result = await dashboardService.checkDailyQuestionAnswer(
            req.user!.userId,
            req.body.questionId as string,
            req.body.selectedChoice as string,
            timezoneOffset
        );

        ApiResponse.success(res, result);
    }),
    
    getAchievements: catchAsync(async (req: Request, res: Response) => {
        const achievements = await achievementService.getRevieweeAchievements(req.user!.userId);
        ApiResponse.success(res, achievements);
    }),

    getRevieweeProfilePerformance: catchAsync(async (req: Request, res: Response) => {
        const stats = await dashboardService.getRevieweeProfilePerformance(req.user!.userId);
        ApiResponse.success(res, stats);
    }),
};
