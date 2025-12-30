# Implementation Plan: Tab Management System

**Branch**: `001-tab-management` | **Date**: 2025-12-30 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-tab-management/spec.md`

## Summary

Build a retro terminal-styled Tab Parking Lot web application that allows users to save, organize, search, and manage browser tabs. The app uses React 18+ with Vite 5+ and Tailwind CSS, stores all data in browser LocalStorage, and provides keyboard-first UX with a distinctive CRT aesthetic (scanlines, green glow, blinking cursor). Key features include URL domain auto-extraction, category-based organization, real-time search, batch tab opening, and archive functionality. Performance optimizations ensure smooth operation with 500+ saved tabs through virtualization and memoization.

## Technical Context

**Language/Version**: TypeScript 5+ / JavaScript ES2022+
**Primary Dependencies**: React 18+, Vite 5+, Tailwind CSS 3.4+, react-window (for virtualization), uuid (for ID generation)
**Storage**: Browser LocalStorage (JSON serialization, no backend)
**Testing**: Manual testing with React DevTools Profiler, Chrome DevTools for LocalStorage inspection
**Target Platform**: Modern web browsers (Chrome, Firefox, Safari, Edge) - client-side only
**Project Type**: Web application (single frontend, no backend)
**Performance Goals**:
- Tab add/remove: <50ms
- Search filtering: <100ms response time
- Support 500+ tabs without degradation
- Initial load: <1 second
**Constraints**:
- Client-side only (no backend/API)
- LocalStorage quota: ~5-10MB (warn at 80%)
- Virtualization required at 100+ tabs
- All styling via Tailwind (custom CSS only for scanlines/glow/cursor)
**Scale/Scope**: Single-user browser application, 500+ tabs supported, ~8 main components, ~25 operations

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### Principle I: React with Vite & Tailwind CSS
✅ **PASS** - Using React 18+ as UI framework
✅ **PASS** - Using Vite 5+ as build tool and dev server
✅ **PASS** - Using Tailwind CSS 3.4+ for all styling (custom CSS only for specialized effects)

### Principle II: Performance & Efficiency
✅ **PASS** - Components optimized with React.memo, useMemo, useCallback for list operations
✅ **PASS** - Virtualization implemented with react-window when tabs >= 100
✅ **PASS** - State updates batched (React 18 automatic batching)
✅ **PASS** - Performance targets defined: <50ms tab operations, <100ms search, <1s initial load

### Principle III: LocalStorage Persistence
✅ **PASS** - ALL tab data stored in browser LocalStorage
✅ **PASS** - Data persists across browser sessions (auto-save on every change)
✅ **PASS** - Quota exceeded errors handled gracefully (warning at 80%, error message with export option)
✅ **PASS** - Data migration strategy implemented (schema versioning with version field)

### Principle IV: Keyboard-First UX
✅ **PASS** - Command+Enter (Mac) / Ctrl+Enter (Windows/Linux) to save tab
✅ **PASS** - Arrow keys for navigation supported
✅ **PASS** - Keyboard-only operation for all core features (add, remove, open, search)
✅ **PASS** - Keyboard hints displayed in UI (e.g., "[d]elete", "[o]pen", "Cmd+Enter to save")

### Principle V: Retro Terminal Design
✅ **PASS** - CRT scanline overlay effect (CSS repeating-linear-gradient)
✅ **PASS** - Green glow effect on all text (text-shadow: 0 0 5px #0f0, 0 0 10px #0f0)
✅ **PASS** - Blinking cursor animation in header (CSS keyframe @blink)
✅ **PASS** - Monospace font throughout (JetBrains Mono / Fira Code / Courier New)
✅ **PASS** - Terminal-style UI components (inputs as prompts, buttons as CLI commands)

### Design Standards
✅ **PASS** - No backend servers or APIs
✅ **PASS** - Dependencies limited to React, Vite, Tailwind, react-window, uuid
✅ **PASS** - No CSS frameworks other than Tailwind
✅ **PASS** - No component libraries that conflict with terminal aesthetic
✅ **PASS** - Code organization follows structure: src/components/, src/hooks/, src/utils/, src/types/

### Development Workflow
✅ **PASS** - All styling uses Tailwind utility classes
✅ **PASS** - Custom CSS only for: scanlines, text glow, cursor blink
✅ **PASS** - Performance checklist defined for completion
✅ **PASS** - Manual testing requirements documented

**GATE RESULT**: ✅ ALL CHECKS PASS - Proceed to Phase 0

## Project Structure

### Documentation (this feature)

```text
specs/001-tab-management/
├── plan.md              # This file (/speckit.plan command output)
├── spec.md              # Feature specification (business requirements)
├── research.md          # Phase 0 output (technical decisions and research)
├── data-model.md        # Phase 1 output (data structures and types)
├── quickstart.md        # Phase 1 output (developer setup guide)
├── contracts/           # Phase 1 output (API contracts)
│   └── tab-operations.md
├── checklists/          # Quality validation checklists
│   └── requirements.md
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

