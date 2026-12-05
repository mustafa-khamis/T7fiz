import { useEffect } from 'react';
import { isRouteErrorResponse, useRouteError } from 'react-router';
import { useI18n } from '../i18n/I18nProvider.jsx';
import { useAuth } from '../features/auth/AuthProvider.jsx';
import { Button } from '../components/ui/Button.jsx';
import { NotFoundPage } from './NotFoundPage.jsx';
import { FeedbackForm } from '../features/feedback/FeedbackForm.jsx';
import styles from './ErrorPage.module.css';

const STALE_CHUNK = /dynamically imported module|Importing a module script failed|error loading dynamically|ChunkLoadError/i;
const RELOADED_KEY = 't7fiz.reloadedForUpdate';

/**
 * Shown instead of a page that broke: a calm explanation, ways forward (try
 * again, go home), and a one-step report to the team with the technical
 * details attached — never a raw stack trace on screen.
 */
export function ErrorPage() {
  const error = useRouteError();
  const { t } = useI18n();
  const auth = useAuth();
  const stale = STALE_CHUNK.test(String(error?.message ?? ''));

  // A new version was deployed while this tab was open: reload once to get it.
  useEffect(() => {
    if (!stale) return;
    try {
      if (sessionStorage.getItem(RELOADED_KEY)) return;
      sessionStorage.setItem(RELOADED_KEY, '1');
    } catch {
      return;
    }
    window.location.reload();
  }, [stale]);

  if (isRouteErrorResponse(error) && error.status === 404) return <NotFoundPage />;
  const details = error instanceof Error ? `${error.name}: ${error.message}\n${error.stack ?? ''}` : JSON.stringify(error, null, 2);

  return (
    <div className={styles.page}>
      <section className={`${styles.card} girih-panel`} role="alert" aria-labelledby="error-title">
        <div className={styles.emblem} aria-hidden="true">
          <svg viewBox="0 0 64 64" width="64" height="64" fill="none" stroke="currentColor" strokeWidth="1.6">
            <rect x="14" y="14" width="36" height="36" rx="2" />
            <rect x="14" y="14" width="36" height="36" rx="2" transform="rotate(45 32 32)" />
            <circle cx="32" cy="32" r="9" />
          </svg>
        </div>
        <h1 id="error-title" className={styles.title}>
          {stale ? t('errorPage.updateTitle') : t('errorPage.title')}
        </h1>
        <p className={styles.body}>{stale ? t('errorPage.updateBody') : t('errorPage.body')}</p>
        <div className={styles.actions}>
          <Button onClick={() => window.location.reload()}>{stale ? t('errorPage.update') : t('errorPage.retry')}</Button>
          <Button variant="secondary" href={auth.status === 'signedIn' ? '/my-circles' : '/'}>
            {t('errorPage.home')}
          </Button>
        </div>
        {!stale && (
          <div className={styles.report}>
            <h2 className={styles.reportTitle}>{t('errorPage.reportTitle')}</h2>
            <p className={styles.muted}>{t('errorPage.reportBody')}</p>
            <FeedbackForm error={error instanceof Error ? error : new Error(details.slice(0, 1000))} />
            <details className={styles.details}>
              <summary>{t('errorPage.technical')}</summary>
              <pre dir="ltr">{details.slice(0, 4000)}</pre>
            </details>
          </div>
        )}
      </section>
    </div>
  );
}
