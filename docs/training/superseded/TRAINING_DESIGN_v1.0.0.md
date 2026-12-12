# Training Design — From Idea to Live System

**Course title:** From Idea to Live System: Building an Institutional Web Application
**Prepared by:** Josephus Kim L. Sarsonas — Resource Person
**Prepared for:** Cebu Normal University
**Version:** 1.0.0
**Date:** 2026-08-26
**Delivery mode:** Online, synchronous
**Duration:** Four Saturdays, 08:00–17:00 — **32 contact hours**

## Changelog

- v1.0.0 (2026-08-26): Initial training design.

---

## 1. Course description

A hands-on course in which participants take a real institutional need and carry it all the way to
working, deployed software. Participants work in small teams, and each team takes a genuine feature
of the University's Normalite EDGE platform through four stages: **specify it, design it, build it,
ship it.**

The course does not attempt to make participants into software engineers. It makes them able to
**specify, direct, review, deploy, and own** software — the capabilities an institution actually
needs in order to commission systems, judge whether what it received is any good, and keep those
systems running without depending on the person who built them.

Development is done with the assistance of an AI coding tool. This is deliberate. It is how the
platform being studied was actually built, it is how small institutional systems are increasingly
built everywhere, and it lowers the barrier enough that a participant who does not write code can
still take a real part in producing working software. What the course insists on is the discipline
around that tool: a clear specification going in, and a critical review coming out.

**The output of the course is the webapp.** At the close of the final session the platform —
including the participants' own merged work — is deployed and running under the University's own
accounts, with the University holding every credential.

---

## 2. Rationale

Cebu Normal University operates the Normalite EDGE platform for LET review and mock examinations.
The system works, but the knowledge of how it is built, deployed, and recovered currently sits with
one person outside the University. That is an operational risk that no amount of documentation
alone resolves.

This course transfers that knowledge to University personnel, and transfers the system itself as
its terminal activity. It also builds a capability the University can reuse: the same method that
produced Normalite EDGE can produce the next internal tool, and participants finish able to run it
themselves.

---

## 3. Target participants

**Fifteen to twenty-four participants**, deliberately mixed:

| Group | Why they are here |
|---|---|
| MIS / IT personnel | They will maintain, deploy, and recover the system |
| Faculty with technical background | They can lead the build work and support colleagues |
| Academic and administrative staff who use the system | They hold the institutional need and will operate the platform daily |

**No programming background is required.** Roughly a third of participants are expected to be
non-technical, and the course is structured so that this strengthens rather than dilutes it — the
people who know what the institution needs are the ones best placed to specify it.

---

## 4. Learning outcomes

At the end of the course, participants will be able to:

| # | Outcome | Demonstrated by |
|---|---|---|
| LO1 | Turn an institutional need into a written specification another person or tool could build from | The team's written spec, accepted by another team |
| LO2 | Produce a design — screens, flow, and the information behind them — and record the reasoning for contested choices | The team's design, passing design review |
| LO3 | Direct an AI coding assistant against a specification and **critically review what it produces** | A working feature, reviewed and accepted |
| LO4 | Apply basic security and data-privacy rules to a system holding student records | Completion of the Saturday 4 rules exercise |
| LO5 | Deploy a web application and manage the accounts and credentials it depends on | Participation in the live handover |
| LO6 | Administer Normalite EDGE without the resource person | Independent completion of an administrative task |
| LO7 | Set sensible institutional rules for AI use in software work | Contribution to the AI rules discussion |

---

## 5. The course at a glance

| Saturday | The day's question | What exists by 17:00 |
|---|---|---|
| **1** | What are we building? | A written spec per team |
| **2** | How should it look and work? | A design ready to build |
| **3** | Build it | Working, reviewed software |
| **4** | Ship it and own it | Deployed, secured, handed over |

Each day ends with a **demo and acceptance** in which teams present their work and the other teams
accept or reject it against the criteria written on Saturday 1. This is not a presentation
exercise. It is how software is actually accepted, and it produces the record of what was
completed.

---

## 6. Delivery: online, synchronous

The course is delivered entirely online. This shapes the design rather than merely constraining it.

| Element | How it works online |
|---|---|
| **Teaching** | Screen share against the real, running system — every participant sees the same screen clearly, which a projector at the back of a room does not achieve |
| **Team work** | Breakout rooms, one per team; the resource person rotates between them throughout the afternoon |
| **Demo and acceptance** | Teams share their screen to the full group |
| **Recording** | Every session is recorded. The recordings remain with the University as a reusable training asset and allow anyone who misses a session to catch up |
| **Attendance** | Captured twice — the platform's attendance report, plus a short check-in form completed each session block |
| **Materials** | Distributed in advance through the University's file-sharing platform |

