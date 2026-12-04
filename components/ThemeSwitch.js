import { useEffect, useState } from 'react'
import { useTheme } from 'next-themes'
import { Moon, Sun } from './icons'

const ThemeSwitch = () => {
  const [mounted, setMounted] = useState(false)
  const { resolvedTheme, setTheme } = useTheme()
  useEffect(() => setMounted(true), [])

  // Until the client knows the stored theme, render the default (dark) state.
  const isDark = !mounted || resolvedTheme !== 'light'

  return (
    <button
      type="button"
      className="inline-flex h-10 w-10 items-center justify-center rounded-full text-ink-soft transition-colors hover:bg-ink/5 hover:text-ink"
      aria-label={isDark ? 'Switch to the light theme' : 'Switch to the dark theme'}
      title={isDark ? 'Light theme' : 'Dark theme'}
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
    >
      {isDark ? <Sun /> : <Moon />}
    </button>
  )
}

export default ThemeSwitch
