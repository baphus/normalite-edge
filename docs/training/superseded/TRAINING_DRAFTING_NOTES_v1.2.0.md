# Training Program — Drafting Notes, Version History, and Checklist

**Version:** 1.2.0
**Date:** 2026-08-26
**Companion to:** `TRAINING_PROGRAM_v1.1.0.md`
**Status:** Internal working notes — **not for transmittal to the University**

## Changelog

- **v1.2.0 (2026-08-26):** Rewritten for the consolidated single-document package. Carries the
  version history of the client document, which by instruction no longer contains a changelog of
  its own. Records the disposition of an independent review.
- v1.1.0 (2026-08-26): Session 4 restructured into user-role tracks. *(Superseded.)*
- v1.0.0 (2026-08-26): Initial notes for the training-engagement package. *(Superseded.)*

---

## 1. Read this first

The Contract of Service route is closed. This package replaces it with a **resource-person
engagement**: an honorarium for teaching hours, with the platform transferred separately and
gratuitously.

**The single gating question is at §3.1.** Ask it before committing four Saturdays.

**I am not a lawyer and the Deed at Annex B has not been reviewed by counsel.** It is a populated
draft. CNU's Legal Office should review it before execution; §6 is the review agenda.

---

## 2. Version history of the client document

The client document carries no changelog, by instruction. The record lives here.

| Version | Date | Change |
|---|---|---|
| Package v1.0.0 | 2026-08-26 | Eight separate documents: package contents, activity proposal, training design, resource person profile, deed of assignment, attendance record, evaluation form, terminal report. |
| Package v1.1.0 | 2026-08-26 | Final day restructured to train the platform's three user roles in sequential hands-on tracks, with the turnover as the closing activity. Deployment and operations content moved into the administrators' track. LO6 rewritten. |
| **Program v1.0.0** | 2026-08-26 | **Consolidated to a single document.** Proposal and training design merged into one narrative to remove duplicated sections; the remaining documents became Annexes A to E. Changelogs removed from the client document. Rendered in black throughout under a new `formal` typographic profile. |
| **Program v1.1.0** | 2026-08-26 | **Independent review applied.** See §5. Principal changes: the paid deliverable reframed away from the software; change control added; setup clinic added; the Deed substantially strengthened; attendance evidence corrected; two annexes added; several factual errors in the profile corrected. |

Superseded sources are retained under `docs/training/superseded/`.

---

## 3. Do these before anything routes

### 3.1 If the internship is with CNU — ask Accounting first

**This gates everything.** Agencies commonly restrict paying an honorarium to a person already
receiving an allowance or stipend from the same agency. If the internship is with CNU, ask the
Accounting Office directly whether they can pay a resource-person honorarium to an incumbent
intern, and what documentation they require.

Cheap to ask now. Expensive to discover after four Saturdays are delivered.

### 3.2 Ask for their rate schedule — do not propose a rate

No peso figure appears anywhere in the client document, by design. Section 13 expresses the
honorarium as *contact hours × the University's approved rate*, with the rate blank.

SUCs pay resource persons from an internal approved schedule tied to the speaker's standing.
Proposing a number invites two bad outcomes: too high and it is bounced, too low and the ceiling is
set permanently. Asking for the schedule is an ordinary administrative request.

Confirm in writing: the applicable rate; whether preparation time is compensable *(assume not)*;
and **gross or net of withholding**.

### 3.3 Settle the tax and payee documentation early

Section 13 now names these, but they are the usual cause of a first-time individual payee's
voucher stalling:

- Taxpayer Identification Number, matching the name on every document
- Sworn declaration of gross receipts, if the University's withholding rate depends on it
- Official receipt, or the University's substitute route if not registered

**The name must match everywhere** — the Deed, every Bureau of Internal Revenue form, the
disbursement voucher, and the TIN registration. All documents use **Josephus Kim L. Sarsonas**.

### 3.4 Confirm one factual statement before sending

The document now says the platform is **"deployed and available to the University"** rather than
"in institutional use." If students are in fact sitting examinations on it routinely, the stronger
wording is available and true. If it is deployed but not yet adopted in live use, the present
wording is correct and should stay.

This matters because Recital 4 of the Deed repeats it, and the Deed may be notarised.

### 3.5 Supply what only you can

Annex A's education table, contact details, and TIN; and your residential address for the Deed.

---

## 4. Blanks CNU must fill

| Section | Blank |
|---|---|
| 5 | Dates; meeting platform |
| 10 | Whether CNU funds AI assistant licences |
| 13 | Rate, number of days, resulting amount; **source of fund and account code**; funds certification signature |
| 16 | Recommending and approving officials, with dates |
| Annex B | CNU's address; signing official and authority; date and place; two witnesses; notarial details |
| Annex B, Schedule "A" | Nominated custodians; the "any other service" row; verification signatures |
| Annex C | Coordinator; platform; per-day details |
| Annex F, G | Dates, attendance threshold, signatories |

