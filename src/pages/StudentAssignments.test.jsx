import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { LanguageProvider } from '../i18n/LanguageContext';
import { lmsApi } from '../shared/api/lmsApi';
import StudentAssignments from './StudentAssignments';

vi.mock('../shared/api/lmsApi', () => ({ lmsApi: { studentAssignments: vi.fn() } }));
const course = { id: 'python-1', title: 'بايثون', titleEn: 'Python' };
const ready = {
  id: 1,
  title: 'مهمة الحلقات',
  titleEn: 'Loop task',
  course,
  lesson: { title: 'مقدمة', titleEn: 'Introduction' },
  status: 'returned',
  dueAt: '2026-11-01T10:00:00Z',
  submittedAt: '2026-10-23T10:00:00Z',
  score: null,
  feedback: 'Add an example.',
  canOpen: true,
  canSubmit: true,
  url: '/course-player/python-1?lesson=intro&tab=assignments&assignment=1',
};
const graded = {
  ...ready,
  id: 2,
  title: 'مهمة مصححة',
  titleEn: 'Graded task',
  status: 'graded',
  score: 0,
  canOpen: false,
  canSubmit: false,
};
const response = {
  data: [ready, graded],
  meta: {
    currentPage: 1,
    lastPage: 2,
    total: 15,
    courses: [course],
    summary: { toDo: 1, awaitingReview: 0, graded: 1, averageScore: 0 },
  },
};
function setup(route = '/my-assignments') {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <LanguageProvider>
        <StudentAssignments />
      </LanguageProvider>
    </MemoryRouter>,
  );
}

describe('Student assignment hub', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.setItem('language', 'en');
    lmsApi.studentAssignments.mockResolvedValue(response);
  });

  it('shows deadlines, grades, revision feedback and a link to the exact assignment', async () => {
    const user = userEvent.setup();
    setup();
    expect(await screen.findByRole('heading', { name: 'Loop task' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Revise work' })).toHaveAttribute('href', ready.url);
    expect(screen.getAllByText('0%')).toHaveLength(2);
    const card = screen.getByRole('heading', { name: 'Loop task' }).closest('article');
    await user.click(within(card).getByText('Teacher feedback'));
    expect(within(card).getByText('Add an example.')).toBeVisible();
    const unavailable = screen.getByRole('heading', { name: 'Graded task' }).closest('article');
    expect(within(unavailable).queryByRole('link')).not.toBeInTheDocument();
    expect(within(unavailable).getByText(/Lesson access is unavailable/)).toBeInTheDocument();
  });

  it('preserves URL filters, resets pagination after changes, and supports refresh', async () => {
    const user = userEvent.setup();
    setup('/my-assignments?page=2');
    await screen.findByRole('heading', { name: 'Loop task' });
    expect(lmsApi.studentAssignments).toHaveBeenCalledWith({ page: 2 });
    await user.selectOptions(screen.getByLabelText('Status'), 'returned');
    await waitFor(() =>
      expect(lmsApi.studentAssignments).toHaveBeenLastCalledWith({ page: 1, status: 'returned' }),
    );
    await user.selectOptions(screen.getByLabelText('Course'), 'python-1');
    await user.type(screen.getByRole('searchbox', { name: 'Search' }), 'Loop');
    await user.click(screen.getByRole('button', { name: 'Search', exact: true }));
    await waitFor(() =>
      expect(lmsApi.studentAssignments).toHaveBeenLastCalledWith({
        page: 1,
        status: 'returned',
        course_id: 'python-1',
        search: 'Loop',
      }),
    );
    await user.click(screen.getByRole('button', { name: 'Clear filters' }));
    await waitFor(() => expect(lmsApi.studentAssignments).toHaveBeenLastCalledWith({ page: 1 }));
    const count = lmsApi.studentAssignments.mock.calls.length;
    await user.click(screen.getByRole('button', { name: 'Refresh' }));
    await waitFor(() => expect(lmsApi.studentAssignments.mock.calls.length).toBeGreaterThan(count));
  });

  it('renders Arabic and recovers from a failed request into an empty state', async () => {
    const user = userEvent.setup();
    localStorage.setItem('language', 'ar');
    lmsApi.studentAssignments
      .mockRejectedValueOnce({ response: { status: 500 } })
      .mockResolvedValue({ data: [], meta: { total: 0, summary: {} } });
    setup();
    expect(await screen.findByRole('alert')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'إعادة المحاولة' }));
    expect(await screen.findByText('لا توجد مهام مطابقة.')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'مهامي الدراسية' })).toBeInTheDocument();
  });
});
