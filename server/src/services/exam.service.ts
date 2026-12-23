import prisma from '../config/db';
import { ApiError } from '../utils/ApiError';
import { Role } from '@prisma/client';
import { notificationService } from './notification.service';
import { deckService } from './deck.service';
import { buildTrackVisibilityFilter, isTrackVisible } from './revieweeVisibility';
import { cloudinaryService } from './cloudinary.service';
import { isResultReleased } from './attempt.service';

export class ExamService {
    private readonly defaultSectionTitle = 'Main section';

    private toSectionKey(value?: string | null) {
        return (this.toEncodingSafeText(value)?.trim().toLowerCase() || this.defaultSectionTitle.toLowerCase())
            .replace(/\s+/g, ' ');
    }

    private normalizeSectionTitle(value?: string | null) {
        return this.toEncodingSafeText(value)?.trim() || this.defaultSectionTitle;
    }

    private async closeExpiredLiveExams() {
        // Exams that allow retakes stay LIVE past their deadline so reviewees
        // can keep taking them for practice.
        await prisma.exam.updateMany({
            where: {
                status: 'LIVE',
                scheduleEnd: {
                    lte: new Date(),
                },
                allowRetakes: false,
            },
            data: {
                status: 'CLOSED',
            },
        });
    }

    private toEncodingSafeText(value?: string | null) {
        if (!value) return value ?? undefined;

        const symbolMap: Record<string, string> = {
            'π': 'pi',
            'Π': 'PI',
            '√': 'sqrt',
            '∞': 'infinity',
            '≈': '~',
            '≠': '!=',
            '≤': '<=',
            '≥': '>=',
            '−': '-',
            '–': '-',
            '—': '-',
            '×': 'x',
            '÷': '/',
            '°': ' deg',
            'µ': 'u',
            'Δ': 'Delta',
            'δ': 'delta',
            'α': 'alpha',
            'β': 'beta',
            'γ': 'gamma',
            'θ': 'theta',
            'λ': 'lambda',
            'σ': 'sigma',
            'ω': 'omega',
            '∑': 'sum',
            '∫': 'integral',
            '∂': 'd',
        };

        const mapped = value.replace(/[πΠ√∞≈≠≤≥−–—×÷°µΔδαβγθλσω∑∫∂]/g, (char) => symbolMap[char] || char);
        const deaccented = mapped.normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
        const normalizedWhitespace = deaccented.replace(/\r\n/g, '\n').replace(/\u00A0/g, ' ');

        return normalizedWhitespace.replace(/[^\x09\x0A\x0D\x20-\x7E\x80-\xFF]/g, '');
    }

    private normalizeQuestionPayload(data: {
        id?: string;
        text: string;
        choices: string[];
        correctAnswer: string;
        explanation?: string;
        section?: string;
        imageUrl?: string;
    }) {
        const normalizedImageUrl = (data.imageUrl || '').trim();
        const normalizedSection = this.normalizeSectionTitle(data.section);

        return {
            ...(data.id ? { id: data.id } : {}),
            text: this.toEncodingSafeText(data.text) || '',
            choices: (data.choices || []).map((choice) => this.toEncodingSafeText(choice) || ''),
            correctAnswer: data.correctAnswer,
            explanation: this.toEncodingSafeText(data.explanation),
            section: normalizedSection,
            imageUrl: normalizedImageUrl || undefined,
        };
    }

