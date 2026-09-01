export function localizeContent(entity, field, language) {
  const value = entity?.[field];

  if (value && typeof value === 'object' && !Array.isArray(value)) {
    return value[language] ?? value.ar ?? value.en ?? '';
  }

  if (language === 'en') {
    return entity?.[`${field}En`] ?? value ?? '';
  }

  return entity?.[`${field}Ar`] ?? value ?? '';
}
