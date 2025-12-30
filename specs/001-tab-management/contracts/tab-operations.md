# Tab Operations Contract

**Feature**: Tab Management System
**Date**: 2025-12-30
**Type**: Client-Side API Contract

## Overview

This document defines the functional contracts for tab operations in the Tab Parking Lot application. Since this is a client-side only application (no backend), these are TypeScript function signatures that components will use to interact with tab data.

## Tab Management Operations

### createTab

Creates a new tab entry and saves to LocalStorage.

**Signature**:
```typescript
function createTab(input: CreateTabInput): TabEntry
```

**Input**:
```typescript
interface CreateTabInput {
  url: string;           // Required: Full URL
  title?: string;        // Optional: Custom title
  notes?: string;        // Optional: User notes
  categories?: string[]; // Optional: Category tags
}
```

**Output**:
```typescript
interface TabEntry {
  id: string;            // Auto-generated UUID
  url: string;
  title: string;         // Custom or extracted domain
  notes?: string;
  categories: string[];
  createdAt: string;     // Auto-generated ISO timestamp
  updatedAt: string;     // Auto-generated ISO timestamp
  isArchived: boolean;   // Always false on create
}
```

**Validation**:
- URL MUST be valid format (throws error if invalid)
- Title auto-extracted from URL if not provided
- Title max 500 characters
- Notes max 1000 characters
- Categories max 50 characters each

**Side Effects**:
- Generates unique UUID for id
- Extracts domain if title not provided
- Sets timestamps
- Saves to LocalStorage
- Adds custom categories to global category list

**Errors**:
- `InvalidUrlError`: URL format is invalid
- `QuotaExceededError`: LocalStorage quota exceeded

**Example**:
```typescript
const tab = createTab({
  url: 'https://github.com/facebook/react',
  title: 'React Repository',
  categories: ['Work', 'Research']
});
// Returns: TabEntry with generated id, timestamps, isArchived: false
```

---

### updateTab

Updates an existing tab entry.

**Signature**:
```typescript
function updateTab(input: UpdateTabInput): TabEntry
```

**Input**:
```typescript
interface UpdateTabInput {
  id: string;            // Required: Tab ID to update
  title?: string;        // Optional: New title
  notes?: string;        // Optional: New notes
  categories?: string[]; // Optional: New category list
}
```

**Output**:
```typescript
TabEntry // Updated tab entry
```

**Validation**:
- Tab with given ID MUST exist (throws error if not found)
- Title max 500 characters if provided
- Notes max 1000 characters if provided
- Categories max 50 characters each if provided

**Side Effects**:
- Updates `updatedAt` timestamp
- Saves to LocalStorage
- Adds new custom categories to global list

**Errors**:
- `TabNotFoundError`: No tab with given ID
- `QuotaExceededError`: LocalStorage quota exceeded

**Example**:
```typescript
const updated = updateTab({
  id: '550e8400-e29b-41d4-a716-446655440000',
  categories: ['Work', 'Archived']
});
// Returns: TabEntry with updated categories and updatedAt
```

---

### deleteTab

Permanently deletes a tab entry.

**Signature**:
```typescript
function deleteTab(id: string): void
```

**Input**:
- `id`: string - Tab ID to delete

**Output**:
- void

**Validation**:
- Tab with given ID MUST exist (silent if not found)

**Side Effects**:
- Removes tab from storage
- Saves to LocalStorage

**Errors**:
- None (idempotent operation)

**Example**:
```typescript
deleteTab('550e8400-e29b-41d4-a716-446655440000');
// Tab permanently removed
```

---

### archiveTab

Archives a tab (hides from main view without deleting).

**Signature**:
```typescript
function archiveTab(id: string): TabEntry
```

**Input**:
- `id`: string - Tab ID to archive

**Output**:
```typescript
TabEntry // Tab with isArchived: true
```

**Validation**:
- Tab with given ID MUST exist (throws error if not found)

**Side Effects**:
- Sets `isArchived` to true
- Updates `updatedAt` timestamp
- Saves to LocalStorage

**Errors**:
- `TabNotFoundError`: No tab with given ID

**Example**:
```typescript
const archived = archiveTab('550e8400-e29b-41d4-a716-446655440000');
// Returns: TabEntry with isArchived: true
```

---

### restoreTab

Restores an archived tab to active state.

**Signature**:
```typescript
function restoreTab(id: string): TabEntry
```

**Input**:
- `id`: string - Tab ID to restore

**Output**:
```typescript
TabEntry // Tab with isArchived: false
```

**Validation**:
- Tab with given ID MUST exist (throws error if not found)

**Side Effects**:
- Sets `isArchived` to false
- Updates `updatedAt` timestamp
- Saves to LocalStorage

**Errors**:
- `TabNotFoundError`: No tab with given ID

**Example**:
```typescript
const restored = restoreTab('550e8400-e29b-41d4-a716-446655440000');
// Returns: TabEntry with isArchived: false
```

---

### batchDeleteTabs

Deletes multiple tabs at once.

**Signature**:
```typescript
function batchDeleteTabs(ids: string[]): void
```

