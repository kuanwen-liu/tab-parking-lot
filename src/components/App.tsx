import { useEffect, useState } from 'react'
import { TabProvider, useTabContext } from '../context/TabContext'

function AppContent() {
  const { tabs, filteredTabs, allCategories } = useTabContext()
  const [bootComplete, setBootComplete] = useState(false)
  const [bootText, setBootText] = useState<string[]>([])

  useEffect(() => {
    // Terminal boot sequence
    const bootSequence = [
      'INITIALIZING TAB_PARKING_LOT SYSTEM...',
      'LOADING CORE MODULES... OK',
      'CHECKING LOCALSTORAGE... OK',
      'ESTABLISHING SESSION... OK',
      'READY.',
    ]

    let currentLine = 0
    const bootInterval = setInterval(() => {
      if (currentLine < bootSequence.length) {
        setBootText(prev => [...prev, bootSequence[currentLine]])
        currentLine++
      } else {
        clearInterval(bootInterval)
        setTimeout(() => setBootComplete(true), 500)
      }
    }, 300)

    return () => clearInterval(bootInterval)
  }, [])

  if (!bootComplete) {
    return (
      <div className="min-h-screen bg-terminal-bg text-terminal-green font-mono p-8 scanlines crt-screen crt-flicker">
        <div className="max-w-4xl mx-auto">
          <div className="space-y-2">
            {bootText.map((line, i) => (
              <div key={i} className="text-glow animate-pulse">
                <span className="text-terminal-green-dim">$</span> {line}
              </div>
            ))}
            {bootText.length > 0 && (
              <div className="inline-block w-3 h-5 bg-terminal-green cursor-blink ml-2" />
            )}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-terminal-bg text-terminal-green font-mono relative scanlines crt-screen crt-noise scan-line">
      <div className="boot-animation">
        {/* Header */}
        <header className="border-b border-terminal-green/30 px-6 py-4">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <h1 className="text-2xl font-bold text-glow-strong flex items-center gap-2">
              <span className="text-terminal-green-bright">TAB_PARKING_LOT</span>
              <span className="text-terminal-green-dim">//</span>
              <span className="cursor-blink">_</span>
            </h1>
            <div className="text-sm text-terminal-green-dim tabular-nums">
              {new Date().toLocaleTimeString('en-US', { hour12: false })}
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-7xl mx-auto px-6 py-8">
          <div className="space-y-6">
            {/* Welcome Message */}
            <div className="text-glow space-y-2">
              <p className="text-terminal-green-bright">
                &gt; SYSTEM READY. AWAITING COMMANDS...
              </p>
              <p className="text-terminal-green-dim text-sm">
                Tab Parking Lot v1.0.0 | LocalStorage Initialized
              </p>
            </div>

            {/* Status Display */}
            <div className="border border-terminal-green/20 p-6 space-y-4">
              <div className="text-terminal-green-dim">
                <span className="text-terminal-green-bright">[PHASE 2 COMPLETE]</span>
                <ul className="mt-2 space-y-1 text-sm ml-4">
                  <li>✓ TypeScript types defined</li>
                  <li>✓ Constants and utilities created</li>
                  <li>✓ LocalStorage integration active</li>
                  <li>✓ TabContext with full CRUD operations</li>
                  <li>✓ Filtering and search memoized</li>
                  <li>✓ Export/import functionality ready</li>
                </ul>
              </div>
              <div className="mt-4 pt-4 border-t border-terminal-green/20">
                <p className="text-sm text-terminal-green-dim">
                  Foundation ready - User story implementation can now begin
                </p>
              </div>
            </div>

            {/* Example of CLI-style buttons */}
            <div className="flex gap-3 items-center">
              <button className="cli-button">
                [SAVE TAB]
              </button>
              <button className="cli-button">
                [VIEW ARCHIVE]
              </button>
              <button className="cli-button">
                [EXPORT]
              </button>
            </div>
          </div>
        </main>

        {/* Footer */}
        <footer className="fixed bottom-0 left-0 right-0 border-t border-terminal-green/30 bg-terminal-bg/90 backdrop-blur-sm px-6 py-2">
          <div className="max-w-7xl mx-auto flex items-center justify-between text-xs text-terminal-green-dim">
            <div className="flex gap-4">
              <span>[Cmd+Enter] Save</span>
              <span>[Esc] Clear</span>
              <span>[/] Search</span>
            </div>
            <div className="tabular-nums">
              TABS: {tabs.length} | ACTIVE: {tabs.filter(t => !t.isArchived).length} | ARCHIVED: {tabs.filter(t => t.isArchived).length} | CATEGORIES: {allCategories.length}
            </div>
          </div>
        </footer>
      </div>
    </div>
  )
}

function App() {
  return (
    <TabProvider>
      <AppContent />
    </TabProvider>
  )
}

export default App
