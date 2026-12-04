import { act, render } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import { EngagementProvider, useEngagement } from './EngagementContext';
import { repository } from '../../../shared/api/repository';
import { lmsApi } from '../../../shared/api/lmsApi';

const auth = { user: { id: 7, role: 'student' }, status: 'ready' };
vi.mock('../../auth', () => ({ useAuth: () => auth }));
vi.mock('../../../shared/api/repository', () => ({
  isDemoMode: false,
  repository: { wishlist: vi.fn(), notifications: vi.fn(), students: vi.fn() },
}));
vi.mock('../../../shared/api/lmsApi', () => ({ lmsApi: { notificationPage: vi.fn() } }));

afterEach(() => vi.useRealTimers());

test('the background refresh asks only for notifications, once per tick', async () => {
  vi.useFakeTimers();
  repository.wishlist.mockResolvedValue([]);
  lmsApi.notificationPage.mockResolvedValue({
    data: [{ id: 1, isRead: false }],
    meta: { unreadCount: 3 },
  });
  let engagement;
  const Probe = () => {
    engagement = useEngagement();
    return null;
  };
  render(
    <EngagementProvider>
      <Probe />
    </EngagementProvider>,
  );
  await act(() => vi.advanceTimersByTimeAsync(0));
  expect(engagement.notifications).toHaveLength(1);
  expect(lmsApi.notificationPage).toHaveBeenCalledTimes(1);

  await act(() => vi.advanceTimersByTimeAsync(30000));
  expect(lmsApi.notificationPage).toHaveBeenCalledTimes(2);
  expect(repository.wishlist).toHaveBeenCalledTimes(1);
  expect(repository.notifications).not.toHaveBeenCalled();
  expect(engagement.unreadCount).toBe(3);
});
