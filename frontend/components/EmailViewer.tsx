'use client';

import { useState, useEffect, useRef } from 'react';
import { format } from 'date-fns';
import { 
  Star, 
  Reply, 
  Forward, 
  Trash2, 
  Archive, 
  Flag, 
  Download,
  ExternalLink,
  Bot,
  RefreshCw,
  MoreVertical
} from 'lucide-react';
import { AICategoryBadge } from './AICategoryBadge';
import { Email } from '@/lib/api';
import { apiClient } from '@/lib/api';
import toast from 'react-hot-toast';

interface EmailViewerProps {
  email: Email;
  onEmailUpdate: (emailId: string, updates: Partial<Email>) => void;
}

export function EmailViewer({ email, onEmailUpdate }: EmailViewerProps) {
  const [isGeneratingReply, setIsGeneratingReply] = useState(false);
  const [suggestedReply, setSuggestedReply] = useState<string | null>(null);
  const [showSuggestedReply, setShowSuggestedReply] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowMoreMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleStarToggle = async () => {
    await onEmailUpdate(email.id, { isStarred: !email.isStarred });
  };

  const handleMarkAsRead = async () => {
    await onEmailUpdate(email.id, { isRead: !email.isRead });
  };

  const handleMarkAsImportant = async () => {
    await onEmailUpdate(email.id, { isImportant: !email.isImportant });
  };

  const handleGenerateReply = async () => {
    setIsGeneratingReply(true);
    try {
      const context = "I am applying for a job position. If the lead is interested, share the meeting booking link: https://cal.com/example";
      const result = await apiClient.generateReply(email.id, context);
      setSuggestedReply(result.reply);
      setShowSuggestedReply(true);
      toast.success('AI reply generated successfully');
    } catch (error) {
      console.error('Failed to generate reply:', error);
      toast.error('Failed to generate AI reply');
    } finally {
      setIsGeneratingReply(false);
    }
  };

  const handleCategorize = async () => {
    try {
      const result = await apiClient.categorizeEmail(email.id);
      await onEmailUpdate(email.id, {
        aiCategory: result.category,
        aiConfidence: result.confidence
      });
      toast.success(`Email categorized as: ${result.category}`);
    } catch (error) {
      console.error('Failed to categorize email:', error);
      toast.error('Failed to categorize email');
    }
  };

  const getSenderName = () => {
    return email.from.name || email.from.address.split('@')[0];
  };

  const getRecipients = () => {
    return email.to.map(recipient => recipient.name || recipient.address).join(', ');
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return format(date, 'PPpp');
  };

  const getFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 h-full flex flex-col">
      {/* Email Header */}
      <div className="p-6 border-b border-gray-200">
        {/* Subject Line */}
        <div className="flex items-start justify-between mb-4">
          <h1 className="text-2xl font-bold text-gray-900 flex-1">
            {email.subject || 'No Subject'}
          </h1>
          <div className="flex items-center space-x-2 ml-4">
            <button
              onClick={handleStarToggle}
              className={`p-2 rounded-lg hover:bg-gray-100 ${
                email.isStarred ? 'text-yellow-500' : 'text-gray-400'
              }`}
              title={email.isStarred ? 'Remove star' : 'Add star'}
            >
              <Star className={`h-5 w-5 ${email.isStarred ? 'fill-current' : ''}`} />
            </button>
            
            <button
              onClick={handleMarkAsImportant}
              className={`p-2 rounded-lg hover:bg-gray-100 ${
                email.isImportant ? 'text-red-500' : 'text-gray-400'
              }`}
              title={email.isImportant ? 'Remove flag' : 'Add flag'}
            >
              <Flag className={`h-5 w-5 ${email.isImportant ? 'fill-current' : ''}`} />
            </button>

            {/* Three dots menu */}
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setShowMoreMenu(!showMoreMenu)}
                className="p-2 rounded-lg hover:bg-gray-100 text-gray-400"
                title="More options"
              >
                <MoreVertical className="h-5 w-5" />
              </button>
              
              {showMoreMenu && (
                <div className="absolute right-0 top-full mt-1 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-10">
                  <div className="py-1">
                    <button
                      onClick={() => {
                        handleMarkAsRead();
                        setShowMoreMenu(false);
                      }}
                      className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 flex items-center space-x-2"
                    >
                      <span>{email.isRead ? 'Mark as Unread' : 'Mark as Read'}</span>
                    </button>
                    
                    <button
                      onClick={() => setShowMoreMenu(false)}
                      className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 flex items-center space-x-2"
                    >
                      <Archive className="h-4 w-4" />
                      <span>Archive</span>
                    </button>
                    
                    <button
                      onClick={() => setShowMoreMenu(false)}
                      className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center space-x-2"
                    >
                      <Trash2 className="h-4 w-4" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sender Info */}
        <div className="mb-3">
          <div className="flex items-center space-x-3">
            <span className="text-lg font-medium text-gray-900">
              {getSenderName()}
            </span>
            <span className="text-sm text-gray-500">
              &lt;{email.from.address}&gt;
            </span>
            {email.aiCategory && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                {email.aiCategory}
              </span>
            )}
          </div>
        </div>

        {/* Recipient and Date */}
        <div className="text-sm text-gray-600 space-y-1">
          <div>To: {getRecipients()}</div>
          <div>Date: {formatDate(email.date)}</div>
          {email.cc && email.cc.length > 0 && (
            <div>CC: {email.cc.map(cc => cc.name || cc.address).join(', ')}</div>
          )}
        </div>
      </div>

      {/* AI Actions */}
      <div className="px-6 py-4">
        <div className="flex items-center space-x-3">
          <button
            onClick={handleCategorize}
            className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors flex items-center space-x-2"
          >
            <Bot className="h-4 w-4" />
            <span>Categorize</span>
          </button>
          
          <button
            onClick={handleGenerateReply}
            disabled={isGeneratingReply}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2 disabled:opacity-50"
          >
            {isGeneratingReply ? (
              <RefreshCw className="h-4 w-4 animate-spin" />
            ) : (
              <Reply className="h-4 w-4" />
            )}
            <span>AI Reply</span>
          </button>
        </div>
      </div>

      {/* Suggested Reply */}
      {showSuggestedReply && suggestedReply && (
        <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-sm font-medium text-blue-900">AI Suggested Reply</h4>
            <button
              onClick={() => setShowSuggestedReply(false)}
              className="text-blue-600 hover:text-blue-800"
            >
              ×
            </button>
          </div>
          <div className="text-sm text-blue-800 whitespace-pre-wrap">
            {suggestedReply}
          </div>
        </div>
      )}

      {/* Attachments */}
      {email.attachments.length > 0 && (
        <div className="mb-4">
          <h4 className="text-sm font-medium text-gray-900 mb-2">Attachments</h4>
          <div className="space-y-2">
            {email.attachments.map((attachment, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-2 bg-gray-50 rounded-lg"
              >
                <div className="flex items-center space-x-2">
                  <Download className="h-4 w-4 text-gray-500" />
                  <span className="text-sm text-gray-900">{attachment.filename}</span>
                  <span className="text-xs text-gray-500">
                    ({getFileSize(attachment.size)})
                  </span>
                </div>
                <button className="text-primary-600 hover:text-primary-800">
                  <ExternalLink className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Email Body */}
      <div className="px-6 pb-4">
        <div className="prose prose-sm max-w-none">
          {email.htmlBody ? (
            <div
              dangerouslySetInnerHTML={{ __html: email.htmlBody }}
              className="email-content text-gray-900 leading-relaxed"
            />
          ) : (
            <div className="whitespace-pre-wrap text-gray-900 leading-relaxed">
              {email.body}
            </div>
          )}
        </div>
      </div>

      {/* Action Buttons - Only Reply and Forward */}
      <div className="px-6 py-4 border-t border-gray-200 bg-white">
        <div className="flex items-center justify-center space-x-3">
          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2">
            <Reply className="h-4 w-4" />
            <span>Reply</span>
          </button>
          
          <button className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors flex items-center space-x-2">
            <Forward className="h-4 w-4" />
            <span>Forward</span>
          </button>
        </div>
      </div>
    </div>
  );
}
