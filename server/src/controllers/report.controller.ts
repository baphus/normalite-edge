import { Request, Response } from 'express';
import { catchAsync } from '../utils/catchAsync';
import { ApiResponse } from '../utils/ApiResponse';
import { ApiError } from '../utils/ApiError';
import { reportService } from '../services/report.service';
import { resolveProgramTrack } from '../utils/requirementsCompat';

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const parseExamId = (value: unknown) => {
    if (value === undefined || value === '') return undefined;
    if (typeof value !== 'string' || !UUID_PATTERN.test(value)) {
        throw ApiError.badRequest('examId must be a valid UUID');
    }
    return value;
};

export const parseDate = (value: unknown, field: string) => {
    if (value === undefined || value === '') return undefined;
    if (typeof value !== 'string') {
        throw ApiError.badRequest(`${field} must be a valid date`);
    }
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) {
        throw ApiError.badRequest(`${field} must be a valid date`);
    }
    return parsed;
};

export const reportController = {
    getExamPerformance: catchAsync(async (req: Request, res: Response) => {
        const { examId, program, program_track, startDate, endDate } = req.query;

        const report = await reportService.getExamPerformance({
            examId: parseExamId(examId),
            program: resolveProgramTrack({
                program: program as string,
                program_track: program_track as string,
            }),
            startDate: parseDate(startDate, 'startDate'),
            endDate: parseDate(endDate, 'endDate'),
        });

        ApiResponse.success(res, report);
    }),

    exportExamPerformance: catchAsync(async (req: Request, res: Response) => {
        const { format = 'csv', examId, program, program_track, startDate, endDate } = req.query;

        const programTrack = resolveProgramTrack({
            program: program as string,
            program_track: program_track as string,
        });

        const report = await reportService.getExamPerformance({
            examId: parseExamId(examId),
            program: programTrack,
            startDate: parseDate(startDate, 'startDate'),
            endDate: parseDate(endDate, 'endDate'),
        });

        if (format === 'csv') {
            const csv = reportService.toCsv(report.items as any);
            res.setHeader('Content-Type', 'text/csv');
            res.setHeader('Content-Disposition', 'attachment; filename="exam-performance-report.csv"');
            return res.status(200).send(csv);
        }

        if (format === 'pdf') {
            const pdfBuffer = await reportService.toPdf(report.items as any, {
                examId: examId as string | undefined,
                program: programTrack,
                startDate: startDate as string | undefined,
                endDate: endDate as string | undefined,
            });
            res.setHeader('Content-Type', 'application/pdf');
            res.setHeader('Content-Disposition', 'attachment; filename="exam-performance-report.pdf"');
            return res.status(200).send(pdfBuffer);
        }

        throw ApiError.badRequest('Unsupported export format. Use csv or pdf');
    }),
};
