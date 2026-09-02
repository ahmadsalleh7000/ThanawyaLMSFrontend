import { expect, test } from '@playwright/test';

const API_URL = 'http://127.0.0.1:8002/api';
const BACKEND_URL = 'http://127.0.0.1:8002';
const paidCourseId = 'nodejs-1';
const freeCourseId = 'python-1';
const receiptPng = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Y9Z2S8AAAAASUVORK5CYII=',
  'base64',
);

function recentTransferTime() {
  return new Date(Date.now() - 60 * 60 * 1000).toISOString().slice(0, 16);
}

function uniqueReceiptBuffer(seed) {
  return Buffer.concat([receiptPng, Buffer.from(`\n${seed}`)]);
}

function uniqueLearner() {
  const suffix = `${Date.now()}${Math.floor(Math.random() * 1000)}`;

  return {
    name: `Phase One Learner ${suffix}`,
    email: `phase.one.learner+${suffix}@test.local`,
    password: 'TestingPassword123!',
    studentPhone: `010${suffix.slice(-8).padStart(8, '0')}`,
    guardianPhone: `011${suffix.slice(-8).padStart(8, '0')}`,
    transactionId: `PHASE1-${suffix}`,
  };
}

async function loginThroughUi(page, email, password) {
  await page.goto('/login');
  await page.getByLabel(/email|البريد/i).fill(email);
  await page.getByRole('textbox', { name: /^password$|^كلمة المرور$/i }).fill(password);
  await page.getByRole('button', { name: /login|تسجيل الدخول/i }).click();
  await expect(page).toHaveURL(/\/(dashboard|parent-dashboard|onboarding)$/);
}

async function accessToken(page) {
  return page.evaluate(() => localStorage.getItem('lms_access_token'));
}

async function continueRegistration(page) {
  await page.waitForTimeout(700);
  await page.locator('.registration-actions .button-primary').evaluate((button) => button.click());
}

