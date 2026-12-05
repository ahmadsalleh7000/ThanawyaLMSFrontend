import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useOutletContext } from 'react-router-dom';
import { useAuth } from '../features/auth';
import { useCatalog } from '../features/catalog';
import { resumeLesson } from '../features/learning/model/resumeLesson';
import { useLearning } from '../features/learning';
import { useEngagement } from '../features/engagement';
import FamilyLinkingPanel from '../features/engagement/components/FamilyLinkingPanel';
import DashboardAnnouncements from '../features/engagement/components/DashboardAnnouncements';
import { useLanguage } from '../i18n/LanguageContext';
import { localizeContent } from '../shared/lib/localizeContent';
import { formatLocalizedDate, formatLocalizedNumber } from '../shared/lib/formatLocale';
import Icon from '../shared/ui/Icon';
import { lmsApi } from '../shared/api/lmsApi';
import { isDemoMode } from '../shared/api/repository';
import {
  DashboardAchievements,
  DashboardHero,
  DashboardMetrics,
} from '../features/learning/components/DashboardOverview';
import DashboardCourseGrid from '../features/learning/components/DashboardCourseGrid';
import DashboardAnalyticsRow from '../features/learning/components/DashboardAnalyticsRow';
import WeakTopicRecommendations from '../features/learning/components/WeakTopicRecommendations';
import WeeklyActivityChart from '../features/learning/components/WeeklyActivityChart';
import GoalTracker from '../features/learning/components/GoalTracker';
import StudentGuidedTour from '../features/learning/components/StudentGuidedTour';
import '../styles/dashboard-analytics.css';
import '../styles/weekly-activity-chart.css';
import '../styles/goal-tracker.css';
import '../styles/dashboard-announcements.css';
import '../styles/weak-topic-recommendations.css';
import '../styles/dashboard-workspace.css';

