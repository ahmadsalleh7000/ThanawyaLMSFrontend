import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import AssessmentHistory from './AssessmentHistory';
import { lmsApi } from '../shared/api/lmsApi';

const preferences = vi.hoisted(() => ({ language: 'en' }));

vi.mock('../i18n/LanguageContext', () => ({
  useLanguage: () => ({ language: preferences.language, t: (key) => key }),
}));
vi.mock('../shared/api/lmsApi', () => ({
  lmsApi: { assessmentHistory: vi.fn() },
}));

const history = {
  data: [
    {
      id: 12,
      course: { id: 'python-1', titleAr: 'بايثون', titleEn: 'Python Foundations' },
      score: 84,
      passingScore: 70,
      passed: true,
      submittedAt: '2026-09-05T10:00:00Z',
    },
  ],
  meta: {
    currentPage: 1,
    lastPage: 1,
    summary: { attempts: 1, passed: 1, averageScore: 84, bestScore: 84 },
  },
};

function renderPage() {
  return render(
    <MemoryRouter>
      <AssessmentHistory />
    </MemoryRouter>,
  );
}

describe('assessment history page', () => {
  beforeEach(() => {
    preferences.language = 'en';
    vi.clearAllMocks();
    lmsApi.assessmentHistory.mockResolvedValue(history);
  });

  it('renders server-authoritative summary and safe attempt details', async () => {
    renderPage();

    expect(await screen.findByRole('heading', { name: 'Assessment history' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Python Foundations' })).toBeInTheDocument();
    expect(screen.getAllByText('84%').length).toBeGreaterThan(0);
    expect(screen.getByText('Passing score')).toBeInTheDocument();
    expect(screen.queryByText(/correct answer/i)).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /view course progress/i })).toHaveAttribute(
      'href',
      '/student-progress/python-1',
    );
  });

  it('requests failed attempts when the learner changes the result filter', async () => {
    const user = userEvent.setup();
    renderPage();
    await screen.findByRole('heading', { name: 'Assessment history' });

    await user.click(screen.getByRole('button', { name: 'Needs review' }));

    await waitFor(() =>
      expect(lmsApi.assessmentHistory).toHaveBeenLastCalledWith({
        page: 1,
        result: 'needs_review',
      }),
    );
  });

  it('shows an empty state without fabricating results', async () => {
    lmsApi.assessmentHistory.mockResolvedValue({
      data: [],
      meta: { currentPage: 1, lastPage: 1, summary: {} },
    });
    renderPage();

    expect(
      await screen.findByText('No assessment attempts match this view yet.'),
    ).toBeInTheDocument();
  });

  it('localizes Arabic scores and isolates their text direction', async () => {
    preferences.language = 'ar';
    renderPage();
    await screen.findByRole('heading', { name: 'بايثون' });
    const score = new Intl.NumberFormat('ar-EG', { style: 'percent' }).format(0.84);
    expect(screen.getAllByText(score).length).toBeGreaterThan(0);
    expect(document.querySelector('.assessment-history-score bdi')).toHaveTextContent(score);
    expect(screen.queryByText('84%')).not.toBeInTheDocument();
  });

  it('requests the next page from the server paginator', async () => {
    const user = userEvent.setup();
    lmsApi.assessmentHistory.mockResolvedValue({
      ...history,
      meta: { ...history.meta, lastPage: 2 },
    });
    renderPage();
    await screen.findByRole('heading', { name: 'Assessment history' });

    await user.click(screen.getByRole('button', { name: 'Next page' }));

    await waitFor(() => expect(lmsApi.assessmentHistory).toHaveBeenLastCalledWith({ page: 2 }));
  });
});
