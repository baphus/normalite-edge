/**
 * The only URL schemes allowed in a rendered `href`.
 *
 * Server data (meeting links, recording links) is not trusted: React escapes
 * text but will happily put `javascript:` in an href. Anything that does not
 * parse as an absolute https URL renders as plain text instead.
 */
export function safeExternalUrl(value: unknown): string | null {
    if (typeof value !== 'string' || !value.trim()) return null;

    try {
        const url = new URL(value);
        if (url.protocol === 'https:') return url.toString();
        // Vite dev only: local conference tools occasionally link http.
        if (import.meta.env.DEV && url.protocol === 'http:') return url.toString();
        return null;
    } catch {
        return null;
    }
}
