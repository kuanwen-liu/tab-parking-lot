import { useState, useCallback, memo } from 'react';
import type { CSSProperties } from 'react';
import { List, RowComponentProps } from 'react-window';
import type { TabEntry } from '../types/tab.types';
import { TabItem } from './TabItem';
import { EmptyState } from './EmptyState';
import { VIRTUALIZATION_THRESHOLD } from '../utils/constants';
import { useTabContext } from '../context/TabContext';

interface TabListProps {
  tabs: TabEntry[];
  focusedTabIndex?: number;
}

export function TabList({ tabs, focusedTabIndex = -1 }: TabListProps) {
  const { batchDeleteTabs, batchArchiveTabs, openAllTabs } = useTabContext();
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [batchMode, setBatchMode] = useState(false);

  // Show empty state if no tabs
  if (tabs.length === 0) {
    return <EmptyState />;
  }

  const handleSelect = useCallback((id: string, selected: boolean) => {
    setSelectedIds(prev => {
      const newSet = new Set(prev);
      if (selected) {
        newSet.add(id);
      } else {
        newSet.delete(id);
      }
      return newSet;
    });
  }, []);

  const handleSelectAll = useCallback(() => {
    if (selectedIds.size === tabs.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(tabs.map(t => t.id)));
    }
  }, [selectedIds.size, tabs]);

  const handleBatchDelete = useCallback(() => {
    if (selectedIds.size === 0) return;

    const confirmed = window.confirm(
      `Delete ${selectedIds.size} selected tab${selectedIds.size === 1 ? '' : 's'}? This action cannot be undone.`
    );

    if (confirmed) {
      batchDeleteTabs(Array.from(selectedIds));
      setSelectedIds(new Set());
      setBatchMode(false);
    }
  }, [selectedIds, batchDeleteTabs]);

  const handleBatchArchive = useCallback(() => {
    if (selectedIds.size === 0) return;

    batchArchiveTabs(Array.from(selectedIds));
    setSelectedIds(new Set());
    setBatchMode(false);
  }, [selectedIds, batchArchiveTabs]);

  const handleCancelBatch = useCallback(() => {
    setBatchMode(false);
    setSelectedIds(new Set());
  }, []);

  // Use virtualization for large lists (100+ tabs)
  if (tabs.length >= VIRTUALIZATION_THRESHOLD) {
    const ROW_HEIGHT = 120; // Approximate height per collapsed tab item
    const LIST_HEIGHT = Math.min(tabs.length * ROW_HEIGHT, 600); // Max 600px

    // Define custom row props type
    type CustomRowProps = {
      tabs: TabEntry[];
      selectedIds: Set<string>;
      batchMode: boolean;
      focusedTabIndex: number;
    };

    // Row component for virtualized list
    const Row = ({ index, style, tabs, selectedIds, batchMode, focusedTabIndex }: RowComponentProps<CustomRowProps>) => (
      <div style={style} className="px-2 py-2">
        <TabItem
          tab={tabs[index]}
          isSelected={selectedIds.has(tabs[index].id)}
          onSelect={handleSelect}
          showCheckbox={batchMode}
          isKeyboardFocused={index === focusedTabIndex}
        />
      </div>
    );

    return (
      <div className="border border-terminal-green/20">
        <div className="px-4 py-2 border-b border-terminal-green/20 text-xs text-terminal-green-dim">
          <span className="text-glow">&gt;</span> VIRTUALIZED MODE ({tabs.length} tabs)
        </div>
        <List<CustomRowProps>
          style={{ height: LIST_HEIGHT, width: '100%' }}
          rowCount={tabs.length}
          rowHeight={ROW_HEIGHT}
          rowComponent={Row}
          rowProps={{ tabs, selectedIds, batchMode, focusedTabIndex }}
        />
      </div>
    );
  }

  // Regular rendering for smaller lists
  return (
    <div className="space-y-3">
      {/* Batch Mode Controls */}
      {tabs.length > 0 && (
        <div className="border border-terminal-green/20 p-3 flex items-center justify-between">
          <div className="flex gap-3 items-center">
            {!batchMode ? (
              <>
                <button
                  onClick={() => setBatchMode(true)}
                  className="cli-button text-xs hover:bg-terminal-green/10 transition-colors"
                >
                  [BATCH SELECT]
                </button>
                <button
                  onClick={() => openAllTabs(tabs)}
                  className="cli-button text-xs hover:bg-terminal-green/10 transition-colors"
                  title={`Open all ${tabs.length} tabs in new browser tabs`}
                >
                  [OPEN ALL {tabs.length}]
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={handleSelectAll}
                  className="cli-button text-xs hover:bg-terminal-green/10 transition-colors"
                >
                  [{selectedIds.size === tabs.length ? 'DESELECT ALL' : 'SELECT ALL'}]
                </button>
                <button
                  onClick={handleBatchArchive}
                  disabled={selectedIds.size === 0}
                  className="cli-button text-xs hover:bg-terminal-green/10 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  [ARCHIVE SELECTED ({selectedIds.size})]
                </button>
                <button
                  onClick={handleBatchDelete}
                  disabled={selectedIds.size === 0}
                  className="cli-button text-xs text-red-400/70 hover:text-red-400 hover:bg-red-900/10 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  [DELETE SELECTED ({selectedIds.size})]
                </button>
                <button
                  onClick={handleCancelBatch}
                  className="cli-button text-xs text-terminal-green-dim hover:text-terminal-green hover:bg-terminal-green/5 transition-colors"
                >
                  [CANCEL]
                </button>
              </>
            )}
          </div>
          {batchMode && (
            <div className="text-xs text-terminal-green-dim">
              {selectedIds.size} of {tabs.length} selected
            </div>
          )}
        </div>
      )}

      {/* Tab Items */}
      {tabs.map((tab, index) => (
        <TabItem
          key={tab.id}
          tab={tab}
          isSelected={selectedIds.has(tab.id)}
          onSelect={handleSelect}
          showCheckbox={batchMode}
          isKeyboardFocused={index === focusedTabIndex}
        />
      ))}
    </div>
  );
}
