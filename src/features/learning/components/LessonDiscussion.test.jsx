import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import LessonDiscussion from './LessonDiscussion';
import { lmsApi } from '../../../shared/api/lmsApi';

const toastSuccess = vi.fn();

vi.mock('../../../i18n/LanguageContext', () => ({
  useLanguage: () => ({ language: 'en' }),
}));

vi.mock('../../auth', () => ({
  useAuth: () => ({ user: { id: 2, name: 'Maya Student', role: 'student' } }),
}));

vi.mock('sonner', () => ({ toast: { success: (...args) => toastSuccess(...args) } }));

vi.mock('../../../shared/api/lmsApi', () => ({
  lmsApi: {
    lessonComments: vi.fn(),
    createLessonComment: vi.fn(),
    replyToLessonComment: vi.fn(),
    updateLessonComment: vi.fn(),
    deleteLessonComment: vi.fn(),
  },
}));

const comment = (overrides = {}) => ({
  id: 10,
  content: 'How should I practice this lesson?',
  author: { id: 2, name: 'Maya Student', role: 'student' },
  createdAt: new Date().toISOString(),
  edited: false,
  canEdit: true,
  canDelete: true,
  canReply: true,
  replies: [],
  ...overrides,
});

const response = (data = [], overrides = {}) => ({
  data,
  meta: {
    currentPage: 1,
    lastPage: 1,
    total: data.length,
    commentCount: data.reduce((total, item) => total + 1 + (item.replies?.length || 0), 0),
    commentsEnabled: true,
    ...overrides,
  },
});

