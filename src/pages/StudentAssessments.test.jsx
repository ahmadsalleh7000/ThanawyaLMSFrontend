import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import StudentAssessments from './StudentAssessments';
import { lmsApi } from '../shared/api/lmsApi';

const preferences = vi.hoisted(() => ({ language: 'en' }));
vi.mock('../i18n/LanguageContext', () => ({
  useLanguage: () => ({ language: preferences.language, t: (key) => key }),
}));
vi.mock('../shared/api/lmsApi', () => ({
  lmsApi: { studentAssessments: vi.fn(), studentAssessmentAttempts: vi.fn() },
}));

const exam = {
  key: 'exam-1',
  id: 1,
  type: 'exam',
  title: 'امتحان البرمجة',
  titleEn: 'Programming exam',
  course: { id: 'python-1', title: 'بايثون', titleEn: 'Python' },
  lesson: null,
  questionCount: 5,
  durationMinutes: 10,
  passingScore: 70,
  bestScore: 80,
  latestScore: 60,
  attemptsCount: 2,
  result: 'passed',
  canStart: false,
  blockedReason: 'attempt_limit',
  hasDraft: false,
  policy: {
    maxAttempts: 2,
    attemptsUsed: 2,
    attemptsRemaining: 0,
    canAttempt: false,
    blockedReason: 'attempt_limit',
  },
  url: '/course-assessment/python-1',
};
const quiz = {
  ...exam,
  key: 'quiz-2',
  id: 2,
  type: 'quiz',
  title: 'تدريب الدرس',
  titleEn: 'Lesson practice',
  bestScore: null,
  latestScore: null,
  attemptsCount: 0,
  result: 'not_started',
  canStart: true,
  blockedReason: null,
  url: '/course-player/python-1?lesson=lesson-1&tab=practice&solvePractice=2',
  policy: { maxAttempts: 3, attemptsUsed: 0, attemptsRemaining: 3, canAttempt: true },
};
const payload = {
  data: [quiz, exam],
  meta: {
    currentPage: 1,
    lastPage: 1,
    total: 2,
    summary: { available: 1, passed: 1, attempts: 2, averageBestScore: 80 },
    courses: [exam.course],
  },
};
const renderPage = (url = '/my-assessments') =>
  render(
    <MemoryRouter initialEntries={[url]}>
      <StudentAssessments />
    </MemoryRouter>,
  );

