/**
 * Centralized deadline and urgency utilities.
 * Shared across Discover, Applications, Dashboard, and Table views.
 */

/** Compute days until a deadline string. Returns null if no deadline. */
export function daysUntil(deadline?: string | null): number | null {
    if (!deadline) return null;
    const d = new Date(deadline);
    if (isNaN(d.getTime())) return null;
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    return Math.ceil((d.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

export type UrgencyLevel = 'expired' | 'critical' | 'urgent' | 'warning' | 'safe' | 'rolling' | 'none';

/** Get urgency level from days remaining */
export function getUrgencyLevel(days: number | null, isRolling?: boolean): UrgencyLevel {
    if (isRolling) return 'rolling';
    if (days === null) return 'none';
    if (days < 0) return 'expired';
    if (days <= 3) return 'critical';   // Red
    if (days <= 7) return 'urgent';     // Orange
    if (days <= 14) return 'warning';   // Yellow
    return 'safe';                      // Green
}

/** Urgency → Tailwind color classes */
export const urgencyColors: Record<UrgencyLevel, { text: string; bg: string; border: string; dot: string }> = {
    expired: { text: 'text-zinc-500', bg: 'bg-zinc-500/10', border: 'border-zinc-500/20', dot: 'bg-zinc-500' },
    critical: { text: 'text-red-500', bg: 'bg-red-500/10', border: 'border-red-500/20', dot: 'bg-red-500' },
    urgent: { text: 'text-orange-500', bg: 'bg-orange-500/10', border: 'border-orange-500/20', dot: 'bg-orange-500' },
    warning: { text: 'text-yellow-500', bg: 'bg-yellow-500/10', border: 'border-yellow-500/20', dot: 'bg-yellow-500' },
    safe: { text: 'text-emerald-500', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20', dot: 'bg-emerald-500' },
    rolling: { text: 'text-blue-500', bg: 'bg-blue-500/10', border: 'border-blue-500/20', dot: 'bg-blue-500' },
    none: { text: 'text-zinc-500', bg: 'bg-zinc-500/10', border: 'border-zinc-500/20', dot: 'bg-zinc-500' },
};

/** Format days left into human-readable text */
export function formatDaysLeft(days: number | null, isRolling?: boolean): string {
    if (isRolling) return 'Rolling';
    if (days === null) return 'No deadline';
    if (days < 0) return `${Math.abs(days)}d overdue`;
    if (days === 0) return 'Today!';
    if (days === 1) return '1 day left';
    return `${days}d left`;
}

/** Funding type → badge styling */
export const fundingStyles: Record<string, string> = {
    'Fully Funded': 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
    'Partial': 'bg-amber-500/15 text-amber-400 border-amber-500/30',
    'Self-Funded': 'bg-zinc-700/50 text-zinc-400 border-zinc-600',
    'Unknown': 'bg-zinc-800 text-zinc-400 border-zinc-700',
};

/** Check if an opportunity is "trending" (high save count) */
export function isTrending(savesCount: number): boolean {
    return savesCount >= 5;
}

/** Status badge styles for applications */
export const statusStyles: Record<string, { color: string; bg: string }> = {
    'Drafting': { color: 'text-zinc-400', bg: 'bg-zinc-500/20 border-zinc-500/30' },
    'Applied': { color: 'text-blue-400', bg: 'bg-blue-500/20 border-blue-500/30' },
    'Under Review': { color: 'text-amber-400', bg: 'bg-amber-500/20 border-amber-500/30' },
    'Interview': { color: 'text-purple-400', bg: 'bg-purple-500/20 border-purple-500/30' },
    'Accepted': { color: 'text-emerald-400', bg: 'bg-emerald-500/20 border-emerald-500/30' },
    'Rejected': { color: 'text-red-400', bg: 'bg-red-500/20 border-red-500/30' },
    'Withdrawn': { color: 'text-zinc-400', bg: 'bg-zinc-500/20 border-zinc-500/30' },
};

/** Priority badge styles */
export const priorityStyles: Record<string, { color: string; bg: string }> = {
    High: { color: 'text-red-400', bg: 'bg-red-500/10 border-red-500/30' },
    Medium: { color: 'text-amber-400', bg: 'bg-amber-500/10 border-amber-500/30' },
    Low: { color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/30' },
};

/** Priority sort order */
export const priorityOrder: Record<string, number> = { High: 0, Medium: 1, Low: 2 };

/** Tier checking helpers — always unlocked for personal platform */
export const PRO_TIERS = new Set(['Premium', 'Elite', 'Pro', 'Admin', 'Standard', 'Free']);
export const PREMIUM_TIERS = new Set(['Elite', 'Premium', 'Admin', 'Standard', 'Free']);

export function isProTier(tier: string): boolean {
    return true; // All features unlocked for personal platform
}

export function isPremiumTier(tier: string): boolean {
    return true; // All features unlocked for personal platform
}

/** Check if an application is priority */
export function isPriority(priority?: string | null): boolean {
    return priority === 'High';
}
