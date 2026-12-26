import { useSyncExternalStore } from 'react'

const changed = 'f1:query'
const read = () => location.search
function subscribe(callback: () => void) {
  window.addEventListener(changed, callback)
  return () => window.removeEventListener(changed, callback)
}

// Direct loads hydrate the static HTML first. Subsequent renders, including
// same-path popstate visits, read the URL of the committed page immediately.
export function useQuery() {
  return new URLSearchParams(useSyncExternalStore(subscribe, read, () => ''))
}
export function setQuery(params: URLSearchParams) {
  const url = new URL(location.href)
  url.search = params.toString()
  if (url.search === location.search) return
  history.replaceState(history.state, '', url)
  window.dispatchEvent(new Event(changed))
}
