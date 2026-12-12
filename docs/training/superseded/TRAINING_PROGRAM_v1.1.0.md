# Normalite EDGE Training Program

**From Idea to Live System: Building an Institutional Web Application**
**Prepared for:** Cebu Normal University
**Prepared by:** Josephus Kim L. Sarsonas — Resource Person
**Mode of delivery:** Online, synchronous
**Duration:** Four Saturdays, 08:00–17:00 — 32 contact hours *(the University may set a different number of days; see Section 11)*
**Date:** 26 August 2026

---

## 1. Overview

This document sets out a complete training program for Cebu Normal University, together with the
instruments required to approve, conduct, record, and close it.

The program is a hands-on course in which University personnel take a real institutional need and
carry it through to working software. Participants work in small mixed teams, and each team takes a
genuine feature of the University's Normalite EDGE platform through four stages: specify it, design
it, build it, and put it into the hands of the people who will use it.

The final day trains the platform's three user roles — reviewees sitting examinations, reviewers
building and marking them, administrators running the system.

### What the program delivers

| # | Deliverable |
|---|---|
| **1** | **Trained personnel** — participants able to specify, direct, review, and operate institutional software, and users competent in all three platform roles |
| **2** | **The participants' own accepted work** — features they specified, designed, built, and had reviewed |

**Ownership of the Normalite EDGE platform is transferred separately.** The honorarium
compensates teaching hours. The platform, its source code, and its documentation pass to the
University under the **Deed of Assignment at Annex B**, executed without monetary consideration and
independent of this activity's budget. The turnover is conducted as the closing activity of the
final day so that the University's personnel witness and verify it.

### How this document is arranged

| Part | Contents |
|---|---|
| Sections 2 to 6 | The program: rationale, outcomes, participants, schedule, structure |
| **Section 7** | **The session plans — the substance of the program** |
| Sections 8 to 12 | Assessment, resources, requirements, scaling, output |
| Sections 13 to 16 | Budget, compliance alignment, decisions required, approval |
| Annexes A to G | Profile, deed of assignment, and the forms used to record and close the activity |

---

## 2. Rationale

Cebu Normal University operates the Normalite EDGE platform for licensure examination review and
mock examinations. The knowledge of how it is built, deployed, and recovered presently sits with one
person outside the University. That is an operational risk which documentation alone does not
resolve.

This program transfers that knowledge to University personnel. It also leaves behind a capability
the University can reuse: participants finish able to specify, direct, and review software work
rather than depending on a single individual to interpret it for them.

The program does not attempt to make participants into software engineers. It makes them able to
**specify, direct, review, and operate** software — the capabilities an institution needs in order
to commission systems, judge whether what it received is sound, and keep those systems running.

Development work is carried out with the assistance of an AI coding tool. This is deliberate. It is
how the platform being studied was built, it is how small institutional systems are increasingly
built, and it lowers the barrier sufficiently that a participant who does not write code can take a
real part in producing working software. What the program insists upon is the discipline
surrounding that tool: a clear specification going in, and a critical review coming out.

---

## 3. Learning outcomes

| # | Outcome | Demonstrated by |
|---|---|---|
| LO1 | Turn an institutional need into a written specification another person or tool could build from | The team's written specification, accepted by another team |
| LO2 | Produce a design — screens, flow, and the information behind them — and record the reasoning for contested choices | The team's design, passing design review |
| LO3 | Direct an AI coding assistant against a specification and critically review what it produces | A reviewed feature, accepted by another team |
| LO4 | Apply basic security and data-privacy rules to a system holding student records | Completion of the Day 4 rules exercise |
| LO5 | Describe how the platform is deployed and how its accounts and credentials are held and rotated | Participation in the Day 4 turnover, and the administrator track exercise |
| LO6 | Use Normalite EDGE competently in their own role — sitting an examination, building and marking one, or administering the platform — and explain how the three roles connect | Role track exercise, Day 4 |
| LO7 | Set sensible institutional rules for AI use in software work | Contribution to the AI rules discussion |

LO5 is stated as understanding and witnessed participation rather than independent performance.
Deploying a production system unaided is not a competence four Saturdays can confer, and claiming
otherwise would not survive contact with the first incident.

---

## 4. Participants

**Fifteen to twenty-four participants**, deliberately mixed:

| Group | Basis for inclusion |
|---|---|
| MIS and IT personnel | They will maintain, deploy, and recover the system |
| Faculty with a technical background | They can lead the build work and support colleagues |
| Academic and administrative staff who use the platform | They hold the institutional need and will operate the platform daily |

**No programming background is required.** Approximately one third of participants are expected to
be non-technical. The program is structured so that this strengthens rather than dilutes it: the
people who know what the institution needs are those best placed to specify it.

Fifteen to twenty-four participants in teams of three to four yields **four to eight teams**, each
producing one specification and one design.

### Attendance on the final day

Day 4 trains the platform's actual users in their own roles, and its three tracks are
self-contained — none assumes attendance on the earlier days. The University may therefore wish to
invite reviewees, reviewers, and administrators who did not take part in Days 1 to 3.

If so, the University is asked to confirm the expected number and the meeting platform's capacity
in advance. The attendance record for that day will be correspondingly longer.

| Day 4 attendance | Number |
|---|---|
| Participants continuing from Days 1 to 3 | \_\_\_\_\_\_ |
| Additional users invited for the role tracks | \_\_\_\_\_\_ |

---

## 5. Schedule and mode of delivery

| | |
|---|---|
| **Mode** | Online, synchronous, with recording |
| **Days** | Four Saturdays *(the University may set a different number — see Section 11)* |
| **Hours** | 08:00–17:00, with a one-hour lunch break |
| **Contact hours** | **8 per day; 32 across four days** |
| **Proposed dates** | \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ |
| **Meeting platform** | \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ |

Throughout this document, **"Day"** means one Saturday and **"Block"** means a timetabled period
within it.

### Online delivery

| Element | Approach |
|---|---|
| **Teaching** | Screen share against the live system, so that every participant sees the same screen clearly |
| **Team work** | Breakout rooms, one per team, with the resource person rotating between them. Day 4 uses sequential role tracks in place of breakouts |
| **Demonstration and acceptance** | Teams present to the full group by screen share |
| **Recording** | Every block is recorded. Recordings remain with the University as a reusable training asset and allow anyone who misses a block to catch up. A recording notice is read at the start of Day 1 and logged |
| **Attendance** | Captured from two independent sources: the meeting platform's attendance report, and the participant check-in form at Annex C |
| **Materials** | Distributed in advance through the University's file-sharing platform |

### Before Day 1 — setup clinic

Local development tooling cannot be installed inside a teaching block without consuming it. A
**90-minute online setup clinic** is therefore held in the week preceding Day 1, at which
participants install and verify the toolchain against a written checklist issued with the
materials. The clinic is optional for participants who will not be building.

Participants using University-managed computers will require **IT clearance to install development
tools**. This is listed among the University's requirements at Section 10 because it must be
arranged before the clinic, not discovered during it.

### Daily schedule, Days 1 to 3

| Time | Block | Contact time |
|---|---|---|
| 08:00–08:15 | Opening, recap, roll call | Yes |
| 08:15–09:45 | **Block 1** | Yes |
| 09:45–10:00 | Break | Yes |
| 10:00–11:30 | **Block 2** | Yes |
| 11:30–12:00 | **Block 3** — questions; teams organise their afternoon | Yes |
| 12:00–13:00 | Lunch | No |
| 13:00–14:30 | **Block 4** — team workshop | Yes |
| 14:30–14:45 | Break | Yes |
| 14:45–16:15 | **Block 5** — team workshop | Yes |
| 16:15–17:00 | **Block 6** — demonstration and acceptance; close | Yes |

