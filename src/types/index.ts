export type UserRole = 'citizen' | 'volunteer' | 'admin';

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  role: UserRole;
  nss_unit?: string | null;
  phone?: string | null;
  ward_or_area?: string | null;
  created_at: string;
}

export type IssueType = 'water_pollution' | 'waste_dumping';

export type WaterBodyType =
  | 'River'
  | 'Lake'
  | 'Pond'
  | 'Canal'
  | 'Drainage'
  | 'Other';

export type ReportStatus =
  | 'pending'
  | 'verified'
  | 'in_progress'
  | 'resolved'
  | 'rejected';

export interface ReportImage {
  id: string;
  report_id: string;
  storage_path: string;
  public_url: string;
  file_name: string;
  mime_type: string;
  file_size_bytes: number;
  created_at: string;
}

export interface ReportStatusHistoryItem {
  id: string;
  report_id: string;
  previous_status: ReportStatus | null;
  new_status: ReportStatus;
  changed_by_name?: string | null;
  note?: string | null;
  created_at: string;
}

export interface EnvironmentalReport {
  id: string;
  reference_code: string;
  reporter_id?: string | null;
  issue_type: IssueType;
  category: string;
  water_body_type?: WaterBodyType | null;
  location_name: string;
  landmark?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  description: string;
  observed_date: string;
  contact_name?: string | null;
  contact_email?: string | null;
  contact_phone?: string | null;
  consent_given: boolean;
  status: ReportStatus;
  assigned_to?: string | null;
  rejection_reason?: string | null;
  is_public_approved: boolean;
  is_demo: boolean;
  images?: ReportImage[];
  history?: ReportStatusHistoryItem[];
  created_at: string;
  updated_at: string;
}

export type ActivityCategory =
  | 'cleanup_drive'
  | 'lake_restoration'
  | 'waste_workshop'
  | 'tree_awareness';

export type ActivityStatus = 'draft' | 'published' | 'cancelled' | 'completed';

export interface CommunityActivity {
  id: string;
  title: string;
  slug: string;
  category: ActivityCategory;
  description: string;
  event_date: string;
  location: string;
  organizer: string;
  capacity: number;
  registered_count: number;
  image_url: string;
  status: ActivityStatus;
  is_demo: boolean;
  created_at: string;
}

export interface ActivityRegistration {
  id: string;
  activity_id: string;
  user_id?: string | null;
  full_name: string;
  email: string;
  phone?: string | null;
  role_preference: string;
  status: 'registered' | 'attended' | 'cancelled';
  created_at: string;
}

export interface WasteCollectionRecord {
  id: string;
  activity_id?: string | null;
  recorded_date: string;
  location: string;
  wet_waste_kg: number;
  dry_waste_kg: number;
  plastic_waste_kg: number;
  ewaste_kg: number;
  hazardous_kg: number;
  notes?: string | null;
  is_demo: boolean;
}

export type ArticleCategory =
  | 'water_conservation'
  | 'waste_segregation'
  | 'plastic_reduction'
  | 'recycling';

export interface AwarenessArticle {
  id: string;
  slug: string;
  title: string;
  category: ArticleCategory;
  summary: string;
  content: string[];
  reading_time_minutes: number;
  author: string;
  image_url: string;
  published_at: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'new' | 'reviewed' | 'responded';
  created_at: string;
}

export type WasteStream =
  | 'wet_waste'
  | 'dry_waste'
  | 'plastic_waste'
  | 'e_waste'
  | 'hazardous_waste';

export interface WasteSegregationItem {
  id: string;
  name: string;
  stream: WasteStream;
  binColor: string;
  disposalMethod: string;
  recyclingAppropriate: 'Yes' | 'Conditional' | 'No — Specialized Handling';
  recyclingGuidance: string;
  safetyGuidance: string;
  examples: string[];
}

export interface QuizQuestion {
  id: string;
  topic: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}
