/**
 * Exam subjects that are really the server's unnamed-section placeholder.
 *
 * Exams created without named sections are seeded with a single section
 * called "Main section" (server: `defaultSectionTitle`), and older rows carry
 * "General section". Neither is a subject a student recognises, so both are
 * treated as "no subject" everywhere a subject is shown.
 */
const PLACEHOLDER_SUBJECTS = new Set(['main section', 'general section']);

/**
 * Single client-side owner of "is this a real subject?".
 *
 * Returns the trimmed subject, or `null` when the value is missing or is the
 * unnamed-section placeholder — callers then fall back to something they can
 * actually show (the exam title, "Full Exam", nothing at all).
 */
export function subjectLabel(raw: string | null | undefined): string | null {
    const subject = raw?.trim();
    if (!subject || PLACEHOLDER_SUBJECTS.has(subject.toLowerCase())) return null;
    return subject;
}