**Day 4 follows its own schedule**, set out in Section 7.

Eight hours of synchronous online delivery is demanding for participants and resource person alike.
The block structure, the frequent breaks, the shift from plenary to small-group work after lunch,
and the availability of recordings are the mitigations built into this design. The University may
wish to consider shorter days across a greater number of days; Section 11 sets out how the program
scales.

---

## 6. Program structure

| Day | The day's question | What exists by 17:00 |
|---|---|---|
| **1** | What are we building? | A written specification per team |
| **2** | How should it look and work? | A design ready to build |
| **3** | Build it | Working, reviewed software |
| **4** | Who uses it, and how? | Users trained in all three roles; the platform turned over |

Days 1 to 3 each close with a **demonstration and acceptance**, in which teams present their work
and the other teams accept or reject it against the criteria written on Day 1. This is not a
presentation exercise. It is how software is accepted in practice, and it produces the record of
what was completed.

### Teams

Participants work in **mixed teams of three to four**, each containing at least one technical and at
least one non-technical member. Teams remain together for all four days.

| Day | Phase | Who leads |
|---|---|---|
| 1 | Specify | Non-technical members — they hold the institutional need |
| 2 | Design | Shared |
| 3 | Build | Technical members |
| 4 | Use and own | Everyone |

Placing non-technical members in the lead on the first day is deliberate. The most consequential
part of building software is deciding what it should do, and the people closest to the institutional
process are those who know. It also establishes at the outset that every member of the team has
substantive work.

**Each team takes a genuine Normalite EDGE feature**, drawn from the platform's actual backlog,
rather than a practice exercise.

### Change control

Participants' work reaches the live platform through a controlled path, never directly.

| Step | Control |
|---|---|
| 1 | Work is submitted as a **proposed change** to the repository, not applied to it |
| 2 | The resource person **reviews every proposed change** before it is accepted |
| 3 | Accepted changes deploy first to a **separate test environment** and are verified there |
| 4 | Only verified changes are **promoted** to the live platform, with a documented rollback step |
| 5 | Anything that cannot be verified is **not promoted** |

**No participant holds direct write access to the live platform at any point in the program.** The
live system holds student examination records, and the separation of the environment in which
participants work from the one students sit examinations in is not negotiable.

Promotion of the accepted work occurs on Day 4 alongside the turnover, so that the University's own
personnel witness what is promoted and what is held back.

---

## 7. Session plans

### Day 1 — What are we building?

**Outcome focus:** LO1

#### Block 1 — See the finished thing first

*Method: demonstration and guided discussion.*

A live tour of Normalite EDGE: what it does, who uses it, and the problem it was built to solve.
Then, in plain language, what goes into building a system of this kind — the parts of a web
application, what each does, and how long each realistically takes.

#### Block 2 — Writing a specification someone could build from

*Method: worked example and annotated critique.*

The shape of a sound specification: the need, who it is for, what it must do, what it must **not**
change, the edge cases, and how completion will be recognised. Worked through against the platform's
own retake-examination specification, which is examined for what it does well and where it had to
be revised. A specification is a living document; when circumstances change, it is edited.

#### Blocks 4 and 5 — Team workshop

Each team selects a feature and writes its specification, including the acceptance criteria against
which the other teams will later assess it. **Non-technical members lead.** The resource person
rotates between breakout rooms.

#### Block 6 — Demonstration and acceptance

Teams present their specifications. The other teams read them adversarially, looking for ambiguity —
anything two readers could interpret differently.

**Output:** one written specification per team, reviewed and revised.

### Day 2 — How should it look and work?

**Outcome focus:** LO2

#### Block 1 — Designing screens and flows

*Method: demonstration; before-and-after critique.*

Sketching before building. What a usable screen looks like and what a poor one looks like, using the
platform's own screens as worked examples, including those that were redesigned and the reasons for
it. Why an examination system in particular must remain usable under pressure.

#### Block 2 — The information behind the screens

*Method: guided walkthrough.*

What the feature must know, where that information comes from, who is permitted to see it, and what
occurs when it is absent. Kept concrete: the actual data the actual feature touches.

#### Blocks 4 and 5 — Team workshop

Teams design their feature — the screens, the flow between them, and the information each requires.
Any contested choice is recorded in the specification with the reason for it.

#### Block 6 — Design review

Teams present; others test the design against the Day 1 acceptance criteria.

**Output:** one build-ready design per team.

### Day 3 — Build it

**Outcome focus:** LO3

#### Block 1 — Working with an AI coding assistant

*Method: live demonstration.*

Providing the specification, providing the context it requires, and iterating. Why a precise
specification produces sound code and a vague one produces confident error. How work is proposed to
the repository for review rather than applied directly, and why that distinction protects a live
system.

#### Block 2 — Reviewing what the machine produced

*Method: live demonstration; guided fault-finding.*

**The central skill of the program.** Real examples from this project of what the assistant produced
incorrectly — assumptions it made, checks it omitted, behaviour it broke silently — and how each was
identified. The platform's own security audit is used as the principal worked example: a documented
review that found what earlier work had missed, and the remediation that followed.

#### Blocks 4 and 5 — Team workshop

Teams build their feature against their specification, review the output, confirm it functions in
the test environment, and submit it as a proposed change. **Technical members lead.**

#### Block 6 — Cross-team review

Each team's work is examined by another team against the Day 1 acceptance criteria and either
accepted or returned. The resource person reviews everything accepted before it goes further.

**Output:** working, reviewed features proposed to the repository and verified in the test
environment.

### Day 4 — Who uses it, and how?

**Outcome focus:** LO4, LO5, LO6, LO7

The final day turns from building the platform to using it. The three user roles are taught in
sequence, hands-on in the live system, and the turnover closes the day.

**The order is deliberate — reviewee, then reviewer, then administrator.** The roles nest. All
participants should first see what a student experiences, since that is what the system exists for.
Reviewers must know what students see before building examinations for them. Administrators must
understand both before operating the platform for everyone.

#### Schedule for Day 4

| Time | Block | Contact time |
|---|---|---|
| 08:00–08:15 | Opening | Yes |
| 08:15–09:45 | **Block 1** — the platform end to end, and the three rules *(all)* | Yes |
| 09:45–10:00 | Break | Yes |
| 10:00–11:30 | **Block 2 — Track A** — Sitting an examination *(all)* | Yes |
| 11:30–12:00 | **Block 3** — questions; reviewees may be released | Yes |
| 12:00–13:00 | Lunch | No |
| 13:00–14:30 | **Block 4 — Track B** — Building and marking examinations | Yes |
| 14:30–14:45 | Break | Yes |
| 14:45–16:15 | **Block 5 — Track C** — Running the platform | Yes |
| 16:15–17:00 | **Block 6** — turnover; Deed of Assignment; evaluation; certificates | Yes |

#### Block 1 — The platform end to end, and three rules

*All participants. Method: live demonstration; rules briefing.*

How an examination flows in practice: a reviewer builds it, a student sits it, results and analytics
follow — demonstrated from all three perspectives in turn, so that each participant sees how their
own part connects to the others.

Then **three rules for anyone who handles student records**:

1. **Secrets.** What they are, which is the dangerous one, why they are never sent by email, and
   when they are rotated.
2. **Student data is personal data.** What the Data Privacy Act obliges the University to do, how
   long records are kept, and whom to notify when something goes wrong.
3. **AI rules.** What may never be provided to an assistant — student records above all — and who
   owns what an assistant produces.

#### Block 2 — Track A: Sitting an examination

*Reviewees; all participants attend. Workbook: Student Guide.*

