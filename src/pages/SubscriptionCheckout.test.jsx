import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { expect, it, vi } from 'vitest';
import SubscriptionCheckout from './SubscriptionCheckout';
import { LanguageProvider } from '../i18n/LanguageContext';
import { lmsApi } from '../shared/api/lmsApi';

const reloadOrders = vi.fn();
const reloadLearning = vi.fn();
vi.mock('../features/commerce', () => ({ useCommerce: () => ({ reload: reloadOrders }) }));
vi.mock('../features/learning', () => ({ useLearning: () => ({ reload: reloadLearning }) }));
vi.mock('../shared/api/lmsApi', () => ({
  lmsApi: {
    registrationOptions: vi.fn().mockResolvedValue({
      plans: [
        {
          id: 3,
          nameEn: 'Semester plan',
          nameAr: 'خطة فصل',
          price: 500,
          currency: 'EGP',
          terms: [{ id: 9, nameEn: 'Second semester', nameAr: 'الفصل الثاني' }],
        },
      ],
      paymentMethods: [{ code: 'instapay', label: 'InstaPay' }],
    }),
    subscriptionCheckout: vi.fn().mockResolvedValue({ status: 'completed' }),
  },
}));

it('reloads orders and course access when a renewal completes at once', async () => {
  localStorage.setItem('language', 'en');
  render(
    <LanguageProvider>
      <MemoryRouter
        initialEntries={['/subscription-checkout/3']}
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <Routes>
          <Route path="subscription-checkout/:planId" element={<SubscriptionCheckout />} />
        </Routes>
      </MemoryRouter>
    </LanguageProvider>,
  );
  fireEvent.change(await screen.findByLabelText(/Study period/), { target: { value: '9' } });
  fireEvent.change(screen.getByLabelText(/Payment method/), { target: { value: 'instapay' } });
  fireEvent.click(screen.getByRole('button', { name: 'Show payment instructions' }));

  await waitFor(() => expect(lmsApi.subscriptionCheckout).toHaveBeenCalled());
  await waitFor(() => expect(reloadLearning).toHaveBeenCalledWith({ quiet: true }));
  expect(reloadOrders).toHaveBeenCalledWith({ quiet: true });
});

it('explains that payment is unavailable instead of showing an empty method list', async () => {
  localStorage.setItem('language', 'en');
  lmsApi.registrationOptions.mockResolvedValueOnce({
    plans: [
      {
        id: 3,
        nameEn: 'Semester plan',
        nameAr: 'خطة فصل',
        price: 500,
        currency: 'EGP',
        terms: [{ id: 9, nameEn: 'Term', nameAr: 'فصل' }],
      },
    ],
    paymentMethods: [],
  });
  render(
    <LanguageProvider>
      <MemoryRouter
        initialEntries={['/subscription-checkout/3']}
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <Routes>
          <Route path="subscription-checkout/:planId" element={<SubscriptionCheckout />} />
        </Routes>
      </MemoryRouter>
    </LanguageProvider>,
  );

  expect(await screen.findByRole('alert')).toHaveTextContent("Payment isn't available right now");
  expect(screen.queryByLabelText(/Payment method/)).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Show payment instructions' })).toBeDisabled();
  expect(screen.getByRole('link', { name: 'Support' })).toHaveAttribute(
    'href',
    '/support?new=1&category=payment',
  );
});
