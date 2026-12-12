# Training Design

**CEBU NORMAL UNIVERSITY**
**Prepared by:** Josephus Kim L. Sarsonas — Resource Person
**Date:** 26 August 2026

---

## I. Program Title

**FROM IDEA TO LIVE SYSTEM: A CAPACITY-BUILDING PROGRAM ON DEVELOPING AND OPERATING AN
INSTITUTIONAL WEB APPLICATION**

*A four-day online training-workshop on the Normalite EDGE licensure examination review platform.*

---

## II. Basic Information

| | |
|---|---|
| **Program title** | From Idea to Live System: A Capacity-Building Program on Developing and Operating an Institutional Web Application |
| **Target participants** | Management Information Systems and Information Technology personnel; faculty members with a technical background; academic and administrative staff who operate the Normalite EDGE platform; and students who use it |
| **Number of participants** | Sixteen (16) to thirty-two (32), organised into four (4) to eight (8) mixed teams of four |
| **Duration** | Four (4) Saturdays, 08:00–17:00, inclusive of a one-hour lunch break |
| **Total contact hours** | **Thirty-two (32) hours** — eight (8) contact hours per day |
| **Mode of delivery** | Online, synchronous, with recording |
| **Platform** | \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ |
| **Proposed dates** | \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ |
| **Venue** | Not applicable — delivered online |
| **Resource person** | Josephus Kim L. Sarsonas *(profile at Annex A)* |
| **Sponsoring office** | \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ |
| **Activity coordinator** | \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ |

### Expected output

| # | Output | Retained by |
|---|---|---|
| 1 | **Trained personnel** — participants able to specify, direct, review, and operate institutional software; and users competent in each of the platform's three roles | The University |
| 2 | **The participants' own accepted work** — features they specified, designed, built, and had peer-reviewed, verified in a test environment | The University |
| 3 | Four (4) to eight (8) written specifications and designs, one per team | The University |
| 4 | Recordings of all sessions, as a reusable training asset | The University |
| 5 | Operational custody of the platform's accounts and credentials, recorded on the Turnover Record at **Annex B** | The University |
| 6 | Attendance records and a terminal report | The University |

---

## III. Rationale and Background

Cebu Normal University operates the **Normalite EDGE** platform for licensure examination review and
mock examinations. Students sit mock examinations on it, reviewers and faculty author and mark those
examinations, and administrators manage the accounts, schedules, and results.

**The identified competency gap.** The knowledge required to build, deploy, recover, and extend the
platform presently resides with one person outside the University. No University personnel can at
present deploy the system, rotate its credentials, recover it after a failure, or extend it to meet
a new requirement. Documentation alone does not close this gap: a manual describes what to do, but
it does not confer the capability to do it, and it cannot be interrogated when something behaves
unexpectedly.

This is an institutional continuity risk. It is also a capability gap of a kind the University will
meet repeatedly, since a teacher-education institution increasingly relies on internally developed
tools for review programs, assessment, and records.

**The response.** This program transfers both the specific knowledge of the platform and the general
method that produced it. Participants finish able to state what a system must do, direct its
construction, judge whether what was produced is acceptable, and operate the result. The same method
applies to the University's next internal system.

**Alignment.** The design follows an outcomes-based structure: a terminal objective, enabling
objectives expressed in measurable terms, activities aligned to each objective, and assessment by
demonstrated output rather than by recitation. Should the University wish to anchor the activity to
a specific issuance for its own records, the reference may be inserted here:
\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_.

**On the use of artificial intelligence tools.** Construction work in this program is carried out
with the assistance of an AI coding tool. This is a deliberate design decision. It reflects how the
platform under study was actually built; it reflects how small institutional systems are
increasingly produced; and it lowers the technical barrier sufficiently that a participant who does
not write code can take a substantive part in producing working software. What the program insists
upon is the discipline surrounding the tool — a precise specification going in, and a critical
review coming out. That review discipline is the single most important competency the program
develops.

---

## IV. Objectives

### A. Terminal Objective

At the close of the program, participants shall be able to **take an institutional requirement for
software from written specification, through design and supervised construction, to a verified
deployment — and to operate the Normalite EDGE platform competently in their respective roles
without external assistance.**

### B. Enabling Objectives

| No. | Enabling objective | Day | Assessed by |
|---|---|---|---|
| EO1 | **Translate** an institutional need into a written specification stating required behaviour, exclusions, edge cases, and acceptance criteria | 1 | Peer acceptance of the team specification |
| EO2 | **Critique** a written specification for ambiguity, identifying statements open to more than one reading | 1 | Participation in the adversarial review |
| EO3 | **Produce** a screen-and-flow design for a specified feature, and record the reasoning for contested choices | 2 | Peer acceptance at design review |
| EO4 | **Identify** the information a feature requires, its source, and who is permitted to access it | 2 | Design review |
| EO5 | **Direct** an AI coding assistant against a written specification, supplying the context it requires | 3 | Submission of a working proposed change |
| EO6 | **Evaluate** machine-generated code against acceptance criteria and identify defects, omissions, and silent breakage | 3 | Cross-team review; resource person's review |
| EO7 | **Apply** institutional rules on the handling of credentials, student personal data, and AI tools | 4 | Rules exercise |
| EO8 | **Perform** the tasks of their own platform role — sitting an examination, constructing and marking one, or administering the system | 4 | Role track performance check |
| EO9 | **Describe** the platform's deployment arrangement and the custody and rotation of its credentials | 4 | Post-test; participation in the turnover |

