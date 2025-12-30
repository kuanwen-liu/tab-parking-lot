# Data Model: Tab Management System

**Date**: 2025-12-30
**Feature**: Tab Management System
**Phase**: Phase 1 - Design

## Overview

This document defines the data structures for the Tab Parking Lot application. All data is stored client-side in browser LocalStorage using JSON serialization.

## Core Entities

### TabEntry

Represents a single saved browser tab.

**Fields**:

| Field | Type | Required | Description | Validation |
|-------|------|----------|-------------|------------|
| id | string | Yes | Unique identifier (UUID v4) | Non-empty, unique |
| url | string | Yes | Full URL of the saved tab | Valid URL format |
| title | string | Yes | Display title (custom or extracted domain) | Non-empty, max 500 chars |
| notes | string | No | Optional user notes | Max 1000 chars |
| categories | string[] | No | Array of category tags | Each tag max 50 chars |
| createdAt | string | Yes | ISO 8601 timestamp of creation | Valid ISO date |
| updatedAt | string | Yes | ISO 8601 timestamp of last update | Valid ISO date |
| isArchived | boolean | Yes | Whether tab is archived | true or false |

**Example**:
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "url": "https://github.com/facebook/react",
  "title": "React Repository",
  "notes": "Check latest updates",
  "categories": ["Work", "Research"],
  "createdAt": "2025-12-30T10:30:00.000Z",
  "updatedAt": "2025-12-30T10:30:00.000Z",
  "isArchived": false
}
```

**Derived Fields** (computed, not stored):
- `domain`: Extracted hostname from URL (e.g., "github.com")
- `displayTitle`: Returns custom title if provided, otherwise extracted domain

**State Transitions**:
1. **Created** → Active tab (isArchived: false)
2. **Active** → Archived (isArchived: true)
3. **Archived** → Active (isArchived: false) - "Restore"
4. **Active/Archived** → Deleted (removed from storage)

### Category

Represents an organizational tag for tabs. Categories are stored as simple strings within tabs and as a deduplicated list for UI filters.

**Fields**:

| Field | Type | Required | Description | Validation |
|-------|------|----------|-------------|------------|
| name | string | Yes | Category display name | Non-empty, max 50 chars |

**Predefined Categories** (seeded on first load):
- "Work"
- "Personal"
- "Shopping"
- "Read Later"
- "Research"

**User-Created Categories**:
- Users can add custom categories when saving tabs
- Categories are case-sensitive
- Duplicate prevention by exact match

**Example**:
```json
{
  "name": "Work"
}
```

### StorageSchema

Root-level storage structure in LocalStorage.

**Fields**:

| Field | Type | Required | Description | Validation |
|-------|------|----------|-------------|------------|
| version | string | Yes | Schema version for migrations | Semantic versioning (e.g., "1.0.0") |
| tabs | TabEntry[] | Yes | Array of all tab entries | Array of valid TabEntry objects |
| customCategories | string[] | Yes | User-created category names | Array of strings, max 50 chars each |
| lastUpdated | string | Yes | ISO 8601 timestamp of last save | Valid ISO date |

**Example**:
```json
{
  "version": "1.0.0",
  "tabs": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "url": "https://github.com/facebook/react",
      "title": "React Repository",
      "notes": "",
      "categories": ["Work"],
      "createdAt": "2025-12-30T10:30:00.000Z",
      "updatedAt": "2025-12-30T10:30:00.000Z",
      "isArchived": false
    }
  ],
  "customCategories": ["Project Ideas"],
  "lastUpdated": "2025-12-30T10:30:00.000Z"
}
```

## TypeScript Type Definitions

```typescript
// Core tab entry type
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

// Input type for creating new tab (omits auto-generated fields)
export interface CreateTabInput {
  url: string;
  title?: string; // Optional - will extract domain if not provided
  notes?: string;
  categories?: string[];
}

// Input type for updating existing tab
export interface UpdateTabInput {
  id: string;
  title?: string;
  notes?: string;
  categories?: string[];
}

// Root storage schema
export interface StorageSchema {
  version: string;
  tabs: TabEntry[];
  customCategories: string[];
  lastUpdated: string;
}

// Filter state for UI
export interface FilterState {
  searchTerm: string;
  selectedCategories: string[];
  showArchived: boolean;
}

