import { lazy, Suspense } from 'react';
import { Navigate, Routes, Route, useParams } from 'react-router-dom';
import PublicLayout from '../layouts/PublicLayout';
import StudentLayout from '../layouts/StudentLayout';
import ParentLayout from '../layouts/ParentLayout';
import { ProtectedRoute, EnrollmentRoute } from '../guards/RouteGuard';
import { CatalogBoundary } from '../../features/catalog';
import { LoadingState } from '../../shared/ui/StatusState';
import RouteMetadata from './RouteMetadata';
import OnboardingGate from '../guards/OnboardingGate';
import StudentAssessmentHub, { LegacyAssessmentRedirect } from '../../pages/StudentAssessmentHub';

const SavedLessons = lazy(() => import('../../pages/SavedLessons'));
const SavedReading = lazy(() => import('../../pages/SavedReading'));
const Courses = lazy(() => import('../../pages/Courses'));
const Dashboard = lazy(() => import('../../pages/Dashboard'));
const StudentProgress = lazy(() => import('../../pages/StudentProgress'));
const CourseAssessment = lazy(() => import('../../pages/CourseAssessment'));
const Certificate = lazy(() => import('../../pages/Certificate'));
const CourseDetail = lazy(() => import('../../pages/CourseDetail'));
const CoursePreview = lazy(() => import('../../pages/CoursePreview'));
const CoursePlayer = lazy(() => import('../../pages/CoursePlayer'));
const SearchResults = lazy(() => import('../../pages/SearchResults'));
const CertificateVerification = lazy(() => import('../../pages/CertificateVerification'));
const MyCourses = lazy(() => import('../../pages/MyCourses'));
const Notifications = lazy(() => import('../../pages/Notifications'));
const Wishlist = lazy(() => import('../../pages/Wishlist'));
const ParentDashboard = lazy(() => import('../../pages/ParentDashboard'));
const StudentDetail = lazy(() => import('../../pages/StudentDetail'));
const Support = lazy(() => import('../../pages/Support'));
const Credentials = lazy(() => import('../../pages/Credentials'));
const Home = lazy(() => import('../../pages/Home'));
const Login = lazy(() => import('../../pages/Login'));
const Register = lazy(() => import('../../pages/Register'));
const GuardianInvitation = lazy(() => import('../../pages/GuardianInvitation'));
const ForgotPassword = lazy(() => import('../../pages/ForgotPassword'));
const ResetPassword = lazy(() => import('../../pages/ResetPassword'));
const EmailVerification = lazy(() => import('../../pages/EmailVerification'));
const FAQ = lazy(() => import('../../pages/FAQ'));
const Contact = lazy(() => import('../../pages/Contact'));
const About = lazy(() => import('../../pages/About'));
const TermsOfService = lazy(() => import('../../pages/TermsOfService'));
const PrivacyPolicy = lazy(() => import('../../pages/PrivacyPolicy'));
const NotFound = lazy(() => import('../../pages/NotFound'));
const Checkout = lazy(() => import('../../pages/Checkout'));
const Profile = lazy(() => import('../../pages/Profile'));
const OrderConfirmation = lazy(() => import('../../pages/OrderConfirmation'));
const PaymentHistory = lazy(() => import('../../pages/PaymentHistory'));
const CourseReviews = lazy(() => import('../../pages/CourseReviews'));
const Onboarding = lazy(() => import('../../pages/Onboarding'));
const Bundles = lazy(() => import('../../pages/Bundles'));
const BundleDetails = lazy(() => import('../../pages/BundleDetails'));
const BundleCheckout = lazy(() => import('../../pages/BundleCheckout'));
const Planner = lazy(() => import('../../pages/Planner'));
const Calendar = lazy(() => import('../../pages/Calendar'));
const SubscriptionCheckout = lazy(() => import('../../pages/SubscriptionCheckout'));
const Subscriptions = lazy(() => import('../../pages/Subscriptions'));
const ForcedPassword = lazy(() => import('../../pages/ForcedPassword'));
const StudentAssessments = lazy(() => import('../../pages/StudentAssessments'));
const StudentAssignments = lazy(() => import('../../pages/StudentAssignments'));
const AssessmentReview = lazy(() => import('../../pages/AssessmentReview'));
const AssessmentHistory = lazy(() => import('../../pages/AssessmentHistory'));
const TeacherDashboard = lazy(() => import('../../pages/TeacherDashboard'));
const TeacherCourseWorkspace = lazy(() => import('../../pages/TeacherCourseWorkspace'));

function LegacyBundleRedirect() {
  const { id } = useParams();
  return <Navigate to={`/learning-paths/${id}`} replace />;
}

function LegacyCourseAssessmentRedirect() {
  const { id } = useParams();
  return <Navigate to={`/my-assessments/results?course_id=${encodeURIComponent(id)}`} replace />;
}
function LegacyParentStudentRedirect() {
  const { studentId } = useParams();
  return <Navigate to={`/parent-dashboard/${encodeURIComponent(studentId)}`} replace />;
}

