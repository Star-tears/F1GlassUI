import { useF1 } from 'f1glass-ui'
export function useText() {
  const { locale } = useF1()
  return (zh: string, en: string) => (locale === 'zh' ? zh : en)
}
