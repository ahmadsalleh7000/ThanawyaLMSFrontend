import { describe, expect, it } from 'vitest';
import { getAssessment, scoreAssessment } from './demoAssessments';

describe('assessment scoring', () => {
  it('calculates pass status and unique weak topics', () => {
    const assessment = getAssessment('python-1');
    const result = scoreAssessment(assessment, {
      'py-1': 0,
      'py-2': 1,
      'py-3': 0,
      'py-4': 1,
      'py-5': 0,
    });
    expect(result).toMatchObject({ correct: 3, total: 5, percent: 60, passed: false });
    expect(result.weakTopics).toEqual(['Variables', 'Collections']);
  });
});
