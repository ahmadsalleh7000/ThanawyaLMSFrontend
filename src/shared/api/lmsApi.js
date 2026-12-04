import { apiClient, resolveApiUrl } from './client';

const normalizeMediaPayload = (media) => ({
  ...media,
  url: resolveApiUrl(media?.url) || media?.url,
});

export const lmsApi = {
  login: (credentials) => apiClient.post('/auth/login', credentials).then(({ data }) => data),
  register: (details) =>
    apiClient
      .post('/auth/register', details, {
        headers:
          details instanceof globalThis.FormData
            ? { 'Content-Type': 'multipart/form-data' }
            : undefined,
      })
      .then(({ data }) => data),
  validateRegistrationField: (details) =>
    apiClient.post('/auth/register/validate-field', details).then(({ data }) => data.data),
  quoteRegistrationPromo: (details) =>
    apiClient.post('/auth/register/promo-code', details).then(({ data }) => data.data),
  registrationOptions: () =>
    apiClient.get('/auth/registration-options').then(({ data }) => data.data),
  guardianInvitation: (token) =>
    apiClient.get(`/auth/guardian-invitations/${token}`).then(({ data }) => data.data),
  activateGuardianInvitation: (token, details) =>
    apiClient.post(`/auth/guardian-invitations/${token}/accept`, details).then(({ data }) => data),
  me: () => apiClient.get('/auth/me').then(({ data }) => data),
  updateProfile: (details) => apiClient.patch('/auth/profile', details).then(({ data }) => data),
  changePassword: (details) => apiClient.put('/auth/password', details).then(({ data }) => data),
  setForcedPassword: (details) =>
    apiClient.put('/auth/forced-password', details).then(({ data }) => data),
  exportAccountData: () =>
    apiClient.get('/auth/privacy/export', { responseType: 'blob' }).then(({ data }) => data),
  deletionStatus: () => apiClient.get('/auth/privacy/deletion').then(({ data }) => data.data),
  requestAccountDeletion: (details) =>
    apiClient.post('/auth/privacy/deletion', details).then(({ data }) => data.data),
  cancelAccountDeletion: () =>
    apiClient.delete('/auth/privacy/deletion').then(({ data }) => data.data),
  forgotPassword: (email) =>
    apiClient.post('/auth/forgot-password', { email }).then(({ data }) => data),
  resetPassword: (details) =>
    apiClient.post('/auth/reset-password', details).then(({ data }) => data),
  resendVerification: () =>
    apiClient.post('/auth/email/verification-notification').then(({ data }) => data),
  logout: () => apiClient.post('/auth/logout'),
  catalog: () =>
    apiClient.get('/courses', { params: { view: 'catalog' } }).then(({ data }) => ({
      courses: data.data ?? data,
      evidence: data.meta?.evidence ?? null,
    })),
  course: (courseId) => apiClient.get(`/courses/${courseId}`).then(({ data }) => data.data ?? data),
  learningPaths: () => apiClient.get('/learning-paths').then(({ data }) => data.data ?? data),
  learningPath: (pathId) =>
    apiClient.get(`/learning-paths/${pathId}`).then(({ data }) => data.data ?? data),
  contact: (details) => apiClient.post('/contact-messages', details).then(({ data }) => data),
  courseReviews: (courseId, params = {}) =>
    apiClient.get(`/courses/${courseId}/reviews`, { params }).then(({ data }) => data),
  submitCourseReview: (courseId, details) =>
    apiClient.post(`/courses/${courseId}/reviews`, details).then(({ data }) => data),
  enrollFree: (courseId) => apiClient.post(`/courses/${courseId}/enroll`).then(({ data }) => data),
  learning: () => apiClient.get('/me/learning').then(({ data }) => data),
  saveGoals: (goals) => apiClient.put('/student/goals', { goals }).then(({ data }) => data.data),
  assessmentReview: (type, id, attempt) =>
    apiClient.get(`/me/assessment-review/${type}/${id}/${attempt}`).then(({ data }) => data.data),
  certificateStatus: (courseId) =>
    apiClient.get(`/courses/${courseId}/certificate-status`).then(({ data }) => data.data),
  notificationPage: (params = {}) =>
    apiClient.get('/me/notifications', { params }).then(({ data }) => data),
  learningSummary: () => apiClient.get('/me/learning-summary').then(({ data }) => data.data),
  weakTopicRecommendations: () =>
    apiClient.get('/me/recommendations/weak-topics').then(({ data }) => data.data ?? []),
  studentAssessments: (params = {}) =>
    apiClient.get('/me/assessments', { params }).then(({ data }) => data),
  studentAssignments: (params = {}) =>
    apiClient.get('/me/assignments', { params }).then(({ data }) => data),
  studentAssessmentAttempts: (type, id, params = {}) =>
    apiClient.get(`/me/assessments/${type}/${id}/attempts`, { params }).then(({ data }) => data),
  assessmentHistory: (params = {}) =>
    apiClient.get('/me/assessment-attempts', { params }).then(({ data }) => data),
  learningResults: (params = {}) =>
    apiClient.get('/me/learning-results', { params }).then(({ data }) => data),
  subscriptionCheckout: (details) =>
    apiClient.post('/me/subscription/checkout', details).then(({ data }) => data),
  subscription: () => apiClient.get('/me/subscription').then(({ data }) => data.data),
  teacherCourses: () => apiClient.get('/teacher/courses').then(({ data }) => data.data ?? data),
  teacherCourse: (courseId) =>
    apiClient.get(`/teacher/courses/${courseId}`).then(({ data }) => data.data ?? data),
  teacherQuestions: () => apiClient.get('/teacher/questions').then(({ data }) => data.data ?? data),
  teacherQuestionPage: (params = {}) =>
    apiClient.get('/teacher/questions', { params }).then(({ data }) => data),
  teacherReplyToQuestion: (courseId, lessonSlug, commentId, content) =>
    apiClient
      .post(`/teacher/courses/${courseId}/lessons/${lessonSlug}/comments/${commentId}/reply`, {
        content,
      })
      .then(({ data }) => data.data ?? data),
  teacherCourseOutcomes: (courseId) =>
    apiClient.get(`/teacher/courses/${courseId}/outcomes`).then(({ data }) => data.data ?? data),
  teacherCourseAnalytics: (courseId) =>
    apiClient.get(`/teacher/courses/${courseId}/analytics`).then(({ data }) => data.data ?? data),
  teacherCourseGradebook: (courseId) =>
    apiClient.get(`/teacher/courses/${courseId}/gradebook`).then(({ data }) => data.data ?? data),
  teacherCourseGradebookExport: (courseId) =>
    apiClient.get(`/teacher/courses/${courseId}/gradebook/export`, { responseType: 'blob' }),
  teacherReviewAssessmentAttempt: (courseId, attemptId, details) =>
    apiClient
      .patch(`/teacher/courses/${courseId}/attempts/${attemptId}/review`, details)
      .then(({ data }) => data.data ?? data),
  teacherAssignments: (courseId, params = {}) =>
    apiClient.get(`/teacher/courses/${courseId}/assignments`, { params }).then(({ data }) => data),
  teacherCreateAssignment: (courseId, lessonSlug, details) =>
    apiClient
      .post(`/teacher/courses/${courseId}/lessons/${lessonSlug}/assignments`, details)
      .then(({ data }) => data.data),
  teacherUpdateAssignment: (courseId, assignmentId, details) =>
    apiClient
      .put(`/teacher/courses/${courseId}/assignments/${assignmentId}`, details)
      .then(({ data }) => data.data),
  teacherAssignmentSubmissions: (courseId, params = {}) =>
    apiClient
      .get(`/teacher/courses/${courseId}/assignments/submissions`, { params })
      .then(({ data }) => data.data ?? data),
  teacherAssignmentSubmissionPage: (courseId, params = {}) =>
    apiClient
      .get(`/teacher/courses/${courseId}/assignments/submissions`, { params })
      .then(({ data }) => data),
  teacherAssignmentFile: (courseId, submissionId) =>
    apiClient
      .get(`/teacher/courses/${courseId}/assignments/submissions/${submissionId}/file`, {
        responseType: 'blob',
      })
      .then(({ data }) => data),
  teacherReturnAssignmentSubmission: (courseId, submissionId, details) =>
    apiClient
      .patch(`/teacher/courses/${courseId}/assignments/submissions/${submissionId}/return`, details)
      .then(({ data }) => data.data),
  teacherGradeAssignmentSubmission: (courseId, submissionId, details) =>
    apiClient
      .patch(`/teacher/courses/${courseId}/assignments/submissions/${submissionId}/grade`, details)
      .then(({ data }) => data.data ?? data),
  teacherEscalateToGuardians: (courseId, studentId, reason) =>
    apiClient
      .post(`/teacher/courses/${courseId}/students/${studentId}/guardian-escalation`, { reason })
      .then(({ data }) => data.data ?? data),
  planner: () => apiClient.get('/student/planner').then(({ data }) => data.data),
  calendar: () => apiClient.get('/student/calendar').then(({ data }) => data.data ?? data),
  setLeaderboardPreference: (enabled) =>
    apiClient.put('/student/planner/leaderboard', { enabled }).then(({ data }) => data.data),
  onboarding: () => apiClient.get('/student/onboarding').then(({ data }) => data),
  dismissGuidedTour: (status) =>
    apiClient.put('/student/onboarding/tour', { status }).then(({ data }) => data.data),
  saveOnboardingPreferences: (details) =>
    apiClient.put('/student/onboarding/preferences', details).then(({ data }) => data.data),
  skipOnboarding: () => apiClient.post('/student/onboarding/skip').then(({ data }) => data.data),
  submitPlacement: (answers) =>
    apiClient.post('/student/onboarding/placement', { answers }).then(({ data }) => data.data),
  completeLesson: (courseId, lessonId) =>
    apiClient.post(`/courses/${courseId}/lessons/${lessonId}/complete`).then(({ data }) => data),
  updateLessonWorkspace: (courseId, lessonId, details) =>
    apiClient
      .patch(`/courses/${courseId}/lessons/${lessonId}/workspace`, details)
      .then(({ data }) => data.data),
  lessonPractice: (courseId, lessonId, trainingId) =>
    apiClient
      .get(`/courses/${courseId}/lessons/${lessonId}/practice/${trainingId}`)
      .then(({ data }) => data.data),
  startLessonPractice: (courseId, lessonId, trainingId) =>
    apiClient
      .post(`/courses/${courseId}/lessons/${lessonId}/practice/${trainingId}/start`)
      .then(({ data }) => data.data),
  saveLessonPracticeDraft: (courseId, lessonId, trainingId, details) =>
    apiClient
      .put(`/courses/${courseId}/lessons/${lessonId}/practice/${trainingId}/draft`, details)
      .then(({ data }) => data.data),
  submitLessonPractice: (courseId, lessonId, trainingId, answers, draftId) =>
    apiClient
      .post(`/courses/${courseId}/lessons/${lessonId}/practice/${trainingId}`, {
        answers,
        draft_id: draftId,
      })
      .then(({ data }) => data.data),
  lessonFeedback: (courseId, lessonId) =>
    apiClient
      .get(`/courses/${courseId}/lessons/${lessonId}/feedback`)
      .then(({ data }) => data.data ?? data),
  submitLessonFeedback: (courseId, lessonId, details) =>
    apiClient
      .put(`/courses/${courseId}/lessons/${lessonId}/feedback`, details)
      .then(({ data }) => data.data ?? data),
  lessonComments: (courseId, lessonId, page = 1, params = {}) =>
    apiClient
      .get(`/courses/${courseId}/lessons/${lessonId}/comments`, { params: { page, ...params } })
      .then(({ data }) => data),
  courseDiscussion: (courseId, page = 1) =>
    apiClient.get(`/courses/${courseId}/discussion`, { params: { page } }).then(({ data }) => data),
  createCourseDiscussion: (courseId, content) =>
    apiClient.post(`/courses/${courseId}/discussion`, { content }).then(({ data }) => data.data),
  replyToCourseDiscussion: (courseId, commentId, content) =>
    apiClient
      .post(`/courses/${courseId}/discussion/${commentId}/replies`, { content })
      .then(({ data }) => data.data),
  createLessonComment: (courseId, lessonId, content) =>
    apiClient
      .post(`/courses/${courseId}/lessons/${lessonId}/comments`, { content })
      .then(({ data }) => data.data),
  replyToLessonComment: (courseId, lessonId, commentId, content) =>
    apiClient
      .post(`/courses/${courseId}/lessons/${lessonId}/comments/${commentId}/replies`, {
        content,
      })
      .then(({ data }) => data.data),
  updateLessonComment: (courseId, lessonId, commentId, content) =>
    apiClient
      .patch(`/courses/${courseId}/lessons/${lessonId}/comments/${commentId}`, { content })
      .then(({ data }) => data.data),
  deleteLessonComment: (courseId, lessonId, commentId) =>
    apiClient.delete(`/courses/${courseId}/lessons/${lessonId}/comments/${commentId}`),
  reportLessonComment: (courseId, lessonId, commentId, details) =>
    apiClient
      .post(`/courses/${courseId}/lessons/${lessonId}/comments/${commentId}/reports`, details)
      .then(({ data }) => data.data ?? data),
  assignment: (courseId, lessonId, assignmentId) =>
    apiClient
      .get(`/courses/${courseId}/lessons/${lessonId}/assignments/${assignmentId}`)
      .then(({ data }) => data.data ?? data),
  assignmentFile: (courseId, lessonId, assignmentId) =>
    apiClient
      .get(`/courses/${courseId}/lessons/${lessonId}/assignments/${assignmentId}/file`, {
        responseType: 'blob',
      })
      .then(({ data }) => data),
  submitAssignment: (courseId, lessonId, assignmentId, details) => {
    const form = new globalThis.FormData();
    if (details.body) form.append('body', details.body);
    if (details.file) form.append('file', details.file);
    return apiClient
      .post(
        `/courses/${courseId}/lessons/${lessonId}/assignments/${assignmentId}/submissions`,
        form,
      )
      .then(({ data }) => data.data ?? data);
  },
  assessment: (courseId) =>
    apiClient.get(`/courses/${courseId}/assessment`).then(({ data }) => data),
  startAssessment: (courseId) =>
    apiClient.post(`/courses/${courseId}/assessment/start`).then(({ data }) => data.data),
  saveAssessmentDraft: (courseId, details) =>
    apiClient.put(`/courses/${courseId}/assessment/draft`, details).then(({ data }) => data.data),
  submitAssessment: (courseId, answers, draftId) =>
    apiClient
      .post(`/courses/${courseId}/assessment/submit`, { answers, draft_id: draftId })
      .then(({ data }) => data),
  certificate: (courseId) =>
    apiClient.get(`/courses/${courseId}/certificate`).then(({ data }) => data),
  certificates: () => apiClient.get('/me/certificates').then(({ data }) => data.data ?? data),
  verifyCertificate: (publicId) =>
    apiClient.get(`/certificates/verify/${publicId}`).then(({ data }) => data),
  students: () => apiClient.get('/parent/students').then(({ data }) => data.data ?? data),
  student: (studentId) =>
    apiClient.get(`/parent/students/${studentId}`).then(({ data }) => data.data ?? data),
  parentStudentAssignments: (studentId) =>
    apiClient
      .get(`/parent/students/${studentId}/assignments`)
      .then(({ data }) => data.data ?? data),
  createStudentLinkCode: () => apiClient.post('/student/link-code').then(({ data }) => data.data),
  studentLinkRequests: () => apiClient.get('/student/link-requests').then(({ data }) => data.data),
  studentGuardianInvitations: () =>
    apiClient.get('/student/guardian-invitations').then(({ data }) => data.data),
  resendGuardianInvitation: (invitationId) =>
    apiClient
      .post(`/student/guardian-invitations/${invitationId}/resend`)
      .then(({ data }) => data.data),
  replaceGuardianInvitation: (invitationId, details) =>
    apiClient
      .put(`/student/guardian-invitations/${invitationId}`, details)
      .then(({ data }) => data.data),
  decideStudentLink: (linkId, decision) =>
    apiClient.post(`/student/link-requests/${linkId}/${decision}`).then(({ data }) => data.data),
  unlinkStudentFamily: (linkId) => apiClient.delete(`/student/links/${linkId}`),
  parentLinkRequests: () => apiClient.get('/parent/link-requests').then(({ data }) => data.data),
  guardianInvitations: () =>
    apiClient.get('/parent/guardian-invitations').then(({ data }) => data.data),
  decideGuardianInvitation: (invitationId, decision) =>
    apiClient
      .post(`/parent/guardian-invitations/${invitationId}/${decision}`)
      .then(({ data }) => data.data),
  redeemStudentLinkCode: (code) =>
    apiClient.post('/parent/link-code', { code }).then(({ data }) => data.data),
  unlinkParentFamily: (linkId) => apiClient.delete(`/parent/links/${linkId}`),
  wishlist: () => apiClient.get('/me/wishlist').then(({ data }) => data.data ?? data),
  toggleWishlist: (courseId) => apiClient.post(`/me/wishlist/${courseId}`).then(({ data }) => data),
  notifications: () => apiClient.get('/me/notifications').then(({ data }) => data.data ?? data),
  announcements: () => apiClient.get('/me/announcements').then(({ data }) => data.data),
  markNotificationRead: (notificationId) =>
    apiClient
      .patch(`/me/notifications/${notificationId}/read`)
      .then(({ data }) => data.data ?? data),
  markAllNotificationsRead: () =>
    apiClient.post('/me/notifications/read-all').then(({ data }) => data.data ?? data),
  notificationPreferences: () =>
    apiClient.get('/me/notification-preferences').then(({ data }) => data.data),
  updateNotificationPreferences: (details) =>
    apiClient.put('/me/notification-preferences', details).then(({ data }) => data.data),
  deleteCourseReview: (courseId) => apiClient.delete(`/courses/${courseId}/reviews`),
  orders: () => apiClient.get('/me/orders').then(({ data }) => data.data ?? data),
  createCheckout: (courseId, paymentMethod, studentId) =>
    apiClient
      .post('/payments/checkout', {
        course_id: courseId,
        payment_method: paymentMethod,
        ...(studentId ? { student_id: studentId } : {}),
      })
      .then(({ data }) => data),
  createBundleCheckout: (bundleId, paymentMethod, studentId) =>
    apiClient
      .post('/payments/checkout', {
        product_type: 'bundle',
        bundle_id: bundleId,
        payment_method: paymentMethod,
        ...(studentId ? { student_id: studentId } : {}),
      })
      .then(({ data }) => data),
  confirmPayment: (sessionId) =>
    apiClient.post('/payments/confirm', { session_id: sessionId }).then(({ data }) => data),
  submitManualPayment: (formData, onUploadProgress) =>
    apiClient
      .post('/payments/manual/submit', formData, { onUploadProgress })
      .then(({ data }) => data),
  downloadInvoice: (orderId) =>
    apiClient
      .get(`/me/orders/${orderId}/invoice`, { responseType: 'blob' })
      .then(({ data }) => data),
  supportTickets: (params = {}) =>
    apiClient.get('/support/tickets', { params }).then(({ data }) => data),
  createSupportTicket: (formData) =>
    apiClient.post('/support/tickets', formData).then(({ data }) => data),
  supportTicket: (ticketId) =>
    apiClient.get(`/support/tickets/${ticketId}`).then(({ data }) => data),
  replySupportTicket: (ticketId, formData) =>
    apiClient.post(`/support/tickets/${ticketId}/messages`, formData).then(({ data }) => data),
  supportAttachment: (messageId) =>
    apiClient
      .get(`/support/messages/${messageId}/attachment`, { responseType: 'blob' })
      .then(({ data }) => data),
  mediaAccess: (mediaId, preview = false) =>
    apiClient
      .get(`/media/${mediaId}/${preview ? 'preview' : 'access'}`)
      .then(({ data }) => normalizeMediaPayload(data.data)),
};
