import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { LanguageProvider } from '../i18n/LanguageContext';
import { lmsApi } from '../shared/api/lmsApi';
import TeacherCourseWorkspace from './TeacherCourseWorkspace';
import TeacherDashboard from './TeacherDashboard';

vi.mock('../shared/api/lmsApi', () => ({
  lmsApi: {
    teacherCourses: vi.fn(),
    teacherCourse: vi.fn(),
    teacherQuestions: vi.fn(),
    teacherCourseOutcomes: vi.fn(),
    teacherCourseAnalytics: vi.fn(),
    teacherCourseGradebook: vi.fn(),
    teacherCourseGradebookExport: vi.fn(),
    teacherReviewAssessmentAttempt: vi.fn(),
    teacherAssignments: vi.fn(),
    teacherAssignmentSubmissions: vi.fn(),
    teacherGradeAssignmentSubmission: vi.fn(),
    teacherReplyToQuestion: vi.fn(),
    teacherEscalateToGuardians: vi.fn(),
  },
}));

const course = {
  id: 'math-1',
  title: 'الرياضيات',
  titleEn: 'Mathematics',
  summary: 'Course summary',
  summaryEn: 'Course summary',
  isPublished: true,
  units: [],
  lessons: [{ id: 1, slug: 'lesson-1', title: 'الدرس الأول', titleEn: 'First lesson', status: 'published', commentsEnabled: true }],
};

const renderWithLanguage = (children, route = '/') =>
  render(
    <MemoryRouter initialEntries={[route]}>
      <LanguageProvider>{children}</LanguageProvider>
    </MemoryRouter>,
  );

describe('Teacher workspace', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    lmsApi.teacherCourses.mockResolvedValue([{ assignmentId: 1, courseId: 'math-1', title: 'الرياضيات', titleEn: 'Mathematics', isPublished: true, lessonCount: 1 }]);
    lmsApi.teacherCourse.mockResolvedValue(course);
    lmsApi.teacherQuestions.mockResolvedValue([]);
    lmsApi.teacherCourseOutcomes.mockResolvedValue({ summary: { learners: 0, attempts: 0, passRate: 0, atRisk: 0 }, learners: [] });
    lmsApi.teacherCourseAnalytics.mockResolvedValue({ questions: [] });
    lmsApi.teacherCourseGradebook.mockResolvedValue({ rows: [] });
    lmsApi.teacherAssignmentSubmissions.mockResolvedValue([]);
    lmsApi.teacherAssignments.mockResolvedValue({ data: [], current_page: 1, last_page: 1 });
  });

  it('shows assigned courses and links to the scoped workspace', async () => {
    renderWithLanguage(<TeacherDashboard />);
    expect(await screen.findByRole('heading', { name: 'Your assigned courses' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Open course' })).toHaveAttribute('href', '/teacher/courses/math-1');
  });

  it('renders outcomes and submits guardian escalation for an attention-needed learner', async () => {
    const user = userEvent.setup();
    lmsApi.teacherCourseOutcomes.mockResolvedValue({
      summary: { learners: 1, attempts: 1, passRate: 0, atRisk: 1 },
      learners: [{ id: 9, name: 'Learner One', score: 40, passed: false, status: 'needs_attention' }],
    });
    lmsApi.teacherEscalateToGuardians.mockResolvedValue({ caseId: 1 });
    render(
      <MemoryRouter initialEntries={['/teacher/courses/math-1']}>
        <LanguageProvider>
          <Routes><Route path="/teacher/courses/:id" element={<TeacherCourseWorkspace />} /></Routes>
        </LanguageProvider>
      </MemoryRouter>,
    );
    expect(await screen.findByText('Learner One')).toBeInTheDocument();
    await user.type(screen.getByPlaceholderText('Explain what the guardian should follow up on...'), 'Please review the recent assessment result.');
    await user.click(screen.getByRole('button', { name: 'Notify linked guardians' }));
    await waitFor(() => expect(lmsApi.teacherEscalateToGuardians).toHaveBeenCalledWith('math-1', 9, 'Please review the recent assessment result.'));
    expect(await screen.findByRole('status')).toHaveTextContent('Linked guardians were notified.');
  });
});
