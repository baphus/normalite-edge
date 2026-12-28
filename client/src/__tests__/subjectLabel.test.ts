import { describe, expect, it } from 'vitest';
import { subjectLabel } from '@/lib/subjectLabel';

describe('subjectLabel', () => {
    it('returns a real subject, trimmed', () => {
        expect(subjectLabel('Professional Education')).toBe('Professional Education');
        expect(subjectLabel('  General Education  ')).toBe('General Education');
    });

    it('treats the unnamed-section placeholders as no subject', () => {
        // Seeded by the server when an exam has no named sections.
        expect(subjectLabel('Main section')).toBeNull();
        expect(subjectLabel('main section')).toBeNull();
        expect(subjectLabel('GENERAL SECTION')).toBeNull();
    });

    it('returns null for missing values', () => {
        expect(subjectLabel(null)).toBeNull();
        expect(subjectLabel(undefined)).toBeNull();
        expect(subjectLabel('')).toBeNull();
        expect(subjectLabel('   ')).toBeNull();
    });
});
