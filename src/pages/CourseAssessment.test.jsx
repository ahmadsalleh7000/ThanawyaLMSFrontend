import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import CourseAssessment from './CourseAssessment';
import { lmsApi } from '../shared/api/lmsApi';

vi.mock('../features/auth', () => ({ useAuth: () => ({ user: { id: 101 } }) }));

vi.mock('../features/catalog', () => ({
  useCatalog: () => ({ getCourseById: () => ({ id: 'course', titleEn: 'Course' }) }),
}));
vi.mock('../i18n/LanguageContext', () => ({
  useLanguage: () => ({ language: 'en', t: (key) => key }),
}));
vi.mock('../shared/api/repository', () => ({ isDemoMode: false }));
vi.mock('../shared/api/lmsApi', () => ({
  lmsApi: {
    lessonPractice: vi.fn(),
    startLessonPractice: vi.fn(),
    saveLessonPracticeDraft: vi.fn(),
    submitLessonPractice: vi.fn(),
  },
}));

const context = { courseId: 'course', lessonId: 'intro', trainingId: 77 };
const questions = [
  { id: 1, type: 'multiple_select', prompt: 'Select two', options: ['A', 'B', 'C'] },
  { id: 2, type: 'short_answer', prompt: 'Name the language', options: [] },
];
const fixture = () => ({
  id: 77,
  titleEn: 'Lesson quiz',
  duration: 5,
  passingScore: 70,
  allowQuestionNavigation: true,
  requireAllAnswers: true,
  questions,
  policy: { canAttempt: true, attemptsRemaining: 2, attemptsUsed: 0, maxAttempts: 2 },
  draft: {
    id: 42,
    answers: { 1: [0, 2] },
    currentIndex: 1,
    startedAt: new Date().toISOString(),
    expiresAt: new Date(Date.now() + 300000).toISOString(),
  },
});
const renderQuiz = () =>
  render(
    <MemoryRouter>
      <CourseAssessment practiceContext={context} />
    </MemoryRouter>,
  );

