import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { expect, it, vi } from 'vitest';
import { EnrollmentRoute } from './RouteGuard';
import { LanguageProvider } from '../../i18n/LanguageContext';

const reload = vi.fn();
vi.mock('../../features/auth', () => ({ useAuth: () => ({}) }));
vi.mock('../../features/catalog', () => ({
  useCatalog: () => ({ status: 'ready', getCourseById: (id) => ({ id, isFree: false }) }),
}));
vi.mock('../../features/learning', () => ({
  useLearning: () => ({ enrolledIds: [], status: 'error', error: 'Request timed out.', reload }),
}));

it('shows a retry instead of sending a student to checkout when their courses failed to load', () => {
  render(
    <LanguageProvider>
      <MemoryRouter
        initialEntries={['/course-player/paid-course']}
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <Routes>
          <Route element={<EnrollmentRoute />}>
            <Route path="course-player/:id" element={<p>Player</p>} />
          </Route>
          <Route path="checkout/:id" element={<p>Checkout page</p>} />
        </Routes>
      </MemoryRouter>
    </LanguageProvider>,
  );

  expect(screen.queryByText('Checkout page')).not.toBeInTheDocument();
  expect(screen.getByRole('alert')).toHaveTextContent('Request timed out.');
  fireEvent.click(screen.getByRole('button'));
  expect(reload).toHaveBeenCalled();
});
