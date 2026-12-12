# Training Package — Drafting Notes and Checklist

**Version:** 1.1.0
**Date:** 2026-08-26
**Prepared by:** Josephus Kim L. Sarsonas
**Status:** Internal working notes — **not for transmittal to the University**

## Changelog

- **v1.1.0 (2026-08-26):** Session 4 restructured to train the platform's actual users in three
  hands-on role tracks, with the turnover as the closing activity. Decisions 15 to 18 added below.
- v1.0.0 (2026-08-26): Initial notes for the training-engagement package.

---

## 1. Read this first

The Contract of Service route is closed. This package replaces it with a **resource-person
engagement**: you are paid an honorarium for teaching hours, and the course's declared output is
the platform itself.

That change solves the procurement and retroactivity problems that dominated the earlier package —
a training activity is a far simpler disbursement than a software procurement, and nothing here is
retroactive. It introduces two new problems, both addressed:

| Problem | Where it is fixed |
|---|---|
| An honorarium does not transfer software. Under RA 8293 the copyright in an uncommissioned work stays with its author, so CNU could pay and still not own Normalite EDGE. | The separate **Deed of Assignment** (document 04) |
| The old contract's §9 turnover obligation no longer exists anywhere. | Made the **terminal activity of Session 4**, with a signed Schedule "A" |

**I am not a lawyer and the Deed has not been reviewed by counsel.** It is a populated draft. CNU's
Legal Office should review it before execution.

---

## 2. Do these before anything routes

### 2.1 If your internship is with CNU — ask Accounting first

**This is the one that could stop everything, so ask it first.** Agencies commonly restrict paying
an honorarium to a person already receiving an allowance or stipend from the same agency. If your
internship is with CNU, ask the Accounting Office directly whether they can pay a resource-person
honorarium to an incumbent intern, and what documentation they need.

Cheap to ask now. Expensive to discover on payment day, after four Saturdays are already delivered.

### 2.2 Ask for their rate schedule — do not propose a rate

No peso figure appears anywhere in the client documents, by design. The Activity Proposal shows
the honorarium as *contact hours × the University's approved rate*, with the rate blank.

**Why this is the right posture.** SUCs pay resource persons from an internal approved schedule
tied to the speaker's standing. Proposing a number invites two bad outcomes: too high and it is
bounced, too low and you have set your own ceiling permanently. Asking for the schedule is an
ordinary administrative request that costs nothing and puts the number where it belongs.

Confirm in writing:

- The applicable rate
- Whether preparation time is compensable *(usually it is not — assume not)*
- **Gross or net of withholding tax.** Expanded withholding on professional fees will be deducted.
  Settle this before payment day, not on it.

### 2.3 Settle the number of sessions

CNU sets it. The Training Design presents four and states plainly how it runs in three or five, and
that Session 4 is fixed in every version.

**Note the lever:** since CNU sets both the rate and the session count, the total is entirely
theirs. Do not over-invest in the four-session shape until the count is confirmed.

### 2.4 Supply what only you can

| Document | What is missing |
|---|---|
| Resource Person Profile §5, §6 | Education, institution, current position, prior engagements, email, contact number |
| Deed of Assignment | Your residential address |
| Deed of Assignment | Your TIN — needed for the disbursement voucher, and it must match the name registered against it |

**The name must match everywhere** — the Deed, every Bureau of Internal Revenue form, the
disbursement voucher, and the TIN registration. A mismatch stalls payment at Accounting. All
documents use **Josephus Kim L. Sarsonas**.

---

## 3. Blanks CNU must fill

| Document | Blank |
|---|---|
| Activity Proposal §4 | Session dates; meeting platform |
| Activity Proposal §6 | Whether CNU funds AI assistant licences or participants use their own |
| Activity Proposal §7 | The rate, session count, and resulting amount |
| Activity Proposal §10 | Recommending and approving officials |
| Deed of Assignment | CNU's principal address; signing official's name and position |
| Deed of Assignment | Date and place of execution; two witnesses |
| Deed, Schedule "A" | Nominated account custodians |
| Attendance Record | Coordinator; platform; per-session details |

---

## 4. Decisions I made, and why

