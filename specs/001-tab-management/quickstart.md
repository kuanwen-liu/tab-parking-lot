# Quickstart Guide: Tab Parking Lot

**Feature**: Tab Management System
**Date**: 2025-12-30
**Target Audience**: Developers implementing this feature

## Overview

This guide helps you quickly set up and understand the Tab Parking Lot application. This is a client-side only React application with Vite and Tailwind CSS that saves browser tabs to LocalStorage with a retro terminal aesthetic.

## Prerequisites

- Node.js 18+ and npm/yarn/pnpm
- Modern browser (Chrome, Firefox, Safari, Edge)
- Basic familiarity with React, TypeScript, and Tailwind CSS

## Quick Setup

### 1. Initialize Vite Project

```bash
# Create new Vite project with React + TypeScript
npm create vite@latest tab-parking-lot -- --template react-ts
cd tab-parking-lot
```

### 2. Install Dependencies

```bash
# Install Tailwind CSS
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p

# Install react-window for virtualization
npm install react-window
npm install -D @types/react-window

# Optional: UUID generation (or use crypto.randomUUID())
npm install uuid
npm install -D @types/uuid
```

### 3. Configure Tailwind CSS

**tailwind.config.js**:
```javascript
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        terminal: {
          bg: '#0a0e0f',
          green: '#00ff00',
          dim: '#00aa00',
        },
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'Fira Code', 'Courier New', 'monospace'],
      },
    },
  },
  plugins: [],
}
```

**src/index.css**:
```css
@tailwind base;
@tailwind components;
@tailwind utilities;

/* Custom CSS for retro terminal effects */
@layer utilities {
  .text-glow {
    text-shadow:
      0 0 5px #00ff00,
      0 0 10px #00ff00,
      0 0 15px #00ff00;
  }

  .scanlines::before {
    content: "";
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: repeating-linear-gradient(
      0deg,
      rgba(0, 0, 0, 0.15),
      rgba(0, 0, 0, 0.15) 1px,
      transparent 1px,
      transparent 2px
    );
    pointer-events: none;
    z-index: 1000;
  }

  @keyframes blink {
    0%, 49% { opacity: 1; }
    50%, 100% { opacity: 0; }
  }

  .cursor-blink {
    animation: blink 1s infinite;
  }
}

body {
  margin: 0;
  font-family: 'JetBrains Mono', 'Fira Code', 'Courier New', monospace;
  background-color: #0a0e0f;
  color: #00ff00;
}
```

### 4. Project Structure

Create the following directory structure:

```
src/
├── components/
│   ├── App.tsx
│   ├── Header.tsx
│   ├── InputForm.tsx
│   ├── TabList.tsx
│   ├── TabItem.tsx
│   ├── CategorySidebar.tsx
│   ├── ArchiveView.tsx
│   └── EmptyState.tsx
├── hooks/
│   ├── useTabStorage.ts
│   ├── useKeyboardShortcuts.ts
│   └── useLocalStorage.ts
├── context/
│   └── TabContext.tsx
├── types/
│   └── tab.types.ts
├── utils/
│   ├── urlUtils.ts
│   ├── storageUtils.ts
│   └── constants.ts
├── index.css
└── main.tsx
```

## Core Implementation

### Step 1: Define Types

**src/types/tab.types.ts**:
```typescript
export interface TabEntry {
  id: string;
  url: string;
  title: string;
  notes?: string;
  categories: string[];
  createdAt: string;
  updatedAt: string;
  isArchived: boolean;
}

export interface CreateTabInput {
  url: string;
  title?: string;
  notes?: string;
  categories?: string[];
}

export interface StorageSchema {
  version: string;
  tabs: TabEntry[];
  customCategories: string[];
  lastUpdated: string;
}

export interface FilterState {
  searchTerm: string;
  selectedCategories: string[];
  showArchived: boolean;
}
```

### Step 2: Storage Utilities

**src/utils/storageUtils.ts**:
```typescript
import { StorageSchema, TabEntry } from '../types/tab.types';

const STORAGE_KEY = 'tab-parking-lot';
const SCHEMA_VERSION = '1.0.0';

export function loadFromStorage(): StorageSchema {
  try {
    const serialized = localStorage.getItem(STORAGE_KEY);
    if (!serialized) {
      return getInitialSchema();
    }
    return JSON.parse(serialized);
  } catch (error) {
    console.error('Failed to load storage:', error);
    return getInitialSchema();
  }
}

export function saveToStorage(schema: StorageSchema): void {
  try {
    const serialized = JSON.stringify(schema);
    localStorage.setItem(STORAGE_KEY, serialized);
  } catch (error) {
    if (error instanceof DOMException && error.name === 'QuotaExceededError') {
      throw new Error('Storage quota exceeded. Please archive or delete old tabs.');
    }
    throw error;
  }
}

function getInitialSchema(): StorageSchema {
  return {
    version: SCHEMA_VERSION,
    tabs: [],
    customCategories: [],
    lastUpdated: new Date().toISOString(),
  };
}
```

