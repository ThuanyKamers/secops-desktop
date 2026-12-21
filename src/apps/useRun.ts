import { useTranslation } from 'react-i18next'
import { useGame } from '../core/store'
import { getMission } from '../content'

/** Active mission run plus a translator bound to the mission's namespace. */
export function useRun() {
  const run = useGame((s) => s.run)
  const mission = run ? getMission(run.missionId) : undefined
  const { t: mt } = useTranslation(mission?.ns ?? 'ui')
  return { run, mission, mt }
}