    private normalizeExam(exam: any) {
        // Only the first attempt matters for grading/rankings — later retakes
        // must never drive the score or status surfaced on the exam list. Rows
        // without an attemptNo (older payloads) are kept so this stays safe
        // regardless of which caller populated the include.
        const attempts = (exam.attempts || []).filter(
            (attempt: any) => attempt.attemptNo === undefined || attempt.attemptNo === 1,
        );
        const latestUserAttempt = attempts[0];
        const latestSubmittedAttempt = attempts.find((attempt: any) => attempt.status === 'SUBMITTED');
        const hasSubmitted = attempts.some((attempt: any) => attempt.status === 'SUBMITTED');

        // AFTER_SUBMIT exams with a future deadline keep the first attempt's
        // score hidden from the reviewee's exam list until the deadline passes.
        // The attempts attached to list payloads are always attemptNo = 1, so
        // isResultReleased here covers exactly the same condition as the
        // client-side "results pending" flag. When there is no attached attempt
        // (admin/creator views) this stays false and the score fields are null
        // anyway.
        const resultHidden = latestSubmittedAttempt
            ? !isResultReleased(exam, latestSubmittedAttempt)
            : false;

        return {
            id: exam.id,
            title: exam.title,
            subject: exam.subject,
            description: exam.description,
            categoryId: exam.categoryId,
            programTrack: exam.programTrack,
            timeLimitMinutes: exam.timeLimitMinutes,
            feedbackMode: exam.feedbackMode,
            scheduleStart: exam.scheduleStart,
            scheduleEnd: exam.scheduleEnd,
            status: exam.status,
            createdBy: exam.createdBy,
            createdAt: exam.createdAt,
            updatedAt: exam.updatedAt,
            ...(exam.questions !== undefined ? { questions: exam.questions } : {}),
            ...(exam._count !== undefined ? { _count: exam._count } : {}),
            categoryCode: exam.category?.id || null,
            category: exam.category?.name || 'No Category',
            tracks: (exam.trackLinks || []).map((link: any) => ({
                id: link.track.id,
                name: link.track.name,
                code: link.track.code,
            })),
            trackIds: (exam.trackLinks || []).map((link: any) => link.track.id),
            isPublished: exam.status === 'LIVE',
            timeLimit: exam.timeLimitMinutes,
            scheduledDate: exam.scheduleStart,
            deadline: exam.scheduleEnd,
            allowRetakes: Boolean(exam.allowRetakes),
            isScheduled: exam.status === 'LIVE' && Boolean(exam.scheduleStart && new Date(exam.scheduleStart) > new Date()),
            isAvailable: exam.status === 'LIVE'
                && (!exam.scheduleStart || new Date(exam.scheduleStart) <= new Date())
                && (!exam.scheduleEnd || new Date(exam.scheduleEnd) > new Date()),
            totalItems: exam.questions?.length ?? exam._count?.questions ?? 0,
            questionCount: exam.questions?.length ?? exam._count?.questions ?? 0,
            duration: exam.timeLimitMinutes,
            hasSubmitted,
            userAttemptStatus: latestUserAttempt?.status,
            latestSubmittedAttemptId: resultHidden ? null : (latestSubmittedAttempt?.id || null),
            latestSubmittedScore: resultHidden ? null : (latestSubmittedAttempt?.percentage ?? null),
            sections: (exam.sections || [])
                .slice()
                .sort((a: any, b: any) => (a.orderNo || 0) - (b.orderNo || 0))
                .map((section: any) => ({
                    id: section.id,
                    title: section.title,
                    orderNo: section.orderNo,
                })),
            program_track: exam.programTrack,
            creator: exam.creator
                ? {
                    ...exam.creator,
                    name: `${exam.creator.firstName} ${exam.creator.lastName}`.trim(),
                }
                : undefined,
        };
    }

