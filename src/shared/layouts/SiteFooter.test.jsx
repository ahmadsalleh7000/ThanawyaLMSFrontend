import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useAuth } from '../../features/auth';
import { LanguageProvider } from '../../i18n/LanguageContext';
import SiteFooter from './SiteFooter';

vi.mock('../../features/auth', () => ({ useAuth: vi.fn() }));

function renderFooter(language, user = null) {
  localStorage.setItem('language', language);
  useAuth.mockReturnValue({ user });
  return render(
    <LanguageProvider>
      <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <SiteFooter />
      </MemoryRouter>
    </LanguageProvider>,
  );
}

describe('SiteFooter', () => {
  beforeEach(() => vi.clearAllMocks());

  it('renders valid localized public destinations in English', () => {
    renderFooter('en');
    expect(screen.getByRole('link', { name: 'Learning paths' })).toHaveAttribute('href', '/learning-paths');
    expect(screen.getByRole('link', { name: 'About the academy' })).toHaveAttribute('href', '/about');
    expect(screen.getByRole('link', { name: 'Privacy Policy' })).toHaveAttribute('href', '/privacy');
    expect(screen.queryByText('bundles')).not.toBeInTheDocument();
  });

  it('renders Arabic labels and authenticated account destinations', () => {
    renderFooter('ar', { role: 'student', name: 'Ahmed' });
    expect(screen.getByRole('navigation', { name: 'حسابك' })).toBeVisible();
    expect(screen.getByRole('link', { name: 'دوراتي' })).toHaveAttribute('href', '/my-courses');
    expect(screen.getByRole('link', { name: 'الدعم' })).toHaveAttribute('href', '/support');
    expect(screen.getByRole('link', { name: 'سياسة الخصوصية' })).toHaveAttribute('href', '/privacy');
  });
});