```text
src/
├── components/
│   ├── App.tsx                 # Root component with keyboard handlers and layout
│   ├── Header.tsx              # Title with blinking cursor, search bar
│   ├── InputForm.tsx           # URL/title input with category tags
│   ├── TabList.tsx             # Virtual scrolling list of tabs
│   ├── TabItem.tsx             # Individual tab row with actions
│   ├── CategorySidebar.tsx     # Category filters with counts
│   ├── ArchiveView.tsx         # Separate view for archived tabs
│   └── EmptyState.tsx          # Placeholder when no tabs
├── hooks/
│   ├── useTabStorage.ts        # LocalStorage CRUD operations
│   ├── useKeyboardShortcuts.ts # Global keyboard event handlers
│   └── useLocalStorage.ts      # Generic LocalStorage hook
├── context/
│   └── TabContext.tsx          # Global state for tabs, categories, filters
├── types/
│   └── tab.types.ts            # TypeScript type definitions
├── utils/
│   ├── urlUtils.ts             # URL validation and domain extraction
│   ├── storageUtils.ts         # LocalStorage serialization/deserialization
│   └── constants.ts            # Predefined categories, storage keys
├── index.css                   # Tailwind imports + custom effects CSS
└── main.tsx                    # App entry point

tests/ (future - not in MVP scope)
├── integration/
└── unit/

public/
├── index.html
└── favicon.ico
```

**Structure Decision**: Single frontend web application. No backend directory needed per constitution (client-side only). React SPA structure with context-based state management. Custom CSS limited to `index.css` for terminal effects only.

## Complexity Tracking

No constitution violations. All complexity is justified and aligned with principles:

| Potential Complexity | Justification | Constitution Alignment |
|---------------------|---------------|----------------------|
| React Context instead of Redux | Simpler state management for single-entity (tabs) application | ✅ Principle II (Performance) - No unnecessary dependencies |
| Custom virtualization trigger logic | Required to meet 100+ tab performance requirement | ✅ Principle II (Performance) - Virtualization mandatory |
| Manual keyboard event handling | Required for comprehensive keyboard-first UX | ✅ Principle IV (Keyboard-First UX) - Non-negotiable |
| Custom CSS for effects | Required for terminal aesthetic (scanlines, glow, cursor) | ✅ Principle V (Retro Terminal Design) - Explicit exception |
| LocalStorage quota monitoring | Required for graceful error handling | ✅ Principle III (LocalStorage Persistence) - Mandatory |

## Phase 0: Research Outputs

See [research.md](./research.md) for complete technical research and decisions.

**Key Decisions**:
- **State Management**: React Context + useMemo/useCallback (no Redux/Zustand)
- **Virtualization**: react-window library (6KB, handles variable heights)
- **Search**: Client-side substring matching with useMemo caching
- **Persistence**: JSON serialization with schema versioning
- **Keyboard**: Global event listener at App level
- **Design**: CSS pseudo-elements for scanlines, text-shadow for glow, keyframe for cursor
- **URL Parsing**: Native URL API (no regex or libraries)
- **Font**: JetBrains Mono with fallback to Fira Code, Courier New
- **Testing**: Manual with React DevTools Profiler + Chrome DevTools

All decisions documented with rationale and alternatives considered.

## Phase 1: Design Outputs

### Data Model

See [data-model.md](./data-model.md) for complete data structures and validation rules.

**Core Entities**:
1. **TabEntry**: id, url, title, notes, categories[], createdAt, updatedAt, isArchived
2. **StorageSchema**: version, tabs[], customCategories[], lastUpdated
3. **FilterState**: searchTerm, selectedCategories[], showArchived

**Key Patterns**:
- UUID v4 for tab IDs
- ISO 8601 timestamps
- Domain extraction from URL when no title provided
- Schema versioning for future migrations
- Validation: URL format, max lengths (title: 500, notes: 1000, category: 50)

### Contracts

See [contracts/tab-operations.md](./contracts/tab-operations.md) for complete API signatures.

**25 Operations** across 5 categories:
- **Tab Management** (6): create, update, delete, archive, restore, batch operations
- **Query** (4): getAllTabs, getActiveTabs, getArchivedTabs, searchTabs, filterByCategory
- **Category** (2): getAllCategories (with counts), addCustomCategory
- **Batch Actions** (1): openAllTabs (with warning at 20+)
- **Storage** (3): exportData, importData, getStorageInfo

**Error Types**: InvalidUrlError, QuotaExceededError, TabNotFoundError, InvalidCategoryError, InvalidImportError

### Quickstart Guide

See [quickstart.md](./quickstart.md) for developer setup instructions.

**Includes**:
- Vite project initialization
- Tailwind CSS configuration with custom theme
- Complete project structure creation
- Core implementation skeletons (TabContext, utilities, types)
- Testing checklist
- Common issues and solutions