Hands-on in the live system: signing in with a University account, locating a scheduled examination,
the examination screen and its timer, what occurs if a connection drops mid-examination, submitting,
reading results and rationalisations, and practice retakes after the deadline.

#### Block 4 — Track B: Building and marking examinations

*Reviewers and faculty. Workbook: Reviewer Manual.*

Hands-on: creating an examination, managing the question bank, sections and question types,
scheduling and time limits, determining when results are released to students, monitoring a live
session, reviewing submissions, and interpreting the analytics.

#### Block 5 — Track C: Running the platform

*Administrators and MIS. Workbook: Administrator Manual.*

Hands-on: provisioning users and assigning roles, disabling access, recovering external staff by
access link, system settings, reports and exports.

Then **operations**: what deployment means in practice, which accounts the platform depends upon,
what it costs the University at present, and **the backup decision** — the available options, their
costs, and what each protects against. Also covered: what the platform does **not** currently have —
automated test coverage of the examination engine, and uptime or error monitoring — and what that
means for whoever operates it.

#### Block 6 — The turnover

*Method: live, by screen share.*

Confirm University-owned accounts on every service the platform depends upon and verify that access
functions; move the institutional sign-in credential into a University-owned project; rotate every
secret; promote the participants' verified work; deploy from the University's own accounts; verify
the platform running under University control with the resource person's access removed.

**Schedule "A" of the Deed of Assignment is completed and countersigned first. It is the turnover
record.** The Deed is executed only once that schedule is complete, since the Deed warrants the
transfer as accomplished.

The day closes with evaluation forms and certificates.

**Attendance may be staged.** Reviewees may be released after Track A and reviewers after Track B,
with administrators and MIS personnel remaining through the turnover. The University may
alternatively prefer all participants to witness the turnover, which is equally appropriate.

**This day cannot be omitted.** It is both the point at which the platform's users learn to operate
it and the occasion of the turnover.

---

## 8. Assessment and certification

Assessment is by demonstrated output rather than by examination, consistent with an outcomes-based
design.

| Instrument | Outcome assessed | When |
|---|---|---|
| Peer acceptance against written criteria | LO1, LO2, LO3 | Close of Days 1 to 3 |
| Rules exercise | LO4, LO7 | Day 4 |
| Role track exercise, in the participant's own role | LO6 | Day 4 |
| Participation in the live turnover; administrator track exercise | LO5 | Day 4 |
| Participant evaluation | Program effectiveness | Day 4 |

**Certification.** A certificate of participation is issued to participants meeting the University's
attendance requirement. A template is provided at **Annex G**; the University may substitute its
own. The University may wish to distinguish participation from completion, the latter requiring that
the participant's team had its work accepted.

---

## 9. Learning resources

Existing documentation for the platform serves as the program's reference material and is supplied
to participants in advance. No additional textbook is required.

| Resource | Used for |
|---|---|
| **Student Guide** | Day 4, Track A — hands-on workbook for reviewees |
| **Reviewer Manual** | Day 4, Track B — hands-on workbook for reviewers |
| **Administrator Manual** | Day 4, Track C — hands-on workbook for administrators |
| System Documentation | Reference throughout; the destination for technical detail deliberately excluded from blocks |
| Project Summary | Day 1, including its account of the platform's current limitations |
| Retake-examination specification; design system documentation; one redesign specification | Worked examples, Days 1 and 2 |
| Security audit report | Worked example, Day 3 Block 2 |
| Setup checklist | Issued before the setup clinic |
| Session recordings | Catch-up and subsequent reference; retained by the University |

The three role manuals are used as **workbooks** on Day 4 rather than as background reading.
Participants work through their own role's manual in the live system, which also validates the
manuals: anything a participant cannot follow is a defect in the manual and is corrected before
turnover.

---

## 10. Requirements

### From each participant

- A computer on which development tooling may be installed, or IT clearance to install it
- A stable internet connection capable of sustained video and screen sharing
- A working camera and microphone
- Attendance at the setup clinic, for those who will be building
- An account with the AI coding assistant used in the program. Free or personal tiers are
  sufficient, and this proposal assumes participants use their own. Should the University prefer to
  provide licences, this is a separate cost to be determined: \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_
- Their University email account

### From the University

| Requirement | Note |
|---|---|
| Online meeting platform | Recording enabled; attendance report exportable, as it forms part of the activity record |
| File-sharing location | For materials and participants' work |
| **IT clearance for participants to install development tools** | Required before the setup clinic, for anyone on a University-managed computer |
| **A test environment** for the platform, separate from the live system | Required by the change control at Section 6. The resource person will configure it; it costs nothing on current hosting tiers |
| Participant list confirmed in advance | Required in order to compose mixed teams |
| Activity coordinator | Attendance, logistics, certificates |
| Nominated account custodians | The personnel who will hold the platform accounts after turnover |
| Recording and privacy notice | Participants informed that blocks are recorded and that attendance and evaluation data are collected and retained |

### From the resource person

All session materials, worked examples, exercises, and the setup checklist; facilitation of the
setup clinic, every block, and every breakout; review of all proposed changes before acceptance; the
turnover, including transfer of accounts and credentials; and the terminal report.

### Venue and materials

**None required.** Delivery is online, and all reference material already exists as documentation
for the platform. There is no venue, meals, printing, or supplies requirement.

---

## 11. Scaling the program

Each day is written to stand on its own, so that the sequence may be adjusted without redesign.

| Days | How it runs | Trade-off |
|---|---|---|
| **Three** | Days 1 and 2 merge into a single specify-and-design day | Designs will be less refined; the arc survives intact |
| **Four** | As presented here | The recommended shape |
| **Five or more** | Day 3 divides into build and revise | Teams gain a second pass at review, where the learning compounds; the strongest form of the program |

**Day 4 is fixed in every configuration.** It carries both the user training and the turnover. No
configuration omits it, and it is the one day that should not be compressed.

Should the University have a large number of users to train, **adding a second user-training day is
preferable to shortening this one.** The three role tracks are self-contained and may be repeated
for a further group without repeating Days 1 to 3.

Shorter days across a greater number of days is likewise viable and would reduce the fatigue noted
at Section 5. The University sets the number of days.

---

## 12. Program output

The program produces:

1. **Trained personnel** — participants able to specify, direct, and review software work, and users
   competent in their own platform role.
2. **The participants' accepted work**, reviewed and verified in the test environment before any
   promotion to the live platform.
3. **Written specifications and designs** — one per team, four to eight depending on enrolment —
   retained by the University as examples for future work.
4. **Session recordings**, retained by the University as a reusable training asset.
5. **Attendance records, evaluation results, and a terminal report.**

Separately, and not as a deliverable of this paid activity, the turnover on Day 4 places **custody
of every credential and account** with University personnel and completes **Schedule "A" of the Deed
of Assignment at Annex B**, which is the turnover record. Ownership of the platform transfers under
that Deed, without monetary consideration.

---

## 13. Budget

The sole cost item is the resource person's honorarium.

| Item | Basis | Amount |
|---|---|---|
| Resource person's honorarium | Contact hours × the University's approved rate for resource persons | \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ |
| Contact hours | 8 per day × \_\_\_\_ days | \_\_\_\_\_\_ hours |
| Venue, meals, materials, printing | Not applicable — online delivery, existing materials | None |

**The rate is the University's to apply**, from its approved schedule for resource persons. It is
left blank for the University to complete rather than proposed by the resource person.

| | |
|---|---|
| Source of fund | \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ |
| Account code | \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ |

