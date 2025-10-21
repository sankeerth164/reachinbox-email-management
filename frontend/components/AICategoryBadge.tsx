'use client';

interface AICategoryBadgeProps {
  category: string;
  confidence?: number;
}

export function AICategoryBadge({ category, confidence }: AICategoryBadgeProps) {
  const getBadgeStyle = (category: string) => {
    switch (category) {
      case 'Interested':
        return 'badge badge-interested';
      case 'Meeting Booked':
        return 'badge badge-meeting-booked';
      case 'Not Interested':
        return 'badge badge-not-interested';
      case 'Spam':
        return 'badge badge-spam';
      case 'Out of Office':
        return 'badge badge-out-of-office';
      default:
        return 'badge bg-gray-100 text-gray-800';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Interested':
        return '';
      case 'Meeting Booked':
        return '';
      case 'Not Interested':
        return '';
      case 'Spam':
        return '';
      case 'Out of Office':
        return '';
      default:
        return '';
    }
  };

  return (
    <span className={getBadgeStyle(category)}>
      <span className="mr-1">{getCategoryIcon(category)}</span>
      {category}
      {confidence && (
        <span className="ml-1 text-xs opacity-75">
          ({Math.round(confidence * 100)}%)
        </span>
      )}
    </span>
  );
}