### Daily schedule

| Time | Block | Contact time |
|---|---|---|
| 08:00–08:15 | Opening, recap of the previous session, roll call | Yes |
| 08:15–09:45 | **Session 1** | Yes |
| 09:45–10:00 | Break | Yes |
| 10:00–11:30 | **Session 2** | Yes |
| 11:30–12:00 | Questions; teams organise their afternoon | Yes |
| 12:00–13:00 | Lunch | **No** |
| 13:00–14:30 | **Team breakouts** | Yes |
| 14:30–14:45 | Break | Yes |
| 14:45–16:15 | **Team breakouts** | Yes |
| 16:15–17:00 | **Demo and acceptance**; close | Yes |

**Eight contact hours per session. Thirty-two contact hours across the course.**

A note offered in good faith: eight hours of synchronous online delivery is demanding for
participants and resource person alike. The block structure, the frequent breaks, the shift from
plenary to small-group work after lunch, and the availability of recordings are the mitigations
built into this design. The University may wish to consider shorter days across more sessions;
Section 12 sets out how the course scales.

---

## 7. Teams and roles

Participants work in **mixed teams of three to four**, each containing at least one technical and
at least one non-technical member. **Teams stay together for all four sessions.**

**The lead rotates by phase:**

| Saturday | Phase | Who leads |
|---|---|---|
| 1 | Specify | Non-technical members — they hold the institutional need |
| 2 | Design | Shared |
| 3 | Build | Technical members |
| 4 | Ship and own | Everyone |

Placing non-technical members in the lead on the first day is deliberate. The hardest and most
consequential part of building software is deciding what it should do, and the people closest to
the institutional process are the ones who know. It also establishes early that every member of the
team has real work to do.

**Each team takes a genuine Normalite EDGE feature** — drawn from the platform's actual backlog —
rather than a practice exercise. Their work is submitted to the real repository and merged into the
live system on Saturday 4.

---

## 8. Session plans

### Saturday 1 — What are we building?

**Outcome focus:** LO1

| Block | Content | Method |
|---|---|---|
| Session 1 | **See the finished thing first.** Live tour of Normalite EDGE — what it does, who uses it, what problem it solved. Then, in plain language, what actually goes into building something like this: the parts of a web application, what each does, and how long each honestly takes. | Demonstration; guided discussion |
| Session 2 | **Writing a spec someone could build from.** The shape of a good specification: the need, who it is for, what it must do, what it must *not* change, the edge cases, and how you will know it is finished. Worked through using real specifications from this project. A spec is a living document — when it changes, you edit it. | Worked example; annotated critique |
| Breakouts | Each team picks a feature and writes its specification, including the acceptance criteria the other teams will later hold them to. **Non-technical members lead.** | Team work with rotating facilitation |
| Demo and acceptance | Teams present their specifications. The other teams read them adversarially, looking for ambiguity: anything two people could read differently. | Peer review |

**Materials:** the retake-exam feature specification and one design specification from the project,
both supplied in advance as worked examples.

**Output:** one written specification per team, reviewed and revised.

---

### Saturday 2 — How should it look and work?

**Outcome focus:** LO2

| Block | Content | Method |
|---|---|---|
| Session 1 | **Designing screens and flows.** Sketching before building. What a usable screen looks like and what a poor one looks like, using the platform's own screens as worked examples — including ones that were redesigned and why. Why an examination system in particular must be usable under pressure. | Demonstration; before-and-after critique |
| Session 2 | **The information behind the screens.** What the feature needs to know, where that information comes from, who is allowed to see it, and what happens when it is missing. Kept concrete — the actual data the actual feature touches. | Guided walkthrough |
| Breakouts | Teams design their feature: the screens, the flow between them, and the information each needs. Any contested choice gets a sentence in the spec explaining why it was decided that way. | Team work |
| Demo and acceptance | Design review. Teams present; others test the design against the Saturday 1 acceptance criteria. | Peer review |

**Materials:** the project's design system document and one redesign specification.

**Output:** one build-ready design per team.

---

### Saturday 3 — Build it

**Outcome focus:** LO3

