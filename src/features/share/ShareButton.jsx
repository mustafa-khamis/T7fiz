import { useState } from 'react';
import { useI18n } from '../../i18n/I18nProvider.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { ShareIcon } from '../../components/ui/icons.jsx';

/**
 * Shares a page of the platform: the phone's share sheet (WhatsApp, Telegram…)
 * where available, otherwise the link is copied. The link is the website's;
 * on a phone with the T7fiz app installed it opens in the app.
 */
export function ShareButton({ path, title, text, size = 'sm', variant = 'secondary' }) {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);
  const url = new URL(path, window.location.origin).toString();

  async function share() {
    if (navigator.share) {
      try {
        await navigator.share({ title, text, url });
        return;
      } catch (error) {
        if (error?.name === 'AbortError') return; // closed the sheet
      }
    }
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      window.prompt(t('share.copyPrompt'), url);
      return;
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  }

  return (
    <Button size={size} variant={variant} onClick={share} aria-live="polite">
      <ShareIcon size={18} />
      {copied ? t('share.copied') : t('share.share')}
    </Button>
  );
}
