import { useTabContext } from '../context/TabContext';

export function EmptyState() {
  const { showArchived, searchTerm, selectedCategories, tabs, setSearchTerm, setSelectedCategories } = useTabContext();

  // Check if we're in a filtered state with no results
  const hasActiveFilters = searchTerm.length > 0 || selectedCategories.length > 0;
  const hasAnyTabs = tabs.length > 0;

  // No results due to search/filter
  if (hasActiveFilters && hasAnyTabs) {
    return (
      <div className="border border-terminal-green/20 p-12 text-center space-y-4">
        <div className="text-terminal-green-dim text-lg">
          <span className="text-glow">&gt;</span> NO RESULTS FOUND
        </div>
        <div className="text-sm text-terminal-green-dim/60 space-y-2">
          {searchTerm && (
            <p>No tabs match search term: <span className="text-terminal-green">"{searchTerm}"</span></p>
          )}
          {selectedCategories.length > 0 && (
            <p>No tabs in selected categories: <span className="text-terminal-green">
              {selectedCategories.map(c => `#${c}`).join(', ')}
            </span></p>
          )}
          <div className="pt-2 flex gap-3 justify-center">
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="cli-button text-xs hover:bg-terminal-green/10"
              >
                [CLEAR SEARCH]
              </button>
            )}
            {selectedCategories.length > 0 && (
              <button
                onClick={() => setSelectedCategories([])}
                className="cli-button text-xs hover:bg-terminal-green/10"
              >
                [CLEAR FILTERS]
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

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