| # | Decision | Reason |
|---|---|---|
| 1 | No peso figure in any client document | The rate and session count are both CNU's. Naming a number as an intern anchors badly in either direction. See §2.2. |
| 2 | Separate Deed of Assignment rather than a clause in the proposal | A proposal is not an instrument of conveyance. Ownership needs its own executed document. |
| 3 | Session 4 handover declared non-omittable, in three places | Without it, CNU pays for training and never receives the system. It is the whole point. |
| 4 | Teams take **real** features, not a practice app | Makes "the output is the webapp" literally true and auditable — merged work with participant names on it, which is strong terminal-report evidence. |
| 5 | Non-technical members lead Session 1 | Solves the mixed-audience problem by inverting it: the people who know the institutional need are the right people to specify. Also stops them becoming spectators. |
| 6 | Session 4 security cut to three rules | A deep technical lecture would lose a mixed room. It is also *weaker* evidence for ISO 27001 A.6.3, which asks for awareness training. |
| 7 | AI-assisted development taught openly, with a full session on reviewing its output | It is how the platform was actually built. Teaching it without the review discipline would be indefensible; teaching it with the discipline is the strongest content in the course. |
| 8 | Attendance evidenced from two sources | No physical signed sheet exists online. A platform export plus a check-in form, consolidated and certified, is the defensible substitute. |
| 9 | Recording proposed as standard | Genuine added value — CNU keeps a reusable asset, absentees catch up, and it is good terminal-report evidence. Needs a consent line, which is in the proposal. |
| 10 | Full-day online fatigue flagged rather than hidden | CNU set 08:00–17:00. Saying nothing would be the easier choice and the worse one. Flagged in the Training Design §6 and the proposal §9. |
| 11 | Third-party open-source carve-out in the Deed §2 | You cannot assign components you do not own. A blanket assignment would be a warranty you could not honour. |
| 12 | Services in Schedule "A" named by function, not vendor | A change of provider then does not require the Deed to be amended. |
| 13 | Portfolio-led Resource Person Profile | Your qualification is a production system in institutional use, not a job title. A conventional CV would read thin; this does not. |
| 14 | Document Control blocks retained, marked outside the agreement | Organisation versioning policy requires a changelog in every versioned file. Kept out of operative text. |
| 15 | Session 4 turned into **user training** for the three roles, with the turnover as its closing activity | CNU's request. It is also the better design: a course whose output is the webapp ought to end by training the people who will actually use it, and the three user manuals already exist as ready-made workbooks. |
| 16 | Role tracks run **sequentially** — reviewee, then reviewer, then administrator — not in parallel | One resource person cannot run three rooms at once. Sequential also matches how the roles nest: reviewers need to know what students see, administrators need to know both. Attendance can then be staged, releasing each group after its track. |
| 17 | Deployment and operations content moved from its own session into **Track C** | It is administrator content. Putting it there freed the morning for the end-to-end walkthrough and kept the day at eight contact hours without cutting the turnover. |
| 18 | Session 4 may be **opened to users who did not attend Sessions 1–3** | The tracks assume no prior attendance, so this costs nothing and materially increases the value CNU gets. Flagged in the proposal so CNU confirms numbers and platform capacity — and so the longer Session 4 attendance record is expected rather than queried later. |

---

## 5. For CNU's Legal Office — the Deed

Flagged not because I think they are wrong, but because these are where reasonable drafters differ.

| § | Provision | The question |
|---|---|---|
| Recitals | Consideration stated as the premises and mutual covenants | The honorarium pays for teaching, not for the software, so the assignment is close to gratuitous. Legal may prefer an explicit nominal consideration, or to recast it as a deed of donation. **This is the clause I would most want them to look at.** |
| 1.1 | Assignment absolute and unconditional | The old contract conditioned assignment on full payment. Here it is unconditional, which favours CNU. Flagging it so the choice is deliberate. |
| 2.2 | Warranty that no component imposes a restriction inconsistent with CNU's use | I believe this is true and will furnish the licence inventory. Legal should confirm it is acceptable. |
| 4.3 | No-lock-in warranty | Assures CNU nothing under my control can disable the system. Worth keeping. |
| 5.1 | Portfolio reference, revocable | A concession to me. CNU may simply delete it; nothing else depends on it. |
| — | No notarial acknowledgment page included | Deeds affecting property are commonly notarised. I left it out because it was not wanted in the earlier package. **Ask whether CNU requires it** — if so, add it rather than leaving the Deed unnotarised. |
| — | No dispute-resolution or venue clause | Legal may wish to add one. |

---

## 6. Suggested routing

1. **Accounting** — the intern honorarium question (§2.1), then the rate schedule (§2.2).
2. **The activity's sponsoring office** — session count and dates (§2.3).
3. **Legal Office** — the Deed, with §5 above as the review agenda.
4. Fill your own blanks (§2.4) and send the package.
5. After the final session — complete the Terminal Report promptly and file it with attachments.
   In most agencies that report plus the attendance records is what releases the honorarium.

Steps 1 to 3 can run in parallel. **Step 1 gates everything** — if CNU cannot pay an incumbent
intern an honorarium, the whole structure needs rethinking before you commit four Saturdays.

---

## 7. Standards-readiness note

This is a project document, not a certification artefact, so the check applies.

**What the package discharges.** ISO 27001:2022 **A.6.3** and RA 10173 **§26** via the Session 4
rules briefing, with attendance and evaluation records as the evidence; ISO 9001:2015 **§7.2**
across the package; **A.5.14** and **A.8.12** through the AI rules component; **A.5.30/A.8.13**
indirectly through the handover of independent administrative control.

**What still needs attention.**

| # | Gap | Standard | Note |
|---|---|---|---|
| T1 | No automatic database backups | ISO 27001 A.8.13; ISO 9001 §8.5.4 | Still the top risk, and it now has **no contractual home at all** — the old maintenance terms are gone. Raised in the proposal and taught in Session 4 so the decision is documented as having been put to CNU. |
| T2 | No data-processing agreement | RA 10173 §§20–21; ISO 27001 A.5.20 | Less pressing than before: after handover you hold no data and no access. Worth confirming with CNU's Data Protection Officer that nothing is needed for the period during which you still hold access. |
| T3 | No written retention period for examination records | RA 10173 §11(e); A.5.33 | Depends on a CNU retention policy not yet adopted. Recommended in the Terminal Report. |
| T4 | No institutional AI-use policy | A.5.14, A.8.12 | The course teaches rules; adopting them is CNU's action. Recommended in the Terminal Report. |
| T5 | No support obligation anywhere | ISO 9001 §8.5.5 post-delivery activities | Deliberate — there is no contract. But if you intend to keep helping CNU informally, that is an open-ended expectation with no defined scope. Decide what you actually want here. |

**T1 and T5 are the two I would settle deliberately rather than by default.**
