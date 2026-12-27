const CHOICE_LETTERS = ['A', 'B', 'C', 'D'];

export interface RawQuestionPayload {
    id?: unknown;
    orderNo?: unknown;
    order_no?: unknown;
    orderIndex?: unknown;
    text?: unknown;
    questionText?: unknown;
    question_text?: unknown;
    imageUrl?: unknown;
    image_url?: unknown;
    choices?: unknown;
    options?: unknown;
    choiceA?: unknown;
    choice_a?: unknown;
    choiceB?: unknown;
    choice_b?: unknown;
    choiceC?: unknown;
    choice_c?: unknown;
    choiceD?: unknown;
    choice_d?: unknown;
    correctChoice?: unknown;
    correct_choice?: unknown;
    answerText?: unknown;
    rationalization?: unknown;
    section?: unknown;
}

export interface NormalizedQuestion {
    id: string;
    orderNo: number;
    text: string;
    imageUrl: string | null;
    section: string;
    choices: string[];
    /** Index into `choices` of the correct answer (0 when unknown). */
    answer: number;
    rationalization: string | null;
}

const asChoice = (value: unknown): string => {
    if (value === null || value === undefined) return '';
    return String(value).trim();
};

/** Extract four option slots from whichever legacy payload shape arrived. */
function extractOptionSlots(raw: RawQuestionPayload): string[] {
    const rawChoices = raw.choices;
    if (Array.isArray(rawChoices)) {
        return [0, 1, 2, 3].map((index) => asChoice(rawChoices[index]));
    }

    const options = raw.options;
    const optionObject = options && typeof options === 'object' && !Array.isArray(options)
        ? (options as Record<string, unknown>)
        : null;
    const arrayOptions = Array.isArray(options) ? options : [];

    return [
        raw.choiceA ?? raw.choice_a ?? optionObject?.A ?? optionObject?.a ?? arrayOptions[0],
        raw.choiceB ?? raw.choice_b ?? optionObject?.B ?? optionObject?.b ?? arrayOptions[1],
        raw.choiceC ?? raw.choice_c ?? optionObject?.C ?? optionObject?.c ?? arrayOptions[2],
        raw.choiceD ?? raw.choice_d ?? optionObject?.D ?? optionObject?.d ?? arrayOptions[3],
    ].map(asChoice);
}

function resolveSection(raw: RawQuestionPayload): string {
    if (typeof raw.section === 'string') return raw.section.trim();
    if (raw.section && typeof raw.section === 'object') {
        const title = (raw.section as { title?: unknown }).title;
        return typeof title === 'string' ? title.trim() : '';
    }
    return '';
}

/**
 * Normalize legacy question payloads shared by exam-taking and study decks.
 * Accepts alias keys (`questionText`/`question_text`, `choiceA`/`choice_a`,
 * `options` object/array, etc.) and yields one canonical shape.
 */
export function normalizeQuestionPayload(
    raw: RawQuestionPayload,
    fallback: { id?: string; orderNo?: number } = {},
): NormalizedQuestion {
    const slots = extractOptionSlots(raw);
    const answerText = typeof raw.answerText === 'string' ? raw.answerText.trim() : '';

    let choices = slots.filter((choice) => choice.length > 0);
    const keptSlotIndexes = slots
        .map((choice, index) => (choice.length > 0 ? index : -1))
        .filter((index) => index >= 0);

    if (choices.length === 0 && answerText) {
        choices = [answerText];
        keptSlotIndexes.push(0);
    }

    const correctRaw = String(raw.correctChoice ?? raw.correct_choice ?? '').trim().toUpperCase();
    const letterSlot = CHOICE_LETTERS.indexOf(correctRaw);
    let answerSlot = letterSlot >= 0 && slots[letterSlot] ? letterSlot : -1;
    if (answerSlot < 0 && answerText) {
        answerSlot = slots.findIndex((choice) => choice.toLowerCase() === answerText.toLowerCase());
    }
    if (answerSlot < 0) {
        answerSlot = keptSlotIndexes[0] ?? -1;
    }
    const keptIndex = keptSlotIndexes.indexOf(answerSlot);

    const rawOrder = Number(raw.orderNo ?? raw.order_no ?? raw.orderIndex ?? fallback.orderNo ?? 0);
    const orderNo = Number.isFinite(rawOrder) ? rawOrder : (fallback.orderNo ?? 0);

    const rawId = raw.id;
    const id = rawId === null || rawId === undefined || rawId === ''
        ? (fallback.id ?? '')
        : String(rawId);

    const rawImage = raw.imageUrl ?? raw.image_url;
    const rawText = raw.text ?? raw.questionText ?? raw.question_text ?? '';
    const rawRationalization = raw.rationalization;

    return {
        id,
        orderNo,
        text: String(rawText),
        imageUrl: rawImage ? String(rawImage) : null,
        section: resolveSection(raw),
        choices,
        answer: keptIndex >= 0 ? keptIndex : 0,
        rationalization: rawRationalization ? String(rawRationalization) : null,
    };
}