---

## 5. Independent review — disposition

A review agent with no knowledge of the drafting examined the v1.0.0 package. Its findings and what
was done:

### Applied

| Finding | What was done |
|---|---|
| **The paid deliverable was the software.** "The output of the course is the webapp" made software the headline output of a paid activity — an RA 9184 recharacterisation risk, and precisely what the separate Deed exists to avoid. | Section 1 now states the deliverables as **trained personnel and the participants' accepted work**. The platform is described as transferred by separate instrument, gratuitously, independent of the activity's budget. Section 12 repeats the distinction. **The most important change in this revision.** |
| **No staging, review gate, or rollback** — novice AI-generated code merged into a live examination platform the same day access was removed. | Section 6 adds a five-step **change control**: proposed changes, resource-person review before acceptance, verification in a separate test environment, promotion only when verified, documented rollback. States plainly that no participant holds write access to the live platform. A test environment is now a University requirement. A.8.31 and A.8.32 added to Section 14. |
| **No setup time** for a 284-line local toolchain. | A 90-minute **setup clinic** before Day 1, a written checklist with the materials, and **IT clearance** added to the University's requirements. |
| **Deed: no acceptance clause.** A gratuitous transfer is a donation; acceptance must appear in the deed. | New **Section 7 — Acceptance by the University**, plus a Board-authority line in the parties clause and a valuation provision. |
| **Deed: illusory consideration** — recited "mutual covenants" where the University undertook none. | Recast as a gratuitous conveyance "out of the Assignor's liberality," with an express recital that the honorarium was **not** consideration for the platform. |
| **Deed: no notarial page**, though the cover promised notarial details. | Full **Acknowledgment** page added, with competent-evidence table and Doc./Page/Book/Series lines. |
| **Deed: assigned the database contents** — student personal data he does not own. | Struck. New **§1.4** excludes the data; new **§6** records CNU as personal information controller, him as processor, and obliges irretrievable deletion of all copies within 30 days with written certification. |
| **Deed: bare ownership warranty** against the real risk — an intern with an employer. | New recitals of the circumstances of creation (own time, own equipment, outside any employment or internship, not commissioned), plus **§4.5 indemnity** and **§4.6 as-is disclaimer** referencing the documented limitations. |
| **Deed §3 recited as done what had not happened** at signature. | Recast as covenants; **§3.3** makes execution conditional on a completed, countersigned Schedule "A". |
| **The promised "signed turnover record" did not exist.** | **Schedule "A" is now expressly named the turnover record**, in the Deed, in Section 12, in Day 4 Block 6, and in the Terminal Report. |
| **Attendance covered 4 of 6 contact blocks; the check-in form did not exist.** | Six block columns. The **check-in form** is now part of Annex C. |
| **The payee certified the basis of his own payment, first.** | The **University certifies attendance** (coordinator, countersigned by the head of office); the resource person separately attests only to delivery. |
| **No Certificate of Appearance**, no source of funds, no funds certification. | **Annex F** added; source of fund, account code, and a funds certification block added to Section 13. |
| **Certificates promised with no template.** | **Annex G** added. |
| **No privacy notice** on forms collecting personal data. | Privacy notices on Annexes C and D; a recording notice added to the delivery table and the University's requirements. |
| **"Four specifications"** where 15–24 in teams of 3–4 yields four to eight. | Corrected throughout; team tables extended to eight rows. |
| **"Session" meant both the day and a block within it.** | **"Day"** and **"Block"** defined at Section 5 and used consistently. |
| **Forms hard-coded four sessions** while the program offers three to five. | Open "\_\_ of \_\_" fields and a fifth row throughout. |
| **LO5 overpromised** independent deployment for a partly non-technical cohort in 32 hours. | Restated as describing deployment and credential custody, evidenced by witnessed participation. Rationale stated openly under the outcomes table. |
| **Only three of seven documented limitations disclosed.** | Section 14 now lists **eight**, mirroring the platform's own project summary, with the standards each engages. |
| **Deed missing standard clauses.** | Governing law and venue, entire agreement, amendment, counterparts, severability; and **§5.2 recast as an express moral-rights waiver**. Schedule "A" gains domain/DNS, the test environment, and an open row. |
| Evaluation Part D was post-only and could not evidence gain. | Before-and-now columns; the Terminal Report now reports Parts A–C as satisfaction and Part D as confidence gain, with competence evidenced by Section 2. |
| Signature blocks undated; witness lines unlabelled. | Date lines throughout; witness lines labelled. |
| Session-plan tables rendered as three equal columns with a 600-character content cell. | **Session plans restructured as headed prose** with a method line — better rendering and better reading. |

