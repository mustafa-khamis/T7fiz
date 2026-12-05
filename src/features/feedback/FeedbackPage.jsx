import { useI18n } from '../../i18n/I18nProvider.jsx';
import { FeedbackForm } from './FeedbackForm.jsx';
import styles from './Feedback.module.css';

/** "Send us feedback": a problem, a suggestion, anything — read by the T7fiz team. */
export function FeedbackPage() {
  const { t } = useI18n();
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>{t('feedback.title')}</h1>
        <p className={styles.muted}>{t('feedback.subtitle')}</p>
      </header>
      <section className={styles.panel}>
        <FeedbackForm />
      </section>
    </div>
  );
}
