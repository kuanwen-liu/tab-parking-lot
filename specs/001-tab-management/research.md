# Research: Tab Management System

**Date**: 2025-12-30
**Feature**: Tab Management System
**Phase**: Phase 0 - Research & Technical Decisions

## Technology Stack Decisions

### Decision: React 18+ with Vite 5+

**Rationale**:
- Constitution mandates React + Vite stack
- React 18 provides automatic batching for state updates (critical for performance)
- Vite 5 offers fastest HMR and build times for optimal DX
- No backend needed - purely client-side application

**Alternatives considered**:
- N/A - Constitution requirement

### Decision: Tailwind CSS 3.4+

**Rationale**:
- Constitution mandates Tailwind for all styling
- Utility-first approach prevents CSS bloat
- Custom CSS only for specialized effects (scanlines, glow, cursor blink)
- JIT mode ensures minimal bundle size

**Alternatives considered**:
- N/A - Constitution requirement

### Decision: TypeScript

**Rationale**:
- Type safety for tab data structures and LocalStorage operations
- Better IDE support and refactoring
- Catches errors at compile time (URL validation, category types)
- Standard for modern React projects

**Alternatives considered**:
- JavaScript - Rejected because TypeScript provides critical type safety for data persistence

## Performance Optimization Research

### Decision: React Context + useMemo for State Management

**Rationale**:
- No external state library needed for this app scope
- Context provides global state for tabs/categories/filters
- useMemo/useCallback prevent unnecessary re-renders
- Simpler than Redux/Zustand for single-entity management

**Alternatives considered**:
- Redux - Overkill for simple tab array management
- Zustand - Adds unnecessary dependency
- Local state - Would require prop drilling

### Decision: Virtual Scrolling with react-window

**Rationale**:
- Constitution requires virtualization for 100+ tabs
- react-window is lightweight (6KB) and performant
- Handles variable-height items for tabs with long URLs
- Proven solution for large lists

**Alternatives considered**:
- react-virtualized - Heavier, more features than needed
- Custom virtualization - More complex, error-prone
- No virtualization - Would violate performance constitution for 100+ items

### Decision: Debounced Search with useMemo

**Rationale**:
- Real-time filtering without performance degradation
- useMemo caches filtered results until search term or tabs change
- No debouncing library needed - simple custom hook
- Meets <100ms response time requirement

**Alternatives considered**:
- lodash.debounce - Adds dependency
- Server-side search - No backend per constitution
- No optimization - Would lag with 500+ tabs

## LocalStorage Persistence Research

### Decision: JSON Serialization with Schema Versioning

**Rationale**:
- Constitution requires LocalStorage for all data
- JSON.stringify/parse for tab objects
- Include schema version field for future migrations
- Wrap all operations in try/catch for quota errors

**Data Structure**:
```typescript
interface StorageSchema {
  version: string; // e.g., "1.0.0"
  tabs: TabEntry[];
  categories: string[]; // user-created categories
  lastUpdated: string; // ISO timestamp
}
```

**Alternatives considered**:
- IndexedDB - More complex API, overkill for simple key-value storage
- sessionStorage - Doesn't persist across browser sessions
- Third-party storage library - Adds unnecessary dependency

### Decision: Automatic Save on Every Change

**Rationale**:
- Ensure no data loss
- LocalStorage is synchronous and fast
- No need for manual save button
- Constitution requires 100% persistence reliability

**Alternatives considered**:
- Manual save - Poor UX, data loss risk
- Debounced save - Adds complexity, data loss on crash
- Save on unmount - May miss data if tab crashes

### Decision: LocalStorage Quota Error Handling

**Rationale**:
- Constitution requires graceful quota exceeded handling
- Display user-friendly warning at 80% capacity
- Offer export/backup before deletion
- Suggest archiving old tabs

**Implementation**:
- Calculate storage size on each save
- Typical quota: 5-10MB across browsers
- Warn user with message and export option
- Prevent new saves if quota exceeded

**Alternatives considered**:
- Compress data - Adds complexity, minimal benefit
- Automatic cleanup - User data loss risk
- Ignore quota - Violates constitution

## Keyboard Shortcuts Research

### Decision: Global Event Listeners with useEffect

**Rationale**:
- Constitution mandates Command+Enter, arrow keys, one-key shortcuts
- Single global keyboard handler at App level
- Prevent defaults for custom shortcuts
- Check for modifier keys (Cmd/Ctrl)

**Shortcuts to Implement**:
- Cmd/Ctrl + Enter: Save tab
- Arrow Up/Down: Navigate list
- Escape: Clear search/focus
- 'd': Delete selected tab
- 'o': Open selected tab
- 'a': Archive selected tab
- '/': Focus search bar

**Alternatives considered**:
- Component-level handlers - Would cause conflicts
- Third-party library (react-hotkeys) - Adds dependency
- No global handler - Wouldn't work when focus changes

### Decision: Visual Keyboard Hints

**Rationale**:
- Constitution requires keyboard hints in UI
- Display shortcuts next to actions (e.g., "[d]elete", "[o]pen")
- Show Cmd/Ctrl + Enter hint in input placeholder
- Use terminal-style formatting

**Alternatives considered**:
- Separate help modal - Hidden until user looks for it
- Tooltips - Not visible by default
- No hints - Poor discoverability

## Retro Terminal Design Research

### Decision: CRT Scanline Overlay with CSS Pseudo-element

**Rationale**:
- Constitution requires scanline effect
- Use ::before or ::after pseudo-element
- Repeating linear gradient for scanlines
- Minimal performance impact

**CSS Implementation**:
```css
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
```

**Alternatives considered**:
- Image overlay - Larger file size, less flexible
- Canvas animation - Performance overhead
- SVG pattern - More complex