describe('lesson discussion', () => {
  beforeEach(() => vi.clearAllMocks());

  it('does not repeat a comment that moved to the next page', async () => {
    const third = comment({ id: 3, content: 'Third question' });
    const second = comment({ id: 2, content: 'Second question' });
    const first = comment({ id: 1, content: 'First question' });
    lmsApi.lessonComments
      .mockResolvedValueOnce(response([third, second], { lastPage: 2 }))
      // A new comment was posted meanwhile, so page 2 starts with the one already shown.
      .mockResolvedValueOnce(response([second, first], { currentPage: 2, lastPage: 2 }));
    render(<LessonDiscussion courseId="course-1" lessonId="lesson-1" lessonTitle="Variables" />);
    fireEvent.click(await screen.findByRole('button', { name: 'Load more' }));

    expect(await screen.findByText('First question')).toBeInTheDocument();
    expect(screen.getAllByText('Second question')).toHaveLength(1);
  });

  it('shows a scoped loading state and a useful empty state', async () => {
    let resolveComments;
    lmsApi.lessonComments.mockReturnValue(
      new Promise((resolve) => {
        resolveComments = resolve;
      }),
    );
    render(<LessonDiscussion courseId="course-1" lessonId="lesson-1" lessonTitle="Variables" />);
    expect(screen.getByRole('status', { name: 'Loading comments…' })).toBeInTheDocument();
    resolveComments(response());
    expect(await screen.findByText('No comments yet')).toBeInTheDocument();
    expect(screen.getByText('Be the first to start this lesson discussion.')).toBeInTheDocument();
  });

  it('posts server-confirmed plain text and preserves a failed draft', async () => {
    const user = userEvent.setup();
    lmsApi.lessonComments.mockResolvedValue(response());
    lmsApi.createLessonComment
      .mockRejectedValueOnce({ response: { status: 500 } })
      .mockResolvedValueOnce(comment({ id: 11, content: '<script>alert(1)</script>' }));
    render(<LessonDiscussion courseId="course-1" lessonId="lesson-1" lessonTitle="Variables" />);
    const composer = await screen.findByLabelText('Write a comment or ask a question…');
    expect(composer.closest('form')).not.toHaveClass('is-expanded');
    await user.click(composer);
    expect(composer.closest('form')).toHaveClass('is-expanded');
    await user.type(composer, '<script>alert(1)</script>');
    await user.click(screen.getByRole('button', { name: 'Post comment' }));
    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect(composer).toHaveValue('<script>alert(1)</script>');
    await user.click(screen.getByRole('button', { name: 'Post comment' }));
    expect(await screen.findByText('<script>alert(1)</script>')).toBeInTheDocument();
    expect(document.querySelector('script')).toBeNull();
    expect(composer).toHaveValue('');
    expect(composer.closest('form')).not.toHaveClass('is-expanded');
    expect(toastSuccess).toHaveBeenCalledWith('Your comment was posted.', { duration: 3000 });
  });

  it('supports owner edit, one-level reply, and confirmed deletion', async () => {
    const user = userEvent.setup();
    lmsApi.lessonComments.mockResolvedValue(response([comment()]));
    lmsApi.updateLessonComment.mockResolvedValue(
      comment({ content: 'Updated question', edited: true }),
    );
    lmsApi.replyToLessonComment.mockResolvedValue(
      comment({ id: 12, content: 'A useful reply', canReply: false }),
    );
    lmsApi.deleteLessonComment.mockResolvedValue({});
    render(<LessonDiscussion courseId="course-1" lessonId="lesson-1" lessonTitle="Variables" />);
    await screen.findByText('How should I practice this lesson?');

    await user.click(screen.getByRole('button', { name: 'Comment options' }));
    await user.click(screen.getByRole('menuitem', { name: 'Edit' }));
    const editBox = screen.getByLabelText('Edit');
    await user.clear(editBox);
    await user.type(editBox, 'Updated question');
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(await screen.findByText('Updated question')).toBeInTheDocument();
    expect(screen.getByText('Edited')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Reply' }));
    await user.type(screen.getByLabelText('Reply'), 'A useful reply');
    await user.click(screen.getAllByRole('button', { name: 'Reply' }).at(-1));
    expect(await screen.findByText('A useful reply')).toBeInTheDocument();

    await user.click(screen.getAllByRole('button', { name: 'Comment options' })[0]);
    await user.click(screen.getByRole('menuitem', { name: 'Delete' }));
    expect(screen.getByRole('group', { name: 'Delete this comment?' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Yes, delete' }));
    await waitFor(() => expect(screen.queryByText('Updated question')).not.toBeInTheDocument());
  });

  it('collapses and reveals longer reply threads', async () => {
    const user = userEvent.setup();
    lmsApi.lessonComments.mockResolvedValue(
      response([
        comment({
          replies: [
            comment({ id: 21, content: 'First answer', canEdit: false, canDelete: false }),
            comment({ id: 22, content: 'Second answer', canEdit: false, canDelete: false }),
          ],
        }),
      ]),
    );
    render(<LessonDiscussion courseId="course-1" lessonId="lesson-1" />);
    expect(await screen.findByRole('button', { name: 'Show 2 replies' })).toBeInTheDocument();
    expect(screen.queryByText('First answer')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Show 2 replies' }));
    expect(screen.getByText('First answer')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Hide replies' }));
    expect(screen.queryByText('First answer')).not.toBeInTheDocument();
  });

  it('identifies staff replies and blocks composing when comments are disabled', async () => {
    lmsApi.lessonComments.mockResolvedValue(
      response(
        [
          comment({
            canReply: false,
            replies: [
              comment({
                id: 20,
                author: { id: 1, name: 'Ahmed Admin', role: 'admin' },
                canEdit: false,
              }),
            ],
          }),
        ],
        { commentsEnabled: false },
      ),
    );
    render(<LessonDiscussion courseId="course-1" lessonId="lesson-1" lessonTitle="Variables" />);
    expect(await screen.findByText('LMS team')).toBeInTheDocument();
    expect(screen.getByText(/paused new comments/)).toBeInTheDocument();
    expect(screen.queryByLabelText('Write a comment or ask a question…')).not.toBeInTheDocument();
  });

  it('keeps submit disabled for an invalid one-character comment', async () => {
    lmsApi.lessonComments.mockResolvedValue(response());
    render(<LessonDiscussion courseId="course-1" lessonId="lesson-1" />);
    const composer = await screen.findByLabelText('Write a comment or ask a question…');
    fireEvent.change(composer, { target: { value: 'a' } });
    expect(screen.getByRole('button', { name: 'Post comment' })).toBeDisabled();
  });
});