export default function AppRouter() {
  return (
    <>
      <RouteMetadata />
      <Suspense fallback={<LoadingState />}>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route index element={<Home />} />
            <Route element={<CatalogBoundary />}>
              <Route path="courses" element={<Courses />} />
              <Route
                path="courses/:id"
                element={
                  <CatalogBoundary>
                    <CourseDetail />
                  </CatalogBoundary>
                }
              />
              <Route path="course-preview/:id" element={<CoursePreview />} />
              <Route path="course-reviews/:id" element={<CourseReviews />} />
              <Route path="learning-paths" element={<Bundles />} />
              <Route path="learning-paths/:id" element={<BundleDetails />} />
              <Route path="bundles" element={<Navigate to="/learning-paths" replace />} />
              <Route path="bundles/:id" element={<LegacyBundleRedirect />} />
              <Route path="search" element={<SearchResults />} />
            </Route>
            <Route path="login" element={<Login />} />
            <Route path="register" element={<Register />} />
            <Route path="guardian-invitation/:token" element={<GuardianInvitation />} />
            <Route path="forgot-password" element={<ForgotPassword />} />
            <Route path="reset-password" element={<ResetPassword />} />
            <Route path="email-verification" element={<EmailVerification />} />
            <Route path="certificates/verify/:publicId?" element={<CertificateVerification />} />
            <Route path="saved-reading" element={<SavedReading />} />
            <Route path="faq" element={<FAQ />} />
            <Route path="contact" element={<Contact />} />
            <Route path="about" element={<About />} />
            <Route path="subscriptions" element={<Subscriptions />} />
            <Route path="terms" element={<TermsOfService />} />
            <Route path="privacy" element={<PrivacyPolicy />} />
          </Route>
          <Route element={<ProtectedRoute roles={['student', 'parent']} />}>
            <Route element={<StudentLayout />}>
              <Route element={<OnboardingGate />}>
                <Route
                  path="dashboard"
                  element={
                    <CatalogBoundary>
                      <Dashboard />
                    </CatalogBoundary>
                  }
                />
              </Route>
              <Route path="courses/:id/assessment" element={<LegacyCourseAssessmentRedirect />} />
              <Route path="my-learning" element={<Navigate to="/my-courses" replace />} />
              <Route
                path="my-courses"
                element={
                  <CatalogBoundary>
                    <MyCourses />
                  </CatalogBoundary>
                }
              />
              <Route path="profile" element={<Profile />} />
              <Route path="create-password" element={<ForcedPassword />} />
              <Route path="notifications" element={<Notifications />} />
              <Route
                path="wishlist"
                element={
                  <CatalogBoundary>
                    <Wishlist />
                  </CatalogBoundary>
                }
              />
              <Route path="support/:ticketId?" element={<Support />} />
              <Route element={<ProtectedRoute roles={['student']} />}>
                <Route path="onboarding" element={<Onboarding />} />
                <Route path="planner" element={<Planner />} />
                <Route path="calendar" element={<Calendar />} />
                <Route
                  path="assessment-review/:type/:examId/:attemptId"
                  element={<AssessmentReview />}
                />
                <Route path="saved-lessons" element={<SavedLessons />} />
                <Route path="credentials" element={<Credentials />} />
                <Route path="subscription-checkout/:planId" element={<SubscriptionCheckout />} />
                <Route path="my-assessments" element={<StudentAssessmentHub />}>
                  <Route index element={<StudentAssessments embedded />} />
                  <Route path="assignments" element={<StudentAssignments embedded />} />
                  <Route path="results" element={<AssessmentHistory embedded />} />
                </Route>
                <Route
                  path="my-assignments"
                  element={<LegacyAssessmentRedirect section="assignments" />}
                />
                <Route
                  path="assessment-history"
                  element={<LegacyAssessmentRedirect section="results" />}
                />
              </Route>
              <Route element={<ProtectedRoute roles={['student', 'parent']} />}>
                <Route
                  path="checkout/:id"
                  element={
                    <CatalogBoundary>
                      <Checkout />
                    </CatalogBoundary>
                  }
                />
                <Route path="bundle-checkout/:id" element={<BundleCheckout />} />
                <Route path="payment-history" element={<PaymentHistory />} />
                <Route path="order-confirmation" element={<OrderConfirmation />} />
              </Route>
              <Route path="certificate/:id" element={<Certificate />} />
              <Route element={<CatalogBoundary />}>
                <Route element={<EnrollmentRoute />}>
                  <Route path="course-player/:id" element={<CoursePlayer />} />
                  <Route path="student-progress/:id" element={<StudentProgress />} />
                  <Route path="course-assessment/:id" element={<CourseAssessment />} />
                </Route>
              </Route>
            </Route>
          </Route>
          <Route element={<ProtectedRoute roles={['teacher']} />}>
            <Route element={<StudentLayout />}>
              <Route path="teacher-dashboard" element={<TeacherDashboard />} />
              <Route path="teacher/courses/:id" element={<TeacherCourseWorkspace />} />
            </Route>
          </Route>
          <Route element={<ProtectedRoute roles={['parent']} />}>
            <Route element={<CatalogBoundary />}>
              <Route element={<ParentLayout />}>
                <Route path="parent-dashboard" element={<ParentDashboard />} />
                <Route
                  path="parent/students/:studentId"
                  element={<LegacyParentStudentRedirect />}
                />
                <Route path="parent-dashboard/:studentId" element={<StudentDetail />} />
              </Route>
            </Route>
          </Route>
          <Route element={<PublicLayout />}>
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </Suspense>
    </>
  );
}
