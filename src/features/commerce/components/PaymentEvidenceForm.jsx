import { useEffect, useState } from 'react';
import Icon from '../../../shared/ui/Icon';

const MAX_FILE_SIZE = 5 * 1024 * 1024;
// Mirrors the server rule (ManualPaymentController); the server stays the authority.
const RECEIPT_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
const TRANSACTION_PATTERN = /^[\p{L}\p{N}][\p{L}\p{N}._\-/]{3,149}$/u;

export default function PaymentEvidenceForm({
  language,
  busy,
  progress = 0,
  error,
  submitLabel,
  onSubmit,
  includeNote = true,
}) {
  const isArabic = language === 'ar';
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [validation, setValidation] = useState('');

  useEffect(() => {
    if (!file || !file.type.startsWith('image/')) {
      setPreviewUrl('');
      return undefined;
    }
    const url = window.URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => window.URL.revokeObjectURL(url);
  }, [file]);

  const validateAndSubmit = (event) => {
    event.preventDefault();
    setValidation('');
    const form = new window.FormData(event.currentTarget);
    const transactionId = String(form.get('transaction_id') || '').trim();
    if (!TRANSACTION_PATTERN.test(transactionId)) {
      setValidation(
        isArabic
          ? 'اكتب رقم عملية صحيحاً من 4 أحرف على الأقل بدون مسافات.'
          : 'Enter a valid transaction ID of at least 4 characters without spaces.',
      );
      return;
    }
    if (file && !RECEIPT_TYPES.includes(file.type)) {
      setValidation(
        isArabic
          ? 'اختر صورة (PNG أو JPG أو WebP) أو ملف PDF.'
          : 'Choose an image (PNG, JPG or WebP) or a PDF.',
      );
      return;
    }
    if (!file || file.size > MAX_FILE_SIZE) {
      setValidation(
        isArabic ? 'اختر إيصالاً لا يتجاوز 5 ميجابايت.' : 'Choose a receipt up to 5 MB.',
      );
      return;
    }
    form.set('receipt', file, file.name);
    onSubmit(form);
  };

  return (
    <form className="payment-evidence-form" onSubmit={validateAndSubmit} noValidate>
      <div className="receipt-fields">
        <label>
          {isArabic ? 'رقم العملية' : 'Transaction ID'}
          <input name="transaction_id" required minLength="4" maxLength="150" autoComplete="off" />
          <small>
            {isArabic ? 'كما يظهر في تطبيق الدفع.' : 'Exactly as shown in the payment app.'}
          </small>
        </label>
        <label>
          {isArabic ? 'رقم الهاتف أو حساب المرسل' : 'Sender phone or account'}
          <input name="sender_identifier" required minLength="4" maxLength="100" />
          <small>
            {isArabic ? 'نستخدمه لمطابقة التحويل فقط.' : 'Used only to match the transfer.'}
          </small>
        </label>
        <label>
          {isArabic ? 'وقت التحويل' : 'Transfer time'}
          <input
            type="datetime-local"
            name="transferred_at"
            required
            max={new Date().toISOString().slice(0, 16)}
          />
        </label>
        <label className="receipt-upload-field">
          {isArabic ? 'صورة الإيصال' : 'Receipt image'}
          <input
            type="file"
            name="receipt"
            required
            accept={RECEIPT_TYPES.join(',')}
            onChange={(event) => setFile(event.target.files?.[0] || null)}
          />
          <span className="receipt-upload-box">
            <Icon name={file ? 'check' : 'upload'} size={20} />
            <span>
              <strong>{file?.name || (isArabic ? 'اختر الإيصال' : 'Choose receipt')}</strong>
              <small>
                {file
                  ? `${Math.ceil(file.size / 1024)} KB`
                  : isArabic
                    ? 'PNG أو JPG أو WebP أو PDF · حتى 5 ميجابايت'
                    : 'PNG, JPG, WebP or PDF · up to 5 MB'}
              </small>
            </span>
          </span>
        </label>
      </div>

      {previewUrl && (
        <figure className="receipt-preview">
          <img
            src={previewUrl}
            alt={isArabic ? 'معاينة إيصال التحويل' : 'Transfer receipt preview'}
          />
          <figcaption>
            {isArabic ? 'راجع الصورة قبل الإرسال.' : 'Check the image before submitting.'}
          </figcaption>
        </figure>
      )}

      {includeNote && (
        <label>
          {isArabic ? 'ملاحظة اختيارية' : 'Optional note'}
          <textarea name="student_note" maxLength="1000" rows="3" />
        </label>
      )}

      {(validation || error) && (
        <p className="field-error" role="alert">
          {validation || error}
        </p>
      )}
      {busy && (
        <div className="payment-upload-progress" role="status" aria-live="polite">
          <span style={{ width: `${Math.max(8, progress)}%` }} />
          <small>
            {progress < 100 ? `${progress}%` : isArabic ? 'جارٍ التأكيد…' : 'Confirming…'}
          </small>
        </div>
      )}
      <button disabled={busy} className="button button-primary payment-submit-button">
        <Icon name="upload" size={17} />
        {busy ? (isArabic ? 'جارٍ إرسال الإيصال…' : 'Uploading receipt…') : submitLabel}
      </button>
      <p className="payment-duplicate-note">
        <Icon name="lock" size={14} />
        {isArabic
          ? 'لا ترسل نفس رقم العملية لأكثر من طلب.'
          : 'Never submit the same transaction ID for more than one order.'}
      </p>
    </form>
  );
}