describe('lesson assessment workspace', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    window.scrollTo = vi.fn();
    const quiz = fixture();
    lmsApi.lessonPractice.mockResolvedValue(quiz);
    lmsApi.startLessonPractice.mockResolvedValue(quiz.draft);
    lmsApi.saveLessonPracticeDraft.mockImplementation(
      async (_course, _lesson, _training, values) => ({
        ...quiz.draft,
        answers: values.answers,
        currentIndex: values.current_index,
      }),
    );
    lmsApi.submitLessonPractice.mockResolvedValue({
      result: {
        score: 100,
        passed: true,
        correct: 2,
        total: 2,
        answers: { 1: [0, 2], 2: 'Python' },
        reviewAllowed: false,
        policy: { ...quiz.policy, attemptsRemaining: 1, attemptsUsed: 1 },
      },
    });
  });

  it('recovers an answer whose server save failed after the component is reopened', async () => {
    const user = userEvent.setup();
    lmsApi.saveLessonPracticeDraft.mockRejectedValue(new Error('Offline'));
    const first = renderQuiz();
    await user.click(await screen.findByRole('button', { name: 'Resume quiz' }));
    await user.type(
      await screen.findByRole('textbox', { name: 'Your answer' }),
      'Recovered Python',
    );
    await screen.findByText('Answers are not synced. Retry before the deadline.');
    first.unmount();
    renderQuiz();
    await user.click(await screen.findByRole('button', { name: 'Resume quiz' }));
    expect(await screen.findByRole('textbox', { name: 'Your answer' })).toHaveValue(
      'Recovered Python',
    );
  });

  it('saves a typed answer once after a pause, not once per keystroke', async () => {
    const user = userEvent.setup({ delay: 300 });
    renderQuiz();
    await user.click(await screen.findByRole('button', { name: 'Resume quiz' }));
    await waitFor(() => expect(lmsApi.saveLessonPracticeDraft).toHaveBeenCalled(), {
      timeout: 2000,
    });
    lmsApi.saveLessonPracticeDraft.mockClear();
    await user.type(screen.getByRole('textbox'), 'Pyth');
    await waitFor(() => expect(lmsApi.saveLessonPracticeDraft).toHaveBeenCalled(), {
      timeout: 2000,
    });
    expect(lmsApi.saveLessonPracticeDraft).toHaveBeenCalledTimes(1);
    expect(lmsApi.saveLessonPracticeDraft.mock.calls[0][3].answers[2]).toBe('Pyth');
  });

  it('resumes server answers and position, autosaves text, and submits the same attempt', async () => {
    const user = userEvent.setup();
    renderQuiz();
    await user.click(await screen.findByRole('button', { name: 'Resume quiz' }));
    expect(screen.getByText('Question 2 of 2')).toBeVisible();
    await user.type(screen.getByRole('textbox'), 'Python');
    await waitFor(
      () =>
        expect(lmsApi.saveLessonPracticeDraft).toHaveBeenCalledWith('course', 'intro', 77, {
          answers: { 1: [0, 2], 2: 'Python' },
          current_index: 1,
          draft_id: 42,
        }),
      { timeout: 2000 },
    );
    await user.click(screen.getByRole('button', { name: 'Previous' }));
    expect(screen.getByRole('checkbox', { name: /A/ })).toBeChecked();
    expect(screen.getByRole('checkbox', { name: /C/ })).toBeChecked();
    await user.click(screen.getByRole('button', { name: 'Next question' }));
    await user.click(screen.getByRole('button', { name: 'Submit assessment' }));
    await user.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: 'Submit now' }),
    );
    expect(lmsApi.submitLessonPractice).toHaveBeenCalledWith(
      'course',
      'intro',
      77,
      { 1: [0, 2], 2: 'Python' },
      42,
    );
    expect(await screen.findByRole('heading', { name: 'You passed' })).toBeVisible();
    expect(screen.queryByRole('heading', { name: 'Answer review' })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Return to course' })).toHaveAttribute(
      'href',
      '/course-player/course?lesson=intro&tab=practice',
    );
  });

  it('finalizes an expired resumed quiz even when required answers are missing', async () => {
    const quiz = fixture();
    quiz.draft.expiresAt = new Date(Date.now() - 1000).toISOString();
    lmsApi.lessonPractice.mockResolvedValue(quiz);
    lmsApi.startLessonPractice.mockResolvedValue(quiz.draft);
    renderQuiz();
    await userEvent.click(await screen.findByRole('button', { name: 'Resume quiz' }));
    expect(await screen.findByRole('heading', { name: 'You passed' })).toBeVisible();
    expect(lmsApi.submitLessonPractice).toHaveBeenCalledTimes(1);
    expect(lmsApi.saveLessonPracticeDraft).not.toHaveBeenCalled();
  });

  it('counts down from the server time left even when the phone clock is an hour ahead', async () => {
    const quiz = fixture();
    // By the phone's clock the deadline passed; the server says ten minutes remain.
    quiz.draft.expiresAt = new Date(Date.now() - 3600000).toISOString();
    quiz.draft.secondsLeft = 600;
    lmsApi.lessonPractice.mockResolvedValue(quiz);
    lmsApi.startLessonPractice.mockResolvedValue(quiz.draft);
    renderQuiz();
    await userEvent.click(await screen.findByRole('button', { name: 'Resume quiz' }));
    expect(await screen.findByText('Question 2 of 2')).toBeVisible();
    expect(lmsApi.submitLessonPractice).not.toHaveBeenCalled();
    expect(screen.getByText(/(10:00|9:5\d)/)).toBeVisible();
  });

  it('reports failed autosave without claiming the draft is saved', async () => {
    lmsApi.saveLessonPracticeDraft.mockRejectedValue(new Error('Network unavailable'));
    renderQuiz();
    await userEvent.click(await screen.findByRole('button', { name: 'Resume quiz' }));
    expect(
      await screen.findByText('Answers are not synced. Retry before the deadline.'),
    ).toBeVisible();
    expect(screen.queryByText('Draft synced securely.')).not.toBeInTheDocument();
    expect(screen.getByRole('alert')).toBeVisible();
  });
});
