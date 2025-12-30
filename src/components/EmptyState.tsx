export function EmptyState() {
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