const copy = {
  en: {
    eyebrow: 'Your learning space',
    greeting: 'Welcome back, {name}',
    heroActive: 'Your next lesson is ready. Keep the momentum going.',
    heroEmpty: 'Choose your first course and start building practical skills.',
    heroComplete: 'You’ve completed your current courses. Explore what comes next.',
    continue: 'Continue lesson',
    browse: 'Browse courses',
    overall: 'Overall progress',
    completed: 'lessons complete',
    remaining: '{count} lessons left',
    overview: 'Learning overview',
    active: 'Active courses',
    average: 'Average progress',
    lessons: 'Lessons completed',
    saved: 'Saved courses',
    focus: 'Continue learning',
    focusTitle: 'Pick up where you left off',
    viewCourses: 'View my courses',
    lessonOf: '{current} of {total} lessons complete',
    courseProgress: 'Course progress',
    openCourse: 'Open course',
    emptyTitle: 'Your learning path starts here',
    emptyText: 'Explore a course, enroll, and your progress will appear here.',
    discover: 'Discover next',
    discoverTitle: 'Recommended for you',
    viewCatalog: 'View catalog',
    activity: 'Latest updates',
    activityTitle: 'Stay on track',
    allNotifications: 'All notifications',
    noActivity: 'No new updates. Your learning space is all clear.',
    quick: 'Quick actions',
    moreProgress: 'Study rhythm & milestones',
    moreProgressHint: 'Minutes studied, weekly activity and milestones',
    familyLinking: 'Family account linking',
    progress: 'Progress report',
    wishlist: 'Saved courses',
    profile: 'Profile settings',
    support: 'Get support',
    streak: 'Day streak',
    certificates: 'Certificates',
    achievements: 'Achievements',
    achievementsTitle: 'Your learning milestones',
    achievementProgress: '{progress} of {target}',
    earned: 'Earned',
    credentials: 'View certificates',
    assessmentHub: 'Assessments & assignments',
    noRecommendations: 'You are enrolled in every available course. Nice problem to have.',
    todaysPlan: "Today's focus",
    recommendationsEmptyTitle: 'Keep building your skills',
    recommendationsEmptyText: 'Continue your current courses while you wait for something new.',
    catalogEmptyText: 'New courses will appear here when they become available.',
    unread: 'Unread',
    notificationsEmptyTitle: 'You’re all caught up',
    nextLesson: 'Up next',
    studyTitle: 'Your study rhythm',
    studyHint: 'Small steps, steady progress',
    studyEstimate: 'Study time is estimated from completed lesson durations.',
    tools: 'Your workspace',
    goals: 'Learning goals',
    reviewCourse: 'Review course',
    courseDone: 'Completed',
    courseInProgress: 'In progress',
  },
  ar: {
    eyebrow: 'مساحة تعلمك',
    greeting: 'مرحباً بعودتك، {name}',
    heroActive: 'درسك التالي جاهز. واصل تقدمك بثبات.',
    heroEmpty: 'اختر دورتك الأولى وابدأ ببناء مهارات عملية.',
    heroComplete: 'أكملت دوراتك الحالية. استكشف خطوتك التالية في التعلم.',
    continue: 'تابع الدرس',
    browse: 'تصفح الدورات',
    overall: 'التقدم العام',
    completed: 'دروس مكتملة',
    remaining: '{count} دروس متبقية',
    overview: 'ملخص التعلم',
    active: 'دورات نشطة',
    average: 'متوسط التقدم',
    lessons: 'دروس مكتملة',
    saved: 'دورات محفوظة',
    focus: 'تابع التعلم',
    focusTitle: 'أكمل من حيث توقفت',
    viewCourses: 'عرض دوراتي',
    lessonOf: 'أكملت {current} من {total} دروس',
    courseProgress: 'تقدم الدورة',
    openCourse: 'افتح الدورة',
    emptyTitle: 'رحلتك التعليمية تبدأ هنا',
    emptyText: 'استكشف دورة وسجّل بها، وسيظهر تقدمك هنا.',
    discover: 'خطوتك التالية',
    discoverTitle: 'مقترح لك',
    viewCatalog: 'عرض كل الدورات',
    activity: 'آخر التحديثات',
    activityTitle: 'ابقَ على المسار',
    allNotifications: 'كل الإشعارات',
    noActivity: 'لا توجد تحديثات جديدة. كل شيء منظم.',
    quick: 'روابط سريعة',
    moreProgress: 'إيقاع مذاكرتك وإنجازاتك',
    moreProgressHint: 'دقائق المذاكرة ونشاط الأسبوع والإنجازات',
    familyLinking: 'ربط حساب ولي الأمر',
    progress: 'تقرير التقدم',
    wishlist: 'الدورات المحفوظة',
    profile: 'إعدادات الحساب',
    support: 'تواصل مع الدعم',
    streak: 'أيام متتالية',
    certificates: 'شهادات',
    achievements: 'الإنجازات',
    achievementsTitle: 'محطاتك التعليمية',
    achievementProgress: '{progress} من {target}',
    earned: 'مكتمل',
    credentials: 'عرض الشهادات',
    assessmentHub: 'التقييمات والمهام',
    noRecommendations: 'أنت مسجل في كل الدورات المتاحة. إنجاز رائع.',
    todaysPlan: 'تركيز اليوم',
    recommendationsEmptyTitle: 'واصل بناء مهاراتك',
    recommendationsEmptyText: 'تابع دوراتك الحالية إلى أن تتوفر دورات جديدة تناسبك.',
    catalogEmptyText: 'ستظهر الدورات الجديدة هنا عند توفرها.',
    unread: 'غير مقروء',
    notificationsEmptyTitle: 'أنت على اطلاع بكل جديد',
    nextLesson: 'درسك القادم',
    studyTitle: 'إيقاع تعلمك',
    studyHint: 'خطوات بسيطة وتقدم مستمر',
    studyEstimate: 'وقت الدراسة تقديري بناءً على مدة الدروس المكتملة.',
    tools: 'أدوات تعلمك',
    goals: 'الأهداف التعليمية',
    reviewCourse: 'راجع الدورة',
    courseDone: 'مكتملة',
    courseInProgress: 'قيد التعلم',
  },
};

function clampPercent(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return 0;
  return Math.min(100, Math.max(0, Math.round(number)));
}

