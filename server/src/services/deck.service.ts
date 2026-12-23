import { DeckSessionMode, DeckSessionStatus, Prisma, Role, Visibility } from '@prisma/client';
import prisma from '../config/db';
import { ApiError } from '../utils/ApiError';
import { cloudinaryService } from './cloudinary.service';
import { notificationService } from './notification.service';
import { streakService } from './streak.service';
import { buildDeckListWhere, buildTrackVisibilityFilter, isTrackVisible } from './revieweeVisibility';

export class DeckService {
    private normalizeDeck(deck: any) {
        return {
            ...deck,
            categoryCode: deck.category?.id || null,
            category: deck.category?.name || 'No Category',
            tracks: (deck.trackLinks || []).map((link: any) => ({
                id: link.track.id,
                name: link.track.name,
                code: link.track.code,
            })),
            trackIds: (deck.trackLinks || []).map((link: any) => link.track.id),
            creator: deck.creator
                ? {
                    ...deck.creator,
                    name: `${deck.creator.firstName} ${deck.creator.lastName}`.trim(),
                }
                : undefined,
            totalItems: deck._count?.questions ?? deck.questions?.length ?? 0,
        };
    }

    private normalizeSession(session: any) {
        return {
            ...session,
            summary: {
                score: session.score,
                totalItems: session.totalItems,
                viewedItems: (session.items || []).filter((item: any) => item.wasViewed).length,
                correctItems: (session.items || []).filter((item: any) => item.isCorrect === true).length,
            },
        };
    }

    async listDecks(params: {
        page?: number;
        limit?: number;
        subject?: string;
        categoryId?: string;
        trackId?: string;
        search?: string;
        visibility?: Visibility;
        createdBy?: string;
        revieweeOnlyPublished?: boolean;
        /**
         * The reviewee's own user id. Their track is read from the user row here —
         * `req.user` carries no track, so deriving it from the request silently
         * disabled the restriction. See `revieweeVisibility.ts`.
         */
        revieweeId?: string;
    }) {
        const page = params.page || 1;
        const limit = params.limit || 20;
        const skip = (page - 1) * limit;

        let revieweeTrackId: string | null = null;
        if (params.revieweeOnlyPublished && params.revieweeId) {
            const reviewee = await prisma.user.findUnique({
                where: { id: params.revieweeId },
                select: { trackId: true },
            });
            revieweeTrackId = reviewee?.trackId ?? null;
        }

        const where = buildDeckListWhere({
            subject: params.subject,
            categoryId: params.categoryId,
            trackId: params.trackId,
            search: params.search,
            visibility: params.visibility,
            createdBy: params.createdBy,
            revieweeOnlyPublished: params.revieweeOnlyPublished,
            revieweeTrackId,
        });

        const [decks, total] = await Promise.all([
            prisma.studyDeck.findMany({
                where,
                include: {
                    creator: { select: { id: true, firstName: true, lastName: true, profilePicture: true } },
                    category: true,
                    trackLinks: { include: { track: true } },
                    _count: { select: { questions: true } },
                },
                skip,
                take: limit,
                orderBy: { createdAt: 'desc' },
            }),
            prisma.studyDeck.count({ where }),
        ]);

        return {
            decks: decks.map((deck) => this.normalizeDeck(deck)),
            total,
            page,
            limit,
        };
    }

    async getDeck(id: string, includeQuestions = true, requester?: { userId: string; role: Role }) {
        // A known deck id is not authorization. Reviewees get the same rule the
        // list endpoint applies: published, and in their track (or untracked).
        const where: Prisma.StudyDeckWhereInput = { id };
        if (requester?.role === 'REVIEWEE') {
            const reviewee = await prisma.user.findUnique({
                where: { id: requester.userId },
                select: { trackId: true },
            });
            where.visibility = 'PUBLISHED';
            where.AND = [buildTrackVisibilityFilter(reviewee?.trackId)];
        }

        const deck = await prisma.studyDeck.findFirst({
            where,
            include: {
                creator: { select: { id: true, firstName: true, lastName: true, profilePicture: true } },
                category: true,
                trackLinks: { include: { track: true } },
                questions: includeQuestions ? { orderBy: { orderNo: 'asc' } } : false,
                _count: { select: { questions: true } },
            },
        });

        if (!deck) throw ApiError.notFound('Study deck not found');
        return this.normalizeDeck(deck);
    }

