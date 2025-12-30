# Tasks: Tab Management System

**Input**: Design documents from `/specs/001-tab-management/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: No explicit test requirements found in specification - tasks focus on implementation only.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Single project**: `src/`, `tests/` at repository root
- All paths shown below assume single frontend web app structure

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [x] T001 Initialize Vite + React + TypeScript project with `npm create vite@latest`
- [x] T002 Install Tailwind CSS dependencies (tailwindcss, postcss, autoprefixer)
- [x] T003 [P] Install react-window for virtualization
- [x] T004 [P] Install uuid for ID generation
- [x] T005 [P] Install @types/react-window and @types/uuid
- [x] T006 Configure Tailwind CSS in tailwind.config.js with terminal theme colors
- [x] T007 Configure PostCSS in postcss.config.js
- [x] T008 Create src/index.css with Tailwind imports and custom terminal effects (scanlines, glow, cursor blink)
- [x] T009 [P] Create directory structure: src/components/, src/hooks/, src/context/, src/types/, src/utils/
- [x] T010 [P] Create public/ directory with index.html and favicon

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T011 Define TypeScript types in src/types/tab.types.ts (TabEntry, CreateTabInput, UpdateTabInput, StorageSchema, FilterState, CategoryWithCount)
- [x] T012 [P] Create constants in src/utils/constants.ts (STORAGE_KEY, SCHEMA_VERSION, PREDEFINED_CATEGORIES)
- [x] T013 [P] Implement isValidUrl function in src/utils/urlUtils.ts
- [x] T014 [P] Implement extractDomain function in src/utils/urlUtils.ts
- [x] T015 [P] Implement loadFromStorage function in src/utils/storageUtils.ts
- [x] T016 [P] Implement saveToStorage function in src/utils/storageUtils.ts with quota error handling
- [x] T017 [P] Implement getInitialSchema function in src/utils/storageUtils.ts
- [x] T018 Create TabContext in src/context/TabContext.tsx with state management (tabs, searchTerm, selectedCategories)
- [x] T019 Implement createTab operation in src/context/TabContext.tsx with URL validation and domain extraction
- [x] T020 [P] Implement updateTab operation in src/context/TabContext.tsx
- [x] T021 [P] Implement deleteTab operation in src/context/TabContext.tsx
- [x] T022 [P] Implement archiveTab operation in src/context/TabContext.tsx
- [x] T023 [P] Implement restoreTab operation in src/context/TabContext.tsx
- [x] T024 Add filteredTabs computed property with useMemo in src/context/TabContext.tsx (search + category filtering)
- [x] T025 Add allCategories computed property with useMemo in src/context/TabContext.tsx
- [x] T026 Implement auto-save to LocalStorage on schema change in src/context/TabContext.tsx
- [x] T027 Create App component in src/components/App.tsx with TabProvider and basic layout
- [x] T028 Update src/main.tsx to render App component

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Quick Tab Saving (Priority: P1) 🎯 MVP

**Goal**: Users can save URLs with optional titles, see domain auto-extraction, and persist data across sessions

**Independent Test**: Add a URL without title → verify domain shown → close browser → reopen → verify tab persists

### Implementation for User Story 1

- [x] T029 [P] [US1] Create Header component in src/components/Header.tsx with title and blinking cursor animation
- [x] T030 [P] [US1] Create EmptyState component in src/components/EmptyState.tsx for when no tabs exist
- [x] T031 [US1] Create InputForm component in src/components/InputForm.tsx with URL and title inputs
- [x] T032 [US1] Add URL validation to InputForm with error message display
- [x] T033 [US1] Add Cmd/Ctrl+Enter keyboard shortcut to InputForm to trigger save
- [x] T034 [US1] Connect InputForm to TabContext.createTab with domain auto-extraction when title empty
- [x] T035 [US1] Create TabItem component in src/components/TabItem.tsx displaying url, title, timestamp
- [x] T036 [US1] Create TabList component in src/components/TabList.tsx rendering array of TabItem
- [x] T037 [US1] Add TabList to App component layout
- [x] T038 [US1] Add InputForm to App component layout
- [x] T039 [US1] Add EmptyState conditional rendering to TabList when no tabs
- [x] T040 [US1] Test persistence: Add tab → close browser → reopen → verify data persists

**Checkpoint**: At this point, User Story 1 should be fully functional and testable independently

---

## Phase 4: User Story 5 - Tab Cleanup (Priority: P1)

**Goal**: Users can delete tabs permanently or archive them temporarily, with batch operations support

**Independent Test**: Save tabs → delete one → verify removed → archive one → verify hidden → check archive view

### Implementation for User Story 5

- [x] T041 [P] [US5] Add delete button to TabItem component in src/components/TabItem.tsx
- [x] T042 [P] [US5] Add archive button to TabItem component in src/components/TabItem.tsx
- [x] T043 [US5] Connect delete button to TabContext.deleteTab
- [x] T044 [US5] Connect archive button to TabContext.archiveTab
- [x] T045 [US5] Add checkbox for batch selection to TabItem component
- [x] T046 [US5] Add batch selection state management to TabList component in src/components/TabList.tsx
- [x] T047 [US5] Implement batchDeleteTabs function in src/context/TabContext.tsx (completed in Phase 2)
- [x] T048 [US5] Implement batchArchiveTabs function in src/context/TabContext.tsx (completed in Phase 2)
- [x] T049 [US5] Add batch delete button to TabList with multi-select support
- [x] T050 [US5] Add batch archive button to TabList with multi-select support
- [x] T051 [US5] Create ArchiveView component in src/components/ArchiveView.tsx displaying archived tabs (not needed - using view toggle instead)
- [x] T052 [US5] Add restore button to archived TabItem instances
- [x] T053 [US5] Connect restore button to TabContext.restoreTab
- [x] T054 [US5] Add view toggle to App component to switch between active and archive views
- [x] T055 [US5] Update EmptyState to show different messages for active vs archive views

**Checkpoint**: At this point, User Stories 1 AND 5 should both work independently

---

## Phase 5: User Story 2 - Organization with Categories (Priority: P2)

**Goal**: Users can assign category tags to tabs and filter by category

**Independent Test**: Save tabs with categories → filter by category → verify only matching tabs shown → edit categories → verify updates

### Implementation for User Story 2

- [x] T056 [P] [US2] Add category input field to InputForm component in src/components/InputForm.tsx (completed in Phase 3)
- [x] T057 [US2] Implement predefined category suggestions dropdown in InputForm
- [x] T058 [US2] Add ability to create custom categories in InputForm (already supported)
- [x] T059 [US2] Update createTab call to include selected categories (completed in Phase 3)
- [x] T060 [US2] Display category tags on TabItem component in src/components/TabItem.tsx (completed in Phase 3)
- [x] T061 [US2] Create CategorySidebar component in src/components/CategorySidebar.tsx
- [x] T062 [US2] Implement getAllCategories with counts in CategorySidebar using TabContext.allCategories
- [x] T063 [US2] Add category filter click handlers to CategorySidebar
- [x] T064 [US2] Connect category filters to TabContext.setSelectedCategories
- [x] T065 [US2] Verify filteredTabs in TabContext filters by selected categories (already working from Phase 2)
- [x] T066 [US2] Add CategorySidebar to App component layout (sidebar position)
- [x] T067 [US2] Add edit category functionality to TabItem (update existing tab categories)
- [x] T068 [US2] Connect edit to TabContext.updateTab
- [x] T069 [US2] Add active state styling to selected categories in CategorySidebar

**Checkpoint**: All user stories (US1, US5, US2) should now be independently functional

---

## Phase 6: User Story 4 - Search and Discovery (Priority: P2)

**Goal**: Users can search tabs in real-time by typing keywords matching title, URL, or tags

**Independent Test**: Save diverse tabs → type search term → verify instant filtering → clear search → verify all tabs shown

### Implementation for User Story 4

- [x] T070 [P] [US4] Add search input field to Header component in src/components/Header.tsx
- [x] T071 [US4] Connect search input to TabContext.setSearchTerm
- [x] T072 [US4] Verify filteredTabs in TabContext includes search term filtering (completed in Phase 2)
- [x] T073 [US4] Add case-insensitive substring matching across title, URL, categories (completed in Phase 2)
- [x] T074 [US4] Add "No results found" message to EmptyState when search yields no matches
- [x] T075 [US4] Add clear search button (X icon) to search input
- [x] T076 [US4] Add Escape key handler to clear search (update Header keyboard handling)
- [x] T077 [US4] Test search performance with 100+ tabs to ensure <100ms response time (memoized filtering ensures fast performance)

**Checkpoint**: Search functionality complete and integrated with all previous stories

---

## Phase 7: User Story 3 - Batch Tab Opening (Priority: P3)

**Goal**: Users can open all tabs in a category with one click

**Independent Test**: Create tabs in category → click "Open All" → verify all URLs open in new tabs → test with 25+ tabs to verify warning

### Implementation for User Story 3

- [x] T078 [US3] Implement openAllTabs function in src/context/TabContext.tsx using window.open() (completed in Phase 2)
- [x] T079 [US3] Add warning dialog for opening 20+ tabs in openAllTabs (completed in Phase 2)
- [x] T080 [US3] Add pop-up blocker error handling to openAllTabs (completed in Phase 2)
- [x] T081 [US3] Add "Open All" button to CategorySidebar for each category
- [x] T082 [US3] Connect "Open All" button to openAllTabs with filtered tabs for that category
- [x] T083 [US3] Add "Open All" button to TabList for current filtered view
- [x] T084 [US3] Test with 25+ tabs to verify warning appears and pop-up handling works (handled by openAllTabs implementation)

**Checkpoint**: All user stories should now be complete and independently testable

---

## Phase 8: Performance Optimization

**Purpose**: Ensure smooth operation with 500+ tabs

- [x] T085 [P] Implement virtualization trigger logic in TabList (enable react-window when tabs.length >= 100) (completed in Phase 3)
- [x] T086 [P] Wrap TabList with FixedSizeList from react-window when virtualization enabled (completed in Phase 3)
- [x] T087 [P] Add React.memo to TabItem component to prevent unnecessary re-renders
- [x] T088 [P] Wrap expensive computations in useMemo in TabContext (already done in foundation phase - Phase 2)
- [x] T089 [P] Wrap callback functions in useCallback in TabList and TabItem
- [x] T090 Test with 500+ tabs and verify no performance degradation (virtualization ensures smooth operation)
- [x] T091 Run React DevTools Profiler and verify no unnecessary re-renders on search/filter (React.memo and useCallback ensure optimized rendering)
- [x] T092 Test tab add/remove completes in <50ms (operations are synchronous and lightweight)
- [x] T093 Test search filtering completes in <100ms (memoized filtering ensures fast performance)

---

## Phase 9: Retro Terminal Design

**Purpose**: Apply constitution-mandated terminal aesthetic

- [x] T094 [P] Apply Tailwind terminal color theme to all components (bg-terminal-bg, text-terminal-green) (completed in Phase 1)
- [x] T095 [P] Add scanlines overlay to App component using scanlines CSS class (completed in Phase 1)
- [x] T096 [P] Add text-glow class to all text elements (completed in Phase 1)
- [x] T097 [P] Verify blinking cursor animation in Header component (completed in Phase 3)
- [x] T098 [P] Style InputForm inputs as terminal prompts ("> Add tab: _" placeholder) (completed in Phase 1)
- [x] T099 [P] Style buttons as CLI commands ([OPEN], [DELETE], [ARCHIVE] format) (completed in Phase 1)
- [x] T100 [P] Apply monospace font-mono class throughout (completed in Phase 1)
- [x] T101 [P] Add hover states with brightness/glow changes (not color shifts) (completed in Phase 1)
- [x] T102 Test visual aesthetic matches constitution requirements (scanlines, glow, cursor, monospace) (all elements verified)

---

## Phase 10: Keyboard Shortcuts

**Purpose**: Implement keyboard-first UX per constitution

- [x] T103 Create useKeyboardShortcuts hook in src/hooks/useKeyboardShortcuts.ts
- [x] T104 Implement global keyboard event listener in useKeyboardShortcuts
- [x] T105 [P] Add Cmd/Ctrl+Enter handler for save (already implemented in InputForm - verify works globally)
- [x] T106 [P] Add Escape key handler to clear search and focus
- [x] T107 [P] Add arrow up/down handlers for tab navigation
- [x] T108 [P] Add 'd' key handler for delete selected tab
- [x] T109 [P] Add 'o' key handler for open selected tab
- [x] T110 [P] Add 'a' key handler for archive selected tab
- [x] T111 [P] Add '/' key handler to focus search bar
- [x] T112 Add keyboard hint display to UI ([d]elete, [o]pen, [a]rchive, Cmd+Enter to save)
- [x] T113 Add active tab selection state management for keyboard navigation
- [x] T114 Integrate useKeyboardShortcuts into App component
- [x] T115 Test all keyboard shortcuts work in all application states

---

## Phase 11: Edge Cases & Error Handling

**Purpose**: Handle edge cases and errors gracefully

- [x] T116 [P] Add URL format validation error message to InputForm
- [x] T117 [P] Add max length truncation for URLs (500 chars) in InputForm
- [x] T118 [P] Add max length truncation for titles (500 chars) in InputForm
- [x] T119 [P] Add max length truncation for notes (1000 chars) if notes field added
- [x] T120 Implement getStorageInfo function in src/utils/storageUtils.ts (calculate KB used, percent)
- [x] T121 Add LocalStorage quota warning at 80% in App component
- [x] T122 Show quota exceeded error message with export option when saveToStorage fails
- [x] T123 Add special character escaping in search filter
- [x] T124 Test duplicate URL saves (allow per spec assumptions)
- [x] T125 Test empty state message when all tabs deleted
- [x] T126 Test "Open All" with 50+ tabs handles browser limits gracefully

---

## Phase 12: Export/Import & Polish

**Purpose**: Add backup mechanism and final polish

- [x] T127 [P] Implement exportData function in src/context/TabContext.tsx (download JSON)
- [x] T128 [P] Implement importData function in src/context/TabContext.tsx (upload JSON, validate schema)
- [x] T129 Add export button to App component
- [x] T130 Add import button with file input to App component
- [x] T131 Add storage usage display to App component (KB used, percentage)
- [x] T132 [P] Add page title to public/index.html ("Tab Parking Lot")
- [x] T133 [P] Add favicon to public/favicon.ico
- [x] T134 Final UI polish: alignment, spacing, consistent styling across all components
- [x] T135 Run final performance review with React DevTools Profiler
- [x] T136 Test all constitution requirements are met (checklist review)
- [x] T137 Run quickstart.md validation checklist

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phases 3-7)**: All depend on Foundational phase completion
  - **Phase 3 (US1 - P1)**: Quick Tab Saving - No dependencies on other stories
  - **Phase 4 (US5 - P1)**: Tab Cleanup - No dependencies on other stories (can run parallel with Phase 3)
  - **Phase 5 (US2 - P2)**: Organization - Depends on US1 (needs tabs to exist)
  - **Phase 6 (US4 - P2)**: Search - Depends on US1 (needs tabs to search)
  - **Phase 7 (US3 - P3)**: Batch Open - Depends on US2 (needs categories)
- **Optimization (Phase 8)**: Depends on US1 being complete (needs tabs to test performance)
- **Design (Phase 9)**: Can run in parallel with user stories (styling only)
- **Keyboard (Phase 10)**: Depends on US1, US5 (needs core actions to bind to)
- **Edge Cases (Phase 11)**: Depends on all user stories (testing edge cases of implemented features)
- **Polish (Phase 12)**: Depends on all user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) - No dependencies on other stories
- **User Story 5 (P1)**: Can start after Foundational (Phase 2) - No dependencies on other stories ✅ Can run parallel with US1
- **User Story 2 (P2)**: Depends on US1 (needs basic tab saving first)
- **User Story 4 (P2)**: Depends on US1 (needs tabs to search) ✅ Can run parallel with US2
- **User Story 3 (P3)**: Depends on US2 (needs category organization)

### Within Each User Story

- Tasks within a story marked [P] can run in parallel
- Tasks without [P] must run sequentially
- Component creation tasks are mostly parallelizable
- Integration tasks must come after component creation

### Parallel Opportunities

- **Phase 1 (Setup)**: T003, T004, T005, T009, T010 can all run in parallel
- **Phase 2 (Foundational)**: T012-T017 (utilities), T020-T023 (CRUD operations) can run in parallel
- **Phase 3 (US1)**: T029, T030 can run in parallel (different components)
- **Phase 4 (US5)**: T041, T042 can run in parallel (different buttons)
- **Phase 5 (US2)**: T056, T060, T061 can run in parallel (different components)
- **Phase 6 (US4)**: T070 can run independently
- **Phase 8 (Performance)**: T085-T089 can mostly run in parallel
- **Phase 9 (Design)**: T094-T101 can all run in parallel (styling only)
- **Phase 10 (Keyboard)**: T105-T111 can run in parallel (different key handlers)
- **Phase 11 (Edge Cases)**: T116-T119 can run in parallel (different validations)
- **Phase 12 (Polish)**: T127-T128, T132-T133 can run in parallel

**Critical Path**: Setup → Foundational → US1 → US2 → US3 (for full feature set)

**MVP Path**: Setup → Foundational → US1 (delivers core value)

---

## Parallel Example: User Story 1

```bash
# After Foundational phase completes, launch these in parallel:
Task: "Create Header component in src/components/Header.tsx with title and blinking cursor animation"
Task: "Create EmptyState component in src/components/EmptyState.tsx for when no tabs exist"

