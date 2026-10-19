import Icon from '../../../shared/ui/Icon';

function PanelHeading({ icon, title, hint, id }) {
  return (
    <div className="profile-panel-heading">
      <span>
        <Icon name={icon} size={20} />
      </span>
      <div>
        <h2 id={id}>{title}</h2>
        <p>{hint}</p>
      </div>
    </div>
  );
}

function FormFeedback({ state }) {
  if (state.error)
    return (
      <p className="profile-message is-error" role="alert">
        {state.error}
      </p>
    );
  if (state.message)
    return (
      <p className="profile-message is-success" role="status">
        <Icon name="check" size={16} />
        {state.message}
      </p>
    );
  return null;
}

export function PersonalDetailsForm({ profile, setProfile, state, onSubmit, t }) {
  return (
    <section className="profile-panel" aria-labelledby="personal-details-title">
      <PanelHeading
        icon="users"
        id="personal-details-title"
        title={t('personalDetails')}
        hint={t('personalDetailsHint')}
      />
      <form onSubmit={onSubmit} noValidate>
        <FormFeedback state={state} />
        <label>
          {t('fullName')}
          <input
            value={profile.name}
            onChange={(event) => setProfile({ ...profile, name: event.target.value })}
            autoComplete="name"
          />
        </label>
        <label>
          {t('email')}
          <input
            type="email"
            dir="ltr"
            value={profile.email}
            onChange={(event) => setProfile({ ...profile, email: event.target.value })}
            autoComplete="email"
          />
        </label>
        <p className="profile-form-note">{t('emailChangeNotice')}</p>
        <button className="button button-primary" type="submit" disabled={state.busy}>
          <Icon name="check" size={16} />
          {state.busy ? t('processing') : t('saveChanges')}
        </button>
      </form>
    </section>
  );
}

export function PasswordForm({ password, setPassword, state, onSubmit, t }) {
  const update = (key) => (event) => setPassword({ ...password, [key]: event.target.value });
  return (
    <section className="profile-panel" aria-labelledby="security-title">
      <PanelHeading
        icon="lock"
        id="security-title"
        title={t('accountSecurity')}
        hint={t('accountSecurityHint')}
      />
      <form onSubmit={onSubmit} noValidate>
        <FormFeedback state={state} />
        <label>
          {t('currentPassword')}
          <input
            type="password"
            value={password.current_password}
            onChange={update('current_password')}
            autoComplete="current-password"
            required
          />
        </label>
        <label>
          {t('newPassword')}
          <input
            type="password"
            value={password.password}
            onChange={update('password')}
            autoComplete="new-password"
            required
          />
        </label>
        <label>
          {t('confirmPassword')}
          <input
            type="password"
            value={password.password_confirmation}
            onChange={update('password_confirmation')}
            autoComplete="new-password"
            required
          />
        </label>
        <button className="button button-secondary" type="submit" disabled={state.busy}>
          <Icon name="lock" size={16} />
          {state.busy ? t('processing') : t('changePassword')}
        </button>
      </form>
    </section>
  );
}

export function PrivacyPanel({ privacy, setPrivacy, onDownload, onManageDeletion, t }) {
  return (
    <section className="profile-panel profile-privacy" aria-labelledby="privacy-title">
      <PanelHeading
        icon="check"
        id="privacy-title"
        title={t('privacyControls')}
        hint={t('privacyControlsHint')}
      />
      {(privacy.message || privacy.error) && (
        <p
          className={`profile-message ${privacy.error ? 'is-error' : 'is-success'}`}
          role={privacy.error ? 'alert' : 'status'}
        >
          {privacy.error || privacy.message}
        </p>
      )}
      <div className="profile-privacy-actions">
        <div>
          <strong>{t('exportMyData')}</strong>
          <p>{t('exportMyDataHint')}</p>
        </div>
        <button
          type="button"
          className="button button-secondary"
          disabled={privacy.busy}
          onClick={onDownload}
        >
          <Icon name="download" size={16} />
          {t('downloadData')}
        </button>
      </div>
      <div className="profile-privacy-actions is-danger">
        <div>
          <strong>{t('deleteAccount')}</strong>
          <p>{privacy.deletion?.canCancel ? t('deletionPending') : t('deleteAccountHint')}</p>
          {privacy.deletion && (
            <div className="deletion-governance-details" role="status">
              <strong>{t(`deletionStatus_${privacy.deletion.status}`)}</strong>
              {privacy.deletion.scheduledFor && (
                <span>
                  {t('deletionScheduledFor')}:{' '}
                  {new Intl.DateTimeFormat(undefined, {
                    dateStyle: 'long',
                    timeStyle: 'short',
                  }).format(new Date(privacy.deletion.scheduledFor))}
                </span>
              )}
              {privacy.deletion.reviewNote && (
                <span>
                  {t('deletionReviewNote')}: {privacy.deletion.reviewNote}
                </span>
              )}
              <small>
                {t('deletionRetentionExplanation').replace(
                  '{years}',
                  privacy.deletion.retention?.financialRecordYears || 7,
                )}
              </small>
            </div>
          )}
        </div>
        {!privacy.deletion?.canCancel && (
          <label>
            {t('currentPassword')}
            <input
              type="password"
              value={privacy.password}
              onChange={(event) =>
                setPrivacy((current) => ({ ...current, password: event.target.value }))
              }
              autoComplete="current-password"
            />
          </label>
        )}
        <button
          type="button"
          className={`button ${privacy.deletion?.canCancel ? 'button-secondary' : 'button-danger'}`}
          disabled={privacy.busy || (!privacy.deletion?.canCancel && !privacy.password)}
          onClick={onManageDeletion}
        >
          {privacy.deletion?.canCancel ? t('cancelDeletion') : t('requestDeletion')}
        </button>
      </div>
    </section>
  );
}