async function completePaidRegistration(page, learner) {
  await page.goto('/register');
  await expect(
    page.getByRole('heading', { level: 2, name: /Student and guardian details/i }),
  ).toBeVisible();
  await page.getByLabel(/full name|الاسم الكامل/i).fill(learner.name);
  await page.getByLabel(/^email$|البريد الإلكتروني/i).fill(learner.email);
  await page.getByLabel(/student whatsapp number|رقم واتساب الطالب/i).fill(learner.studentPhone);
  await page.getByLabel(/second secondary|الثاني الثانوي/i).check();
  await page.getByLabel(/second semester|الفصل الدراسي الثاني/i).check();
  await page.getByLabel(/guardian whatsapp number|رقم واتساب ولي الأمر/i).fill(learner.guardianPhone);
  await page
    .getByLabel(/I confirm this is my guardian's number|أؤكد أن هذا رقم ولي الأمر/i)
    .check();
  await continueRegistration(page);

  await expect(
    page.getByRole('heading', { level: 2, name: /Security and subscription/i }),
  ).toBeVisible();
  await page.getByLabel(/^password$|كلمة المرور$/i).fill(learner.password);
  await page.getByLabel(/confirm password|تأكيد كلمة المرور/i).fill(learner.password);
  await page.getByLabel(/semester subscription|اشتراك فصل دراسي/i).check();
  await continueRegistration(page);

  await expect(page.getByRole('heading', { level: 2, name: /Payment method/i })).toBeVisible();
  await page.getByLabel('InstaPay').check();
  await page.getByText('phase1@instapay').waitFor();
  await continueRegistration(page);

  await expect(page.getByRole('heading', { level: 2, name: /Payment details/i })).toBeVisible();
  await page.getByLabel(/transaction id|رقم العملية/i).fill(learner.transactionId);
  await page.getByLabel(/sender number|sender account|رقم أو حساب المرسل/i).fill(learner.studentPhone);
  await page.getByPlaceholder(/select transfer time|اختر وقت التحويل/i).fill(recentTransferTime());
  await page.locator('#registration-receipt').setInputFiles({
    name: 'phase-one-registration-receipt.png',
    mimeType: 'image/png',
    buffer: uniqueReceiptBuffer(`${learner.transactionId}-registration`),
  });
  await continueRegistration(page);

  await expect(page.getByRole('heading', { level: 2, name: /Review account/i })).toBeVisible();
  await page.getByLabel(/I reviewed the details|راجعت التفاصيل/i).check();
  const registerResponse = page.waitForResponse((response) =>
    response.url().includes('/auth/register'),
  );
  await page.getByRole('button', { name: /create my account|إنشاء حسابي/i }).click();
  const response = await registerResponse;
  const body = await response.json();

  expect(response.status(), JSON.stringify(body)).toBe(201);
  expect(body.application.status).toBe('pending_payment_review');
  await expect(page.getByRole('heading', { name: /Registration application received/i })).toBeVisible();
  await expect(page.getByText(/Receipt received/i)).toBeVisible();
  await expect(page.getByText(/Administrator review pending/i)).toBeVisible();

  return body.application.reference;
}

async function adminLogin(page) {
  await page.goto(`${BACKEND_URL}/admin/login`);
  await page.getByLabel('البريد الإلكتروني').fill('admin.dashboard@test.local');
  await page.getByRole('textbox', { name: 'كلمة المرور' }).fill('TestingPassword123!');
  await page.getByRole('button', { name: /دخول لوحة الإدارة/ }).click();
}

async function approveRegistration(page, learner, orderReference) {
  await adminLogin(page);
  await page.goto(`${BACKEND_URL}/admin/payment-reviews?search=${orderReference}`);
  const reviewHref = await page.getByRole('link', { name: 'مراجعة', exact: true }).first().getAttribute('href');
  await page.goto(reviewHref);
  await expect(page.getByText(learner.name)).toBeVisible();
  await expect(page.getByText(learner.transactionId)).toBeVisible();
  const receipt = page.getByRole('img', { name: /إيصال التحويل/ });
  await expect(receipt).toBeVisible();
  const receiptResponse = await page.request.get(await receipt.getAttribute('src'));
  expect(receiptResponse.status()).toBe(200);
  expect(receiptResponse.headers()['cache-control']).toContain('private');

  await page.getByRole('button', { name: /اعتماد التسجيل والدفع/ }).click();
  await page.getByRole('button', { name: /^اعتماد التسجيل$/ }).click();
  await expect(page.getByRole('heading', { name: 'اكتملت المراجعة' })).toBeVisible();
}

async function assertActivatedRegistrationAccess(page, request, learner) {
  await loginThroughUi(page, learner.email, learner.password);
  const token = await accessToken(page);
  const headers = { Authorization: `Bearer ${token}`, Accept: 'application/json' };
  const onboarding = await request.post(`${API_URL}/student/onboarding/skip`, { headers });
  expect(onboarding.ok(), await onboarding.text()).toBeTruthy();

  const learning = await request.get(`${API_URL}/me/learning`, { headers });
  expect(learning.ok(), await learning.text()).toBeTruthy();
  const learningPayload = await learning.json();
  expect(learningPayload.academicScopes.length).toBeGreaterThan(0);
  expect(learningPayload.academicScopes[0].status).toBe('active');
  expect(learningPayload.academicScopes[0].grade.code).toBe('grade-2');
  expect(learningPayload.academicScopes[0].semester.code).toBe('semester-2');
  await page.goto('/dashboard');
  await expect(page).toHaveURL(/\/dashboard$/);
}

test.describe.serial('Laravel-backed LMS journeys', () => {
  let learner;

  test.beforeAll(() => {
    learner = uniqueLearner();
  });

  test('registers a paid student through the current five-step review flow', async ({
    page,
    request,
  }) => {
    const orderReference = await completePaidRegistration(page, learner);

    await page.goto('/login');
    await page.getByLabel(/email|البريد/i).fill(learner.email);
    await page.getByRole('textbox', { name: /^password$|^كلمة المرور$/i }).fill(learner.password);
    await page.getByRole('button', { name: /login|تسجيل الدخول/i }).click();
    await expect(page.getByText(/still under review|ما زال قيد المراجعة/i)).toBeVisible();

    const unauthenticatedAdminReview = await request.get(
      `${BACKEND_URL}/admin/payment-reviews?search=${orderReference}`,
      { maxRedirects: 0 },
    );
    expect([302, 403]).toContain(unauthenticatedAdminReview.status());

    await approveRegistration(page, learner, orderReference);
    await assertActivatedRegistrationAccess(page, request, learner);
  });

  test('enrolls in a free course and rejects paid-course bypasses', async ({ page, request }) => {
    await loginThroughUi(page, learner.email, learner.password);
    await expect(page).toHaveURL(/\/dashboard$/);
    const token = await accessToken(page);

    const freeEnrollment = await request.post(`${API_URL}/courses/${freeCourseId}/enroll`, {
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
    });
    expect([200, 201]).toContain(freeEnrollment.status());

    const paidBypass = await request.post(`${API_URL}/courses/${paidCourseId}/enroll`, {
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
    });
    expect(paidBypass.status()).toBe(422);

    await page.goto(`/course-player/${freeCourseId}`);
    await expect(page).toHaveURL(new RegExp(`/course-player/${freeCourseId}`));
  });

  test('persists learning, passes assessment, and issues a verifiable certificate', async ({
    page,
    request,
  }) => {
    await loginThroughUi(page, learner.email, learner.password);
    const token = await accessToken(page);
    const headers = { Authorization: `Bearer ${token}`, Accept: 'application/json' };

    const courseResponse = await request.get(`${API_URL}/courses/${freeCourseId}`, { headers });
    expect(courseResponse.ok()).toBeTruthy();
    const coursePayload = await courseResponse.json();
    const course = coursePayload.data ?? coursePayload;
    for (const lesson of course.lessons) {
      const completion = await request.post(
        `${API_URL}/courses/${freeCourseId}/lessons/${lesson.id}/complete`,
        { headers },
      );
      expect(completion.ok(), await completion.text()).toBeTruthy();
    }

    const assessmentResponse = await request.get(`${API_URL}/courses/${freeCourseId}/assessment`, {
      headers,
    });
    const assessment = await assessmentResponse.json();
    const answers = Object.fromEntries(assessment.questions.map((question) => [question.id, 0]));
    const submission = await request.post(`${API_URL}/courses/${freeCourseId}/assessment/submit`, {
      headers,
      data: { answers },
    });
    expect(submission.ok()).toBeTruthy();
    const result = await submission.json();
    expect(result.passed).toBeTruthy();
    expect(result.certificateId).toBeTruthy();

    const verification = await request.get(
      `${API_URL}/certificates/verify/${result.certificateId}`,
    );
    expect(verification.ok()).toBeTruthy();
    await page.goto(`/certificates/verify/${result.certificateId}`);
    await expect(page.locator('main').getByText(learner.name)).toBeVisible();
  });

  test('submits real course-payment evidence and gains access only after admin approval', async ({
    page,
    request,
  }) => {
    await loginThroughUi(page, learner.email, learner.password);
    const token = await accessToken(page);
    const headers = { Authorization: `Bearer ${token}`, Accept: 'application/json' };
    const sessionResponse = await request.post(`${API_URL}/payments/checkout`, {
      headers,
      data: { course_id: 'dashboard-published', payment_method: 'instapay' },
    });
    expect(sessionResponse.status(), await sessionResponse.text()).toBe(201);
    const session = await sessionResponse.json();
    expect(session.payment.destination).toBe('phase1@instapay');

    const submissionResponse = await request.post(`${API_URL}/payments/manual/submit`, {
      headers,
      multipart: {
        session_id: session.session_id,
        channel: 'instapay',
        transaction_id: `${learner.transactionId}-COURSE`,
        sender_identifier: learner.studentPhone,
        transferred_at: recentTransferTime(),
        submitted_amount: String(session.amount),
        receipt: {
          name: 'phase-one-course-receipt.png',
          mimeType: 'image/png',
          buffer: uniqueReceiptBuffer(`${learner.transactionId}-course`),
        },
      },
    });
    const submission = await submissionResponse.json();
    expect(submissionResponse.status(), JSON.stringify(submission)).toBe(201);
    expect(submission.status).toBe('submitted');

    await adminLogin(page);
    await page.goto(`${BACKEND_URL}/admin/payment-reviews/${submission.id}`);
    await page.getByRole('button', { name: /اعتماد التسجيل والدفع/ }).click();
    await page.getByRole('button', { name: /^اعتماد التسجيل$/ }).click();
    await expect(page.getByRole('heading', { name: 'اكتملت المراجعة' })).toBeVisible();

    await page.goto('http://127.0.0.1:4174/course-player/dashboard-published');
    await expect(page).toHaveURL(/\/course-player\/dashboard-published$/);
  });

  test('allows a parent to see linked students but rejects unassigned checkout', async ({
    page,
    request,
  }) => {
    await loginThroughUi(page, 'parent@ahmed-lms.local', 'password123');
    await expect(page).toHaveURL(/\/parent-dashboard$/);
    await expect(
      page.getByRole('link', { name: /view student|عرض الطالب/i }).first(),
    ).toBeVisible();
    const token = await accessToken(page);
    const checkout = await request.post(`${API_URL}/payments/checkout`, {
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
      data: { course_id: paidCourseId, payment_method: 'instapay' },
    });
    expect(checkout.status()).toBe(422);
  });

  test('keeps a private support conversation between learner and Laravel admin', async ({
    page,
  }) => {
    await loginThroughUi(page, learner.email, learner.password);
    await page.goto('/support?new=1');
    await page.getByLabel('Subject').fill('Integration support request');
    await page
      .getByLabel('How can we help?')
      .fill('The integration learner needs help with a lesson screen.');
    await page.getByRole('button', { name: 'Send request' }).click();
    await expect(page).toHaveURL(/\/support\/[0-9a-f-]+$/);
    const ticketId = page.url().split('/').pop();

    await adminLogin(page);
    await page.goto(`${BACKEND_URL}/admin/support-tickets/${ticketId}`);
    await page
      .getByRole('textbox', { name: 'الرد', exact: true })
      .fill('We checked the lesson and sent the next troubleshooting step.');
    await page
      .locator('form[action$="/reply"] select[name="status"]')
      .selectOption('waiting_student');
    await page.getByRole('button', { name: 'إرسال الرد' }).click();

    await page.goto(`http://127.0.0.1:4174/support/${ticketId}`);
    await expect(
      page.getByText('We checked the lesson and sent the next troubleshooting step.'),
    ).toBeVisible();
    await expect(page.getByText('Waiting for you')).toBeVisible();
  });

  test('clears an expired or invalid API session', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('lms_access_token', 'invalid-token'));
    await page.goto('/dashboard');
    await expect(page).toHaveURL(/\/login$/);
    expect(await accessToken(page)).toBeNull();
  });
});
