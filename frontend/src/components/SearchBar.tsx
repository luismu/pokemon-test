import React, { useCallback, useMemo } from 'react';
import './SearchBar.css';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  sortBy: 'number' | 'name';
  onSortChange: (sortBy: 'number' | 'name') => void;
}

const SearchBar: React.FC<SearchBarProps> = ({
  value,
  onChange,
  placeholder = 'Search',
  sortBy,
  onSortChange,
}) => {
  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(e.target.value);
  }, [onChange]);

  const handleClear = useCallback(() => {
    onChange('');
  }, [onChange]);

  const handleSortToggle = useCallback(() => {
    onSortChange(sortBy === 'number' ? 'name' : 'number');
  }, [sortBy, onSortChange]);

  const sortButtonClass = useMemo(
    () => `sort-button ${sortBy === 'number' ? 'active' : ''}`,
    [sortBy]
  );

  const sortButtonLabel = useMemo(
    () => sortBy === 'number' ? 'name' : 'number',
    [sortBy]
  );

  return (
    <div className="search-bar-container">
      <div className="search-input-wrapper">
        <span className="search-icon">🔍</span>
        <input
          type="text"
          className="search-input"
          value={value}
          onChange={handleInputChange}
          placeholder={placeholder}
        />
        {value && (
          <button
            className="search-clear"
            onClick={handleClear}
            aria-label="Clear search"
          >
            ✕
          </button>
        )}
      </div>
      <button
        className={sortButtonClass}
        onClick={handleSortToggle}
        aria-label={`Sort by ${sortButtonLabel}`}
      >
        {sortBy === 'number' ? '#' : 'A'}
      </button>
    </div>
  );
};

export default React.memo(SearchBar);
