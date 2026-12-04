import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { LanguageProvider } from '../../../i18n/LanguageContext';
import { lmsApi } from '../../../shared/api/lmsApi';
import TeacherAssignments from './TeacherAssignments';

vi.mock('../../../shared/api/lmsApi', () => ({
  lmsApi: {
    teacherAssignments: vi.fn(),
    teacherCreateAssignment: vi.fn(),
    teacherUpdateAssignment: vi.fn(),
    teacherAssignmentSubmissionPage: vi.fn(),
    teacherGradeAssignmentSubmission: vi.fn(),
    teacherReturnAssignmentSubmission: vi.fn(),
    teacherAssignmentFile: vi.fn(),
  },
}));
const course = {
  id: 'programming',
  lessons: [{ slug: 'intro', title: 'مقدمة', titleEn: 'Introduction' }],
};
const assignment = {
  id: 4,
  title: 'مهمة',
  titleEn: 'Loop task',
  isPublished: false,
  position: 2,
  lesson: course.lessons[0],
  submissionsCount: 1,
};
const submission = {
  id: 9,
  student: { name: 'Student One', email: 'student@example.test' },
  body: 'My answer',
  status: 'submitted',
  score: null,
  feedback: null,
  submittedAt: '2026-10-23T10:00:00Z',
  reviewVersion: 'version-1',
};
function setup() {
  const onReviewed = vi.fn();
  render(
    <LanguageProvider>
      <TeacherAssignments course={course} onReviewed={onReviewed} />
    </LanguageProvider>,
  );
  return onReviewed;
}

describe('Teacher assignment management', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.setItem('language', 'en');
    lmsApi.teacherAssignments.mockResolvedValue({
      data: [assignment],
      current_page: 1,
      last_page: 1,
    });
    lmsApi.teacherAssignmentSubmissionPage.mockResolvedValue({
      data: [submission],
      current_page: 1,
      last_page: 1,
    });
    lmsApi.teacherCreateAssignment.mockResolvedValue({ id: 5 });
    lmsApi.teacherUpdateAssignment.mockResolvedValue(assignment);
  });

  it('creates a published assignment for the selected lesson', async () => {
    const user = userEvent.setup();
    setup();
    await screen.findByRole('heading', { name: 'Loop task' });
    await user.click(screen.getByRole('button', { name: 'Create assignment' }));
    await user.type(screen.getByLabelText('Arabic title'), 'مهمة جديدة');
    await user.type(screen.getByLabelText('English title'), 'New task');
    await user.click(screen.getByLabelText('Publish for students'));
    await user.click(screen.getByRole('button', { name: 'Save assignment' }));
    await waitFor(() =>
      expect(lmsApi.teacherCreateAssignment).toHaveBeenCalledWith(
        'programming',
        'intro',
        expect.objectContaining({
          title: 'مهمة جديدة',
          title_en: 'New task',
          is_published: true,
          due_at: null,
          position: 1,
        }),
      ),
    );
    expect(await screen.findByText('Assignment saved.')).toBeInTheDocument();
  });

  it('edits existing assignments without moving their lesson', async () => {
    const user = userEvent.setup();
    setup();
    await user.click(await screen.findByRole('button', { name: 'Edit', exact: true }));
    expect(screen.getByLabelText('Lesson')).toBeDisabled();
    expect(screen.getByLabelText('Position')).toHaveValue(2);
    await user.clear(screen.getByLabelText('English title'));
    await user.type(screen.getByLabelText('English title'), 'Updated task');
    await user.click(screen.getByRole('button', { name: 'Save assignment' }));
    await waitFor(() =>
      expect(lmsApi.teacherUpdateAssignment).toHaveBeenCalledWith(
        'programming',
        4,
        expect.objectContaining({ title_en: 'Updated task' }),
      ),
    );
  });

  it('grades work, sends revision feedback, and refreshes the course gradebook', async () => {
    const user = userEvent.setup();
    const onReviewed = setup();
    lmsApi.teacherGradeAssignmentSubmission.mockResolvedValue({
      ...submission,
      status: 'graded',
      score: 0,
      reviewVersion: 'version-2',
    });
    lmsApi.teacherReturnAssignmentSubmission.mockResolvedValue({
      ...submission,
      status: 'returned',
      feedback: 'Explain the answer.',
      reviewVersion: 'version-3',
    });
    await user.click(await screen.findByRole('button', { name: 'Review submissions' }));
    await screen.findByText('Student One');
    await user.type(screen.getByLabelText('Grade (0–100)'), '0');
    await user.click(screen.getByRole('button', { name: 'Save grade' }));
    await waitFor(() =>
      expect(lmsApi.teacherGradeAssignmentSubmission).toHaveBeenCalledWith(
        'programming',
        9,
        expect.objectContaining({ score: 0, review_version: 'version-1' }),
      ),
    );
    await screen.findByText('Graded', { selector: 'span' });
    await user.type(screen.getByLabelText('Feedback'), 'Explain the answer.');
    await user.click(screen.getByRole('button', { name: 'Return for revision' }));
    await waitFor(() =>
      expect(lmsApi.teacherReturnAssignmentSubmission).toHaveBeenCalledWith(
        'programming',
        9,
        expect.objectContaining({ feedback: 'Explain the answer.', review_version: 'version-2' }),
      ),
    );
    expect(onReviewed).toHaveBeenCalledTimes(2);
  });

  it('loads later assignment pages and filters submissions without losing course scope', async () => {
    const user = userEvent.setup();
    lmsApi.teacherAssignments.mockResolvedValueOnce({
      data: [assignment],
      current_page: 1,
      last_page: 2,
    });
    setup();
    const pagination = await screen.findByRole('navigation', { name: 'Lesson assignments' });
    await user.click(within(pagination).getByRole('button', { name: 'Next' }));
    await waitFor(() =>
      expect(lmsApi.teacherAssignments).toHaveBeenCalledWith('programming', { page: 2 }),
    );
    await user.click(await screen.findByRole('button', { name: 'Review submissions' }));
    await screen.findByText('Student One');
    await user.selectOptions(screen.getByLabelText('All statuses'), 'returned');
    await waitFor(() =>
      expect(lmsApi.teacherAssignmentSubmissionPage).toHaveBeenCalledWith('programming', {
        assignment_id: 4,
        status: 'returned',
        page: 1,
      }),
    );
  });

  it('requires revision feedback and displays server errors without clearing the review draft', async () => {
    const user = userEvent.setup();
    setup();
    lmsApi.teacherReturnAssignmentSubmission.mockRejectedValue({
      response: { status: 422, data: { message: 'This submission has changed.' } },
    });
    await user.click(await screen.findByRole('button', { name: 'Review submissions' }));
    await screen.findByText('Student One');
    await user.click(screen.getByRole('button', { name: 'Return for revision' }));
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Explain what the student needs to revise.',
    );
    expect(lmsApi.teacherReturnAssignmentSubmission).not.toHaveBeenCalled();
    await user.type(screen.getByLabelText('Feedback'), 'Try again.');
    await user.click(screen.getByRole('button', { name: 'Return for revision' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('This submission has changed.');
    expect(screen.getByLabelText('Feedback')).toHaveValue('Try again.');
  });
});
