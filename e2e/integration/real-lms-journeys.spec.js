import { expect, test } from '@playwright/test';

const API_URL = 'http://127.0.0.1:8002/api';
const learner = {
  name: 'Phase One Learner',
  email: 'phase.one.learner@test.local',
  password: 'TestingPassword123!',
};

async function loginThroughUi(page, email, password) {
  await page.goto('/login');
  await page.getByLabel(/email|البريد/i).fill(email);
  await page.getByLabel(/password|كلمة المرور/i).fill(password);
  await page.getByRole('button', { name: /login|تسجيل الدخول/i }).click();
  await expect(page).toHaveURL(/\/(dashboard|parent-dashboard)$/);
}

async function accessToken(page) {
  return page.evaluate(() => localStorage.getItem('lms_access_token'));
}

test.describe.serial('Laravel-backed LMS journeys', () => {
  test('registers a real student and persists authenticated identity', async ({ page }) => {
    await page.goto('/register');
    await page.getByLabel(/full name|الاسم الكامل/i).fill(learner.name);
    await page.getByLabel(/^email$|البريد الإلكتروني/i).fill(learner.email);
    await page.getByLabel(/^password$|كلمة المرور$/i).fill(learner.password);
    await page.getByLabel(/confirm password|تأكيد كلمة المرور/i).fill(learner.password);
    await page.getByRole('button', { name: /create account|إنشاء حساب/i }).click();

    await expect(page).toHaveURL(/\/dashboard$/);
    await page.reload();
    await expect(page).toHaveURL(/\/dashboard$/);
    expect(await accessToken(page)).toBeTruthy();
  });

  test('enrolls in a free course and rejects paid-course bypasses', async ({ page, request }) => {
    await loginThroughUi(page, learner.email, learner.password);
    await expect(page).toHaveURL(/\/dashboard$/);
    const token = await accessToken(page);

    const freeEnrollment = await request.post(`${API_URL}/courses/python-1/enroll`, {
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
    });
    expect([200, 201]).toContain(freeEnrollment.status());

    const paidBypass = await request.post(`${API_URL}/courses/nodejs-1/enroll`, {
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
    });
    expect(paidBypass.status()).toBe(422);

    await page.goto('/course-player/nodejs-1');
    await expect(page).toHaveURL(/\/checkout\/nodejs-1$/);
    await page.goto('/course-player/python-1');
    await expect(page).toHaveURL(/\/course-player\/python-1$/);
  });

  test('persists learning, passes assessment, and issues a verifiable certificate', async ({
    page,
    request,
  }) => {
    await loginThroughUi(page, learner.email, learner.password);
    const token = await accessToken(page);
    const headers = { Authorization: `Bearer ${token}`, Accept: 'application/json' };

    const courseResponse = await request.get(`${API_URL}/courses/python-1`, { headers });
    expect(courseResponse.ok()).toBeTruthy();
    const coursePayload = await courseResponse.json();
    const course = coursePayload.data ?? coursePayload;
    for (const lesson of course.lessons) {
      const completion = await request.post(
        `${API_URL}/courses/python-1/lessons/${lesson.id}/complete`,
        { headers },
      );
      expect(completion.ok(), await completion.text()).toBeTruthy();
    }

    const assessmentResponse = await request.get(`${API_URL}/courses/python-1/assessment`, {
      headers,
    });
    const assessment = await assessmentResponse.json();
    const answers = Object.fromEntries(assessment.questions.map((question) => [question.id, 0]));
    const submission = await request.post(`${API_URL}/courses/python-1/assessment/submit`, {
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

  test('submits real manual-payment evidence and gains access only after admin approval', async ({
    page,
  }) => {
    await loginThroughUi(page, learner.email, learner.password);
    await page.goto('/checkout/nodejs-1');
    await page.getByLabel('InstaPay').check();
    await page.getByRole('button', { name: /secure payment|الدفع الآمن/i }).click();
    await expect(page.getByText('phase1@instapay')).toBeVisible();

    await page.getByLabel(/transaction id|رقم العملية/i).fill('PHASE1-REAL-TRANSFER');
    await page.getByLabel(/sender phone|رقم الهاتف/i).fill('01012345678');
    await page.getByLabel(/transfer time|وقت التحويل/i).fill('2026-08-11T12:00');
    await page.getByLabel(/receipt image|صورة الإيصال/i).setInputFiles({
      name: 'phase-one-receipt.png',
      mimeType: 'image/png',
      buffer: Buffer.from(
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Y9Z2S8AAAAASUVORK5CYII=',
        'base64',
      ),
    });
    const evidenceResponse = page.waitForResponse((response) =>
      response.url().includes('/payments/manual/submit'),
    );
    await page.getByRole('button', { name: /submit for review|إرسال للمراجعة/i }).click();
    const response = await evidenceResponse;
    const responseBody = await response.text();
    expect(response.status(), responseBody).toBe(201);
    const submission = JSON.parse(responseBody);

    await page.goto('http://127.0.0.1:8002/admin/login');
    await page.getByLabel('البريد الإلكتروني').fill('admin.dashboard@test.local');
    await page.getByLabel('كلمة المرور').fill('TestingPassword123!');
    await page.getByRole('button', { name: /دخول لوحة الإدارة/ }).click();
    await page.goto(`http://127.0.0.1:8002/admin/payment-reviews/${submission.id}`);
    await page.getByRole('button', { name: 'تأكيد واستكمال التسجيل' }).click();
    await expect(page.getByText('تمت المراجعة')).toBeVisible();

    await page.goto('http://127.0.0.1:4174/course-player/nodejs-1');
    await expect(page).toHaveURL(/\/course-player\/nodejs-1$/);
  });

  test('allows a parent to see linked students but not student-only checkout', async ({ page }) => {
    await loginThroughUi(page, 'parent@ahmed-lms.test', 'password');
    await expect(page).toHaveURL(/\/parent-dashboard$/);
    await expect(
      page.getByRole('link', { name: /view student|عرض الطالب/i }).first(),
    ).toBeVisible();
    await page.goto('/checkout/nodejs-1');
    await expect(page).toHaveURL(/\/parent-dashboard$/);
  });

  test('keeps a private support conversation between learner and Laravel admin', async ({
    page,
  }) => {
    await loginThroughUi(page, learner.email, learner.password);
    await page.goto('/support?new=1');
    await page.getByLabel('Subject').fill('Integration support request');
    await page.getByLabel('Category').selectOption('technical');
    await page.getByLabel('Priority').selectOption('normal');
    await page
      .getByLabel('How can we help?')
      .fill('The integration learner needs help with a lesson screen.');
    await page.getByRole('button', { name: 'Send request' }).click();
    await expect(page).toHaveURL(/\/support\/[0-9a-f-]+$/);
    const ticketId = page.url().split('/').pop();

    await page.goto('http://127.0.0.1:8002/admin/login');
    await page.getByLabel('البريد الإلكتروني').fill('admin.dashboard@test.local');
    await page.getByLabel('كلمة المرور').fill('TestingPassword123!');
    await page.getByRole('button', { name: /دخول لوحة الإدارة/ }).click();
    await page.goto(`http://127.0.0.1:8002/admin/support-tickets/${ticketId}`);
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
