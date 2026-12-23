import { z } from 'zod';

export const startAttemptSchema = z.object({
    examId: z.string().uuid('examId must be a valid UUID'),
});