**To be confirmed by the Accounting Office:** the applicable rate; whether preparation time is
compensable; whether the amount is gross or net of withholding tax; and the documentary
requirements for an individual payee, including Taxpayer Identification Number, the sworn
declaration of gross receipts where applicable, and the receipt or substitute documentation the
University requires.

### Certification of availability of funds

Funds for the above are available and hereby certified.

| | |
|---|---|
| \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ | Date: \_\_\_\_\_\_\_\_\_\_\_\_\_\_ |
| Budget Officer / Accountant | |

---

## 14. Standards and compliance alignment

Conducting this program produces evidence for several controls the University would otherwise have
to satisfy separately.

| Control | How it is met |
|---|---|
| ISO/IEC 27001:2022 **A.6.3** — information security awareness, education and training | Day 4 Block 1 rules briefing, with attendance, evaluation, and certificates as evidence |
| **Republic Act No. 10173, §26** — training of personnel handling personal data | The same briefing; the attendance record is the evidence |
| ISO 9001:2015 **§7.2** — competence, and retained documented information | The program as a whole: this design, attendance records, evaluation, terminal report |
| ISO/IEC 27001:2022 **A.5.14**, **A.8.12** — information transfer and data leakage prevention | The AI rules component, which most institutions have not yet addressed for AI tools |
| ISO/IEC 27001:2022 **A.8.31**, **A.8.32** — separation of environments, and change management | The change control at Section 6: proposed changes, review before acceptance, verification in a separate test environment, documented rollback |
| ISO/IEC 27001:2022 **A.5.30**, **A.8.13** | Indirectly, through the transfer of independent administrative control at turnover |

Keeping the Day 4 rules briefing concise and behavioural strengthens rather than weakens this. A.6.3
and RA 10173 §26 call for *awareness* training; a detailed technical lecture would be weaker
evidence of the same control.

### Matters remaining open

The platform's own Project Summary records seven current limitations. All are reproduced here rather
than only those bearing on the program, because the University is being asked to take sole custody
of the system.

| # | Matter | Standard | Note |
|---|---|---|---|
| S1 | No automatic database backups | ISO 27001 A.8.13; ISO 9001 §8.5.4 | The principal open risk. A decision for the University; see Section 15 |
| S2 | No automated regression coverage of the examination engine | ISO 9001 §8.5.1, §8.6 | The highest-risk component is verified manually. Relevant to whoever maintains it after turnover |
| S3 | No frontend automated tests | ISO 9001 §8.6 | As above |
| S4 | No uptime or error monitoring or alerting | ISO 27001 A.8.16 | Faults would be discovered by users rather than by the operator. Recommended for the University's attention; see Section 15 |
| S5 | No incident-response procedure or periodic access review | ISO 27001 A.5.15, A.5.18, A.5.24–A.5.26 | Becomes the University's responsibility at turnover |
| S6 | No written retention period for examination records | RA 10173 §11(e); ISO 27001 A.5.33 | Depends upon a University retention policy not yet adopted; worth raising with the Data Protection Officer |
| S7 | No sub-processor and data-residency register | RA 10173 §20(c); NPC Circular 16-02; ISO 27001 A.5.19–A.5.22 | Student data is processed by external hosting, storage, and identity providers. An outsourcing register is the stricter reading of the Act |
| S8 | No institutional policy on AI tool use | ISO 27001 A.5.14, A.8.12 | The program teaches the rules; adopting them as policy is a University action and should follow shortly afterwards |

**S1, S4, and S7 are the three worth acting on this year.** Each is materially cheaper to put in
place now than to reconstruct at audit.

---

## 15. Matters requiring the University's decision

**1. The honorarium rate and the number of days.** Both are the University's to determine. No amount
is proposed in this document; Section 13 expresses the honorarium as contact hours × the University's
approved rate, with the rate left blank for completion from the University's own schedule.

**2. Database backups.** The platform operates on no-cost hosting and therefore costs the University
nothing to run. The consequence is that the present database tier takes **no automatic backups** —
examination records could not be recovered if lost. This is a question of risk tolerance rather than
cost, and it belongs to the University. It is taught on Day 4 so that the decision is made
knowingly, and advice on the options is available at any time.

**3. Monitoring and alerting.** The platform has none. Faults are discovered by users rather than by
the operator. Basic uptime and error monitoring is available at low or no cost and would materially
change how quickly a problem during a live examination is noticed.

**4. The institutional sign-in credential.** Access for University email accounts depends upon a
credential presently held outside University ownership. Should it lapse, every user loses access
simultaneously. Transferring it forms part of the Day 4 turnover, costs nothing, and removes the
risk permanently.

**5. Ownership of the platform.** A training honorarium compensates teaching hours; it does not of
itself transfer software. The Deed of Assignment at **Annex B** exists so that the University
acquires the platform outright, without monetary consideration and independent of this activity's
budget. **It has not been reviewed by counsel and should be**, by the University's Legal Office,
before execution. The University should also determine whether it requires notarisation and a Board
resolution authorising acceptance, and how the asset is to be valued for its property records.

**6. Support after the program.** This activity provides for training and turnover. It does not
create an ongoing support obligation. Should the University wish to arrange continuing support, that
is properly the subject of a separate arrangement.

---

## 16. Approval

Respectfully submitted:

\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ Date: \_\_\_\_\_\_\_\_\_\_\_\_\_\_
**JOSEPHUS KIM L. SARSONAS**
Resource Person

Recommending approval:

\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ Date: \_\_\_\_\_\_\_\_\_\_\_\_\_\_
Name and position

Approved:

\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ Date: \_\_\_\_\_\_\_\_\_\_\_\_\_\_
Name and position

```{=openxml}
<w:p><w:r><w:br w:type="page"/></w:r></w:p>
```

## Annex A — Resource Person Profile

### Basis for the engagement

The qualification for this engagement is a working system. **Normalite EDGE** — the licensure
examination review and mock-examination platform built for Cebu Normal University — was designed,
built, deployed, and documented by the resource person, single-handedly, from first commit to
production.

The program teaches the method that produced it, using the system itself as the working material.
Every worked example is drawn from decisions the resource person made and can account for,
including those that turned out to be wrong.

### The platform

| | |
|---|---|
| **What it is** | A web-based licensure examination review and mock-examination platform |
| **Users** | Students sitting mock examinations, reviewers and faculty authoring and marking them, administrators operating the system |
| **Status** | Built, deployed, and available to the University |
| **Built by** | The resource person, working alone, across the full stack |

| Measure | Detail |
|---|---|
| Application programming interface | Approximately 83 route declarations across authentication, examinations, questions, attempts, results, analytics, users, and administration |
| Data model | 21 entities covering users, examinations, question banks, attempts, answers, results, and system settings |
| User roles | Three distinct roles with separate permissions, navigation, and views |
| Documentation | System documentation, three role-specific user manuals, a security audit report, and a project summary, authored alongside the system |

### What the system demonstrates

**End-to-end delivery.** Requirements, data design, interface, application logic, security,
deployment, and documentation, by one person. Nothing in the program is taught second-hand.

**Access control that separates authentication from authorisation.** Signing in successfully grants
nothing on its own; permission is read afresh from the database on every request, so that revoking
access takes effect immediately. Access is restricted to University accounts, enforced in
application code.

**Security audited and then hardened.** The system was reviewed against common web application
risks partway through development. That review identified missing controls — rate limiting, security
headers, and cross-site request forgery protection among them — and a dedicated remediation pass
addressed them, adding those controls together with input validation on mutating endpoints. The
audit report is retained and transfers to the University with the rest of the documentation.

This is the honest account, and it is the more useful one: it is a documented instance of a review
finding what earlier work had missed, which is precisely what Day 3 Block 2 teaches. The audit
serves as that block's principal worked example.

