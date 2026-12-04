import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import { getApiError } from '../shared/api/client';
import { lmsApi } from '../shared/api/lmsApi';
import Icon from '../shared/ui/Icon';
import { LoadingState } from '../shared/ui/StatusState';
import '../styles/teacher-dashboard.css';
import '../styles/pages-art.css';

const copy = {
  en: {
    eyebrow: 'Teacher workspace',
    title: 'Your assigned courses',
    hint: 'Open a course workspace to review its learning content and learner activity.',
    lessons: 'lessons',
    draft: 'Draft',
    published: 'Published',
    open: 'Open course',
    emptyTitle: 'No courses assigned yet',
    emptyText: 'An instructor manager can assign courses to your teaching account.',
    errorTitle: 'Courses could not be loaded',
    errorText: 'Please try again in a moment.',
    retry: 'Try again',
  },
  ar: {
    eyebrow: 'مساحة المعلم',
    title: 'الدورات المسندة إليك',
    hint: 'افتح مساحة الدورة لمراجعة المحتوى التعليمي ونشاط الطلاب.',
    lessons: 'دروس',
    draft: 'مسودة',
    published: 'منشورة',
    open: 'فتح الدورة',
    emptyTitle: 'لا توجد دورات مسندة بعد',
    emptyText: 'يمكن لمسؤول المدرسين إسناد الدورات إلى حسابك.',
    errorTitle: 'تعذر تحميل الدورات',
    errorText: 'يرجى المحاولة مرة أخرى بعد قليل.',
    retry: 'حاول مرة أخرى',
  },
};

export default function TeacherDashboard() {
  const { language } = useLanguage();
  const text = copy[language] || copy.en;
  const [state, setState] = useState({ status: 'loading', courses: [], error: '' });

  const loadCourses = useCallback(() => {
    setState((current) => ({ ...current, status: 'loading', error: '' }));
    lmsApi
      .teacherCourses()
      .then((courses) => setState({ status: 'ready', courses, error: '' }))
      .catch((error) =>
        setState({ status: 'error', courses: [], error: getApiError(error) || text.errorText }),
      );
  }, [text.errorText]);

  useEffect(() => {
    loadCourses();
  }, [loadCourses]);

  if (state.status === 'loading') return <LoadingState />;

  return (
    <main className="container page teacher-dashboard">
      <header className="teacher-dashboard-header">
        <div>
          <span className="eyebrow">{text.eyebrow}</span>
          <h1>{text.title}</h1>
          <p>{text.hint}</p>
        </div>
        <Icon name="book" size={34} aria-hidden="true" />
      </header>
      {state.status === 'error' ? (
        <section className="teacher-dashboard-state is-error" role="alert">
          <h2>{text.errorTitle}</h2>
          <p>{state.error || text.errorText}</p>
          <button type="button" className="button button-primary" onClick={loadCourses}>
            {text.retry}
          </button>
        </section>
      ) : state.courses.length === 0 ? (
        <section className="teacher-dashboard-state" role="status">
          <h2>{text.emptyTitle}</h2>
          <p>{text.emptyText}</p>
        </section>
      ) : (
        <section className="teacher-dashboard-grid" aria-label={text.title}>
          {state.courses.map((course) => (
            <article className="teacher-course-card" key={course.assignmentId}>
              <div className="teacher-course-card-icon" aria-hidden="true">
                <Icon name="book" size={22} />
              </div>
              <div className="teacher-course-card-copy">
                <span className="teacher-course-status">
                  {course.isPublished ? text.published : text.draft}
                </span>
                <h2>{language === 'ar' ? course.title : course.titleEn || course.title}</h2>
                <p>{course.lessonCount} {text.lessons}</p>
              </div>
              <Link className="button button-secondary" to={`/teacher/courses/${course.courseId}`}>
                {text.open}
              </Link>
            </article>
          ))}
        </section>
      )}
    </main>
  );
}
