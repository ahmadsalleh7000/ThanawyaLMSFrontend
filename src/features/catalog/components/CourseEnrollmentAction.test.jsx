import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import CourseEnrollmentAction from './CourseEnrollmentAction';

const t = (key) => key;
const freeCourse = { id: 'free-1', isFree: true };

function renderAction(props = {}) {
  return render(
    <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <CourseEnrollmentAction
        course={freeCourse}
        enrolled={false}
        user={null}
        busy={false}
        onEnroll={vi.fn()}
        t={t}
        {...props}
      />
    </MemoryRouter>,
  );
}

describe('course enrollment action', () => {
  it('requires authentication before free enrollment', () => {
    renderAction();
    expect(screen.getByRole('link', { name: /signInToEnroll/ })).toHaveAttribute('href', '/login');
  });

  it('enrolls an authenticated student and routes paid courses to subscriptions', () => {
    const onEnroll = vi.fn();
    const { rerender } = renderAction({ user: { role: 'student' }, onEnroll });
    fireEvent.click(screen.getByRole('button', { name: /enrollFree/ }));
    expect(onEnroll).toHaveBeenCalledOnce();

    rerender(
      <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <CourseEnrollmentAction
          course={{ id: 'paid-1', isFree: false }}
          enrolled={false}
          user={{ role: 'student' }}
          busy={false}
          onEnroll={onEnroll}
          t={t}
        />
      </MemoryRouter>,
    );
    expect(screen.getByRole('link', { name: /subscriptions/ })).toHaveAttribute(
      'href',
      '/subscriptions',
    );
  });

  it('disables acquisition when enrollment is unavailable', () => {
    renderAction({ course: { ...freeCourse, availability: 'full' } });
    expect(screen.getByRole('button', { name: 'courseAvailabilityFull' })).toBeDisabled();
  });

  it('routes parents to subscriptions for paid courses', () => {
    renderAction({ course: { id: 'paid-1', isFree: false }, user: { role: 'parent' } });
    expect(screen.getByRole('link', { name: /subscriptions/ })).toHaveAttribute(
      'href',
      '/subscriptions',
    );
  });
});
