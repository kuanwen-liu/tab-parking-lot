import { useState, useEffect, KeyboardEvent } from 'react';
import { useTabContext } from '../context/TabContext';
import { isValidUrl } from '../utils/urlUtils';
import { PREDEFINED_CATEGORIES, MAX_URL_LENGTH, MAX_TITLE_LENGTH, MAX_NOTES_LENGTH } from '../utils/constants';

interface InputFormProps {
  urlInputRef: React.RefObject<HTMLInputElement>;
}

export function InputForm({ urlInputRef }: InputFormProps) {
  const { createTab, allCategories } = useTabContext();
  const [url, setUrl] = useState('');
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [categories, setCategories] = useState('');
  const [error, setError] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [showCategorySuggestions, setShowCategorySuggestions] = useState(false);

  // Focus URL input on mount
  useEffect(() => {
    urlInputRef.current?.focus();
  }, [urlInputRef]);

  const handleSubmit = () => {
    // Validate URL
    if (!url.trim()) {
      setError('URL is required');
      return;
    }

    // Truncate URL if too long
    const truncatedUrl = url.trim().substring(0, MAX_URL_LENGTH);

    if (!isValidUrl(truncatedUrl)) {
      setError('Invalid URL format. Must include protocol (e.g., https://example.com)');
      return;
    }

    // Warn if URL was truncated
    if (url.trim().length > MAX_URL_LENGTH) {
      if (!window.confirm(`URL is too long (max ${MAX_URL_LENGTH} characters) and will be truncated. Continue?`)) {
        return;
      }
    }

    try {
      // Create tab with optional metadata (with max length truncation)
      createTab({
        url: truncatedUrl,
        title: title.trim().substring(0, MAX_TITLE_LENGTH) || undefined,
        notes: notes.trim().substring(0, MAX_NOTES_LENGTH) || undefined,
        categories: categories
          .split(',')
          .map(cat => cat.trim())
          .filter(cat => cat.length > 0),
      });

      // Clear form
      setUrl('');
      setTitle('');
      setNotes('');
      setCategories('');
      setError('');
      setShowAdvanced(false);
      urlInputRef.current?.focus();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save tab');
    }
  };

  const handleClear = () => {
    setUrl('');
    setTitle('');
    setNotes('');
    setCategories('');
    setError('');
    setShowAdvanced(false);
    urlInputRef.current?.focus();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    // Cmd+Enter or Ctrl+Enter to submit
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      handleSubmit();
    }
    // Escape to clear
    if (e.key === 'Escape') {
      e.preventDefault();
      handleClear();
    }
  };

  const handleAddCategory = (category: string) => {
    const currentCats = categories.split(',').map(c => c.trim()).filter(c => c.length > 0);
    if (!currentCats.includes(category)) {
      const newCategories = [...currentCats, category].join(', ');
      setCategories(newCategories);
    }
    setShowCategorySuggestions(false);
  };

  // Combine predefined and existing categories for suggestions
  const allSuggestions = [
    ...PREDEFINED_CATEGORIES,
    ...allCategories.map(c => c.name).filter(name => !PREDEFINED_CATEGORIES.includes(name as any))
  ];

  return (
    <div className="border border-terminal-green/30 p-6 space-y-4">
      {/* URL Input - Primary */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="block text-sm text-terminal-green-bright">
            <span className="text-glow">&gt;</span> ENTER URL TO PARK:
          </label>
          {url.length > 0 && (
            <span className={`text-xs ${url.length > MAX_URL_LENGTH ? 'text-red-400' : 'text-terminal-green-dim/60'}`}>
              {url.length}/{MAX_URL_LENGTH}
            </span>
          )}
        </div>
        <div className="flex gap-2">
          <input
            ref={urlInputRef}
            type="text"
            value={url}
            onChange={(e) => {
              setUrl(e.target.value);
              setError('');
            }}
            onKeyDown={handleKeyDown}
            placeholder="https://example.com"
            className="flex-1 bg-terminal-bg border border-terminal-green/40 px-4 py-2 text-terminal-green font-mono focus:border-terminal-green focus:outline-none text-glow placeholder:text-terminal-green-dim/30"
          />
          <button
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="cli-button text-xs"
            title="Toggle advanced options"
          >
            [{showAdvanced ? '-' : '+'}]
          </button>
        </div>
      </div>

      {/* Advanced Options */}
      {showAdvanced && (
        <div className="space-y-3 pl-4 border-l-2 border-terminal-green/20">
          {/* Title */}
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="block text-xs text-terminal-green-dim">
                Title (optional):
              </label>
              {title.length > 0 && (
                <span className={`text-xs ${title.length > MAX_TITLE_LENGTH ? 'text-red-400' : 'text-terminal-green-dim/60'}`}>
                  {title.length}/{MAX_TITLE_LENGTH}
                </span>
              )}
            </div>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Custom title"
              className="w-full bg-terminal-bg border border-terminal-green/30 px-3 py-1.5 text-sm text-terminal-green font-mono focus:border-terminal-green/60 focus:outline-none placeholder:text-terminal-green-dim/30"
            />
          </div>

          {/* Categories */}
          <div className="space-y-1 relative">
            <div className="flex items-center justify-between">
              <label className="block text-xs text-terminal-green-dim">
                Categories (comma-separated):
              </label>
              <button
                type="button"
                onClick={() => setShowCategorySuggestions(!showCategorySuggestions)}
                className="text-xs text-terminal-green-dim hover:text-terminal-green"
              >
                [{showCategorySuggestions ? 'HIDE' : 'SHOW'} SUGGESTIONS]
              </button>
            </div>
            <input
              type="text"
              value={categories}
              onChange={(e) => setCategories(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Work, Research, Read Later"
              className="w-full bg-terminal-bg border border-terminal-green/30 px-3 py-1.5 text-sm text-terminal-green font-mono focus:border-terminal-green/60 focus:outline-none placeholder:text-terminal-green-dim/30"
            />

            {/* Category Suggestions */}
            {showCategorySuggestions && allSuggestions.length > 0 && (
              <div className="mt-2 border border-terminal-green/30 p-2 bg-terminal-bg">
                <div className="text-xs text-terminal-green-dim mb-2">Click to add:</div>
                <div className="flex flex-wrap gap-2">
                  {allSuggestions.map((cat, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleAddCategory(cat)}
                      className="text-xs px-2 py-1 border border-terminal-green/40 text-terminal-green hover:bg-terminal-green/10 transition-colors"
                    >
                      #{cat}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Notes */}
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="block text-xs text-terminal-green-dim">
                Notes (optional):
              </label>
              {notes.length > 0 && (
                <span className={`text-xs ${notes.length > MAX_NOTES_LENGTH ? 'text-red-400' : 'text-terminal-green-dim/60'}`}>
                  {notes.length}/{MAX_NOTES_LENGTH}
                </span>
              )}
            </div>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Add notes..."
              rows={2}
              className="w-full bg-terminal-bg border border-terminal-green/30 px-3 py-1.5 text-sm text-terminal-green font-mono focus:border-terminal-green/60 focus:outline-none resize-none placeholder:text-terminal-green-dim/30"
            />
          </div>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="text-sm text-red-400 bg-red-900/10 border border-red-400/30 px-3 py-2">
          <span className="text-glow">ERROR:</span> {error}
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex gap-3 items-center justify-between">
        <div className="flex gap-3">
          <button
            onClick={handleSubmit}
            className="cli-button text-sm hover:bg-terminal-green/10 transition-colors"
          >
            [SAVE TAB]
          </button>
          <button
            onClick={handleClear}
            className="cli-button text-sm text-terminal-green-dim hover:text-terminal-green hover:bg-terminal-green/5 transition-colors"
          >
            [CLEAR]
          </button>
        </div>
        <div className="text-xs text-terminal-green-dim/60">
          <kbd className="text-terminal-green-dim">Cmd+Enter</kbd> save |{' '}
          <kbd className="text-terminal-green-dim">Esc</kbd> clear
        </div>
      </div>
    </div>
  );
}
