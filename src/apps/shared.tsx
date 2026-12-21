import { useTranslation } from 'react-i18next'
import { useGame } from '../core/store'

export function NoMission() {
  const { t } = useTranslation()
  const openApp = useGame((s) => s.openApp)
  return (
    <div className="empty">
      <p>{t('noMission')}</p>
      <button className="btn" onClick={() => openApp('missions')}>{t('apps.missions')}</button>
    </div>
  )
}
