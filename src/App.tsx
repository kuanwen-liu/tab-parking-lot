import { useEffect, useState, useRef } from 'react'
import { TabProvider, useTabContext } from './context/TabContext'
import { Header } from './components/Header'
import { InputForm } from './components/InputForm'
import { TabList } from './components/TabList'
import { CategorySidebar } from './components/CategorySidebar'
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts'
import { getStorageInfo } from './utils/storageUtils'

function AppContent() {
  const { tabs, filteredTabs, showArchived, setShowArchived, exportData, importData } = useTabContext()
  const [bootComplete, setBootComplete] = useState(false)
  const [bootText, setBootText] = useState<string[]>([])
  const [storageInfo, setStorageInfo] = useState(getStorageInfo())
  const [showQuotaWarning, setShowQuotaWarning] = useState(false)

  // Refs for keyboard shortcuts
  const urlInputRef = useRef<HTMLInputElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)

  // Set up keyboard shortcuts
  const { focusedTabIndex } = useKeyboardShortcuts({
    urlInputRef,
    searchInputRef,
  })

  // Update storage info when tabs change
  useEffect(() => {
    const info = getStorageInfo()
    setStorageInfo(info)
    if (info.isNearQuota && !showQuotaWarning) {
      setShowQuotaWarning(true)
    }
  }, [tabs, showQuotaWarning])

  // Handle file import
  const handleImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    try {
      await importData(file)
      alert('Data imported successfully!')
      // Reset the file input so the same file can be imported again
      event.target.value = ''
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Failed to import data')
      event.target.value = ''
    }
  }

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
      <div className="boot-animation pb-16">
        {/* Header */}
        <Header searchInputRef={searchInputRef} />

        {/* Storage Quota Warning */}
        {showQuotaWarning && storageInfo.isNearQuota && (
          <div className="border-b border-red-400/30 bg-red-900/20 px-6 py-3">
            <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="text-red-400 text-glow">⚠ WARNING:</span>
                <span className="text-sm text-red-400/90">
                  Storage quota at {storageInfo.percentUsed}% ({storageInfo.usedKB}KB used).
                  Consider archiving or deleting old tabs.
                </span>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={exportData}
                  className="cli-button text-xs text-red-400 hover:bg-red-900/20 transition-colors"
                  title="Export data as backup"
                >
                  [EXPORT BACKUP]
                </button>
                <button
                  onClick={() => setShowQuotaWarning(false)}
                  className="cli-button text-xs text-terminal-green-dim hover:text-terminal-green hover:bg-terminal-green/5 transition-colors"
                  title="Dismiss warning"
                >
                  [DISMISS]
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Tools & Storage Info Bar */}
        <div className="border-b border-terminal-green/20 px-6 py-3 bg-terminal-bg/50">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
            {/* Export/Import Buttons */}
            <div className="flex items-center gap-3">
              <span className="text-xs text-terminal-green-dim">
                <span className="text-glow">&gt;</span> TOOLS:
              </span>
              <button
                onClick={exportData}
                className="cli-button text-xs hover:bg-terminal-green/10 transition-colors"
                title="Export all data as JSON backup"
              >
                [EXPORT DATA]
              </button>
              <label className="cli-button text-xs hover:bg-terminal-green/10 transition-colors cursor-pointer">
                [IMPORT DATA]
                <input
                  type="file"
                  accept=".json"
                  onChange={handleImport}
                  className="hidden"
                />
              </label>
            </div>

            {/* Storage Usage Display */}
            <div className="flex items-center gap-4 text-xs">
              <div className="flex items-center gap-2">
                <span className="text-terminal-green-dim">STORAGE:</span>
                <span className={`tabular-nums ${storageInfo.isNearQuota ? 'text-red-400' : 'text-terminal-green'}`}>
                  {storageInfo.usedKB}KB
                </span>
                <span className="text-terminal-green-dim/60">|</span>
                <span className={`tabular-nums ${storageInfo.isNearQuota ? 'text-red-400' : 'text-terminal-green-dim'}`}>
                  {storageInfo.percentUsed}%
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content with Sidebar Layout */}
        <div className="max-w-7xl mx-auto px-6 py-8 flex gap-6">
          {/* Main Content Area */}
          <main className="flex-1 min-w-0">
            <div className="space-y-6">
              {/* Input Form */}
              <InputForm urlInputRef={urlInputRef} />

              {/* View Toggle and Tab List */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <h2 className="text-sm text-terminal-green-bright">
                      <span className="text-glow">&gt;</span> {showArchived ? 'ARCHIVED TABS' : 'PARKED TABS'} ({filteredTabs.length})
                    </h2>
                    <button
                      onClick={() => setShowArchived(!showArchived)}
                      className="cli-button text-xs hover:bg-terminal-green/10 transition-colors"
                    >
                      [{showArchived ? 'VIEW ACTIVE' : 'VIEW ARCHIVE'}]
                    </button>
                  </div>
                  {tabs.length > 0 && (
                    <div className="text-xs text-terminal-green-dim/60">
                      {tabs.filter(t => !t.isArchived).length} active | {tabs.filter(t => t.isArchived).length} archived
                    </div>
                  )}
                </div>
                <TabList tabs={filteredTabs} focusedTabIndex={focusedTabIndex} />
              </div>
            </div>
          </main>

          {/* Category Sidebar */}
          <CategorySidebar />
        </div>

        {/* Footer */}
        <footer className="fixed bottom-0 left-0 right-0 border-t border-terminal-green/30 bg-terminal-bg/95 backdrop-blur-sm px-6 py-2.5">
          <div className="max-w-7xl mx-auto flex items-center justify-between text-xs text-terminal-green-dim">
            <div className="flex gap-3 flex-wrap">
              <span className="text-terminal-green-dim/60">SHORTCUTS:</span>
              <span title="Save new tab">[Cmd+Enter] Save</span>
              <span title="Clear search or form">[Esc] Clear</span>
              <span title="Focus search bar">[/] Search</span>
              <span title="Navigate between tabs">[↑↓] Navigate</span>
              <span title="Quick actions on focused tab">[d/o/a] Del/Open/Arch</span>
              <span title="Focus new tab input">[n] New</span>
              <span title="Export all data">[e] Export</span>
            </div>
            <div className="tabular-nums text-terminal-green-dim/80">
              <span className="text-terminal-green">{tabs.length}</span> TABS
              <span className="text-terminal-green-dim/40"> | </span>
              <span className="text-terminal-green">{tabs.filter(t => !t.isArchived).length}</span> ACTIVE
              <span className="text-terminal-green-dim/40"> | </span>
              <span className="text-terminal-green-dim">{tabs.filter(t => t.isArchived).length}</span> ARCHIVED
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