**Input**:
- `ids`: string[] - Array of tab IDs to delete

**Output**:
- void

**Validation**:
- None (silent for non-existent IDs)

**Side Effects**:
- Removes all tabs with given IDs
- Saves to LocalStorage once (batched)

**Errors**:
- None

**Example**:
```typescript
batchDeleteTabs([
  '550e8400-e29b-41d4-a716-446655440000',
  '550e8400-e29b-41d4-a716-446655440001'
]);
// Both tabs permanently removed
```

---

### batchArchiveTabs

Archives multiple tabs at once.

**Signature**:
```typescript
function batchArchiveTabs(ids: string[]): void
```

**Input**:
- `ids`: string[] - Array of tab IDs to archive

**Output**:
- void

**Validation**:
- None (silent for non-existent IDs)

**Side Effects**:
- Sets `isArchived` to true for all tabs with given IDs
- Updates `updatedAt` timestamp for each
- Saves to LocalStorage once (batched)

**Errors**:
- None

**Example**:
```typescript
batchArchiveTabs([
  '550e8400-e29b-41d4-a716-446655440000',
  '550e8400-e29b-41d4-a716-446655440001'
]);
// Both tabs archived
```

---

## Query Operations

### getAllTabs

Retrieves all tabs (active and archived).

**Signature**:
```typescript
function getAllTabs(): TabEntry[]
```

**Input**:
- None

**Output**:
```typescript
TabEntry[] // All tabs from storage
```

**Side Effects**:
- None (read-only)

**Errors**:
- None (returns empty array if no data)

**Example**:
```typescript
const allTabs = getAllTabs();
// Returns: Array of all TabEntry objects
```

---

### getActiveTabs

Retrieves only active (non-archived) tabs.

**Signature**:
```typescript
function getActiveTabs(): TabEntry[]
```

**Input**:
- None

**Output**:
```typescript
TabEntry[] // All tabs where isArchived: false
```

**Side Effects**:
- None (read-only)

**Errors**:
- None (returns empty array if no data)

**Example**:
```typescript
const activeTabs = getActiveTabs();
// Returns: Array of active TabEntry objects
```

---

### getArchivedTabs

Retrieves only archived tabs.

**Signature**:
```typescript
function getArchivedTabs(): TabEntry[]
```

**Input**:
- None

**Output**:
```typescript
TabEntry[] // All tabs where isArchived: true
```

**Side Effects**:
- None (read-only)

**Errors**:
- None (returns empty array if no data)

**Example**:
```typescript
const archivedTabs = getArchivedTabs();
// Returns: Array of archived TabEntry objects
```

---

### searchTabs

Searches tabs by keyword across title, URL, and categories.

**Signature**:
```typescript
function searchTabs(query: string, includeArchived?: boolean): TabEntry[]
```

**Input**:
- `query`: string - Search term
- `includeArchived`: boolean - Whether to include archived tabs (default: false)

**Output**:
```typescript
TabEntry[] // Tabs matching search query
```

**Search Behavior**:
- Case-insensitive substring match
- Searches in: title, URL, categories
- Partial matches included
- Empty query returns all tabs

**Side Effects**:
- None (read-only)

**Errors**:
- None (returns empty array if no matches)

**Example**:
```typescript
const results = searchTabs('github');
// Returns: All tabs with "github" in title, URL, or categories
```

---

### filterTabsByCategory

Filters tabs by one or more category tags.

**Signature**:
```typescript
function filterTabsByCategory(categories: string[], includeArchived?: boolean): TabEntry[]
```

**Input**:
- `categories`: string[] - Category names to filter by
- `includeArchived`: boolean - Whether to include archived tabs (default: false)

**Output**:
```typescript
TabEntry[] // Tabs with any of the specified categories
```

**Filter Behavior**:
- OR logic: Tab matches if it has ANY of the specified categories
- Case-sensitive exact match
- Empty array returns all tabs

**Side Effects**:
- None (read-only)

**Errors**:
- None (returns empty array if no matches)

**Example**:
```typescript
const workTabs = filterTabsByCategory(['Work', 'Research']);
// Returns: All tabs tagged with "Work" OR "Research"
```

---

## Category Operations

### getAllCategories

Retrieves all categories (predefined + user-created) with usage counts.

**Signature**:
```typescript
function getAllCategories(): CategoryWithCount[]
```

**Input**:
- None

**Output**:
```typescript
interface CategoryWithCount {
  name: string;   // Category name
  count: number;  // Number of tabs with this category
}
```

**Behavior**:
- Combines predefined categories with custom categories
- Counts only active (non-archived) tabs
- Sorted alphabetically by name

**Side Effects**:
- None (read-only)

**Errors**:
- None (returns predefined categories if no tabs)

**Example**:
```typescript
const categories = getAllCategories();
// Returns: [
//   { name: 'Personal', count: 5 },
//   { name: 'Research', count: 12 },
//   { name: 'Work', count: 23 }
// ]
```

---

### addCustomCategory

Adds a new user-created category to the global list.

**Signature**:
```typescript
function addCustomCategory(name: string): void
```