### Factual errors corrected

| Claim | Reality | Now says |
|---|---|---|
| **"Security applied, not bolted on… designed in from the outset rather than retrofitted."** | **False.** First commit 2026-02-25; `helmet`, CSRF protection, and rate limiting all first appear months later in a single hardening commit alongside `SECURITY_AUDIT.md`, which records that those three controls were *missing*. That file transfers to CNU. | The audit-then-harden story, told straight — and used as Day 3 Block 2's principal worked example. It is better evidence of review discipline than the false version, and it is what the program actually teaches. |
| "19 entities" | 21 Prisma models | 21 |
| "~79 endpoints" | 83 route declarations | ~83 route declarations |
| "real specifications" (plural), "built from written specifications" | One spec file plus a design system and one redesign spec | "Specification-driven work **where it mattered**", naming the two used as examples |
| "Institutional-grade access control" / "not bolted on" | Vendor register | Plain description of what the code does — which is accurate and verified |
| "not being taught from a textbook by someone who read one" | A swipe at faculty who teach from textbooks, in a document faculty will read | Cut |

### Not applied — needs your decision

| # | Matter |
|---|---|
| 1 | **`PROJECT_SUMMARY` cross-references the declined Contract of Service package** (`docs/contract/PROPOSAL_AND_SOW_v1.2.0.md` §10.2, `DELIVERABLES_REGISTER_v1.1.2.md`). It transfers under Schedule "A" item 9 and will point CNU at an agreement that does not exist. Re-version it before handover. |
| 2 | **Whether `docs/contract/` ships.** Schedule "A" item 1 transfers the repository "and its history," which includes four Contract of Service drafts. Decide deliberately rather than by default. |
| 3 | **The table of contents will not auto-populate in Google Docs or Word Online.** The field is marked dirty, so desktop Word fills it on open; Google Workspace shows an empty heading, and the `Ctrl+A`/`F9` remedy does not exist there. Given CNU runs Google Workspace, consider whether to keep it. |
| 4 | **Whether CNU requires notarisation** of the Deed, and a Board resolution authorising acceptance. Both are now provided for; neither is confirmed as required. |

---

## 6. For CNU's Legal Office — the Deed

| Provision | The question |
|---|---|
| Recitals; §7 | Recast as a gratuitous conveyance with express acceptance. Legal may prefer a nominal stated consideration, or a formal Deed of Donation. **The clause I would most want them to look at.** |
| Recitals 2 and 3 | The circumstances-of-creation recitals are the load-bearing ones if the assignor's employment or internship status is ever raised. Confirm they are accurate before signature. |
| §1.4, §6 | Data excluded from the assignment; controller/processor roles and a 30-day deletion obligation. Confirm this matches the University's Data Privacy Act posture. |
| §4.5, §4.6 | Indemnity and as-is disclaimer. The disclaimer references the documented limitations; ensure the University acknowledges having received that document. |
| §5.2 | Moral-rights waiver, to the extent permitted by law, sitting alongside a partial attribution reservation at §5.1. Legal should confirm the two are consistent. |
| §8.1 | Venue is blank. |
| Schedule "A" | Audit against the actual account inventory before the final day. |

---

## 7. Routing

1. **Accounting** — the incumbent-intern question (§3.1), then the rate schedule (§3.2), then the
   payee documentation (§3.3).
2. **Sponsoring office** — number of days and dates.
3. **Legal Office** — the Deed, with §6 above as the agenda.
4. **MIS** — the test environment and IT clearance for participants (both now in Section 10).
5. Confirm §3.4, fill your own blanks, send.
6. After the final day — complete Annex E promptly and file it with Annexes C and F attached.

Steps 1 to 4 can run in parallel. **Step 1 gates everything.**

---

## 8. Standards note

**Discharged by the program:** ISO 27001 **A.6.3** and RA 10173 **§26** via the Day 4 rules
briefing; ISO 9001 **§7.2** across the package; **A.5.14** and **A.8.12** via the AI rules;
**A.8.31** and **A.8.32** via the change control; **A.5.30/A.8.13** indirectly at turnover.

**Open, and now disclosed in the client document at Section 14:** no automatic backups; no
regression coverage of the examination engine; no frontend tests; no monitoring or alerting; no
incident-response procedure or access review; no retention period; no sub-processor register; no AI
policy.

**The two I would settle deliberately rather than by default:** backups, and whether you intend to
keep supporting CNU informally after the program. The second has no home in any document, which is
correct — but it means an open-ended expectation with no defined scope unless you decide otherwise.
