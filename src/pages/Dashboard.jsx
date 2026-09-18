import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../features/auth';
import { useCatalog } from '../features/catalog';
import { useLearning } from '../features/learning';
import { useEngagement } from '../features/engagement';
import FamilyLinkingPanel from '../features/engagement/components/FamilyLinkingPanel';
import DashboardAnnouncements from '../features/engagement/components/DashboardAnnouncements';
import { useLanguage } from '../i18n/LanguageContext';
import { localizeContent } from '../shared/lib/localizeContent';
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
import '../styles/dashboard-analytics.css';
import '../styles/weekly-activity-chart.css';
import '../styles/goal-tracker.css';
import '../styles/dashboard-announcements.css';
import '../styles/weak-topic-recommendations.css';

const copy = {
  en: {
    eyebrow: 'Your learning space',
    greeting: 'Welcome back, {name}',
    heroActive: 'Your next lesson is ready. Keep the momentum going.',
    heroEmpty: 'Choose your first course and start building practical skills.',
    continue: 'Continue lesson',
    browse: 'Browse courses',
    overall: 'Overall progress',
    completed: 'lessons complete',
    overview: 'Learning overview',
    active: 'Active courses',
    average: 'Average progress',
    lessons: 'Lessons completed',
    saved: 'Saved courses',
    focus: 'Continue learning',
    focusTitle: 'Pick up where you left off',
    viewCourses: 'View my courses',
    lessonOf: 'Lesson {current} of {total}',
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
    progress: 'Progress report',
    wishlist: 'Saved courses',
    profile: 'Profile settings',
    streak: 'Day streak',
    certificates: 'Certificates',
    achievements: 'Achievements',
    achievementsTitle: 'Your learning milestones',
    achievementProgress: '{progress} of {target}',
    earned: 'Earned',
    credentials: 'View certificates',
    assessmentHistory: 'Assessment history',
  },
  ar: {
    eyebrow: 'مساحة تعلمك',
    greeting: 'مرحباً بعودتك، {name}',
    heroActive: 'درسك التالي جاهز. واصل تقدمك بثبات.',
    heroEmpty: 'اختر دورتك الأولى وابدأ ببناء مهارات عملية.',
    continue: 'تابع الدرس',
    browse: 'تصفح الدورات',
    overall: 'التقدم العام',
    completed: 'دروس مكتملة',
    overview: 'ملخص التعلم',
    active: 'دورات نشطة',
    average: 'متوسط التقدم',
    lessons: 'دروس مكتملة',
    saved: 'دورات محفوظة',
    focus: 'تابع التعلم',
    focusTitle: 'أكمل من حيث توقفت',
    viewCourses: 'عرض دوراتي',
    lessonOf: 'الدرس {current} من {total}',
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
    progress: 'تقرير التقدم',
    wishlist: 'الدورات المحفوظة',
    profile: 'إعدادات الحساب',
    streak: 'أيام متتالية',
    certificates: 'شهادات',
    achievements: 'الإنجازات',
    achievementsTitle: 'محطاتك التعليمية',
    achievementProgress: '{progress} من {target}',
    earned: 'مكتمل',
    credentials: 'عرض الشهادات',
    assessmentHistory: 'سجل التقييمات',
  },
};

