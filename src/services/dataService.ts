import {
  DEMO_ACTIVITIES,
  DEMO_PROFILES,
  DEMO_REPORTS,
  DEMO_WASTE_RECORDS,
} from '@/data/demoData';
import { AWARENESS_ARTICLES } from '@/data/educationalData';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import type {
  ActivityCategory,
  ActivityRegistration,
  ActivityStatus,
  AwarenessArticle,
  CommunityActivity,
  ContactMessage,
  EnvironmentalReport,
  IssueType,
  Profile,
  ReportStatus,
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
  description: string;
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

export const dataService = {
  isLiveBackend(): boolean {
    return isSupabaseConfigured && supabase !== null;
  },

  resetDemoData(): void {
    Object.values(STORAGE_KEYS).forEach((key) => localStorage.removeItem(key));
  },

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
            description: input.description,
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
          description: input.description,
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
      description: input.description,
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
      throw new Error('This email address is already registered for the selected activity.');
    }

    const activities = readStore<CommunityActivity[]>(STORAGE_KEYS.activities, DEMO_ACTIVITIES);
    const activity = activities.find((a) => a.id === input.activity_id);
    if (!activity) throw new Error('Activity not found.');
    if (activity.registered_count >= activity.capacity) {
      throw new Error('Volunteer capacity for this activity is currently full.');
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
};
