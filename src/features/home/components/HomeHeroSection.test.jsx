import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, expect, it } from 'vitest';
import { LanguageProvider } from '../../../i18n/LanguageContext';
import HomeHeroSection from './HomeHeroSection';

const plans = [
  { id: 1, period: 'semester', price: 750, currency: 'EGP' },
  { id: 2, period: 'year', price: 1300, currency: 'EGP' },
];
const paymentMethods = [{ label: 'InstaPay' }, { label: 'Vodafone Cash' }];

function renderHero(language = 'en', props = {}) {
  localStorage.setItem('language', language);
  return render(
    <MemoryRouter>
      <LanguageProvider>
        <HomeHeroSection {...props} />
      </LanguageProvider>
    </MemoryRouter>,
  );
}

afterEach(() => localStorage.removeItem('language'));

it('leads with sign-up, offers a free lesson second, and keeps sign-in quiet', () => {
  renderHero('en', { plans, paymentMethods, previewHref: '/course-preview/python-1' });
  const signUp = screen.getByRole('link', { name: 'Sign up & subscribe' });
  const preview = screen.getByRole('link', { name: 'Watch a free lesson' });

  expect(signUp).toHaveAttribute('href', '/register');
  expect(preview).toHaveAttribute('href', '/course-preview/python-1');
  expect(
    signUp.compareDocumentPosition(preview) & window.Node.DOCUMENT_POSITION_FOLLOWING,
  ).toBeTruthy();
  expect(screen.getByRole('link', { name: 'Sign in to your account' })).toHaveAttribute(
    'href',
    '/login',
  );
  expect(screen.queryByRole('search')).not.toBeInTheDocument();
});

it('shows the lowest plan price and how to pay right under the actions', () => {
  renderHero('en', { plans, paymentMethods });
  expect(screen.getByText(/Plans from EGP\s?750 per semester/)).toBeVisible();
  expect(screen.getByText('Pay by InstaPay, Vodafone Cash')).toBeVisible();
});

it('leaves the price out until plans have loaded', () => {
  renderHero('en');
  expect(screen.queryByText(/Plans from/)).not.toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Watch a free lesson' })).toHaveAttribute(
    'href',
    '/courses',
  );
});

it('is fully Arabic, price included', () => {
  renderHero('ar', { plans, paymentMethods });
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('لنصنع تقنيات المستقبل');
  expect(screen.getByRole('link', { name: 'سجّل واشترك الآن' })).toHaveAttribute(
    'href',
    '/register',
  );
  expect(screen.getByText(/الاشتراك يبدأ من .*٧٥٠.* للفصل الدراسي/)).toBeVisible();
});
