# Egyptian Secondary Programming Academy — product audit

## Executive finding

The application has strong LMS foundations—catalog, enrollment, protected learning, progress, certificates, payments, student and parent layouts—but its public product story is a generic professional-skills marketplace. A 15–17-year-old student cannot immediately identify their grade, semester, next lesson, practice requirements, or exam preparation path. A parent cannot verify how the content maps to school needs.

The refactor must change the organizing model from **technology category → course** to **grade → semester → unit → lesson → practice → assessment**, while preserving existing course, enrollment, payment, and progress contracts.

## Authoritative curriculum constraint

- Egypt's Ministry of Education introduced Programming and Artificial Intelligence for first secondary beginning in 2025/2026 through the Koero platform.
- Ministerial Resolution 234 of 2025 lists Programming and Artificial Intelligence as a first-secondary pass/fail subject outside the total score.
- The same published resolution's second-secondary subject list does not list Programming and Artificial Intelligence.

Therefore, the product may describe first-secondary content as curriculum and assessment support only after its lesson mapping is academically reviewed. Second-secondary content must be labelled an academy continuation or advanced-skills track, not an official school exam subject, until an authoritative curriculum source says otherwise.

Sources:

- https://moe.gov.eg/ar/what-s-on/news/koero/
- https://moe.gov.eg/what-s-on/news/17-9-25-1/
- https://moe.gov.eg/ar/what-s-on/news/9-9-25/

## Audience mismatches

### Students

- The hero promises general technical-career growth rather than school comprehension and assessment confidence.
- React, Node.js, and portfolio language assumes a career learner rather than a secondary student choosing their next school lesson.
- Course discovery uses category and professional difficulty, not grade, semester, unit, and school readiness.
- There is no obvious practice, revision, question-bank, or mock-assessment entry point.
- “Certificates” receive more attention than lesson understanding and exam readiness.

### Parents

- Public pages do not explain curriculum organization, academic checkpoints, or what progress means.
- Instructor and content-governance trust are weak.
- Pricing appears without a clear academic package or learning outcome.
- The parent dashboard exists, but the public homepage does not clearly connect the promise to parent progress visibility.

## Information architecture mismatches

- Navigation exposes Home and Courses only; it does not support grade-first discovery.
- The homepage order is optimized for marketplace conversion: value proposition, career paths, popular courses, generic process.
- Learning paths are Frontend / Backend / Foundations, which is inappropriate as the primary school-student decision.
- Course fixtures and API contracts have no grade, semester, unit, practice, assessment, notes, or official-alignment fields.

## Content and trust risks

- “Active learner” totals are cumulative course enrollments, not unique active learners.
- “Official curriculum,” completion rates, exam score improvements, live-class schedules, parent testimonials, and instructor credentials cannot be claimed without verified data.
- The product should not imply Ministry affiliation or replace the Ministry's official platform.
- Grade 2 must not be presented as official programming-exam preparation under the currently published 2025/2026 subject list.

## New homepage structure

1. Grade-specific academy hero with separate student and parent value cues.
2. Academic trust strip explaining Grade 1 curriculum support and Grade 2 continuation status.
3. Choose your grade and semester.
4. Predictable study roadmap: understand, practice, check, revise.
5. Featured academic programs with grade, semester, unit, lessons, practice, and assessment metadata.
6. Practice and exam-readiness module.
7. Student and parent outcomes.
8. Clear final CTA to choose a grade or preview a lesson.

## Data strategy

Extend course objects additively with optional `grade`, `semester`, `unit`, `practiceCount`, `examCount`, and `trackType` fields. Existing production API responses remain compatible through fallbacks. Grade and semester filters should read URL parameters so homepage choices preserve intent.

Actual official unit mapping, question banks, homework submission, timed mock exams, live schedules, downloadable notes, teacher credentials, and recent trend metrics require backend and academically reviewed content contracts. The UI must expose only implemented or clearly labelled preview states.
