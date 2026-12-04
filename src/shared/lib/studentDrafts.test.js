import { beforeEach, describe, expect, it, vi } from 'vitest';
import { draftKey, readStudentDraft, writeStudentDraft } from './studentDrafts';
import { calendarDay } from './formatLocale';

beforeEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
});
describe('student work recovery', () => {
  it('isolates learners and attempts and expires abandoned work', () => {
    const key = draftKey(1, 'assessment', 'course:42');
    writeStudentDraft(key, { answers: { 5: 'Python' }, draftId: 42, pending: true });
    expect(readStudentDraft(key).answers[5]).toBe('Python');
    expect(readStudentDraft(draftKey(2, 'assessment', 'course:42'))).toBeNull();
    localStorage.setItem(
      key,
      JSON.stringify({ updatedAt: Date.now() - 8 * 86400000, answers: { 5: 'old' } }),
    );
    expect(readStudentDraft(key)).toBeNull();
  });
  it('does not turn unavailable device storage into an application crash', () => {
    vi.spyOn(globalThis.Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('Quota');
    });
    expect(writeStudentDraft(draftKey(1, 'note', 'lesson'), { text: 'work' })).toBe(false);
  });
  it('groups an event after Cairo midnight into its Cairo day', () => {
    expect(calendarDay('2026-11-08T22:30:00Z')).toBe('2026-11-09');
  });
});
