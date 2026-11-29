import { useTranslation } from 'react-i18next'
import { useGame } from '../core/store'

/** Always-visible button that goes back to the operating system picker. */
export function SwitchOs({ className = '' }: { className?: string }) {
  const { t } = useTranslation()
  const logout = useGame((s) => s.logout)
  return (
    <button className={`switch-os ${className}`} onClick={logout} title={t('taskbar.switchOs')} aria-label={t('taskbar.switchOs')}>
      <svg viewBox="0 0 24 24" aria-hidden fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 8h13l-3.5-3.5M20 16H7l3.5 3.5" />
      </svg>
      <span>{t('taskbar.switchOs')}</span>
    </button>
  )
}
