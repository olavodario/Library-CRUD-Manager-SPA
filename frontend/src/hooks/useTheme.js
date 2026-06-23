import { useState } from 'react'

export function useTheme() {
  const [dark, setDark] = useState(
    () => document.documentElement.classList.contains('dark')
  )

  function toggle() {
    const next = !dark
    setDark(next)
    if (next) {
      document.documentElement.classList.add('dark')
      localStorage.setItem('spa12_theme', 'dark')
    } else {
      document.documentElement.classList.remove('dark')
      localStorage.setItem('spa12_theme', 'light')
    }
  }

  return { dark, toggle }
}