## Implementation Phases (for /speckit.tasks)

### Phase 1: Setup & Foundation
- Initialize Vite + React + TypeScript project
- Configure Tailwind CSS with custom terminal theme
- Create project directory structure
- Define TypeScript types and interfaces
- Implement storage utilities (load/save/initial schema)
- Implement URL utilities (validate/extract domain)

### Phase 2: Core Tab Management (User Story 1 - P1)
- Create TabContext with CRUD operations
- Implement auto-save on every change
- Build InputForm component with URL/title inputs
- Add domain auto-extraction when title empty
- Implement keyboard shortcut: Cmd/Ctrl+Enter to save
- Build TabList component (basic, no virtualization yet)
- Build TabItem component with URL, title, timestamp
- Test persistence: close/reopen browser

### Phase 3: Organization (User Story 2 - P2)
- Add category input to InputForm
- Implement predefined category suggestions
- Build CategorySidebar component
- Add category filter logic with useMemo
- Implement real-time category filtering
- Add category counts to sidebar
- Test: filter by category, verify only matching tabs shown

### Phase 4: Search (User Story 4 - P2)
- Add search bar to Header component
- Implement search filter with useMemo
- Real-time filtering across title, URL, categories
- Case-insensitive substring matching
- Add "No results found" empty state
- Test: search updates in <100ms

### Phase 5: Cleanup (User Story 5 - P1)
- Add delete button to TabItem
- Add archive button to TabItem
- Implement archive/restore operations
- Build ArchiveView component
- Add batch selection UI
- Implement batch delete/archive
- Add empty state for no tabs

### Phase 6: Batch Actions (User Story 3 - P3)
- Add "Open All" button to CategorySidebar
- Implement openAllTabs with window.open()
- Add warning for 20+ tabs
- Handle pop-up blocker errors
- Test: open 25 tabs, verify warning appears

### Phase 7: Performance Optimization
- Add react-window virtualization (trigger at 100+ tabs)
- Wrap list operations in useMemo/useCallback
- Test with 500+ tabs, verify no performance degradation
- Run React DevTools Profiler, check for unnecessary re-renders
- Optimize search to use debouncing if needed

### Phase 8: Retro Terminal Design
- Apply Tailwind terminal color theme
- Add scanline overlay CSS
- Add green glow text-shadow to all text
- Add blinking cursor animation to Header
- Style inputs as terminal prompts
- Style buttons as CLI commands
- Apply monospace font throughout
- Test visual aesthetic matches constitution

### Phase 9: Keyboard Shortcuts
- Implement global keyboard handler at App level
- Add Cmd/Ctrl+Enter for save (already done in Phase 2)
- Add Escape to clear search
- Add arrow keys for tab navigation
- Add 'd' for delete, 'o' for open, 'a' for archive
- Add '/' to focus search bar
- Display keyboard hints in UI
- Test all shortcuts work in all states

### Phase 10: Edge Cases & Error Handling
- Validate URL format, show error for invalid URLs
- Handle extremely long URLs/titles (truncate at max length)
- Implement LocalStorage quota warning at 80%
- Show error message on quota exceeded with export option
- Handle duplicate URL saves (allow, as per spec)
- Escape special characters in search
- Add empty state message when all tabs deleted

### Phase 11: Export/Import & Polish
- Implement exportData (download JSON)
- Implement importData (upload JSON, validate schema)
- Add storage info display (KB used, percentage)
- Final UI polish (alignment, spacing, consistency)
- Add favicon and page title
- Final performance review with DevTools

## Post-Phase 1 Constitution Re-Check

**Re-evaluation after design phase**:

✅ **ALL PRINCIPLES VERIFIED** in design artifacts:
- research.md confirms all technology choices align with constitution
- data-model.md uses LocalStorage with schema versioning
- contracts define all operations as client-side functions
- quickstart.md provides Tailwind + custom CSS setup
- No violations introduced during design phase

**FINAL GATE**: ✅ PASS - Ready for task generation (/speckit.tasks)

## Next Steps

1. **Run `/speckit.tasks`** to generate detailed task list with dependencies
2. **Run `/speckit.implement`** to execute implementation plan
3. **Use quickstart.md** as reference during implementation
4. **Refer to contracts** for exact function signatures
5. **Check constitution** if any design decisions arise

## Notes

- This is a client-side only application - no backend/API needed
- All data stored in browser LocalStorage - no database
- Performance is critical - use React DevTools Profiler frequently
- Terminal aesthetic is non-negotiable - must use frontend-design skill for final polish
- Manual testing is sufficient per constitution - no automated tests in MVP scope
- Export/import provides backup mechanism to prevent data loss
- Virtualization is mandatory at 100+ tabs per constitution

---

**Plan Status**: ✅ Complete
**Generated Artifacts**: research.md, data-model.md, contracts/tab-operations.md, quickstart.md
**Ready For**: Task generation (/speckit.tasks) and implementation (/speckit.implement)
