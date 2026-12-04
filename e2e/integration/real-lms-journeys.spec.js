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
  await page
    .getByLabel(/guardian whatsapp number|رقم واتساب ولي الأمر/i)
    .fill(learner.guardianPhone);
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
  await page
    .getByLabel(/sender number|sender account|رقم أو حساب المرسل/i)
    .fill(learner.studentPhone);
  await page.getByLabel(/transfer time|وقت التحويل/i).fill(recentTransferTime());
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
  await expect(
    page.getByRole('heading', { name: /Registration application received/i }),
  ).toBeVisible();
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
  const reviewHref = await page
    .getByRole('link', { name: 'مراجعة', exact: true })
    .first()
    .getAttribute('href');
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
  const onboarding = await request.get(`${API_URL}/student/onboarding`, { headers });
  expect(onboarding.ok(), await onboarding.text()).toBeTruthy();
  const initialProfile = (await onboarding.json()).data;
  expect(initialProfile.completed).toBe(false);
  expect(initialProfile.skipped).toBe(false);

  const learning = await request.get(`${API_URL}/me/learning`, { headers });
  expect(learning.ok(), await learning.text()).toBeTruthy();
  const learningPayload = await learning.json();
  expect(learningPayload.academicScopes.length).toBeGreaterThan(0);
  expect(learningPayload.academicScopes[0].status).toBe('active');
  expect(learningPayload.academicScopes[0].grade.code).toBe('grade-2');
  expect(learningPayload.academicScopes[0].semester.code).toBe('semester-2');
  await page.goto('/dashboard');
  await expect(page).toHaveURL(/\/dashboard$/);

  const tour = page.getByRole('dialog', { name: /A confident start/ });
  await expect(tour).toBeVisible();
  await tour.getByRole('button', { name: 'Skip tour', exact: true }).first().click();
  await expect(tour).toHaveCount(0);
  const tourState = await request.get(`${API_URL}/student/onboarding`, { headers });
  expect((await tourState.json()).data.tourStatus).toBe('skipped');
  await page.reload();
  await expect(page.getByRole('button', { name: 'Take a quick tour' })).toBeVisible();
  await expect(page.getByRole('dialog')).toHaveCount(0);

  await page.getByRole('link', { name: 'Set up my learning path' }).click();
  await expect(page).toHaveURL(/\/onboarding$/);
  await page.getByRole('button', { name: 'Skip for now', exact: true }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(page.getByRole('button', { name: 'Take a quick tour' })).toBeVisible();
  await expect(page.getByRole('dialog')).toHaveCount(0);

  await page.goto('/subscriptions');
  await expect(
    page.getByRole('heading', { level: 1, name: /Your study subscription/i }),
  ).toBeVisible();
  await expect(page.getByText('Active', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: /Current plan/i })).toBeDisabled();
  await expect(page.getByRole('link', { name: /Go to my courses/i })).toBeVisible();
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
    await expect(page).toHaveURL(/\/payment-history$/);
    await expect(
      page.getByRole('heading', { name: /Payment history|سجل المدفوعات/i }),
    ).toBeVisible();
    const pendingToken = await accessToken(page);
    const pendingHeaders = { Authorization: `Bearer ${pendingToken}`, Accept: 'application/json' };
    const pendingOrders = await request.get(`${API_URL}/me/orders`, { headers: pendingHeaders });
    expect(pendingOrders.ok(), await pendingOrders.text()).toBeTruthy();
    expect((await pendingOrders.json()).data[0].status).toBe('submitted');
    const blockedLearning = await request.get(`${API_URL}/me/learning`, {
      headers: pendingHeaders,
    });
    expect(blockedLearning.status()).toBe(403);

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
    const completionTrigger = page.getByRole('button', {
      name: /mark lesson complete|تسجيل إكمال الدرس/i,
    });
    await completionTrigger.click();
    const milestone = page.getByRole('dialog', {
      name: /new milestone|إنجاز جديد/i,
    });
    await expect(milestone).toBeVisible();
    const milestoneActions = milestone.getByRole('link').or(milestone.getByRole('button'));
    await expect(milestoneActions.first()).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(milestoneActions.last()).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(milestoneActions.first()).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(milestone).toHaveCount(0);
    await expect(page.getByRole('button', { name: /completed lesson|درس مكتمل/i })).toBeFocused();
  });

  test('publishes a targeted banner once on the student dashboard', async ({ page }) => {
    const suffix = Date.now();
    const title = `Academy maintenance ${suffix}`;
    const titleAr = `صيانة الأكاديمية ${suffix}`;
    await adminLogin(page);
    await page.goto(`${BACKEND_URL}/admin/announcements`);
    await page.getByText('إنشاء إعلان', { exact: true }).click();
    await page.getByLabel('العنوان العربي').fill(titleAr);
    await page.getByLabel('English title').fill(title);
    await page.getByLabel('الرسالة العربية').fill('ستتوفر المنصة مجدداً بعد فترة قصيرة.');
    await page.getByLabel('English message').fill('The platform will return shortly.');
    await page.locator('select[name="target_type"]').selectOption('students');
    await page.getByLabel(/عرض بارز/).check();
    await page
      .getByLabel('الانتهاء')
      .fill(new Date(Date.now() + 3_600_000).toISOString().slice(0, 16));
    await page.locator('#announcement-composer').getByRole('button', { name: 'نشر الآن' }).click();

    await loginThroughUi(page, learner.email, learner.password);
    await page.goto('/dashboard');
    const announcement = page
      .locator('.dashboard-announcements article')
      .filter({ hasText: title });
    await expect(announcement).toBeVisible();
    await expect(announcement).toHaveClass(/is-banner/);

    await page.setViewportSize({ width: 375, height: 900 });
    await page.evaluate(() => localStorage.setItem('language', 'ar'));
    await page.reload();
    await expect(page.getByText(titleAr)).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
    ).toBeLessThanOrEqual(0);
    await page.getByRole('button', { name: 'تحديد كمقروء' }).click();
    await expect(page.getByText(titleAr)).not.toBeVisible();
    await page.reload();
    await expect(page.getByText(titleAr)).not.toBeVisible();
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
    const start = await request.post(`${API_URL}/courses/${freeCourseId}/assessment/start`, {
      headers,
    });
    expect(start.ok()).toBeTruthy();
    const submission = await request.post(`${API_URL}/courses/${freeCourseId}/assessment/submit`, {
      headers,
      data: { answers },
    });
    expect(submission.ok()).toBeTruthy();
    const result = await submission.json();
    expect(result.passed).toBeTruthy();
    expect(result.certificateId).toBeTruthy();

    await page.goto('/assessment-history');
    await expect(
      page.getByRole('heading', { name: /results & history|النتائج والسجل/i }),
    ).toBeVisible();
    await expect(
      page.locator('.assessment-history-list').getByText(`${result.score}%`).first(),
    ).toBeVisible();
    await expect(
      page
        .locator('.assessment-history-list')
        .getByText(/passed|ناجح/i)
        .first(),
    ).toBeVisible();
    for (const language of ['en', 'ar']) {
      await page.evaluate(
        (selectedLanguage) => localStorage.setItem('language', selectedLanguage),
        language,
      );
      for (const width of [375, 768, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        await page.goto('/assessment-history');
        await expect(
          page.getByRole('heading', { name: /results & history|النتائج والسجل/i }),
        ).toBeVisible();
        await expect(page.locator('html')).toHaveAttribute(
          'dir',
          language === 'ar' ? 'rtl' : 'ltr',
        );
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth,
        );
        expect(overflow).toBeLessThanOrEqual(0);
      }
    }

    const verification = await request.get(
      `${API_URL}/certificates/verify/${result.certificateId}`,
    );
    expect(verification.ok()).toBeTruthy();
    await page.goto(`/certificates/verify/${result.certificateId}`);
    await expect(page.locator('main').getByText(learner.name)).toBeVisible();
  });

  test('uses the real lesson discussion and rejects comment ID manipulation', async ({
    page,
    request,
  }) => {
    await loginThroughUi(page, learner.email, learner.password);
    const learnerToken = await accessToken(page);
    const learnerHeaders = { Authorization: `Bearer ${learnerToken}`, Accept: 'application/json' };
    const courseResponse = await request.get(`${API_URL}/courses/${freeCourseId}`, {
      headers: learnerHeaders,
    });
    const coursePayload = await courseResponse.json();
    const course = coursePayload.data ?? coursePayload;
    const lesson = course.lessons[0];
    const suffix = Date.now();
    const original = `Integration lesson question ${suffix}`;
    const updated = `Updated integration lesson question ${suffix}`;

    await page.goto(`/course-player/${freeCourseId}?lesson=${lesson.id}`);
    await page.getByRole('tab', { name: /discussion|النقاش/i }).click();
    const composer = page.getByLabel(/write a comment|اكتب تعليقًا/i);
    await composer.fill(original);
    await page.getByRole('button', { name: /post comment|نشر التعليق/i }).click();
    const ownComment = page.locator('.discussion-comment').filter({ hasText: original }).first();
    await expect(ownComment).toBeVisible();

    await ownComment
      .locator(':scope > .discussion-comment-row')
      .getByRole('button', { name: /comment options|خيارات التعليق/i })
      .click();
    await ownComment.getByRole('menuitem', { name: /edit|تعديل/i }).click();
    await ownComment.getByLabel(/edit|تعديل/i).fill(updated);
    await ownComment.getByRole('button', { name: /save|حفظ/i }).click();
    await expect(ownComment.getByText(updated)).toBeVisible();
    await expect(ownComment.getByText(/edited|معدّل/i)).toBeVisible();

    await ownComment.getByRole('button', { name: /reply|رد/i }).click();
    await ownComment.getByLabel(/reply|رد/i).fill(`Follow-up ${suffix}`);
    await ownComment
      .getByRole('button', { name: /^reply$|^رد$/i })
      .last()
      .click();
    await expect(ownComment.getByText(`Follow-up ${suffix}`)).toBeVisible();

    const secondLogin = await request.post(`${API_URL}/auth/login`, {
      data: {
        identity: 'student@ahmed-lms.local',
        password: 'password123',
        device_name: 'idor-test',
      },
    });
    expect(secondLogin.ok(), await secondLogin.text()).toBeTruthy();
    const secondToken = (await secondLogin.json()).token;
    const otherCommentResponse = await request.post(
      `${API_URL}/courses/${freeCourseId}/lessons/${lesson.id}/comments`,
      {
        headers: { Authorization: `Bearer ${secondToken}`, Accept: 'application/json' },
        data: { content: `Another student's question ${suffix}` },
      },
    );
    expect(otherCommentResponse.status()).toBe(201);
    const otherComment = (await otherCommentResponse.json()).data;
    const updateAttempt = await request.patch(
      `${API_URL}/courses/${freeCourseId}/lessons/${lesson.id}/comments/${otherComment.id}`,
      { headers: learnerHeaders, data: { content: 'Unauthorized edit' } },
    );
    expect(updateAttempt.status()).toBe(403);
    const deleteAttempt = await request.delete(
      `${API_URL}/courses/${freeCourseId}/lessons/${lesson.id}/comments/${otherComment.id}`,
      { headers: learnerHeaders },
    );
    expect(deleteAttempt.status()).toBe(403);

    await ownComment
      .locator(':scope > .discussion-comment-row')
      .getByRole('button', { name: /comment options|خيارات التعليق/i })
      .click();
    await ownComment.getByRole('menuitem', { name: /delete|حذف/i }).click();
    await ownComment.getByRole('button', { name: /yes, delete|نعم، احذف/i }).click();
    await expect(page.getByText(updated)).not.toBeVisible();
  });

  test('keeps lesson discussion responsive in Arabic and English', async ({ page, request }) => {
    await loginThroughUi(page, learner.email, learner.password);
    const token = await accessToken(page);
    const courseResponse = await request.get(`${API_URL}/courses/${freeCourseId}`, {
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
    });
    const coursePayload = await courseResponse.json();
    const lesson = (coursePayload.data ?? coursePayload).lessons[0];

    for (const language of ['en', 'ar']) {
      await page.evaluate(
        (selectedLanguage) => localStorage.setItem('language', selectedLanguage),
        language,
      );
      for (const width of [375, 768, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(`/course-player/${freeCourseId}?lesson=${lesson.id}`);
        await page.getByRole('tab', { name: /discussion|النقاش/i }).click();
        await expect(
          page.getByRole('region', { name: /Lesson discussion|مناقشة الدرس/i }),
        ).toBeVisible();
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth,
        );
        expect(overflow).toBeLessThanOrEqual(0);
        await expect(page.locator('html')).toHaveAttribute(
          'dir',
          language === 'ar' ? 'rtl' : 'ltr',
        );
      }
    }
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

  test('resubmits corrected evidence on the same order after finance requests changes', async ({
    page,
    request,
  }) => {
    test.setTimeout(60_000);
    await loginThroughUi(page, learner.email, learner.password);
    const token = await accessToken(page);
    const headers = { Authorization: `Bearer ${token}`, Accept: 'application/json' };
    const checkoutResponse = await request.post(`${API_URL}/payments/checkout`, {
      headers,
      data: { course_id: paidCourseId, payment_method: 'instapay' },
    });
    expect(checkoutResponse.status(), await checkoutResponse.text()).toBe(201);
    const checkout = await checkoutResponse.json();
    const originalReference = `${learner.transactionId}-CORRECTION`;
    const submissionResponse = await request.post(`${API_URL}/payments/manual/submit`, {
      headers,
      multipart: {
        session_id: checkout.session_id,
        channel: 'instapay',
        transaction_id: originalReference,
        sender_identifier: learner.studentPhone,
        transferred_at: recentTransferTime(),
        submitted_amount: String(checkout.amount),
        receipt: {
          name: 'receipt-needing-correction.png',
          mimeType: 'image/png',
          buffer: uniqueReceiptBuffer(`${originalReference}-first`),
        },
      },
    });
    const submission = await submissionResponse.json();
    expect(submissionResponse.status(), JSON.stringify(submission)).toBe(201);

    await adminLogin(page);
    await page.goto(`${BACKEND_URL}/admin/payment-reviews/${submission.id}`);
    await page.getByRole('button', { name: 'طلب معلومات', exact: true }).click();
    const informationDialog = page.getByRole('dialog', { name: 'طلب معلومات إضافية' });
    await informationDialog
      .getByRole('textbox')
      .fill('Please upload a clearer receipt with the complete transaction reference.');
    await informationDialog.getByRole('button', { name: 'إرسال الطلب' }).click();

    await loginThroughUi(page, learner.email, learner.password);
    await page.goto('/payment-history');
    await expect(page.getByText('More information required', { exact: true })).toBeVisible();
    await expect(page.getByText(/Please upload a clearer receipt/)).toBeVisible();
    await page.getByRole('button', { name: 'Resubmit' }).click();
    const correctedReference = `${learner.transactionId}-CORRECTED`;
    await page.getByLabel(/Transaction ID/i).fill(correctedReference);
    await page.getByLabel(/Sender phone/i).fill(learner.studentPhone);
    await page.getByLabel(/Transfer time/i).fill(recentTransferTime());
    await page.getByLabel(/Receipt image/i).setInputFiles({
      name: 'corrected-receipt.png',
      mimeType: 'image/png',
      buffer: uniqueReceiptBuffer(`${correctedReference}-second`),
    });
    const resubmitResponse = page.waitForResponse(
      (response) => response.url().includes('/payments/manual/submit') && response.status() === 201,
    );
    await page.getByRole('button', { name: 'Submit again' }).click();
    await resubmitResponse;
    await expect(page.getByText('Under review', { exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Resubmit' })).toHaveCount(0);

    const ordersResponse = await request.get(`${API_URL}/me/orders`, { headers });
    const orders = (await ordersResponse.json()).data;
    const correctedOrder = orders.find((order) => order.id === checkout.order_id);
    expect(correctedOrder.status).toBe('submitted');
    expect(correctedOrder.submissionStatus).toBe('submitted');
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
    await page
      .getByLabel('Add reply', { exact: true })
      .fill('Thanks, this is my confirmed follow-up reply.');
    await page.getByRole('button', { name: 'Add reply', exact: true }).click();
    await expect(
      page.getByText('Thanks, this is my confirmed follow-up reply.', { exact: true }),
    ).toHaveCount(1);
    await expect(page.locator('.support-reply [role=alert]')).toHaveCount(0);
    await expect(page.getByLabel('Add reply', { exact: true })).toHaveValue('');
  });

  test('clears an expired or invalid API session', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('lms_access_token', 'invalid-token'));
    await page.goto('/dashboard');
    await expect(page).toHaveURL(/\/login$/);
    expect(await accessToken(page)).toBeNull();
  });
  test('keeps goals and unsynced lesson notes through reload, then resumes the last lesson', async ({
    page,
    request,
  }) => {
    await loginThroughUi(page, learner.email, learner.password);
    await page.goto('/dashboard');
    await page.getByRole('button', { name: 'Add goal', exact: true }).click();
    await page.getByLabel('Goal type').selectOption('lessons');
    await page.getByLabel('Target number').fill('4');
    await page.getByRole('button', { name: 'Save Goal', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Complete 4 lessons' })).toBeVisible();
    await page.reload();
    await expect(page.getByRole('heading', { name: 'Complete 4 lessons' })).toBeVisible();
    const token = await accessToken(page);
    const response = await request.get(`${API_URL}/courses/${freeCourseId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const lesson = (await response.json()).data.lessons[1];
    await page.route('**/api/courses/*/lessons/*/workspace', (route) =>
      route.abort('internetdisconnected'),
    );
    await page.goto(`/course-player/${freeCourseId}?lesson=${lesson.id}&tab=notes`);
    const note = `Recovered note ${Date.now()}`;
    await page.getByLabel('Lesson notes', { exact: true }).fill(note);
    await page.reload();
    await expect(page.getByLabel('Lesson notes', { exact: true })).toHaveValue(note);
    await page.unroute('**/api/courses/*/lessons/*/workspace');
    await page.getByLabel('Lesson notes', { exact: true }).fill(`${note} synced`);
    await expect
      .poll(async () => {
        const result = await request.get(`${API_URL}/me/learning`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        return (await result.json()).lessonWorkspace[`${freeCourseId}.${lesson.id}`]?.note;
      })
      .toBe(`${note} synced`);
    await page.goto(`/course-player/${freeCourseId}`);
    await expect(page).toHaveURL(new RegExp(`lesson=${lesson.id}`));
  });

  test('account and support stay reachable during catalog failure and historical review opens its saved attempt', async ({
    page,
    request,
  }) => {
    await loginThroughUi(page, learner.email, learner.password);
    const token = await accessToken(page);
    const results = await request.get(`${API_URL}/me/learning-results`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const attempt = (await results.json()).data.find((item) => item.type === 'exam');
    expect(attempt?.url).toMatch(/^\/assessment-review\/exam\//);
    await page.route('**/api/courses?*', (route) => route.abort('failed'));
    await page.goto('/support');
    await expect(page.getByRole('heading', { name: 'Student support', exact: true })).toBeVisible();
    await page.goto('/profile');
    await expect(page.getByRole('link', { name: 'Request contact correction' })).toBeVisible();
    await page.goto(attempt.url);
    await expect(page.getByRole('heading', { name: 'Attempt review', exact: true })).toBeVisible();
    await expect(page.locator('.assessment-review article').first()).toBeVisible();
  });
});