**src/utils/urlUtils.ts**:
```typescript
export function isValidUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

export function extractDomain(url: string): string {
  try {
    const urlObj = new URL(url);
    return urlObj.hostname;
  } catch {
    return 'Invalid URL';
  }
}
```

### Step 3: Tab Context

**src/context/TabContext.tsx**:
```typescript
import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { TabEntry, CreateTabInput, StorageSchema } from '../types/tab.types';
import { loadFromStorage, saveToStorage } from '../utils/storageUtils';
import { extractDomain, isValidUrl } from '../utils/urlUtils';
import { v4 as uuidv4 } from 'uuid';

interface TabContextValue {
  tabs: TabEntry[];
  createTab: (input: CreateTabInput) => void;
  updateTab: (id: string, updates: Partial<TabEntry>) => void;
  deleteTab: (id: string) => void;
  archiveTab: (id: string) => void;
  restoreTab: (id: string) => void;
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  selectedCategories: string[];
  setSelectedCategories: (categories: string[]) => void;
  filteredTabs: TabEntry[];
  allCategories: string[];
}

const TabContext = createContext<TabContextValue | null>(null);

export function TabProvider({ children }: { children: React.ReactNode }) {
  const [schema, setSchema] = useState<StorageSchema>(() => loadFromStorage());
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);

  // Auto-save to LocalStorage on every change
  useEffect(() => {
    saveToStorage(schema);
  }, [schema]);

  const createTab = (input: CreateTabInput) => {
    if (!isValidUrl(input.url)) {
      throw new Error('Invalid URL format');
    }

    const title = input.title?.trim() || extractDomain(input.url);
    const newTab: TabEntry = {
      id: uuidv4(),
      url: input.url,
      title,
      notes: input.notes,
      categories: input.categories || [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isArchived: false,
    };

    setSchema(prev => ({
      ...prev,
      tabs: [...prev.tabs, newTab],
      lastUpdated: new Date().toISOString(),
    }));
  };

  const updateTab = (id: string, updates: Partial<TabEntry>) => {
    setSchema(prev => ({
      ...prev,
      tabs: prev.tabs.map(tab =>
        tab.id === id
          ? { ...tab, ...updates, updatedAt: new Date().toISOString() }
          : tab
      ),
      lastUpdated: new Date().toISOString(),
    }));
  };

  const deleteTab = (id: string) => {
    setSchema(prev => ({
      ...prev,
      tabs: prev.tabs.filter(tab => tab.id !== id),
      lastUpdated: new Date().toISOString(),
    }));
  };

  const archiveTab = (id: string) => updateTab(id, { isArchived: true });
  const restoreTab = (id: string) => updateTab(id, { isArchived: false });

  // Filtered tabs with memoization
  const filteredTabs = useMemo(() => {
    let result = schema.tabs.filter(tab => !tab.isArchived);

    if (selectedCategories.length > 0) {
      result = result.filter(tab =>
        tab.categories.some(cat => selectedCategories.includes(cat))
      );
    }

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(tab =>
        tab.title.toLowerCase().includes(term) ||
        tab.url.toLowerCase().includes(term) ||
        tab.categories.some(cat => cat.toLowerCase().includes(term))
      );
    }

    return result;
  }, [schema.tabs, searchTerm, selectedCategories]);

  // All categories with counts
  const allCategories = useMemo(() => {
    const categories = new Set<string>();
    schema.tabs.forEach(tab => {
      tab.categories.forEach(cat => categories.add(cat));
    });
    return Array.from(categories).sort();
  }, [schema.tabs]);

  return (
    <TabContext.Provider
      value={{
        tabs: schema.tabs,
        createTab,
        updateTab,
        deleteTab,
        archiveTab,
        restoreTab,
        searchTerm,
        setSearchTerm,
        selectedCategories,
        setSelectedCategories,
        filteredTabs,
        allCategories,
      }}
    >
      {children}
    </TabContext.Provider>
  );
}

export function useTabContext() {
  const context = useContext(TabContext);
  if (!context) {
    throw new Error('useTabContext must be used within TabProvider');
  }
  return context;
}
```

### Step 4: Main App Component

**src/components/App.tsx**:
```typescript
import { TabProvider } from '../context/TabContext';
import Header from './Header';
import InputForm from './InputForm';
import CategorySidebar from './CategorySidebar';
import TabList from './TabList';

export default function App() {
  return (
    <TabProvider>
      <div className="min-h-screen bg-terminal-bg text-terminal-green font-mono relative scanlines">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <Header />
          <InputForm />
          <div className="flex gap-6 mt-8">
            <CategorySidebar />
            <TabList />
          </div>
        </div>
      </div>
    </TabProvider>
  );
}
```

