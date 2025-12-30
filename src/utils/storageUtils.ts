import type { StorageSchema } from '../types/tab.types';
import { STORAGE_KEY, SCHEMA_VERSION } from './constants';

/**
 * Returns the initial storage schema with empty data
 */
export function getInitialSchema(): StorageSchema {
  return {
    version: SCHEMA_VERSION,
    tabs: [],
    customCategories: [],
    lastUpdated: new Date().toISOString(),
  };
}

/**
 * Loads data from LocalStorage
 * @returns StorageSchema or initial schema if not found/error
 */
export function loadFromStorage(): StorageSchema {
  try {
    const serialized = localStorage.getItem(STORAGE_KEY);
    if (!serialized) {
      return getInitialSchema();
    }
    
    const schema = JSON.parse(serialized) as StorageSchema;
    
    // Validate schema version (future: run migrations here)
    if (schema.version !== SCHEMA_VERSION) {
      console.warn(`Schema version mismatch: ${schema.version} !== ${SCHEMA_VERSION}`);
      // For now, just use the loaded data
      // Future: implement migration logic
    }
    
    return schema;
  } catch (error) {
    console.error('Failed to load from storage:', error);
    return getInitialSchema();
  }
}

/**
 * Saves data to LocalStorage with quota error handling
 * @param schema - StorageSchema to save
 * @throws Error if quota exceeded
 */
export function saveToStorage(schema: StorageSchema): void {
  try {
    const serialized = JSON.stringify(schema);
    localStorage.setItem(STORAGE_KEY, serialized);
  } catch (error) {
    if (error instanceof DOMException && error.name === 'QuotaExceededError') {
      throw new Error(
        'Storage quota exceeded. Please archive or delete old tabs, or export your data.'
      );
    }
    throw error;
  }
}

/**
 * Gets information about current storage usage
 * @returns Object with storage statistics
 */
export function getStorageInfo() {
  const data = localStorage.getItem(STORAGE_KEY);
  const usedBytes = data ? new Blob([data]).size : 0;
  const usedKB = Math.round(usedBytes / 1024);
  
  // Estimate: typical quota is 5-10MB, we use 5MB as baseline
  const estimatedQuotaKB = 5120;
  const percentUsed = Math.round((usedKB / estimatedQuotaKB) * 100);
  
  const schema = loadFromStorage();
  const tabCount = schema.tabs.length;
  
  return {
    usedKB,
    percentUsed,
    tabCount,
    isNearQuota: percentUsed >= 80,
  };
}
