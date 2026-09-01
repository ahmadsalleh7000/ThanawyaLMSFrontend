import { lmsApi } from './lmsApi';
import { demoCourses, demoStudents } from '../../features/catalog/data/demoData';

// Demo data is intentionally opt-in. Production builds can never enable it, even if an
// environment variable is misconfigured at deploy time.
export const isDemoMode = import.meta.env.DEV && import.meta.env.VITE_USE_MOCK_API === 'true';
const delay = (value) => new Promise((resolve) => setTimeout(() => resolve(value), 80));

export const repository = {
  catalog: () => (isDemoMode ? delay({ courses: demoCourses, evidence: null }) : lmsApi.catalog()),
  learning: () =>
    isDemoMode
      ? delay({
          enrolledIds: ['python-1', 'react-1'],
          completedLessons: { 'python-1': ['lesson-1'], 'react-1': ['lesson-1'] },
          lessonWorkspace: {},
        })
      : lmsApi.learning(),
  students: () => (isDemoMode ? delay(demoStudents) : lmsApi.students()),
  student: (studentId) =>
    isDemoMode
      ? delay(demoStudents.find((student) => String(student.id) === String(studentId)) ?? null)
      : lmsApi.student(studentId),
  wishlist: () => (isDemoMode ? delay(['nodejs-1']) : lmsApi.wishlist()),
  notifications: () =>
    isDemoMode
      ? delay([{ id: 1, message: 'A new React course is available.', date: 'Jul 30' }])
      : lmsApi.notifications(),
  orders: () => (isDemoMode ? delay([]) : lmsApi.orders()),
};
