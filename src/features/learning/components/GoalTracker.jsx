import { useState } from 'react';
import { useLanguage } from '../../../i18n/LanguageContext';
import Icon from '../../../shared/ui/Icon';

/**
 * GoalTracker
 * Goal setting and progress tracking widget for student dashboard.
 * Allows students to set personal learning goals and visualize progress.
 *
 * @param {Array<{id: string, title: string, target: number, current: number, deadline: string, category: string}>} goals - Active learning goals
 * @param {Function} onAddGoal - Callback when user adds a new goal
 * @param {Function} onUpdateGoal - Callback when user updates goal progress
 * @returns {ReactNode}
 */
export default function GoalTracker({ goals = [], onAddGoal, onUpdateGoal }) {
  const { language } = useLanguage();
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ title: '', target: 5, category: 'courses' });

  const labels =
    language === 'ar'
      ? {
          goals: 'أهدافك التعليمية',
          goalsHint: 'ضع أهدافاً لنفسك وحافظ على دافعيتك',
          noGoals: 'لم تضع أهدافاً بعد',
          noGoalsHint: 'ابدأ بهدف بسيط لتحفيز نفسك!',
          addGoal: '+ إضافة هدف',
          courseGoal: 'أكمل {n} كورس',
          lessonGoal: 'أكمل {n} درس',
          hoursGoal: 'تعلم {n} ساعة',
          dayGoal: 'تعلم {n} أيام متتالية',
          complete: 'مكتمل! 🎉',
          daysLeft: '{days}د متبقي',
          formTitle: 'عنوان الهدف',
          formTarget: 'العدد المستهدف',
          formCategory: 'نوع الهدف',
          formDeadline: 'الموعد النهائي',
          coursesOption: 'كورسات',
          lessonsOption: 'دروس',
          hoursOption: 'ساعات',
          daysOption: 'أيام متتالية',
          save: 'حفظ الهدف',
          cancel: 'إلغاء',
          motivation: [
            'رائع! استمر في المحاولة بنفس الحماس.',
            'تقدم جيد! لا تتوقف عن الاستمرار.',
            'أنت في الطريق الصحيح!',
            'تقريباً انتهيت! ابذل جهداً إضافياً.',
          ],
        }
      : {
          goals: 'Your Learning Goals',
          goalsHint: 'Set goals to stay motivated and track progress',
          noGoals: "You haven't set any goals yet",
          noGoalsHint: 'Start with a simple goal to keep yourself engaged!',
          addGoal: '+ Add Goal',
          courseGoal: 'Complete {n} courses',
          lessonGoal: 'Complete {n} lessons',
          hoursGoal: 'Learn {n} hours',
          dayGoal: 'Learn for {n} consecutive days',
          complete: 'Completed! 🎉',
          daysLeft: '{days}d left',
          formTitle: 'Goal title',
          formTarget: 'Target number',
          formCategory: 'Goal type',
          formDeadline: 'Deadline',
          coursesOption: 'Courses',
          lessonsOption: 'Lessons',
          hoursOption: 'Hours',
          daysOption: 'Consecutive days',
          save: 'Save Goal',
          cancel: 'Cancel',
          motivation: [
            'Great! Keep up the momentum!',
            'Good progress! You\'re almost there.',
            "You're on the right track!",
            'Almost done! Push for the finish line.',
          ],
        };

  const getGoalLabel = (goal) => {
    const labelMap = {
      courses: labels.courseGoal,
      lessons: labels.lessonGoal,
      hours: labels.hoursGoal,
      days: labels.dayGoal,
    };
    return (labelMap[goal.category] || goal.title).replace('{n}', goal.target);
  };

  const getDaysRemaining = (deadline) => {
    if (!deadline) return null;
    const now = new Date();
    const end = new Date(deadline);
    const days = Math.ceil((end - now) / (1000 * 60 * 60 * 24));
    return days > 0 ? days : 0;
  };

  const getMotivation = (progress) => {
    const index = Math.min(Math.floor((progress / 100) * 3), 3);
    return labels.motivation[index] || labels.motivation[0];
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onAddGoal) {
      onAddGoal({
        ...formData,
        id: `goal-${Date.now()}`,
        current: 0,
        deadline: formData.deadline || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      });
    }
    setFormData({ title: '', target: 5, category: 'courses' });
    setShowForm(false);
  };

  const safeGoals = Array.isArray(goals) ? goals : [];

  return (
    <section className="goal-tracker">
      <div className="goal-tracker-header">
        <div>
          <small>{labels.goalsHint}</small>
          <h3>{labels.goals}</h3>
        </div>
        <button
          className="goal-add-button"
          onClick={() => setShowForm(!showForm)}
          aria-expanded={showForm}
          title={labels.addGoal}
        >
          <Icon name="plus" size={18} />
          <span className="add-text">{labels.addGoal}</span>
        </button>
      </div>

      {showForm && (
        <form className="goal-form" onSubmit={handleSubmit}>
          <fieldset>
            <legend>{language === 'ar' ? 'أنشئ هدفاً جديداً' : 'Create a new goal'}</legend>

            <div className="form-group">
              <label>{labels.formCategory}</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                required
              >
                <option value="courses">{labels.coursesOption}</option>
                <option value="lessons">{labels.lessonsOption}</option>
                <option value="hours">{labels.hoursOption}</option>
                <option value="days">{labels.daysOption}</option>
              </select>
            </div>

            <div className="form-group">
              <label>{labels.formTarget}</label>
              <input
                type="number"
                min="1"
                max="100"
                value={formData.target}
                onChange={(e) => setFormData({ ...formData, target: parseInt(e.target.value) })}
                required
              />
            </div>

            <div className="form-group">
              <label>{labels.formDeadline}</label>
              <input
                type="date"
                onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
              />
            </div>

            <div className="form-actions">
              <button type="submit" className="button button-primary">
                {labels.save}
              </button>
              <button
                type="button"
                className="button button-secondary"
                onClick={() => {
                  setShowForm(false);
                  setFormData({ title: '', target: 5, category: 'courses' });
                }}
              >
                {labels.cancel}
              </button>
            </div>
          </fieldset>
        </form>
      )}

      {safeGoals.length > 0 ? (
        <div className="goals-list">
          {safeGoals.map((goal) => {
            const progress = goal.target > 0 ? (goal.current / goal.target) * 100 : 0;
            const daysLeft = getDaysRemaining(goal.deadline);
            const isCompleted = progress >= 100;

            return (
              <div key={goal.id} className={`goal-item is-${isCompleted ? 'completed' : 'active'}`}>
                <div className="goal-content">
                  <div className="goal-text">
                    <h4 className="goal-title">{getGoalLabel(goal)}</h4>
                    <p className="goal-progress">
                      {goal.current} / {goal.target}
                    </p>
                  </div>

                  <div className="goal-bar-container">
                    <div className="goal-bar">
                      <div
                        className="goal-bar-fill"
                        style={{ width: `${Math.min(progress, 100)}%` }}
                      />
                    </div>
                    <span className="goal-percentage">
                      {Math.round(progress)}%
                    </span>
                  </div>

                  <div className="goal-meta">
                    {isCompleted ? (
                      <span className="goal-complete">{labels.complete}</span>
                    ) : (
                      <>
                        {daysLeft !== null && daysLeft > 0 && (
                          <span className="goal-deadline">
                            {labels.daysLeft.replace('{days}', daysLeft)}
                          </span>
                        )}
                        <span className="goal-motivation">
                          {getMotivation(progress)}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                {!isCompleted && onUpdateGoal && (
                  <button
                    className="goal-increment"
                    onClick={() =>
                      onUpdateGoal(goal.id, Math.min(goal.current + 1, goal.target))
                    }
                    title={language === 'ar' ? 'أضف تقدماً' : 'Add progress'}
                  >
                    <Icon name="plus" size={16} />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="goals-empty">
          <Icon name="target" size={48} />
          <p>{labels.noGoals}</p>
          <small>{labels.noGoalsHint}</small>
        </div>
      )}
    </section>
  );
}
