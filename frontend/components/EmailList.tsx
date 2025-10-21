'use client';

import { useState } from 'react';
import { format } from 'date-fns';
import { Star, Clock, AlertCircle, Mail, MailOpen } from 'lucide-react';
import { AICategoryBadge } from './AICategoryBadge';
import { Email } from '@/lib/api';

interface EmailListProps {
  emails: Email[];
  selectedEmail: Email | null;
  onEmailSelect: (email: Email) => void;
  onEmailUpdate: (emailId: string, updates: Partial<Email>) => void;
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export function EmailList({
  emails,
  selectedEmail,
  onEmailSelect,
  onEmailUpdate,
  currentPage,
  totalPages,
  onPageChange,
}: EmailListProps) {
  const [hoveredEmail, setHoveredEmail] = useState<string | null>(null);

  const handleStarToggle = async (email: Email, e: React.MouseEvent) => {
    e.stopPropagation();
    await onEmailUpdate(email.id, { isStarred: !email.isStarred });
  };

  const handleMarkAsRead = async (email: Email, e: React.MouseEvent) => {
    e.stopPropagation();
    await onEmailUpdate(email.id, { isRead: !email.isRead });
  };

  const truncateText = (text: string, maxLength: number) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  const getSenderName = (email: Email) => {
    return email.from.name || email.from.address.split('@')[0];
  };

  const getTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    if (diffInMinutes < 10080) return `${Math.floor(diffInMinutes / 1440)}d ago`;
    return format(date, 'MMM d');
  };

  if (emails.length === 0) {
    return (
      <div className="text-center py-8">
        <Mail className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          No emails found
        </h3>
        <p className="text-gray-500">
          Try adjusting your search or filter criteria
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Email List */}
      <div className="space-y-2">
        {emails.map((email) => (
          <div
            key={email.id}
            className={`p-4 rounded-lg border cursor-pointer transition-all duration-200 ${
              selectedEmail?.id === email.id
                ? 'bg-primary-50 border-primary-200 shadow-sm'
                : 'bg-white border-gray-200 hover:border-gray-300 hover:shadow-sm'
            } ${!email.isRead ? 'font-semibold' : ''}`}
            onClick={() => onEmailSelect(email)}
            onMouseEnter={() => setHoveredEmail(email.id)}
            onMouseLeave={() => setHoveredEmail(null)}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1 min-w-0">
                <div className="flex items-center space-x-2 mb-1">
                  <div className="flex items-center space-x-1">
                    {!email.isRead && (
                      <div className="w-2 h-2 bg-primary-600 rounded-full"></div>
                    )}
                    <span className="text-sm font-medium text-gray-900 truncate">
                      {getSenderName(email)}
                    </span>
                  </div>
                  {email.aiCategory && (
                    <AICategoryBadge category={email.aiCategory} />
                  )}
                </div>
                
                <h3 className={`text-sm ${!email.isRead ? 'font-semibold' : 'font-medium'} text-gray-900 mb-1 truncate`}>
                  {email.subject || 'No Subject'}
                </h3>
                
                <p className="text-sm text-gray-600 line-clamp-2">
                  {truncateText(email.body, 100)}
                </p>
                
                <div className="flex items-center justify-between mt-2">
                  <div className="flex items-center space-x-2 text-xs text-gray-500">
                    <span>{email.from.address}</span>
                    <span>•</span>
                    <span>{getTimeAgo(email.date)}</span>
                    {email.attachments.length > 0 && (
                      <>
                        <span>•</span>
                        <span>{email.attachments.length} attachment{email.attachments.length > 1 ? 's' : ''}</span>
                      </>
                    )}
                  </div>
                  
                  <div className="flex items-center space-x-1">
                    {email.isImportant && (
                      <AlertCircle className="h-4 w-4 text-red-500" />
                    )}
                    {email.isStarred && (
                      <Star className="h-4 w-4 text-yellow-500 fill-current" />
                    )}
                  </div>
                </div>
              </div>
              
              {/* Action Buttons */}
              <div className={`flex items-center space-x-1 ml-2 ${
                hoveredEmail === email.id ? 'opacity-100' : 'opacity-0'
              } transition-opacity duration-200`}>
                <button
                  onClick={(e) => handleStarToggle(email, e)}
                  className={`p-1 rounded hover:bg-gray-100 ${
                    email.isStarred ? 'text-yellow-500' : 'text-gray-400'
                  }`}
                  title={email.isStarred ? 'Remove star' : 'Add star'}
                >
                  <Star className={`h-4 w-4 ${email.isStarred ? 'fill-current' : ''}`} />
                </button>
                
                <button
                  onClick={(e) => handleMarkAsRead(email, e)}
                  className="p-1 rounded hover:bg-gray-100 text-gray-400"
                  title={email.isRead ? 'Mark as unread' : 'Mark as read'}
                >
                  {email.isRead ? (
                    <Mail className="h-4 w-4" />
                  ) : (
                    <MailOpen className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-4">
          <div className="text-sm text-gray-700">
            Page {currentPage} of {totalPages}
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={() => onPageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            
            <div className="flex items-center space-x-1">
              {[...Array(Math.min(5, totalPages))].map((_, i) => {
                const page = i + 1;
                return (
                  <button
                    key={page}
                    onClick={() => onPageChange(page)}
                    className={`px-3 py-1 text-sm rounded-md ${
                      currentPage === page
                        ? 'bg-primary-600 text-white'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    {page}
                  </button>
                );
              })}
            </div>
            
            <button
              onClick={() => onPageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