**Handling of student personal data**, with the retention and privacy questions identified and
written down rather than discovered subsequently.

**Operation at zero hosting cost**, with the trade-offs of that choice documented and put to the
University as a decision rather than concealed. The platform's own project summary lists its current
limitations frankly; those limitations are reproduced at Section 14 of this document.

**Specification-driven work where it mattered.** Feature and redesign work was specified in writing
before being built, and those specifications were revised as decisions changed. The retake-examination
specification and one redesign specification serve as the program's worked examples on Days 1 and 2.

**AI-assisted development with review discipline.** The platform was built with AI assistance. The
resource person's experience of where that assistance succeeded, and where it produced confident,
plausible, incorrect output, is the basis of the program's central block on reviewing
machine-written code.

### Documentation authored

System Documentation; Administrator Manual; Reviewer Manual; Student Guide; security audit report;
and a Project Summary including a frank account of the system's current limitations.

### Education and background

| | |
|---|---|
| Educational attainment | \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ |
| Institution | \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ |
| Current position | \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ |
| Other relevant work | \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ |
| Prior speaking or training engagements | \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ |
| Taxpayer Identification Number | \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ |
| Email | \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ |
| Contact number | \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ |

```{=openxml}
<w:p><w:r><w:br w:type="page"/></w:r></w:p>
```

## Annex B — Deed of Assignment

*A separate legal instrument, executed at the close of the final day and after Schedule "A" has
been completed and countersigned. It may be extracted and printed on its own for signature and
notarisation. **It has not been reviewed by counsel and should be reviewed by the University's
Legal Office before execution.***

### KNOW ALL PERSONS BY THESE PRESENTS

This Deed of Assignment is made and executed by and between:

**JOSEPHUS KIM L. SARSONAS**, Filipino, of legal age, with residence at **[address]**, hereinafter
referred to as the **"ASSIGNOR"**;

— and —

**CEBU NORMAL UNIVERSITY**, a state university organised and existing under the laws of the
Republic of the Philippines, with principal address at **[address]**, represented herein by
**[Name of Authorized Official]**, **[Position]**, duly authorised by **[Board resolution or
authority, if required]**, hereinafter referred to as the **"UNIVERSITY."**

### Recitals

**WHEREAS**, the Assignor conceived, designed, developed, and documented a web-based licensure
examination review and mock-examination platform known as **Normalite EDGE**, together with its
source code, database design, user interface, and accompanying documentation, hereinafter referred
to as the **"Platform"**;

**WHEREAS**, the Assignor created the Platform **on the Assignor's own time and with the Assignor's
own equipment**, outside the scope of any employment, internship, or engagement with any person or
entity, and the Platform was not commissioned by any party;

**WHEREAS**, no person or entity has contributed to the Platform in circumstances giving rise to
any claim of authorship, ownership, or licence over it, save for the third-party components
identified in Section 2;

**WHEREAS**, the Platform is deployed and available to the University, and the University desires
to acquire full ownership of it;

**WHEREAS**, the Assignor conducted the training program entitled *From Idea to Live System:
Building an Institutional Web Application* for the University, in the course of which the Platform
was deployed under the University's own accounts and its credentials placed in the University's
custody;

**WHEREAS**, the honorarium paid to the Assignor for that program compensated the delivery of
training and **did not constitute consideration for the Platform**, which the Assignor conveys
gratuitously by this instrument;

**NOW, THEREFORE**, out of the Assignor's liberality and in view of the foregoing premises, the
Assignor assigns to the University as follows, and the University accepts as provided in
Section 7:

### 1. Assignment

**1.1** The Assignor hereby **assigns, transfers, and conveys** unto the University, absolutely and
in perpetuity, all of the Assignor's rights, title, and interest in and to the Platform, including
its source code, database design and schema, user interface, configuration, and all documentation
prepared in connection with it.

**1.2** This assignment includes all copyright and other intellectual property rights subsisting in
the Platform, and the right to use, reproduce, modify, adapt, extend, publish, and dispose of the
Platform without restriction and without further reference to the Assignor.

**1.3** The University may engage any person or entity of its choosing to maintain, modify, or
extend the Platform. Nothing in this Deed requires the continued involvement of the Assignor.

**1.4** For the avoidance of doubt, **this assignment does not extend to the data held in the
Platform.** Examination records, user records, and all other personal data in the Platform are and
remain the University's, as provided in Section 6.

### 2. Third-party components

**2.1** The Platform incorporates open-source software components authored by third parties. The
Assignor does not own these components and does not purport to assign them.

**2.2** Each such component is licensed under terms permitting the University's use, modification,
and distribution of the Platform. The Assignor warrants that no component imposes any fee, royalty,
or restriction inconsistent with the University's ownership and use of the Platform, and shall
furnish an inventory of these components and their licences upon request.

### 3. Accounts, credentials, and turnover

**3.1** The Assignor **shall transfer** to the University, or place under the University's ownership
and control, every account and service upon which the Platform depends, as enumerated in
**Schedule "A"** below. Schedule "A", completed and signed by both parties, **is the turnover
record** and forms part of this Deed.

**3.2** The Assignor **shall deliver** all credentials, keys, and secrets associated with the
Platform to the University's nominated custodians, **shall rotate** them, and **shall remove** the
Assignor's own access.

**3.3** This Deed is executed only upon completion and countersignature of Schedule "A". Upon such
execution the obligations in Sections 3.1 and 3.2 are confirmed by both parties as performed.

**3.4** The Assignor confirms that no credential, key, or access retained by the Assignor is
necessary for the continued operation of the Platform.

### 4. Warranties of the Assignor

The Assignor warrants that:

**4.1** The Assignor is the sole author and owner of the Platform, subject only to Section 2, and
that the circumstances of its creation are as recited above;

**4.2** The Platform does not, to the Assignor's knowledge, infringe the intellectual property
rights of any third party;

**4.3** The Platform is free of any deliberate mechanism — time limitation, disabling code, hidden
access, or dependency under the Assignor's personal control — capable of impairing its operation
after this assignment;

**4.4** No portion of the Platform has been assigned, licensed, pledged, or otherwise encumbered in
favour of any other person; and

**4.5** The Assignor shall indemnify the University against any third-party claim arising from a
breach of the warranties in this Section.

**4.6** Save as expressly stated in this Section, the Platform is conveyed **as is**. The Assignor
gives no warranty as to fitness for any particular purpose or freedom from defects. The Platform's
known limitations are documented in its accompanying Project Summary, which the University
acknowledges having received.

### 5. Attribution and moral rights

**5.1** The Assignor may identify the Platform as the Assignor's work in a professional portfolio or
curriculum vitae, using only publicly visible aspects of it. This right does not extend to source
code, data, credentials, or any information belonging to the University, and may be withdrawn by the
University at any time by written notice.

**5.2** Save as provided in Section 5.1, the Assignor **waives**, to the fullest extent permitted by
law, all moral rights in the Platform, including the rights of attribution and integrity, and
asserts no claim of any kind over the Platform.

### 6. Personal data

**6.1** The University is and remains the **personal information controller** in respect of all
personal data held in the Platform. In creating and maintaining the Platform the Assignor acted as
**personal information processor** on the University's behalf.

**6.2** The Assignor shall **irretrievably delete** all copies of Platform data in the Assignor's
possession or control — including local databases, exports, backups, and any copy held in a
development environment — within **thirty (30) days** of the date of this Deed, and shall certify
in writing to the University that this has been done.

### 7. Acceptance by the University

**7.1** The University hereby **accepts** the assignment and conveyance made by the Assignor in this
Deed, and acknowledges the Assignor's liberality in making it.