    /**
     * List exams with optional filters.
     */
    async listExams(params: {
        page?: number;
        limit?: number;
        subject?: string;
        categoryId?: string;
        program?: string;
        isPublished?: boolean;
        createdBy?: string;
        publishedOrMine?: string;
    }) {
        await this.closeExpiredLiveExams();

        const page = params.page || 1;
        const limit = params.limit || 20;
        const skip = (page - 1) * limit;

        const whereAnd: any[] = [];

        if (params.subject) whereAnd.push({ subject: params.subject });
        if (params.categoryId) whereAnd.push({ categoryId: params.categoryId });

        if (params.program) {
            whereAnd.push({
                OR: [
                    { programTrack: params.program },
                    {
                        trackLinks: {
                            some: {
                                track: {
                                    OR: [
                                        { name: { equals: params.program, mode: 'insensitive' } },
                                        { code: { equals: params.program, mode: 'insensitive' } },
                                    ],
                                },
                            },
                        },
                    },
                ],
            });
        }

        if (params.publishedOrMine) {
            const reviewee = await prisma.user.findUnique({
                where: { id: params.publishedOrMine },
                select: {
                    trackId: true,
                },
            });

            whereAnd.push(buildTrackVisibilityFilter(reviewee?.trackId));
            whereAnd.push({ status: { in: ['LIVE', 'CLOSED', 'ARCHIVED'] } });
        } else {
            if (params.isPublished !== undefined) {
                whereAnd.push({ status: params.isPublished ? 'LIVE' : 'DRAFT' });
            }
            if (params.createdBy) {
                whereAnd.push({ createdBy: params.createdBy });
            }
        }

        const where = whereAnd.length > 0 ? { AND: whereAnd } : {};

        const [exams, total] = await Promise.all([
            prisma.exam.findMany({
                where,
                include: {
                    creator: { select: { id: true, firstName: true, lastName: true, profilePicture: true } },
                    category: true,
                    trackLinks: { include: { track: true } },
                    attempts: params.publishedOrMine
                        ? {
                            // Only the first attempt counts for grading/rankings —
                            // the score and status surfaced on the exam list must
                            // come from the student's first attempt, never a retake.
                            where: { userId: params.publishedOrMine, attemptNo: 1 },
                            select: { id: true, status: true, submittedAt: true, percentage: true, attemptNo: true },
                            orderBy: { createdAt: 'desc' },
                            take: 5,
                        }
                        : false,
                    sections: { select: { id: true, title: true, orderNo: true } },
                    _count: { select: { questions: true, attempts: true } },
                },
                skip,
                take: limit,
                orderBy: { createdAt: 'desc' },
            }),
            prisma.exam.count({ where }),
        ]);

        return {
            exams: exams.map((exam) => this.normalizeExam(exam)),
            total,
            page,
            limit,
        };
    }

    /**
     * Get a single exam by ID, optionally including questions.
     */
    async getExam(examId: string, includeQuestions = false) {
        await this.closeExpiredLiveExams();

        const exam = await prisma.exam.findUnique({
            where: { id: examId },
            include: {
                questions: includeQuestions
                    ? {
                        orderBy: { orderNo: 'asc' },
                        include: {
                            section: { select: { id: true, title: true } },
                        },
                    }
                    : false,
                creator: { select: { id: true, firstName: true, lastName: true, profilePicture: true } },
                category: true,
                trackLinks: { include: { track: true } },
                sections: { select: { id: true, title: true, orderNo: true } },
                _count: { select: { attempts: true, questions: true } },
            },
        });

        if (!exam) throw ApiError.notFound('Exam not found');
        return this.normalizeExam(exam);
    }

    async exportExamToStudyDeck(examId: string, userId: string, userRole: Role) {
        const exam = await prisma.exam.findUnique({
            where: { id: examId },
            include: {
                trackLinks: { include: { track: true } },
                sections: { select: { id: true, title: true, orderNo: true } },
                questions: {
                    orderBy: { orderNo: 'asc' },
                    include: {
                        section: { select: { id: true, title: true, orderNo: true } },
                    },
                },
            },
        });

        if (!exam) {
            throw ApiError.notFound('Exam not found');
        }

        if (userRole !== 'ADMIN' && exam.createdBy !== userId) {
            throw ApiError.forbidden('You can only export mock exams you created');
        }

        if (!exam.questions.length) {
            throw ApiError.badRequest('This mock exam has no questions to export');
        }

        const sortedQuestions = exam.questions
            .slice()
            .sort((left, right) => {
                const leftSectionOrder = left.section?.orderNo ?? Number.MAX_SAFE_INTEGER;
                const rightSectionOrder = right.section?.orderNo ?? Number.MAX_SAFE_INTEGER;

                if (leftSectionOrder !== rightSectionOrder) {
                    return leftSectionOrder - rightSectionOrder;
                }

                return left.orderNo - right.orderNo;
            });

        const sectionSummary = exam.sections
            .slice()
            .sort((left, right) => left.orderNo - right.orderNo)
            .map((section) => section.title.trim())
            .filter(Boolean);

        const descriptionParts = [exam.description?.trim()].filter((value): value is string => Boolean(value));
        descriptionParts.push(`Exported from mock exam \"${exam.title}\".`);
        if (sectionSummary.length > 0) {
            descriptionParts.push(`Sections: ${sectionSummary.join(', ')}`);
        }

        const deck = await deckService.createDeck({
            title: `${exam.title} Study Material`,
            description: descriptionParts.join(' '),
            subject: exam.subject || undefined,
            categoryId: exam.categoryId,
            trackIds: exam.trackLinks.map((link) => link.trackId),
            visibility: 'DRAFT',
            questions: sortedQuestions.map((question, index) => {
                const correctChoice = (question.correctChoice || 'A').toUpperCase();
                const answerTextByChoice: Record<string, string | null | undefined> = {
                    A: question.choiceA,
                    B: question.choiceB,
                    C: question.choiceC,
                    D: question.choiceD,
                };

                return {
                    orderNo: index + 1,
                    questionText: question.questionText,
                    imageUrl: question.imageUrl || undefined,
                    choiceA: question.choiceA,
                    choiceB: question.choiceB,
                    choiceC: question.choiceC,
                    choiceD: question.choiceD,
                    correctChoice: ['A', 'B', 'C', 'D'].includes(correctChoice) ? correctChoice : 'A',
                    answerText: answerTextByChoice[correctChoice] || undefined,
                    rationalization: question.rationalization || undefined,
                    points: question.points || 1,
                };
            }),
            createdBy: userId,
        });

        return deck;
    }

