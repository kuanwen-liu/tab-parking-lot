<!--
Sync Impact Report:
- Version: 0.0.0 → 1.0.0
- Modified principles: N/A (initial constitution)
- Added sections: All (initial creation)
  - I. React with Vite & Tailwind CSS
  - II. Performance & Efficiency
  - III. LocalStorage Persistence
  - IV. Keyboard-First UX
  - V. Retro Terminal Design
  - Design Standards
  - Development Workflow
- Removed sections: N/A
- Templates requiring updates:
  ✅ plan-template.md (reviewed - constitution check placeholder will be filled by /speckit.plan)
  ✅ spec-template.md (reviewed - no updates needed, user scenarios remain technology-agnostic)
  ✅ tasks-template.md (reviewed - compatible with frontend optimization principles)
- Follow-up TODOs: None
-->

# Tab Parking Lot Constitution

## Core Principles

### I. React with Vite & Tailwind CSS

**Framework Stack**:
- MUST use React as the UI framework
- MUST use Vite as the build tool and development server
- MUST use Tailwind CSS for all styling (no custom CSS files unless absolutely necessary for specialized effects)

**Rationale**: This stack provides optimal developer experience with hot module replacement, modern build performance, and utility-first styling that prevents CSS bloat.

### II. Performance & Efficiency

**Rendering Optimization**:
- Components MUST be optimized to prevent unnecessary re-renders as the tab list grows
- MUST use React.memo, useMemo, or useCallback where appropriate for list operations
- MUST implement virtualization if the tab list exceeds 100 items
- State updates MUST be batched when multiple items change

**Performance Targets**:
- Tab addition/removal MUST complete in <50ms
- UI interactions MUST feel instant (<16ms response time)
- Initial load MUST complete in <1 second

**Rationale**: The app handles a potentially long list of tabs. Poor performance would negate the productivity benefits of tab parking.

### III. LocalStorage Persistence

**Data Storage**:
- ALL tab data MUST be stored in browser LocalStorage
- Data MUST persist across browser sessions
- Storage operations MUST handle quota exceeded errors gracefully
- MUST implement data migration strategy for future schema changes

**Data Format**:
- Use JSON serialization for tab objects
- Include version field for future compatibility
- Implement backup/export mechanism to prevent data loss

**Rationale**: LocalStorage provides zero-config persistence without requiring a backend. The app must be entirely client-side for maximum simplicity and privacy.

### IV. Keyboard-First UX

**Keyboard Shortcuts** (NON-NEGOTIABLE):
- MUST implement Command+Enter (Mac) / Ctrl+Enter (Windows/Linux) to save a tab
- MUST support arrow keys for navigation
- MUST support keyboard-only operation for all core features (add, remove, open, search)
- MUST display keyboard hints in the UI

**Quick Actions**:
- One-key shortcuts for frequent operations (e.g., 'd' to delete, 'o' to open)
- Escape key MUST cancel current operation and clear focus
- Tab key MUST follow logical focus order

**Rationale**: Power users need to park tabs quickly without reaching for the mouse. Keyboard efficiency is the primary competitive advantage.

### V. Retro Terminal Design

**Visual Aesthetic** (MUST use frontend-design skill):
- Retro Terminal / CLI aesthetic is MANDATORY
- Background MUST be dark (terminal-style)
- Text MUST have green glow effect using CSS text-shadow (e.g., `0 0 5px #0f0, 0 0 10px #0f0`)
- MUST include subtle CRT scanline overlay effect
- Monospace font MUST be used throughout
- Header MUST include a blinking cursor (_) animation

**UI Components**:
- Inputs styled as terminal prompts (e.g., `> Add tab: _`)
- Buttons styled as CLI commands (e.g., `[OPEN]`, `[DELETE]`)
- List items styled as terminal output lines
- Hover states MUST use brightness/glow changes, not color shifts

**Rationale**: The retro terminal aesthetic differentiates this app and creates a cohesive experience for developer users. The frontend-design skill ensures production-grade visual polish.

## Design Standards

**Technology Constraints**:
- NO backend servers or APIs
- NO external dependencies beyond React, Vite, Tailwind, and minimal utility libraries
- NO CSS frameworks other than Tailwind
- NO component libraries that conflict with the terminal aesthetic

**Browser Support**:
- MUST support modern evergreen browsers (Chrome, Firefox, Safari, Edge)
- LocalStorage MUST be available (graceful degradation message if not)

**Code Organization**:
- Components MUST be in `src/components/`
- Hooks MUST be in `src/hooks/`
- Utilities MUST be in `src/utils/`
- Types MUST be in `src/types/`

## Development Workflow

**Styling Discipline**:
- ALL styling MUST use Tailwind utility classes
- Custom CSS allowed ONLY for:
  - CRT scanline overlay effect
  - Text glow animations
  - Cursor blink animation
- Component styles MUST NOT leak globally

**Performance Checklist** (before completion):
- Run React DevTools Profiler on list with 50+ items
- Verify no unnecessary re-renders when adding/removing tabs
- Test LocalStorage quota handling
- Verify keyboard shortcuts work in all states

**Testing Requirements**:
- Manual testing MUST verify all keyboard shortcuts
- Manual testing MUST verify LocalStorage persistence (close/reopen browser)
- Manual testing MUST verify UI responsiveness with large datasets

## Governance

**Constitution Authority**:
- This constitution supersedes all other development practices
- All code reviews and pull requests MUST verify compliance with these principles
- Deviations from core principles require explicit justification and approval

**Amendment Process**:
- Amendments require documentation of rationale
- Version increments follow semantic versioning:
  - MAJOR: Backward-incompatible principle changes (e.g., removing LocalStorage requirement)
  - MINOR: New principles added (e.g., adding accessibility requirements)
  - PATCH: Clarifications or wording improvements
- Amendments MUST include migration plan if affecting existing code

**Complexity Justification**:
- Any complexity beyond these principles MUST be justified in plan.md
- YAGNI (You Aren't Gonna Need It) principle applies to all features
- Start with the simplest implementation that meets the principles

**Version**: 1.0.0 | **Ratified**: 2025-12-30 | **Last Amended**: 2025-12-30