**7.2** The University shall determine the value at which the Platform is recorded in its property
and accounting records. The Assignor makes no representation as to that value.

### 8. General

**8.1 Governing law and venue.** This Deed is governed by the laws of the Republic of the
Philippines. Any action arising from it shall be brought exclusively in the proper courts of
\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_.

**8.2 Entire agreement.** This Deed constitutes the entire agreement of the parties as to the
subject matter and supersedes all prior discussions and undertakings concerning it.

**8.3 Amendment.** No amendment is effective unless in writing and signed by both parties.

**8.4 Counterparts.** This Deed may be executed in counterparts, each of which is an original.

**8.5 Severability.** Should any provision be held invalid, the remaining provisions continue in
full force.

**8.6 Effectivity.** This Deed takes effect upon its execution and binds the parties, their heirs,
successors, and assigns.

**IN WITNESS WHEREOF**, the parties have hereunto set their hands this \_\_\_\_\_\_ day of
\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_, 20\_\_\_\_ at \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_, Philippines.

| | |
|---|---|
| **JOSEPHUS KIM L. SARSONAS** | **CEBU NORMAL UNIVERSITY** |
| Assignor | By: |
| | |
| \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ | \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ |
| Signature | **[Name of Authorized Official]** |
| | **[Position]** |

SIGNED IN THE PRESENCE OF:

| | |
|---|---|
| \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ | \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ |
| Printed name of witness | Printed name of witness |

### Acknowledgment

REPUBLIC OF THE PHILIPPINES )
\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ ) S.S.

**BEFORE ME**, a Notary Public for and in \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_, this
\_\_\_\_\_\_ day of \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_, 20\_\_\_\_, personally appeared:

| Name | Competent evidence of identity | Date and place issued |
|---|---|---|
| JOSEPHUS KIM L. SARSONAS | \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ | \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ |
| \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ | \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ | \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ |

known to me and to me known to be the same persons who executed the foregoing Deed of Assignment,
consisting of \_\_\_\_\_\_ pages including the page on which this Acknowledgment appears, and they
acknowledged to me that the same is their free and voluntary act and deed.

**WITNESS MY HAND AND SEAL** on the date and at the place first above written.

\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_
Notary Public

Doc. No. \_\_\_\_\_\_;
Page No. \_\_\_\_\_\_;
Book No. \_\_\_\_\_\_;
Series of 20\_\_\_\_.

### Schedule "A" — Turnover record

*To be completed and countersigned **before** the Deed is executed. Services are described by the
function they perform, so that a subsequent change of provider does not require this Deed to be
amended.*

| # | Item | Function | Transferred | Verified by (University custodian) |
|---|---|---|---|---|
| 1 | Source code repository | Holds the Platform's source code and its history | ☐ | |
| 2 | Database and identity service | Stores Platform data and issues sign-in sessions | ☐ | |
| 3 | Application hosting service | Runs the Platform's server component | ☐ | |
| 4 | Web hosting service | Serves the Platform's user interface | ☐ | |
| 5 | Media storage service | Stores uploaded images and profile pictures | ☐ | |
| 6 | Institutional sign-in credential | Enables sign-in for University email accounts | ☐ | |
| 7 | Domain name and DNS records | Addresses at which the Platform is reached | ☐ | |
| 8 | Test environment | Separate environment used for verification | ☐ | |
| 9 | Documentation set | System documentation, user manuals, security audit report, project summary | ☐ | |
| 10 | Participant specifications and designs | Produced during the training program | ☐ | |
| 11 | Any other account or service the Platform depends upon | \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ | ☐ | |

**Credentials.** All keys and secrets associated with the above have been delivered to the
University's nominated custodians and rotated. The service key permitting unrestricted database
access was rotated first.

**Custodians nominated by the University:**

| Item | Custodian | Position |
|---|---|---|
| \_\_\_\_\_\_\_\_\_\_\_\_ | \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ | \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ |
| \_\_\_\_\_\_\_\_\_\_\_\_ | \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ | \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ |
| \_\_\_\_\_\_\_\_\_\_\_\_ | \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ | \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ |

Completed and confirmed on \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_.

| | |
|---|---|
| \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ | \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ |
| Assignor | For the University |

```{=openxml}
<w:p><w:r><w:br w:type="page"/></w:r></w:p>
```

## Annex C — Attendance and Participation Record

*One copy to be completed per day.*

### How attendance is evidenced for an online activity

A physical signed sheet is not available for online delivery. Attendance is therefore captured from
**two independent sources** and consolidated below. Both are retained.

| Source | What it provides |
|---|---|
| **1. Meeting platform attendance report** | Join and leave times for every participant, exported by the activity coordinator at the close of the day. Attached to this record |
| **2. Participant check-in form** | Completed by each participant at the start of each block (see below) |

### Check-in form

*May be deployed as an online form. One submission per participant per block.*

| Field | Entry |
|---|---|
| Full name | \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ |
| Office / College | \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ |
| Day number | \_\_\_\_\_\_ |
| Block | ☐ 1  ☐ 2  ☐ 3  ☐ 4  ☐ 5  ☐ 6 |
| I am present for this block | ☐ |
| Any connection difficulty to report | \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ |

### Session details

| | |
|---|---|
| Day number | \_\_\_\_ of \_\_\_\_ |
| Date | \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ |
| Scheduled time | 08:00 – 17:00 |
| Contact hours | 8 |
| Meeting platform | \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ |
| Day recorded | ☐ Yes  ☐ No |
| Activity coordinator | \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ |

### Participants

Mark each block attended. "Full" indicates presence for all six blocks.

**Days 1 to 3:** record the participant's team number under "Team / Track."
**Day 4:** record the role track in which they were trained — **A** reviewee, **B** reviewer,
**C** administrator. Day 4 may include users invited only for the role tracks who did not attend
the earlier days; list them here in the same manner and mark only the blocks attended. Reviewees
may be released after Track A and reviewers after Track B, so partial attendance on Day 4 is
expected and does not constitute absence.

| # | Name | Office / College | Team / Track | B1 | B2 | B3 | B4 | B5 | B6 | Full |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | | | | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| 2 | | | | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| 3 | | | | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| 4 | | | | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| 5 | | | | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| 6 | | | | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| 7 | | | | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| 8 | | | | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| 9 | | | | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| 10 | | | | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| 11 | | | | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| 12 | | | | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| 13 | | | | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| 14 | | | | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| 15 | | | | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| 16 | | | | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| 17 | | | | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| 18 | | | | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| 19 | | | | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| 20 | | | | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| 21 | | | | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| 22 | | | | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| 23 | | | | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| 24 | | | | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |

### Connection interruptions

Recorded so that a lost connection is not misread as absence and the catch-up recording can be
directed to the participant concerned.

| Name | Block affected | Approximate duration | Recording provided |
|---|---|---|---|
| | | | ☐ |
| | | | ☐ |
| | | | ☐ |

### Summary

| | |
|---|---|
| Participants registered | \_\_\_\_\_\_ |
| Attending in full | \_\_\_\_\_\_ |
| Attending in part | \_\_\_\_\_\_ |
| Absent | \_\_\_\_\_\_ |
| Contact hours delivered | \_\_\_\_\_\_ |

### Certification

**Certified by the University.** I certify that the above is a true and accurate record of
attendance for this day, consolidated from the meeting platform attendance report and the
participant check-in forms.

| | |
|---|---|
| \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ | Date: \_\_\_\_\_\_\_\_\_\_\_\_\_\_ |
| Activity Coordinator — name and position | |

| | |
|---|---|
| \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ | Date: \_\_\_\_\_\_\_\_\_\_\_\_\_\_ |
| Head of sponsoring office — name and position | |

