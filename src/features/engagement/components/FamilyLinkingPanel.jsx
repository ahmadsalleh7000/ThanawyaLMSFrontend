import { useCallback, useEffect, useRef, useState } from 'react';
import { useLanguage } from '../../../i18n/LanguageContext';
import { getApiError } from '../../../shared/api/client';
import { lmsApi } from '../../../shared/api/lmsApi';
import { isDemoMode } from '../../../shared/api/repository';
import Icon from '../../../shared/ui/Icon';
import '../../../styles/family-linking.css';

export default function FamilyLinkingPanel({ role, onLinked }) {
  const { t } = useLanguage();
  const [items, setItems] = useState([]);
  const [code, setCode] = useState('');
  const [invite, setInvite] = useState(null);
  const [correction, setCorrection] = useState({ invitationId: null, phone: '' });
  const [state, setState] = useState({ busy: false, message: '', error: '' });
  const load = useCallback(async () => {
    if (isDemoMode) {
      setItems([]);
      return;
    }
    try {
      if (role === 'student') {
        const [links, invitations] = await Promise.all([
          lmsApi.studentLinkRequests(),
          lmsApi.studentGuardianInvitations(),
        ]);
        setItems([
          ...invitations.map((item) => ({ ...item, kind: 'guardianDelivery' })),
          ...links.map((item) => ({ ...item, kind: 'link' })),
        ]);
      } else {
        const [links, invitations] = await Promise.all([
          lmsApi.parentLinkRequests(),
          lmsApi.guardianInvitations(),
        ]);
        setItems([
          ...invitations.map((item) => ({ ...item, kind: 'invitation' })),
          ...links.map((item) => ({ ...item, kind: 'link' })),
        ]);
      }
    } catch (error) {
      setState((current) => ({ ...current, error: getApiError(error) }));
    }
  }, [role]);
  useEffect(() => {
    load();
  }, [load]);
  // The child approves on their own phone. Until they answer, check every 15 seconds, then
  // refresh the parent's dashboard (linked children only load at sign-in).
  const waitingForStudent =
    role === 'parent' && items.some((item) => item.kind === 'link' && item.status === 'pending');
  const wasWaiting = useRef(false);
  useEffect(() => {
    if (wasWaiting.current && !waitingForStudent) onLinked?.();
    wasWaiting.current = waitingForStudent;
    if (!waitingForStudent) return undefined;
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') load();
    }, 15000);
    return () => window.clearInterval(timer);
  }, [waitingForStudent, load, onLinked]);
  const act = async (action) => {
    setState({ busy: true, message: '', error: '' });
    try {
      await action();
      await load();
      onLinked?.();
      setState({ busy: false, message: t('familyLinkUpdated'), error: '' });
    } catch (error) {
      setState({ busy: false, message: '', error: getApiError(error) });
    }
  };
  const redeem = (event) => {
    event.preventDefault();
    act(async () => {
      await lmsApi.redeemStudentLinkCode(code);
      setCode('');
    });
  };

  const createCode = () => {
    if (isDemoMode) {
      setInvite({ code: 'DEMO-2026' });
      return;
    }

    act(async () => setInvite(await lmsApi.createStudentLinkCode()));
  };
  const submitCorrection = (event) => {
    event.preventDefault();
    act(async () => {
      await lmsApi.replaceGuardianInvitation(correction.invitationId, {
        parent_phone: correction.phone,
      });
      setCorrection({ invitationId: null, phone: '' });
    });
  };
  return (
    <section className="family-link-panel" aria-labelledby="family-link-title">
      <header>
        <span>
          <Icon name="users" />
        </span>
        <div>
          <h2 id="family-link-title">{t('familyLinking')}</h2>
          <p>{t(role === 'student' ? 'studentLinkingHint' : 'parentLinkingHint')}</p>
        </div>
      </header>
      {state.error && (
        <p className="profile-message is-error" role="alert">
          {state.error}
        </p>
      )}
      {state.message && (
        <p className="profile-message is-success" role="status">
          {state.message}
        </p>
      )}
      {role === 'student' ? (
        <div className="family-link-invite">
          <button
            className="button button-secondary"
            type="button"
            disabled={state.busy}
            onClick={createCode}
          >
            {t('createLinkCode')}
          </button>
          {invite && (
            <div className="family-link-code">
              <small>{t('shareCodeSecurely')}</small>
              <strong dir="ltr">{invite.code}</strong>
              <span>{t('codeExpiresSoon')}</span>
            </div>
          )}
        </div>
      ) : (
        <form className="family-link-redeem" onSubmit={redeem}>
          <label>
            {t('studentLinkCode')}
            <input
              dir="ltr"
              value={code}
              onChange={(event) => setCode(event.target.value.toUpperCase())}
              placeholder="ABCD-EFGH"
              maxLength="12"
              required
            />
          </label>
          <button
            className="button button-primary"
            disabled={state.busy || code.replace(/\W/g, '').length !== 8}
          >
            {t('submitLinkRequest')}
          </button>
        </form>
      )}
      <div className="family-link-list">
        {items.map((item) => {
          const person =
            item.kind === 'guardianDelivery'
              ? { name: t('guardianInvitationLabel') }
              : role === 'student'
                ? item.parent
                : item.student;
          const invitationPending = item.kind === 'invitation' && item.status === 'pending';
          return (
            <article
              key={`${item.kind}-${item.id}`}
              className={invitationPending ? 'is-invitation' : ''}
            >
              <span className="family-link-avatar" aria-hidden="true">
                {person?.name?.charAt(0)}
              </span>
              <div>
                <strong>{person?.name}</strong>
                <small>{t(`linkStatus_${item.status}`)}</small>
                {item.kind === 'invitation' && (
                  <small className="family-link-relationship">
                    {t('invitedAs')} {t(`relationship_${item.relationshipType}`)}
                  </small>
                )}
                {item.kind === 'guardianDelivery' && item.deliveryStatus && (
                  <small className="family-link-relationship">
                    {t('deliveryStatusLabel')} {t(`deliveryStatus_${item.deliveryStatus}`)}
                  </small>
                )}
                {item.kind === 'guardianDelivery' && item.parentPhoneMasked && (
                  <small dir="ltr">{item.parentPhoneMasked}</small>
                )}
              </div>
              <div>
                {role === 'student' && item.kind === 'guardianDelivery' && item.canResend && (
                  <button
                    className="button button-secondary"
                    type="button"
                    disabled={state.busy}
                    onClick={() => act(() => lmsApi.resendGuardianInvitation(item.id))}
                  >
                    {t('resendInvitation')}
                  </button>
                )}
                {role === 'student' &&
                  item.kind === 'guardianDelivery' &&
                  ['pending', 'expired'].includes(item.status) && (
                    <button
                      className="button button-quiet"
                      type="button"
                      disabled={state.busy}
                      onClick={() => setCorrection({ invitationId: item.id, phone: '' })}
                    >
                      {t('correctGuardianPhone')}
                    </button>
                  )}
                {role === 'parent' && invitationPending && (
                  <>
                    <button
                      className="button button-primary"
                      type="button"
                      disabled={state.busy}
                      onClick={() => act(() => lmsApi.decideGuardianInvitation(item.id, 'accept'))}
                    >
                      {t('accept')}
                    </button>
                    <button
                      className="button button-secondary"
                      type="button"
                      disabled={state.busy}
                      onClick={() => act(() => lmsApi.decideGuardianInvitation(item.id, 'reject'))}
                    >
                      {t('reject')}
                    </button>
                  </>
                )}
                {role === 'student' && item.status === 'pending' && (
                  <>
                    <button
                      className="button button-primary"
                      type="button"
                      onClick={() => act(() => lmsApi.decideStudentLink(item.id, 'accept'))}
                    >
                      {t('accept')}
                    </button>
                    <button
                      className="button button-secondary"
                      type="button"
                      onClick={() => act(() => lmsApi.decideStudentLink(item.id, 'reject'))}
                    >
                      {t('reject')}
                    </button>
                  </>
                )}
                {item.kind === 'link' && item.status === 'accepted' && (
                  <button
                    className="button button-secondary"
                    type="button"
                    onClick={() =>
                      act(() =>
                        role === 'student'
                          ? lmsApi.unlinkStudentFamily(item.id)
                          : lmsApi.unlinkParentFamily(item.id),
                      )
                    }
                  >
                    {t('removeLink')}
                  </button>
                )}
              </div>
            </article>
          );
        })}
        {correction.invitationId && (
          <form className="family-link-correction" onSubmit={submitCorrection}>
            <label>
              {t('correctGuardianPhoneLabel')}
              <input
                dir="ltr"
                inputMode="tel"
                autoComplete="tel"
                value={correction.phone}
                onChange={(event) =>
                  setCorrection((current) => ({ ...current, phone: event.target.value }))
                }
                placeholder="01xxxxxxxxx"
                required
              />
            </label>
            <p>{t('correctGuardianPhoneHint')}</p>
            <div>
              <button className="button button-primary" disabled={state.busy}>
                {t('saveAndSendInvitation')}
              </button>
              <button
                className="button button-quiet"
                type="button"
                onClick={() => setCorrection({ invitationId: null, phone: '' })}
              >
                {t('cancel')}
              </button>
            </div>
          </form>
        )}
        {items.length === 0 && <p className="family-link-empty">{t('noFamilyLinkRequests')}</p>}
      </div>
    </section>
  );
}
