# LMS frontend API contract

Production builds require `VITE_API_URL` and the endpoints defined in `src/shared/api/lmsApi.js`.
Authentication responses must contain `{ user, token }`. The token represents a server-side
authenticated session and is sent as a Bearer token.

`POST /payments/checkout` must create a provider checkout session on the server and return a
`redirect_url`. Its success URL should be `/order-confirmation?session_id={provider_session_id}`.
The frontend then calls `POST /payments/confirm`. That endpoint must verify the payment directly
with the provider, create the order and enrollment transactionally, reject replayed sessions, and
return the confirmed order. The frontend never grants a paid enrollment from redirect parameters.

Set `VITE_USE_MOCK_API=true` only for local UI development. The application ignores this flag in
production, and mock mode deliberately refuses paid checkout.

## Academic course metadata

The Egyptian secondary academy experience accepts the existing course payload and adds these
optional fields:

```json
{
  "grade": "grade-1",
  "semester": "semester-1",
  "unit": "Programming Foundations",
  "trackType": "curriculum-support",
  "practiceCount": 18,
  "examCount": 2
}
```

Supported `trackType` values are `curriculum-support` and `academy-extension`. The backend must not
mark content as curriculum support until its mapping has been academically reviewed. Grade 2 is
currently presented as an academy extension, not an official Ministry subject.

Counts are summary metadata only. Interactive practice, homework, question banks, and timed mock
assessments require server-owned question, attempt, scoring, feedback, and academic-version APIs.
The frontend must never infer an exam result or award completion from client-only state.

For server-verified home-page trust evidence, `GET /courses` may include an evidence block. These
values must be calculated by the backend from authoritative records, not accepted from clients:

```json
{
  "data": [],
  "meta": {
    "evidence": {
      "course_enrollments": 3500,
      "average_rating": 4.8,
      "instructor_count": 4,
      "preview_count": 4,
      "course_count": 4,
      "practice_count": 60,
      "assessment_count": 5,
      "verified_at": "2026-08-01T10:00:00Z"
    }
  }
}
```

When this block is absent, the frontend may derive display-only figures from course records but
labels them as catalog-derived rather than server-verified.

## Learning paths

`GET /learning-paths` returns public learning paths derived from active academic grades that have
published, non-archived academic courses. `GET /learning-paths/{gradeCode}` returns one grade path,
such as `/learning-paths/grade-1`. Legacy `/bundles` still returns manually curated bundle records,
but new frontend code should use `/learning-paths`.

Learning paths are subscription-access content groups, not individually priced products. The public
payload must not expose per-path or per-course pricing fields:

```json
{
  "data": [
    {
      "id": "grade-1",
      "type": "learning-path",
      "name": "مسار الأول الثانوي",
      "nameEn": "First Secondary Path",
      "description": "دورات الأول الثانوي مرتبة حسب الفصل والمستوى.",
      "descriptionEn": "First Secondary courses ordered by semester and level.",
      "courseCount": 2,
      "durationMinutes": 360,
      "courses": [
        {
          "id": "html-foundations",
          "title": "أساسيات HTML",
          "titleEn": "HTML foundations",
          "summary": "ملخص قصير.",
          "summaryEn": "Short summary.",
          "level": "Beginner",
          "durationMinutes": 120,
          "lessonCount": 8,
          "position": 1,
          "prerequisiteCourseId": null
        }
      ]
    }
  ]
}
```

Only active academic grades with at least one published, non-archived academic course should be
returned.
