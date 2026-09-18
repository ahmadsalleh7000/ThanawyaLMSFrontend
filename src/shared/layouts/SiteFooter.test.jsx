import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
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
    expect(screen.getByRole('link', { name: 'Learning paths' })).toHaveAttribute(
      'href',
      '/learning-paths',
    );
    expect(screen.getByRole('link', { name: 'About the academy' })).toHaveAttribute(
      'href',
      '/about',
    );
    expect(screen.getByRole('link', { name: 'Privacy Policy' })).toHaveAttribute(
      'href',
      '/privacy',
    );
    expect(screen.getByRole('navigation', { name: 'Your account' })).toBeVisible();
    expect(screen.getByRole('link', { name: 'Login' })).toHaveAttribute('href', '/login');
    expect(screen.getByRole('link', { name: /create account/i })).toHaveAttribute(
      'href',
      '/register',
    );
    expect(screen.queryByText('bundles')).not.toBeInTheDocument();
  });

  it('renders Arabic labels and authenticated account destinations', () => {
    renderFooter('ar', { role: 'student', name: 'Ahmed' });
    expect(screen.getByRole('navigation', { name: 'حسابك' })).toBeVisible();
    expect(screen.getByRole('link', { name: 'دوراتي' })).toHaveAttribute('href', '/my-courses');
    expect(screen.getByRole('link', { name: 'الدعم' })).toHaveAttribute('href', '/support');
    expect(screen.getByRole('link', { name: 'سياسة الخصوصية' })).toHaveAttribute(
      'href',
      '/privacy',
    );
  });

  it('provides an accessible reduced-motion-aware back-to-top action', async () => {
    const user = userEvent.setup();
    window.matchMedia = vi.fn().mockReturnValue({ matches: true });
    window.scrollTo = vi.fn();
    renderFooter('en');
    await user.click(screen.getByRole('button', { name: 'Back to top' }));
    expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'auto' });
  });
});