**Input**:
- `name`: string - Category name (max 50 characters)

**Validation**:
- Name MUST be non-empty after trimming
- Name max 50 characters
- Duplicate names prevented (case-sensitive)

**Side Effects**:
- Adds to `customCategories` in storage
- Saves to LocalStorage

**Errors**:
- `InvalidCategoryError`: Name empty or too long

**Example**:
```typescript
addCustomCategory('Project Ideas');
// Category available in autocomplete for future tabs
```

---

## Batch Action Operations

### openAllTabs

Opens all tabs from a filtered set in new browser tabs.

**Signature**:
```typescript
function openAllTabs(tabs: TabEntry[]): void
```

**Input**:
- `tabs`: TabEntry[] - Tabs to open

**Behavior**:
- Warns user if count > 20 (per constitution)
- Opens each URL in new tab via `window.open(url, '_blank')`
- Handles pop-up blocker errors gracefully

**Side Effects**:
- Opens browser tabs
- May trigger browser pop-up warnings

**Errors**:
- Displays user-friendly message if pop-ups blocked

**Example**:
```typescript
const workTabs = filterTabsByCategory(['Work']);
openAllTabs(workTabs);
// Opens all Work tabs in new browser tabs
```

---

## Storage Operations

### exportData

Exports all data as JSON file for backup.

**Signature**:
```typescript
function exportData(): void
```

**Input**:
- None

**Behavior**:
- Serializes entire StorageSchema to JSON
- Triggers file download
- Filename: `tab-parking-lot-{timestamp}.json`

**Side Effects**:
- Downloads JSON file to user's computer

**Errors**:
- None

**Example**:
```typescript
exportData();
// Downloads: tab-parking-lot-1735567200000.json
```

---

### importData

Imports data from JSON file, replacing current data.

**Signature**:
```typescript
function importData(file: File): Promise<void>
```

**Input**:
- `file`: File - JSON file to import

**Behavior**:
- Validates schema structure
- Replaces all current data
- Saves to LocalStorage

**Validation**:
- File MUST be valid JSON
- Schema MUST have `version` and `tabs` fields

**Side Effects**:
- Replaces all data in LocalStorage
- Triggers UI refresh

**Errors**:
- `InvalidImportError`: File is not valid schema

**Example**:
```typescript
await importData(uploadedFile);
// Data restored from backup
```

---

### getStorageInfo

Returns information about LocalStorage usage.

**Signature**:
```typescript
function getStorageInfo(): StorageInfo
```

**Input**:
- None

**Output**:
```typescript
interface StorageInfo {
  usedKB: number;        // Current usage in KB
  percentUsed: number;   // Percentage of quota (estimated 5MB)
  tabCount: number;      // Number of tabs stored
  isNearQuota: boolean;  // True if > 80% used
}
```

**Side Effects**:
- None (read-only)

**Errors**:
- None

**Example**:
```typescript
const info = getStorageInfo();
// Returns: { usedKB: 1250, percentUsed: 24, tabCount: 342, isNearQuota: false }
```

---

## Error Types

### InvalidUrlError

Thrown when URL format is invalid.

```typescript
class InvalidUrlError extends Error {
  constructor(url: string) {
    super(`Invalid URL format: ${url}`);
    this.name = 'InvalidUrlError';
  }
}
```

### QuotaExceededError

Thrown when LocalStorage quota is exceeded.

```typescript
class QuotaExceededError extends Error {
  constructor() {
    super('Storage quota exceeded. Please archive or delete old tabs.');
    this.name = 'QuotaExceededError';
  }
}
```

### TabNotFoundError

Thrown when trying to update/archive non-existent tab.

```typescript
class TabNotFoundError extends Error {
  constructor(id: string) {
    super(`Tab not found: ${id}`);
    this.name = 'TabNotFoundError';
  }
}
```

### InvalidCategoryError

Thrown when category name is invalid.

```typescript
class InvalidCategoryError extends Error {
  constructor(reason: string) {
    super(`Invalid category: ${reason}`);
    this.name = 'InvalidCategoryError';
  }
}
```

### InvalidImportError

Thrown when import file is invalid.

```typescript
class InvalidImportError extends Error {
  constructor(reason: string) {
    super(`Invalid import file: ${reason}`);
    this.name = 'InvalidImportError';
  }
}
```

---

## Testing Contracts

Each operation MUST be tested for:

1. **Happy path**: Valid input produces expected output
2. **Validation errors**: Invalid input throws appropriate error
3. **Edge cases**: Empty strings, max length, special characters
4. **Side effects**: LocalStorage updated correctly
5. **Performance**: Operations complete within target time (<50ms for CRUD, <100ms for search)

## Summary

This contract defines **25 operations** across **5 categories**:
- **6** Tab Management operations (create, update, delete, archive, restore, batch)
- **4** Query operations (get all, active, archived, search)
- **2** Category operations (get all, add custom)
- **1** Batch action operation (open all)
- **3** Storage operations (export, import, get info)
- **5** Error types

All operations are client-side TypeScript functions that interact with LocalStorage. No HTTP endpoints or backend required.
