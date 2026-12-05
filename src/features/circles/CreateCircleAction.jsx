import { useI18n } from '../../i18n/I18nProvider.jsx';
import { useApiQuery } from '../../lib/useApi.js';
import { Button } from '../../components/ui/Button.jsx';
import { ButtonBone } from '../../components/ui/Skeleton.jsx';
import { PlusIcon } from '../../components/ui/icons.jsx';
import styles from './Circles.module.css';

const UNDER_REVIEW = ['submitted', 'under_review', 'info_requested', 'interview_scheduled'];

/**
 * "Create a circle" where it is expected. Approved Sheikhs go straight to the
 * wizard; institution managers to their institution; everyone else sees why
 * they cannot yet, and the way to become eligible (apply, or follow the
 * application already sent).
 */
export function CreateCircleAction() {
  const { t } = useI18n();
  const approvals = useApiQuery('/api/v1/me/sheikh-approvals');
  const institutions = useApiQuery('/api/v1/me/institutions');
  const applications = useApiQuery('/api/v1/me/sheikh-applications');
  if ([approvals, institutions, applications].some((q) => q.status === 'loading')) return <ButtonBone width="9rem" />;

  const list = (q) => (Array.isArray(q.data) ? q.data : []);
  const approved = list(approvals).some((a) => a.authorityType === 'platform' && a.status === 'active');
  const managed = list(institutions).filter((i) => i.myRole && i.status === 'active');
  const pending = list(applications).find((a) => UNDER_REVIEW.includes(a.status));

  if (approved || managed.length > 0) {
    const to = approved ? '/main-circles/new' : managed.length === 1 ? `/main-circles/new?institutionId=${managed[0].id}` : '/manage';
    return (
      <Button to={to}>
        <PlusIcon size={18} />
        {t('circles.create.button')}
      </Button>
    );
  }
  return (
    <div className={styles.createLocked}>
      <Button to={pending ? `/apply/${pending.id}` : '/apply'} variant="secondary">
        {pending ? t('circles.create.pending') : t('circles.create.apply')}
      </Button>
      <p className={styles.muted}>{pending ? t('circles.create.pendingHelp') : t('circles.create.lockedHelp')}</p>
    </div>
  );
}