| Block | Content | Method |
|---|---|---|
| Session 1 | **Working with an AI coding assistant.** Giving it the specification, giving it the context it needs, and iterating. Why a precise spec produces good code and a vague one produces confident nonsense. How work gets into the real repository, and why changes are proposed rather than applied directly. | Live demonstration |
| Session 2 | **Reviewing what the machine wrote.** The core skill of the course. Real examples from this project of what the assistant got wrong — assumptions it made, checks it skipped, things it broke quietly — and how each was caught. Then: confirming the thing actually works. | Live demonstration; guided fault-finding |
| Breakouts | Teams build their feature against their specification, review what comes back, confirm it works, and submit it to the repository. **Technical members lead.** | Team work with rotating support |
| Demo and acceptance | Cross-team review. Each team's work is examined by another team against the Saturday 1 acceptance criteria and accepted or sent back. | Peer review |

**Output:** working, reviewed features submitted to the repository.

---

### Saturday 4 — Ship it and own it

**Outcome focus:** LO4, LO5, LO6, LO7

| Block | Content | Method |
|---|---|---|
| Session 1 *(75 min — deliberately brief)* | **Three rules, not a lecture.** **(1) Secrets** — what they are, which one is dangerous, never send them by email, rotate them when responsibility changes. **(2) Student data is personal data** — what the Data Privacy Act obliges the University to do, how long records are kept, and who to call if something goes wrong. **(3) AI rules** — what may never be pasted into an assistant, student records above all, and who owns what the assistant produces. The protections already built into the platform are named and shown working, then left to the System Documentation. | Rules-based briefing; short scenario exercise |
| Session 2 | **Putting it live.** What "deployed" means in practice, which accounts the platform depends on, and what it currently costs the University — nothing. Then **the backup decision**: the current database tier takes no automatic backups; here are the options, what each costs, and what each protects against. The decision belongs to the University and is recorded as having been put to it. | Demonstration; decision briefing |
| **Joint session** | **The handover.** Confirm University-owned accounts on every platform the system depends on; add the University as owner and verify the access works; move the institutional sign-in credential into a University-owned project; rotate every secret; merge the teams' work; deploy from the University's own accounts; verify the system running under University control with the resource person's access removed. Conducted on screen share so the whole group witnesses each step. | Live handover, all participants |
| Close | Acceptance walkthrough against the course outcomes; signing of the turnover record; execution of the Deed of Assignment; evaluation forms; certificates. | Formal closing |

**Output:** the platform — including the participants' merged work — deployed and running under the
University's accounts, with the University holding every credential.

**This session cannot be omitted.** The handover is the course's terminal activity and the means by
which the University receives the system.

---

## 9. Assessment and acceptance

Assessment is by demonstrated output rather than examination, consistent with an outcomes-based
design.

| Instrument | What it assesses | When |
|---|---|---|
| Peer acceptance against written criteria | LO1, LO2, LO3 | End of each session |
| Rules exercise | LO4, LO7 | Saturday 4 |
| Participation in the live handover | LO5 | Saturday 4 |
| Independent completion of an administrative task | LO6 | Saturday 4 |
| Participant evaluation | Course effectiveness | Saturday 4 |

**Certification.** A certificate of participation is issued to participants meeting the
University's attendance requirement. The University may wish to distinguish participation from
completion, the latter requiring the participant's team to have had its work accepted.

---

## 10. Learning resources

Existing documentation for the platform serves as the course reference material and is supplied to
participants in advance. No new textbook is required.

| Resource | Used for |
|---|---|
| System Documentation | Reference throughout; the destination for technical detail deliberately left out of sessions |
| Administrator Manual | Saturday 4, LO6 |
| Reviewer Manual | Saturday 2 context; Saturday 4 |
| Student Guide | Saturday 1 context |
| Project Summary | Saturday 1 |
| Feature and design specifications from the project | Worked examples, Saturdays 1 and 2 |
| Session recordings | Catch-up and later reference; retained by the University |

---

## 11. Requirements

### From each participant

- A laptop or desktop computer they can install software on
- A stable internet connection capable of sustained video and screen sharing
- A working camera and microphone
- An account with the AI coding assistant used in the course — free or personal tiers are
  sufficient. If the University prefers to provide these, it is noted in the Activity Proposal
- Their University email account

### From the University

- The online meeting platform, with recording enabled and the attendance report exportable
- A file-sharing location for materials and participant work
- Confirmation of the participant list and team composition in advance
- A designated coordinator for attendance and logistics
- Nomination of the personnel who will hold the platform accounts after handover

