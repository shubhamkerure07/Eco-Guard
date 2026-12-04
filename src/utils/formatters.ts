import type { ActivityCategory, ArticleCategory, ReportStatus } from '@/types';

export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return dateString;
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatDateTime(dateString: string): string {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return dateString;
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function generateReferenceCode(): string {
  const year = new Date().getFullYear();
  const suffix = Math.floor(1000 + Math.random() * 9000);
  return `EG-${year}-${suffix}`;
}

export const REPORT_STATUS_META: Record<
  ReportStatus,
  { label: string; bg: string; text: string; border: string }
> = {
  pending: {
    label: 'Pending Verification',
    bg: 'bg-[#D49A42]/12',
    text: 'text-[#845714]',
    border: 'border-[#D49A42]/35',
  },
  verified: {
    label: 'Verified Observation',
    bg: 'bg-[#4B9EB4]/15',
    text: 'text-[#1E5666]',
    border: 'border-[#4B9EB4]/35',
  },
  in_progress: {
    label: 'Action In Progress',
    bg: 'bg-[#32745A]/12',
    text: 'text-[#173D32]',
    border: 'border-[#32745A]/30',
  },
  resolved: {
    label: 'Resolved',
    bg: 'bg-[#173D32]',
    text: 'text-white',
    border: 'border-[#173D32]',
  },
  rejected: {
    label: 'Rejected',
    bg: 'bg-[#A64B3C]/10',
    text: 'text-[#8C3325]',
    border: 'border-[#A64B3C]/30',
  },
};

export const ACTIVITY_CATEGORY_LABELS: Record<ActivityCategory, string> = {
  cleanup_drive: 'Cleanup Drive',
  lake_restoration: 'Lake Restoration',
  waste_workshop: 'Segregation Workshop',
  tree_awareness: 'Tree & Watershed Event',
};

export const ARTICLE_CATEGORY_LABELS: Record<ArticleCategory, string> = {
  water_conservation: 'Water Conservation',
  waste_segregation: 'Waste Segregation',
  plastic_reduction: 'Plastic Reduction',
  recycling: 'Recycling & Composting',
};
