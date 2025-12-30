import { useEffect, useCallback, useState } from 'react';
import { useTabContext } from '../context/TabContext';
import type { TabEntry } from '../types/tab.types';

interface UseKeyboardShortcutsOptions {
  urlInputRef?: React.RefObject<HTMLInputElement>;
  searchInputRef?: React.RefObject<HTMLInputElement>;
}

/**
 * Global keyboard shortcuts hook for the Tab Parking Lot app.
 * Implements keyboard-first UX as per the constitution.
 */
export function useKeyboardShortcuts(options: UseKeyboardShortcutsOptions = {}) {
  const {
    filteredTabs,
    deleteTab,
    archiveTab,
    exportData,
    setSearchTerm,
    searchTerm,
  } = useTabContext();

  const [focusedTabIndex, setFocusedTabIndex] = useState<number>(-1);

  // Check if user is typing in an input/textarea
  const isTypingInInput = useCallback((target: EventTarget | null): boolean => {
    if (!target || !(target instanceof HTMLElement)) return false;
    const tagName = target.tagName.toLowerCase();
    return tagName === 'input' || tagName === 'textarea' || target.isContentEditable;
  }, []);

  // Get currently focused tab
  const focusedTab = focusedTabIndex >= 0 && focusedTabIndex < filteredTabs.length
    ? filteredTabs[focusedTabIndex]
    : null;

  // Navigate to next tab
  const navigateDown = useCallback(() => {
    if (filteredTabs.length === 0) return;
    setFocusedTabIndex(prev => {
      if (prev === -1) return 0;
      return Math.min(prev + 1, filteredTabs.length - 1);
    });
  }, [filteredTabs.length]);

  // Navigate to previous tab
  const navigateUp = useCallback(() => {
    if (filteredTabs.length === 0) return;
    setFocusedTabIndex(prev => {
      if (prev === -1) return 0;
      return Math.max(prev - 1, 0);
    });
  }, [filteredTabs.length]);

  // Delete focused tab
  const deleteFocusedTab = useCallback(() => {
    if (!focusedTab) return;
    if (window.confirm(`Delete tab: ${focusedTab.title}?`)) {
      deleteTab(focusedTab.id);
      // Adjust focus after deletion
      setFocusedTabIndex(prev => Math.max(0, prev - 1));
    }
  }, [focusedTab, deleteTab]);

  // Open focused tab
  const openFocusedTab = useCallback(() => {
    if (!focusedTab) return;
    try {
      window.open(focusedTab.url, '_blank');
    } catch (error) {
      console.error('Failed to open tab:', error);
      alert('Failed to open URL. Please check your browser settings.');
    }
  }, [focusedTab]);

  // Archive focused tab
  const archiveFocusedTab = useCallback(() => {
    if (!focusedTab) return;
    archiveTab(focusedTab.id);
    // Adjust focus after archiving
    setFocusedTabIndex(prev => Math.max(0, prev - 1));
  }, [focusedTab, archiveTab]);

  // Focus search input
  const focusSearch = useCallback(() => {
    options.searchInputRef?.current?.focus();
  }, [options.searchInputRef]);

  // Focus URL input for new tab
  const focusNewTab = useCallback(() => {
    options.urlInputRef?.current?.focus();
  }, [options.urlInputRef]);

  // Clear search and focus
  const clearSearchAndFocus = useCallback(() => {
    setSearchTerm('');
    options.searchInputRef?.current?.focus();
  }, [setSearchTerm, options.searchInputRef]);

  // Reset focused tab index when filtered tabs change
  useEffect(() => {
    if (focusedTabIndex >= filteredTabs.length) {
      setFocusedTabIndex(filteredTabs.length > 0 ? filteredTabs.length - 1 : -1);
    }
  }, [filteredTabs.length, focusedTabIndex]);

  // Global keyboard event handler
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Skip if user is typing in an input field
      if (isTypingInInput(e.target)) {
        return;
      }

      // Arrow key navigation
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        navigateDown();
        return;
      }

      if (e.key === 'ArrowUp') {
        e.preventDefault();
        navigateUp();
        return;
      }

      // Single-key shortcuts (only when not in an input)
      switch (e.key.toLowerCase()) {
        case 'd':
          e.preventDefault();
          deleteFocusedTab();
          break;

        case 'o':
          e.preventDefault();
          openFocusedTab();
          break;

        case 'a':
          e.preventDefault();
          archiveFocusedTab();
          break;

        case '/':
          e.preventDefault();
          focusSearch();
          break;

        case 'n':
          e.preventDefault();
          focusNewTab();
          break;

        case 'e':
          e.preventDefault();
          exportData();
          break;

        case 'escape':
          e.preventDefault();
          clearSearchAndFocus();
          break;
      }
    };

    // Attach global listener
    window.addEventListener('keydown', handleKeyDown);

    // Cleanup
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [
    isTypingInInput,
    navigateDown,
    navigateUp,
    deleteFocusedTab,
    openFocusedTab,
    archiveFocusedTab,
    focusSearch,
    focusNewTab,
    exportData,
    clearSearchAndFocus,
  ]);

  return {
    focusedTabIndex,
    focusedTab,
    setFocusedTabIndex,
  };
}
