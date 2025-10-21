import { EmailMessage } from '../types/email';
import { v4 as uuidv4 } from 'uuid';

export const sampleEmails: EmailMessage[] = [
  {
    id: uuidv4(),
    messageId: 'sample-1@example.com',
    accountId: 'account_1',
    folder: 'INBOX',
    from: {
      name: 'John Smith',
      address: 'john.smith@techcorp.com'
    },
    to: [
      {
        name: 'You',
        address: 'you@company.com'
      }
    ],
    subject: 'Interested in your product - Let\'s schedule a meeting',
    body: 'Hi there! I came across your product and I\'m very interested in learning more. I would love to schedule a call to discuss how this could benefit our company. When would be a good time for you?',
    htmlBody: '<p>Hi there! I came across your product and I\'m very interested in learning more. I would love to schedule a call to discuss how this could benefit our company. When would be a good time for you?</p>',
    textBody: 'Hi there! I came across your product and I\'m very interested in learning more. I would love to schedule a call to discuss how this could benefit our company. When would be a good time for you?',
    date: new Date('2024-01-15T10:30:00Z'),
    receivedDate: new Date('2024-01-15T10:30:00Z'),
    size: 450,
    flags: [],
    attachments: [],
    threadId: 'thread-1',
    aiCategory: 'Interested',
    aiConfidence: 0.85,
    isRead: false,
    isStarred: false,
    isImportant: true,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: uuidv4(),
    messageId: 'sample-2@example.com',
    accountId: 'account_1',
    folder: 'INBOX',
    from: {
      name: 'Sarah Johnson',
      address: 'sarah.j@startup.io'
    },
    to: [
      {
        name: 'You',
        address: 'you@company.com'
      }
    ],
    subject: 'Meeting Confirmed - Tomorrow at 2 PM',
    body: 'Perfect! I\'ve confirmed our meeting for tomorrow at 2 PM. Looking forward to discussing the partnership opportunity. I\'ll send you the calendar invite shortly.',
    htmlBody: '<p>Perfect! I\'ve confirmed our meeting for tomorrow at 2 PM. Looking forward to discussing the partnership opportunity. I\'ll send you the calendar invite shortly.</p>',
    textBody: 'Perfect! I\'ve confirmed our meeting for tomorrow at 2 PM. Looking forward to discussing the partnership opportunity. I\'ll send you the calendar invite shortly.',
    date: new Date('2024-01-14T15:45:00Z'),
    receivedDate: new Date('2024-01-14T15:45:00Z'),
    size: 320,
    flags: [],
    attachments: [],
    threadId: 'thread-2',
    aiCategory: 'Meeting Booked',
    aiConfidence: 0.92,
    isRead: true,
    isStarred: true,
    isImportant: true,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: uuidv4(),
    messageId: 'sample-3@example.com',
    accountId: 'account_2',
    folder: 'INBOX',
    from: {
      name: 'Mike Wilson',
      address: 'mike.w@bigcorp.com'
    },
    to: [
      {
        name: 'You',
        address: 'you@company.com'
      }
    ],
    subject: 'Not interested at this time',
    body: 'Thanks for reaching out, but we\'re not interested in your product at this time. We\'ll keep your information on file for future reference.',
    htmlBody: '<p>Thanks for reaching out, but we\'re not interested in your product at this time. We\'ll keep your information on file for future reference.</p>',
    textBody: 'Thanks for reaching out, but we\'re not interested in your product at this time. We\'ll keep your information on file for future reference.',
    date: new Date('2024-01-13T09:15:00Z'),
    receivedDate: new Date('2024-01-13T09:15:00Z'),
    size: 280,
    flags: [],
    attachments: [],
    threadId: 'thread-3',
    aiCategory: 'Not Interested',
    aiConfidence: 0.78,
    isRead: true,
    isStarred: false,
    isImportant: false,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: uuidv4(),
    messageId: 'sample-4@example.com',
    accountId: 'account_1',
    folder: 'INBOX',
    from: {
      name: 'Newsletter Team',
      address: 'newsletter@marketing.com'
    },
    to: [
      {
        name: 'You',
        address: 'you@company.com'
      }
    ],
    subject: 'Special Offer - 50% Off Everything!',
    body: 'Don\'t miss out on our biggest sale of the year! Get 50% off everything in our store. Use code SAVE50 at checkout. Limited time offer!',
    htmlBody: '<p>Don\'t miss out on our biggest sale of the year! Get 50% off everything in our store. Use code SAVE50 at checkout. Limited time offer!</p>',
    textBody: 'Don\'t miss out on our biggest sale of the year! Get 50% off everything in our store. Use code SAVE50 at checkout. Limited time offer!',
    date: new Date('2024-01-12T08:00:00Z'),
    receivedDate: new Date('2024-01-12T08:00:00Z'),
    size: 200,
    flags: [],
    attachments: [],
    threadId: 'thread-4',
    aiCategory: 'Spam',
    aiConfidence: 0.95,
    isRead: false,
    isStarred: false,
    isImportant: false,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: uuidv4(),
    messageId: 'sample-5@example.com',
    accountId: 'account_2',
    folder: 'INBOX',
    from: {
      name: 'Alex Chen',
      address: 'alex.chen@consulting.com'
    },
    to: [
      {
        name: 'You',
        address: 'you@company.com'
      }
    ],
    subject: 'Out of Office - Back Next Week',
    body: 'I\'m currently out of the office and will be back next week. For urgent matters, please contact my assistant at assistant@consulting.com. Thanks!',
    htmlBody: '<p>I\'m currently out of the office and will be back next week. For urgent matters, please contact my assistant at assistant@consulting.com. Thanks!</p>',
    textBody: 'I\'m currently out of the office and will be back next week. For urgent matters, please contact my assistant at assistant@consulting.com. Thanks!',
    date: new Date('2024-01-11T14:20:00Z'),
    receivedDate: new Date('2024-01-11T14:20:00Z'),
    size: 180,
    flags: [],
    attachments: [],
    threadId: 'thread-5',
    aiCategory: 'Out of Office',
    aiConfidence: 0.88,
    isRead: true,
    isStarred: false,
    isImportant: false,
    createdAt: new Date(),
    updatedAt: new Date()
  }
];