// Category with computed count
export interface CategoryWithCount {
  name: string;
  count: number;
}
```

## Data Access Patterns

### Create Tab

**Input**: `CreateTabInput`
**Process**:
1. Generate UUID for `id`
2. Validate URL format
3. Extract domain from URL if no title provided
4. Set `createdAt` and `updatedAt` to current timestamp
5. Set `isArchived` to false
6. Add tab to `tabs` array
7. Add custom categories to `customCategories` if new
8. Save to LocalStorage

**Output**: Created `TabEntry`

### Update Tab

**Input**: `UpdateTabInput`
**Process**:
1. Find tab by `id`
2. Update specified fields
3. Set `updatedAt` to current timestamp
4. Save to LocalStorage

**Output**: Updated `TabEntry`

### Delete Tab

**Input**: `id` (string)
**Process**:
1. Remove tab from `tabs` array
2. Save to LocalStorage

**Output**: void

### Archive/Restore Tab

**Input**: `id` (string), `isArchived` (boolean)
**Process**:
1. Find tab by `id`
2. Set `isArchived` to new value
3. Set `updatedAt` to current timestamp
4. Save to LocalStorage

**Output**: Updated `TabEntry`

### Filter Tabs

**Input**: `FilterState`
**Process**:
1. Filter by `showArchived` (include/exclude archived tabs)
2. Filter by `selectedCategories` (if any selected)
3. Filter by `searchTerm` (case-insensitive substring match on title, URL, categories)

**Output**: Filtered `TabEntry[]`

**Performance**: Uses `useMemo` to cache filtered results

### Get Categories with Counts

**Input**: `tabs` (TabEntry[])
**Process**:
1. Extract all categories from all tabs
2. Deduplicate
3. Count occurrences
4. Sort alphabetically

**Output**: `CategoryWithCount[]`

## LocalStorage Operations

### Storage Key

`"tab-parking-lot"` - Single key stores entire StorageSchema

### Save Operation

```typescript
function saveToStorage(schema: StorageSchema): void {
  try {
    const serialized = JSON.stringify(schema);
    const sizeKB = new Blob([serialized]).size / 1024;

    // Check quota (warn at 80% of typical 5MB limit)
    if (sizeKB > 4000) {
      console.warn('LocalStorage approaching quota limit');
      // Trigger UI warning
    }

    localStorage.setItem('tab-parking-lot', serialized);
  } catch (error) {
    if (error.name === 'QuotaExceededError') {
      // Handle quota exceeded per constitution
      throw new Error('Storage quota exceeded. Please archive or delete old tabs.');
    }
    throw error;
  }
}
```

### Load Operation

```typescript
function loadFromStorage(): StorageSchema | null {
  try {
    const serialized = localStorage.getItem('tab-parking-lot');
    if (!serialized) return null;

    const schema = JSON.parse(serialized) as StorageSchema;

    // Validate schema version
    if (schema.version !== '1.0.0') {
      // Future: Run migrations
      console.warn('Unknown schema version:', schema.version);
    }

    return schema;
  } catch (error) {
    console.error('Failed to load from storage:', error);
    return null;
  }
}
```

### Initial State

If no data in LocalStorage:
```typescript
const initialSchema: StorageSchema = {
  version: '1.0.0',
  tabs: [],
  customCategories: [],
  lastUpdated: new Date().toISOString()
};
```

## Data Validation Rules

### URL Validation

- Must be valid URL format (use native `URL` constructor)
- Supports http, https protocols
- Invalid URLs trigger error message per FR-013

```typescript
function isValidUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}
```

### Title Validation

- Max 500 characters per spec edge cases
- If empty, extract domain from URL
- Trim whitespace

### Notes Validation

- Max 1000 characters
- Optional field
- Trim whitespace

### Category Validation

- Max 50 characters per category name
- No empty strings
- Trim whitespace
- Case-sensitive

## Domain Extraction Logic

```typescript
function extractDomain(url: string): string {
  try {
    const urlObj = new URL(url);
    return urlObj.hostname;
  } catch {
    // Fallback for invalid URLs
    return 'Invalid URL';
  }
}
```

**Examples**:
- `https://github.com/user/repo` → `"github.com"`
- `https://www.google.com/search?q=test` → `"www.google.com"`
- `https://subdomain.example.com:8080/path` → `"subdomain.example.com"`

## Data Migration Strategy

### Version 1.0.0 (Current)

Initial schema version.

### Future Migrations

When schema changes:
1. Increment version number
2. Add migration function in code
3. Run migration on load if version mismatch
4. Update `version` field after migration
5. Save updated schema

**Example Migration Function**:
```typescript
function migrateSchema(schema: StorageSchema): StorageSchema {
  if (schema.version === '1.0.0') {
    // Migrate to 2.0.0
    // Add new fields, transform data, etc.
    return {
      ...schema,
      version: '2.0.0',
      // ... new fields
    };
  }
  return schema;
}
```

## Performance Considerations

### Batch Updates

When updating multiple tabs (e.g., bulk delete):
1. Update all tabs in memory
2. Save to LocalStorage once at the end
3. Prevents multiple serialization/write operations

### Memoization

Filter operations use `useMemo` to cache results:
- Recompute only when `tabs`, `searchTerm`, or `selectedCategories` change
- Prevents unnecessary filtering on every render

### Virtualization Trigger

When `tabs.length >= 100`:
- Enable react-window virtual scrolling
- Render only visible tab items
- Dramatically improves performance for large lists

## Error Handling

### LocalStorage Quota Exceeded

Per FR-014:
1. Display user-friendly error message
2. Offer export/backup functionality
3. Suggest archiving or deleting old tabs
4. Show current storage usage

### Invalid Data in Storage

If corrupted data detected:
1. Log error to console
2. Attempt to recover valid entries
3. If unrecoverable, reset to initial state
4. Warn user of data loss

### URL Parse Errors

If URL parsing fails:
1. Show validation error in UI
2. Prevent tab creation
3. Display example of valid URL format

## Export/Import Format

### Export

Generate JSON file with current StorageSchema:
```typescript
function exportData(schema: StorageSchema): void {
  const json = JSON.stringify(schema, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `tab-parking-lot-${Date.now()}.json`;
  a.click();
}
```

### Import

Load JSON file and replace current data:
```typescript
function importData(file: File): Promise<StorageSchema> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const schema = JSON.parse(e.target.result as string);
        // Validate schema structure
        if (!schema.version || !schema.tabs) {
          throw new Error('Invalid schema');
        }
        resolve(schema);
      } catch (error) {
        reject(error);
      }
    };
    reader.readAsText(file);
  });
}
```

## Summary

This data model provides:
- ✅ Type-safe structures for all entities
- ✅ LocalStorage persistence with versioning
- ✅ Validation rules for all fields
- ✅ Performance optimization strategies
- ✅ Error handling for edge cases
- ✅ Export/import for backup
- ✅ Migration path for future schema changes

All design decisions align with constitution requirements for LocalStorage persistence, performance, and data integrity.