    async getSubmissionAnalytics(examId: string, userId: string, userRole: Role) {
        await this.closeExpiredLiveExams();

        const exam = await prisma.exam.findUnique({
            where: { id: examId },
            select: {
                id: true,
                status: true,
                scheduleEnd: true,
                createdBy: true,
            },
        });

        if (!exam) throw ApiError.notFound('Exam not found');
        if (userRole !== 'ADMIN' && userRole !== 'REVIEWER' && exam.createdBy !== userId) {
            throw ApiError.forbidden('You do not have permission to view these submission analytics');
        }

        const now = Date.now();
        const scheduleEndMs = exam.scheduleEnd ? new Date(exam.scheduleEnd).getTime() : null;
        const canStudentsSubmit = exam.status === 'LIVE' && (!scheduleEndMs || scheduleEndMs >= now);

        let submissionMessage = 'Students cannot submit this exam right now.';
        if (exam.status === 'LIVE' && canStudentsSubmit) {
            submissionMessage = exam.scheduleEnd
                ? 'Students can still submit until the exam deadline.'
                : 'Students can still submit. No deadline is currently set.';
        } else if (exam.status === 'CLOSED') {
            submissionMessage = 'Submissions are closed for this exam.';
        } else if (exam.status === 'DRAFT') {
            submissionMessage = 'This exam is still in draft and not open for submissions.';
        } else if (exam.status === 'ARCHIVED') {
            submissionMessage = 'This exam is archived and no longer accepts submissions.';
        } else if (exam.scheduleEnd && scheduleEndMs && scheduleEndMs < now) {
            submissionMessage = 'The submission deadline has already passed.';
        }

        return {
            examStatus: {
                status: exam.status,
                canStudentsSubmit,
                message: submissionMessage,
                scheduleEnd: exam.scheduleEnd,
            },
        };
    }

    /**
     * Get exam for taking — hides correct answers and explanations.
     * `userId` scopes the exam to the reviewee's track; a known exam id is not
     * authorization to sit another program's paper.
     */
    async getExamForAttempt(examId: string, userId: string) {
        await this.closeExpiredLiveExams();

        const exam = await prisma.exam.findUnique({
            where: { id: examId },
            include: {
                trackLinks: { select: { trackId: true } },
                questions: {
                    orderBy: { orderNo: 'asc' },
                    select: {
                        id: true,
                        orderNo: true,
                        questionText: true,
                        imageUrl: true,
                        choiceA: true,
                        choiceB: true,
                        choiceC: true,
                        choiceD: true,
                        section: { select: { id: true, title: true } },
                    },
                },
            },
        });

        if (!exam) throw ApiError.notFound('Exam not found');

        const reviewee = await prisma.user.findUnique({
            where: { id: userId },
            select: { trackId: true },
        });
        if (!isTrackVisible(exam.trackLinks, reviewee?.trackId)) {
            throw ApiError.forbidden('This exam is not available for your program');
        }

        if (exam.status !== 'LIVE') throw ApiError.forbidden('This exam is not currently live');
        if (exam.scheduleStart && exam.scheduleStart.getTime() > Date.now()) {
            throw ApiError.forbidden('This exam is scheduled and has not opened yet');
        }
        if (exam.scheduleEnd && exam.scheduleEnd.getTime() <= Date.now() && !exam.allowRetakes) {
            throw ApiError.forbidden('This exam has closed');
        }

        return {
            ...this.normalizeExam(exam),
            questions: exam.questions.map((q: any) => ({
                id: q.id,
                text: q.questionText,
                imageUrl: q.imageUrl || null,
                choices: [q.choiceA, q.choiceB, q.choiceC, q.choiceD],
                orderIndex: q.orderNo,
                section: q.section?.title || this.defaultSectionTitle,
            })),
        };
    }

