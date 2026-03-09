// App wrapper - add global styles and providers here
import { useState, useEffect } from 'react'
import '../styles/globals.css'
import { ThemeProvider } from '../lib/ThemeContext'
import { SWRConfig } from 'swr'

export default function MyApp({ Component, pageProps }) {
  const [mounted, setMounted] = useState(false)
  useEffect(() => { setMounted(true) }, [])

  // During SSR/prerender, render without SWRConfig to avoid useContext crash
  if (!mounted) {
    return (
      <ThemeProvider>
        <Component {...pageProps} />
      </ThemeProvider>
    )
  }

  return (
    <SWRConfig value={{ provider: () => new Map() }}>
      <ThemeProvider>
        <Component {...pageProps} />
      </ThemeProvider>
    </SWRConfig>
  )
}