    async createDeck(data: {
        title: string;
        description?: string | null;
        subject?: string | null;
        categoryId?: string | null;
        visibility?: Visibility;
        trackIds?: string[];
        questions?: {
            id?: string;
            orderNo?: number;
            questionText: string;
            imageUrl?: string;
            choiceA?: string;
            choiceB?: string;
            choiceC?: string;
            choiceD?: string;
            correctChoice?: string;
            answerText?: string;
            rationalization?: string;
            points?: number;
        }[];
        createdBy: string;
    }) {
        const deck = await prisma.$transaction(async (tx) => {
            const uniqueTrackIds = Array.from(new Set(data.trackIds || []));
            if (uniqueTrackIds.length > 0) {
                const trackCount = await tx.track.count({ where: { id: { in: uniqueTrackIds }, isActive: true } });
                if (trackCount !== uniqueTrackIds.length) {
                    throw ApiError.badRequest('One or more selected tracks are invalid or inactive');
                }
            }

            const createdDeck = await tx.studyDeck.create({
                data: {
                    title: data.title,
                    description: data.description ?? null,
                    subject: data.subject ?? null,
                    categoryId: data.categoryId,
                    visibility: data.visibility || 'DRAFT',
                    createdBy: data.createdBy,
                },
            });

            if (uniqueTrackIds.length > 0) {
                await tx.studyDeckTrack.createMany({
                    data: uniqueTrackIds.map((trackId) => ({
                        deckId: createdDeck.id,
                        trackId,
                    })),
                });
            }

            if (data.questions && data.questions.length > 0) {
                await tx.studyDeckQuestion.createMany({
                    data: data.questions.map((question, index) => ({
                        deckId: createdDeck.id,
                        orderNo: question.orderNo ?? index + 1,
                        questionText: question.questionText,
                        imageUrl: question.imageUrl,
                        choiceA: question.choiceA,
                        choiceB: question.choiceB,
                        choiceC: question.choiceC,
                        choiceD: question.choiceD,
                        correctChoice: question.correctChoice,
                        answerText: question.answerText,
                        rationalization: question.rationalization,
                        points: question.points ?? 1,
                    })),
                });
            }

            return tx.studyDeck.findUnique({
                where: { id: createdDeck.id },
                include: {
                    creator: { select: { id: true, firstName: true, lastName: true, profilePicture: true } },
                    category: true,
                    trackLinks: { include: { track: true } },
                    questions: { orderBy: { orderNo: 'asc' } },
                    _count: { select: { questions: true } },
                },
            });
        });

        if (deck?.visibility === 'PUBLISHED') {
            const recipientUserIds = await notificationService.getActiveRevieweeIdsByTrackLabels(
                (deck.trackLinks || []).flatMap((link: any) => [link.track.name, link.track.code].filter(Boolean) as string[])
            );
            await notificationService.createNotifications({
                recipientUserIds,
                type: 'DECK_PUBLISHED',
                title: 'New Study Deck Published',
                message: `A new study deck is available: ${deck.title}`,
                link: '/study',
                entityType: 'study_deck',
                entityId: deck.id,
                severity: 'INFO',
            });
        }

        return this.normalizeDeck(deck);
    }

