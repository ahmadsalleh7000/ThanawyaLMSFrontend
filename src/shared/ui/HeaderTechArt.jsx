import GradeLottie from '../../features/home/components/GradeLottie';
import './HeaderTechArt.css';

const variants = {
  journey: ['journey', 'violet', 'blue'],
  payments: ['trust', 'violet', 'section'],
  about: ['section', 'violet', 'blue'],
  home: ['section', 'violet', 'blue'],
};

export default function HeaderTechArt({ variant = 'about', className = '', compact = false }) {
  const [primary, secondary, tertiary] = variants[variant] || variants.about;

  return (
    <div className={`page-header-tech-art is-${variant} ${className}`} aria-hidden="true">
      <GradeLottie tone={primary} className="page-header-tech-primary" />
      {!compact && <GradeLottie tone={secondary} className="page-header-tech-secondary" />}
      {!compact && <GradeLottie tone={tertiary} className="page-header-tech-tertiary" />}
    </div>
  );
}
