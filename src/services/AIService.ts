import OpenAI from 'openai';
import Anthropic from '@anthropic-ai/sdk';
import { EmailMessage, AICategory } from '../types/email';
import { logger } from '../utils/logger';

export interface AICategorizationResult {
  category: AICategory;
  confidence: number;
  reasoning?: string;
}

export interface AISuggestedReply {
  reply: string;
  confidence: number;
  reasoning?: string;
}

export class AIService {
  private openai: OpenAI;
  private anthropic: Anthropic;
  private useOpenAI: boolean;

  constructor() {
    // Initialize with placeholder API keys to prevent errors
    const openaiKey = process.env.OPENAI_API_KEY || 'placeholder-key';
    const anthropicKey = process.env.ANTHROPIC_API_KEY || 'placeholder-key';
    
    this.openai = new OpenAI({
      apiKey: openaiKey
    });
    
    this.anthropic = new Anthropic({
      apiKey: anthropicKey
    });

    this.useOpenAI = !!process.env.OPENAI_API_KEY;
  }

  async categorizeEmail(email: EmailMessage): Promise<AICategorizationResult> {
    try {
      // Check if API keys are properly configured
      if (!process.env.OPENAI_API_KEY && !process.env.ANTHROPIC_API_KEY) {
        logger.warn('No AI API keys configured, using mock categorization');
        return this.getMockCategorization(email);
      }

      const prompt = this.buildCategorizationPrompt(email);
      
      if (this.useOpenAI) {
        return await this.categorizeWithOpenAI(prompt);
      } else {
        return await this.categorizeWithAnthropic(prompt);
      }
    } catch (error) {
      logger.error('AI categorization failed:', error);
      // Return default category on error
      return {
        category: 'Not Interested',
        confidence: 0.1,
        reasoning: 'Error occurred during categorization'
      };
    }
  }

  private getMockCategorization(email: EmailMessage): AICategorizationResult {
    // Simple mock categorization based on email content
    const subject = email.subject.toLowerCase();
    const body = email.body.toLowerCase();
    
    if (subject.includes('meeting') || subject.includes('call') || subject.includes('schedule')) {
      return { category: 'Meeting Booked', confidence: 0.8, reasoning: 'Mock: Contains meeting-related keywords' };
    }
    
    if (subject.includes('interested') || body.includes('interested') || body.includes('more info')) {
      return { category: 'Interested', confidence: 0.7, reasoning: 'Mock: Shows interest indicators' };
    }
    
    if (subject.includes('unsubscribe') || subject.includes('promotion') || subject.includes('sale')) {
      return { category: 'Spam', confidence: 0.9, reasoning: 'Mock: Contains spam indicators' };
    }
    
    if (subject.includes('out of office') || subject.includes('vacation') || subject.includes('away')) {
      return { category: 'Out of Office', confidence: 0.8, reasoning: 'Mock: Contains out-of-office indicators' };
    }
    
    return { category: 'Not Interested', confidence: 0.5, reasoning: 'Mock: Default categorization' };
  }

  private buildCategorizationPrompt(email: EmailMessage): string {
    return `
You are an AI assistant that categorizes emails for a business outreach system. 
Analyze the following email and categorize it into one of these categories:

1. "Interested" - The sender shows genuine interest in the product/service, asks questions, requests more information, or wants to schedule a meeting
2. "Meeting Booked" - The sender has already scheduled or confirmed a meeting
3. "Not Interested" - The sender explicitly declines, says no, or shows no interest
4. "Spam" - Promotional emails, newsletters, or irrelevant content
5. "Out of Office" - Automated out-of-office replies or vacation messages

Email Details:
From: ${email.from.name} <${email.from.address}>
Subject: ${email.subject}
Body: ${email.body.substring(0, 2000)}...

Please respond with a JSON object containing:
{
  "category": "one of the five categories above",
  "confidence": 0.0-1.0,
  "reasoning": "brief explanation of your decision"
}

Focus on the sender's intent and level of engagement. Be conservative with "Interested" - only mark as interested if there's clear engagement or interest shown.
`;
  }

