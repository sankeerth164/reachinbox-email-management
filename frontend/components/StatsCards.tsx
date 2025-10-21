'use client';

import { Mail, MailOpen, Star, AlertCircle, Bot, TrendingUp } from 'lucide-react';

interface StatsCardsProps {
  stats?: {
    totalEmails: number;
    byCategory: Array<{ key: string; doc_count: number }>;
    byAccount: Array<{ key: string; doc_count: number }>;
    byFolder: Array<{ key: string; doc_count: number }>;
  };
}

export function StatsCards({ stats }: StatsCardsProps) {
  if (!stats) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="card animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
            <div className="h-8 bg-gray-200 rounded w-1/2"></div>
          </div>
        ))}
      </div>
    );
  }

  const interestedCount = stats.byCategory.find(c => c.key === 'Interested')?.doc_count || 0;
  const meetingBookedCount = stats.byCategory.find(c => c.key === 'Meeting Booked')?.doc_count || 0;
  const notInterestedCount = stats.byCategory.find(c => c.key === 'Not Interested')?.doc_count || 0;
  const spamCount = stats.byCategory.find(c => c.key === 'Spam')?.doc_count || 0;
  const outOfOfficeCount = stats.byCategory.find(c => c.key === 'Out of Office')?.doc_count || 0;

  const totalCategorized = interestedCount + meetingBookedCount + notInterestedCount + spamCount + outOfOfficeCount;
  const uncategorizedCount = stats.totalEmails - totalCategorized;

  const statsData = [
    {
      title: 'Total Emails',
      value: stats.totalEmails.toLocaleString(),
      icon: Mail,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
    },
    {
      title: 'Interested',
      value: interestedCount.toLocaleString(),
      icon: TrendingUp,
      color: 'text-green-600',
      bgColor: 'bg-green-100',
    },
    {
      title: 'Meeting Booked',
      value: meetingBookedCount.toLocaleString(),
      icon: MailOpen,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
    },
    {
      title: 'AI Categorized',
      value: totalCategorized.toLocaleString(),
      icon: Bot,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {statsData.map((stat, index) => (
        <div key={index} className="card">
          <div className="flex items-center">
            <div className={`p-3 rounded-lg ${stat.bgColor}`}>
              <stat.icon className={`h-6 w-6 ${stat.color}`} />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">{stat.title}</p>
              <p className="text-2xl font-semibold text-gray-900">{stat.value}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
