import { useLanguage } from '../../i18n/LanguageContext';
import '../../styles/form-controls.css';

export default function AppSelect({
  id,
  name,
  value,
  defaultValue,
  options,
  onChange,
  placeholder,
  disabled = false,
  error = false,
  searchable = false,
  ariaLabel,
  className = '',
  menuPlacement = 'auto',
}) {
  const { language, t } = useLanguage();
  const hasControlledValue = value !== undefined;
  const selectValue = hasControlledValue ? value ?? '' : undefined;
  const initialValue = defaultValue ?? '';

  return (
    <select
      id={id}
      name={name}
      value={selectValue}
      defaultValue={hasControlledValue ? undefined : initialValue}
      onChange={(event) => onChange?.(event.target.value)}
      disabled={disabled}
      dir={language === 'ar' ? 'rtl' : 'ltr'}
      className={`app-select ${error ? 'has-error' : ''} ${className}`.trim()}
      aria-label={ariaLabel}
      data-searchable={searchable ? 'true' : undefined}
      data-menu-placement={menuPlacement}
    >
      <option value="" disabled>
        {placeholder || t('selectOption')}
      </option>
      {options.map((option) => (
        <option key={option.value} value={option.value} disabled={option.disabled}>
          {option.label}
        </option>
      ))}
    </select>
  );
}
