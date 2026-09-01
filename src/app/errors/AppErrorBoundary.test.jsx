import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test, vi } from 'vitest';
import AppErrorBoundary from './AppErrorBoundary';

let shouldThrow = true;
function UnstableChild() {
  if (shouldThrow) throw new Error('test failure');
  return <p>Recovered content</p>;
}

test('shows a recovery screen and can retry rendering', async () => {
  const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
  document.documentElement.lang = 'en';
  shouldThrow = true;
  render(
    <AppErrorBoundary>
      <UnstableChild />
    </AppErrorBoundary>,
  );

  expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong');
  shouldThrow = false;
  await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
  expect(screen.getByText('Recovered content')).toBeInTheDocument();
  consoleSpy.mockRestore();
});
