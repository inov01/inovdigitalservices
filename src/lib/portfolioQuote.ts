const pending = new Set<number>()
let onSelection: ((ids: number[]) => void) | undefined

export function selectPortfolioServices(ids: number[]) {
  if (onSelection) onSelection(ids)
  else ids.forEach((id) => pending.add(id))
}

export function watchPortfolioServices(listener: (ids: number[]) => void) {
  onSelection = listener
  if (pending.size) {
    listener([...pending])
    pending.clear()
  }
  return () => { if (onSelection === listener) onSelection = undefined }
}
