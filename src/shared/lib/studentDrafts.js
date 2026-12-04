const PREFIX = 'lms_student_draft_v1:';
const TTL = 7 * 86400000;

export function draftKey(userId, kind, target) {
  return userId ? `${PREFIX}${userId}:${kind}:${target}` : null;
}
export function readStudentDraft(key) {
  if (!key) return null;
  try {
    const value = JSON.parse(localStorage.getItem(key));
    if (!value || !Number.isFinite(value.updatedAt) || Date.now() - value.updatedAt > TTL) {
      localStorage.removeItem(key);
      return null;
    }
    return value;
  } catch {
    return null;
  }
}
export function writeStudentDraft(key, value) {
  if (!key) return false;
  try {
    localStorage.setItem(key, JSON.stringify({ ...value, updatedAt: Date.now() }));
    return true;
  } catch {
    return false;
  }
}
export function removeStudentDraft(key) {
  if (key) {
    try {
      localStorage.removeItem(key);
    } catch {
      /* Restricted browser storage. */
    }
  }
}
