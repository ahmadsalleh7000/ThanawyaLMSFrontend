import { beforeEach, describe, expect, it } from 'vitest';
import {
  clearAssessmentResult,
  getAssessmentResult,
  saveAssessmentResult,
} from './assessmentResult';

describe('assessment result storage', () => {
  beforeEach(() => localStorage.clear());
  it('stores a course-scoped result and clears it', () => {
    saveAssessmentResult('python-1', { percent: 80, passed: true });
    expect(getAssessmentResult('python-1')).toMatchObject({
      courseId: 'python-1',
      percent: 80,
      passed: true,
    });
    clearAssessmentResult('python-1');
    expect(getAssessmentResult('python-1')).toBeNull();
  });
});
