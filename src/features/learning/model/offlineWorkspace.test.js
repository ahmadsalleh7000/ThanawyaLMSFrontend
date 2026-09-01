import { beforeEach, expect, test } from 'vitest';
import { mergeWorkspace, readOfflineWorkspace, writeOfflineWorkspace } from './offlineWorkspace';

beforeEach(() => localStorage.clear());

test('keeps pending offline notes over an older server copy', () => {
  const local = {
    'course.lesson': {
      note: 'offline draft',
      pendingSync: true,
      updatedAt: '2026-08-11T10:00:00Z',
    },
  };
  writeOfflineWorkspace(7, local);
  expect(readOfflineWorkspace(7)).toEqual(local);
  expect(
    mergeWorkspace(
      { 'course.lesson': { note: 'server copy', updatedAt: '2026-08-10T10:00:00Z' } },
      local,
    )['course.lesson'].note,
  ).toBe('offline draft');
});
