import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type ContactStatus =
  | 'identified'
  | 'reached_out'
  | 'responded'
  | 'met'
  | 'introduced'
  | 'offer'
  | 'closed';

export type Warmth = 'cold' | 'warm' | 'hot';

export type EmailType =
  | 'outreach'
  | 'follow_up'
  | 'thank_you'
  | 'reconnect'
  | 'intro_request';

export type Tone = 'professional' | 'casual' | 'enthusiastic' | 'concise';

export interface Firm {
  id: string;
  user_id: string;
  name: string;
  industry: string;
  website: string;
  notes: string;
  target_roles: string[];
  created_at: string;
  updated_at: string;
}

export interface Contact {
  id: string;
  user_id: string;
  firm_id: string | null;
  name: string;
  title: string;
  email: string;
  linkedin_url: string;
  profile_text: string;
  status: ContactStatus;
  warmth: Warmth;
  urgency_score: number;
  last_contact_date: string | null;
  next_action: string;
  next_action_date: string | null;
  notes: string;
  tags: string[];
  created_at: string;
  updated_at: string;
  firm?: Firm;
}

export interface Email {
  id: string;
  user_id: string;
  contact_id: string | null;
  email_type: EmailType;
  tone: Tone;
  subject: string;
  body: string;
  context_notes: string;
  created_at: string;
  contact?: Contact;
}

export interface PrepKit {
  id: string;
  user_id: string;
  contact_id: string | null;
  firm_id: string | null;
  role_title: string;
  interview_date: string | null;
  content: PrepKitContent;
  created_at: string;
  updated_at: string;
  contact?: Contact;
  firm?: Firm;
}

export interface PrepKitContent {
  company_overview?: string;
  role_fit?: string;
  likely_questions?: string[];
  questions_to_ask?: string[];
  talking_points?: string[];
  research_notes?: string;
}

export interface DebriefNote {
  id: string;
  user_id: string;
  contact_id: string | null;
  prep_kit_id: string | null;
  what_went_well: string;
  what_to_improve: string;
  follow_up_actions: string;
  overall_rating: number;
  created_at: string;
}
