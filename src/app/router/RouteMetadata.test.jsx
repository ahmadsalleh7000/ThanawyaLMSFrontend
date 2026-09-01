import { render, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { expect, test } from 'vitest';
import { LanguageProvider } from '../../i18n/LanguageContext';
import RouteMetadata from './RouteMetadata';

const renderMetadata = (path) =>
  render(
    <MemoryRouter
      initialEntries={[path]}
      future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
    >
      <LanguageProvider>
        <RouteMetadata />
      </LanguageProvider>
    </MemoryRouter>,
  );

test('sets public route title, description, and indexing policy', async () => {
  localStorage.setItem('language', 'en');
  renderMetadata('/courses');
  await waitFor(() => expect(document.title).toBe('Courses | Ahmed LMS'));
  expect(document.querySelector('meta[name="description"]')).toHaveAttribute(
    'content',
    expect.stringContaining('programming courses'),
  );
  expect(document.querySelector('meta[name="robots"]')).toHaveAttribute('content', 'index, follow');
  expect(document.querySelector('link[rel="canonical"]')).toHaveAttribute(
    'href',
    'http://localhost:3000/courses',
  );
  expect(document.querySelector('meta[property="og:title"]')).toHaveAttribute(
    'content',
    'Courses | Ahmed LMS',
  );
  expect(document.querySelector('meta[name="twitter:card"]')).toHaveAttribute(
    'content',
    'summary_large_image',
  );
});

test('localizes titles and prevents indexing private routes', async () => {
  localStorage.setItem('language', 'ar');
  renderMetadata('/parent-dashboard/12');
  await waitFor(() =>
    expect(document.title).toBe('لوحة ولي الأمر | أكاديمية أحمد للبرمجة'),
  );
  expect(document.querySelector('meta[name="robots"]')).toHaveAttribute(
    'content',
    'noindex, nofollow',
  );
});