---

## V. Training Matrix / Program of Activities

**Facilitation.** Unless otherwise stated, the Resource Person facilitates. During breakout
workshops the Resource Person rotates between team rooms; team leads facilitate within each room.
The Activity Coordinator handles the opening programme, attendance, and closing administration.

### Day 1 — Specification

*Guiding question: what are we building?*

| Time | Topic / Activity | Methodology | Facilitator |
|---|---|---|---|
| 08:00–08:30 | Opening programme: prayer, introduction of participants, levelling of expectations, orientation to the program and its outputs. **Administration of the pre-test.** | Plenary | Activity Coordinator; Resource Person |
| 08:30–10:00 | **Session 1.** Orientation to Normalite EDGE: what the platform does, who uses it, and the problem it addresses. The component parts of a web application and the function of each. | Lecture-demonstration against the live system; guided discussion | Resource Person |
| 10:00–10:15 | Break | | |
| 10:15–11:45 | **Session 2.** Writing a specification another person or tool can build from: the need, the users, required behaviour, express exclusions, edge cases, and acceptance criteria. | Worked example; annotated critique of an actual project specification | Resource Person |
| 11:45–12:00 | Team formation; selection of features; clarification of the workshop task | Plenary | Resource Person |
| 12:00–13:00 | Lunch break *(not counted as contact time)* | | |
| 13:00–14:30 | **Workshop 1.** Drafting the team specification: problem statement, affected users, required behaviour, information touched. Staff and student members lead. | Breakout workshop, one room per team | Resource Person (rotating); team leads |
| 14:30–14:45 | Break | | |
| 14:45–16:15 | **Workshop 2.** Drafting acceptance criteria; internal review and revision of the specification. | Breakout workshop | Resource Person (rotating); team leads |
| 16:15–17:00 | **Demonstration and acceptance.** Teams present their specifications; other teams review them adversarially for ambiguity. | Plenary; structured peer critique | Resource Person |

**Expected output for the day:** one written, peer-reviewed specification per team.

### Day 2 — Design

*Guiding question: how should it look and work?*

| Time | Topic / Activity | Methodology | Facilitator |
|---|---|---|---|
| 08:00–08:15 | Opening; recap of Day 1; roll call | Plenary | Activity Coordinator |
| 08:15–09:45 | **Session 3.** Designing screens and flows. Characteristics of a usable screen and of a poor one, illustrated with the platform's own screens, including those that were redesigned and why. Usability under examination conditions. | Lecture-demonstration; before-and-after critique | Resource Person |
| 09:45–10:00 | Break | | |
| 10:00–11:30 | **Session 4.** The information behind the screens: what a feature must know, where that information originates, who may see it, and what occurs when it is absent. | Guided walkthrough of the live system | Resource Person |
| 11:30–12:00 | Clarification of the workshop task; questions | Plenary | Resource Person |
| 12:00–13:00 | Lunch break *(not counted as contact time)* | | |
| 13:00–14:30 | **Workshop 3.** Designing the team's feature: screens and the flow between them. | Breakout workshop | Resource Person (rotating); team leads |
| 14:30–14:45 | Break | | |
| 14:45–16:15 | **Workshop 4.** Identifying the information required and its access rules; recording the reasoning for contested choices in the specification. | Breakout workshop | Resource Person (rotating); team leads |
| 16:15–17:00 | **Design review.** Teams present; other teams test each design against the Day 1 acceptance criteria. | Plenary; structured peer critique | Resource Person |

**Expected output for the day:** one build-ready design per team.

### Day 3 — Construction and review

*Guiding question: does it work, and how do we know?*

