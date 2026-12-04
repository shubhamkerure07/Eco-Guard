import {
  DEMO_ACTIVITIES,
  DEMO_PROFILES,
  DEMO_REPORTS,
  DEMO_WASTE_RECORDS,
} from '@/data/demoData';
import { AWARENESS_ARTICLES } from '@/data/educationalData';
import {
  DEMO_FAQS,
  DEMO_NEWS,
  DEMO_PARTNERS,
  DEMO_PROJECTS,
} from '@/data/milestone2DemoData';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import type {
  ActivityCategory,
  ActivityRegistration,
  ActivityStatus,
  AwarenessArticle,
  CommunityActivity,
  CommunityProject,
  ContactMessage,
  EnvironmentalReport,
  EventFormat,
  FaqCategory,
  FaqItem,
  IssueType,
  NewsArticle,
  NewsCategory,
  NewsStatus,
  PartnerCategory,
  PartnerEntry,
  PartnershipInquiry,
  Profile,
  ProjectCategory,
  ProjectStatus,
  ReportStatus,
  UserRole,
  WasteCollectionRecord,
  WaterBodyType,
} from '@/types';
import { fileToDataUrl, validateEvidenceFile } from '@/utils/fileValidation';
import { generateReferenceCode } from '@/utils/formatters';

const STORAGE_KEYS = {
  reports: 'ecoguard_demo_v1_reports',
  activities: 'ecoguard_demo_v1_activities',
  registrations: 'ecoguard_demo_v1_registrations',
  waste: 'ecoguard_demo_v1_waste',
  contacts: 'ecoguard_demo_v1_contacts',
  profiles: 'ecoguard_demo_v1_profiles',
  projects: 'ecoguard_demo_v2_projects',
  partners: 'ecoguard_demo_v2_partners',
  inquiries: 'ecoguard_demo_v2_inquiries',
  news: 'ecoguard_demo_v2_news',
  faqs: 'ecoguard_demo_v2_faqs',
};

function readStore<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStore<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
}

export interface CreateReportInput {
  issue_type: IssueType;
  category: string;
  water_body_type?: WaterBodyType | null;
  location_name: string;
  landmark?: string;
  latitude?: number | null;
  longitude?: number | null;
  description: string;
  observed_date: string;
  contact_name?: string;
  contact_email?: string;
  contact_phone?: string;
  consent_given: boolean;
  reporter_id?: string | null;
  evidence_file?: File | null;
}

export interface UpdateReportStatusInput {
  reportId: string;
  newStatus: ReportStatus;
  assignedTo?: string;
  rejectionReason?: string;
  note?: string;
  actorId?: string | null;
  actorName: string;
}

export interface CreateActivityInput {
  title: string;
  category: ActivityCategory;
  event_format?: EventFormat;
  description: string;
  past_summary?: string;
  event_date: string;
  location: string;
  organizer: string;
  capacity: number;
  image_url?: string;
  status?: ActivityStatus;
}

export interface RegisterActivityInput {
  activity_id: string;
  user_id?: string | null;
  full_name: string;
  email: string;
  phone?: string;
  role_preference?: string;
}

