import { useTabContext } from '../context/TabContext';

export function CategorySidebar() {
  const { allCategories, selectedCategories, setSelectedCategories } = useTabContext();

  const handleCategoryClick = (categoryName: string) => {
    if (selectedCategories.includes(categoryName)) {
      // Remove category from selection
      setSelectedCategories(selectedCategories.filter(c => c !== categoryName));
    } else {
      // Add category to selection
      setSelectedCategories([...selectedCategories, categoryName]);
    }
  };

  const handleClearFilters = () => {
    setSelectedCategories([]);
  };

  if (allCategories.length === 0) {
    return (
      <aside className="w-64 border-l border-terminal-green/20 p-4">
        <div className="space-y-4">
          <h2 className="text-sm text-terminal-green-bright border-b border-terminal-green/20 pb-2">
            <span className="text-glow">&gt;</span> CATEGORIES
          </h2>
          <div className="text-xs text-terminal-green-dim/60">
            No categories yet. Add categories to your tabs to filter them.
          </div>
        </div>
      </aside>
    );
  }

  return (
    <aside className="w-64 border-l border-terminal-green/20 p-4">
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-terminal-green/20 pb-2">
          <h2 className="text-sm text-terminal-green-bright">
            <span className="text-glow">&gt;</span> CATEGORIES
          </h2>
          {selectedCategories.length > 0 && (
            <button
              onClick={handleClearFilters}
              className="text-xs text-terminal-green-dim hover:text-terminal-green"
            >
              [CLEAR]
            </button>
          )}
        </div>

        {/* Active Filters */}
        {selectedCategories.length > 0 && (
          <div className="text-xs text-terminal-green-dim pb-2">
            <div className="mb-1">Active filters:</div>
            <div className="flex flex-wrap gap-1">
              {selectedCategories.map((cat, idx) => (
                <span key={idx} className="text-terminal-green-bright">
                  #{cat}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Category List */}
        <div className="space-y-2">
          {allCategories.map((category) => {
            const isSelected = selectedCategories.includes(category.name);
            return (
              <button
                key={category.name}
                onClick={() => handleCategoryClick(category.name)}
                className={`
                  w-full text-left px-3 py-2 border transition-colors
                  ${isSelected
                    ? 'border-terminal-green bg-terminal-green/10 text-terminal-green-bright'
                    : 'border-terminal-green/30 text-terminal-green-dim hover:border-terminal-green/50 hover:bg-terminal-green/5'
                  }
                `}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono">
                    {isSelected && '> '}#{category.name}
                  </span>
                  <span className={`text-xs tabular-nums ${isSelected ? 'text-terminal-green' : 'text-terminal-green-dim/60'}`}>
                    {category.count}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Info */}
        <div className="pt-2 border-t border-terminal-green/10 text-xs text-terminal-green-dim/50">
          Click to filter tabs by category
        </div>
      </div>
    </aside>
  );
}
