import { useState, memo, useCallback } from 'react';
import type { TabEntry } from '../types/tab.types';
import { useTabContext } from '../context/TabContext';
import { extractDomain } from '../utils/urlUtils';

interface TabItemProps {
  tab: TabEntry;
  isSelected?: boolean;
  onSelect?: (id: string, selected: boolean) => void;
  showCheckbox?: boolean;
  isKeyboardFocused?: boolean;
}

const TabItem = memo(function TabItem({ tab, isSelected = false, onSelect, showCheckbox = false, isKeyboardFocused = false }: TabItemProps) {
  const { updateTab, deleteTab, archiveTab, restoreTab, allCategories } = useTabContext();
  const [isExpanded, setIsExpanded] = useState(false);
  const [isEditingCategories, setIsEditingCategories] = useState(false);
  const [editedCategories, setEditedCategories] = useState('');

  const handleOpen = useCallback(() => {
    try {
      window.open(tab.url, '_blank');
    } catch (error) {
      console.error('Failed to open tab:', error);
      alert('Failed to open URL. Please check your browser settings.');
    }
  }, [tab.url]);

  const handleArchive = useCallback(() => {
    archiveTab(tab.id);
  }, [archiveTab, tab.id]);

  const handleRestore = useCallback(() => {
    restoreTab(tab.id);
  }, [restoreTab, tab.id]);

  const handleDelete = useCallback(() => {
    if (window.confirm(`Delete tab: ${tab.title}?`)) {
      deleteTab(tab.id);
    }
  }, [deleteTab, tab.id, tab.title]);

  const handleStartEditCategories = useCallback(() => {
    setEditedCategories(tab.categories.join(', '));
    setIsEditingCategories(true);
  }, [tab.categories]);

  const handleSaveCategories = useCallback(() => {
    const newCategories = editedCategories
      .split(',')
      .map(cat => cat.trim())
      .filter(cat => cat.length > 0);

    updateTab(tab.id, { categories: newCategories });
    setIsEditingCategories(false);
  }, [editedCategories, updateTab, tab.id]);

  const handleCancelEditCategories = useCallback(() => {
    setIsEditingCategories(false);
    setEditedCategories('');
  }, []);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <div className={`border p-4 transition-colors group ${
      isKeyboardFocused
        ? 'border-terminal-green bg-terminal-green/5 shadow-[0_0_10px_rgba(0,255,0,0.3)]'
        : 'border-terminal-green/20 hover:border-terminal-green/40'
    }`}>
      {/* Keyboard Focus Indicator */}
      {isKeyboardFocused && (
        <div className="text-xs text-terminal-green-bright mb-2 flex items-center gap-2">
          <span className="text-glow">&gt;</span>
          <span>FOCUSED (press d/o/a)</span>
        </div>
      )}
      {/* Header Row */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0 flex items-start gap-3">
          {/* Checkbox for batch selection */}
          {showCheckbox && onSelect && (
            <input
              type="checkbox"
              checked={isSelected}
              onChange={(e) => onSelect(tab.id, e.target.checked)}
              className="mt-1 w-4 h-4 bg-terminal-bg border border-terminal-green/40 checked:bg-terminal-green/20 cursor-pointer"
              title="Select for batch action"
            />
          )}

          <div className="flex-1 min-w-0">
            {/* Title */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="text-terminal-green-dim hover:text-terminal-green text-xs"
                title={isExpanded ? 'Collapse' : 'Expand'}
              >
                [{isExpanded ? '-' : '+'}]
              </button>
              <h3 className="text-terminal-green text-glow font-semibold truncate">
                {tab.title}
              </h3>
            </div>

          {/* URL and Domain */}
          <div className="mt-1 ml-7 text-xs text-terminal-green-dim/70 truncate">
            <span className="text-terminal-green-dim">&gt;</span> {extractDomain(tab.url)}
          </div>

          {/* Categories */}
          {tab.categories.length > 0 && !isEditingCategories && (
            <div className="mt-2 ml-7 flex gap-2 flex-wrap items-center">
              {tab.categories.map((cat, idx) => (
                <span
                  key={idx}
                  className="text-xs px-2 py-0.5 border border-terminal-green/30 text-terminal-green-dim"
                >
                  #{cat}
                </span>
              ))}
              <button
                onClick={handleStartEditCategories}
                className="text-xs text-terminal-green-dim hover:text-terminal-green"
                title="Edit categories"
              >
                [EDIT]
              </button>
            </div>
          )}

          {/* Edit Categories Form */}
          {isEditingCategories && (
            <div className="mt-2 ml-7 space-y-2">
              <input
                type="text"
                value={editedCategories}
                onChange={(e) => setEditedCategories(e.target.value)}
                placeholder="Work, Research, Read Later"
                className="w-full bg-terminal-bg border border-terminal-green/40 px-2 py-1 text-xs text-terminal-green font-mono focus:border-terminal-green focus:outline-none"
                autoFocus
              />
              <div className="flex gap-2">
                <button
                  onClick={handleSaveCategories}
                  className="cli-button text-xs hover:bg-terminal-green/10"
                >
                  [SAVE]
                </button>
                <button
                  onClick={handleCancelEditCategories}
                  className="cli-button text-xs text-terminal-green-dim hover:text-terminal-green hover:bg-terminal-green/5"
                >
                  [CANCEL]
                </button>
              </div>
            </div>
          )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2 items-start">
          <button
            onClick={handleOpen}
            className="cli-button text-xs hover:bg-terminal-green/10 transition-colors"
            title="Open in new tab"
          >
            [OPEN]
          </button>
          {tab.isArchived ? (
            <button
              onClick={handleRestore}
              className="cli-button text-xs text-terminal-green-bright hover:text-terminal-green hover:bg-terminal-green/10 transition-colors"
              title="Restore to active tabs"
            >
              [RESTORE]
            </button>
          ) : (
            <button
              onClick={handleArchive}
              className="cli-button text-xs text-terminal-green-dim hover:text-terminal-green hover:bg-terminal-green/5 transition-colors"
              title="Archive tab"
            >
              [ARCHIVE]
            </button>
          )}
          <button
            onClick={handleDelete}
            className="cli-button text-xs text-red-400/70 hover:text-red-400 hover:bg-red-900/10 transition-colors"
            title="Delete permanently"
          >
            [DELETE]
          </button>
        </div>
      </div>

      {/* Expanded Details */}
      {isExpanded && (
        <div className="mt-3 ml-7 pt-3 border-t border-terminal-green/10 space-y-2">
          {/* Full URL */}
          <div className="text-xs">
            <span className="text-terminal-green-dim">URL:</span>{' '}
            <a
              href={tab.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-terminal-green/80 hover:text-terminal-green underline break-all"
            >
              {tab.url}
            </a>
          </div>

          {/* Notes */}
          {tab.notes && (
            <div className="text-xs">
              <span className="text-terminal-green-dim">Notes:</span>{' '}
              <span className="text-terminal-green-dim/80">{tab.notes}</span>
            </div>
          )}

          {/* Metadata */}
          <div className="text-xs text-terminal-green-dim/50 space-y-0.5">
            <div>Created: {formatDate(tab.createdAt)}</div>
            {tab.createdAt !== tab.updatedAt && (
              <div>Updated: {formatDate(tab.updatedAt)}</div>
            )}
            <div className="font-mono text-[10px]">ID: {tab.id.slice(0, 8)}</div>
          </div>
        </div>
      )}
    </div>
  );
});

export { TabItem };