export interface SubmitContactInput {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export interface SaveProjectInput {
  title: string;
  category: ProjectCategory;
  status: ProjectStatus;
  description: string;
  location: string;
  timeline: string;
  organizer: string;
  objectives: string[];
  progress_percent: number;
  progress_summary: string;
  participation_info: string;
  image_url?: string;
  before_image_url?: string | null;
  before_caption?: string | null;
  after_image_url?: string | null;
  after_caption?: string | null;
}

export interface SubmitPartnershipInquiryInput {
  organization_name: string;
  contact_person: string;
  email: string;
  organization_type: PartnerCategory;
  proposed_collaboration: string;
  message: string;
}

export interface SaveNewsInput {
  title: string;
  category: NewsCategory;
  summary: string;
  content: string[];
  author: string;
  image_url?: string;
  is_featured?: boolean;
  status?: NewsStatus;
  published_at?: string;
}

export interface SaveFaqInput {
  category: FaqCategory;
  question: string;
  answer: string;
  related_path?: string;
  related_label?: string;
  sort_order?: number;
  is_published?: boolean;
}

export const dataService = {
  isLiveBackend(): boolean {
    return isSupabaseConfigured && supabase !== null;
  },

  resetDemoData(): void {
    Object.values(STORAGE_KEYS).forEach((key) => localStorage.removeItem(key));
  },

  // --- REPORTS ---
  async listPublicReports(): Promise<EnvironmentalReport[]> {
    if (this.isLiveBackend() && supabase) {
      const { data, error } = await supabase
        .from('public_reports')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw new Error(error.message);
      return (data ?? []).map((row) => ({
        ...row,
        consent_given: true,
        is_public_approved: true,
        images: [],
        history: [],
      })) as EnvironmentalReport[];
    }
    const reports = readStore<EnvironmentalReport[]>(STORAGE_KEYS.reports, DEMO_REPORTS);
    return reports.filter((r) => r.is_public_approved && r.status !== 'rejected');
  },

  async listAllReportsForAdmin(): Promise<EnvironmentalReport[]> {
    if (this.isLiveBackend() && supabase) {
      const { data, error } = await supabase
        .from('reports')
        .select(`
          *,
          images:report_images(*),
          history:report_status_history(*)
        `)
        .order('created_at', { ascending: false });
      if (error) throw new Error(error.message);
      return (data ?? []) as EnvironmentalReport[];
    }
    return readStore<EnvironmentalReport[]>(STORAGE_KEYS.reports, DEMO_REPORTS);
  },

  async findReportByReference(referenceCode: string): Promise<EnvironmentalReport | null> {
    const normalized = referenceCode.trim().toUpperCase();
    if (!normalized) return null;

    if (this.isLiveBackend() && supabase) {
      const { data, error } = await supabase
        .from('reports')
        .select(`
          *,
          images:report_images(*),
          history:report_status_history(*)
        `)
        .eq('reference_code', normalized)
        .maybeSingle();
      if (error) throw new Error(error.message);
      return data as EnvironmentalReport | null;
    }

    const reports = readStore<EnvironmentalReport[]>(STORAGE_KEYS.reports, DEMO_REPORTS);
    return reports.find((r) => r.reference_code.toUpperCase() === normalized) ?? null;
  },

  async listUserReports(userId: string): Promise<EnvironmentalReport[]> {
    if (this.isLiveBackend() && supabase) {
      const { data, error } = await supabase
        .from('reports')
        .select(`
          *,
          images:report_images(*),
          history:report_status_history(*)
        `)
        .eq('reporter_id', userId)
        .order('created_at', { ascending: false });
      if (error) throw new Error(error.message);
      return (data ?? []) as EnvironmentalReport[];
    }

    const reports = readStore<EnvironmentalReport[]>(STORAGE_KEYS.reports, DEMO_REPORTS);
    return reports.filter((r) => r.reporter_id === userId);
  },

  async createReport(input: CreateReportInput): Promise<EnvironmentalReport> {
    if (input.evidence_file) {
      const check = validateEvidenceFile(input.evidence_file);
      if (!check.valid) {
        throw new Error(check.error);
      }
    }

    const referenceCode = generateReferenceCode();
    const now = new Date().toISOString();

    if (this.isLiveBackend() && supabase) {
      const { data: inserted, error: insertError } = await supabase
        .from('reports')
        .insert({
          reference_code: referenceCode,
          reporter_id: input.reporter_id ?? null,
          issue_type: input.issue_type,
          category: input.category,
          water_body_type: input.water_body_type ?? null,
          location_name: input.location_name,
          landmark: input.landmark || null,
          latitude: input.latitude ?? null,
          longitude: input.longitude ?? null,
          description: input.description,
          observed_date: input.observed_date,
          contact_name: input.contact_name || null,
          contact_email: input.contact_email || null,
          contact_phone: input.contact_phone || null,
          consent_given: input.consent_given,
          status: 'pending',
          is_public_approved: false,
          is_demo: false,
        })
        .select()
        .single();

      if (insertError) throw new Error(insertError.message);

      if (input.evidence_file) {
        const ext = input.evidence_file.name.split('.').pop()?.toLowerCase() || 'jpg';
        const storagePath = `${inserted.id}/${Date.now()}.${ext}`;
        const { error: uploadError } = await supabase.storage
          .from('report-evidence')
          .upload(storagePath, input.evidence_file, {
            contentType: input.evidence_file.type,
            upsert: false,
          });
        if (uploadError) {
          throw new Error(`Report saved (${referenceCode}), but image upload failed: ${uploadError.message}`);
        }
        await supabase.from('report_images').insert({
          report_id: inserted.id,
          storage_path: storagePath,
          file_name: input.evidence_file.name,
          mime_type: input.evidence_file.type,
          file_size_bytes: input.evidence_file.size,
          uploaded_by: input.reporter_id ?? null,
        });
      }

      return inserted as EnvironmentalReport;
    }

    const reports = readStore<EnvironmentalReport[]>(STORAGE_KEYS.reports, DEMO_REPORTS);
    const id = `rep-${Date.now()}`;
    const images = [];

    if (input.evidence_file) {
      const dataUrl = await fileToDataUrl(input.evidence_file);
      images.push({
        id: `img-${Date.now()}`,
        report_id: id,
        storage_path: `demo/${input.evidence_file.name}`,
        public_url: dataUrl,
        file_name: input.evidence_file.name,
        mime_type: input.evidence_file.type,
        file_size_bytes: input.evidence_file.size,
        created_at: now,
      });
    }

    const created: EnvironmentalReport = {
      id,
      reference_code: referenceCode,
      reporter_id: input.reporter_id ?? null,
      issue_type: input.issue_type,
      category: input.category,
      water_body_type: input.water_body_type ?? null,
      location_name: input.location_name,
      landmark: input.landmark ?? null,
      latitude: input.latitude ?? null,
      longitude: input.longitude ?? null,
      description: input.description,
      observed_date: input.observed_date,
      contact_name: input.contact_name ?? null,
      contact_email: input.contact_email ?? null,
      contact_phone: input.contact_phone ?? null,
      consent_given: input.consent_given,
      status: 'pending',
      is_public_approved: true,
      is_demo: true,
      images,
      history: [
        {
          id: `hist-${Date.now()}`,
          report_id: id,
          previous_status: null,
          new_status: 'pending',
          changed_by_name: 'System Intake',
          note: 'Observation logged in Demonstration Mode; awaiting coordinator verification.',
          created_at: now,
        },
      ],
      created_at: now,
      updated_at: now,
    };

    writeStore(STORAGE_KEYS.reports, [created, ...reports]);
    return created;
  },

  async updateReportStatus(input: UpdateReportStatusInput): Promise<EnvironmentalReport> {
    if (input.newStatus === 'rejected' && !input.rejectionReason?.trim()) {
      throw new Error('A documented reason is required when rejecting a report.');
    }

    const now = new Date().toISOString();

    if (this.isLiveBackend() && supabase) {
      const { data: current, error: fetchError } = await supabase
        .from('reports')
        .select('status')
        .eq('id', input.reportId)
        .single();
      if (fetchError) throw new Error(fetchError.message);

      const isApproved = input.newStatus !== 'rejected';

      const { data: updated, error: updateError } = await supabase
        .from('reports')
        .update({
          status: input.newStatus,
          assigned_to: input.assignedTo ?? null,
          rejection_reason: input.newStatus === 'rejected' ? input.rejectionReason ?? null : null,
          is_public_approved: isApproved,
        })
        .eq('id', input.reportId)
        .select()
        .single();
      if (updateError) throw new Error(updateError.message);

      await supabase.from('report_status_history').insert({
        report_id: input.reportId,
        previous_status: current.status,
        new_status: input.newStatus,
        changed_by: input.actorId ?? null,
        note: input.note || input.rejectionReason || `Status updated to ${input.newStatus}`,
      });

      return updated as EnvironmentalReport;
    }

    const reports = readStore<EnvironmentalReport[]>(STORAGE_KEYS.reports, DEMO_REPORTS);
    const idx = reports.findIndex((r) => r.id === input.reportId);
    if (idx === -1) throw new Error('Report record not found.');

    const existing = reports[idx];
    const updated: EnvironmentalReport = {
      ...existing,
      status: input.newStatus,
      assigned_to: input.assignedTo !== undefined ? input.assignedTo : existing.assigned_to,
      rejection_reason:
        input.newStatus === 'rejected' ? input.rejectionReason ?? 'Rejected by moderator' : null,
      is_public_approved: input.newStatus !== 'rejected',
      updated_at: now,
      history: [
        ...(existing.history ?? []),
        {
          id: `hist-${Date.now()}`,
          report_id: existing.id,
          previous_status: existing.status,
          new_status: input.newStatus,
          changed_by_name: input.actorName,
          note:
            input.note?.trim() ||
            input.rejectionReason?.trim() ||
            `Status transitioned from ${existing.status} to ${input.newStatus}.`,
          created_at: now,
        },
      ],
    };

    const next = [...reports];
    next[idx] = updated;
    writeStore(STORAGE_KEYS.reports, next);
    return updated;
  },

  // --- ACTIVITIES & EVENTS ---
  async listActivities(includeAllForAdmin = false): Promise<CommunityActivity[]> {
    if (this.isLiveBackend() && supabase) {
      let query = supabase
        .from('activities')
        .select('*')
        .order('event_date', { ascending: true });
      if (!includeAllForAdmin) {
        query = query.in('status', ['published', 'completed']);
      }
      const { data, error } = await query;
      if (error) throw new Error(error.message);
      return (data ?? []).map((item) => ({
        ...item,
        event_format: item.event_format ?? 'in_person',
        registered_count: item.registered_count ?? 0,
        image_url: item.image_url || '/images/lake-restoration.jpg',
      })) as CommunityActivity[];
    }

    const activities = readStore<CommunityActivity[]>(STORAGE_KEYS.activities, DEMO_ACTIVITIES);
    return includeAllForAdmin
      ? activities
      : activities.filter((a) => a.status === 'published' || a.status === 'completed');
  },

  async createOrUpdateActivity(
    input: CreateActivityInput,
    existingId?: string,
  ): Promise<CommunityActivity> {
    const slugBase = input.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const now = new Date().toISOString();

    if (this.isLiveBackend() && supabase) {
      if (existingId) {
        const { data, error } = await supabase
          .from('activities')
          .update({
            title: input.title,
            category: input.category,
            event_format: input.event_format || 'in_person',
            description: input.description,
            past_summary: input.past_summary || null,
            event_date: input.event_date,
            location: input.location,
            organizer: input.organizer,
            capacity: input.capacity,
            image_url: input.image_url || '/images/lake-restoration.jpg',
            status: input.status || 'published',
          })
          .eq('id', existingId)
          .select()
          .single();
        if (error) throw new Error(error.message);
        return data as CommunityActivity;
      }

      const { data, error } = await supabase
        .from('activities')
        .insert({
          title: input.title,
          slug: `${slugBase}-${Date.now()}`,
          category: input.category,
          event_format: input.event_format || 'in_person',
          description: input.description,
          past_summary: input.past_summary || null,
          event_date: input.event_date,
          location: input.location,
          organizer: input.organizer,
          capacity: input.capacity,
          image_url: input.image_url || '/images/lake-restoration.jpg',
          status: input.status || 'published',
          is_demo: false,
        })
        .select()
        .single();
      if (error) throw new Error(error.message);
      return data as CommunityActivity;
    }

    const activities = readStore<CommunityActivity[]>(STORAGE_KEYS.activities, DEMO_ACTIVITIES);
    if (existingId) {
      const updated = activities.map((act) =>
        act.id === existingId
          ? {
              ...act,
              ...input,
              event_format: input.event_format ?? act.event_format ?? 'in_person',
              image_url: input.image_url || act.image_url,
              status: input.status || act.status,
            }
          : act,
      );
      writeStore(STORAGE_KEYS.activities, updated);
      return updated.find((a) => a.id === existingId)!;
    }

    const created: CommunityActivity = {
      id: `act-${Date.now()}`,
      title: input.title,
      slug: `${slugBase}-${Date.now()}`,
      category: input.category,
      event_format: input.event_format || 'in_person',
      description: input.description,
      past_summary: input.past_summary || null,
      event_date: input.event_date,
      location: input.location,
      organizer: input.organizer,
      capacity: input.capacity,
      registered_count: 0,
      image_url: input.image_url || '/images/lake-restoration.jpg',
      status: input.status || 'published',
      is_demo: true,
      created_at: now,
    };
    writeStore(STORAGE_KEYS.activities, [created, ...activities]);
    return created;
  },

  async setActivityStatus(activityId: string, status: ActivityStatus): Promise<void> {
    if (this.isLiveBackend() && supabase) {
      const { error } = await supabase
        .from('activities')
        .update({ status })
        .eq('id', activityId);
      if (error) throw new Error(error.message);
      return;
    }
    const activities = readStore<CommunityActivity[]>(STORAGE_KEYS.activities, DEMO_ACTIVITIES);
    writeStore(
      STORAGE_KEYS.activities,
      activities.map((a) => (a.id === activityId ? { ...a, status } : a)),
    );
  },

  async registerForActivity(input: RegisterActivityInput): Promise<ActivityRegistration> {
    const normalizedEmail = input.email.trim().toLowerCase();
    const now = new Date().toISOString();

    if (this.isLiveBackend() && supabase) {
      const { data, error } = await supabase
        .from('activity_registrations')
        .insert({
          activity_id: input.activity_id,
          user_id: input.user_id ?? null,
          full_name: input.full_name.trim(),
          email: normalizedEmail,
          phone: input.phone?.trim() || null,
          role_preference: input.role_preference || 'volunteer',
          status: 'registered',
        })
        .select()
        .single();
      if (error) {
        if (error.code === '23505') {
          throw new Error('This email is already registered for this activity.');
        }
        throw new Error(error.message);
      }
      return data as ActivityRegistration;
    }

    const registrations = readStore<ActivityRegistration[]>(STORAGE_KEYS.registrations, []);
    if (
      registrations.some(
        (r) =>
          r.activity_id === input.activity_id &&
          r.email.toLowerCase() === normalizedEmail &&
          r.status !== 'cancelled',
      )
    ) {
      throw new Error('This email address is already registered for the selected event.');
    }

    const activities = readStore<CommunityActivity[]>(STORAGE_KEYS.activities, DEMO_ACTIVITIES);
    const activity = activities.find((a) => a.id === input.activity_id);
    if (!activity) throw new Error('Event not found.');
    if (activity.registered_count >= activity.capacity) {
      throw new Error('Volunteer capacity for this event is currently full.');
    }

    const created: ActivityRegistration = {
      id: `reg-${Date.now()}`,
      activity_id: input.activity_id,
      user_id: input.user_id ?? null,
      full_name: input.full_name.trim(),
      email: normalizedEmail,
      phone: input.phone?.trim() || null,
      role_preference: input.role_preference || 'volunteer',
      status: 'registered',
      created_at: now,
    };

    writeStore(STORAGE_KEYS.registrations, [created, ...registrations]);
    writeStore(
      STORAGE_KEYS.activities,
      activities.map((a) =>
        a.id === input.activity_id
          ? { ...a, registered_count: a.registered_count + 1 }
          : a,
      ),
    );
    return created;
  },

  async listRegistrationsForActivity(activityId: string): Promise<ActivityRegistration[]> {
    if (this.isLiveBackend() && supabase) {
      const { data, error } = await supabase
        .from('activity_registrations')
        .select('*')
        .eq('activity_id', activityId)
        .order('created_at', { ascending: false });
      if (error) throw new Error(error.message);
      return (data ?? []) as ActivityRegistration[];
    }
    const registrations = readStore<ActivityRegistration[]>(STORAGE_KEYS.registrations, []);
    return registrations.filter((r) => r.activity_id === activityId);
  },

  async listUserRegistrations(userId: string, email?: string): Promise<ActivityRegistration[]> {
    if (this.isLiveBackend() && supabase) {
      const { data, error } = await supabase
        .from('activity_registrations')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });
      if (error) throw new Error(error.message);
      return (data ?? []) as ActivityRegistration[];
    }

