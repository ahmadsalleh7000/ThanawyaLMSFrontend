import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, test, vi } from 'vitest';
import { lmsApi } from '../../../shared/api/lmsApi';
import NotificationPreferences from './NotificationPreferences';

vi.mock('../../../shared/api/lmsApi', () => ({
  lmsApi: { notificationPreferences: vi.fn(), updateNotificationPreferences: vi.fn() },
}));

const preferences = {
  paymentUpdates: true,
  courseUpdates: true,
  learningReminders: true,
  parentProgressSummaries: true,
  quietHoursEnabled: false,
  quietHoursStart: '22:00',
  quietHoursEnd: '07:00',
  reminderTime: '18:00',
  weeklySummaryDay: 5,
  timezone: 'Africa/Cairo',
};

beforeEach(() => {
  lmsApi.notificationPreferences.mockResolvedValue(preferences);
  lmsApi.updateNotificationPreferences.mockResolvedValue(preferences);
});

test('student can configure reminders and quiet hours', async () => {
  const user = userEvent.setup();
  render(<NotificationPreferences language="en" role="student" />);
  expect(
    await screen.findByRole('heading', { name: 'Notification preferences' }),
  ).toBeInTheDocument();
  expect(screen.getByText('Learning reminders')).toBeInTheDocument();
  await user.click(screen.getByText('Quiet hours'));
  expect(screen.getByLabelText('From')).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Save preferences' }));
  await waitFor(() =>
    expect(lmsApi.updateNotificationPreferences).toHaveBeenCalledWith(
      expect.objectContaining({ quiet_hours_enabled: true, timezone: 'Africa/Cairo' }),
    ),
  );
});