    async updateDeck(
        deckId: string,
        userId: string,
        userRole: Role,
        data: {
            title?: string;
            description?: string | null;
            subject?: string | null;
            categoryId?: string | null;
            visibility?: Visibility;
            trackIds?: string[];
            questions?: {
                id?: string;
                orderNo?: number;
                questionText: string;
                imageUrl?: string;
                choiceA?: string;
                choiceB?: string;
                choiceC?: string;
                choiceD?: string;
                correctChoice?: string;
                answerText?: string;
                rationalization?: string;
                points?: number;
            }[];
        }
    ) {
        const existingDeck = await prisma.studyDeck.findUnique({ where: { id: deckId } });
        if (!existingDeck) throw ApiError.notFound('Study deck not found');
        if (userRole !== 'ADMIN' && existingDeck.createdBy !== userId) {
            throw ApiError.forbidden('You can only edit study decks you created');
        }

        const wasPublished = existingDeck.visibility === 'PUBLISHED';

        const oldQuestions = data.questions
            ? await prisma.studyDeckQuestion.findMany({
                  where: { deckId },
                  select: { imageUrl: true },
              })
            : [];
        const oldImageUrls = oldQuestions
            .map((q) => q.imageUrl)
            .filter((url): url is string => Boolean(url));

        const updatedDeck = await prisma.$transaction(async (tx) => {
            const uniqueTrackIds = data.trackIds ? Array.from(new Set(data.trackIds)) : undefined;
            if (uniqueTrackIds && uniqueTrackIds.length > 0) {
                const trackCount = await tx.track.count({ where: { id: { in: uniqueTrackIds }, isActive: true } });
                if (trackCount !== uniqueTrackIds.length) {
                    throw ApiError.badRequest('One or more selected tracks are invalid or inactive');
                }
            }

            const deckUpdateData: Prisma.StudyDeckUncheckedUpdateInput = {
                title: data.title,
                categoryId: data.categoryId,
                visibility: data.visibility,
            };

            // Distinguish "not sent" (leave alone) from an explicit null (clear it).
            if (data.description !== undefined) deckUpdateData.description = data.description;
            if (data.subject !== undefined) deckUpdateData.subject = data.subject;

            await tx.studyDeck.update({
                where: { id: deckId },
                data: deckUpdateData,
            });

            if (uniqueTrackIds) {
                await tx.studyDeckTrack.deleteMany({ where: { deckId } });
                if (uniqueTrackIds.length > 0) {
                    await tx.studyDeckTrack.createMany({
                        data: uniqueTrackIds.map((trackId) => ({ deckId, trackId })),
                    });
                }
            }

            if (data.questions) {
                const existingQuestions = await tx.studyDeckQuestion.findMany({
                    where: { deckId },
                    select: { id: true, _count: { select: { sessionItems: true } } },
                });
                const existingQuestionIds = new Set(existingQuestions.map((question) => question.id));
                const incomingQuestionIds = data.questions
                    .map((question) => question.id)
                    .filter((id): id is string => Boolean(id));
                if (new Set(incomingQuestionIds).size !== incomingQuestionIds.length) {
                    throw ApiError.badRequest('Duplicate question IDs are not allowed');
                }
                if (incomingQuestionIds.some((id) => !existingQuestionIds.has(id))) {
                    throw ApiError.badRequest('One or more questions do not belong to this deck');
                }
                const incomingQuestionIdSet = new Set(incomingQuestionIds);
                const removedQuestions = existingQuestions.filter((question) => !incomingQuestionIdSet.has(question.id));
                if (removedQuestions.some((question) => question._count.sessionItems > 0)) {
                    throw ApiError.badRequest('Cannot remove questions that have been used in a study session');
                }

                // Park existing order numbers so reordering cannot hit the unique constraint.
                for (let index = 0; index < existingQuestions.length; index++) {
                    await tx.studyDeckQuestion.update({
                        where: { id: existingQuestions[index].id },
                        data: { orderNo: -(index + 1) },
                    });
                }

                const removedQuestionIds = removedQuestions.map((question) => question.id);
                if (removedQuestionIds.length > 0) {
                    await tx.studyDeckQuestion.deleteMany({ where: { id: { in: removedQuestionIds } } });
                }

                for (let index = 0; index < data.questions.length; index++) {
                    const question = data.questions[index];
                    const questionData = {
                        orderNo: question.orderNo ?? index + 1,
                        questionText: question.questionText,
                        imageUrl: question.imageUrl ?? null,
                        choiceA: question.choiceA ?? null,
                        choiceB: question.choiceB ?? null,
                        choiceC: question.choiceC ?? null,
                        choiceD: question.choiceD ?? null,
                        correctChoice: question.correctChoice ?? null,
                        answerText: question.answerText ?? null,
                        rationalization: question.rationalization ?? null,
                        points: question.points ?? 1,
                    };
                    if (question.id) {
                        await tx.studyDeckQuestion.update({ where: { id: question.id }, data: questionData });
                    } else {
                        await tx.studyDeckQuestion.create({ data: { deckId, ...questionData } });
                    }
                }
            }

            return tx.studyDeck.findUnique({
                where: { id: deckId },
                include: {
                    creator: { select: { id: true, firstName: true, lastName: true, profilePicture: true } },
                    category: true,
                    trackLinks: { include: { track: true } },
                    questions: { orderBy: { orderNo: 'asc' } },
                    _count: { select: { questions: true } },
                },
            });
        });

        if (oldImageUrls.length > 0) {
            const newImageUrls = new Set(
                data.questions?.map((q) => q.imageUrl).filter(Boolean) ?? []
            );
            for (const url of oldImageUrls) {
                if (!newImageUrls.has(url)) {
                    cloudinaryService.destroyByUrl(url);
                }
            }
        }

        if (updatedDeck?.visibility === 'PUBLISHED' && !wasPublished) {
            const recipientUserIds = await notificationService.getActiveRevieweeIdsByTrackLabels(
                (updatedDeck.trackLinks || []).flatMap((link: any) => [link.track.name, link.track.code].filter(Boolean) as string[])
            );
            await notificationService.createNotifications({
                recipientUserIds,
                type: 'DECK_PUBLISHED',
                title: 'New Study Deck Published',
                message: `A new study deck is available: ${updatedDeck.title}`,
                link: '/study',
                entityType: 'study_deck',
                entityId: updatedDeck.id,
                severity: 'INFO',
            });
        }

        return this.normalizeDeck(updatedDeck);
    }

