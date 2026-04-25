import type { Contact } from './supabase';

export function calculateUrgencyScore(contact: Partial<Contact>): number {
  let score = 0;

  // Warmth weight
  if (contact.warmth === 'hot') score += 40;
  else if (contact.warmth === 'warm') score += 20;

  // Days since last contact
  if (contact.last_contact_date) {
    const daysSince = Math.floor(
      (Date.now() - new Date(contact.last_contact_date).getTime()) / (1000 * 60 * 60 * 24)
    );
    if (daysSince > 14) score += 30;
    else if (daysSince > 7) score += 15;
  } else {
    score += 20; // never contacted
  }

  // Next action overdue
  if (contact.next_action_date) {
    const overdue = Date.now() - new Date(contact.next_action_date).getTime();
    if (overdue > 0) score += 30;
  }

  // Status weight — closer to offer = higher urgency
  const statusWeights: Record<string, number> = {
    identified: 0,
    reached_out: 5,
    responded: 10,
    met: 15,
    introduced: 20,
    offer: 25,
    closed: 0,
  };
  score += statusWeights[contact.status ?? 'identified'] ?? 0;

  return Math.min(score, 100);
}

export function urgencyLabel(score: number): string {
  if (score >= 70) return 'High';
  if (score >= 35) return 'Medium';
  return 'Low';
}

export function urgencyColor(score: number): string {
  if (score >= 70) return 'text-red-600';
  if (score >= 35) return 'text-amber-500';
  return 'text-emerald-500';
}

export function urgencyBg(score: number): string {
  if (score >= 70) return 'bg-red-50 border-red-200';
  if (score >= 35) return 'bg-amber-50 border-amber-200';
  return 'bg-emerald-50 border-emerald-200';
}
