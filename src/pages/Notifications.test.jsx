import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { expect, it, vi } from 'vitest';
import Notifications from './Notifications';
import { LanguageProvider } from '../i18n/LanguageContext';

const notice = (id, actionUrl) => ({
  id,
  type: 'live_session_reminder',
  title: `Notice ${id}`,
  message: 'Message',
  date: new Date().toISOString(),
  isRead: true,
  actionUrl,
});
const notifications = [
  notice(1, 'https://meet.example.com/class-7'),
  notice(2, '/payment-history'),
  notice(3, 'javascript:alert(1)'),
  notice(4, '//evil.example.com'),
];
vi.mock('../features/auth', () => ({ useAuth: () => ({ user: { role: 'student' } }) }));
vi.mock('../shared/api/repository', () => ({ isDemoMode: true }));
vi.mock('../shared/api/lmsApi', () => ({ lmsApi: {} }));
vi.mock('../features/engagement', () => ({
  useEngagement: () => ({ notifications, status: 'ready', error: '', reload: vi.fn() }),
}));
vi.mock('../features/engagement/components/NotificationPreferences', () => ({
  default: () => null,
}));

it('keeps the live-class meeting link, drops unsafe ones, and never treats //host as in-app', () => {
  localStorage.setItem('language', 'en');
  render(
    <LanguageProvider>
      <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Notifications />
      </MemoryRouter>
    </LanguageProvider>,
  );
  const item = (title) => screen.getByRole('heading', { name: title }).closest('li');

  const meeting = within(item('Notice 1')).getByRole('link');
  expect(meeting).toHaveAttribute('href', 'https://meet.example.com/class-7');
  expect(meeting).toHaveAttribute('target', '_blank');
  expect(within(item('Notice 2')).getByRole('link')).toHaveAttribute('href', '/payment-history');
  expect(within(item('Notice 3')).queryByRole('link')).not.toBeInTheDocument();
  // "//host" is another site, never an in-app route: it may only open in a new tab.
  expect(within(item('Notice 4')).getByRole('link')).toHaveAttribute('target', '_blank');
});