### Decision: Green Glow with text-shadow

**Rationale**:
- Constitution requires green glow on all text
- Multiple text-shadow layers for depth
- Tailwind custom utility class

**CSS Implementation**:
```css
.text-glow {
  text-shadow:
    0 0 5px #0f0,
    0 0 10px #0f0,
    0 0 15px #0f0;
}
```

**Alternatives considered**:
- Filter: drop-shadow - Less precise control
- Box-shadow - Doesn't work on text
- Neon library - Adds dependency

### Decision: Blinking Cursor Animation

**Rationale**:
- Constitution requires blinking _ cursor in header
- CSS keyframe animation
- 1s blink cycle (0.5s visible, 0.5s hidden)

**CSS Implementation**:
```css
@keyframes blink {
  0%, 49% { opacity: 1; }
  50%, 100% { opacity: 0; }
}

.cursor-blink {
  animation: blink 1s infinite;
}
```

**Alternatives considered**:
- JavaScript toggle - Less efficient
- Faster blink - Visually distracting

### Decision: Monospace Font (JetBrains Mono or Fira Code)

**Rationale**:
- Constitution requires monospace throughout
- JetBrains Mono: Modern, excellent readability
- Fira Code: Popular, includes ligatures
- Fallback: Courier New (system default)

**Alternatives considered**:
- Source Code Pro - Less distinctive
- Inconsolata - Thinner, less readable at small sizes
- System monospace - Inconsistent across platforms

## URL Domain Extraction Research

### Decision: Native URL API

**Rationale**:
- Browser-native URL parsing
- No external dependencies
- Handles edge cases (subdomains, ports, protocols)
- Matches spec requirement for domain extraction

**Implementation**:
```typescript
function extractDomain(url: string): string {
  try {
    const urlObj = new URL(url);
    return urlObj.hostname; // e.g., "github.com"
  } catch {
    return url; // Invalid URL, return as-is
  }
}
```

**Alternatives considered**:
- Regex parsing - Error-prone, misses edge cases
- Third-party library - Unnecessary dependency
- Manual string splitting - Fragile

## Search Implementation Research

### Decision: Client-side Substring Matching with useMemo

**Rationale**:
- Real-time filtering as user types
- Case-insensitive substring match across title, URL, tags
- useMemo caches results until search term or tabs change
- No backend needed per constitution

**Implementation**:
```typescript
const filteredTabs = useMemo(() => {
  if (!searchTerm) return tabs;
  const term = searchTerm.toLowerCase();
  return tabs.filter(tab =>
    tab.title.toLowerCase().includes(term) ||
    tab.url.toLowerCase().includes(term) ||
    tab.categories.some(cat => cat.toLowerCase().includes(term))
  );
}, [tabs, searchTerm]);
```

**Alternatives considered**:
- Fuzzy search - More complex, not required by spec
- Server-side search - No backend
- Third-party search library - Adds dependency

## Batch Actions Research

### Decision: window.open() with Loop + Try/Catch

**Rationale**:
- Native browser API for opening tabs
- Try/catch for pop-up blocker handling
- Warn user at 20+ tabs per constitution
- Target="_blank" for new tabs

**Implementation**:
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
      console.error('Pop-up blocked:', error);
      alert('Please allow pop-ups to open all tabs');
    }
  });
}
```

**Alternatives considered**:
- Browser extension API - Different scope, requires extension
- Open in same window - Defeats purpose
- Limit to 20 tabs - Too restrictive, user should decide

## Component Architecture Research

### Decision: Atomic Component Structure

**Components to Build**:
1. **App**: Root component, keyboard handlers, context provider
2. **Header**: Title with blinking cursor, search bar
3. **InputForm**: URL/title input with category tags
4. **TabList**: Virtual scrolling list of tabs
5. **TabItem**: Individual tab row with actions
6. **CategorySidebar**: Category filters with counts
7. **ArchiveView**: Separate view for archived tabs
8. **EmptyState**: Placeholder when no tabs

**Rationale**:
- Each component has single responsibility
- Easy to test and optimize individually
- Matches constitution folder structure

**Alternatives considered**:
- Monolithic App component - Poor maintainability
- More granular components - Over-engineering

## Testing Strategy Research

### Decision: Manual Testing with Browser DevTools

**Rationale**:
- Constitution requires manual testing for:
  - Keyboard shortcuts
  - LocalStorage persistence
  - Performance with large datasets
- React DevTools Profiler for re-render detection
- Chrome DevTools for LocalStorage inspection

**Test Scenarios**:
1. Add 100+ tabs, verify virtualization kicks in
2. Verify no re-renders when typing search
3. Close/reopen browser, verify all data persists
4. Fill LocalStorage to 80%, verify warning appears
5. Test all keyboard shortcuts
6. Open 25 tabs at once, verify warning

**Alternatives considered**:
- Unit tests - Low value for UI-heavy app
- E2E tests (Playwright) - Overkill for MVP
- No testing - Violates constitution

## Summary of Key Decisions

| Area | Decision | Constitution Alignment |
|------|----------|----------------------|
| Framework | React 18 + Vite 5 | ✅ Principle I |
| Styling | Tailwind CSS 3.4+ | ✅ Principle I |
| State | React Context + useMemo | ✅ Principle II (Performance) |
| Virtualization | react-window | ✅ Principle II (100+ tabs) |
| Storage | LocalStorage with versioning | ✅ Principle III |
| Shortcuts | Global keyboard handler | ✅ Principle IV |
| Design | Scanlines + glow + cursor | ✅ Principle V |
| Language | TypeScript | ✅ Design Standards |
| Testing | Manual + DevTools | ✅ Development Workflow |

All decisions align with constitution requirements. No violations or complexity justifications needed.
