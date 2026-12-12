# Training Program — Internal Notes, Version History, and Standards Check

**Version:** 1.3.0
**Date:** 2026-08-26
**Companion to:** `TRAINING_PROGRAM_v1.2.0.md`
**Status:** Internal working notes — **not for transmittal to the University**

## Changelog

- **v1.3.0 (2026-08-26):** Client document trimmed to the training itself. The standards-readiness
  check and the platform-limitations register, both removed from the client document, are carried
  here instead — §7 and §8. Records what was removed and where it went.
- v1.2.0 (2026-08-26): Consolidated single-document package; independent review disposition.
- v1.1.0 (2026-08-26): Final day restructured into user-role tracks.
- v1.0.0 (2026-08-26): Initial notes.

---

## 1. Read this first

The Contract of Service route is closed. The engagement is now a **resource-person honorarium** for
teaching hours, with the platform transferred separately and gratuitously under the Deed at Annex B.

**The gating question is at §3.1.** Ask it before committing four Saturdays.

The Deed has **not** been reviewed by counsel. §6 is the review agenda for CNU's Legal Office.

---

## 2. Version history of the client document

The client document carries no changelog, by instruction. The record lives here.

| Version | Change |
|---|---|
| Package v1.0.0 | Eight separate documents: package contents, activity proposal, training design, resource person profile, deed of assignment, attendance record, evaluation form, terminal report. |
| Package v1.1.0 | Final day restructured to train the platform's three user roles in sequential hands-on tracks, with the turnover as the closing activity. Deployment and operations content moved into the administrators' track. LO6 rewritten. |
| Program v1.0.0 | **Consolidated to a single document.** Proposal and training design merged into one narrative; the remaining documents became Annexes A to E. Changelogs removed. Rendered in black throughout under a new `formal` typographic profile. |
| Program v1.1.0 | **Independent review applied** — see §5. The paid deliverable reframed away from the software; change control added; setup clinic added; the Deed substantially strengthened; attendance evidence corrected; Annexes F and G added; factual errors in the profile corrected. |
| **Program v1.2.0** | **Trimmed to the training itself.** Sections 12 (Program output) and 14 (Standards and compliance alignment, including the eight-item limitations register) removed from the client document; Section 15 reduced from six decision items to three. Annex A's capability essay compressed to a table plus four short items. Annex E's recommendations reduced to training matters. 16 sections → 14. |

Superseded sources are retained under `docs/training/superseded/`.

---

## 3. Do these before anything routes

### 3.1 If the internship is with CNU — ask Accounting first

**This gates everything.** Agencies commonly restrict paying an honorarium to a person already
receiving an allowance or stipend from the same agency. If the internship is with CNU, ask the
Accounting Office whether they can pay a resource-person honorarium to an incumbent intern, and what
documentation they require.

Cheap to ask now. Expensive to discover after four Saturdays are delivered.

### 3.2 Ask for their rate schedule — do not propose a rate

No peso figure appears anywhere in the client document, by design. Section 12 expresses the
honorarium as *contact hours × the University's approved rate*, with the rate blank.

SUCs pay resource persons from an internal approved schedule tied to the speaker's standing.
Proposing a number invites two bad outcomes: too high and it is bounced, too low and the ceiling is
set permanently.

Confirm in writing: the applicable rate; whether preparation time is compensable *(assume not)*; and
**gross or net of withholding**.

### 3.3 Settle the payee documentation early

The usual cause of a first-time individual payee's voucher stalling: Taxpayer Identification Number
matching the name on every document; a sworn declaration of gross receipts if the withholding rate
depends on it; and either an official receipt or the University's substitute route.

All documents use **Josephus Kim L. Sarsonas**. The name must match the TIN registration.

### 3.4 Confirm one factual statement before sending

The document says the platform is **"deployed and available to the University"** rather than "in
institutional use." If students are in fact sitting examinations on it routinely, the stronger
wording is available and true. If it is deployed but not yet adopted in live use, the present
wording is correct and should stay.