    /**
     * Create a new exam with questions.
     */
    async createExam(data: {
        title: string;
        subject: string;
        description?: string | null;
        categoryId?: string | null;
        program?: string;
        trackIds?: string[];
        timeLimit: number;
        feedbackMode: 'IMMEDIATE' | 'AFTER_SUBMIT';
        scheduledDate?: Date;
        deadline?: Date;
        allowRetakes?: boolean;
        isPublished?: boolean;
        sections?: string[];
        questions?: {
            id?: string;
            text: string;
            choices: string[];
            correctAnswer: string;
            explanation?: string;
            section?: string;
            imageUrl?: string;
        }[];
        createdBy: string;
    }) {
        const normalizedQuestions = (data.questions ?? []).map((q) => this.normalizeQuestionPayload(q));

        const exam = await prisma.$transaction(async (tx) => {
            if (data.categoryId) {
                const category = await tx.category.findUnique({ where: { id: data.categoryId } });
                if (!category) {
                    throw ApiError.notFound('Category not found');
                }
            }

            const uniqueTrackIds = Array.from(new Set(data.trackIds || []));
            if (uniqueTrackIds.length > 0) {
                const trackCount = await tx.track.count({ where: { id: { in: uniqueTrackIds }, isActive: true } });
                if (trackCount !== uniqueTrackIds.length) {
                    throw ApiError.badRequest('One or more selected tracks are invalid or inactive');
                }
            }

            const createdExam = await tx.exam.create({
                data: {
                    title: this.toEncodingSafeText(data.title) || data.title,
                    subject: this.toEncodingSafeText(data.subject) || data.subject,
                    description: this.toEncodingSafeText(data.description) ?? null,
                    categoryId: data.categoryId ?? null,
                    programTrack: this.toEncodingSafeText(data.program) || undefined,
                    timeLimitMinutes: data.timeLimit,
                    feedbackMode: data.feedbackMode,
                    scheduleStart: data.scheduledDate,
                    scheduleEnd: data.deadline,
                    allowRetakes: Boolean(data.allowRetakes),
                    status: data.isPublished ? 'LIVE' : 'DRAFT',
                    createdBy: data.createdBy,
                },
            });

            if (uniqueTrackIds.length > 0) {
                await tx.examTrack.createMany({
                    data: uniqueTrackIds.map((trackId) => ({
                        examId: createdExam.id,
                        trackId,
                    })),
                });
            }

            const explicitSections = (data.sections || [])
                .map((section) => this.normalizeSectionTitle(section))
                .filter(Boolean);
            const questionSections = normalizedQuestions
                .map((question) => this.normalizeSectionTitle(question.section))
                .filter(Boolean);
            const sectionTitles = Array.from(new Set([...explicitSections, ...questionSections]));
            if (sectionTitles.length === 0) sectionTitles.push(this.defaultSectionTitle);

            await tx.examSection.createMany({
                data: sectionTitles.map((sectionTitle, index) => ({
                    examId: createdExam.id,
                    title: sectionTitle,
                    orderNo: index + 1,
                })),
            });

            const createdSections = await tx.examSection.findMany({
                where: { examId: createdExam.id },
                orderBy: { orderNo: 'asc' },
            });
            const sectionIdByTitle = new Map(createdSections.map((section) => [this.toSectionKey(section.title), section.id]));
            const defaultSectionId = createdSections[0]?.id;

            if (normalizedQuestions.length > 0) {
                await tx.examQuestion.createMany({
                    data: normalizedQuestions.map((q, index) => ({
                        examId: createdExam.id,
                        sectionId: sectionIdByTitle.get(this.toSectionKey(q.section)) || defaultSectionId!,
                        orderNo: index + 1,
                        questionText: q.text,
                        choiceA: q.choices[0] || '',
                        choiceB: q.choices[1] || '',
                        choiceC: q.choices[2] || '',
                        choiceD: q.choices[3] || '',
                        correctChoice: q.correctAnswer,
                        rationalization: q.explanation,
                        imageUrl: q.imageUrl,
                    })),
                });
            }

            return tx.exam.findUnique({
                where: { id: createdExam.id },
                include: {
                    questions: { orderBy: { orderNo: 'asc' } },
                    creator: { select: { id: true, firstName: true, lastName: true, profilePicture: true } },
                    category: true,
                    trackLinks: { include: { track: true } },
                    sections: { select: { id: true, title: true, orderNo: true } },
                },
            });
        });

        if (exam?.status === 'LIVE') {
            const trackLabels = (exam.trackLinks || []).flatMap((link: any) => [link.track.name, link.track.code].filter(Boolean) as string[]);
            const recipientUserIds = trackLabels.length > 0
                ? await notificationService.getActiveRevieweeIdsByTrackLabels(trackLabels)
                : await notificationService.getActiveRevieweeIds(exam.programTrack || undefined);
            await notificationService.createNotifications({
                recipientUserIds,
                type: 'EXAM_PUBLISHED',
                title: 'New Exam Published',
                message: `A new exam is available: ${exam.title}`,
                link: '/exams',
                entityType: 'exam',
                entityId: exam.id,
                severity: 'INFO',
            });
        }

        return this.normalizeExam(exam);
    }

