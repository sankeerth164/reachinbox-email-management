'use client';

import { useState, useEffect } from 'react';
import { useQuery } from 'react-query';
import { Search, Mail, Filter, Star, Clock, AlertCircle, CheckCircle } from 'lucide-react';
import { EmailList } from '@/components/EmailList';
import { EmailViewer } from '@/components/EmailViewer';
import { SearchBar } from '@/components/SearchBar';
import { FilterPanel } from '@/components/FilterPanel';
import { StatsCards } from '@/components/StatsCards';
import { AICategoryBadge } from '@/components/AICategoryBadge';
// Login removed for demo-only sample mails
import { apiClient as api } from '@/lib/api';

interface Email {
  id: string;
  messageId: string;
  accountId: string;
  folder: string;
  from: {
    name: string;
    address: string;
  };
  to: Array<{
    name: string;
    address: string;
  }>;
  subject: string;
  body: string;
  date: string;
  aiCategory?: string;
  aiConfidence?: number;
  isRead: boolean;
  isStarred: boolean;
  isImportant: boolean;
}

export default function Home() {
  const [selectedEmail, setSelectedEmail] = useState<Email | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState({
    category: '',
    accountId: '',
    folder: '',
    isRead: undefined as boolean | undefined,
    isStarred: undefined as boolean | undefined,
    isImportant: undefined as boolean | undefined,
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // Fetch emails
  const { data: emailsData, isLoading, error, refetch } = useQuery(
    ['emails', searchQuery, filters, currentPage, sortBy, sortOrder],
    async () => {
      console.log('Fetching emails with params:', { searchQuery, filters, currentPage, sortBy, sortOrder });
      try {
        const result = await api.searchEmails({
          query: searchQuery || undefined,
          ...filters,
          page: currentPage,
          limit: 20,
          sortBy,
          sortOrder,
        });
        console.log('Emails fetched successfully:', result);
        return result;
      } catch (error) {
        console.error('Error fetching emails:', error);
        throw error;
      }
    },
    {
      keepPreviousData: true,
      retry: 1,
    }
  );

  // Fetch stats
  const { data: statsData } = useQuery(
    'email-stats',
    () => api.getEmailStats(),
    {
      refetchInterval: 30000, // Refetch every 30 seconds
    }
  );

  const emails = emailsData?.emails || [];
  const totalPages = emailsData?.totalPages || 1;

  const handleEmailSelect = (email: Email) => {
    setSelectedEmail(email);
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    setCurrentPage(1);
  };

  const handleFilterChange = (newFilters: Partial<typeof filters>) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
    setCurrentPage(1);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleSortChange = (field: string, order: 'asc' | 'desc') => {
    setSortBy(field);
    setSortOrder(order);
  };

  const handleEmailUpdate = async (emailId: string, updates: Partial<Email>) => {
    try {
      await api.updateEmail(emailId, updates);
      refetch();
      if (selectedEmail?.id === emailId) {
        setSelectedEmail(prev => prev ? { ...prev, ...updates } : null);
      }
    } catch (error) {
      console.error('Failed to update email:', error);
    }
  };

  const handleLoadSampleEmails = async () => {
    console.log('Loading sample emails...');
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/sample/load-sample-emails`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        mode: 'cors',
      });
      
      console.log('Sample email response:', response.status, response.statusText);
      
      if (response.ok) {
        const result = await response.json();
        console.log('Sample emails loaded successfully:', result);
        // Wait a moment for the data to be indexed
        setTimeout(() => {
          console.log('Refreshing email list...');
          refetch(); // Refresh the email list
        }, 1000);
      } else {
        const errorText = await response.text();
        console.error('Failed to load sample emails:', response.status, response.statusText, errorText);
      }
    } catch (error) {
      console.error('Error loading sample emails:', error);
    }
  };

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <header className="bg-white shadow-sm border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <div className="flex items-center">
                <Mail className="h-8 w-8 text-primary-600 mr-3" />
                <h1 className="text-xl font-semibold text-gray-900">
                  Reachinbox Clone
                </h1>
              </div>
              <div className="flex items-center space-x-4" />
            </div>
          </div>
        </header>

        {/* Error Content */}
        <div className="flex items-center justify-center min-h-[calc(100vh-4rem)]">
          <div className="text-center">
            <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Error Loading Emails
            </h2>
            <p className="text-gray-600 mb-4">
              There was an error loading your emails. Please check your connection and try again.
            </p>
            <div className="space-x-4">
              <button
                onClick={() => refetch()}
                className="btn btn-primary"
              >
                Try Again
              </button>
              <button
                onClick={handleLoadSampleEmails}
                className="btn btn-secondary"
              >
                Load Sample Emails
              </button>
              <button
                onClick={async () => {
                  try {
                    const response = await fetch('http://localhost:5000/health');
                    const data = await response.json();
                    console.log('Health check:', data);
                    alert('Backend is running: ' + JSON.stringify(data));
                  } catch (error) {
                    console.error('Health check failed:', error);
                    alert('Backend connection failed: ' + error.message);
                  }
                }}
                className="btn btn-secondary"
              >
                Test Backend
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Mail className="h-8 w-8 text-primary-600 mr-3" />
              <h1 className="text-xl font-semibold text-gray-900">
                Reachinbox Clone
              </h1>
            </div>
            <div className="flex items-center space-x-4" />
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="space-y-6">
              {/* Search */}
              <SearchBar onSearch={handleSearch} />
              
              {/* Filters */}
              <FilterPanel
                filters={filters}
                onFilterChange={handleFilterChange}
                stats={statsData}
              />
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            <div className="space-y-6">
              {/* Stats Cards */}
              <StatsCards stats={statsData} />

              {/* Email List */}
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                <div className="xl:col-span-1">
                  <div className="card">
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-lg font-semibold text-gray-900">
                        Emails
                      </h2>
                      <div className="flex items-center space-x-2">
                        <select
                          value={`${sortBy}-${sortOrder}`}
                          onChange={(e) => {
                            const [field, order] = e.target.value.split('-');
                            handleSortChange(field, order as 'asc' | 'desc');
                          }}
                          className="text-sm border border-gray-300 rounded-md px-2 py-1"
                        >
                          <option value="date-desc">Newest First</option>
                          <option value="date-asc">Oldest First</option>
                          <option value="subject-asc">Subject A-Z</option>
                          <option value="subject-desc">Subject Z-A</option>
                        </select>
                      </div>
                    </div>
                    
                    {isLoading ? (
                      <div className="space-y-3">
                        {[...Array(5)].map((_, i) => (
                          <div key={i} className="animate-pulse">
                            <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                            <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                          </div>
                        ))}
                      </div>
                    ) : emails.length === 0 ? (
                      <div className="text-center py-8">
                        <Mail className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-gray-900 mb-2">
                          No emails found
                        </h3>
                        <p className="text-gray-500 mb-4">
                          Load some sample emails to get started
                        </p>
                        <button
                          onClick={handleLoadSampleEmails}
                          className="btn btn-primary"
                        >
                          Load Sample Emails
                        </button>
                      </div>
                    ) : (
                      <EmailList
                        emails={emails}
                        selectedEmail={selectedEmail}
                        onEmailSelect={handleEmailSelect}
                        onEmailUpdate={handleEmailUpdate}
                        currentPage={currentPage}
                        totalPages={totalPages}
                        onPageChange={handlePageChange}
                      />
                    )}
                  </div>
                </div>

                {/* Email Viewer */}
                <div className="xl:col-span-1">
                  {selectedEmail ? (
                    <EmailViewer
                      email={selectedEmail}
                      onEmailUpdate={handleEmailUpdate}
                    />
                  ) : (
                    <div className="card">
                      <div className="text-center py-12">
                        <Mail className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-gray-900 mb-2">
                          Select an email to view
                        </h3>
                        <p className="text-gray-500">
                          Choose an email from the list to see its contents
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
