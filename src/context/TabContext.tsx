import { createContext, useContext, useState, useEffect, useMemo, ReactNode } from 'react';
import { v4 as uuidv4 } from 'uuid';
import type { TabEntry, CreateTabInput, UpdateTabInput, StorageSchema, CategoryWithCount } from '../types/tab.types';
import { loadFromStorage, saveToStorage } from '../utils/storageUtils';
import { isValidUrl, extractDomain } from '../utils/urlUtils';
import { MAX_TITLE_LENGTH, MAX_NOTES_LENGTH } from '../utils/constants';

interface TabContextValue {
  // State
  tabs: TabEntry[];
  searchTerm: string;
  selectedCategories: string[];
  showArchived: boolean;

  // Computed
  filteredTabs: TabEntry[];
  allCategories: CategoryWithCount[];

  // CRUD operations
  createTab: (input: CreateTabInput) => void;
  updateTab: (id: string, updates: Partial<TabEntry>) => void;
  deleteTab: (id: string) => void;
  archiveTab: (id: string) => void;
  restoreTab: (id: string) => void;
  batchDeleteTabs: (ids: string[]) => void;
  batchArchiveTabs: (ids: string[]) => void;

  // Filter operations
  setSearchTerm: (term: string) => void;
  setSelectedCategories: (categories: string[]) => void;
  setShowArchived: (show: boolean) => void;

  // Batch actions
  openAllTabs: (tabs: TabEntry[]) => void;

  // Storage operations
  exportData: () => void;
  importData: (file: File) => Promise<void>;
}

const TabContext = createContext<TabContextValue | null>(null);

export function TabProvider({ children }: { children: ReactNode }) {
  const [schema, setSchema] = useState<StorageSchema>(() => loadFromStorage());
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [showArchived, setShowArchived] = useState(false);

  // Export data as JSON file
  const exportData = () => {
    const json = JSON.stringify(schema, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tab-parking-lot-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Auto-save to LocalStorage on schema change
  useEffect(() => {
    try {
      saveToStorage(schema);
    } catch (error) {
      if (error instanceof Error && error.message.includes('quota exceeded')) {
        // Show user-friendly error with export option
        const shouldExport = window.confirm(
          `${error.message}\n\nWould you like to export your data as a backup now?`
        );
        if (shouldExport) {
          exportData();
        }
      } else {
        console.error('Failed to save to storage:', error);
        alert('Failed to save changes. Your data may not be persisted.');
      }
    }
  }, [schema]);

  // Create new tab
  const createTab = (input: CreateTabInput) => {
    if (!isValidUrl(input.url)) {
      throw new Error('Invalid URL format');
    }

    const title = (input.title?.trim() || extractDomain(input.url)).substring(0, MAX_TITLE_LENGTH);
    const notes = input.notes?.substring(0, MAX_NOTES_LENGTH);

    const newTab: TabEntry = {
      id: uuidv4(),
      url: input.url,
      title,
      notes,
      categories: input.categories || [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isArchived: false,
    };

    setSchema(prev => ({
      ...prev,
      tabs: [...prev.tabs, newTab],
      customCategories: [
        ...prev.customCategories,
        ...(input.categories || []).filter(cat => !prev.customCategories.includes(cat))
      ],
      lastUpdated: new Date().toISOString(),
    }));
  };

  // Update existing tab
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

  // Delete tab permanently
  const deleteTab = (id: string) => {
    setSchema(prev => ({
      ...prev,
      tabs: prev.tabs.filter(tab => tab.id !== id),
      lastUpdated: new Date().toISOString(),
    }));
  };

  // Archive tab (hide from main view)
  const archiveTab = (id: string) => {
    updateTab(id, { isArchived: true });
  };

  // Restore archived tab
  const restoreTab = (id: string) => {
    updateTab(id, { isArchived: false });
  };

  // Batch delete multiple tabs
  const batchDeleteTabs = (ids: string[]) => {
    setSchema(prev => ({
      ...prev,
      tabs: prev.tabs.filter(tab => !ids.includes(tab.id)),
      lastUpdated: new Date().toISOString(),
    }));
  };

  // Batch archive multiple tabs
  const batchArchiveTabs = (ids: string[]) => {
    setSchema(prev => ({
      ...prev,
      tabs: prev.tabs.map(tab =>
        ids.includes(tab.id)
          ? { ...tab, isArchived: true, updatedAt: new Date().toISOString() }
          : tab
      ),
      lastUpdated: new Date().toISOString(),
    }));
  };

  // Filtered tabs with memoization
  const filteredTabs = useMemo(() => {
    let result = schema.tabs.filter(tab =>
      showArchived ? tab.isArchived : !tab.isArchived
    );

    // Filter by selected categories
    if (selectedCategories.length > 0) {
      result = result.filter(tab =>
        tab.categories.some(cat => selectedCategories.includes(cat))
      );
    }

    // Filter by search term
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(tab =>
        tab.title.toLowerCase().includes(term) ||
        tab.url.toLowerCase().includes(term) ||
        tab.categories.some(cat => cat.toLowerCase().includes(term)) ||
        tab.notes?.toLowerCase().includes(term)
      );
    }

    return result;
  }, [schema.tabs, searchTerm, selectedCategories, showArchived]);

  // All categories with counts (memoized)
  const allCategories = useMemo(() => {
    const categoryMap = new Map<string, number>();

    schema.tabs
      .filter(tab => !tab.isArchived)
      .forEach(tab => {
        tab.categories.forEach(cat => {
          categoryMap.set(cat, (categoryMap.get(cat) || 0) + 1);
        });
      });

    return Array.from(categoryMap.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [schema.tabs]);

  // Open all tabs in new browser tabs
  const openAllTabs = (tabs: TabEntry[]) => {
    if (tabs.length > 20) {
      const confirmed = window.confirm(
        `Open ${tabs.length} tabs? This may slow your browser.`
      );
      if (!confirmed) return;
    }

    tabs.forEach(tab => {
      try {
        window.open(tab.url, '_blank');
      } catch (error) {
        console.error('Pop-up blocked:', error);
        alert('Please allow pop-ups to open all tabs');
      }
    });
  };

  // Import data from JSON file
  const importData = async (file: File): Promise<void> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const imported = JSON.parse(e.target?.result as string) as StorageSchema;

          // Validate schema structure
          if (!imported.version || !Array.isArray(imported.tabs)) {
            throw new Error('Invalid schema structure');
          }

          setSchema(imported);
          resolve();
        } catch (error) {
          reject(new Error('Failed to import data: Invalid format'));
        }
      };
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsText(file);
    });
  };

  const value: TabContextValue = {
    tabs: schema.tabs,
    searchTerm,
    selectedCategories,
    showArchived,
    filteredTabs,
    allCategories,
    createTab,
    updateTab,
    deleteTab,
    archiveTab,
    restoreTab,
    batchDeleteTabs,
    batchArchiveTabs,
    setSearchTerm,
    setSelectedCategories,
    setShowArchived,
    openAllTabs,
    exportData,
    importData,
  };

  return <TabContext.Provider value={value}>{children}</TabContext.Provider>;
}

export function useTabContext() {
  const context = useContext(TabContext);
  if (!context) {
    throw new Error('useTabContext must be used within TabProvider');
  }
  return context;
}
