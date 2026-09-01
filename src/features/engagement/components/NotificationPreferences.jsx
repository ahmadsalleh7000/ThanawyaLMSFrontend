import { useEffect, useState } from 'react';
import { getApiError } from '../../../shared/api/client';
import { lmsApi } from '../../../shared/api/lmsApi';
import Icon from '../../../shared/ui/Icon';
import AppSelect from '../../../shared/ui/AppSelect';
import { toast } from 'sonner';

const copy = {
  en: {
    title: 'Notification preferences',
    hint: 'Choose useful updates and protect your quiet time.',
    payment: 'Payment updates',
    paymentHint: 'Review decisions and receipt requests.',
    course: 'Course updates',
    courseHint: 'Important changes to your enrolled courses.',
    reminder: 'Learning reminders',
    reminderHint: 'One reminder when you have not studied that day.',
    parent: 'Parent progress summary',
    parentHint: 'A weekly summary for linked students.',
    quiet: 'Quiet hours',
    quietHint: 'Reminders and summaries wait until quiet hours end.',
    from: 'From',
    to: 'To',
    reminderTime: 'Reminder time',
    summaryDay: 'Summary day',
    save: 'Save preferences',
    saving: 'Saving…',
    saved: 'Preferences saved.',
    days: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  },
  ar: {
    title: 'تفضيلات الإشعارات',
    hint: 'اختر التحديثات المفيدة وحافظ على وقت هدوئك.',
    payment: 'تحديثات الدفع',
    paymentHint: 'قرارات المراجعة وطلبات تصحيح الإيصال.',
    course: 'تحديثات الدورات',
    courseHint: 'التغييرات المهمة في دوراتك.',
    reminder: 'تذكيرات التعلم',
    reminderHint: 'تذكير واحد إذا لم تدرس في هذا اليوم.',
    parent: 'ملخص تقدم الطلاب',
    parentHint: 'ملخص أسبوعي للطلاب المرتبطين.',
    quiet: 'ساعات الهدوء',
    quietHint: 'تنتظر التذكيرات والملخصات حتى نهاية وقت الهدوء.',
    from: 'من',
    to: 'إلى',
    reminderTime: 'وقت التذكير',
    summaryDay: 'يوم الملخص',
    save: 'حفظ التفضيلات',
    saving: 'جارٍ الحفظ…',
    saved: 'تم حفظ التفضيلات.',
    days: ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'],
  },
};

export default function NotificationPreferences({ language, role }) {
  const text = copy[language] || copy.en;
  const [value, setValue] = useState(null);
  const [state, setState] = useState({ busy: false, message: '', error: '' });
  useEffect(() => {
    lmsApi
      .notificationPreferences()
      .then(setValue)
      .catch((error) => setState((current) => ({ ...current, error: getApiError(error) })));
  }, []);
  if (!value) return null;
  const set = (key, next) => setValue((current) => ({ ...current, [key]: next }));
  const save = async () => {
    setState({ busy: true, message: '', error: '' });
    try {
      const result = await lmsApi.updateNotificationPreferences({
        payment_updates: value.paymentUpdates,
        course_updates: value.courseUpdates,
        learning_reminders: value.learningReminders,
        parent_progress_summaries: value.parentProgressSummaries,
        quiet_hours_enabled: value.quietHoursEnabled,
        quiet_hours_start: value.quietHoursStart,
        quiet_hours_end: value.quietHoursEnd,
        reminder_time: value.reminderTime,
        weekly_summary_day: value.weeklySummaryDay,
        timezone: value.timezone,
      });
      setValue(result);
      setState({ busy: false, message: '', error: '' });
      toast.success(text.saved);
    } catch (error) {
      setState({ busy: false, message: '', error: getApiError(error) });
    }
  };
  const toggles = [
    ['paymentUpdates', text.payment, text.paymentHint],
    ['courseUpdates', text.course, text.courseHint],
    ...(role === 'student' ? [['learningReminders', text.reminder, text.reminderHint]] : []),
    ...(role === 'parent' ? [['parentProgressSummaries', text.parent, text.parentHint]] : []),
    ['quietHoursEnabled', text.quiet, text.quietHint],
  ];
  return (
    <section className="notification-preferences" aria-labelledby="notification-preferences-title">
      <header>
        <span>
          <Icon name="bell" />
        </span>
        <div>
          <h2 id="notification-preferences-title">{text.title}</h2>
          <p>{text.hint}</p>
        </div>
      </header>
      <div className="notification-preference-toggles">
        {toggles.map(([key, label, hint]) => (
          <label key={key}>
            <span>
              <strong>{label}</strong>
              <small>{hint}</small>
            </span>
            <input
              type="checkbox"
              checked={value[key]}
              onChange={(event) => set(key, event.target.checked)}
            />
          </label>
        ))}
      </div>
      <div className="notification-time-grid">
        <label>
          {text.reminderTime}
          <input
            type="time"
            value={value.reminderTime}
            onChange={(event) => set('reminderTime', event.target.value)}
          />
        </label>
        {role === 'parent' && (
          <label>
            {text.summaryDay}
            <AppSelect
              id="notification-summary-day"
              value={value.weeklySummaryDay}
              onChange={(next) => set('weeklySummaryDay', Number(next))}
              options={text.days.map((day, index) => ({ value: index, label: day }))}
            />
          </label>
        )}
        {value.quietHoursEnabled && (
          <>
            <label>
              {text.from}
              <input
                type="time"
                value={value.quietHoursStart}
                onChange={(event) => set('quietHoursStart', event.target.value)}
              />
            </label>
            <label>
              {text.to}
              <input
                type="time"
                value={value.quietHoursEnd}
                onChange={(event) => set('quietHoursEnd', event.target.value)}
              />
            </label>
          </>
        )}
      </div>
      {state.error && (
        <p className="field-error" role="alert">
          {state.error}
        </p>
      )}
      <button type="button" className="button button-primary" disabled={state.busy} onClick={save}>
        {state.busy ? text.saving : text.save}
      </button>
    </section>
  );
}
