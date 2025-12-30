import { useTabContext } from '../context/TabContext';

export function EmptyState() {
  const { showArchived } = useTabContext();

  if (showArchived) {
    return (
      <div className="border border-terminal-green/20 p-12 text-center space-y-4">
        <div className="text-terminal-green-dim text-lg">
          <span className="text-glow">&gt;</span> NO ARCHIVED TABS
        </div>
        <div className="text-sm text-terminal-green-dim/60 space-y-1">
          <p>Archive tabs to remove them from the main view</p>
          <p className="text-xs">Archived tabs can be restored at any time</p>
        </div>
        <div className="pt-4">
          <pre className="text-xs text-terminal-green-dim/40 inline-block text-left">
{`   ___
  |   |
  |   |  <-- Archived tabs will appear here
  |___|
`}
          </pre>
        </div>
      </div>
    );
  }

  return (
    <div className="border border-terminal-green/20 p-12 text-center space-y-4">
      <div className="text-terminal-green-dim text-lg">
        <span className="text-glow">&gt;</span> NO TABS PARKED
      </div>
      <div className="text-sm text-terminal-green-dim/60 space-y-1">
        <p>Enter a URL above to save your first tab</p>
        <p className="text-xs">Press <kbd className="text-terminal-green">Cmd+Enter</kbd> to save</p>
      </div>
      <div className="pt-4">
        <pre className="text-xs text-terminal-green-dim/40 inline-block text-left">
{`   ___
  |   |
  |   |  <-- Your tabs will appear here
  |___|
`}
        </pre>
      </div>
    </div>
  );
}
