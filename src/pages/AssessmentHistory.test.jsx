import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import AssessmentHistory from './AssessmentHistory';
import { lmsApi } from '../shared/api/lmsApi';
import { LanguageProvider } from '../i18n/LanguageContext';

vi.mock('../shared/api/lmsApi', () => ({ lmsApi: { learningResults: vi.fn() } }));
const course = { id: 'python-1', title: 'بايثون', titleEn: 'Python Foundations' };
const exam = {
  id: 'exam-1',
  type: 'exam',
  title: 'بايثون',
  titleEn: 'Python exam',
  course,
  score: 84,
  result: 'passed',
  submittedAt: '2026-09-05T10:00:00Z',
  url: '/my-assessments?course_id=python-1&type=exam',
};
const assignment = {
  ...exam,
  id: 'assignment-1',
  type: 'assignment',
  title: 'مهمة الدرس',
  titleEn: 'Lesson assignment',
  score: 0,
  result: 'graded',
  feedback: 'Explain your answer.',
  url: '/my-assessments/assignments?course_id=python-1',
};
const quiz = {
  ...exam,
  id: 'quiz-1',
  type: 'quiz',
  title: 'اختبار الدرس',
  titleEn: 'Lesson quiz',
  result: 'needs_review',
  score: 40,
};
const history = {
  data: [assignment, quiz, exam],
  meta: {
    currentPage: 1,
    lastPage: 1,
    total: 3,
    courses: [course],
    summary: { total: 3, passed: 1, awaitingReview: 0, averageScore: 41.3 },
  },
};
function renderPage(route = '/my-assessments/results') {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <LanguageProvider>
        <AssessmentHistory />
      </LanguageProvider>
    </MemoryRouter>,
  );
}

describe('combined results and history', () => {
  beforeEach(() => {
    localStorage.setItem('language', 'en');
    vi.clearAllMocks();
    lmsApi.learningResults.mockResolvedValue(history);
  });

  it('shows all work types, zero grades, feedback, and links to the right section', async () => {
    const user = userEvent.setup();
    renderPage();
    await screen.findByRole('heading', { name: 'Python exam' });
    expect(screen.getByRole('heading', { name: 'Lesson quiz' })).toBeInTheDocument();
    const card = screen.getByRole('heading', { name: 'Lesson assignment' }).closest('article');
    expect(within(card).getByText('0%')).toBeInTheDocument();
    await user.click(within(card).getByText('Teacher feedback'));
    expect(within(card).getByText('Explain your answer.')).toBeVisible();
    expect(within(card).getByRole('link', { name: 'View assignment' })).toHaveAttribute(
      'href',
      assignment.url,
    );
    expect(screen.getByText(/Assignments show the latest submission/)).toBeInTheDocument();
    expect(screen.queryByText(/correct answer/i)).not.toBeInTheDocument();
  });

  it('filters all sources and resets pagination when filters change', async () => {
    const user = userEvent.setup();
    renderPage('/my-assessments/results?page=2');
    await screen.findByRole('heading', { name: 'Python exam' });
    expect(lmsApi.learningResults).toHaveBeenCalledWith({ page: 2 });
    await user.selectOptions(screen.getByLabelText('Result'), 'needs_review');
    await user.selectOptions(screen.getByLabelText('Type'), 'quiz');
    await waitFor(() =>
      expect(lmsApi.learningResults).toHaveBeenLastCalledWith({
        page: 1,
        result: 'needs_review',
        type: 'quiz',
      }),
    );
    await user.click(screen.getByRole('button', { name: 'Clear filters' }));
    await waitFor(() => expect(lmsApi.learningResults).toHaveBeenLastCalledWith({ page: 1 }));
  });

  it('shows empty history without inventing a grade', async () => {
    lmsApi.learningResults.mockResolvedValue({
      data: [],
      meta: { total: 0, summary: { averageScore: null } },
    });
    renderPage();
    expect(await screen.findByText('No submitted work matches this view yet.')).toBeInTheDocument();
    expect(screen.queryByText('0%')).not.toBeInTheDocument();
  });

  it('localizes Arabic results and preserves score direction', async () => {
    localStorage.setItem('language', 'ar');
    renderPage();
    await screen.findByRole('heading', { name: 'بايثون' });
    const formatted = new Intl.NumberFormat('ar-EG-u-nu-latn', { style: 'percent' }).format(0.84);
    expect(screen.getByText(formatted).tagName).toBe('BDI');
    expect(screen.getByRole('heading', { name: 'النتائج والسجل' })).toBeInTheDocument();
  });

  it('requests subsequent result pages', async () => {
    const user = userEvent.setup();
    lmsApi.learningResults.mockResolvedValue({
      ...history,
      meta: { ...history.meta, lastPage: 2 },
    });
    renderPage();
    await screen.findByRole('heading', { name: 'Python exam' });
    await user.click(screen.getByRole('button', { name: 'Next page' }));
    await waitFor(() => expect(lmsApi.learningResults).toHaveBeenLastCalledWith({ page: 2 }));
  });
});
