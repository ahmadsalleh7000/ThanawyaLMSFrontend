import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { afterEach, expect, it } from 'vitest';
import { LanguageProvider } from '../../../i18n/LanguageContext';
import HomeHeroSection from './HomeHeroSection';

function Location() {
  const location = useLocation();
  return <output aria-label="Current location">{location.pathname + location.search}</output>;
}

function renderHero(language = 'en') {
  localStorage.setItem('language', language);
  return render(
    <MemoryRouter>
      <LanguageProvider>
        <HomeHeroSection />
        <Location />
      </LanguageProvider>
    </MemoryRouter>,
  );
}

afterEach(() => localStorage.removeItem('language'));

it('offers grade selection and catalog discovery before the search form', () => {
  renderHero();
  const start = screen.getByRole('link', { name: 'Start learning' });
  const search = screen.getByRole('search');
  expect(start).toHaveAttribute('href', '/#grades');
  expect(screen.getByRole('link', { name: 'Browse Courses' })).toHaveAttribute('href', '/courses');
  expect(
    start.compareDocumentPosition(search) & window.Node.DOCUMENT_POSITION_FOLLOWING,
  ).toBeTruthy();
  expect(screen.getByRole('link', { name: 'Sign in to your account' })).toHaveAttribute(
    'href',
    '/login',
  );
});

it('submits a trimmed and encoded topic through the labeled search field', () => {
  renderHero();
  fireEvent.change(
    screen.getByRole('searchbox', { name: 'Have a topic in mind? Find your course.' }),
    {
      target: { value: '  Python & AI  ' },
    },
  );
  fireEvent.submit(screen.getByRole('search'));
  expect(screen.getByLabelText('Current location')).toHaveTextContent(
    '/search?q=Python%20%26%20AI',
  );
});

it('keeps whitespace-only searches on the home page', () => {
  renderHero();
  fireEvent.change(screen.getByRole('searchbox'), { target: { value: '   ' } });
  fireEvent.submit(screen.getByRole('search'));
  expect(screen.getByLabelText('Current location')).toHaveTextContent(/^\/$/);
});

it('localizes the hero and preserves Arabic search terms', () => {
  renderHero('ar');
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('لنصنع تقنيات المستقبل');
  expect(screen.getByRole('button', { name: 'بحث' })).toBeVisible();
  const term = 'الذكاء الاصطناعي';
  fireEvent.change(screen.getByRole('searchbox'), { target: { value: term } });
  fireEvent.submit(screen.getByRole('search'));
  expect(screen.getByLabelText('Current location')).toHaveTextContent(
    `/search?q=${encodeURIComponent(term)}`,
  );
});