## Key Features to Implement

### 1. Keyboard Shortcuts

Use global event listener in App component:

```typescript
useEffect(() => {
  const handleKeyboard = (e: KeyboardEvent) => {
    // Cmd/Ctrl + Enter to save
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      // Trigger save
    }

    // Escape to clear search
    if (e.key === 'Escape') {
      setSearchTerm('');
    }

    // Single key shortcuts (when not focused on input)
    if (e.target instanceof HTMLInputElement) return;

    if (e.key === 'd') {
      // Delete selected tab
    }
    if (e.key === 'o') {
      // Open selected tab
    }
  };

  window.addEventListener('keydown', handleKeyboard);
  return () => window.removeEventListener('keydown', handleKeyboard);
}, []);
```

### 2. Virtualization for Large Lists

Use react-window when tabs.length >= 100:

```typescript
import { FixedSizeList } from 'react-window';

{filteredTabs.length >= 100 ? (
  <FixedSizeList
    height={600}
    itemCount={filteredTabs.length}
    itemSize={60}
    width="100%"
  >
    {({ index, style }) => (
      <div style={style}>
        <TabItem tab={filteredTabs[index]} />
      </div>
    )}
  </FixedSizeList>
) : (
  filteredTabs.map(tab => <TabItem key={tab.id} tab={tab} />)
)}
```

### 3. Batch Open Tabs

```typescript
function openAllTabs(tabs: TabEntry[]) {
  if (tabs.length > 20) {
    if (!confirm(`Open ${tabs.length} tabs? This may slow your browser.`)) {
      return;
    }
  }

  tabs.forEach(tab => {
    try {
      window.open(tab.url, '_blank');
    } catch (error) {
      alert('Please allow pop-ups to open all tabs');
    }
  });
}
```

## Development Workflow

### Run Development Server

```bash
npm run dev
```

Open http://localhost:5173

### Build for Production

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

## Testing Checklist

Use this checklist to verify implementation:

### Functional Tests
- [ ] Add tab with custom title - appears in list
- [ ] Add tab without title - shows domain name
- [ ] Save tab with Cmd/Ctrl+Enter - works
- [ ] Close browser and reopen - tabs persist
- [ ] Add 100+ tabs - virtualization activates
- [ ] Search by keyword - filters in real-time
- [ ] Filter by category - shows only matching tabs
- [ ] Open All with 25+ tabs - shows warning
- [ ] Archive tab - disappears from main list
- [ ] Delete tab - permanently removed
- [ ] LocalStorage at 80% - shows warning

### Performance Tests
- [ ] Add/remove tab completes in <50ms
- [ ] Search updates in <100ms
- [ ] No re-renders on unrelated state changes (use React DevTools Profiler)
- [ ] Smooth scrolling with 500+ tabs

### Design Tests
- [ ] Scanline overlay visible
- [ ] Green glow on all text
- [ ] Blinking cursor in header
- [ ] Monospace font throughout
- [ ] Terminal-style input prompts
- [ ] CLI-style buttons

### Keyboard Tests
- [ ] Cmd/Ctrl+Enter saves tab
- [ ] Escape clears search
- [ ] Arrow keys navigate list
- [ ] 'd' deletes selected tab
- [ ] 'o' opens selected tab
- [ ] Tab key follows logical order

## Next Steps

After completing this quickstart:

1. Review `research.md` for detailed technical decisions
2. Check `data-model.md` for complete type definitions
3. See `contracts/tab-operations.md` for all API signatures
4. Run `/speckit.tasks` to generate implementation task list
5. Use `/speckit.implement` to execute the implementation plan

## Common Issues

### Issue: LocalStorage quota exceeded
**Solution**: Implement export/backup before deletion, as defined in contracts

### Issue: Pop-ups blocked on "Open All"
**Solution**: Already handled with try/catch and user message

### Issue: Performance lag with large lists
**Solution**: Ensure react-window virtualization kicks in at 100+ tabs

### Issue: Keyboard shortcuts not working
**Solution**: Check event listener is at App level and not blocked by input focus

## Resources

- [React Documentation](https://react.dev)
- [Vite Guide](https://vitejs.dev/guide/)
- [Tailwind CSS Docs](https://tailwindcss.com/docs)
- [react-window](https://github.com/bvaughn/react-window)
- [Web Storage API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Storage_API)

## Summary

You now have:
- ✅ Complete project setup instructions
- ✅ Core implementation skeleton
- ✅ Type definitions and utilities
- ✅ TabContext with all CRUD operations
- ✅ Testing checklist
- ✅ Performance optimization guidance

The quickstart provides everything needed to begin implementation. Follow the constitution principles and refer to detailed design documents for specifics.
