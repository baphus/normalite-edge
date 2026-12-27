import { describe, it, expect } from 'vitest';
import { normalizeQuestionPayload } from '@/lib/normalizeQuestion';

describe('normalizeQuestionPayload', () => {
    it('normalizes explicit choice columns and maps the answer letter', () => {
        const result = normalizeQuestionPayload({
            id: 'q1',
            orderNo: 2,
            questionText: 'Capital of the Philippines?',
            choiceA: ' Cebu ',
            choiceB: 'Manila',
            choiceC: '',
            choiceD: 'Davao',
            correctChoice: 'b',
            rationalization: 'Manila is the capital.',
            section: { title: 'History' },
        });
        expect(result).toEqual({
            id: 'q1',
            orderNo: 2,
            text: 'Capital of the Philippines?',
            imageUrl: null,
            section: 'History',
            choices: ['Cebu', 'Manila', 'Davao'],
            answer: 1,
            rationalization: 'Manila is the capital.',
        });
    });

    it('remaps a letter answer when an earlier choice slot is blank', () => {
        const result = normalizeQuestionPayload({
            choiceA: 'One',
            choiceB: '',
            choiceC: 'Three',
            choiceD: 'Four',
            correctChoice: 'C',
        });
        expect(result.choices).toEqual(['One', 'Three', 'Four']);
        expect(result.answer).toBe(1);
    });

    it('reads options objects, arrays and `choices` with precedence', () => {
        const fromObject = normalizeQuestionPayload({ options: { a: '1', b: '2' }, answerText: '2' });
        expect(fromObject.choices).toEqual(['1', '2']);
        expect(fromObject.answer).toBe(1);

        const fromArray = normalizeQuestionPayload({ options: ['x', 'y'], correct_choice: 'B' });
        expect(fromArray.choices).toEqual(['x', 'y']);
        expect(fromArray.answer).toBe(1);

        const fromChoices = normalizeQuestionPayload({
            choices: ['first', 'second'],
            choiceA: 'ignored',
            correctChoice: 'A',
        });
        expect(fromChoices.choices).toEqual(['first', 'second']);
        expect(fromChoices.answer).toBe(0);
    });

    it('falls back to answerText as the only option', () => {
        const result = normalizeQuestionPayload({ question_text: 'True or false?', answerText: 'True' });
        expect(result.text).toBe('True or false?');
        expect(result.choices).toEqual(['True']);
        expect(result.answer).toBe(0);
    });

    it('uses legacy aliases and caller fallbacks for id and order', () => {
        const result = normalizeQuestionPayload(
            { question_text: 'Legacy', image_url: 'https://img.test/x.png', order_no: 7 },
            { id: 'q-9', orderNo: 9 },
        );
        expect(result.id).toBe('q-9');
        expect(result.orderNo).toBe(7);
        expect(result.imageUrl).toBe('https://img.test/x.png');
        expect(result.rationalization).toBeNull();
    });

    it('defaults to the first option when the answer cannot be resolved', () => {
        const result = normalizeQuestionPayload({ text: 'Q', choices: ['a', 'b'], correctChoice: 'Z' });
        expect(result.answer).toBe(0);
    });
});
