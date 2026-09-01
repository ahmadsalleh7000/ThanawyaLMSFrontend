import { useMemo } from 'react';
import Icon from '../../../shared/ui/Icon';

const copy = {
  en: {
    streak: 'Day streak',
    keepItGoing: 'Keep it going!',
    totalHours: 'Total hours',
    hoursLearning: 'Hours learning',
    weeklyPace: 'Weekly pace',
    perWeek: 'per week',
    overallProgress: 'Overall progress',
    complete: 'complete',
  },
  ar: {
    streak: 'أيام متتالية',
    keepItGoing: 'واصل التقدم!',
    totalHours: 'إجمالي الساعات',
    hoursLearning: 'ساعات التعلم',
    weeklyPace: 'الوتيرة الأسبوعية',
    perWeek: 'في الأسبوع',
    overallProgress: 'التقدم العام',
    complete: 'اكتمل',
  },
};

/**
 * DashboardAnalyticsRow
 * Displays key learning metrics: streak, total hours, weekly pace, overall progress
 * 
 * Props:
 *   - streakDays: number of consecutive learning days
 *   - totalMinutes: total learning time in minutes
 *   - weeklyMinutes: this week's learning time in minutes
 *   - averageProgress: overall course completion percentage (0-100)
 *   - language: 'en' or 'ar'
 */
export default function DashboardAnalyticsRow({
  streakDays = 0,
  totalMinutes = 0,
  weeklyMinutes = 0,
  averageProgress = 0,
  language = 'en',
}) {
  const text = copy[language] || copy.en;

  const totalHours = useMemo(
    () => Math.round(totalMinutes / 60 * 10) / 10,
    [totalMinutes]
  );

  const weeklyHours = useMemo(
    () => Math.round(weeklyMinutes / 60 * 10) / 10,
    [weeklyMinutes]
  );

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
    {
      icon: 'target',
      label: text.overallProgress,
      value: `${averageProgress}%`,
      subtext: text.complete,
    },
  ];

  return (
    <section className="dashboard-analytics" aria-label="Learning analytics">
      {analyticsCards.map((card) => (
        <article
          key={card.label}
          className={`analytics-card ${card.highlight ? 'is-highlight' : ''}`}
        >
          <span className="analytics-icon" aria-hidden="true">
            <Icon name={card.icon} size={20} />
          </span>
          <div className="analytics-content">
            <strong className="analytics-value">{card.value}</strong>
            <small className="analytics-label">{card.label}</small>
            <small className="analytics-subtext">{card.subtext}</small>
          </div>
        </article>
      ))}
    </section>
  );
}