**Attested by the resource person.** I attest that I delivered this day of the program for the
contact hours stated.

| | |
|---|---|
| \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ | Date: \_\_\_\_\_\_\_\_\_\_\_\_\_\_ |
| **JOSEPHUS KIM L. SARSONAS**, Resource Person | |

**Attachment:** meeting platform attendance export for this day.

> **Privacy notice.** The names, offices, and participation data collected on this form are
> processed by Cebu Normal University as personal information controller, for the purposes of
> recording attendance, issuing certificates, and supporting the disbursement of the resource
> person's honorarium. They are retained in accordance with the University's records retention
> policy. Enquiries may be directed to the University's Data Protection Officer.

```{=openxml}
<w:p><w:r><w:br w:type="page"/></w:r></w:p>
```

## Annex D — Participant Evaluation Form

*May be deployed as an online form. The questions below are the source of truth for its content;
responses should be exported and retained with the activity records.*

Responses are used to improve the program and to report on whether it achieved what it set out to.
Please answer frankly — an unhelpful block is more useful to know about than a polite score.

| | |
|---|---|
| Office / College *(optional)* | \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ |
| Team number *(if applicable)* | \_\_\_\_\_\_ |
| Days attended | \_\_\_\_ of \_\_\_\_ |
| Did you write code before this program? | ☐ Yes  ☐ No  ☐ A little |
| My role on the platform | ☐ Reviewee  ☐ Reviewer / faculty  ☐ Administrator / MIS |
| I attended | ☐ All days  ☐ The final day only |

### Part A — The program

Rate each from **1 (strongly disagree) to 5 (strongly agree)**.

| # | Statement | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|---|
| A1 | The objectives were clear from the start | ☐ | ☐ | ☐ | ☐ | ☐ |
| A2 | The content was relevant to my work at the University | ☐ | ☐ | ☐ | ☐ | ☐ |
| A3 | The days built on each other in a sensible order | ☐ | ☐ | ☐ | ☐ | ☐ |
| A4 | The pace was appropriate for me | ☐ | ☐ | ☐ | ☐ | ☐ |
| A5 | The balance of teaching and hands-on work was right | ☐ | ☐ | ☐ | ☐ | ☐ |
| A6 | Working in a mixed technical and non-technical team was valuable | ☐ | ☐ | ☐ | ☐ | ☐ |
| A7 | Using a real system rather than a practice exercise was valuable | ☐ | ☐ | ☐ | ☐ | ☐ |
| A8 | The hands-on training in my own role prepared me to use the platform | ☐ | ☐ | ☐ | ☐ | ☐ |

### Part B — The resource person

| # | Statement | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|---|
| B1 | Explained clearly, including to those without a technical background | ☐ | ☐ | ☐ | ☐ | ☐ |
| B2 | Knew the subject thoroughly | ☐ | ☐ | ☐ | ☐ | ☐ |
| B3 | Answered questions usefully | ☐ | ☐ | ☐ | ☐ | ☐ |
| B4 | Gave adequate support during hands-on work | ☐ | ☐ | ☐ | ☐ | ☐ |
| B5 | Was candid about limitations and difficulties, not only successes | ☐ | ☐ | ☐ | ☐ | ☐ |

### Part C — Online delivery

| # | Statement | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|---|
| C1 | The online format worked well for this program | ☐ | ☐ | ☐ | ☐ | ☐ |
| C2 | Screen sharing was clear and easy to follow | ☐ | ☐ | ☐ | ☐ | ☐ |
| C3 | Breakout rooms and role tracks worked well | ☐ | ☐ | ☐ | ☐ | ☐ |
| C4 | Breaks were frequent and long enough | ☐ | ☐ | ☐ | ☐ | ☐ |
| C5 | My own connection was adequate throughout | ☐ | ☐ | ☐ | ☐ | ☐ |
| C6 | Materials and the setup checklist were provided in good time | ☐ | ☐ | ☐ | ☐ | ☐ |

**Was a full day, 08:00 to 17:00, online a reasonable length?**
☐ Yes, it worked  ☐ Long but manageable  ☐ Too long — I would prefer shorter days across more days

### Part D — What you can now do

Rate your confidence **before** and **now**, each from **1 (not at all confident) to 5 (fully
confident)**.

| # | I can... | Before | Now |
|---|---|---|---|
| D1 | Write a specification another person or tool could build from | \_\_\_\_ | \_\_\_\_ |
| D2 | Design the screens and flow of a feature | \_\_\_\_ | \_\_\_\_ |
| D3 | Direct an AI coding assistant against a specification | \_\_\_\_ | \_\_\_\_ |
| D4 | Judge whether what it produced is acceptable | \_\_\_\_ | \_\_\_\_ |
| D5 | Apply basic security and data-privacy rules to student records | \_\_\_\_ | \_\_\_\_ |
| D6 | Explain how the platform is deployed and how its credentials are held | \_\_\_\_ | \_\_\_\_ |
| D7 | Use Normalite EDGE confidently in my own role, without outside help | \_\_\_\_ | \_\_\_\_ |
| D8 | Explain sensible rules for AI use in University software work | \_\_\_\_ | \_\_\_\_ |

### Part E — In your own words

**1. Which block or topic was most useful to you, and why?**

\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_

\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_

**2. Which was least useful, or hardest to follow?**

\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_

\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_

**3. What will you do differently in your work as a result of this program?**

\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_

\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_

**4. What should be added, removed, or changed if this program runs again?**

\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_

\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_

**5. Anything else the University should know.**

\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_

\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_

> **Privacy notice.** Responses are processed by Cebu Normal University as personal information
> controller, for the purpose of evaluating and improving this program and reporting on its
> outcomes. Office and team fields are optional. Responses are retained in accordance with the
> University's records retention policy. Enquiries may be directed to the University's Data
> Protection Officer.

```{=openxml}
<w:p><w:r><w:br w:type="page"/></w:r></w:p>
```

## Annex E — Terminal Report

*Completed after the final day and submitted with its attachments. This report, together with the
attendance records and the certificate of appearance at Annex F, is ordinarily what supports the
release of the honorarium.*

### 1. Activity details

| | |
|---|---|
| Title | From Idea to Live System: Building an Institutional Web Application |
| Mode | Online, synchronous |
| Meeting platform | \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ |
| Days held | \_\_\_\_ of \_\_\_\_ planned |
| Dates | \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ |
| Contact hours delivered | \_\_\_\_\_\_ *(8 per day)* |
| Participants registered | \_\_\_\_\_\_ |
| Participants completing | \_\_\_\_\_\_ |
| Days recorded | ☐ All  ☐ Some  ☐ None |
| Setup clinic held | ☐ Yes  ☐ No — attendance: \_\_\_\_\_\_ |

### 2. Objectives against outcomes

| # | Objective | Achieved | Evidence |
|---|---|---|---|
| LO1 | Turn an institutional need into a written specification | ☐ | Team specifications, Day 1 |
| LO2 | Produce a design and record the reasoning behind it | ☐ | Team designs, Day 2 |
| LO3 | Direct an AI assistant and critically review its output | ☐ | Accepted features, Day 3 |
| LO4 | Apply security and data-privacy rules to student records | ☐ | Rules exercise, Day 4 |
| LO5 | Describe deployment and credential custody | ☐ | Turnover participation; administrator track, Day 4 |
| LO6 | Use Normalite EDGE competently in own role | ☐ | Role track exercises, Day 4 |
| LO7 | Set institutional rules for AI use | ☐ | Rules discussion, Day 4 |

### 3. What was delivered, by day

