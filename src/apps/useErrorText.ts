import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { errorCode, type CommunityError } from '../core/community'

/** Runs Chat/Forum server calls and turns their errors into a translated message. */
export function useErrorText() {
  const { t } = useTranslation()
  const [err, setErr] = useState<CommunityError | null>(null)
  return {
    err: err ? t(`community.errors.${err}`) : null,
    clear: () => setErr(null),
    /** runs a server call and keeps its error; resolves to true on success */
    run: async (job: () => Promise<unknown>) => {
      setErr(null)
      try {
        await job()
        return true
      } catch (e) {
        setErr(errorCode(e))
        return false
      }
    },
  }
}
