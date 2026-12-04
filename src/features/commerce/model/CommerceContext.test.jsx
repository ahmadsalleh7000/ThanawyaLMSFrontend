import { act, render, waitFor } from '@testing-library/react';
import { beforeEach, expect, test, vi } from 'vitest';
import { CommerceProvider, useCommerce } from './CommerceContext';
import { repository } from '../../../shared/api/repository';

const reloadLearning = vi.fn();
const auth = { user: { id: 7 }, status: 'ready' };
vi.mock('../../auth', () => ({ useAuth: () => auth }));
vi.mock('../../learning', () => ({ useLearning: () => ({ reload: reloadLearning }) }));
vi.mock('../../../shared/api/repository', () => ({
  isDemoMode: false,
  repository: { orders: vi.fn() },
}));

beforeEach(() => reloadLearning.mockClear());

test('reloads course access once a waiting order is approved', async () => {
  repository.orders
    .mockResolvedValueOnce([{ id: 'A1', status: 'submitted' }])
    .mockResolvedValueOnce([{ id: 'A1', status: 'submitted' }])
    .mockResolvedValueOnce([{ id: 'A1', status: 'completed' }]);
  let commerce;
  const Probe = () => {
    commerce = useCommerce();
    return null;
  };
  render(
    <CommerceProvider>
      <Probe />
    </CommerceProvider>,
  );
  await waitFor(() => expect(commerce.orders).toHaveLength(1));

  await act(() => commerce.reload({ quiet: true }));
  expect(reloadLearning).not.toHaveBeenCalled();

  await act(() => commerce.reload({ quiet: true }));
  expect(reloadLearning).toHaveBeenCalledTimes(1);
  expect(reloadLearning).toHaveBeenCalledWith({ quiet: true });
});
