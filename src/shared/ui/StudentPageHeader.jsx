import Icon from './Icon';
import '../../styles/library-art.css';
import '../../styles/work-page-header.css';

export default function StudentPageHeader({ icon, eyebrow, title, description, action, stat }) {
  return (
    <header className="student-page-header">
      <span className="student-page-header-icon">
        <Icon name={icon} size={22} />
      </span>
      <div>
        <small>{eyebrow}</small>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {stat && (
        <span className="student-page-header-stat">
          <strong>{stat.value}</strong>
          <small>{stat.label}</small>
        </span>
      )}
      {action}
    </header>
  );
}