This matters because Recital 4 of the Deed repeats it, and the Deed may be notarised.

### 3.5 Supply what only you can

Annex A's education table, TIN, and contact details; and your residential address for the Deed.

---

## 4. Blanks CNU must fill

| Section | Blank |
|---|---|
| 5 | Dates; meeting platform |
| 10 | Whether CNU funds AI assistant licences |
| 12 | Rate, number of days, resulting amount; source of fund and account code; funds certification |
| 14 | Recommending and approving officials, with dates |
| Annex B | CNU's address; signing official and authority; date and place; two witnesses; notarial details |
| Annex B, Schedule "A" | Nominated custodians; the "any other service" row; verification signatures |
| Annex C | Coordinator; platform; per-day details |
| Annex F, G | Dates, attendance threshold, signatories |

---

## 5. Independent review — disposition

A review agent with no knowledge of the drafting examined the package. Everything below was applied
at Program v1.1.0 and survives the v1.2.0 trim unless noted.

### Substantive

| Finding | What was done |
|---|---|
| **The paid deliverable was the software.** "The output of the course is the webapp" made software the headline output of a paid activity — an RA 9184 recharacterisation risk, and precisely what the separate Deed exists to avoid. | Section 1 states the deliverables as **trained personnel and the participants' accepted work**. The platform is transferred by separate gratuitous instrument, independent of the budget. **The most important change made.** |
| **No staging, review gate, or rollback** — novice AI-generated code merged into a live examination platform the same day access was removed. | Section 6 adds a five-step controlled path: proposed changes, review before acceptance, verification in a separate test environment, promotion only when verified, documented rollback. No participant holds write access to the live platform. A test environment is a University requirement. |
| **No setup time** for a 284-line local toolchain. | A 90-minute setup clinic before Day 1, a written checklist with the materials, and IT clearance in the University's requirements. |
| **Deed: no acceptance clause.** A gratuitous transfer is a donation; acceptance must appear in the deed. | New Section 7, plus a Board-authority line and a valuation provision. |
| **Deed: illusory consideration.** | Recast as gratuitous, with an express recital that the honorarium was not consideration for the platform. |
| **Deed: no notarial page**, though the cover promised notarial details. | Full Acknowledgment page with competent-evidence table and Doc./Page/Book/Series lines. |
| **Deed: assigned the database contents** — student personal data. | Struck. §1.4 excludes the data; §6 records CNU as controller, the assignor as processor, with a 30-day deletion obligation and written certification. |
| **Deed: bare ownership warranty** against the real risk — an intern with an employer. | Recitals of the circumstances of creation, plus §4.5 indemnity and §4.6 as-is disclaimer. |
| **Deed §3 recited as done what had not happened** at signature. | Recast as covenants; §3.3 makes execution conditional on a completed, countersigned Schedule "A". |
| **The promised "signed turnover record" did not exist.** | Schedule "A" is now expressly named the turnover record, consistently. |
| **Attendance covered 4 of 6 contact blocks; the check-in form did not exist.** | Six block columns; the check-in form is part of Annex C. |
| **The payee certified the basis of his own payment, first.** | The University certifies attendance; the resource person separately attests only to delivery. |
| **No Certificate of Appearance**, no source of funds, no funds certification. | Annex F added; source of fund, account code, and funds certification added to Section 12. |
| **Certificates promised with no template.** | Annex G added. |
| **No privacy notice** on forms collecting personal data. | Privacy notices on Annexes C and D; recording notice in the delivery table and requirements. |
| **"Four specifications"** where 15–24 in teams of 3–4 yields four to eight. | Corrected; team tables extended to eight rows. |
| **"Session" meant both the day and a block within it.** | "Day" and "Block" defined at Section 5 and used consistently. |
| **Forms hard-coded four sessions** while the program offers three to five. | Open "\_\_ of \_\_" fields and a fifth row throughout. |
| **LO5 overpromised** independent deployment. | Restated as describing deployment and credential custody, evidenced by witnessed participation, with the reasoning stated openly. |
| **Deed missing standard clauses.** | Governing law and venue, entire agreement, amendment, counterparts, severability; §5.2 recast as an express moral-rights waiver. Schedule "A" gains domain/DNS, the test environment, and an open row. |
| Evaluation Part D was post-only. | Before-and-now columns; the Terminal Report reports A–C as satisfaction and D as confidence gain. |
| Signature blocks undated; witness lines unlabelled. | Date lines throughout; witness lines labelled. |
| Session-plan tables were three equal columns with a 600-character content cell. | Session plans restructured as headed prose with a method line. |