  private async categorizeWithOpenAI(prompt: string): Promise<AICategorizationResult> {
    const response = await this.openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: 'You are an expert email categorization assistant. Always respond with valid JSON.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.1,
      max_tokens: 500
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error('No response from OpenAI');
    }

    try {
      const result = JSON.parse(content);
      return {
        category: result.category as AICategory,
        confidence: Math.max(0, Math.min(1, result.confidence || 0.5)),
        reasoning: result.reasoning
      };
    } catch (error) {
      logger.error('Failed to parse OpenAI response:', error);
      throw new Error('Invalid response format from OpenAI');
    }
  }

  private async categorizeWithAnthropic(prompt: string): Promise<AICategorizationResult> {
    const response = await this.anthropic.messages.create({
      model: 'claude-3-sonnet-20240229',
      max_tokens: 500,
      temperature: 0.1,
      messages: [
        {
          role: 'user',
          content: prompt
        }
      ]
    });

    const content = response.content[0];
    if (content.type !== 'text') {
      throw new Error('Unexpected response type from Anthropic');
    }

    try {
      const result = JSON.parse(content.text);
      return {
        category: result.category as AICategory,
        confidence: Math.max(0, Math.min(1, result.confidence || 0.5)),
        reasoning: result.reasoning
      };
    } catch (error) {
      logger.error('Failed to parse Anthropic response:', error);
      throw new Error('Invalid response format from Anthropic');
    }
  }

  async generateSuggestedReply(email: EmailMessage, context: string): Promise<AISuggestedReply> {
    try {
      // Check if API keys are properly configured
      if (!process.env.OPENAI_API_KEY && !process.env.ANTHROPIC_API_KEY) {
        logger.warn('No AI API keys configured, using mock reply generation');
        return this.getMockReply(email, context);
      }

      const prompt = this.buildReplyPrompt(email, context);
      
      if (this.useOpenAI) {
        return await this.generateReplyWithOpenAI(prompt);
      } else {
        return await this.generateReplyWithAnthropic(prompt);
      }
    } catch (error) {
      logger.error('AI reply generation failed:', error);
      return {
        reply: 'Thank you for your email. I will get back to you soon.',
        confidence: 0.1,
        reasoning: 'Error occurred during reply generation'
      };
    }
  }

  private getMockReply(email: EmailMessage, context: string): AISuggestedReply {
    // Simple mock reply generation
    const subject = email.subject.toLowerCase();
    
    if (subject.includes('meeting') || subject.includes('call')) {
      return {
        reply: `Thank you for your email regarding "${email.subject}". I would be happy to schedule a meeting. You can book a convenient time at: https://cal.com/example`,
        confidence: 0.8,
        reasoning: 'Mock: Meeting-related reply with booking link'
      };
    }
    
    if (subject.includes('interested') || email.body.toLowerCase().includes('interested')) {
      return {
        reply: `Thank you for your interest! I'm excited to discuss this further. Please let me know your availability for a call, or you can book directly at: https://cal.com/example`,
        confidence: 0.7,
        reasoning: 'Mock: Interest acknowledgment with next steps'
      };
    }
    
    return {
      reply: `Thank you for your email regarding "${email.subject}". I appreciate you reaching out and will review your message carefully. I'll get back to you with a detailed response soon.`,
      confidence: 0.6,
      reasoning: 'Mock: Generic professional response'
    };
  }

  private buildReplyPrompt(email: EmailMessage, context: string): string {
    return `
You are an AI assistant that generates professional email replies for business outreach.

Context about the product/service:
${context}

Original Email:
From: ${email.from.name} <${email.from.address}>
Subject: ${email.subject}
Body: ${email.body}

Generate a professional, personalized reply that:
1. Acknowledges the sender's message
2. Addresses any questions or concerns they raised
3. Maintains a professional tone
4. Includes relevant information from the context
5. Encourages further engagement if appropriate
6. Is concise but comprehensive

Please respond with a JSON object containing:
{
  "reply": "the suggested reply text",
  "confidence": 0.0-1.0,
  "reasoning": "brief explanation of your approach"
}

Make the reply sound natural and human-like, not robotic.
`;
  }

  private async generateReplyWithOpenAI(prompt: string): Promise<AISuggestedReply> {
    const response = await this.openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: 'You are a professional email assistant. Always respond with valid JSON.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.3,
      max_tokens: 1000
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error('No response from OpenAI');
    }

    try {
      const result = JSON.parse(content);
      return {
        reply: result.reply,
        confidence: Math.max(0, Math.min(1, result.confidence || 0.5)),
        reasoning: result.reasoning
      };
    } catch (error) {
      logger.error('Failed to parse OpenAI reply response:', error);
      throw new Error('Invalid response format from OpenAI');
    }
  }

  private async generateReplyWithAnthropic(prompt: string): Promise<AISuggestedReply> {
    const response = await this.anthropic.messages.create({
      model: 'claude-3-sonnet-20240229',
      max_tokens: 1000,
      temperature: 0.3,
      messages: [
        {
          role: 'user',
          content: prompt
        }
      ]
    });

    const content = response.content[0];
    if (content.type !== 'text') {
      throw new Error('Unexpected response type from Anthropic');
    }

    try {
      const result = JSON.parse(content.text);
      return {
        reply: result.reply,
        confidence: Math.max(0, Math.min(1, result.confidence || 0.5)),
        reasoning: result.reasoning
      };
    } catch (error) {
      logger.error('Failed to parse Anthropic reply response:', error);
      throw new Error('Invalid response format from Anthropic');
    }
  }

  async analyzeEmailSentiment(email: EmailMessage): Promise<{
    sentiment: 'positive' | 'neutral' | 'negative';
    confidence: number;
    emotions: string[];
  }> {
    try {
      // Check if API keys are properly configured
      if (!process.env.OPENAI_API_KEY && !process.env.ANTHROPIC_API_KEY) {
        logger.warn('No AI API keys configured, using mock sentiment analysis');
        return this.getMockSentiment(email);
      }

      const prompt = `
Analyze the sentiment and emotions in this email:

From: ${email.from.name} <${email.from.address}>
Subject: ${email.subject}
Body: ${email.body.substring(0, 1000)}...

Respond with JSON:
{
  "sentiment": "positive|neutral|negative",
  "confidence": 0.0-1.0,
  "emotions": ["emotion1", "emotion2", ...]
}
`;

      if (this.useOpenAI) {
        const response = await this.openai.chat.completions.create({
          model: 'gpt-3.5-turbo',
          messages: [
            {
              role: 'system',
              content: 'You are a sentiment analysis expert. Always respond with valid JSON.'
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          temperature: 0.1,
          max_tokens: 200
        });

        const content = response.choices[0]?.message?.content;
        if (!content) throw new Error('No response from OpenAI');

        return JSON.parse(content);
      } else {
        const response = await this.anthropic.messages.create({
          model: 'claude-3-haiku-20240307',
          max_tokens: 200,
          temperature: 0.1,
          messages: [{ role: 'user', content: prompt }]
        });

        const content = response.content[0];
        if (content.type !== 'text') throw new Error('Unexpected response type');

        return JSON.parse(content.text);
      }
    } catch (error) {
      logger.error('Sentiment analysis failed:', error);
      return {
        sentiment: 'neutral',
        confidence: 0.1,
        emotions: []
      };
    }
  }

  private getMockSentiment(email: EmailMessage): {
    sentiment: 'positive' | 'neutral' | 'negative';
    confidence: number;
    emotions: string[];
  } {
    // Simple mock sentiment analysis
    const text = (email.subject + ' ' + email.body).toLowerCase();
    
    const positiveWords = ['thank', 'great', 'excellent', 'good', 'happy', 'pleased', 'excited'];
    const negativeWords = ['bad', 'terrible', 'angry', 'frustrated', 'disappointed', 'unhappy'];
    
    const positiveCount = positiveWords.filter(word => text.includes(word)).length;
    const negativeCount = negativeWords.filter(word => text.includes(word)).length;
    
    if (positiveCount > negativeCount) {
      return { sentiment: 'positive', confidence: 0.7, emotions: ['happy', 'satisfied'] };
    } else if (negativeCount > positiveCount) {
      return { sentiment: 'negative', confidence: 0.7, emotions: ['frustrated', 'concerned'] };
    } else {
      return { sentiment: 'neutral', confidence: 0.6, emotions: ['neutral'] };
    }
  }
}
