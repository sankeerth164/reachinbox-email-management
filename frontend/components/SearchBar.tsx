'use client';

import { useState } from 'react';
import { Search, X } from 'lucide-react';

interface SearchBarProps {
  onSearch: (query: string) => void;
}

export function SearchBar({ onSearch }: SearchBarProps) {
  const [query, setQuery] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(query);
  };

  const handleClear = () => {
    setQuery('');
    onSearch('');
  };

  return (
    <div className="card">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Search</h3>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search emails..."
            className="input pl-10 pr-10"
          />
          {query && (
            <button
              type="button"
              onClick={handleClear}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>
        
        <button
          type="submit"
          className="btn btn-primary w-full"
        >
          Search
        </button>
      </form>
      
      {/* Quick Search Tips */}
      <div className="mt-4 text-xs text-gray-500">
        <p className="font-medium mb-1">Search tips:</p>
        <ul className="space-y-1">
          <li>• Use quotes for exact phrases: "meeting tomorrow"</li>
          <li>• Search by sender: from:john@example.com</li>
          <li>• Search by recipient: to:team@company.com</li>
          <li>• Search by subject: subject:urgent</li>
          <li>• Search with attachments: has:attachment</li>
        </ul>
      </div>
    </div>
  );
}
