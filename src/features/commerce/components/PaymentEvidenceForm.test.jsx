import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test, vi } from 'vitest';
import PaymentEvidenceForm from './PaymentEvidenceForm';

test('validates transaction references and submits selected receipt evidence', async () => {
  const onSubmit = vi.fn();
  window.URL.createObjectURL = vi.fn(() => 'blob:receipt');
  window.URL.revokeObjectURL = vi.fn();
  render(
    <PaymentEvidenceForm
      language="en"
      busy={false}
      submitLabel="Submit for review"
      onSubmit={onSubmit}
    />,
  );

  await userEvent.type(screen.getByLabelText(/Transaction ID/), 'bad id');
  await userEvent.type(screen.getByLabelText(/Sender phone or account/), '01012345678');
  fireEvent.change(screen.getByLabelText('Transfer time'), {
    target: { value: '2026-08-11T12:00' },
  });
  await userEvent.upload(
    screen.getByLabelText(/Receipt image/),
    new window.File(['receipt'], 'receipt.png', { type: 'image/png' }),
  );
  await userEvent.click(screen.getByRole('button', { name: 'Submit for review' }));
  expect(screen.getByRole('alert')).toHaveTextContent('valid transaction ID');
  expect(onSubmit).not.toHaveBeenCalled();

  await userEvent.clear(screen.getByLabelText(/Transaction ID/));
  await userEvent.type(screen.getByLabelText(/Transaction ID/), 'IPN-2026-100');
  await userEvent.click(screen.getByRole('button', { name: 'Submit for review' }));
  expect(onSubmit).toHaveBeenCalledOnce();
  expect(onSubmit.mock.calls[0][0].get('receipt').name).toBe('receipt.png');
});

test('announces upload progress', () => {
  render(
    <PaymentEvidenceForm
      language="ar"
      busy
      progress={64}
      submitLabel="إرسال للمراجعة"
      onSubmit={vi.fn()}
    />,
  );
  expect(screen.getByRole('status')).toHaveTextContent('64%');
});

test('rejects a receipt the server would refuse before uploading it', async () => {
  const onSubmit = vi.fn();
  render(
    <PaymentEvidenceForm
      language="en"
      busy={false}
      submitLabel="Submit for review"
      onSubmit={onSubmit}
    />,
  );
  await userEvent.type(screen.getByLabelText(/Transaction ID/), 'IPN-2026-100');
  await userEvent.type(screen.getByLabelText(/Sender phone or account/), '01012345678');
  fireEvent.change(screen.getByLabelText('Transfer time'), {
    target: { value: '2026-08-11T12:00' },
  });
  // The accept attribute is only a hint; a renamed or dragged file can still arrive.
  fireEvent.change(screen.getByLabelText(/Receipt image/), {
    target: { files: [new window.File(['x'], 'receipt.gif', { type: 'image/gif' })] },
  });
  await userEvent.click(screen.getByRole('button', { name: 'Submit for review' }));
  expect(screen.getByRole('alert')).toHaveTextContent('Choose an image (PNG, JPG or WebP) or a PDF.');
  expect(onSubmit).not.toHaveBeenCalled();
});
