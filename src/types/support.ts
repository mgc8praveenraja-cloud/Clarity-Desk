export type WorkspaceTab = 'chat' | 'faqs' | 'company' | 'tickets';

export interface CompanyProfile {
  id: string;
  name: string;
  tagline: string;
  industry: string;
  overview: string;
  supportHours: string;
  supportEmail: string;
  supportPhone: string;
  website: string;
  returnPolicy: string;
  shippingOrServicePolicy: string;
  brandTone: string;
  welcomeMessage: string;
}

export interface FaqItem {
  id: string;
  category: string;
  question: string;
  answer: string;
  active: boolean;
  updatedAt: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  citedFaqIds?: string[];
  needsEscalation?: boolean;
  suggestedFollowUps?: string[];
  feedback?: 'helpful' | 'unhelpful' | null;
  error?: string;
}

export interface SupportTicket {
  id: string;
  customerName: string;
  customerEmail: string;
  subject: string;
  details: string;
  status: 'Open' | 'In Review' | 'Resolved';
  createdAt: string;
  relatedQuestion?: string;
}

export interface CompanyPreset {
  id: string;
  label: string;
  company: CompanyProfile;
  faqs: FaqItem[];
}
