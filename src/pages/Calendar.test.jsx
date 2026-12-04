import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { LanguageProvider } from '../i18n/LanguageContext';
import { lmsApi } from '../shared/api/lmsApi';
import Calendar from './Calendar';

vi.mock('../shared/api/lmsApi', () => ({
  lmsApi: { calendar: vi.fn() },
}));

describe('Calendar', () => {
  beforeEach(() => {
    lmsApi.calendar.mockResolvedValue([
      {
        id: 'lesson-1',
        type: 'lesson',
        date: '2026-10-05T09:00:00.000Z',
        title: 'مقدمة',
        titleEn: 'Introduction',
        course: 'فيزياء',
        courseEn: 'Physics',
        url: '/course-player/1',
      },
      {
        id: 'session-1',
        type: 'live_session',
        date: '2026-10-05T12:00:00.000Z',
        title: 'حصة مباشرة',
        titleEn: 'Live class',
        course: 'فيزياء',
        courseEn: 'Physics',
        url: 'https://meet.example.com/class',
      },
      {
        id: 'announcement-1',
        type: 'announcement',
        date: '2026-10-06T10:00:00.000Z',
        title: 'تنبيه',
        titleEn: 'Notice',
      },
      {
        id: 'unsafe-link',
        type: 'announcement',
        date: '2026-10-06T11:00:00.000Z',
        title: 'رابط',
        titleEn: 'Script link',
        url: 'javascript:alert(1)',
      },
      {
        id: 'bad-date',
        type: 'lesson',
        date: null,
        title: 'لا يظهر',
        titleEn: 'Hidden',
      },
    ]);
  });

  it('loads and renders calendar events without crashing on imperfect entries', async () => {
    render(
      <MemoryRouter>
        <LanguageProvider>
          <Calendar />
        </LanguageProvider>
      </MemoryRouter>,
    );

    expect(await screen.findByRole('heading', { name: 'Learning calendar' })).toBeInTheDocument();
    expect(screen.getByText('Introduction')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Live class/ })).toHaveAttribute(
      'href',
      'https://meet.example.com/class',
    );
    expect(screen.getByRole('link', { name: /Notice/ })).toHaveAttribute(
      'href',
      '/notifications',
    );
    // A script URL from the API never becomes a link target.
    expect(screen.getByRole('link', { name: /Script link/ })).toHaveAttribute(
      'href',
      '/notifications',
    );
    expect(screen.getByRole('link', { name: /Introduction/ })).toHaveAttribute(
      'href',
      '/course-player/1',
    );
    expect(screen.queryByText('Hidden')).not.toBeInTheDocument();
  });
});