    async deleteDeck(deckId: string, userId: string, userRole: Role) {
        const deck = await prisma.studyDeck.findUnique({ where: { id: deckId } });
        if (!deck) throw ApiError.notFound('Study deck not found');
        if (userRole !== 'ADMIN' && deck.createdBy !== userId) {
            throw ApiError.forbidden('You can only delete study decks you created');
        }

        const questions = await prisma.studyDeckQuestion.findMany({
            where: { deckId },
            select: { imageUrl: true },
        });
        const imageUrls = questions
            .map((q) => q.imageUrl)
            .filter((url): url is string => Boolean(url));

        await prisma.studyDeck.delete({ where: { id: deckId } });
        for (const url of imageUrls) {
            cloudinaryService.destroyByUrl(url);
        }
        return { id: deckId };
    }

    async startDeckSession(userId: string, deckId: string, mode: DeckSessionMode) {
        const deck = await prisma.studyDeck.findUnique({
            where: { id: deckId },
            include: {
                trackLinks: { select: { trackId: true } },
                _count: { select: { questions: true } },
            },
        });

        if (!deck) throw ApiError.notFound('Study deck not found');
        if (deck.visibility !== 'PUBLISHED') {
            throw ApiError.forbidden('Study deck is not published');
        }

        const reviewee = await prisma.user.findUnique({
            where: { id: userId },
            select: { trackId: true },
        });
        if (!isTrackVisible(deck.trackLinks, reviewee?.trackId)) {
            throw ApiError.forbidden('This study deck is not available for your program');
        }

        const existing = await prisma.deckSession.findFirst({
            where: { userId, deckId, mode, status: 'IN_PROGRESS' },
            include: {
                deck: true,
                items: {
                    include: {
                        deckQuestion: true,
                    },
                },
            },
            orderBy: { startedAt: 'desc' },
        });

        if (existing) {
            return {
                ...this.normalizeSession(existing),
                resumed: true,
            };
        }

        const session = await prisma.deckSession.create({
            data: {
                userId,
                deckId,
                mode,
                status: 'IN_PROGRESS',
                totalItems: deck._count.questions,
                lastSavedAt: new Date(),
            },
            include: {
                deck: true,
                items: {
                    include: {
                        deckQuestion: true,
                    },
                },
            },
        });

        return {
            ...this.normalizeSession(session),
            resumed: false,
        };
    }

    async getDeckSession(sessionId: string, userId: string, userRole: Role) {
        const session = await prisma.deckSession.findUnique({
            where: { id: sessionId },
            include: {
                deck: true,
                items: {
                    include: {
                        deckQuestion: true,
                    },
                },
            },
        });

        if (!session) throw ApiError.notFound('Deck session not found');
        if (userRole !== 'ADMIN' && session.userId !== userId) {
            throw ApiError.forbidden('Not your deck session');
        }

        return this.normalizeSession(session);
    }

    /**
     * Index a deck's questions by id so a session payload can only touch its
     * own deck, and correctness is derived here instead of trusted from the
     * client. Without this, any known question id from another deck could be
     * attached to a session and later returned with its answer.
     */
    private async loadDeckQuestionIndex(deckId: string) {
        const rows = await prisma.studyDeckQuestion.findMany({
            where: { deckId },
            select: { id: true, correctChoice: true },
        });
        return new Map(rows.map((row) => [row.id, row]));
    }

    private buildSessionItemData(
        item: {
            questionId: string;
            wasViewed?: boolean;
            selectedChoice?: 'A' | 'B' | 'C' | 'D' | null;
        },
        questions: Map<string, { id: string; correctChoice: string | null }>,
    ) {
        const question = questions.get(item.questionId);
        if (!question) {
            throw ApiError.badRequest('Session items must belong to this deck');
        }

        const selectedChoice = item.selectedChoice ?? null;
        const isCorrect = selectedChoice && question.correctChoice
            ? selectedChoice === question.correctChoice
            : null;

        return {
            wasViewed: item.wasViewed ?? true,
            selectedChoice,
            isCorrect,
            interactedAt: new Date(),
        };
    }

