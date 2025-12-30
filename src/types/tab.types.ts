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
