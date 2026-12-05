import { NavLink } from 'react-router';
import { useI18n } from '../../i18n/I18nProvider.jsx';
import { useApiQuery, useLiveTopic } from '../../lib/useApi.js';
import { useMe } from '../../features/account/MeProvider.jsx';
import { BellIcon, GroupsIcon, PersonIcon, SearchIcon } from '../ui/icons.jsx';
import styles from './BottomNav.module.css';

/**
 * Phone-size screens: the four places people go most, at the thumb, like the
 * mobile app (my circles, find a circle, notifications, account).
 */
export function BottomNav() {
  const { t, formatters } = useI18n();
  const { me } = useMe();
  const unread = useApiQuery('/api/v1/me/notifications/unread-count', { enabled: Boolean(me) });
  useLiveTopic(me ? `user:${me.id}` : null, unread.reload);
  if (!me) return null;
  const count = unread.data?.unread ?? 0;
  const items = [
    { to: '/my-circles', label: t('bottomNav.myCircles'), icon: GroupsIcon },
    { to: '/circles', label: t('bottomNav.discover'), icon: SearchIcon, end: true },
    { to: '/notifications', label: t('bottomNav.notifications'), icon: BellIcon, badge: count },
    { to: '/account', label: t('bottomNav.account'), icon: PersonIcon },
  ];
  return (
    <>
      {/* Keeps the end of every page above the bar. */}
      <div className={styles.spacer} aria-hidden="true" />
    <nav className={styles.bar} aria-label={t('bottomNav.label')}>
      {items.map(({ to, label, icon: ItemIcon, badge, end }) => (
        <NavLink key={to} to={to} end={end} className={({ isActive }) => `${styles.item} ${isActive ? styles.active : ''}`}>
          <span className={styles.iconWrap}>
            <ItemIcon size={24} />
            {badge > 0 && (
              <span className={styles.badge} aria-label={t('notifications.openWithCount', { count: badge })}>
                {badge > 99 ? `${formatters.integer(99)}+` : formatters.integer(badge)}
              </span>
            )}
          </span>
          <span className={styles.label}>{label}</span>
        </NavLink>
      ))}
    </nav>
    </>
  );
}