### Factual errors corrected

| Claim | Reality | Now |
|---|---|---|
| **"Security applied, not bolted on… designed in from the outset rather than retrofitted."** | **False.** First commit 2026-02-25; `helmet`, CSRF protection, and rate limiting all first appear months later in one hardening commit alongside `SECURITY_AUDIT.md`, which records those three controls as *missing*. That file transfers to CNU. | The audit-then-harden story told straight, and used as Day 3 Block 2's worked example. Better evidence of review discipline than the false version. |
| "19 entities" | 21 Prisma models | 21 |
| "~79 endpoints" | 83 route declarations | ~83 |
| "real specifications" (plural) | One spec file plus a design system and one redesign spec | "Specification-driven work **where it mattered**", naming the two used as examples |
| "not being taught from a textbook by someone who read one" | A swipe at faculty, in a document faculty will read | Cut |

---

## 6. For CNU's Legal Office — the Deed

| Provision | The question |
|---|---|
| Recitals; §7 | Recast as a gratuitous conveyance with express acceptance. Legal may prefer a nominal stated consideration, or a formal Deed of Donation. **The clause I would most want them to look at.** |
| Recitals 2 and 3 | The circumstances-of-creation recitals are load-bearing if the assignor's employment or internship status is ever raised. Confirm accuracy before signature. |
| §1.4, §6 | Data excluded from the assignment; controller/processor roles and a 30-day deletion obligation. Confirm this matches the University's Data Privacy Act posture. |
| §4.5, §4.6 | Indemnity and as-is disclaimer. The disclaimer references the Project Summary's documented limitations; ensure the University acknowledges receiving it. |
| §5.2 | Moral-rights waiver alongside a partial attribution reservation at §5.1. Confirm the two are consistent. |
| §8.1 | Venue is blank. |
| Schedule "A" | Audit against the actual account inventory before the final day. |

---

## 7. Standards-readiness check

Organisation policy requires this check on any project document that is not itself a certification
artefact. The client document no longer carries it, by instruction; it is recorded here.

**Discharged by delivering the program:**

| Control | How |
|---|---|
| ISO/IEC 27001:2022 **A.6.3** — security awareness, education and training | Day 4 Block 1 rules briefing, evidenced by attendance, evaluation, and certificates |
| **RA 10173 §26** — training of personnel handling personal data | The same briefing; the attendance record is the evidence |
| ISO 9001:2015 **§7.2** — competence and its retained documented information | The program design, attendance records, evaluation, and terminal report |
| ISO/IEC 27001:2022 **A.5.14**, **A.8.12** — information transfer, data leakage | The AI rules component |
| ISO/IEC 27001:2022 **A.8.31**, **A.8.32** — separation of environments, change management | Section 6's controlled path: proposed changes, review before acceptance, verification in a separate test environment, documented rollback |
| ISO/IEC 27001:2022 **A.5.30**, **A.8.13** | Indirectly, through the transfer of independent administrative control at turnover |

Keeping the Day 4 briefing concise and behavioural **strengthens** the A.6.3 and §26 evidence rather
than weakening it: those controls call for awareness training, which is behavioural. A detailed
technical lecture would be weaker evidence of the same thing.