| Time | Topic / Activity | Methodology | Facilitator |
|---|---|---|---|
| 08:00–08:15 | Opening; recap of Day 2; roll call | Plenary | Activity Coordinator |
| 08:15–09:45 | **Session 5.** Directing an AI coding assistant: supplying the specification, supplying context, and iterating. Why a precise specification yields sound work and a vague one yields confident error. How work is proposed to a repository for review rather than applied directly. | Live demonstration | Resource Person |
| 09:45–10:00 | Break | | |
| 10:00–11:30 | **Session 6.** **Reviewing machine-generated work** — the central competency of the program. Actual instances from the platform's development of assumptions made, checks omitted, and behaviour broken silently, and how each was detected. Verification that work functions as specified. | Live demonstration; guided fault-finding exercise | Resource Person |
| 11:30–12:00 | Clarification of the workshop task; questions | Plenary | Resource Person |
| 12:00–13:00 | Lunch break *(not counted as contact time)* | | |
| 13:00–14:30 | **Workshop 5.** Constructing the feature against the specification; iterating with the assistant. Technical members lead. | Breakout workshop | Resource Person (rotating); team leads |
| 14:30–14:45 | Break | | |
| 14:45–16:15 | **Workshop 6.** Reviewing the output; verifying the feature in the test environment; submitting it as a proposed change. | Breakout workshop | Resource Person (rotating); team leads |
| 16:15–17:00 | **Cross-team review.** Each team's work is examined by another team against the Day 1 acceptance criteria and accepted or returned. The Resource Person reviews everything accepted. | Plenary; peer code review | Resource Person |

**Expected output for the day:** working, peer-reviewed features verified in the test environment.

### Day 4 — Operation and turnover

*Guiding question: who uses it, and how?*

The three user roles are taught in sequence — reviewee, then reviewer, then administrator — because
the roles nest. Participants should first see what a student experiences; reviewers must know what
students see before constructing examinations for them; administrators must understand both before
operating the platform for everyone.

| Time | Topic / Activity | Methodology | Facilitator |
|---|---|---|---|
| 08:00–08:15 | Opening; recap of Day 3; roll call | Plenary | Activity Coordinator |
| 08:15–09:45 | **Session 7.** The platform end to end: an examination followed from construction, through a student sitting it, to results and analytics — demonstrated from all three perspectives in turn. Then **three institutional rules**: the handling of credentials and secrets; student data as personal data under the Data Privacy Act; and what may never be supplied to an AI assistant. | Lecture-demonstration; rules briefing; short scenario exercise | Resource Person |
| 09:45–10:00 | Break | | |
| 10:00–11:30 | **Track A — Sitting an examination.** *(Reviewees; all participants attend.)* Signing in; locating a scheduled examination; the examination screen and timer; loss of connection mid-examination; submission; reading results and rationalisations; practice retakes. | Guided hands-on in the live system; Student Guide as workbook | Resource Person |
| 11:30–12:00 | Questions on Track A; **reviewees may be released** | Plenary | Resource Person |
| 12:00–13:00 | Lunch break *(not counted as contact time)* | | |
| 13:00–14:30 | **Track B — Constructing and marking examinations.** *(Reviewers and faculty.)* Creating an examination; question bank management; sections and item types; scheduling and time limits; release of results; monitoring a live session; reviewing submissions; interpreting analytics. | Guided hands-on; Reviewer Manual as workbook | Resource Person |
| 14:30–14:45 | Break | | |
| 14:45–16:15 | **Track C — Administering the platform.** *(Administrators and MIS.)* User provisioning and role assignment; disabling access; recovery of external staff by access link; system settings; reports and exports. Then operations: the deployment arrangement, the accounts the platform depends upon, present operating cost, and the backup question — the current database tier takes no automatic backups, so the options and their costs are set out for the University's decision. Also: what the platform does not have — automated regression coverage of the examination engine, and uptime monitoring — and what that means for whoever operates it. | Guided hands-on; Administrator Manual as workbook; decision briefing | Resource Person |
| 16:15–16:45 | **Turnover.** Confirmation of University-owned accounts on every dependent service and verification of access; transfer of the institutional sign-in credential to a University-owned project; rotation of every secret; promotion of the participants' verified work; deployment from the University's own accounts; verification of the platform running under University control with the Resource Person's access removed. The **Turnover Record at Annex B** is completed and signed as each item is verified. | Live demonstration by screen share, witnessed by participants | Resource Person; nominated custodians |
| 16:45–17:00 | **Administration of the post-test.** Learning application plans. Closing programme; certificates. | Plenary | Activity Coordinator; Resource Person |

**Expected output for the day:** users trained in all three roles; the platform running under
University-owned accounts with credentials in University custody; a signed Turnover Record.

**This day is not omissible.** It is both the point at which the platform's users acquire the
capability to operate it and the occasion of the turnover.

### Alternative configurations

The University sets the number of days. Each day stands on its own, so the sequence may be adjusted
without redesign.

| Days | Adjustment | Consequence |
|---|---|---|
| **Three** | Days 1 and 2 merge into a single specification-and-design day | Designs are less refined; the sequence remains intact |
| **Four** | As presented | The recommended configuration |
| **Five or more** | Day 3 divides into construction and revision | Teams gain a second review pass, where the competency in EO6 consolidates; the strongest configuration |

Day 4 is retained in every configuration. Where a large number of users require training, **a second
user-training day is preferable to compressing this one**: the three role tracks are self-contained
and may be repeated for a further group without repeating Days 1 to 3.

