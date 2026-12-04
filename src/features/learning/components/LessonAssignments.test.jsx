import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { LanguageProvider } from '../../../i18n/LanguageContext';
import { lmsApi } from '../../../shared/api/lmsApi';
import LessonAssignments from './LessonAssignments';

vi.mock('../../../shared/api/lmsApi', () => ({
  lmsApi: { assignment: vi.fn(), submitAssignment: vi.fn(), assignmentFile: vi.fn() },
}));
const assignment = {
  id: 42,
  title: 'مهمة',
  titleEn: 'Build a loop',
  descriptionEn: 'Write a loop.',
  status: 'ready',
  canSubmit: true,
  submission: null,
};
function renderAssignments(items = [assignment]) {
  return render(
    <LanguageProvider>
      <LessonAssignments assignments={items} courseId="programming" lessonId="intro-loops" />
    </LanguageProvider>,
  );
}

describe('Lesson assignments', () => {
  beforeEach(() => {
    localStorage.setItem('language', 'en');
    vi.clearAllMocks();
    lmsApi.assignment.mockResolvedValue(assignment);
  });

  it('loads current work and submits with the lesson slug, then shows confirmation', async () => {
    const user = userEvent.setup();
    lmsApi.submitAssignment.mockResolvedValue({
      ...assignment,
      status: 'submitted',
      submission: { body: 'for loop', submittedAt: '2026-10-23T10:00:00Z' },
    });
    renderAssignments();
    await user.click(screen.getByRole('button', { name: 'View assignment' }));
    await user.type(await screen.findByLabelText('Your answer'), 'for loop');
    await user.click(screen.getByRole('button', { name: 'Submit work' }));
    await waitFor(() =>
      expect(lmsApi.submitAssignment).toHaveBeenCalledWith('programming', 'intro-loops', 42, {
        body: 'for loop',
      }),
    );
    expect(lmsApi.assignment).toHaveBeenCalledWith('programming', 'intro-loops', 42);
    expect(await screen.findByRole('status')).toHaveTextContent('Your work was submitted.');
    expect(screen.getByText('Submitted', { exact: true })).toBeInTheDocument();
  });

  it('shows a zero grade and feedback and prevents editing graded work', async () => {
    const user = userEvent.setup();
    const graded = {
      ...assignment,
      status: 'graded',
      canSubmit: false,
      submission: {
        score: 0,
        feedback: 'Explain the loop.',
        body: 'My work',
        submittedAt: '2026-10-23T10:00:00Z',
      },
    };
    lmsApi.assignment.mockResolvedValue(graded);
    renderAssignments([graded]);
    expect(screen.getByText('0%')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'View assignment' }));
    expect(await screen.findByText('Explain the loop.')).toBeInTheDocument();
    expect(screen.getByText('My work')).toBeInTheDocument();
    expect(screen.queryByLabelText('Your answer')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Submit work' })).not.toBeInTheDocument();
  });

  it('prefills returned work and retains an existing attachment when resubmitting text', async () => {
    const user = userEvent.setup();
    const returned = {
      ...assignment,
      status: 'returned',
      submission: {
        body: 'Old work',
        fileName: 'work.pdf',
        feedback: 'Add an example.',
        submittedAt: '2026-10-23T10:00:00Z',
      },
    };
    lmsApi.assignment.mockResolvedValue(returned);
    lmsApi.submitAssignment.mockResolvedValue({
      ...returned,
      status: 'resubmitted',
      submission: { ...returned.submission, body: 'Revised work', feedback: null },
    });
    renderAssignments([returned]);
    await user.click(screen.getByRole('button', { name: 'View assignment' }));
    const answer = await screen.findByLabelText('Your answer');
    expect(answer).toHaveValue('Old work');
    await user.clear(answer);
    await user.type(answer, 'Revised work');
    await user.click(screen.getByRole('button', { name: 'Resubmit work' }));
    await waitFor(() =>
      expect(lmsApi.submitAssignment).toHaveBeenCalledWith('programming', 'intro-loops', 42, {
        body: 'Revised work',
      }),
    );
    expect(await screen.findByText('Resubmitted', { exact: true })).toBeInTheDocument();
  });

  it('validates empty answers and upload size and preserves work after a failed request', async () => {
    const user = userEvent.setup();
    renderAssignments();
    await user.click(screen.getByRole('button', { name: 'View assignment' }));
    await user.click(await screen.findByRole('button', { name: 'Submit work' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Write an answer or attach a file.');
    await user.upload(
      screen.getByLabelText('Attach a file'),
      new globalThis.File([new Uint8Array(10 * 1024 * 1024 + 1)], 'big.pdf', {
        type: 'application/pdf',
      }),
    );
    await user.click(screen.getByRole('button', { name: 'Submit work' }));
    expect(screen.getByRole('alert')).toHaveTextContent('up to 10 MB');
    expect(lmsApi.submitAssignment).not.toHaveBeenCalled();
    await user.upload(screen.getByLabelText('Attach a file'), []);
    await user.type(screen.getByLabelText('Your answer'), 'Keep my draft');
    lmsApi.submitAssignment.mockRejectedValue({
      response: { status: 422, data: { message: 'Please retry.' } },
    });
    await user.click(screen.getByRole('button', { name: 'Submit work' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Please retry.');
    expect(screen.getByLabelText('Your answer')).toHaveValue('Keep my draft');
  });

  it('renders Arabic status labels and teacher feedback', async () => {
    localStorage.setItem('language', 'ar');
    const returned = {
      ...assignment,
      status: 'returned',
      submission: { feedback: 'أضف مثالًا', body: 'إجابتي', submittedAt: '2026-10-23T10:00:00Z' },
    };
    lmsApi.assignment.mockResolvedValue(returned);
    renderAssignments([returned]);
    await userEvent.click(screen.getByRole('button', { name: 'عرض المهمة' }));
    expect(await screen.findByText('أضف مثالًا')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'إعادة إرسال الحل' })).toBeInTheDocument();
  });
});