export default function Dashboard() {
  const { user } = useAuth();
  const { language } = useLanguage();
  const { courses } = useCatalog();
  const { enrolledIds, completedLessons, getCourseProgress } = useLearning();
  const { wishlistIds, notifications } = useEngagement();
  const text = copy[language] || copy.en;
  const [learningSummary, setLearningSummary] = useState(null);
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

  const activeCourses = useMemo(
    () => courses.filter((course) => enrolledIds.includes(course.id)),
    [courses, enrolledIds],
  );
  const completedCount = activeCourses.reduce(
    (total, course) => total + (completedLessons[course.id]?.length || 0),
    0,
  );
  const lessonCount = activeCourses.reduce((total, course) => total + course.lessons.length, 0);
  const averageProgress = activeCourses.length
    ? Math.round(
        activeCourses.reduce((total, course) => total + getCourseProgress(course.id), 0) /
          activeCourses.length,
      )
    : 0;
  const nextCourse =
    activeCourses.find((course) => getCourseProgress(course.id) < 100) || activeCourses[0];
  const nextLesson =
    nextCourse?.lessons.find(
      (lesson) => !(completedLessons[nextCourse.id] || []).includes(lesson.id),
    ) || nextCourse?.lessons[0];
  const recommendations = courses.filter((course) => !enrolledIds.includes(course.id)).slice(0, 3);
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
    <main className="student-dashboard container page" aria-labelledby="student-dashboard-title">
      <DashboardHero
        text={text}
        name={name}
        nextCourse={nextCourse}
        nextLesson={nextLesson}
        averageProgress={averageProgress}
        completedCount={completedCount}
        lessonCount={lessonCount}
      />
      <DashboardAnnouncements />
      <DashboardAnalyticsRow
        streakDays={learningSummary?.streak ?? 0}
        totalMinutes={learningSummary?.totalMinutes ?? 0}
        weeklyMinutes={learningSummary?.weeklyMinutes ?? 0}
        averageProgress={averageProgress}
      />
      <WeeklyActivityChart weeklyActivity={learningSummary?.weeklyActivity} />
      <WeakTopicRecommendations />
      <GoalTracker
        goals={learningSummary?.goals || []}
        onAddGoal={(newGoal) => {
          // In a real app, this would persist to backend
          console.log('Goal added:', newGoal);
        }}
        onUpdateGoal={(goalId, newProgress) => {
          // In a real app, this would persist to backend
          console.log('Goal updated:', goalId, newProgress);
        }}
      />
      <DashboardAchievements
        achievements={learningSummary?.achievements}
        labels={achievementCopy}
        text={text}
      />
      <DashboardCourseGrid
        courses={activeCourses}
        completedLessons={completedLessons}
        getCourseProgress={getCourseProgress}
        language={language}
        text={text}
      />

      <div className="student-dashboard-lower-grid">
        <section className="student-dashboard-panel" aria-labelledby="recommendations-title">
          <header className="student-dashboard-section-heading">
            <div>
              <span>{text.discover}</span>
              <h2 id="recommendations-title">{text.discoverTitle}</h2>
            </div>
            <Link to="/courses">{text.viewCatalog}</Link>
          </header>
          <div className="student-dashboard-recommendations">
            {recommendations.map((course) => (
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
            ))}
          </div>
        </section>
        <aside
          className="student-dashboard-panel student-dashboard-activity"
          aria-labelledby="activity-title"
        >
          <header className="student-dashboard-section-heading">
            <div>
              <span>{text.activity}</span>
              <h2 id="activity-title">{text.activityTitle}</h2>
            </div>
          </header>
          {notifications.length ? (
            <ul>
              {notifications.slice(0, 3).map((item) => (
                <li key={item.id}>
                  <span />
                  <div>
                    <strong>{item.message}</strong>
                    <time>{item.date}</time>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="student-dashboard-no-activity">{text.noActivity}</p>
          )}
          <Link to="/notifications">
            {text.allNotifications}
            <Icon name="arrow" size={15} className="directional-icon" />
          </Link>
        </aside>
      </div>

      <FamilyLinkingPanel role="student" />

      <nav className="student-dashboard-quick" aria-label={text.quick}>
        <span>{text.quick}</span>
        <Link to={nextCourse ? `/student-progress/${nextCourse.id}` : '/my-courses'}>
          <Icon name="chart" />
          {text.progress}
        </Link>
        <Link to="/wishlist">
          <Icon name="bookmark" />
          {text.wishlist}
        </Link>
        <Link to="/profile">
          <Icon name="users" />
          {text.profile}
        </Link>
        <Link to="/credentials">
          <Icon name="award" />
          {text.credentials}
        </Link>
        <Link to="/assessment-history">
          <Icon name="chart" />
          {text.assessmentHistory}
        </Link>
      </nav>
    </main>
  );
}