Shorter days across a greater number of days is likewise viable and would reduce the fatigue
inherent in eight hours of synchronous online delivery, which is noted here rather than glossed
over.

---

## VI. Methodology

### Instructional strategies

| Strategy | Where used | Purpose |
|---|---|---|
| **Lecture-demonstration** against the live system | Sessions 1 to 7 | Every concept is shown operating rather than described in the abstract. Screen sharing gives each participant an equally clear view |
| **Worked example and annotated critique** | Sessions 2, 3, 6 | Actual project artefacts — a specification, a redesign, a security audit — are examined for what succeeded and what had to be corrected |
| **Breakout workshop** | Workshops 1 to 6 | Teams work in separate rooms on their own feature; the Resource Person rotates |
| **Structured peer critique** | Close of Days 1 to 3 | Teams accept or return one another's work against criteria they themselves wrote. This is how software is accepted in practice and it produces the record of completion |
| **Guided hands-on** | Day 4, Tracks A to C | Participants perform their own role's tasks in the live system, working through the corresponding manual |
| **Rules briefing and scenario exercise** | Session 7 | Institutional rules are taught as behaviour, not architecture |
| **Live demonstration of the turnover** | Day 4 | The transfer is witnessed rather than reported |

### Team composition

Participants work in **mixed teams of four**, each containing at least one technical member, at
least one member of staff, and **at least one student**. Teams remain together for all four days.

| Day | Phase | Team lead |
|---|---|---|
| 1 | Specification | Staff and student members — between them they hold the institutional need and the user experience |
| 2 | Design | Shared |
| 3 | Construction | Technical members |
| 4 | Operation | All members |

Rotating the lead is deliberate. The most consequential part of building software is deciding what
it should do, and the people closest to the institutional process and to daily use are those who
know. It also establishes at the outset that every member of the team has substantive work.

**On the inclusion of students.** Students are participants, not observers. A team without a student
is specifying an examination system for people who are not in the room, and the usual result
satisfies the institution while irritating the user. Students are also the participants most likely
to carry the method into work of their own afterwards.

### Safeguards on the participants' work

The platform holds student examination records. Participants' work therefore reaches the live system
through a controlled path, never directly.

| Step | Control |
|---|---|
| 1 | Work is submitted as a **proposed change**, not applied to the repository |
| 2 | The Resource Person **reviews every proposed change** before acceptance |
| 3 | Accepted work is deployed to a **separate test environment** and verified there |
| 4 | Only verified work is **promoted** to the live platform, with a documented rollback step |
| 5 | Work that cannot be verified is **not promoted** |

**No participant holds write access to the live platform at any point in the program.** Promotion
occurs during the Day 4 turnover so that University personnel witness what is promoted and what is
held back.

---

## VII. Resource Requirements

### Learning resources

Existing platform documentation serves as the reference material; no textbook is required. Materials
are distributed in advance through the University's file-sharing platform.

| Resource | Use |
|---|---|
| Student Guide | Day 4, Track A — participant workbook |
| Reviewer Manual | Day 4, Track B — participant workbook |
| Administrator Manual | Day 4, Track C — participant workbook |
| System Documentation | Reference throughout; the destination for technical detail deliberately excluded from sessions |
| Project Summary | Day 1, including its account of the platform's present limitations |
| An actual feature specification, a design specification, and the platform's security audit report | Worked examples, Sessions 2, 3, and 6 |
| Setup checklist | Issued before the pre-program setup clinic |
| Session recordings | Catch-up and subsequent reference; retained by the University |

The three role manuals serve as **workbooks** rather than background reading. Anything a participant
cannot follow is treated as a defect in the manual and corrected before turnover.

### Pre-program setup clinic

Development tooling cannot be installed inside a teaching block without consuming it. A **90-minute
online setup clinic** is therefore conducted in the week preceding Day 1, at which participants
install and verify the toolchain against the written checklist. The clinic is optional for
participants who will not undertake construction work.

### Required of the University

| Requirement | Note |
|---|---|
| Online meeting platform | Recording enabled; attendance report exportable, as it forms part of the activity record |
| File-sharing location | Materials and participants' work |
| **IT clearance for participants to install development tooling** | Required before the setup clinic, for anyone using a University-managed computer |
| **A test environment**, separate from the live platform | Required by the safeguards at Section VI. The Resource Person will configure it; it incurs no cost on present hosting tiers |
| Confirmed participant list | Required in order to compose mixed teams |
| Activity coordinator | Opening and closing programme, attendance, certificates |
| Nominated account custodians | The personnel who will hold the platform accounts after turnover |
| Recording and privacy notice | Participants informed that sessions are recorded and that attendance data is collected and retained |

### Required of each participant

A computer on which development tooling may be installed, or clearance to install it; a stable
internet connection capable of sustained video and screen sharing; a working camera and microphone;
attendance at the setup clinic for those undertaking construction work; their University email
account; and an account with the AI coding assistant used in the program — free or personal tiers
are sufficient, and this design assumes participants use their own.