---

## 8. Platform limitations — removed from the client document

The eight-item register at former Section 14 was removed by instruction. It is preserved here
because CNU is being asked to take sole custody of the system, and because these are the matters
most likely to surface after handover.

| # | Matter | Standard engaged |
|---|---|---|
| L1 | No automatic database backups on the current tier | ISO 27001 A.8.13; ISO 9001 §8.5.4 |
| L2 | No automated regression coverage of the examination engine | ISO 9001 §8.5.1, §8.6 |
| L3 | No frontend automated tests | ISO 9001 §8.6 |
| L4 | No uptime or error monitoring or alerting | ISO 27001 A.8.16 |
| L5 | No incident-response procedure or periodic access review | ISO 27001 A.5.15, A.5.18, A.5.24–A.5.26 |
| L6 | No written retention period for examination records | RA 10173 §11(e); ISO 27001 A.5.33 |
| L7 | No sub-processor and data-residency register | RA 10173 §20(c); NPC Circular 16-02; ISO 27001 A.5.19–A.5.22 |
| L8 | No institutional policy on AI tool use | ISO 27001 A.5.14, A.8.12 |

**Two of these still reach CNU, and deliberately.** Removing the register did not remove the
substance from where it belongs:

- **L1 and L4 are taught in Day 4 Track C**, which now covers the backup question with its options
  and costs, and states plainly that the platform has no monitoring. That is training content, and
  it puts the decision to the University on the record.
- **L8 is taught in Day 4 Block 1** as the third rule, and the Terminal Report recommends adopting
  the rules as policy.

**L2, L3, L5, L6, and L7 are no longer disclosed to CNU anywhere in the package.** They remain in
the Project Summary, which transfers under Schedule "A" item 9 — so CNU receives them, but is not
pointed at them. If you would rather they were surfaced, the natural place is a short paragraph in
Day 4 Track C rather than a compliance table.

---

## 9. Not applied — needs your decision

| # | Matter |
|---|---|
| 1 | **`PROJECT_SUMMARY` cross-references the declined Contract of Service package** (`docs/contract/PROPOSAL_AND_SOW_v1.2.0.md` §10.2, `DELIVERABLES_REGISTER_v1.1.2.md`). It transfers under Schedule "A" item 9 and will point CNU at an agreement that does not exist. Re-version it before handover. |
| 2 | **Whether `docs/contract/` ships.** Schedule "A" item 1 transfers the repository "and its history," which includes four Contract of Service drafts. |
| 3 | **The table of contents will not auto-populate in Google Docs or Word Online.** Desktop Word fills it on open; Google Workspace shows an empty heading, and the `Ctrl+A`/`F9` remedy does not exist there. CNU runs Google Workspace. |
| 4 | **Whether CNU requires notarisation** of the Deed, and a Board resolution authorising acceptance. Both are provided for; neither is confirmed as required. |
| 5 | **Whether the five undisclosed limitations at §8 should be surfaced** to CNU before handover. |

---

## 10. Routing

1. **Accounting** — the incumbent-intern question (§3.1), the rate schedule (§3.2), payee
   documentation (§3.3).
2. **Sponsoring office** — number of days and dates.
3. **Legal Office** — the Deed, with §6 as the agenda.
4. **MIS** — the test environment and IT clearance for participants.
5. Confirm §3.4, fill your own blanks, send.
6. After the final day — complete Annex E promptly and file it with Annexes C and F attached.

Steps 1 to 4 can run in parallel. **Step 1 gates everything.**

---

## 11. The one thing with no home

**Support after the program.** The client document says at Section 13 that the activity creates no
ongoing support obligation, which is correct and deliberate. But if you intend to keep helping CNU
informally after turnover, that is an open-ended expectation with no defined scope, no time limit,
and no compensation.

Decide what you actually want here rather than letting it happen by default. It is the only item in
these notes that is entirely yours to settle.
