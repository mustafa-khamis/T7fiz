import { useState } from 'react';
import { useLocation } from 'react-router';
import { useI18n } from '../../i18n/I18nProvider.jsx';
import { errorMessage } from '../../i18n/errors.js';
import { useAuth } from '../auth/AuthProvider.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Alert } from '../../components/ui/Alert.jsx';
import { SelectField, TextAreaField } from '../../components/ui/Field.jsx';
import styles from './Feedback.module.css';

const KINDS = ['problem', 'suggestion', 'other'];

/**
 * Sends feedback to the T7fiz team (it appears in the admin page). From the
 * error page it carries the technical details of what broke; the person only
 * adds, if they like, what they were doing. Works signed out too.
 */
export function FeedbackForm({ error = null, defaultKind = 'problem' }) {
  const { t, locale } = useI18n();
  const { api } = useAuth();
  const { pathname } = useLocation();
  const [kind, setKind] = useState(error ? 'error' : defaultKind);
  const [message, setMessage] = useState('');
  const [state, setState] = useState({ status: 'idle', error: null }); // idle | sending | sent | failed

  async function submit(event) {
    event.preventDefault();
    if (!error && !message.trim()) {
      setState({ status: 'failed', error: { code: 'FEEDBACK_EMPTY' } });
      return;
    }
    setState({ status: 'sending', error: null });
    try {
      await api.post('/api/v1/feedback', {
        kind,
        locale,
        page: pathname.slice(0, 500),
        ...(message.trim() ? { message: message.trim() } : {}),
        ...(error ? { errorMessage: String(error.message ?? error).slice(0, 1000), errorStack: String(error.stack ?? '').slice(0, 8000) } : {}),
        appVersion: 'web',
      });
      setState({ status: 'sent', error: null });
    } catch (failure) {
      setState({ status: 'failed', error: failure });
    }
  }

  if (state.status === 'sent') {
    return (
      <Alert tone="success" title={t('feedback.sentTitle')}>
        {t('feedback.sentBody')}
      </Alert>
    );
  }
  return (
    <form className={styles.form} onSubmit={submit} noValidate>
      {!error && (
        <SelectField label={t('feedback.kind')} value={kind} onChange={(e) => setKind(e.target.value)}>
          {KINDS.map((k) => (
            <option key={k} value={k}>
              {t(`feedback.kinds.${k}`)}
            </option>
          ))}
        </SelectField>
      )}
      <TextAreaField
        label={error ? t('feedback.whatWereYouDoing') : t('feedback.message')}
        optional={Boolean(error)}
        hint={error ? t('feedback.errorHint') : t('feedback.messageHint')}
        rows={3}
        maxLength={2000}
        value={message}
        onChange={(e) => setMessage(e.target.value)}
      />
      {state.status === 'failed' && (
        <Alert tone="danger">{state.error?.code === 'FEEDBACK_EMPTY' ? t('feedback.empty') : errorMessage(t, state.error)}</Alert>
      )}
      <span>
        <Button type="submit" loading={state.status === 'sending'}>
          {error ? t('feedback.sendReport') : t('feedback.send')}
        </Button>
      </span>
    </form>
  );
}