    async saveDeckSession(
        sessionId: string,
        userId: string,
        data: {
            currentIndex?: number;
            score?: number;
            totalItems?: number;
            items?: {
                questionId: string;
                wasViewed?: boolean;
                selectedChoice?: 'A' | 'B' | 'C' | 'D' | null;
                isCorrect?: boolean | null;
            }[];
        }
    ) {
        const session = await prisma.deckSession.findUnique({ where: { id: sessionId } });
        if (!session) throw ApiError.notFound('Deck session not found');
        if (session.userId !== userId) throw ApiError.forbidden('Not your deck session');
        if (session.status !== 'IN_PROGRESS') throw ApiError.badRequest('Cannot save a completed/ended session');

        const questions = await this.loadDeckQuestionIndex(session.deckId);

        await prisma.$transaction(async (tx) => {
            if (data.items && data.items.length > 0) {
                for (const item of data.items) {
                    const itemData = this.buildSessionItemData(item, questions);
                    await tx.deckSessionItem.upsert({
                        where: {
                            sessionId_deckQuestionId: {
                                sessionId,
                                deckQuestionId: item.questionId,
                            },
                        },
                        update: itemData,
                        create: {
                            sessionId,
                            deckQuestionId: item.questionId,
                            ...itemData,
                        },
                    });
                }
            }

            const scoredItems = await tx.deckSessionItem.findMany({
                where: { sessionId },
                select: { isCorrect: true },
            });

            await tx.deckSession.update({
                where: { id: sessionId },
                data: {
                    currentIndex: data.currentIndex,
                    score: scoredItems.filter((item) => item.isCorrect === true).length,
                    totalItems: questions.size,
                    lastSavedAt: new Date(),
                },
            });
        });

        return this.getDeckSession(sessionId, userId, 'REVIEWEE');
    }

    async endDeckSession(
        sessionId: string,
        userId: string,
        data: {
            status?: DeckSessionStatus;
            currentIndex?: number;
            score?: number;
            totalItems?: number;
            items?: {
                questionId: string;
                wasViewed?: boolean;
                selectedChoice?: 'A' | 'B' | 'C' | 'D' | null;
                isCorrect?: boolean | null;
            }[];
        },
        timezoneOffsetMinutes: number = 0,
    ) {
        const session = await prisma.deckSession.findUnique({
            where: { id: sessionId },
            include: {
                items: {
                    select: { wasViewed: true },
                },
            },
        });
        if (!session) throw ApiError.notFound('Deck session not found');
        if (session.userId !== userId) throw ApiError.forbidden('Not your deck session');
        if (session.status !== 'IN_PROGRESS') throw ApiError.badRequest('Session is already finalized');

        const questions = await this.loadDeckQuestionIndex(session.deckId);

        await prisma.$transaction(async (tx) => {
            if (data.items && data.items.length > 0) {
                for (const item of data.items) {
                    const itemData = this.buildSessionItemData(item, questions);
                    await tx.deckSessionItem.upsert({
                        where: {
                            sessionId_deckQuestionId: {
                                sessionId,
                                deckQuestionId: item.questionId,
                            },
                        },
                        update: itemData,
                        create: {
                            sessionId,
                            deckQuestionId: item.questionId,
                            ...itemData,
                        },
                    });
                }
            }

            const scoredItems = await tx.deckSessionItem.findMany({
                where: { sessionId },
                select: { isCorrect: true },
            });

            await tx.deckSession.update({
                where: { id: sessionId },
                data: {
                    status: data.status || 'ENDED',
                    endedAt: new Date(),
                    currentIndex: data.currentIndex,
                    score: scoredItems.filter((item) => item.isCorrect === true).length,
                    totalItems: questions.size,
                    lastSavedAt: new Date(),
                },
            });
        });

        // Only record streak if the user actually viewed items (gamification
        // integrity). Items may have been written by earlier saves rather than
        // this final payload, so count both the payload items and stored ones.
        const viewedInPayload = (data.items ?? []).filter((item) => item.wasViewed !== false).length;
        const viewedInSession = (session?.items ?? []).filter((item) => item.wasViewed).length;
        const viewedItems = Math.max(viewedInPayload, viewedInSession);

        if (data.status === 'COMPLETED' && viewedItems > 0) {
            streakService.recordActivity(userId, 'DECK_SESSION', timezoneOffsetMinutes).catch((err) => console.error('[streak] DECK_SESSION recordActivity failed:', err));
        }

        return this.getDeckSession(sessionId, userId, 'REVIEWEE');
    }
}

export const deckService = new DeckService();