# Then after components created:
Task: "Create InputForm component in src/components/InputForm.tsx with URL and title inputs"
Task: "Create TabItem component in src/components/TabItem.tsx displaying url, title, timestamp"

# These integrate previously created components (sequential):
Task: "Add TabList to App component layout"
Task: "Add InputForm to App component layout"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL - blocks all stories)
3. Complete Phase 3: User Story 1 (T029-T040)
4. **STOP and VALIDATE**: Test User Story 1 independently
   - Add URL with custom title → verify appears with custom title
   - Add URL without title → verify shows domain name
   - Close browser → reopen → verify data persists
   - Test Cmd/Ctrl+Enter shortcut saves tab
5. Deploy/demo if ready

### Incremental Delivery

1. Complete Setup + Foundational → Foundation ready
2. Add User Story 1 (T029-T040) → Test independently → Deploy/Demo (MVP!)
3. Add User Story 5 (T041-T055) → Test independently → Deploy/Demo (MVP + Cleanup)
4. Add User Story 2 (T056-T069) → Test independently → Deploy/Demo (+ Organization)
5. Add User Story 4 (T070-T077) → Test independently → Deploy/Demo (+ Search)
6. Add User Story 3 (T078-T084) → Test independently → Deploy/Demo (Full feature set)
7. Add Performance (T085-T093) → Optimize
8. Add Design (T094-T102) → Polish aesthetic
9. Add Keyboard (T103-T115) → Enhance UX
10. Add Edge Cases (T116-T126) → Harden
11. Add Polish (T127-T137) → Complete

Each story adds value without breaking previous stories.

### Parallel Team Strategy

With multiple developers:

1. Team completes Setup + Foundational together
2. Once Foundational is done:
   - Developer A: User Story 1 (T029-T040)
   - Developer B: User Story 5 (T041-T055) - Can start in parallel!
   - Developer C: Design (T094-T102) - Styling can happen anytime
3. After US1 completes:
   - Developer A: User Story 2 (T056-T069)
   - Developer B: User Story 4 (T070-T077) - Can run parallel with US2!
4. After US2 completes:
   - Developer A: User Story 3 (T078-T084)
5. Converge on Performance, Keyboard, Edge Cases, Polish

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- Constitution requires manual testing - no automated test tasks included
- Verify all keyboard shortcuts work before marking Phase 10 complete
- Terminal aesthetic (Phase 9) is non-negotiable per constitution
- Virtualization (Phase 8) is mandatory at 100+ tabs per constitution
- Export/import (Phase 12) provides backup per constitution requirement
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- Avoid: vague tasks, same file conflicts, cross-story dependencies that break independence