export default function Dashboard() {
  const { studentOnboarding } = useOutletContext() || {};
  const { user } = useAuth();
  const { language } = useLanguage();
  const { courses } = useCatalog();
  const { enrolledIds, completedLessons, lessonWorkspace, getCourseProgress } = useLearning();
  const { wishlistIds, notifications } = useEngagement();
  const text = copy[language] || copy.en;
  const [learningSummary, setLearningSummary] = useState(null);
  const [goals, setGoals] = useState([]);
  const [goalError, setGoalError] = useState('');
  const saveGoals = async (next) => {
    try {
      setGoalError('');
      if (!isDemoMode) await lmsApi.saveGoals(next);
      setGoals(next);
      return true;
    } catch {
      setGoalError(
        language === 'ar'
          ? 'تعذر حفظ الهدف. حاول مرة أخرى.'
          : 'Your goal could not be saved. Try again.',
      );
      return false;
    }
  };
  useEffect(() => {
    if (isDemoMode || user?.role !== 'student') return;
    let active = true;
    lmsApi
      .learningSummary()
      .then((data) => {
        if (active) setLearningSummary(data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user?.role]);

  useEffect(() => {
    if (Array.isArray(learningSummary?.goals)) setGoals(learningSummary.goals);
  }, [learningSummary?.goals]);

  const activeCourses = useMemo(
    () =>
      courses
        .filter((course) => enrolledIds.includes(course.id))
        .map((course) => {
          const completed = course.lessons.filter((lesson) =>
            (completedLessons[course.id] || []).includes(lesson.id),
          ).length;
          const totalLessons = course.lessons.length;
          const progress = clampPercent(getCourseProgress(course.id));
          return {
            ...course,
            dashboardProgress: progress,
            dashboardCompletedLessons: completed,
            dashboardRemainingLessons: Math.max(totalLessons - completed, 0),
            dashboardNextLesson: resumeLesson(
              course,
              completedLessons[course.id] || [],
              lessonWorkspace,
            ),
          };
        })
        .sort((a, b) => {
          if (a.dashboardProgress === 100 && b.dashboardProgress !== 100) return 1;
          if (b.dashboardProgress === 100 && a.dashboardProgress !== 100) return -1;
          return b.dashboardProgress - a.dashboardProgress;
        }),
    [courses, enrolledIds, completedLessons, lessonWorkspace, getCourseProgress],
  );
  const completedCount = activeCourses.reduce(
    (total, course) => total + course.dashboardCompletedLessons,
    0,
  );
  const lessonCount = activeCourses.reduce((total, course) => total + course.lessons.length, 0);
  const averageProgress = activeCourses.length
    ? Math.round(
        activeCourses.reduce((total, course) => total + course.dashboardProgress, 0) /
          activeCourses.length,
      )
    : 0;
  const nextCourse =
    activeCourses.find((course) => course.dashboardProgress < 100) || activeCourses[0];
  const nextLesson = nextCourse?.dashboardNextLesson;
  const recommendations = courses
    .filter((course) => !enrolledIds.includes(course.id) && !wishlistIds.includes(course.id))
    .slice(0, 3);
  const fallbackRecommendations = courses
    .filter((course) => !enrolledIds.includes(course.id))
    .slice(0, 3);
  const dashboardRecommendations = recommendations.length
    ? recommendations
    : fallbackRecommendations;
  const recentNotifications = [...notifications]
    .sort((a, b) => (Date.parse(b.date) || 0) - (Date.parse(a.date) || 0))
    .slice(0, 3);
  const unreadCount = notifications.filter((item) => !item.isRead).length;
  const name = user?.name || '';
  const achievementCopy = {
    first_lesson:
      language === 'ar'
        ? ['الخطوة الأولى', 'أكمل أول درس.']
        : ['First step', 'Complete your first lesson.'],
    five_lessons:
      language === 'ar'
        ? ['زخم التعلم', 'أكمل خمسة دروس.']
        : ['Learning momentum', 'Complete five lessons.'],
    first_pass:
      language === 'ar'
        ? ['اختبار ناجح', 'اجتز أول تقييم.']
        : ['Assessment passed', 'Pass your first assessment.'],
    three_day_streak:
      language === 'ar'
        ? ['ثبات مستمر', 'تعلم ثلاثة أيام متتالية.']
        : ['Consistent learner', 'Learn for three consecutive days.'],
    first_certificate:
      language === 'ar'
        ? ['إنجاز موثق', 'احصل على أول شهادة.']
        : ['Verified achievement', 'Earn your first certificate.'],
  };

  if (user?.role === 'parent') return <Navigate to="/parent-dashboard" replace />;

  return (
    <main
      className="student-dashboard dashboard-workspace container page"
      aria-labelledby="student-dashboard-title"
    >
      <DashboardHero
        text={text}
        name={name}
        nextCourse={nextCourse}
        nextLesson={nextLesson}
        averageProgress={averageProgress}
        completedCount={completedCount}
        lessonCount={lessonCount}
        language={language}
      />
      <StudentGuidedTour key={user?.id ?? user?.email} onboarding={studentOnboarding} />
      <DashboardAnnouncements />
      <div className="dashboard-workspace-grid">
        <div className="dashboard-main-column">
          <DashboardCourseGrid
            courses={activeCourses}
            completedLessons={completedLessons}
            getCourseProgress={getCourseProgress}
            language={language}
            text={text}
          />
          <DashboardMetrics
            text={text}
            activeCount={activeCourses.length}
            averageProgress={averageProgress}
            completedCount={completedCount}
            language={language}
            learningSummary={{
              currentStreak: learningSummary?.currentStreak ?? 0,
              certificateCount: learningSummary?.certificateCount ?? 0,
            }}
          />
          <WeakTopicRecommendations />
          {/* Secondary progress detail is folded so "continue learning" leads the page. */}
          <details className="dashboard-more">
            <summary>
              <Icon name="chart" size={18} />
              <span>
                <strong>{text.moreProgress}</strong>
                <small>{text.moreProgressHint}</small>
              </span>
            </summary>
            <section className="dashboard-study-panel" aria-labelledby="dashboard-study-title">
              <header className="student-dashboard-section-heading">
                <div>
                  <span>{text.studyHint}</span>
                  <h2 id="dashboard-study-title">{text.studyTitle}</h2>
                </div>
                <Icon name="chart" size={21} />
              </header>
              <DashboardAnalyticsRow
                streakDays={learningSummary?.currentStreak ?? 0}
                totalMinutes={learningSummary?.studyMinutes ?? 0}
                weeklyMinutes={learningSummary?.weeklyMinutes ?? 0}
                language={language}
              />
              <WeeklyActivityChart weeklyActivity={learningSummary?.weeklyActivity} />
              <p className="dashboard-study-disclosure">
                <Icon name="clock" size={14} />
                {text.studyEstimate}
              </p>
            </section>
            <DashboardAchievements
              achievements={learningSummary?.achievements}
              labels={achievementCopy}
              text={text}
            />
          </details>
          <section
            className="student-dashboard-panel dashboard-next-panel"
            aria-labelledby="recommendations-title"
          >
            <header className="student-dashboard-section-heading">
              <div>
                <span>{text.discover}</span>
                <h2 id="recommendations-title">{text.discoverTitle}</h2>
              </div>
            </header>
            <div className="student-dashboard-recommendations">
              {dashboardRecommendations.length ? (
                dashboardRecommendations.map((course) => (
                  <Link key={course.id} to={`/courses/${course.id}`}>
                    <span>
                      <Icon name="code" />
                    </span>
                    <div>
                      <strong>{localizeContent(course, 'title', language)}</strong>
                      <small>
                        {course.level} · {course.duration}
                      </small>
                    </div>
                    <Icon name="arrow" size={16} className="directional-icon" />
                  </Link>
                ))
              ) : (
                <div className="dashboard-next-empty">
                  <span className="dashboard-next-icon">
                    <Icon name="book" size={24} />
                  </span>
                  <div>
                    <h3>{text.recommendationsEmptyTitle}</h3>
                    <p>
                      {activeCourses.length ? text.recommendationsEmptyText : text.catalogEmptyText}
                    </p>
                  </div>
                  {nextCourse && nextLesson && nextCourse.dashboardProgress < 100 && (
                    <Link
                      className="dashboard-next-action"
                      to={`/course-player/${nextCourse.id}?lesson=${nextLesson.id}`}
                    >
                      <span>
                        {text.continue}
                        <strong>{localizeContent(nextCourse, 'title', language)}</strong>
                      </span>
                      <Icon name="arrow" size={18} className="directional-icon" />
                    </Link>
                  )}
                </div>
              )}
            </div>
            <Link className="dashboard-panel-footer" to="/courses">
              {text.viewCatalog}
              <Icon name="arrow" size={16} className="directional-icon" />
            </Link>
          </section>
        </div>
        <aside className="dashboard-sidebar" aria-label={text.tools}>
          <nav className="student-dashboard-quick" aria-label={text.quick}>
            <header>
              <span>{text.tools}</span>
              <h2>{text.quick}</h2>
            </header>
            <Link to={nextCourse ? `/student-progress/${nextCourse.id}` : '/my-courses'}>
              <Icon name="chart" />
              {text.progress}
            </Link>
            <Link to="/wishlist">
              <Icon name="bookmark" />
              {text.wishlist}
              <small className="dashboard-tool-count">
                {formatLocalizedNumber(wishlistIds.length, language)}
              </small>
            </Link>
            <Link to="/profile">
              <Icon name="users" />
              {text.profile}
            </Link>
            <Link to="/credentials">
              <Icon name="award" />
              {text.credentials}
            </Link>
            <Link to="/my-assessments" data-tour="assessments">
              <Icon name="chart" />
              {text.assessmentHub}
            </Link>
            <Link to="/support" data-tour="support">
              <Icon name="help" />
              {text.support}
            </Link>
          </nav>
          <div className="dashboard-goals-panel">
            {goalError && (
              <p role="alert" className="field-error">
                {goalError}
              </p>
            )}
            <GoalTracker
              goals={goals}
              onAddGoal={(newGoal) => {
                return saveGoals([newGoal, ...goals]);
              }}
              onUpdateGoal={(goalId, newProgress) => {
                return saveGoals(
                  goals.map((goal) =>
                    goal.id === goalId ? { ...goal, current: newProgress } : goal,
                  ),
                );
              }}
            />
          </div>
          <aside
            className="student-dashboard-panel student-dashboard-activity"
            data-tour="updates"
            aria-labelledby="activity-title"
          >
            <header className="student-dashboard-section-heading">
              <div>
                <span>{text.activity}</span>
                <h2 id="activity-title">{text.activityTitle}</h2>
              </div>
              {unreadCount > 0 && (
                <span className="dashboard-unread-count">
                  {formatLocalizedNumber(unreadCount, language)} {text.unread}
                </span>
              )}
            </header>
            {notifications.length ? (
              <ul>
                {recentNotifications.map((item) => (
                  <li key={item.id} className={item.isRead ? 'is-read' : 'is-unread'}>
                    <Link className="dashboard-notice" to="/notifications">
                      <span className="dashboard-notice-icon">
                        <Icon name="bell" size={18} />
                      </span>
                      <span className="dashboard-notice-copy">
                        <strong dir="auto">{localizeContent(item, 'message', language)}</strong>
                        {item.date && Number.isFinite(Date.parse(item.date)) && (
                          <time dateTime={item.date}>
                            {formatLocalizedDate(item.date, language)}
                          </time>
                        )}
                      </span>
                      {!item.isRead && (
                        <span
                          className="dashboard-notice-dot"
                          role="img"
                          aria-label={text.unread}
                        />
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="dashboard-updates-empty">
                <Icon name="check" size={24} />
                <strong>{text.notificationsEmptyTitle}</strong>
                <p>{text.noActivity}</p>
              </div>
            )}
            <Link className="dashboard-panel-footer" to="/notifications">
              {text.allNotifications}
              <Icon name="arrow" size={15} className="directional-icon" />
            </Link>
          </aside>
          <details className="dashboard-more">
            <summary>
              <Icon name="users" size={18} />
              <span>
                <strong>{text.familyLinking}</strong>
              </span>
            </summary>
            <FamilyLinkingPanel role="student" />
          </details>
        </aside>
      </div>
    </main>
  );
}
