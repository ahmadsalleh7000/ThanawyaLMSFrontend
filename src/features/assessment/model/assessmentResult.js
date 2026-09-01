const resultKey = (courseId) => `lms_assessment_result_${courseId}`;

export function saveAssessmentResult(courseId, result) {
  const record = { ...result, courseId, submittedAt: new Date().toISOString() };
  localStorage.setItem(resultKey(courseId), JSON.stringify(record));
  return record;
}

export function getAssessmentResult(courseId) {
  try {
    const value = JSON.parse(localStorage.getItem(resultKey(courseId)));
    return value?.courseId === courseId ? value : null;
  } catch {
    localStorage.removeItem(resultKey(courseId));
    return null;
  }
}

export function clearAssessmentResult(courseId) {
  localStorage.removeItem(resultKey(courseId));
}