describe('student assessment hub', () => {
  beforeEach(() => {
    preferences.language = 'en';
    vi.clearAllMocks();
    lmsApi.studentAssessments.mockResolvedValue(payload);
    lmsApi.studentAssessmentAttempts.mockResolvedValue({
      data: [{ id: 1, score: 60, passed: false, submittedAt: '2026-10-23T12:00:00Z' }],
      meta: { currentPage: 1, lastPage: 1 },
    });
  });
  it('shows personal scores and retries and links to the selected lesson quiz', async () => {
    renderPage();
    await screen.findByRole('heading', { name: 'My exams & quizzes' });
    await screen.findByRole('heading', { name: 'Programming exam' });
    expect(screen.getByRole('link', { name: 'Start assessment' })).toHaveAttribute(
      'href',
      quiz.url,
    );
    expect(screen.getByRole('button', { name: 'Currently unavailable' })).toBeDisabled();
    expect(screen.getByText('You have used all available attempts.')).toBeVisible();
    expect(screen.getAllByText('80%').length).toBeGreaterThan(0);
    expect(lmsApi.studentAssessmentAttempts).not.toHaveBeenCalled();
    await userEvent.click(screen.getByText('Attempt history'));
    await screen.findByRole('columnheader', { name: 'Submitted' });
    expect(lmsApi.studentAssessmentAttempts).toHaveBeenCalledWith('exam', 1, { page: 1 });
  });
  it('sends filters and resets pagination when a filter changes', async () => {
    renderPage('/my-assessments?page=2');
    await screen.findByRole('heading', { name: 'Programming exam' });
    await userEvent.click(screen.getByRole('button', { name: 'Filters', exact: true }));
    await userEvent.selectOptions(screen.getByLabelText('Type', { exact: true }), 'quiz');
    await waitFor(() =>
      expect(lmsApi.studentAssessments).toHaveBeenLastCalledWith({ page: 1, type: 'quiz' }),
    );
    await userEvent.selectOptions(screen.getByLabelText('Status', { exact: true }), 'available');
    await waitFor(() =>
      expect(lmsApi.studentAssessments).toHaveBeenLastCalledWith({
        page: 1,
        type: 'quiz',
        availability: 'available',
      }),
    );
    await userEvent.type(screen.getByRole('searchbox'), 'Python');
    await userEvent.click(screen.getByRole('button', { name: 'Search', exact: true }));
    await waitFor(() =>
      expect(lmsApi.studentAssessments).toHaveBeenLastCalledWith({
        page: 1,
        type: 'quiz',
        availability: 'available',
        search: 'Python',
      }),
    );
  });
  it('filters quickly, resets pagination and removes individual filters', async () => {
    const user = userEvent.setup();
    renderPage('/my-assessments?page=2');
    await screen.findByRole('heading', { name: 'Programming exam' });
    const quickFilters = screen.getByRole('group', { name: 'Filter assessments by status' });
    await user.click(within(quickFilters).getByRole('button', { name: /Available now/ }));
    await waitFor(() =>
      expect(lmsApi.studentAssessments).toHaveBeenLastCalledWith({
        page: 1,
        availability: 'available',
      }),
    );
    expect(within(quickFilters).getByRole('button', { name: /Available now/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await user.click(screen.getByRole('button', { name: 'Remove filter: Available now' }));
    await waitFor(() => expect(lmsApi.studentAssessments).toHaveBeenLastCalledWith({ page: 1 }));
    await user.click(screen.getByRole('button', { name: 'Passed: 1' }));
    await waitFor(() =>
      expect(lmsApi.studentAssessments).toHaveBeenLastCalledWith({ page: 1, result: 'passed' }),
    );
  });
  it('keeps advanced filters optional and restores them from the URL', async () => {
    const user = userEvent.setup();
    renderPage('/my-assessments?type=quiz&course_id=python-1');
    await screen.findByRole('heading', { name: 'Programming exam' });
    const toggle = screen.getByRole('button', { name: /Filters/ });
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByLabelText('Type', { exact: true })).toHaveValue('quiz');
    await user.click(toggle);
    expect(screen.queryByLabelText('Type', { exact: true })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Remove filter: Lesson quiz' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Clear filters' }));
    await waitFor(() => expect(lmsApi.studentAssessments).toHaveBeenLastCalledWith({ page: 1 }));
  });
  it('shows a resume action for saved work and does not invent an unattempted grade', async () => {
    lmsApi.studentAssessments.mockResolvedValue({
      ...payload,
      data: [{ ...quiz, result: 'in_progress', hasDraft: true }],
      meta: { ...payload.meta, summary: { averageBestScore: null } },
    });
    renderPage();
    expect(await screen.findByRole('link', { name: 'Resume assessment' })).toHaveAttribute(
      'href',
      quiz.url,
    );
    expect(screen.getByText('Your answers are saved. Pick up where you left off.')).toBeVisible();
    expect(document.querySelector('.student-assessment-grade')).toBeNull();
    expect(lmsApi.studentAssessmentAttempts).not.toHaveBeenCalled();
  });
  it('uses an empty state without inventing a score', async () => {
    lmsApi.studentAssessments.mockResolvedValue({
      data: [],
      meta: { total: 0, summary: { averageBestScore: null } },
    });
    renderPage();
    expect(await screen.findByText('No assessments match this view.')).toBeVisible();
    expect(screen.queryByText('0%')).not.toBeInTheDocument();
  });
  it('localizes Arabic titles and grades', async () => {
    preferences.language = 'ar';
    renderPage();
    await screen.findByRole('heading', { name: 'امتحان البرمجة' });
    const score = new Intl.NumberFormat('ar-EG-u-nu-latn', {
      style: 'percent',
      maximumFractionDigits: 1,
    }).format(0.8);
    expect(screen.getAllByText(score).length).toBeGreaterThan(0);
    expect(screen.getByRole('link', { name: 'ابدأ التقييم' })).toHaveAttribute('href', quiz.url);
  });
});
