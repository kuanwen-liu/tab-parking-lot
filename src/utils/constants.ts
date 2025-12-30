// LocalStorage key for the application data
export const STORAGE_KEY = 'tab-parking-lot';

// Schema version for data migrations
export const SCHEMA_VERSION = '1.0.0';

// Predefined categories available on first load
export const PREDEFINED_CATEGORIES = [
  'Work',
  'Personal',
  'Shopping',
  'Read Later',
  'Research',
] as const;

// LocalStorage quota warning threshold (80%)
export const STORAGE_QUOTA_WARNING_PERCENT = 80;

// Typical LocalStorage quota in KB (5MB)
export const TYPICAL_STORAGE_QUOTA_KB = 5120;

// Warning threshold for "Open All" action
export const OPEN_ALL_WARNING_THRESHOLD = 20;

// Maximum lengths for validation
export const MAX_URL_LENGTH = 500;
export const MAX_TITLE_LENGTH = 500;
export const MAX_NOTES_LENGTH = 1000;
export const MAX_CATEGORY_LENGTH = 50;

// Virtualization trigger threshold
export const VIRTUALIZATION_THRESHOLD = 100;
