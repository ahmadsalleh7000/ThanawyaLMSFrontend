import { useRef, useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';
import useDialogFocus from './useDialogFocus';

function Fixture() {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const ref = useDialogFocus(open, () => {
    if (!busy) setOpen(false);
  });
  return (
    <>
      <button onClick={() => setOpen(true)}>Open</button>
      {open && (
        <div role="dialog" aria-label="Confirm" ref={ref} tabIndex={-1}>
          <button onClick={() => setOpen(false)}>Cancel</button>
          <button onClick={() => setBusy(true)}>Submit</button>
        </div>
      )}
    </>
  );
}

function RemovedTriggerFixture() {
  const [open, setOpen] = useState(false);
  const [completed, setCompleted] = useState(false);
  const fallbackRef = useRef(null);
  const ref = useDialogFocus(open, () => setOpen(false), fallbackRef);
  return (
    <>
      {!completed && <button onClick={() => setOpen(true)}>Complete</button>}
      {completed && (
        <a href="#progress" ref={fallbackRef}>
          View progress
        </a>
      )}
      {open && (
        <div role="dialog" aria-label="Milestone" ref={ref} tabIndex={-1}>
          <button onClick={() => setCompleted(true)}>Finish</button>
          <button onClick={() => setOpen(false)}>Close</button>
        </div>
      )}
    </>
  );
}

it('contains forward and backward focus and restores the trigger after Escape', async () => {
  const user = userEvent.setup();
  render(<Fixture />);
  await user.click(screen.getByText('Open'));
  expect(screen.getByText('Cancel')).toHaveFocus();
  await user.tab({ shift: true });
  expect(screen.getByText('Submit')).toHaveFocus();
  await user.tab();
  expect(screen.getByText('Cancel')).toHaveFocus();
  await user.keyboard('{Escape}');
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(screen.getByText('Open')).toHaveFocus();
});

it('uses the latest close policy without resetting focus during submission', async () => {
  const user = userEvent.setup();
  render(<Fixture />);
  await user.click(screen.getByText('Open'));
  await user.click(screen.getByText('Submit'));
  expect(screen.getByText('Submit')).toHaveFocus();
  await user.keyboard('{Escape}');
  expect(screen.getByRole('dialog')).toBeInTheDocument();
});

it('restores focus to a fallback when the initiating control was removed', async () => {
  const user = userEvent.setup();
  render(<RemovedTriggerFixture />);
  await user.click(screen.getByText('Complete'));
  await user.click(screen.getByText('Finish'));
  await user.click(screen.getByText('Close'));
  expect(screen.getByText('View progress')).toHaveFocus();
});
