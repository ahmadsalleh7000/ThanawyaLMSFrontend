import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import { getApiError } from '../shared/api/client';
import { lmsApi } from '../shared/api/lmsApi';
import { isDemoMode } from '../shared/api/repository';
import { EmptyState, ErrorState, LoadingState } from '../shared/ui/StatusState';
import Icon from '../shared/ui/Icon';
import { formatLocalizedDate, intlLocale } from '../shared/lib/formatLocale';
import '../styles/planner.css';
import '../styles/work-page-header.css';

const copy = {
  en: {
    eyebrow: 'Plan your week',
    title: 'Your learning planner',
    subtitle: 'Know what to study today and keep your weekly momentum visible.',
    today: 'Today’s learning tasks',
    todayHint: 'A focused next step from each active course.',
    deadlines: 'Upcoming assessments',
    deadlinesHint: 'Published deadlines from your active courses.',
    goal: 'Weekly study goal',
    minutes: 'minutes',
    remaining: 'minutes remaining',
    done: 'Goal completed',
    streak: 'Learning streak',
    days: 'days',
    history: 'Last 28 days',
    achievements: 'Achievements and badges',
    leaderboard: 'Weekly leaderboard',
    leaderboardHint: 'Optional and privacy-safe. Only your first name and initial appear.',
    join: 'Join leaderboard',
    leave: 'Leave leaderboard',
    rank: 'Rank',
    noTasks: 'Your tasks are clear for today.',
    noDeadlines: 'No upcoming assessment deadlines.',
    open: 'Start task',
    assessment: 'Open assessment',
    first_lesson: 'First step',
    five_lessons: 'Momentum builder',
    ten_lessons: 'Committed learner',
    first_pass: 'Assessment winner',
    first_certificate: 'Certified learner',
    earned: 'Earned',
  },
  ar: {
    eyebrow: 'خطط لأسبوعك',
    title: 'مخطط تعلمك',
    subtitle: 'اعرف ماذا تدرس اليوم وتابع تقدم هدفك الأسبوعي.',
    today: 'مهام تعلم اليوم',
    todayHint: 'خطوة مركزة تالية من كل دورة نشطة.',
    deadlines: 'التقييمات القادمة',
    deadlinesHint: 'المواعيد المنشورة لدوراتك النشطة.',
    goal: 'هدف المذاكرة الأسبوعي',
    minutes: 'دقيقة',
    remaining: 'دقيقة متبقية',
    done: 'اكتمل الهدف',
    streak: 'سلسلة التعلم',
    days: 'أيام',
    history: 'آخر 28 يوماً',
    achievements: 'الإنجازات والشارات',
    leaderboard: 'ترتيب الأسبوع',
    leaderboardHint: 'اختياري ويحمي الخصوصية. يظهر اسمك الأول وحرف فقط.',
    join: 'الانضمام للترتيب',
    leave: 'مغادرة الترتيب',
    rank: 'الترتيب',
    noTasks: 'أنهيت مهام اليوم المقترحة.',
    noDeadlines: 'لا توجد مواعيد تقييم قادمة.',
    open: 'ابدأ المهمة',
    assessment: 'فتح التقييم',
    first_lesson: 'الخطوة الأولى',
    five_lessons: 'زخم التعلم',
    ten_lessons: 'متعلم ملتزم',
    first_pass: 'متفوق التقييم',
    first_certificate: 'متعلم معتمد',
    earned: 'مكتملة',
  },
};
const demo = {
  todayTasks: [],
  deadlines: [],
  weeklyGoal: { targetMinutes: 120, completedMinutes: 45, percent: 38 },
  streak: {
    current: 3,
    history: Array.from({ length: 28 }, (_, i) => ({
      date: new Date(Date.now() - (27 - i) * 86400000).toISOString().slice(0, 10),
      active: i % 3 !== 0,
      count: i % 3 !== 0 ? 1 : 0,
    })),
  },
  achievements: [
    { key: 'first_lesson', progress: 1, target: 1, earned: true },
    { key: 'five_lessons', progress: 3, target: 5, earned: false },
  ],
  leaderboard: { enabled: false, entries: [] },
};
export default function Planner() {
  const { language } = useLanguage(),
    text = copy[language] || copy.en;
  const [data, setData] = useState(null),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(false);
  const load = useCallback(() => {
    setError('');
    (isDemoMode ? Promise.resolve(demo) : lmsApi.planner())
      .then(setData)
      .catch((e) => setError(getApiError(e)));
  }, []);
  useEffect(load, [load]);
  if (!data && !error) return <LoadingState />;
  if (!data) return <ErrorState message={error} onRetry={load} />;
  const toggle = async () => {
    setBusy(true);
    try {
      if (!isDemoMode) await lmsApi.setLeaderboardPreference(!data.leaderboard.enabled);
      await load();
      if (isDemoMode)
        setData({ ...data, leaderboard: { enabled: !data.leaderboard.enabled, entries: [] } });
    } catch (e) {
      setError(getApiError(e));
    } finally {
      setBusy(false);
    }
  };
  const formatDate = (value) =>
    formatLocalizedDate(value, language, { day: 'numeric', month: 'short' });
  return (
    <main className="planner-page container page">
      <header className="planner-hero">
        <span>
          <Icon name="chart" size={26} />
        </span>
        <div>
          <small>{text.eyebrow}</small>
          <h1>{text.title}</h1>
          <p>{text.subtitle}</p>
        </div>
        <div
          className="planner-goal-ring"
          style={{ '--goal': `${data.weeklyGoal.percent * 3.6}deg` }}
        >
          <strong>{data.weeklyGoal.percent}%</strong>
        </div>
      </header>
      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}
      <section className="planner-bento">
        <article className="planner-panel planner-tasks">
          <header>
            <span>
              <Icon name="check" />
            </span>
            <div>
              <h2>{text.today}</h2>
              <p>{text.todayHint}</p>
            </div>
          </header>
          {data.todayTasks.length ? (
            <div>
              {data.todayTasks.map((task) => (
                <article key={`${task.courseId}-${task.id}`}>
                  <span>
                    <Icon name="play" />
                  </span>
                  <div>
                    <small>
                      {language === 'ar' ? task.course : task.courseEn} · {task.durationMinutes}{' '}
                      {text.minutes}
                    </small>
                    <h3>{language === 'ar' ? task.title : task.titleEn}</h3>
                  </div>
                  <Link to={task.url}>
                    {text.open}
                    <Icon name="arrow" className="directional-icon" size={15} />
                  </Link>
                </article>
              ))}
            </div>
          ) : (
            <EmptyState message={text.noTasks} />
          )}
        </article>
        <article className="planner-panel planner-weekly">
          <header>
            <span>
              <Icon name="clock" />
            </span>
            <div>
              <h2>{text.goal}</h2>
              <p>
                {data.weeklyGoal.completedMinutes} / {data.weeklyGoal.targetMinutes} {text.minutes}
              </p>
            </div>
          </header>
          <div
            className="planner-goal-track"
            role="progressbar"
            aria-valuenow={data.weeklyGoal.percent}
            aria-valuemin="0"
            aria-valuemax="100"
          >
            <span style={{ width: `${data.weeklyGoal.percent}%` }} />
          </div>
          <strong>
            {data.weeklyGoal.percent >= 100
              ? text.done
              : `${Math.max(0, data.weeklyGoal.targetMinutes - data.weeklyGoal.completedMinutes)} ${text.remaining}`}
          </strong>
          <Link to="/onboarding">{language === 'ar' ? 'تعديل الهدف' : 'Edit goal'}</Link>
        </article>
        <article className="planner-panel planner-streak">
          <header>
            <span>
              <Icon name="award" />
            </span>
            <div>
              <h2>{text.streak}</h2>
              <p>
                <strong>{data.streak.current}</strong> {text.days}
              </p>
            </div>
          </header>
          <small>{text.history}</small>
          <div className="streak-calendar" aria-label={text.history}>
            {data.streak.history.map((day) => (
              <span
                key={day.date}
                className={day.active ? 'active' : ''}
                title={`${day.date}: ${day.count}`}
              >
                <i>{new Date(`${day.date}T12:00:00`).getDate()}</i>
              </span>
            ))}
          </div>
        </article>
        <article className="planner-panel planner-deadlines">
          <header>
            <span>
              <Icon name="bell" />
            </span>
            <div>
              <h2>{text.deadlines}</h2>
              <p>{text.deadlinesHint}</p>
            </div>
          </header>
          {data.deadlines.length ? (
            <div>
              {data.deadlines.map((item) => (
                <article key={item.id}>
                  <time dateTime={item.dueAt}>
                    <strong>{formatDate(item.dueAt)}</strong>
                  </time>
                  <div>
                    <h3>{language === 'ar' ? item.course : item.courseEn}</h3>
                    <small>
                      {new Intl.RelativeTimeFormat(intlLocale(language), {
                        numeric: 'auto',
                      }).format(Math.ceil((new Date(item.dueAt) - new Date()) / 86400000), 'day')}
                    </small>
                  </div>
                  <Link to={item.url}>{text.assessment}</Link>
                </article>
              ))}
            </div>
          ) : (
            <EmptyState message={text.noDeadlines} />
          )}
        </article>
      </section>
      <section className="planner-panel planner-achievements">
        <header>
          <span>
            <Icon name="award" />
          </span>
          <h2>{text.achievements}</h2>
        </header>
        <div>
          {data.achievements.map((item) => (
            <article className={item.earned ? 'earned' : ''} key={item.key}>
              <span>
                <Icon name={item.earned ? 'award' : 'lock'} />
              </span>
              <h3>{text[item.key] || item.key}</h3>
              <div
                role="progressbar"
                aria-valuenow={Math.round((item.progress / item.target) * 100)}
                aria-valuemin="0"
                aria-valuemax="100"
              >
                <i style={{ width: `${(item.progress / item.target) * 100}%` }} />
              </div>
              <small>{item.earned ? text.earned : `${item.progress}/${item.target}`}</small>
            </article>
          ))}
        </div>
      </section>
      <section className="planner-panel planner-leaderboard">
        <header>
          <span>
            <Icon name="users" />
          </span>
          <div>
            <h2>{text.leaderboard}</h2>
            <p>{text.leaderboardHint}</p>
          </div>
          <button className="button button-secondary" disabled={busy} onClick={toggle}>
            {data.leaderboard.enabled ? text.leave : text.join}
          </button>
        </header>
        {data.leaderboard.enabled && (
          <ol>
            {data.leaderboard.entries.map((entry) => (
              <li className={entry.isCurrentUser ? 'current' : ''} key={entry.studentId}>
                <strong>#{entry.rank}</strong>
                <span>{entry.name}</span>
                <small>
                  {entry.minutes} {text.minutes}
                </small>
              </li>
            ))}
          </ol>
        )}
      </section>
    </main>
  );
}
