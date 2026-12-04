import { NavLink, Outlet, Navigate, useLocation } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import Icon from '../shared/ui/Icon';
import '../styles/student-assessment-hub.css';

const assessmentHubCopy = {
  en: {
    title: 'Assessments & assignments',
    intro: 'Find your next task, submit your work, and follow your results in one place.',
    navigation: 'Assessment sections',
    exams: 'Exams & quizzes',
    assignments: 'Assignments',
    results: 'Results & history',
    eyebrow: 'Your learning workspace',
    examsHint: 'Practice, test & retry',
    assignmentsHint: 'Submit & get feedback',
    resultsHint: 'Review your progress',
  },
  ar: {
    title: 'التقييمات والمهام',
    intro: 'اعرف مهامك القادمة، وسلّم حلولك، وتابع نتائجك من مكان واحد.',
    navigation: 'أقسام التقييمات والمهام',
    exams: 'الاختبارات والامتحانات',
    assignments: 'المهام',
    results: 'النتائج والسجل',
    eyebrow: 'مساحتك التعليمية',
    examsHint: 'تدرّب واختبر فهمك',
    assignmentsHint: 'سلّم وتابع الملاحظات',
    resultsHint: 'راجع تقدمك ودرجاتك',
  },
};

export function LegacyAssessmentRedirect({ section }) {
  const { search, hash } = useLocation();
  return <Navigate to={{ pathname: `/my-assessments/${section}`, search, hash }} replace />;
}

export default function StudentAssessmentHub() {
  const { language } = useLanguage();
  const text = assessmentHubCopy[language] || assessmentHubCopy.en;
  return (
    <main className="student-assessment-hub container page" aria-labelledby="assessment-hub-title">
      <header className="student-assessment-hub-header">
        <span className="student-assessment-hub-emblem" aria-hidden="true">
          <Icon name="book" size={26} />
        </span>
        <div>
          <span className="student-assessment-hub-eyebrow">{text.eyebrow}</span>
          <h1 id="assessment-hub-title">{text.title}</h1>
          <p>{text.intro}</p>
        </div>
      </header>
      <nav className="student-assessment-hub-tabs" aria-label={text.navigation}>
        {[
          ['/my-assessments', 'exams', 'check'],
          ['/my-assessments/assignments', 'assignments', 'book'],
          ['/my-assessments/results', 'results', 'chart'],
        ].map(([to, key, icon]) => (
          <NavLink key={key} to={to} end aria-label={text[key]}>
            <span className="student-assessment-tab-icon">
              <Icon name={icon} size={19} />
            </span>
            <span className="student-assessment-tab-copy">
              <strong>{text[key]}</strong>
              <small aria-hidden="true">{text[`${key}Hint`]}</small>
            </span>
          </NavLink>
        ))}
      </nav>
      <Outlet />
    </main>
  );
}
