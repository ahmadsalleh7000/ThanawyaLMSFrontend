import { useMemo } from 'react';
import Icon from '../../../shared/ui/Icon';
import { formatLocalizedNumber } from '../../../shared/lib/formatLocale';

const copy = {
  en: {
    streak: 'Day streak',
    keepItGoing: 'Keep it going!',
    totalHours: 'Estimated study hours',
    hoursLearning: 'From completed lessons',
    weeklyPace: 'Estimated weekly hours',
    perWeek: 'per week',
  },
  ar: {
    streak: 'أيام متتالية',
    keepItGoing: 'واصل التقدم!',
    totalHours: 'ساعات الدراسة التقديرية',
    hoursLearning: 'من الدروس المكتملة',
    weeklyPace: 'الساعات الأسبوعية التقديرية',
    perWeek: 'في الأسبوع',
  },
};

/**
 * DashboardAnalyticsRow
 * Displays study streak and estimated total/weekly study time.
 *
 * Props:
 *   - streakDays: number of consecutive learning days
 *   - totalMinutes: total learning time in minutes
 *   - weeklyMinutes: this week's learning time in minutes
 *   - language: 'en' or 'ar'
 */
export default function DashboardAnalyticsRow({
  streakDays = 0,
  totalMinutes = 0,
  weeklyMinutes = 0,
  language = 'en',
}) {
  const text = copy[language] || copy.en;

  const totalHours = useMemo(() => Math.round((totalMinutes / 60) * 10) / 10, [totalMinutes]);

  const weeklyHours = useMemo(() => Math.round((weeklyMinutes / 60) * 10) / 10, [weeklyMinutes]);

  const analyticsCards = [
    {
      icon: 'flame',
      label: text.streak,
      value: streakDays,
      subtext: text.keepItGoing,
      highlight: streakDays >= 7,
    },
    {
      icon: 'clock',
      label: text.totalHours,
      value: totalHours,
      subtext: text.hoursLearning,
    },
    {
      icon: 'calendar',
      label: text.weeklyPace,
      value: weeklyHours,
      subtext: text.perWeek,
    },
  ];

  return (
    <section
      className="dashboard-analytics"
      aria-label={language === 'ar' ? 'تحليلات التعلم' : 'Learning analytics'}
    >
      {analyticsCards.map((card) => (
        <article
          key={card.label}
          className={`analytics-card ${card.highlight ? 'is-highlight' : ''}`}
        >
          <span className="analytics-icon" aria-hidden="true">
            <Icon name={card.icon} size={20} />
          </span>
          <div className="analytics-content">
            <strong className="analytics-value">
              {formatLocalizedNumber(card.value, language)}
            </strong>
            <small className="analytics-label">{card.label}</small>
            <small className="analytics-subtext">{card.subtext}</small>
          </div>
        </article>
      ))}
    </section>
  );
}