### Required of the Resource Person

All session materials, worked examples, exercises, the setup checklist, and the pre-test and
post-test instruments; facilitation of the setup clinic, every session, and every breakout; review
of all proposed changes before acceptance; conduct of the turnover; and the terminal report.

---

## VIII. Budgetary Requirements / Financial Plan

| Item | Basis of computation | Amount |
|---|---|---|
| Honorarium, Resource Person | Contact hours × the University's approved rate for resource persons | \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ |
| Contact hours | 8 hours per day × \_\_\_\_ days | \_\_\_\_\_\_ hours |
| Venue and accommodation | Not applicable — delivered online | None |
| Meals and snacks | Not applicable — delivered online | None |
| Supplies, materials, and reproduction | Not applicable — existing documentation, distributed electronically | None |
| Certificates | Produced by the University from its own template | \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ |
| AI assistant licences *(optional)* | Only if the University elects to provide these rather than participants using their own | \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ |
| **Total** | | **\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_** |

**The rate is the University's to apply**, from its approved schedule for resource persons. It is
left blank for completion by the University rather than proposed by the Resource Person.

| | |
|---|---|
| Source of fund | \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ |
| Account code | \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ |

**For confirmation by the Accounting Office:** the applicable rate; whether preparation time is
compensable; whether the amount is gross or net of withholding tax; and the documentary requirements
for an individual payee, including Taxpayer Identification Number and the receipt or substitute
documentation required.

### Certification of availability of funds

Funds for the above are available and hereby certified.

| | |
|---|---|
| \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ | Date: \_\_\_\_\_\_\_\_\_\_\_\_\_\_ |
| Budget Officer / Accountant | |

---

## IX. Monitoring and Evaluation Plan

Assessment is by demonstrated output rather than by recitation, consistent with the outcomes-based
structure of the objectives.

### Instruments

| Instrument | What it measures | When administered | By whom |
|---|---|---|---|
| **Pre-test** | Baseline capability against the nine enabling objectives | Day 1, opening programme | Resource Person |
| **Post-test** | Capability at the close, and the gain over the pre-test | Day 4, closing programme | Resource Person |
| **Peer acceptance against written criteria** | EO1 to EO6 — the team's actual output, accepted or returned by another team | Close of Days 1, 2, and 3 | Participating teams; Resource Person |
| **Rules exercise** | EO7 — application of the credential, personal-data, and AI-use rules to short scenarios | Day 4, Session 7 | Resource Person |
| **Role track performance check** | EO8 — completion of the tasks of the participant's own role in the live system | Day 4, Tracks A to C | Resource Person |
| **Session evaluation** | Participants' assessment of content, facilitation, and online delivery | Day 4, closing programme | Activity Coordinator |
| **Learning application plan** | Each participant records one specific application of the program to their own work, for follow-up by the sponsoring office | Day 4, closing programme | Activity Coordinator |
| **Terminal report** | Consolidated account of delivery, outputs, attendance, and issues *(Annex D)* | Within two weeks of the final day | Resource Person |

**Instruments supplied.** The pre-test and post-test are supplied by the Resource Person with the
training materials. For the session evaluation and the learning application plan, **the University's
own standard instruments may be used**; the Resource Person will supply drafts if preferred.

### Success indicators

| Indicator | Target |
|---|---|
| Attendance | Not less than \_\_\_\_ per cent of registered participants complete the program |
| Capability gain | Measurable improvement from pre-test to post-test across the enabling objectives |
| Team output | Every team produces a specification and design accepted at peer review |
| Construction output | Not fewer than \_\_\_\_ team features verified in the test environment |
| Role competency | Every participant completes the performance check for their own role |
| Turnover | Turnover Record completed and signed, with University personnel holding every credential |

### Certification

A **certificate of participation** is issued to participants meeting the University's attendance
requirement *(template at Annex F)*. The University may wish to distinguish participation from
completion, the latter requiring that the participant's team had its work accepted at peer review.

### Follow-through

Learning application plans are retained by the sponsoring office. The Resource Person's terminal
report records what was completed, what was held back, and what the University should attend to
after turnover.

---

## X. Matters Requiring the University's Decision

**1. The honorarium rate and the number of days.** Both are the University's to determine. No amount
is proposed in this design; Section VIII expresses the honorarium as contact hours × the approved
rate, with the rate left blank.

**2. Student participation.** Students take part as team members and as reviewees in the Day 4 role
track. The University is asked to confirm which students are nominated, and whether any consent or
clearance is required for their participation.

**3. Support after the program.** This activity provides for training and turnover. It does not
create an ongoing support obligation. Should continuing support be desired, that is properly the
subject of a separate arrangement.

---

## XI. Approval

Prepared and submitted by:

\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ Date: \_\_\_\_\_\_\_\_\_\_\_\_\_\_
**JOSEPHUS KIM L. SARSONAS**
Resource Person

Endorsed by:

\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ Date: \_\_\_\_\_\_\_\_\_\_\_\_\_\_
Name and position, sponsoring office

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
built, deployed, and documented by the Resource Person, single-handedly, from first commit to
production.

The program teaches the method that produced it, using the system itself as the working material.
Every worked example is drawn from decisions the Resource Person made and can account for, including
those that proved wrong.

| | |
|---|---|
| **What it is** | A web-based licensure examination review and mock-examination platform |
| **Users** | Students sitting mock examinations; reviewers and faculty authoring and marking them; administrators operating the system |
| **Status** | Built, deployed, and available to the University |
| **Built by** | The Resource Person, working alone, across the full stack |
| **Interface** | Approximately 83 route declarations across authentication, examinations, questions, attempts, results, analytics, users, and administration |
| **Data model** | 21 entities covering users, examinations, question banks, attempts, answers, results, and system settings |
| **Roles** | Three, with separate permissions, navigation, and views |
| **Documentation authored** | System documentation, three role-specific user manuals, a security audit report, and a project summary |

### Relevance to the program

**End-to-end delivery.** Requirements, data design, interface, application logic, security,
deployment, and documentation, by one person. Nothing in the program is taught second-hand.

**Specification-driven work where it mattered.** Feature and redesign work was specified in writing
before construction, and those specifications were revised as decisions changed. An actual feature
specification and a redesign specification serve as the worked examples in Sessions 2 and 3.

**Security audited, then hardened.** The system was reviewed against common web application risks
partway through development. That review identified missing controls — rate limiting, security
headers, and cross-site request forgery protection among them — and a dedicated remediation pass
addressed them, together with input validation on mutating endpoints. The audit report is retained
and transfers to the University.

This is the accurate account, and the more instructive one: a documented instance of a review
finding what earlier work had missed, which is precisely the competency developed in Session 6. The
audit serves as that session's principal worked example.

**AI-assisted development with review discipline.** The platform was built with AI assistance. The
Resource Person's experience of where that assistance succeeded, and where it produced confident,
plausible, incorrect work, is the basis of Session 6.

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

## Annex B — Turnover Record

*Completed and signed on Day 4, during the turnover, as each item is verified. It records which
accounts and credentials passed into University custody, and who holds each.*

| | |
|---|---|
| Date of turnover | \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ |
| Conducted by | **JOSEPHUS KIM L. SARSONAS**, Resource Person |
| Witnessed by | \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ |

### Accounts and services

Services are described by the function they perform, so that a later change of provider does not
require this record to be reissued.

| # | Item | Function | Under University ownership | Access verified by |
|---|---|---|---|---|
| 1 | Source code repository | Holds the platform's source code and its history | ☐ | |
| 2 | Database and identity service | Stores platform data and issues sign-in sessions | ☐ | |
| 3 | Application hosting service | Runs the platform's server component | ☐ | |
| 4 | Web hosting service | Serves the platform's user interface | ☐ | |
| 5 | Media storage service | Stores uploaded images and profile pictures | ☐ | |
| 6 | Institutional sign-in credential | Enables sign-in for University email accounts | ☐ | |
| 7 | Domain name and DNS records | Addresses at which the platform is reached | ☐ | |
| 8 | Test environment | Separate environment used for verification | ☐ | |
| 9 | Documentation set | System documentation, user manuals, project summary | ☐ | |
| 10 | Participant specifications and designs | Produced during the program | ☐ | |
| 11 | Any other account or service the platform depends upon | \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ | ☐ | |

### Credentials

| | |
|---|---|
| All keys and secrets associated with the above delivered to the nominated custodians | ☐ |
| All keys and secrets rotated, the service key permitting unrestricted database access first | ☐ |
| Resource Person's own access removed, and removal verified | ☐ |
| Platform confirmed running under University control after rotation | ☐ |

### Custodians nominated by the University

| Item | Custodian | Position |
|---|---|---|
| \_\_\_\_\_\_\_\_\_\_\_\_ | \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ | \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ |
| \_\_\_\_\_\_\_\_\_\_\_\_ | \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ | \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ |
| \_\_\_\_\_\_\_\_\_\_\_\_ | \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ | \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ |

### Confirmation

The items marked above were transferred and verified in the presence of the participants.

| | |
|---|---|
| \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ | Date: \_\_\_\_\_\_\_\_\_\_\_\_\_\_ |
| **JOSEPHUS KIM L. SARSONAS**, Resource Person | |

| | |
|---|---|
| \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ | Date: \_\_\_\_\_\_\_\_\_\_\_\_\_\_ |
| For the University — name and position | |

```{=openxml}
<w:p><w:r><w:br w:type="page"/></w:r></w:p>
```