    /**
     * Update an exam and its questions.
     */
    async updateExam(examId: string, userId: string, userRole: Role, data: {
        title?: string;
        subject?: string;
        description?: string | null;
        categoryId?: string | null;
        program?: string;
        trackIds?: string[];
        timeLimit?: number;
        feedbackMode?: 'IMMEDIATE' | 'AFTER_SUBMIT';
        scheduledDate?: Date;
        deadline?: Date;
        allowRetakes?: boolean;
        isPublished?: boolean;
        status?: 'LIVE' | 'DRAFT' | 'ARCHIVED' | 'CLOSED' | 'PUBLISHED';
        sections?: string[];
        questions?: {
            id?: string;
            text: string;
            choices: string[];
            correctAnswer: string;
            explanation?: string;
            section?: string;
            imageUrl?: string;
        }[];
    }) {
        const normalizedQuestions = data.questions?.map((q) => this.normalizeQuestionPayload(q));

        const exam = await prisma.exam.findUnique({ where: { id: examId } });
        if (!exam) throw ApiError.notFound('Exam not found');
        if (userRole !== 'ADMIN' && exam.createdBy !== userId) {
            throw ApiError.forbidden('You can only edit exams you created');
        }
        const wasLive = (exam.status as string) === 'LIVE';
        if (exam.status === 'LIVE') {
            throw ApiError.forbidden('Published exams cannot be edited');
        }

        const oldQuestions = data.questions
            ? await prisma.examQuestion.findMany({
                  where: { examId },
                  select: { imageUrl: true },
              })
            : [];
        const oldImageUrls = oldQuestions
            .map((q) => q.imageUrl)
            .filter((url): url is string => Boolean(url));

        const updatedExam = await prisma.$transaction(async (tx) => {
            if (data.categoryId) {
                const category = await tx.category.findUnique({ where: { id: data.categoryId } });
                if (!category) {
                    throw ApiError.notFound('Category not found');
                }
            }

            const uniqueTrackIds = data.trackIds ? Array.from(new Set(data.trackIds)) : undefined;
            if (uniqueTrackIds && uniqueTrackIds.length > 0) {
                const trackCount = await tx.track.count({ where: { id: { in: uniqueTrackIds }, isActive: true } });
                if (trackCount !== uniqueTrackIds.length) {
                    throw ApiError.badRequest('One or more selected tracks are invalid or inactive');
                }
            }

            const updateData: any = {
                title: this.toEncodingSafeText(data.title),
                subject: this.toEncodingSafeText(data.subject),
                categoryId: data.categoryId,
                programTrack: this.toEncodingSafeText(data.program),
                timeLimitMinutes: data.timeLimit,
                feedbackMode: data.feedbackMode,
                scheduleStart: data.scheduledDate,
                scheduleEnd: data.deadline,
                allowRetakes: data.allowRetakes,
            };

            // Distinguish "not sent" (leave alone) from an explicit null (clear it).
            if (data.description !== undefined) {
                updateData.description = this.toEncodingSafeText(data.description) ?? null;
            }

            if (typeof data.isPublished === 'boolean') {
                updateData.status = data.isPublished ? 'LIVE' : 'DRAFT';
            } else if (data.status) {
                updateData.status = data.status === 'PUBLISHED' ? 'LIVE' : data.status;
            }

            await tx.exam.update({
                where: { id: examId },
                data: updateData,
            });

            if (uniqueTrackIds) {
                await tx.examTrack.deleteMany({ where: { examId } });
                if (uniqueTrackIds.length > 0) {
                    await tx.examTrack.createMany({
                        data: uniqueTrackIds.map((trackId) => ({ examId, trackId })),
                    });
                }
            }

            if (normalizedQuestions) {
                const existingQuestions = await tx.examQuestion.findMany({
                    where: { examId },
                    select: { id: true, _count: { select: { answers: true } } },
                });
                const existingQuestionIds = new Set(existingQuestions.map((question) => question.id));
                const incomingQuestionIds = normalizedQuestions
                    .map((question) => question.id)
                    .filter((id): id is string => Boolean(id));
                if (new Set(incomingQuestionIds).size !== incomingQuestionIds.length) {
                    throw ApiError.badRequest('Duplicate question IDs are not allowed');
                }
                if (incomingQuestionIds.some((id) => !existingQuestionIds.has(id))) {
                    throw ApiError.badRequest('One or more questions do not belong to this exam');
                }
                const incomingQuestionIdSet = new Set(incomingQuestionIds);
                const removedQuestions = existingQuestions.filter((question) => !incomingQuestionIdSet.has(question.id));
                if (removedQuestions.some((question) => question._count.answers > 0)) {
                    throw ApiError.badRequest('Cannot remove questions that already have answers');
                }

                const explicitSections = (data.sections || [])
                    .map((section) => this.normalizeSectionTitle(section))
                    .filter(Boolean);
                const questionSections = normalizedQuestions
                    .map((question) => this.normalizeSectionTitle(question.section))
                    .filter(Boolean);
                const sectionTitles: string[] = [];
                const seenSectionKeys = new Set<string>();
                for (const title of [...explicitSections, ...questionSections]) {
                    const key = this.toSectionKey(title);
                    if (seenSectionKeys.has(key)) continue;
                    seenSectionKeys.add(key);
                    sectionTitles.push(title);
                }
                if (sectionTitles.length === 0) sectionTitles.push(this.defaultSectionTitle);

                const existingSections = await tx.examSection.findMany({
                    where: { examId },
                    orderBy: { orderNo: 'asc' },
                });
                const existingSectionByKey = new Map(
                    existingSections.map((section) => [this.toSectionKey(section.title), section]),
                );

                // Park existing order numbers out of the way so reordering or
                // moving questions between sections cannot hit the unique constraints.
                for (let index = 0; index < existingSections.length; index++) {
                    await tx.examSection.update({
                        where: { id: existingSections[index].id },
                        data: { orderNo: -(index + 1) },
                    });
                }
                for (let index = 0; index < existingQuestions.length; index++) {
                    await tx.examQuestion.update({
                        where: { id: existingQuestions[index].id },
                        data: { orderNo: -(index + 1) },
                    });
                }

                const sectionIdByKey = new Map<string, string>();
                for (let index = 0; index < sectionTitles.length; index++) {
                    const title = sectionTitles[index];
                    const key = this.toSectionKey(title);
                    const existingSection = existingSectionByKey.get(key);
                    if (existingSection) {
                        await tx.examSection.update({
                            where: { id: existingSection.id },
                            data: { title, orderNo: index + 1 },
                        });
                        sectionIdByKey.set(key, existingSection.id);
                    } else {
                        const createdSection = await tx.examSection.create({
                            data: { examId, title, orderNo: index + 1 },
                        });
                        sectionIdByKey.set(key, createdSection.id);
                    }
                }
                const keptSectionIds = new Set(sectionIdByKey.values());
                const sectionIdsToDelete = existingSections
                    .map((section) => section.id)
                    .filter((id) => !keptSectionIds.has(id));

                const defaultSectionId = sectionIdByKey.get(this.toSectionKey(this.defaultSectionTitle))
                    ?? sectionIdByKey.values().next().value!;

                for (let index = 0; index < normalizedQuestions.length; index++) {
                    const q = normalizedQuestions[index];
                    const questionData = {
                        sectionId: sectionIdByKey.get(this.toSectionKey(q.section)) || defaultSectionId,
                        orderNo: index + 1,
                        questionText: q.text,
                        choiceA: q.choices[0] || '',
                        choiceB: q.choices[1] || '',
                        choiceC: q.choices[2] || '',
                        choiceD: q.choices[3] || '',
                        correctChoice: q.correctAnswer,
                        rationalization: q.explanation,
                        imageUrl: q.imageUrl ?? null,
                    };
                    if (q.id) {
                        await tx.examQuestion.update({ where: { id: q.id }, data: questionData });
                    } else {
                        await tx.examQuestion.create({ data: { examId, ...questionData } });
                    }
                }

                // Move kept questions before removing obsolete sections so the
                // section FK cascade cannot delete them.
                const removedQuestionIds = removedQuestions.map((question) => question.id);
                if (removedQuestionIds.length > 0) {
                    await tx.examQuestion.deleteMany({ where: { id: { in: removedQuestionIds } } });
                }
                if (sectionIdsToDelete.length > 0) {
                    await tx.examSection.deleteMany({ where: { id: { in: sectionIdsToDelete } } });
                }
            }

            return tx.exam.findUnique({
                where: { id: examId },
                include: {
                    questions: { orderBy: { orderNo: 'asc' } },
                    creator: { select: { id: true, firstName: true, lastName: true, profilePicture: true } },
                    trackLinks: { include: { track: true } },
                    sections: { select: { id: true, title: true, orderNo: true } },
                },
            });
        });

        if (oldImageUrls.length > 0) {
            const newImageUrls = new Set(
                normalizedQuestions?.map((q) => q.imageUrl).filter(Boolean) ?? []
            );
            for (const url of oldImageUrls) {
                if (!newImageUrls.has(url)) {
                    cloudinaryService.destroyByUrl(url);
                }
            }
        }

        if (updatedExam?.status === 'LIVE' && !wasLive) {
            const trackLabels = (updatedExam.trackLinks || []).flatMap((link: any) => [link.track.name, link.track.code].filter(Boolean) as string[]);
            const recipientUserIds = trackLabels.length > 0
                ? await notificationService.getActiveRevieweeIdsByTrackLabels(trackLabels)
                : await notificationService.getActiveRevieweeIds(updatedExam.programTrack || undefined);
            await notificationService.createNotifications({
                recipientUserIds,
                type: 'EXAM_PUBLISHED',
                title: 'New Exam Published',
                message: `A new exam is available: ${updatedExam.title}`,
                link: '/exams',
                entityType: 'exam',
                entityId: updatedExam.id,
                severity: 'INFO',
            });
        }

        return this.normalizeExam(updatedExam);
    }

    /**
     * Delete an exam and all related data.
     */
    async deleteExam(examId: string, userId: string, userRole: Role) {
        const exam = await prisma.exam.findUnique({ where: { id: examId } });
        if (!exam) throw ApiError.notFound('Exam not found');
        if (userRole !== 'ADMIN' && exam.createdBy !== userId) {
            throw ApiError.forbidden('You can only delete exams you created');
        }

        const questions = await prisma.examQuestion.findMany({
            where: { examId },
            select: { imageUrl: true },
        });
        const imageUrls = questions
            .map((q) => q.imageUrl)
            .filter((url): url is string => Boolean(url));

        await prisma.exam.delete({ where: { id: examId } });
        for (const url of imageUrls) {
            cloudinaryService.destroyByUrl(url);
        }
        return { id: examId, title: exam.title };
    }
}

export const examService = new ExamService();
