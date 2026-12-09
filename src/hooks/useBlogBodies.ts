import { useEffect, useState } from "react"
import { loadArticleBodies } from "../data/blogArticles"
import type { Lang } from "../i18n/translations"

export function useBlogBodies(lang: Lang, enabled: boolean) {
  const [result, setResult] = useState<{ lang: Lang; bodies?: Record<string, string[]> }>()
  useEffect(() => {
    if (!enabled) return
    let active = true
    loadArticleBodies(lang).then(
      (bodies) => { if (active) setResult({ lang, bodies }) },
      () => { if (active) setResult({ lang }) },
    )
    return () => { active = false }
  }, [lang, enabled])
  return {
    bodies: result?.lang === lang ? result.bodies : undefined,
    failed: enabled && result?.lang === lang && !result.bodies,
  }
}
