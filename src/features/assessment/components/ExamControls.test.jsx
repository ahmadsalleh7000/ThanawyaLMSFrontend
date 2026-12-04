import { act, render, renderHook, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import AssessmentIntro from './AssessmentIntro';
import AssessmentResults from './AssessmentResults';
import AssessmentQuiz from './AssessmentQuiz';
import useExamPolicy, { hasAnswer } from '../model/useExamPolicy';

const assessment = {
  questions: [
    { id: 1, prompt: 'Choose', options: ['A', 'B'] },
    { id: 2, prompt: 'Next', options: ['C', 'D'] },
  ],
  duration: 10,
  passingScore: 70,
};
const text = {
  title: 'Exam',
  questions: 'Questions',
  start: 'Start exam',
  resume: 'Resume exam',
  retry: 'Try again',
  previous: 'Previous',
  next: 'Next question',
  submit: 'Submit exam',
  question: 'Question {current} of {total}',
  answered: '{count} answered',
  reviewAnswers: 'Answer review',
  weak: 'Topics to review',
  reviewHidden: 'Review disabled',
};
const exhausted = {
  maxAttempts: 1,
  attemptsUsed: 1,
  attemptsRemaining: 0,
  canAttempt: false,
  blockedReason: 'attempt_limit',
};

describe('advanced exam controls', () => {
  afterEach(() => vi.useRealTimers());

  it('shows remaining attempts and prevents starting an exhausted exam', () => {
    render(
      <AssessmentIntro
        assessment={assessment}
        course={{ titleEn: 'Course' }}
        language="en"
        text={text}
        policy={exhausted}
        onBegin={vi.fn()}
      />,
    );
    expect(screen.getByRole('button', { name: 'Start exam' })).toBeDisabled();
    expect(screen.getByText('You have used all available attempts.')).toBeVisible();
  });

  it('hides answer review and weak-topic claims when review is disabled', () => {
    render(
      <MemoryRouter>
        <AssessmentResults
          assessment={assessment}
          result={{
            passed: true,
            percent: 100,
            correct: 2,
            total: 2,
            weakTopics: [],
            reviewAllowed: false,
          }}
          answers={{}}
          language="en"
          text={text}
          courseId="course"
          policy={exhausted}
          onRetry={vi.fn()}
        />
      </MemoryRouter>,
    );
    expect(screen.getByText('Review disabled')).toBeVisible();
    expect(screen.queryByRole('heading', { name: 'Answer review' })).not.toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Topics to review' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Try again' })).toBeDisabled();
  });

  it('restricts question navigation and requires an answer before proceeding', () => {
    const props = {
      assessment: { ...assessment, allowQuestionNavigation: false, requireAllAnswers: true },
      question: assessment.questions[0],
      index: 0,
      answers: {},
      answeredCount: 0,
      secondsLeft: 120,
      language: 'en',
      text,
      optionText: (item, index) => item.options[index],
      onAnswer: vi.fn(),
      onIndexChange: vi.fn(),
      onConfirm: vi.fn(),
    };
    const view = render(<AssessmentQuiz {...props} />);
    expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled();
    expect(screen.getByRole('button', { name: '2' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Next question' })).toBeDisabled();
    view.rerender(<AssessmentQuiz {...props} answers={{ 1: 0 }} answeredCount={1} />);
    expect(screen.getByRole('button', { name: 'Next question' })).toBeEnabled();
    expect(hasAnswer([])).toBe(false);
    expect(hasAnswer('  ')).toBe(false);
    expect(hasAnswer(0)).toBe(true);
    view.rerender(
      <AssessmentQuiz {...props} index={1} question={assessment.questions[1]} secondsLeft={0} />,
    );
    expect(screen.getByRole('button', { name: 'Submit exam' })).toBeEnabled();
    view.rerender(<AssessmentQuiz {...props} secondsLeft={0} />);
    expect(screen.getByRole('button', { name: 'Submit exam' })).toBeEnabled();
  });

  it('reenables retry when its cooldown expires without a reload', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-10-23T12:00:00Z'));
    const policy = {
      ...exhausted,
      maxAttempts: 3,
      attemptsRemaining: 2,
      blockedReason: 'retry_delay',
      retryAvailableAt: '2026-10-23T12:00:02Z',
    };
    const { result } = renderHook(() => useExamPolicy(policy));
    expect(result.current.canAttempt).toBe(false);
    act(() => vi.advanceTimersByTime(2000));
    expect(result.current.canAttempt).toBe(true);
  });
});
