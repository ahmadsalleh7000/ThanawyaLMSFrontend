import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import DashboardAnnouncements from './DashboardAnnouncements';
import { lmsApi } from '../../../shared/api/lmsApi';

const language = vi.hoisted(() => ({ current: 'en' }));

vi.mock('../../../i18n/LanguageContext', () => ({
  useLanguage: () => ({ language: language.current }),
}));
vi.mock('../../../shared/api/lmsApi', () => ({
  lmsApi: { announcements: vi.fn(), markNotificationRead: vi.fn() },
}));

const regular = {
  id: 1,
  title: 'Course update',
  titleAr: 'تحديث الدورة',
  message: 'A new lesson is available.',
  messageAr: 'يتوفر درس جديد.',
  actionUrl: '/my-courses',
  isBanner: false,
};
const banner = {
  id: 2,
  title: 'Scheduled maintenance',
  titleAr: 'صيانة مجدولة',
  message: 'The academy will be unavailable briefly.',
  messageAr: 'لن تكون الأكاديمية متاحة لفترة قصيرة.',
  isBanner: true,
};

function renderComponent() {
  return render(
    <MemoryRouter>
      <DashboardAnnouncements />
    </MemoryRouter>,
  );
}

describe('dashboard announcements', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    language.current = 'en';
    lmsApi.announcements.mockResolvedValue([regular, banner]);
    lmsApi.markNotificationRead.mockResolvedValue({});
  });

  it('shows prominent banners first and keeps internal actions navigable', async () => {
    renderComponent();

    const articles = await screen.findAllByRole('article');
    expect(articles[0]).toHaveClass('is-banner');
    expect(articles[0]).toHaveTextContent('Scheduled maintenance');
    expect(screen.getByRole('link', { name: /open/i })).toHaveAttribute('href', '/my-courses');
  });

  it('renders the server-provided Arabic copy', async () => {
    language.current = 'ar';
    renderComponent();

    expect(await screen.findByText('صيانة مجدولة')).toBeInTheDocument();
    expect(screen.queryByText('Scheduled maintenance')).not.toBeInTheDocument();
  });

  it('acknowledges and removes an announcement', async () => {
    const user = userEvent.setup();
    renderComponent();
    await screen.findByText('Scheduled maintenance');

    await user.click(screen.getAllByRole('button', { name: 'Mark as read' })[0]);

    await waitFor(() => expect(lmsApi.markNotificationRead).toHaveBeenCalledWith(2));
    expect(screen.queryByText('Scheduled maintenance')).not.toBeInTheDocument();
  });

  it('renders no empty panel when there are no active announcements', async () => {
    lmsApi.announcements.mockResolvedValue([]);
    const { container } = renderComponent();

    await waitFor(() => expect(lmsApi.announcements).toHaveBeenCalled());
    await waitFor(() => expect(container).toBeEmptyDOMElement());
  });
});
