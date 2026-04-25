import type { Contact, Firm, EmailType, Tone } from './supabase';

export function emailPrompt(
  contact: Partial<Contact>,
  firm: Partial<Firm> | null,
  emailType: EmailType,
  tone: Tone,
  userContext: string
): string {
  const emailTypeLabels: Record<EmailType, string> = {
    outreach: 'cold outreach / initial networking email',
    follow_up: 'follow-up after previous contact',
    thank_you: 'thank-you note after meeting or interview',
    reconnect: 'reconnecting with a lapsed contact',
    intro_request: 'requesting an introduction to someone',
  };

  const toneGuides: Record<Tone, string> = {
    professional: 'formal, polished, and business-appropriate',
    casual: 'friendly, warm, and conversational',
    enthusiastic: 'energetic, excited, and genuinely passionate',
    concise: 'brief, direct, and respectful of their time (under 100 words)',
  };

  return `You are an expert at writing effective networking and job search emails.

Write a ${emailTypeLabels[emailType]} email.

Tone: ${toneGuides[tone]}

Recipient details:
- Name: ${contact.name || 'the recipient'}
- Title: ${contact.title || 'unknown'}
- Company: ${firm?.name || 'their company'}
- Industry: ${firm?.industry || 'unknown'}
${contact.profile_text ? `- LinkedIn/Profile notes: ${contact.profile_text}` : ''}

Additional context from the user:
${userContext || 'No additional context provided.'}

Instructions:
- Write ONLY the email (subject line then body), no preamble or explanation
- Subject line format: "Subject: [subject]"
- Keep it genuine, not generic or templated-sounding
- Reference specific details when available
- End with a clear, low-pressure call to action
- Do NOT use placeholders like [Your Name] — use "I" and sign off naturally`;
}

export function peoplefinderPrompt(
  firmName: string,
  targetRole: string,
  profileText: string
): string {
  return `You are an expert job search strategist and networking coach.

The user is targeting a role at: ${firmName}
Target role: ${targetRole}
Their profile / background: ${profileText}

Generate a structured networking strategy with:

1. **Who to target** - List 5 specific types of people/roles to reach out to at this firm (e.g. "VPs of Engineering", "Recent alumni in Product", etc.)
2. **How to find them** - For each target type, give 2-3 concrete search strategies (LinkedIn search strings, alumni networks, events, etc.)
3. **Conversation hooks** - 3 compelling reasons this person would want to talk to the user based on their background
4. **Outreach sequence** - A suggested 3-step outreach cadence with timing

Format as clean markdown with headers. Be specific and actionable, not generic.`;
}

export function parseProfilePrompt(profileText: string): string {
  return `Extract structured information from this LinkedIn profile or bio text.

Profile text:
${profileText}

Return a JSON object with these fields:
{
  "name": "full name or empty string",
  "title": "current job title or empty string",
  "company": "current company or empty string",
  "industry": "industry sector or empty string",
  "summary": "2-sentence professional summary",
  "talking_points": ["3-5 specific things to mention when reaching out"],
  "mutual_interests": ["potential shared interests or common ground"]
}

Return ONLY valid JSON, no markdown, no explanation.`;
}

export function prepKitPrompt(
  contact: Partial<Contact>,
  firm: Partial<Firm> | null,
  roleTitle: string,
  userBackground: string
): string {
  return `You are an expert interview coach helping someone prepare for a networking meeting or interview.

They are meeting with:
- Person: ${contact.name || 'unknown'}, ${contact.title || 'unknown'}
- Company: ${firm?.name || 'unknown'}
- Industry: ${firm?.industry || 'unknown'}
- Role they're targeting: ${roleTitle}
- Company notes: ${firm?.notes || 'none'}
- Contact notes: ${contact.notes || 'none'}

Their background: ${userBackground}

Generate a comprehensive prep kit as JSON with these fields:
{
  "company_overview": "3-4 sentence overview of the company, what they do, recent news/positioning",
  "role_fit": "How the user's background maps to this role/company - specific talking points",
  "likely_questions": ["8-10 questions they're likely to be asked"],
  "questions_to_ask": ["6-8 thoughtful questions to ask the interviewer"],
  "talking_points": ["5-6 key points to weave into the conversation"],
  "research_notes": "What to research before the meeting - specific things to look up"
}

Return ONLY valid JSON, no markdown wrapping, no explanation.`;
}