### From the resource person

- All session materials, worked examples, and exercises
- Facilitation of every session and breakout
- The handover, including transfer of accounts and credentials
- The terminal report

---

## 12. Scaling the course

The course is written so that each session stands on its own and the sequence can be adjusted
without redesign.

| Sessions | How it runs | Trade-off |
|---|---|---|
| **Three** | Saturdays 1 and 2 merge into one specify-and-design day | Designs will be rougher; the arc survives intact |
| **Four** | As presented here | The recommended shape |
| **Five or more** | Saturday 3 splits into build and revise | Teams get a second pass at review, which is where the learning compounds; the strongest version of the course |

**Saturday 4 is fixed in every version.** It is the session in which the University receives the
system, and no configuration of this course omits it.

Shorter days across more sessions is also viable and would reduce the fatigue noted in Section 6.
The University sets the number of sessions.

---

## 13. Course output and turnover

The course produces:

1. **The deployed platform**, running under University-owned accounts, incorporating the
   participants' own accepted work.
2. **Custody of every credential and account** the platform depends on, held by University
   personnel, with the resource person's access removed.
3. **Four written specifications and designs**, produced by the participants, retained as examples
   for future work.
4. **Session recordings**, retained by the University as a reusable training asset.
5. **A signed turnover record**, listing every account and credential transferred.

Ownership of the platform, its source code, and its documentation transfers to the University by a
separate Deed of Assignment executed at the close of the final session.

---

## 14. Matters for the University's decision

**1. Database backups.** The platform runs on no-cost hosting, so it currently costs the University
nothing to operate. The trade-off is that the current database tier takes **no automatic backups** —
examination records could not be recovered if lost. This is a question of risk tolerance rather than
cost. It is taught in Saturday 4 so that the decision is made knowingly, and the resource person
will advise on the options at any time.

**2. The institutional sign-in credential.** Access for University email accounts depends on a
credential currently held outside University ownership. If it lapses, every user loses access at
once. Moving it is part of the Saturday 4 handover, costs nothing, and removes the risk
permanently.

**3. Number of sessions and dates.** See Section 12.

**4. Certification standard.** Whether certificates recognise participation or completion.

---

## 15. Standards-readiness note

This is a project document rather than a certification artefact, so a standards-readiness check
applies.

**What this course discharges.** Delivering it produces evidence for several controls the
University would otherwise have to satisfy separately:

| Control | How it is met |
|---|---|
| ISO/IEC 27001:2022 **A.6.3** — information security awareness, education and training | Saturday 4, Session 1, with attendance and evaluation records as evidence |
| **RA 10173 §26** — training of personnel handling personal data | Same session; the record of who attended is the evidence |
| ISO 9001:2015 **§7.2** — competence, and retained documented information | The whole package: training design, attendance, evaluation, terminal report |
| ISO/IEC 27001:2022 **A.5.14**, **A.8.12** — information transfer and data leakage | The AI rules component, which most institutions have not yet addressed for AI tools |
| ISO/IEC 27001:2022 **A.5.30**, **A.8.13** | Indirectly, through the transfer of independent administrative control at handover |

Keeping Saturday 4 brief and rules-based **strengthens** this rather than weakening it. A.6.3 and
RA 10173 §26 call for *awareness* training, which is behavioural. A deep technical lecture would be
weaker evidence of the same control.

**What still requires attention.**

| # | Gap | Standard | Note |
|---|---|---|---|
| S1 | No automatic database backups | ISO 27001 A.8.13; ISO 9001 §8.5.4 | The top open risk. Raised in Section 14 and taught on Saturday 4, but the decision and any cost belong to the University |
| S2 | No written retention period for examination records | RA 10173 §11(e); ISO 27001 A.5.33 | Depends on a University retention policy not yet adopted; worth raising with the Data Protection Officer |
| S3 | No institutional policy on AI tool use | ISO 27001 A.5.14, A.8.12 | The course teaches rules; adopting them as policy is a University action and should follow shortly after |

**S1 and S3 are the two worth acting on this year.** Both are cheaper to settle now than to
reconstruct at audit.

---

## Document control

*This section does not form part of the training design.*

| | |
|---|---|
| Document | Training Design — From Idea to Live System |
| Version | 1.0.0 |
| Date | 2026-08-26 |
| Prepared by | Josephus Kim L. Sarsonas |
| Status | For the University's review |
