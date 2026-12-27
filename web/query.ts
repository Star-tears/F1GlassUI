import { useLayoutEffect, useSyncExternalStore } from 'react'

const changed = 'f1:query'
const read = () => location.search
function subscribe(callback: () => void) {
  window.addEventListener(changed, callback)
  return () => window.removeEventListener(changed, callback)
}

// Direct loads hydrate the static HTML first. Subsequent renders, including
// same-path popstate visits, read the URL of the committed page immediately.
export function useQuery() {
  const search = useSyncExternalStore(subscribe, read, () => '')
  useLayoutEffect(() => {
    if (search !== location.search) return
    delete document.documentElement.dataset.entryView
    delete document.documentElement.dataset.entryFilter
    delete document.documentElement.dataset.entryWrapper
  }, [search])
  return new URLSearchParams(search)
}
export function setQuery(params: URLSearchParams) {
  const url = new URL(location.href)
  url.search = params.toString()
  if (url.search === location.search) return
  history.replaceState(history.state, '', url)
  window.dispatchEvent(new Event(changed))
}
