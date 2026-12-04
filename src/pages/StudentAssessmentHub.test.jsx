import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { beforeEach, expect, it, vi } from 'vitest';
import { LanguageProvider } from '../i18n/LanguageContext';
import { lmsApi } from '../shared/api/lmsApi';
import StudentAssessmentHub, { LegacyAssessmentRedirect } from './StudentAssessmentHub';
import StudentAssessments from './StudentAssessments';
import StudentAssignments from './StudentAssignments';
import AssessmentHistory from './AssessmentHistory';

vi.mock('../shared/api/lmsApi', () => ({
  lmsApi: { studentAssessments: vi.fn(), studentAssignments: vi.fn(), learningResults: vi.fn() },
}));
function Location() {
  const location = useLocation();
  return (
    <output data-testid="location">
      {location.pathname}
      {location.search}
      {location.hash}
    </output>
  );
}
function setup(route = '/my-assessments') {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <LanguageProvider>
        <Location />
        <Routes>
          <Route path="my-assessments" element={<StudentAssessmentHub />}>
            <Route index element={<StudentAssessments embedded />} />
            <Route path="assignments" element={<StudentAssignments embedded />} />
            <Route path="results" element={<AssessmentHistory embedded />} />
          </Route>
          <Route
            path="my-assignments"
            element={<LegacyAssessmentRedirect section="assignments" />}
          />
          <Route
            path="assessment-history"
            element={<LegacyAssessmentRedirect section="results" />}
          />
        </Routes>
      </LanguageProvider>
    </MemoryRouter>,
  );
}
beforeEach(() => {
  localStorage.setItem('language', 'en');
  vi.clearAllMocks();
  for (const method of [
    lmsApi.studentAssessments,
    lmsApi.studentAssignments,
    lmsApi.learningResults,
  ])
    method.mockResolvedValue({ data: [], meta: { total: 0, summary: {} } });
});
it('uses one main heading and loads only the selected section', async () => {
  const user = userEvent.setup();
  setup();
  expect(
    screen.getByRole('heading', { name: 'Assessments & assignments', level: 1 }),
  ).toBeInTheDocument();
  await screen.findByText('No assessments match this view.');
  expect(screen.getAllByRole('main')).toHaveLength(1);
  expect(lmsApi.studentAssignments).not.toHaveBeenCalled();
  expect(lmsApi.learningResults).not.toHaveBeenCalled();
  await user.click(screen.getByRole('link', { name: 'Assignments', exact: true }));
  expect(await screen.findByText('No assignments found.')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Assignments', exact: true })).toHaveAttribute(
    'aria-current',
    'page',
  );
  await user.click(screen.getByRole('link', { name: 'Results & history', exact: true }));
  expect(await screen.findByText('No submitted work matches this view yet.')).toBeInTheDocument();
  expect(screen.getAllByRole('main')).toHaveLength(1);
});
it.each([
  [
    '/my-assignments?status=returned&page=2#task',
    '/my-assessments/assignments?status=returned&page=2#task',
  ],
  [
    '/assessment-history?course_id=python-1&result=passed',
    '/my-assessments/results?course_id=python-1&result=passed',
  ],
])('redirects old links while preserving filters: %s', async (oldPath, newPath) => {
  setup(oldPath);
  await waitFor(() => expect(screen.getByTestId('location')).toHaveTextContent(newPath));
});
it('localizes the shared section navigation', async () => {
  localStorage.setItem('language', 'ar');
  setup();
  expect(screen.getByRole('heading', { level: 1, name: 'التقييمات والمهام' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'الاختبارات والامتحانات' })).toHaveAttribute(
    'aria-current',
    'page',
  );
  expect(await screen.findByText('لا توجد تقييمات مطابقة.')).toBeInTheDocument();
});