    const registrations = readStore<ActivityRegistration[]>(STORAGE_KEYS.registrations, []);
    const lower = email?.toLowerCase();
    return registrations.filter(
      (r) => r.user_id === userId || (lower && r.email.toLowerCase() === lower),
    );
  },

  async cancelRegistration(registrationId: string): Promise<void> {
    if (this.isLiveBackend() && supabase) {
      const { error } = await supabase
        .from('activity_registrations')
        .update({ status: 'cancelled' })
        .eq('id', registrationId);
      if (error) throw new Error(error.message);
      return;
    }

    const registrations = readStore<ActivityRegistration[]>(STORAGE_KEYS.registrations, []);
    const target = registrations.find((r) => r.id === registrationId);
    if (!target || target.status === 'cancelled') return;

    writeStore(
      STORAGE_KEYS.registrations,
      registrations.map((r) => (r.id === registrationId ? { ...r, status: 'cancelled' } : r)),
    );

    const activities = readStore<CommunityActivity[]>(STORAGE_KEYS.activities, DEMO_ACTIVITIES);
    writeStore(
      STORAGE_KEYS.activities,
      activities.map((a) =>
        a.id === target.activity_id && a.registered_count > 0
          ? { ...a, registered_count: a.registered_count - 1 }
          : a,
      ),
    );
  },

  // --- WASTE & AWARENESS ---
  async listWasteRecords(): Promise<WasteCollectionRecord[]> {
    if (this.isLiveBackend() && supabase) {
      const { data, error } = await supabase
        .from('waste_records')
        .select('*')
        .order('recorded_date', { ascending: false });
      if (error) throw new Error(error.message);
      return (data ?? []) as WasteCollectionRecord[];
    }
    return readStore<WasteCollectionRecord[]>(STORAGE_KEYS.waste, DEMO_WASTE_RECORDS);
  },

  async listAwarenessArticles(): Promise<AwarenessArticle[]> {
    if (this.isLiveBackend() && supabase) {
      const { data, error } = await supabase
        .from('awareness_articles')
        .select('*')
        .eq('is_published', true)
        .order('published_at', { ascending: false });
      if (!error && data && data.length > 0) {
        return data.map((row) => ({
          ...row,
          content: typeof row.content === 'string' ? row.content.split('\n\n') : [],
          image_url: row.image_url || '/images/lake-restoration.jpg',
        })) as AwarenessArticle[];
      }
    }
    return AWARENESS_ARTICLES;
  },

  // --- PROFILES & USERS ---
  async listVolunteersAndProfiles(): Promise<Profile[]> {
    if (this.isLiveBackend() && supabase) {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw new Error(error.message);
      return (data ?? []) as Profile[];
    }
    return readStore<Profile[]>(STORAGE_KEYS.profiles, DEMO_PROFILES);
  },

  async updateOwnProfile(
    userId: string,
    updates: { full_name: string; nss_unit?: string; phone?: string; ward_or_area?: string },
  ): Promise<Profile> {
    if (this.isLiveBackend() && supabase) {
      const { data, error } = await supabase
        .from('profiles')
        .update({
          full_name: updates.full_name.trim(),
          nss_unit: updates.nss_unit?.trim() || null,
          phone: updates.phone?.trim() || null,
          ward_or_area: updates.ward_or_area?.trim() || null,
        })
        .eq('id', userId)
        .select()
        .single();
      if (error) throw new Error(error.message);
      return data as Profile;
    }

    const profiles = readStore<Profile[]>(STORAGE_KEYS.profiles, DEMO_PROFILES);
    const existing = profiles.find((p) => p.id === userId);
    const updated: Profile = {
      ...(existing ?? {
        id: userId,
        email: 'user@ecoguard.local',
        role: 'citizen',
        created_at: new Date().toISOString(),
      }),
      full_name: updates.full_name.trim(),
      nss_unit: updates.nss_unit?.trim() || null,
      phone: updates.phone?.trim() || null,
      ward_or_area: updates.ward_or_area?.trim() || null,
    };

    const next = existing
      ? profiles.map((p) => (p.id === userId ? updated : p))
      : [updated, ...profiles];
    writeStore(STORAGE_KEYS.profiles, next);
    return updated;
  },

  async updateUserRole(profileId: string, role: UserRole): Promise<void> {
    if (this.isLiveBackend() && supabase) {
      const { error } = await supabase.from('profiles').update({ role }).eq('id', profileId);
      if (error) throw new Error(error.message);
      return;
    }
    const profiles = readStore<Profile[]>(STORAGE_KEYS.profiles, DEMO_PROFILES);
    writeStore(
      STORAGE_KEYS.profiles,
      profiles.map((p) => (p.id === profileId ? { ...p, role } : p)),
    );
  },

  // --- CONTACT ---
  async submitContactMessage(input: SubmitContactInput): Promise<ContactMessage> {
    const now = new Date().toISOString();
    if (this.isLiveBackend() && supabase) {
      const { data, error } = await supabase
        .from('contact_messages')
        .insert({
          name: input.name.trim(),
          email: input.email.trim(),
          subject: input.subject.trim(),
          message: input.message.trim(),
          status: 'new',
        })
        .select()
        .single();
      if (error) throw new Error(error.message);
      return data as ContactMessage;
    }

    const existing = readStore<ContactMessage[]>(STORAGE_KEYS.contacts, []);
    const created: ContactMessage = {
      id: `msg-${Date.now()}`,
      name: input.name.trim(),
      email: input.email.trim(),
      subject: input.subject.trim(),
      message: input.message.trim(),
      status: 'new',
      created_at: now,
    };
    writeStore(STORAGE_KEYS.contacts, [created, ...existing]);
    return created;
  },

  async listContactMessages(): Promise<ContactMessage[]> {
    if (this.isLiveBackend() && supabase) {
      const { data, error } = await supabase
        .from('contact_messages')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw new Error(error.message);
      return (data ?? []) as ContactMessage[];
    }
    return readStore<ContactMessage[]>(STORAGE_KEYS.contacts, []);
  },

  // --- COMMUNITY PROJECTS ---
  async listProjects(): Promise<CommunityProject[]> {
    if (this.isLiveBackend() && supabase) {
      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw new Error(error.message);
      return (data ?? []).map((row) => ({
        ...row,
        objectives: Array.isArray(row.objectives) ? row.objectives : [],
        image_url: row.image_url || '/images/lake-restoration.jpg',
      })) as CommunityProject[];
    }
    return readStore<CommunityProject[]>(STORAGE_KEYS.projects, DEMO_PROJECTS);
  },

  async getProjectBySlug(slug: string): Promise<CommunityProject | null> {
    const list = await this.listProjects();
    return list.find((p) => p.slug === slug) ?? null;
  },

  async saveProject(input: SaveProjectInput, existingId?: string): Promise<CommunityProject> {
    const slugBase = input.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const now = new Date().toISOString();

    if (this.isLiveBackend() && supabase) {
      const payload = {
        ...input,
        image_url: input.image_url || '/images/lake-restoration.jpg',
      };
      if (existingId) {
        const { data, error } = await supabase
          .from('projects')
          .update(payload)
          .eq('id', existingId)
          .select()
          .single();
        if (error) throw new Error(error.message);
        return data as CommunityProject;
      }
      const { data, error } = await supabase
        .from('projects')
        .insert({ ...payload, slug: `${slugBase}-${Date.now()}`, is_demo: false })
        .select()
        .single();
      if (error) throw new Error(error.message);
      return data as CommunityProject;
    }

    const projects = readStore<CommunityProject[]>(STORAGE_KEYS.projects, DEMO_PROJECTS);
    if (existingId) {
      const updated = projects.map((p) =>
        p.id === existingId
          ? {
              ...p,
              ...input,
              image_url: input.image_url || p.image_url,
            }
          : p,
      );
      writeStore(STORAGE_KEYS.projects, updated);
      return updated.find((p) => p.id === existingId)!;
    }

    const created: CommunityProject = {
      id: `proj-${Date.now()}`,
      slug: `${slugBase}-${Date.now()}`,
      ...input,
      image_url: input.image_url || '/images/lake-restoration.jpg',
      is_demo: true,
      created_at: now,
    };
    writeStore(STORAGE_KEYS.projects, [created, ...projects]);
    return created;
  },

  // --- PARTNERS & INQUIRIES ---
  async listPartners(includeDeclined = false): Promise<PartnerEntry[]> {
    if (this.isLiveBackend() && supabase) {
      let q = supabase.from('partners').select('*').order('created_at', { ascending: false });
      if (!includeDeclined) {
        q = q.in('status', ['approved', 'prospective']);
      }
      const { data, error } = await q;
      if (error) throw new Error(error.message);
      return (data ?? []) as PartnerEntry[];
    }
    const list = readStore<PartnerEntry[]>(STORAGE_KEYS.partners, DEMO_PARTNERS);
    return includeDeclined ? list : list.filter((p) => p.status !== 'declined');
  },

  async submitPartnershipInquiry(
    input: SubmitPartnershipInquiryInput,
  ): Promise<PartnershipInquiry> {
    const now = new Date().toISOString();
    if (this.isLiveBackend() && supabase) {
      const { data, error } = await supabase
        .from('partnership_inquiries')
        .insert({
          ...input,
          status: 'pending',
        })
        .select()
        .single();
      if (error) throw new Error(error.message);
      return data as PartnershipInquiry;
    }

    const inquiries = readStore<PartnershipInquiry[]>(STORAGE_KEYS.inquiries, []);
    const created: PartnershipInquiry = {
      id: `inq-${Date.now()}`,
      ...input,
      status: 'pending',
      created_at: now,
    };
    writeStore(STORAGE_KEYS.inquiries, [created, ...inquiries]);
    return created;
  },

  async listPartnershipInquiries(): Promise<PartnershipInquiry[]> {
    if (this.isLiveBackend() && supabase) {
      const { data, error } = await supabase
        .from('partnership_inquiries')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw new Error(error.message);
      return (data ?? []) as PartnershipInquiry[];
    }
    return readStore<PartnershipInquiry[]>(STORAGE_KEYS.inquiries, []);
  },

  async reviewPartnershipInquiry(
    inquiryId: string,
    decision: 'approved' | 'declined',
    actorId?: string | null,
  ): Promise<void> {
    if (this.isLiveBackend() && supabase) {
      const { data: inq, error: fetchErr } = await supabase
        .from('partnership_inquiries')
        .select('*')
        .eq('id', inquiryId)
        .single();
      if (fetchErr) throw new Error(fetchErr.message);

      const { error: updErr } = await supabase
        .from('partnership_inquiries')
        .update({ status: decision, reviewed_by: actorId ?? null })
        .eq('id', inquiryId);
      if (updErr) throw new Error(updErr.message);

      if (decision === 'approved') {
        await supabase.from('partners').insert({
          name: inq.organization_name,
          category: inq.organization_type,
          description: `${inq.proposed_collaboration}. ${inq.message}`,
          location: 'Community Partner (Approved)',
          contact_reference: `${inq.contact_person} (${inq.email})`,
          status: 'approved',
          is_demo: false,
        });
      }
      return;
    }

    const inquiries = readStore<PartnershipInquiry[]>(STORAGE_KEYS.inquiries, []);
    const target = inquiries.find((i) => i.id === inquiryId);
    if (!target) throw new Error('Inquiry not found.');

    writeStore(
      STORAGE_KEYS.inquiries,
      inquiries.map((i) => (i.id === inquiryId ? { ...i, status: decision } : i)),
    );

    if (decision === 'approved') {
      const partners = readStore<PartnerEntry[]>(STORAGE_KEYS.partners, DEMO_PARTNERS);
      const added: PartnerEntry = {
        id: `part-${Date.now()}`,
        name: target.organization_name,
        category: target.organization_type,
        description: `${target.proposed_collaboration} — ${target.message}`,
        location: 'Verified Community Collaboration',
        contact_reference: target.contact_person,
        status: 'approved',
        is_demo: true,
        created_at: new Date().toISOString(),
      };
      writeStore(STORAGE_KEYS.partners, [added, ...partners]);
    }
  },

  async setPartnerStatus(partnerId: string, status: 'prospective' | 'approved' | 'declined'): Promise<void> {
    if (this.isLiveBackend() && supabase) {
      const { error } = await supabase.from('partners').update({ status }).eq('id', partnerId);
      if (error) throw new Error(error.message);
      return;
    }
    const partners = readStore<PartnerEntry[]>(STORAGE_KEYS.partners, DEMO_PARTNERS);
    writeStore(
      STORAGE_KEYS.partners,
      partners.map((p) => (p.id === partnerId ? { ...p, status } : p)),
    );
  },

  // --- NEWS & STORIES ---
  async listNewsArticles(includeAllForAdmin = false): Promise<NewsArticle[]> {
    if (this.isLiveBackend() && supabase) {
      let q = supabase.from('news_articles').select('*').order('published_at', { ascending: false });
      if (!includeAllForAdmin) {
        q = q.eq('status', 'published');
      }
      const { data, error } = await q;
      if (error) throw new Error(error.message);
      return (data ?? []).map((row) => ({
        ...row,
        content: Array.isArray(row.content) ? row.content : [],
        image_url: row.image_url || '/images/hero-watershed.jpg',
      })) as NewsArticle[];
    }
    const list = readStore<NewsArticle[]>(STORAGE_KEYS.news, DEMO_NEWS);
    return includeAllForAdmin ? list : list.filter((n) => n.status === 'published');
  },

  async getNewsBySlug(slug: string): Promise<NewsArticle | null> {
    const list = await this.listNewsArticles(true);
    return list.find((n) => n.slug === slug) ?? null;
  },

  async saveNewsArticle(input: SaveNewsInput, existingId?: string): Promise<NewsArticle> {
    const slugBase = input.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const pubDate = input.published_at || new Date().toISOString().slice(0, 10);

    if (this.isLiveBackend() && supabase) {
      const payload = {
        ...input,
        image_url: input.image_url || '/images/hero-watershed.jpg',
        is_featured: input.is_featured ?? false,
        status: input.status ?? 'published',
        published_at: pubDate,
      };
      if (existingId) {
        const { data, error } = await supabase
          .from('news_articles')
          .update(payload)
          .eq('id', existingId)
          .select()
          .single();
        if (error) throw new Error(error.message);
        return data as NewsArticle;
      }
      const { data, error } = await supabase
        .from('news_articles')
        .insert({ ...payload, slug: `${slugBase}-${Date.now()}`, is_demo: false })
        .select()
        .single();
      if (error) throw new Error(error.message);
      return data as NewsArticle;
    }

    const news = readStore<NewsArticle[]>(STORAGE_KEYS.news, DEMO_NEWS);
    if (existingId) {
      const updated = news.map((n) =>
        n.id === existingId
          ? {
              ...n,
              ...input,
              image_url: input.image_url || n.image_url,
              status: input.status ?? n.status,
              is_featured: input.is_featured ?? n.is_featured,
              published_at: pubDate,
            }
          : n,
      );
      writeStore(STORAGE_KEYS.news, updated);
      return updated.find((n) => n.id === existingId)!;
    }

    const created: NewsArticle = {
      id: `news-${Date.now()}`,
      slug: `${slugBase}-${Date.now()}`,
      title: input.title,
      category: input.category,
      summary: input.summary,
      content: input.content,
      author: input.author,
      image_url: input.image_url || '/images/hero-watershed.jpg',
      is_featured: input.is_featured ?? false,
      status: input.status ?? 'published',
      is_demo: true,
      published_at: pubDate,
    };
    writeStore(STORAGE_KEYS.news, [created, ...news]);
    return created;
  },

  async setNewsStatus(articleId: string, status: NewsStatus): Promise<void> {
    if (this.isLiveBackend() && supabase) {
      const { error } = await supabase.from('news_articles').update({ status }).eq('id', articleId);
      if (error) throw new Error(error.message);
      return;
    }
    const news = readStore<NewsArticle[]>(STORAGE_KEYS.news, DEMO_NEWS);
    writeStore(
      STORAGE_KEYS.news,
      news.map((n) => (n.id === articleId ? { ...n, status } : n)),
    );
  },

  // --- FAQs ---
  async listFaqs(includeUnpublished = false): Promise<FaqItem[]> {
    if (this.isLiveBackend() && supabase) {
      let q = supabase.from('faqs').select('*').order('sort_order', { ascending: true });
      if (!includeUnpublished) q = q.eq('is_published', true);
      const { data, error } = await q;
      if (error) throw new Error(error.message);
      return (data ?? []) as FaqItem[];
    }
    const list = readStore<FaqItem[]>(STORAGE_KEYS.faqs, DEMO_FAQS);
    return includeUnpublished ? list : list.filter((f) => f.is_published);
  },

  async saveFaq(input: SaveFaqInput, existingId?: string): Promise<FaqItem> {
    if (this.isLiveBackend() && supabase) {
      const payload = {
        ...input,
        is_published: input.is_published ?? true,
        sort_order: input.sort_order ?? 10,
      };
      if (existingId) {
        const { data, error } = await supabase
          .from('faqs')
          .update(payload)
          .eq('id', existingId)
          .select()
          .single();
        if (error) throw new Error(error.message);
        return data as FaqItem;
      }
      const { data, error } = await supabase.from('faqs').insert(payload).select().single();
      if (error) throw new Error(error.message);
      return data as FaqItem;
    }

    const faqs = readStore<FaqItem[]>(STORAGE_KEYS.faqs, DEMO_FAQS);
    if (existingId) {
      const updated = faqs.map((f) => (f.id === existingId ? { ...f, ...input } : f));
      writeStore(STORAGE_KEYS.faqs, updated);
      return updated.find((f) => f.id === existingId)!;
    }
    const created: FaqItem = {
      id: `faq-${Date.now()}`,
      category: input.category,
      question: input.question,
      answer: input.answer,
      related_path: input.related_path ?? null,
      related_label: input.related_label ?? null,
      sort_order: input.sort_order ?? faqs.length + 1,
      is_published: input.is_published ?? true,
    };
    writeStore(STORAGE_KEYS.faqs, [...faqs, created]);
    return created;
  },

  async deleteFaq(faqId: string): Promise<void> {
    if (this.isLiveBackend() && supabase) {
      const { error } = await supabase.from('faqs').delete().eq('id', faqId);
      if (error) throw new Error(error.message);
      return;
    }
    const faqs = readStore<FaqItem[]>(STORAGE_KEYS.faqs, DEMO_FAQS);
    writeStore(
      STORAGE_KEYS.faqs,
      faqs.filter((f) => f.id !== faqId),
    );
  },
};
