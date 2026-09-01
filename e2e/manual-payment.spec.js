import { test, expect } from '@playwright/test';

test('student selects a transfer channel and submits payment evidence', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      'lms_demo_user',
      JSON.stringify({ name: 'Payment Student', email: 'payment@example.com', role: 'student' }),
    );
  });
  await page.goto('/checkout/nodejs-1');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.getByLabel('InstaPay').check();
  await page.getByRole('button', { name: /الدفع الآمن|secure payment/i }).click();
  await expect(page.getByText('academy@instapay')).toBeVisible();
  await page.getByLabel(/رقم العملية|Transaction ID/).fill('E2E-TRANSACTION-1');
  await page.getByLabel(/رقم الهاتف|Sender phone/).fill('payment@instapay');
  await page.getByLabel(/وقت التحويل|Transfer time/).fill('2026-08-10T12:00');
  await page
    .getByLabel(/صورة الإيصال|Receipt image/)
    .setInputFiles({
      name: 'receipt.png',
      mimeType: 'image/png',
      buffer: Buffer.from('fake-image'),
    });
  await page.getByRole('button', { name: /إرسال للمراجعة|Submit for review/ }).click();
  await expect(
    page.getByRole('heading', { name: /تم استلام إثبات الدفع|Payment evidence received/ }),
  ).toBeVisible();
});