| Day | Date | Topic | Output produced | Notes |
|---|---|---|---|---|
| 1 | | What are we building? | | |
| 2 | | How should it look and work? | | |
| 3 | | Build it | | |
| 4 | | Who uses it, and how? | | |
| 5 | | | | |

### 4. Outputs

| # | Item | Completed | Detail |
|---|---|---|---|
| 1 | Users trained in all three roles, hands-on in the live system | ☐ | See table below |
| 2 | Participants' work reviewed and verified in the test environment | ☐ | Number verified: \_\_\_\_ |
| 3 | Verified work promoted to the live platform | ☐ | Number promoted: \_\_\_\_ ; held back: \_\_\_\_ |
| 4 | Specifications and designs produced | ☐ | \_\_\_\_ teams |
| 5 | All accounts and services transferred to University ownership | ☐ | See Annex B, Schedule "A" |
| 6 | All credentials delivered to nominated custodians and rotated | ☐ | |
| 7 | Resource person's access removed and verified | ☐ | |
| 8 | Institutional sign-in credential moved to University ownership | ☐ | |
| 9 | Schedule "A" completed and countersigned as the turnover record | ☐ | |
| 10 | Deed of Assignment executed | ☐ | |

**Users trained, by role:**

| Track | Role | Users trained | Workbook used |
|---|---|---|---|
| A | Reviewee — sitting an examination | \_\_\_\_\_\_ | Student Guide |
| B | Reviewer / faculty — building and marking examinations | \_\_\_\_\_\_ | Reviewer Manual |
| C | Administrator / MIS — running the platform | \_\_\_\_\_\_ | Administrator Manual |

**Corrections made to the manuals during the tracks** *(anything a participant could not follow is
a defect in the manual, and was corrected before turnover)*:

\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_

**Teams and the features they delivered:**

| Team | Members | Feature specified and built | Accepted by | Promoted |
|---|---|---|---|---|
| 1 | | | | ☐ |
| 2 | | | | ☐ |
| 3 | | | | ☐ |
| 4 | | | | ☐ |
| 5 | | | | ☐ |
| 6 | | | | ☐ |
| 7 | | | | ☐ |
| 8 | | | | ☐ |

### 5. Attendance summary

| Day | Registered | Full attendance | Partial | Absent |
|---|---|---|---|---|
| 1 | | | | |
| 2 | | | | |
| 3 | | | | |
| 4 | | | | |
| 5 | | | | |

Attendance records for each day, with the meeting platform exports attached, accompany this report.

### 6. Evaluation summary

| Part | Average rating *(out of 5)* |
|---|---|
| A — The program | \_\_\_\_\_\_ |
| B — The resource person | \_\_\_\_\_\_ |
| C — Online delivery | \_\_\_\_\_\_ |

Parts A to C are satisfaction data. **Part D is confidence gain**, reported as the change from the
before-rating to the now-rating; competence itself is evidenced by Section 2 above.

| Part D — confidence gain | Average before | Average now | Change |
|---|---|---|---|
| Across D1 to D8 | \_\_\_\_\_\_ | \_\_\_\_\_\_ | \_\_\_\_\_\_ |

**Response rate:** \_\_\_\_ of \_\_\_\_ participants.

**Most frequently cited as most useful:**
\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_

**Most frequently cited as needing improvement:**
\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_

**On the full-day online format:**
\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_

### 7. Issues encountered

To be recorded candidly, including anything that reduced what participants gained. Common
possibilities: connection loss during a block; participants arriving without the toolchain or AI
assistant configured; IT clearance not granted in time; uneven pace between technical and
non-technical members; insufficient time for the role tracks or the turnover; users invited only
for Day 4 arriving without accounts.

| # | Issue | Effect | How it was handled |
|---|---|---|---|
| 1 | | | |
| 2 | | | |
| 3 | | | |

### 8. Recommendations

**For the University**

1. **The backup decision.** \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ *(record the decision taken, or
   that it remains open)*
2. **Monitoring and alerting.** \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_
3. **Adoption of AI use rules as institutional policy.** The program taught them; adoption is a
   University action.
4. **A written retention period for examination records**, and a **sub-processor register**, in
   consultation with the Data Protection Officer.
5. **Automated regression coverage of the examination engine**, which the platform currently lacks.
6. **Continuing custody of the accounts.** Confirm that the nominated custodians remain in post and
   that access is reviewed when they change.
7. \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_

**If the program runs again**

1. \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_
2. \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_
3. \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_

### 9. Attachments

| Attached | Item |
|---|---|
| ☐ | Attendance and participation record, one per day |
| ☐ | Meeting platform attendance exports |
| ☐ | Participant check-in form responses |
| ☐ | Participant evaluation responses |
| ☐ | Team specifications and designs |
| ☐ | Schedule "A", completed and countersigned — the turnover record |
| ☐ | Executed Deed of Assignment |
| ☐ | Certificate of appearance |
| ☐ | Session recordings, or the location at which they are held |

### 10. Certification

I certify that the activity described was delivered as reported, for the contact hours stated, and
that the outputs recorded above were produced.

| | |
|---|---|
| \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ | Date: \_\_\_\_\_\_\_\_\_\_\_\_\_\_ |
| **JOSEPHUS KIM L. SARSONAS**, Resource Person | |

Noted and accepted:

| | |
|---|---|
| \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ | Date: \_\_\_\_\_\_\_\_\_\_\_\_\_\_ |
| Name and position | |

```{=openxml}
<w:p><w:r><w:br w:type="page"/></w:r></w:p>
```

## Annex F — Certificate of Appearance

*Issued by the University after the final day. Ordinarily required to support the disbursement of a
resource person's honorarium.*

### CERTIFICATE OF APPEARANCE

**TO WHOM IT MAY CONCERN:**

This is to certify that **JOSEPHUS KIM L. SARSONAS** appeared before this University and served as
**Resource Person** for the training program entitled **"From Idea to Live System: Building an
Institutional Web Application"**, conducted online on the dates and for the hours set out below.

| Day | Date | Time | Contact hours |
|---|---|---|---|
| 1 | \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ | 08:00 – 17:00 | 8 |
| 2 | \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ | 08:00 – 17:00 | 8 |
| 3 | \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ | 08:00 – 17:00 | 8 |
| 4 | \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ | 08:00 – 17:00 | 8 |
| 5 | \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ | \_\_\_\_\_\_\_\_\_\_\_ | \_\_\_\_ |
| | | **Total** | **\_\_\_\_** |

Attendance was verified from the meeting platform's attendance report and the participant check-in
records for each day.

This certification is issued upon the request of the above-named for whatever legal purpose it may
serve.

Issued this \_\_\_\_\_\_ day of \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_, 20\_\_\_\_ at Cebu City, Philippines.

| | |
|---|---|
| \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ | \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ |
| Activity Coordinator | Head of sponsoring office |
| Name and position | Name and position |

```{=openxml}
<w:p><w:r><w:br w:type="page"/></w:r></w:p>
```

## Annex G — Certificate of Participation

*Template. The University may substitute its own.*

### CERTIFICATE OF PARTICIPATION

This certifies that

### \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_

has participated in

**FROM IDEA TO LIVE SYSTEM: BUILDING AN INSTITUTIONAL WEB APPLICATION**

a \_\_\_\_\_\_-hour training program conducted online by Cebu Normal University on
\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_.

☐ **Participation** — attended not less than \_\_\_\_\_\_ per cent of the program's contact hours.

☐ **Completion** — attended as above, and was a member of a team whose work was accepted.

Given this \_\_\_\_\_\_ day of \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_, 20\_\_\_\_.

| | |
|---|---|
| \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ | \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ |
| **JOSEPHUS KIM L. SARSONAS** | Head of sponsoring office |
| Resource Person | Name and position |