## Annex C — Attendance and Participation Record

*One copy per day.*

### How attendance is evidenced for an online activity

A physical signed sheet is not available for online delivery. Attendance is captured from **two
independent sources** and consolidated below. Both are retained.

| Source | What it provides |
|---|---|
| **1. Meeting platform attendance report** | Join and leave times for every participant, exported by the Activity Coordinator at the close of the day. Attached to this record |
| **2. Participant check-in form** | Completed by each participant at the start of each block (below) |

### Check-in form

*May be deployed as an online form. One submission per participant per block.*

| Field | Entry |
|---|---|
| Full name | \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ |
| Office / College / Program | \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ |
| Day number | \_\_\_\_\_\_ |
| Block | ☐ 1  ☐ 2  ☐ 3  ☐ 4  ☐ 5  ☐ 6 |
| I am present for this block | ☐ |
| Any connection difficulty to report | \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ |

### Day details

| | |
|---|---|
| Day number | \_\_\_\_ of \_\_\_\_ |
| Date | \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ |
| Scheduled time | 08:00 – 17:00 |
| Contact hours | 8 |
| Meeting platform | \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ |
| Day recorded | ☐ Yes  ☐ No |
| Activity Coordinator | \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ |

### Participants

Mark each block attended. "Full" indicates presence for all six blocks.

**Days 1 to 3:** record the participant's team number under "Team / Track."
**Day 4:** record the role track in which they were trained — **A** reviewee, **B** reviewer, **C**
administrator. Day 4 may include users invited only for the role tracks who did not attend the
earlier days; list them in the same manner and mark only the blocks attended. Reviewees may be
released after Track A and reviewers after Track B, so partial attendance on Day 4 is expected and
does not constitute absence.

| # | Name | Office / College / Program | Team / Track | B1 | B2 | B3 | B4 | B5 | B6 | Full |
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
| 25 | | | | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| 26 | | | | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| 27 | | | | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| 28 | | | | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| 29 | | | | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| 30 | | | | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| 31 | | | | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| 32 | | | | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |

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

**Certified by the University.** I certify that the above is a true and accurate record of attendance
for this day, consolidated from the meeting platform attendance report and the participant check-in
forms.

| | |
|---|---|
| \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ | Date: \_\_\_\_\_\_\_\_\_\_\_\_\_\_ |
| Activity Coordinator — name and position | |

| | |
|---|---|
| \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ | Date: \_\_\_\_\_\_\_\_\_\_\_\_\_\_ |
| Head of sponsoring office — name and position | |

**Attested by the Resource Person.** I attest that I delivered this day of the program for the
contact hours stated.

| | |
|---|---|
| \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ | Date: \_\_\_\_\_\_\_\_\_\_\_\_\_\_ |
| **JOSEPHUS KIM L. SARSONAS**, Resource Person | |

**Attachment:** meeting platform attendance export for this day.

> **Privacy notice.** The names, offices, and participation data collected on this form are processed
> by Cebu Normal University as personal information controller, for the purposes of recording
> attendance, issuing certificates, and supporting the disbursement of the Resource Person's
> honorarium. They are retained in accordance with the University's records retention policy.
> Enquiries may be directed to the University's Data Protection Officer.

```{=openxml}
<w:p><w:r><w:br w:type="page"/></w:r></w:p>
```

## Annex D — Terminal Report

*Completed after the final day and submitted with its attachments. This report, together with the
attendance records and the certificate of appearance at Annex E, is ordinarily what supports the
release of the honorarium.*

### 1. Activity details

| | |
|---|---|
| Title | From Idea to Live System: A Capacity-Building Program on Developing and Operating an Institutional Web Application |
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

| No. | Enabling objective | Attained | Evidence |
|---|---|---|---|
| EO1 | Translate a need into a written specification | ☐ | Team specifications, Day 1 |
| EO2 | Critique a specification for ambiguity | ☐ | Adversarial review, Day 1 |
| EO3 | Produce a screen-and-flow design | ☐ | Team designs, Day 2 |
| EO4 | Identify required information and its access rules | ☐ | Design review, Day 2 |
| EO5 | Direct an AI coding assistant against a specification | ☐ | Proposed changes submitted, Day 3 |
| EO6 | Evaluate machine-generated work and identify defects | ☐ | Cross-team review, Day 3 |
| EO7 | Apply the credential, personal-data, and AI-use rules | ☐ | Rules exercise, Day 4 |
| EO8 | Perform the tasks of their own platform role | ☐ | Role track performance check, Day 4 |
| EO9 | Describe deployment and credential custody | ☐ | Post-test; turnover participation |

**Pre-test and post-test results**

| | Pre-test average | Post-test average | Gain |
|---|---|---|---|
| Across EO1 to EO9 | \_\_\_\_\_\_ | \_\_\_\_\_\_ | \_\_\_\_\_\_ |

### 3. What was delivered, by day

