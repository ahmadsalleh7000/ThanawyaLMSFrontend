import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, expect, it } from 'vitest';
import { LanguageProvider } from '../../../i18n/LanguageContext';
import HomeHeroSection from './HomeHeroSection';

const plans = [
  { id: 1, period: 'semester', price: 750, currency: 'EGP' },
  { id: 2, period: 'year', price: 1300, currency: 'EGP' },
];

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

it('leads with sign-up and offers a free lesson second, with nothing else competing', () => {
  renderHero('en', { plans, previewHref: '/course-preview/python-1' });
  const signUp = screen.getByRole('link', { name: 'Sign up & subscribe' });
  const preview = screen.getByRole('link', { name: 'Watch a free lesson' });

  expect(signUp).toHaveAttribute('href', '/register');
  expect(preview).toHaveAttribute('href', '/course-preview/python-1');
  expect(
    signUp.compareDocumentPosition(preview) & window.Node.DOCUMENT_POSITION_FOLLOWING,
  ).toBeTruthy();
  // Sign-in lives in the header; the hero has exactly these two actions.
  expect(screen.getAllByRole('link')).toHaveLength(2);
  expect(screen.queryByRole('search')).not.toBeInTheDocument();
});

it('shows the lowest plan price right under the actions, then the benefits', () => {
  renderHero('en', { plans });
  const price = screen.getByText(/From EGP\s?750 \/ semester/);
  const benefits = screen.getByRole('list', { name: 'How learning works here' });
  expect(price).toBeVisible();
  expect(
    price.compareDocumentPosition(benefits) & window.Node.DOCUMENT_POSITION_FOLLOWING,
  ).toBeTruthy();
  expect(benefits.querySelectorAll('li')).toHaveLength(3);
});

it('leaves the price out until plans have loaded', () => {
  renderHero('en');
  expect(screen.queryByText(/From EGP/)).not.toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Watch a free lesson' })).toHaveAttribute(
    'href',
    '/courses',
  );
});

it('is fully Arabic, price included', () => {
  renderHero('ar', { plans });
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('لنصنع تقنيات المستقبل');
  expect(screen.getByRole('link', { name: 'سجّل واشترك الآن' })).toHaveAttribute(
    'href',
    '/register',
  );
  expect(screen.getByText(/من .*750.* للفصل/)).toBeVisible();
});
