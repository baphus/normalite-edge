import { describe, it, expect, beforeEach } from 'vitest';
import { deleteDB } from 'idb';
import api from '@/lib/axios';
import { getCachedDeck, type DeckCache } from '@/lib/offline-store';
import { loadStudyDeck, toStudySessionMode } from '@/lib/offlineStudy';

vi.mock('@/lib/axios', () => ({
    default: {
        get: vi.fn(),
        post: vi.fn(),
        patch: vi.fn(),
    },
}));

const DB_NAME = 'normalite-offline';

const MOCK_DECK: DeckCache = {
    id: 'deck-1',
    title: 'Gen Ed Set A',
    description: 'Core concepts',
    category: 'General Education',
    questions: [
        {
            id: 'q-1',
            orderNo: 1,
            questionText: 'What is 2 + 2?',
            choiceA: '3',
            choiceB: '4',
            choiceC: '5',
            choiceD: '6',
            correctChoice: 'B',
        },
    ],
    cachedAt: 1700000000000,
};

beforeEach(async () => {
    await deleteDB(DB_NAME);
    vi.mocked(api.get).mockReset();
});

describe('toStudySessionMode', () => {
    it('maps route modes to DeckSessionMode values', () => {
        expect(toStudySessionMode('study')).toBe('VIEW');
        expect(toStudySessionMode('flashcards')).toBe('FLASHCARDS');
        expect(toStudySessionMode('flashcard')).toBe('FLASHCARDS');
        expect(toStudySessionMode('quiz')).toBe('QUIZ');
        expect(toStudySessionMode('QUIZ')).toBe('QUIZ');
        expect(toStudySessionMode(null)).toBe('VIEW');
        expect(toStudySessionMode('unknown')).toBe('VIEW');
    });
});

describe('loadStudyDeck', () => {
    it('fetches online and caches the deck for the user', async () => {
        vi.mocked(api.get).mockResolvedValue({ data: { data: MOCK_DECK } });

        const result = await loadStudyDeck('deck-1', 'user-a', false);

        expect(result.fromCache).toBe(false);
        expect(result.deck?.title).toBe('Gen Ed Set A');
        expect(api.get).toHaveBeenCalledWith('/decks/deck-1?questions=true');

        const cached = await getCachedDeck('user-a', 'deck-1');
        expect(cached?.title).toBe('Gen Ed Set A');
        expect(cached?.questions).toHaveLength(1);
    });

    it('serves the account cache when offline without hitting the network', async () => {
        vi.mocked(api.get).mockResolvedValue({ data: { data: MOCK_DECK } });
        await loadStudyDeck('deck-1', 'user-a', false);
        vi.mocked(api.get).mockReset();

        const result = await loadStudyDeck('deck-1', 'user-a', true);

        expect(result.fromCache).toBe(true);
        expect(result.deck?.id).toBe('deck-1');
        expect(api.get).not.toHaveBeenCalled();
    });

    it('does not leak another account cache when offline', async () => {
        vi.mocked(api.get).mockResolvedValue({ data: { data: MOCK_DECK } });
        await loadStudyDeck('deck-1', 'user-a', false);

        vi.mocked(api.get).mockRejectedValue(new Error('offline'));
        await expect(loadStudyDeck('deck-1', 'user-b', true)).rejects.toThrow('offline');
    });
});
