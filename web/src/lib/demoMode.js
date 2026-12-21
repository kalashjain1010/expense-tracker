import { clearAllCaches } from './queryCache'

const KEY = 'expense_demo'

/** Demo = sample data, no Google account, nothing leaves the browser. */
export function isDemo() {
  if (import.meta.env.DEV && import.meta.env.VITE_DEMO_UI === '1') return true
  try {
    return sessionStorage.getItem(KEY) === '1'
  } catch {
    return false
  }
}

export function enterDemo() {
  clearAllCaches()
  sessionStorage.setItem(KEY, '1')
  window.location.assign('/')
}

/** Drop demo state (and its cached sample data) before a real sign-in. */
export function clearDemo() {
  clearAllCaches()
  sessionStorage.removeItem(KEY)
}

export function exitDemo() {
  clearDemo()
  window.location.assign('/')
}