| Day | Date | Topic | Output produced | Notes |
|---|---|---|---|---|
| 1 | | Specification | | |
| 2 | | Design | | |
| 3 | | Construction and review | | |
| 4 | | Operation and turnover | | |
| 5 | | | | |

### 4. Outputs

| # | Item | Completed | Detail |
|---|---|---|---|
| 1 | Users trained in all three roles, hands-on in the live system | ☐ | See table below |
| 2 | Participants' work reviewed and verified in the test environment | ☐ | Number verified: \_\_\_\_ |
| 3 | Verified work promoted to the live platform | ☐ | Promoted: \_\_\_\_ ; held back: \_\_\_\_ |
| 4 | Specifications and designs produced | ☐ | \_\_\_\_ teams |
| 5 | All accounts and services placed under University ownership | ☐ | See Annex B |
| 6 | All credentials delivered to nominated custodians and rotated | ☐ | |
| 7 | Resource Person's access removed and verified | ☐ | |
| 8 | Turnover Record completed and signed | ☐ | |

**Users trained, by role:**

| Track | Role | Users trained | Workbook used |
|---|---|---|---|
| A | Student / reviewee — sitting an examination | \_\_\_\_\_\_ | Student Guide |
| B | Reviewer / faculty — constructing and marking examinations | \_\_\_\_\_\_ | Reviewer Manual |
| C | Administrator / MIS — administering the platform | \_\_\_\_\_\_ | Administrator Manual |

**Corrections made to the manuals during the tracks** *(anything a participant could not follow is a
defect in the manual, and was corrected before turnover)*:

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

### 6. Success indicators against targets

| Indicator | Target | Actual |
|---|---|---|
| Attendance completing the program | \_\_\_\_ % | \_\_\_\_ % |
| Pre-test to post-test gain | Measurable improvement | \_\_\_\_\_\_ |
| Teams with accepted specification and design | All | \_\_\_\_ of \_\_\_\_ |
| Features verified in the test environment | \_\_\_\_ | \_\_\_\_ |
| Participants completing their role performance check | All | \_\_\_\_ of \_\_\_\_ |
| Turnover Record signed | Yes | ☐ |

### 7. Issues encountered

To be recorded candidly, including anything that reduced what participants gained. Common
possibilities: connection loss during a block; participants arriving without the toolchain or AI
assistant configured; IT clearance not granted in time; uneven pace between technical and
non-technical members; insufficient time for the role tracks or the turnover; users invited only for
Day 4 arriving without accounts.

| # | Issue | Effect | How it was handled |
|---|---|---|---|
| 1 | | | |
| 2 | | | |
| 3 | | | |

### 8. Recommendations

**If the program is repeated**

1. \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_
2. \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_
3. \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_

**For the University's attention**

1. **Continuing custody of the accounts.** Confirm that the nominated custodians remain in post and
   that access is reviewed when they change.
2. **Adoption of AI use rules as institutional policy.** The program taught them; adoption is a
   University action.
3. **Follow-through on learning application plans**, retained by the sponsoring office.
4. \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_

### 9. Attachments

| Attached | Item |
|---|---|
| ☐ | Attendance and participation record, one per day |
| ☐ | Meeting platform attendance exports |
| ☐ | Participant check-in form responses |
| ☐ | Pre-test and post-test results |
| ☐ | Session evaluation results |
| ☐ | Learning application plans |
| ☐ | Team specifications and designs |
| ☐ | Signed Turnover Record |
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

## Annex E — Certificate of Appearance

*Issued by the University after the final day. Ordinarily required to support the disbursement of a
resource person's honorarium.*

### CERTIFICATE OF APPEARANCE

**TO WHOM IT MAY CONCERN:**

This is to certify that **JOSEPHUS KIM L. SARSONAS** appeared before this University and served as
**Resource Person** for the training program entitled **"From Idea to Live System: A
Capacity-Building Program on Developing and Operating an Institutional Web Application"**, conducted
online on the dates and for the hours set out below.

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

## Annex F — Certificate of Participation

*Template. The University may substitute its own.*

### CERTIFICATE OF PARTICIPATION

This certifies that

### \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_

has participated in

**FROM IDEA TO LIVE SYSTEM: A CAPACITY-BUILDING PROGRAM ON DEVELOPING AND OPERATING AN
INSTITUTIONAL WEB APPLICATION**

a \_\_\_\_\_\_-hour training program conducted online by Cebu Normal University on
\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_.

☐ **Participation** — attended not less than \_\_\_\_\_\_ per cent of the program's contact hours.

☐ **Completion** — attended as above, and was a member of a team whose work was accepted at peer
review.

Given this \_\_\_\_\_\_ day of \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_, 20\_\_\_\_.

| | |
|---|---|
| \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ | \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ |
| **JOSEPHUS KIM L. SARSONAS** | Head of sponsoring office |
| Resource Person | Name and position |
