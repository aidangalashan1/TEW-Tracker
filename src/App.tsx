import { useEffect } from 'react'
import { AppProvider } from './context/AppContext'
import { AppLayout } from './AppLayout'
import { ToastProvider } from './components/Toast'
import { UpdateBanner } from './components/UpdateBanner'
import { isPopoutWindow, popoutInitialPage, popoutInitialUI, popoutInitialFocusedFedUid } from './lib/popout'
import { initUiScale } from './lib/uiScale'
import { initAutoUpdatePreference } from './lib/autoUpdate'

export default function App() {
  // Every window (main or popout) is its own Electron renderer/webContents,
  // so each needs this call — applies the user's stored Settings-page zoom
  // override on top of main's own display-based auto-scale for this window.
  useEffect(() => { initUiScale() }, [])

  // Only the main window's startup check is gated by this (see
  // electron/main.js) — no need for popouts to push it too.
  useEffect(() => {
    if (isPopoutWindow) return
    initAutoUpdatePreference()
  }, [])

  return (
    <AppProvider initialPage={popoutInitialPage} initialUI={popoutInitialUI} initialFocusedFedUid={popoutInitialFocusedFedUid}>
      <ToastProvider>
        {!isPopoutWindow && <UpdateBanner />}
        <AppLayout popout={isPopoutWindow} />
      </ToastProvider>
    </AppProvider>
  )
}
