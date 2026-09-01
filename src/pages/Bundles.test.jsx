import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { LanguageProvider } from '../i18n/LanguageContext';
import { lmsApi } from '../shared/api/lmsApi';
import Bundles from './Bundles';

vi.mock('../shared/api/lmsApi', () => ({ lmsApi: { learningPaths: vi.fn() } }));

describe('bundle catalogue', () => {
  beforeEach(() => {
    localStorage.setItem('language', 'en');
    vi.clearAllMocks();
  });

  it('shows backend learning paths and the ordered course sequence', async () => {
    lmsApi.learningPaths.mockResolvedValue([
      {
        id: 7,
        name: 'مسار',
        nameEn: 'Web Path',
        descriptionEn: 'A connected path.',
        courseCount: 2,
        durationMinutes: 180,
        courses: [
          { id: 'html', position: 1, titleEn: 'HTML' },
          { id: 'js', position: 2, titleEn: 'JavaScript' },
        ],
      },
    ]);

    render(
      <LanguageProvider>
        <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <Bundles />
        </MemoryRouter>
      </LanguageProvider>,
    );

    expect(await screen.findByRole('heading', { name: 'Web Path' })).toBeVisible();
    expect(screen.getByText('HTML')).toBeVisible();
    expect(screen.queryByText(/Save/)).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /View learning path/ })).toHaveAttribute(
      'href',
      '/learning-paths/7',
    );
  });

  it('offers a useful course-catalogue action when no paths are available', async () => {
    lmsApi.learningPaths.mockResolvedValue([]);

    render(
      <LanguageProvider>
        <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <Bundles />
        </MemoryRouter>
      </LanguageProvider>,
    );

    expect(
      await screen.findByRole('heading', { name: 'No learning paths are available yet.' }),
    ).toBeVisible();
    expect(screen.getByRole('link', { name: /Browse individual courses/ })).toHaveAttribute(
      'href',
      '/courses',
    );
  });
});
