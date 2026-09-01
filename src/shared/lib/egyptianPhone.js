const digitMap = {
  '٠': '0',
  '١': '1',
  '٢': '2',
  '٣': '3',
  '٤': '4',
  '٥': '5',
  '٦': '6',
  '٧': '7',
  '٨': '8',
  '٩': '9',
  '۰': '0',
  '۱': '1',
  '۲': '2',
  '۳': '3',
  '۴': '4',
  '۵': '5',
  '۶': '6',
  '۷': '7',
  '۸': '8',
  '۹': '9',
};

export function normalizeEgyptianPhone(value = '') {
  let digits = String(value)
    .replace(/[٠-٩۰-۹]/g, (digit) => digitMap[digit])
    .replace(/\D/g, '');

  if (digits.startsWith('0020')) digits = digits.slice(2);
  if (digits.startsWith('01')) digits = `2${digits}`;

  const normalized = `+${digits}`;

  return /^\+201[0125]\d{8}$/.test(normalized) ? normalized : null;
}
