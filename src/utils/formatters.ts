import type {
  ActivityCategory,
  ArticleCategory,
  EventFormat,
  FaqCategory,
  NewsCategory,
  PartnerCategory,
  ProjectCategory,
  ProjectStatus,
  ReportStatus,
} from '@/types';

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
    bg: 'bg-[#d49a42]/20',
    text: 'text-[#d49a42]',
    border: 'border-[#d49a42]/40',
  },
  verified: {
    label: 'Verified Observation',
    bg: 'bg-[#4b9eb4]/20',
    text: 'text-[#6ac3da]',
    border: 'border-[#4b9eb4]/40',
  },
  in_progress: {
    label: 'Action In Progress',
    bg: 'bg-[var(--brand-green-soft)]',
    text: 'text-[var(--brand-green-ink)]',
    border: 'border-[var(--brand-green)]/40',
  },
  resolved: {
    label: 'Resolved',
    bg: 'bg-[var(--brand-green)]',
    text: 'text-[#031508]',
    border: 'border-[var(--brand-green)]',
  },
  rejected: {
    label: 'Rejected',
    bg: 'bg-[#e57368]/15',
    text: 'text-[#e57368]',
    border: 'border-[#e57368]/35',
  },
};

export const ACTIVITY_CATEGORY_LABELS: Record<ActivityCategory, string> = {
  cleanup_drive: 'Cleanup',
  lake_restoration: 'Lake Restoration',
  waste_workshop: 'Workshop',
  tree_awareness: 'Tree & Watershed',
  seminar: 'Seminar',
  awareness_campaign: 'Awareness Campaign',
  water_conservation: 'Water Conservation',
  waste_segregation: 'Waste Segregation',
  community_activity: 'Community Activity',
};

export const EVENT_FORMAT_LABELS: Record<EventFormat, string> = {
  in_person: 'In-Person Field Event',
  online: 'Online Session',
  hybrid: 'Hybrid (Field + Stream)',
};

export const ARTICLE_CATEGORY_LABELS: Record<ArticleCategory, string> = {
  water_conservation: 'Water Conservation',
  waste_segregation: 'Waste Segregation',
  plastic_reduction: 'Plastic Reduction',
  recycling: 'Recycling & Composting',
};

export const PROJECT_CATEGORY_LABELS: Record<ProjectCategory, string> = {
  lake_restoration: 'Lake Restoration Awareness',
  river_cleanup: 'River Cleanup',
  plastic_reduction: 'Plastic Reduction',
  waste_segregation: 'Waste Segregation Campaigns',
  community_composting: 'Community Composting',
  water_conservation: 'Water Conservation',
  environmental_education: 'Environmental Education',
};

export const PROJECT_STATUS_META: Record<
  ProjectStatus,
  { label: string; badgeClass: string }
> = {
  planned: {
    label: 'Planned',
    badgeClass: 'bg-[#72adfb]/15 text-[#72adfb] border-[#72adfb]/35',
  },
  ongoing: {
    label: 'Ongoing',
    badgeClass: 'bg-[#d49a42]/20 text-[#d49a42] border-[#d49a42]/40',
  },
  completed: {
    label: 'Completed',
    badgeClass: 'bg-[var(--brand-green-soft)] text-[var(--brand-green-ink)] border-[var(--brand-green)]/40',
  },
};

export const PARTNER_CATEGORY_LABELS: Record<PartnerCategory, string> = {
  educational_institution: 'Educational Institutions',
  nss_unit: 'NSS Units',
  environmental_ngo: 'Environmental NGOs',
  recycling_organization: 'Recycling Organizations',
  community_group: 'Community Groups',
  government_municipal: 'Government & Municipal Bodies',
};

export const NEWS_CATEGORY_LABELS: Record<NewsCategory, string> = {
  environmental_news: 'Environmental News',
  cleanup_stories: 'Community Cleanup Stories',
  project_updates: 'Project Updates',
  educational_articles: 'Educational Articles',
  water_protection_tips: 'Water Protection Tips',
  waste_management_guides: 'Waste Management Guides',
};

export const FAQ_CATEGORY_LABELS: Record<FaqCategory, string> = {
  general: 'General',
  water_pollution: 'Water Pollution',
  waste_management: 'Waste Management',
  reporting_issues: 'Reporting Issues',
  user_accounts: 'User Accounts',
  volunteers: 'Volunteers',
  privacy: 'Privacy & Data',
};
