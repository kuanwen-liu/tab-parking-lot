import { List } from 'react-window';
import type { TabEntry } from '../types/tab.types';
import { TabItem } from './TabItem';
import { EmptyState } from './EmptyState';
import { VIRTUALIZATION_THRESHOLD } from '../utils/constants';

interface TabListProps {
  tabs: TabEntry[];
}

export function TabList({ tabs }: TabListProps) {
  // Show empty state if no tabs
  if (tabs.length === 0) {
    return <EmptyState />;
  }

  // Use virtualization for large lists (100+ tabs)
  if (tabs.length >= VIRTUALIZATION_THRESHOLD) {
    const ROW_HEIGHT = 120; // Approximate height per collapsed tab item
    const LIST_HEIGHT = Math.min(tabs.length * ROW_HEIGHT, 600); // Max 600px

    return (
      <div className="border border-terminal-green/20">
        <div className="px-4 py-2 border-b border-terminal-green/20 text-xs text-terminal-green-dim">
          <span className="text-glow">&gt;</span> VIRTUALIZED MODE ({tabs.length} tabs)
        </div>
        <List
          height={LIST_HEIGHT}
          itemCount={tabs.length}
          itemSize={ROW_HEIGHT}
          width="100%"
        >
          {({ index, style }) => (
            <div style={style} className="px-2 py-2">
              <TabItem tab={tabs[index]} />
            </div>
          )}
        </List>
      </div>
    );
  }

  // Regular rendering for smaller lists
  return (
    <div className="space-y-3">
      {tabs.map((tab) => (
        <TabItem key={tab.id} tab={tab} />
      ))}
    </div>
  );
}
