'use client';

import { useState } from 'react';
import { Filter, X, ChevronDown, ChevronUp } from 'lucide-react';
import { AICategoryBadge } from './AICategoryBadge';

interface FilterPanelProps {
  filters: {
    category: string;
    accountId: string;
    folder: string;
    isRead: boolean | undefined;
    isStarred: boolean | undefined;
    isImportant: boolean | undefined;
  };
  onFilterChange: (filters: Partial<typeof filters>) => void;
  stats?: {
    byCategory: Array<{ key: string; doc_count: number }>;
    byAccount: Array<{ key: string; doc_count: number }>;
    byFolder: Array<{ key: string; doc_count: number }>;
  };
}

const categories = [
  { key: 'Interested', label: 'Interested', color: 'green' },
  { key: 'Meeting Booked', label: 'Meeting Booked', color: 'blue' },
  { key: 'Not Interested', label: 'Not Interested', color: 'red' },
  { key: 'Spam', label: 'Spam', color: 'gray' },
  { key: 'Out of Office', label: 'Out of Office', color: 'yellow' },
];

export function FilterPanel({ filters, onFilterChange, stats }: FilterPanelProps) {
  const [expandedSections, setExpandedSections] = useState({
    category: true,
    account: true,
    folder: true,
    status: true,
  });

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const clearAllFilters = () => {
    onFilterChange({
      category: '',
      accountId: '',
      folder: '',
      isRead: undefined,
      isStarred: undefined,
      isImportant: undefined,
    });
  };

  const hasActiveFilters = Object.values(filters).some(value => 
    value !== '' && value !== undefined
  );

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Filters</h3>
        {hasActiveFilters && (
          <button
            onClick={clearAllFilters}
            className="text-sm text-primary-600 hover:text-primary-800 flex items-center"
          >
            <X className="h-4 w-4 mr-1" />
            Clear all
          </button>
        )}
      </div>

      <div className="space-y-4">
        {/* AI Category Filter */}
        <div>
          <button
            onClick={() => toggleSection('category')}
            className="flex items-center justify-between w-full text-left font-medium text-gray-900 mb-2"
          >
            <span>AI Category</span>
            {expandedSections.category ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </button>
          
          {expandedSections.category && (
            <div className="space-y-2">
              {categories.map((category) => (
                <label
                  key={category.key}
                  className="flex items-center space-x-2 cursor-pointer"
                >
                  <input
                    type="radio"
                    name="category"
                    value={category.key}
                    checked={filters.category === category.key}
                    onChange={(e) => onFilterChange({ category: e.target.value })}
                    className="text-primary-600 focus:ring-primary-500"
                  />
                  <AICategoryBadge category={category.key} />
                  {stats?.byCategory && (
                    <span className="text-xs text-gray-500">
                      ({stats.byCategory.find(s => s.key === category.key)?.doc_count || 0})
                    </span>
                  )}
                </label>
              ))}
            </div>
          )}
        </div>

        {/* Account Filter */}
        <div>
          <button
            onClick={() => toggleSection('account')}
            className="flex items-center justify-between w-full text-left font-medium text-gray-900 mb-2"
          >
            <span>Account</span>
            {expandedSections.account ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </button>
          
          {expandedSections.account && (
            <div className="space-y-2">
              {stats?.byAccount?.map((account) => (
                <label
                  key={account.key}
                  className="flex items-center space-x-2 cursor-pointer"
                >
                  <input
                    type="radio"
                    name="accountId"
                    value={account.key}
                    checked={filters.accountId === account.key}
                    onChange={(e) => onFilterChange({ accountId: e.target.value })}
                    className="text-primary-600 focus:ring-primary-500"
                  />
                  <span className="text-sm text-gray-900">{account.key}</span>
                  <span className="text-xs text-gray-500">({account.doc_count})</span>
                </label>
              ))}
            </div>
          )}
        </div>

        {/* Folder Filter */}
        <div>
          <button
            onClick={() => toggleSection('folder')}
            className="flex items-center justify-between w-full text-left font-medium text-gray-900 mb-2"
          >
            <span>Folder</span>
            {expandedSections.folder ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </button>
          
          {expandedSections.folder && (
            <div className="space-y-2">
              {stats?.byFolder?.map((folder) => (
                <label
                  key={folder.key}
                  className="flex items-center space-x-2 cursor-pointer"
                >
                  <input
                    type="radio"
                    name="folder"
                    value={folder.key}
                    checked={filters.folder === folder.key}
                    onChange={(e) => onFilterChange({ folder: e.target.value })}
                    className="text-primary-600 focus:ring-primary-500"
                  />
                  <span className="text-sm text-gray-900">{folder.key}</span>
                  <span className="text-xs text-gray-500">({folder.doc_count})</span>
                </label>
              ))}
            </div>
          )}
        </div>

        {/* Status Filter */}
        <div>
          <button
            onClick={() => toggleSection('status')}
            className="flex items-center justify-between w-full text-left font-medium text-gray-900 mb-2"
          >
            <span>Status</span>
            {expandedSections.status ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </button>
          
          {expandedSections.status && (
            <div className="space-y-2">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={filters.isRead === false}
                  onChange={(e) => onFilterChange({ 
                    isRead: e.target.checked ? false : undefined 
                  })}
                  className="text-primary-600 focus:ring-primary-500"
                />
                <span className="text-sm text-gray-900">Unread</span>
              </label>
              
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={filters.isStarred === true}
                  onChange={(e) => onFilterChange({ 
                    isStarred: e.target.checked ? true : undefined 
                  })}
                  className="text-primary-600 focus:ring-primary-500"
                />
                <span className="text-sm text-gray-900">Starred</span>
              </label>
              
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={filters.isImportant === true}
                  onChange={(e) => onFilterChange({ 
                    isImportant: e.target.checked ? true : undefined 
                  })}
                  className="text-primary-600 focus:ring-primary-500"
                />
                <span className="text-sm text-gray-900">Important</span>
              </label>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
