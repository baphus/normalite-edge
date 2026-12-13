# Audit remediation — December 2026

Fixes the findings from the maintainability and security audit. No new feature
scope; each item is the smallest change that closes the hole.

## Authorization

1. `GET /exams/:id` is staff-only. Reviewees use `GET /exams/:id/take`, which
   never returns `correctChoice` or `rationalization`.
2. `getExamForAttempt` and `startAttempt` check `ExamTrack` visibility via
   `isTrackVisible`. A known exam id cannot open another program's paper.
3. `GET /decks/:id` applies the same rule as the list endpoint for reviewees:
   `PUBLISHED` plus track visibility. Wrong or foreign ids answer 404.
4. Deck session save/end only accept question ids that belong to the session's
   deck. Correctness is derived from the stored answer key, not the client.
5. Daily-question selection and answer checking share one predicate: live exam,
   inside its schedule window, and visible to the reviewee's track. The legacy
   `programTrack` string is no longer an authorization input.

## Rate limiting

5. The pre-auth limiter keys by IP only. The old key read `sub` from an
   unverified JWT, so a forged token minted a fresh bucket per request.
6. Authenticated traffic also passes a per-user limiter after `authenticate`
   (600 requests / 15 min), restoring a fair quota without trusting token data.
7. Limiter counters, SSE tickets and live notifications remain in process
   memory, so `server/render.yaml` pins `numInstances: 1`. Scaling out requires
   a shared store first; the comment in the blueprint says so.

## Shared-browser data

7. Offline deck cache, progress and sync queue are keyed `userId:id`. The
   IndexedDB upgrade (v1 → v2) drops the unscoped stores rather than guessing an
   owner. Sign-out clears the account's decks, progress, queue, dashboard stats
   and exam drafts.
8. Exam localStorage drafts are namespaced by user id and tolerate storage
   failures (private mode, quota).

## Input and output

9. Uploads accept PNG/JPEG/WebP only, with one 1.4MB byte limit on the client
   (~1.9MB base64) that fits the server's 2MB body and 2,000,000-character cap.
10. Meeting and recording links render only when they parse as `https:` (plus
    `http:` in dev) via `client/src/lib/safeUrl.ts`.

## Dependencies

11. Server: Express 5.3.0 (proxy-addr 2.0.8), Zod 4.6.7. `npm audit --omit=dev`
    is down to 3 highs from `prisma` → `@prisma/config` → `effect`; that chain is
    the migration CLI, not request-handling code. No fix exists without
    downgrading Prisma, so it is tracked and CI gates on critical.
12. Client: Axios 1.22, React Router 7.18.7, Zod 4.6.7, ExcelJS 4.4, plus
    `overrides.unzipper` 0.12.5. `npm audit --omit=dev` reports 0 high / 0
    critical; the remaining moderates are ExcelJS's archive writer
    (archiver/glob/uuid), which only runs when exporting a workbook we generate.

## Operations

13. Deployment docs use `server/.env.example` as the source of truth; legacy
    JWT/Google variables are gone.
14. Node >= 20 is declared in both manifests and the local setup guide.
15. `.github/workflows/ci.yml` runs build, tests, lint and a critical-level
    production audit for each package on every PR and push to `main`.

## Deliberately not changed

- `attempt.service.ts` still holds the exam lifecycle in one module. Splitting
  it is a refactor with live-exam risk, not a fix; the authorization holes were
  closed in place.
- Auto-submit still updates answers one by one. Correct under advisory locking;
  a set-based rewrite is an optimization for larger deadlines.
- ExcelJS is already loaded through a dynamic `import()` in
  `examReportExport.ts`, so it is not in the main bundle.
- The main client chunk is still ~2.26MB (654KB gzip). Splitting routes or the
  charting pages is a performance task, not a security fix; the 500KB warning is
  tracked here rather than silenced.
- Offline queue records for the signing-out account are deleted with the rest
  of its cache. A truly offline sign-out loses unsynced progress; keeping it
  would hand it to the next account.
- Existing `http://` conference links are stored but not rendered in production
  (`safeExternalUrl` allows https only). Re-save them as https.
