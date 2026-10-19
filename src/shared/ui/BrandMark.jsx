export default function BrandMark({ className = 'brand-mark' }) {
  return (
    <span className={`${className} tibyan-mark`} aria-hidden="true">
      <img className="tibyan-mark-light" src="/images/branding/tibyan-icon-blue-dark.png" alt="" width="1254" height="1254" />
      <img className="tibyan-mark-dark" src="/images/branding/tibyan-icon-blue-light.png" alt="" width="1254" height="1254" />
    </span>
  );
}
