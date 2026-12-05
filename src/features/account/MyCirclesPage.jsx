import { useI18n } from '../../i18n/I18nProvider.jsx';
import { MyCircles } from './MyCircles.jsx';
import { CreateCircleAction } from '../circles/CreateCircleAction.jsx';
import styles from '../circles/Circles.module.css';

/** Home for signed-in people: the circles they study in or teach, invitations, and creating one. */
export function MyCirclesPage() {
  const { t } = useI18n();
  return (
    <div className={`${styles.page} ${styles.narrow}`}>
      <header className={styles.circleHeader}>
        <div className={styles.headerMain}>
          <h1 className={styles.title}>{t('myCircles.title')}</h1>
          <p className={styles.muted}>{t('myCircles.subtitle')}</p>
        </div>
        <CreateCircleAction />
      </header>
      <MyCircles />
    </div>
  );
}
