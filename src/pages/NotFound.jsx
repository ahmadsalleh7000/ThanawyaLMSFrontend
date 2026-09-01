import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <section className="container page">
      <div className="course-detail-card" style={{ textAlign: 'center' }}>
        <h1>404</h1>
        <p>الصفحة غير موجودة. الرجاء العودة إلى الصفحة الرئيسية.</p>
        <Link to="/" className="button button-primary">
          العودة إلى الصفحة الرئيسية
        </Link>
      </div>
    </section>
  );
}
