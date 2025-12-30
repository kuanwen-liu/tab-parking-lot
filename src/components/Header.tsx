import { useState, useEffect, KeyboardEvent } from 'react';
import { useTabContext } from '../context/TabContext';

interface HeaderProps {
  searchInputRef: React.RefObject<HTMLInputElement>;
}

export function Header({ searchInputRef }: HeaderProps) {
  const [currentTime, setCurrentTime] = useState(new Date());
  const { searchTerm, setSearchTerm } = useTabContext();

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const handleClearSearch = () => {
    setSearchTerm('');
    searchInputRef.current?.focus();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      handleClearSearch();
    }
  };

  return (
    <header className="border-b border-terminal-green/30 px-6 py-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-6">
        <h1 className="text-2xl font-bold text-glow-strong flex items-center gap-2 flex-shrink-0">
          <span className="text-terminal-green-bright">TAB_PARKING_LOT</span>
          <span className="text-terminal-green-dim">//</span>
          <span className="cursor-blink">_</span>
        </h1>

        {/* Search Input */}
        <div className="flex-1 max-w-md relative">
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-terminal-green-dim text-sm">
              /
            </span>
            <input
              ref={searchInputRef}
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Search tabs..."
              className="w-full bg-terminal-bg border border-terminal-green/30 pl-8 pr-10 py-2 text-sm text-terminal-green font-mono focus:border-terminal-green focus:outline-none placeholder:text-terminal-green-dim/30"
            />
            {searchTerm && (
              <button
                onClick={handleClearSearch}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-terminal-green-dim hover:text-terminal-green transition-colors"
                title="Clear search (Esc)"
              >
                [X]
              </button>
            )}
          </div>
        </div>

        <div className="text-sm text-terminal-green-dim tabular-nums flex-shrink-0">
          {currentTime.toLocaleTimeString('en-US', { hour12: false })}
        </div>
      </div>
    </header>
  );
}
