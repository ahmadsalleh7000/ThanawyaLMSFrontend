import Select from 'react-select';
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
  const selected = value === undefined ? undefined : options.find((option) => option.value === value) ?? null;
  const initial = options.find((option) => option.value === defaultValue) ?? null;

  return (
    <Select
      inputId={id}
      name={name}
      value={selected}
      defaultValue={initial}
      options={options}
      onChange={(option) => onChange?.(option?.value ?? '')}
      placeholder={placeholder || t('selectOption')}
      isDisabled={disabled}
      isSearchable={searchable}
      isRtl={language === 'ar'}
      className={`app-select ${error ? 'has-error' : ''} ${className}`.trim()}
      classNamePrefix="app-select"
      menuPlacement={menuPlacement}
      aria-label={ariaLabel}
      noOptionsMessage={() => t('noSelectOptions')}
    />
  );
}
