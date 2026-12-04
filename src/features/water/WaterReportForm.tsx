import { useState, type ChangeEvent } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, Compass, Upload, X } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { z } from 'zod';
import { useAuth } from '@/contexts/AuthContext';
import { dataService } from '@/services/dataService';
import type { EnvironmentalReport, WaterBodyType } from '@/types';
import { fileToDataUrl, validateEvidenceFile } from '@/utils/fileValidation';

const WATER_BODY_OPTIONS: WaterBodyType[] = ['River', 'Lake', 'Pond', 'Canal', 'Drainage', 'Other'];
const WATER_CATEGORIES = [
  'Plastic waste',
  'Sewage discharge',
  'Suspected chemical pollution',
  'Oil contamination',
  'Other',
];

const waterFormSchema = z.object({
  category: z.string().min(2, 'Please select an observation category'),
  water_body_type: z.enum(['River', 'Lake', 'Pond', 'Canal', 'Drainage', 'Other']),
  location_name: z.string().min(3, 'Enter the area, street, or water body name'),
  landmark: z.string().optional(),
  latitude: z.string().optional(),
  longitude: z.string().optional(),
  observed_date: z.string().min(1, 'Select the date observed'),
  description: z
    .string()
    .min(15, 'Please provide at least 15 characters describing what you observed'),
  contact_name: z.string().optional(),
  contact_email: z.string().email('Enter a valid email address').optional().or(z.literal('')),
  consent_given: z.boolean().refine((v) => v === true, {
    message: 'Please confirm that this is an honest field observation',
  }),
});

type WaterFormValues = z.infer<typeof waterFormSchema>;

const FIELD_CLS =
  'w-full px-3 py-2 text-sm border border-[var(--input)] rounded-[10px] bg-[var(--background)] text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:border-[var(--brand-green)]';

export function WaterReportForm({ onSubmitted }: { onSubmitted: (report: EnvironmentalReport) => void }) {
  const { user } = useAuth();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoNotice, setGeoNotice] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<WaterFormValues>({
    resolver: zodResolver(waterFormSchema),
    defaultValues: {
      category: 'Plastic waste',
      water_body_type: 'River',
      observed_date: new Date().toISOString().split('T')[0],
      contact_name: user?.full_name ?? '',
      contact_email: user?.email ?? '',
      consent_given: false,
    },
  });

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setFileError(null);
    if (!file) {
      setSelectedFile(null);
      setPreviewUrl(null);
      return;
    }

    const check = validateEvidenceFile(file);
    if (!check.valid) {
      setFileError(check.error ?? 'Invalid file.');
      setSelectedFile(null);
      setPreviewUrl(null);
      return;
    }

    const preview = await fileToDataUrl(file);
    setSelectedFile(file);
    setPreviewUrl(preview);
  };

  const handleUseLocation = () => {
    if (!navigator.geolocation) {
      setGeoNotice('Browser geolocation is not supported on this device.');
      return;
    }
    setGeoLoading(true);
    setGeoNotice(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setValue('latitude', pos.coords.latitude.toFixed(6));
        setValue('longitude', pos.coords.longitude.toFixed(6));
        setGeoNotice('Coordinates captured from browser location.');
        setGeoLoading(false);
      },
      () => {
        setGeoNotice('Location permission declined or unavailable. You can enter coordinates manually.');
        setGeoLoading(false);
      },
      { enableHighAccuracy: true, timeout: 8000 },
    );
  };

  const onSubmit = async (values: WaterFormValues) => {
    setSubmitError(null);
    try {
      const lat = values.latitude ? Number(values.latitude) : null;
      const lng = values.longitude ? Number(values.longitude) : null;

      const created = await dataService.createReport({
        issue_type: 'water_pollution',
        category: values.category,
        water_body_type: values.water_body_type,
        location_name: values.location_name,
        landmark: values.landmark,
        latitude: lat !== null && !Number.isNaN(lat) ? lat : null,
        longitude: lng !== null && !Number.isNaN(lng) ? lng : null,
        description: values.description,
        observed_date: values.observed_date,
        contact_name: values.contact_name,
        contact_email: values.contact_email,
        consent_given: values.consent_given,
        reporter_id: user?.id ?? null,
        evidence_file: selectedFile,
      });

      setSubmittedRef(created.reference_code);
      onSubmitted(created);
      reset();
      setSelectedFile(null);
      setPreviewUrl(null);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Unable to submit water observation.');
    }
  };

  if (submittedRef) {
    return (
      <div className="bg-[var(--card)] border border-[var(--brand-green)] rounded-xl p-6 sm:p-8 space-y-4">
        <div className="flex items-center gap-2.5 text-[var(--foreground)]">
          <CheckCircle2 className="w-6 h-6 text-[var(--brand-green)]" />
          <h3 className="font-serif text-xl font-bold">Water Observation Recorded</h3>
        </div>
        <p className="text-sm text-[var(--muted-foreground)] leading-relaxed">
          Your submission has been logged as a <strong className="text-[var(--foreground)]">pending citizen observation</strong> for coordinator review. Reference code:{' '}
          <span className="font-mono font-bold text-[var(--brand-green)]">{submittedRef}</span>
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <button
            type="button"
            onClick={() => setSubmittedRef(null)}
            className="px-4 py-2 text-sm font-semibold bg-[var(--hero-primary)] text-[var(--hero-primary-foreground)] rounded-[10px] hover:opacity-90"
          >
            Submit Another Observation
          </button>
          <Link
            to={`/track-report?code=${encodeURIComponent(submittedRef)}`}
            className="px-4 py-2 text-sm font-medium border border-[var(--border)] rounded-[10px] hover:border-[var(--brand-green)] text-[var(--foreground)]"
          >
            Track Report Status
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-6 sm:p-8 space-y-5">
      <div>
        <h3 className="font-serif text-xl sm:text-2xl font-bold text-[var(--foreground)]">
          Log a Water Pollution Observation
        </h3>
        <p className="text-xs text-[var(--muted-foreground)] mt-1">
          Reports enter the verification queue and are never labeled as scientifically confirmed contamination without formal inspection.
        </p>
      </div>

      {submitError && (
        <div className="p-3 text-sm bg-red-500/10 border border-red-500/30 text-red-400 rounded-[10px]">
          {submitError}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-[var(--foreground)] mb-1.5">
            Observation Category *
          </label>
          <select {...register('category')} className={FIELD_CLS}>
            {WATER_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          {errors.category && <p className="text-xs text-red-400 mt-1">{errors.category.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-semibold text-[var(--foreground)] mb-1.5">
            Water Body Type *
          </label>
          <select {...register('water_body_type')} className={FIELD_CLS}>
            {WATER_BODY_OPTIONS.map((wb) => (
              <option key={wb} value={wb}>
                {wb}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-[var(--foreground)] mb-1.5">
            Location / Water Body Name *
          </label>
          <input
            type="text"
            placeholder="e.g., Mula Riverbank near Sangamwadi Bridge"
            {...register('location_name')}
            className={FIELD_CLS}
          />
          {errors.location_name && (
            <p className="text-xs text-red-400 mt-1">{errors.location_name.message}</p>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold text-[var(--foreground)] mb-1.5">
            Date Observed *
          </label>
          <input
            type="date"
            {...register('observed_date')}
            className={FIELD_CLS}
          />
          {errors.observed_date && (
            <p className="text-xs text-red-400 mt-1">{errors.observed_date.message}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
        <div>
          <label className="block text-xs font-semibold text-[var(--foreground)] mb-1.5">
            Latitude (Optional)
          </label>
          <input
            type="text"
            placeholder="18.5204"
            {...register('latitude')}
            className={`${FIELD_CLS} font-mono`}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[var(--foreground)] mb-1.5">
            Longitude (Optional)
          </label>
          <input
            type="text"
            placeholder="73.8567"
            {...register('longitude')}
            className={`${FIELD_CLS} font-mono`}
          />
        </div>
        <button
          type="button"
          onClick={handleUseLocation}
          disabled={geoLoading}
          className="inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold border border-[var(--brand-green)] text-[var(--brand-green)] bg-[var(--brand-green-soft)] rounded-[10px] hover:opacity-90 disabled:opacity-50"
        >
          <Compass className="w-4 h-4" />
          {geoLoading ? 'Locating...' : 'Use My Coordinates'}
        </button>
      </div>
      {geoNotice && <p className="text-xs text-[var(--muted-foreground)]">{geoNotice}</p>}

      <div>
        <label className="block text-xs font-semibold text-[var(--foreground)] mb-1.5">
          Visual Description &amp; Context *
        </label>
        <textarea
          rows={3}
          placeholder="Describe visual indicators (e.g., floating plastics, foam, odor, discharge pipe location) without assuming unverified chemical causes."
          {...register('description')}
          className={FIELD_CLS}
        />
        {errors.description && (
          <p className="text-xs text-red-400 mt-1">{errors.description.message}</p>
        )}
      </div>

      <div>
        <label className="block text-xs font-semibold text-[var(--foreground)] mb-1.5">
          Photograph Evidence (Optional · JPEG, PNG, WebP up to 5 MB)
        </label>
        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium border border-[var(--border)] rounded-[10px] cursor-pointer hover:border-[var(--brand-green)] bg-[var(--background)] text-[var(--foreground)]">
            <Upload className="w-4 h-4 text-[var(--brand-green)]" />
            <span>{selectedFile ? selectedFile.name : 'Choose Photo'}</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="sr-only"
            />
          </label>
          {previewUrl && (
            <button
              type="button"
              onClick={() => {
                setSelectedFile(null);
                setPreviewUrl(null);
              }}
              className="inline-flex items-center gap-1 text-xs text-red-400 hover:underline"
            >
              <X className="w-3.5 h-3.5" /> Remove photo
            </button>
          )}
        </div>
        {fileError && <p className="text-xs text-red-400 mt-1">{fileError}</p>}
        {previewUrl && (
          <img
            src={previewUrl}
            alt="Selected evidence preview"
            className="mt-3 h-36 w-52 object-cover border border-[var(--border)] rounded-xl"
          />
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-[var(--foreground)] mb-1.5">
            Your Name (Optional, kept private)
          </label>
          <input
            type="text"
            {...register('contact_name')}
            className={FIELD_CLS}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[var(--foreground)] mb-1.5">
            Email for Updates (Optional, kept private)
          </label>
          <input
            type="email"
            {...register('contact_email')}
            className={FIELD_CLS}
          />
          {errors.contact_email && (
            <p className="text-xs text-red-400 mt-1">{errors.contact_email.message}</p>
          )}
        </div>
      </div>

      <label className="flex items-start gap-2.5 text-xs text-[var(--muted-foreground)] cursor-pointer">
        <input
          type="checkbox"
          {...register('consent_given')}
          className="mt-0.5 rounded border-[var(--input)] text-[var(--brand-green)] focus:ring-[var(--brand-green)]"
        />
        <span>
          I confirm this report reflects a genuine environmental observation and consent to coordinators reviewing the location and photo for verification.
        </span>
      </label>
      {errors.consent_given && (
        <p className="text-xs text-red-400">{errors.consent_given.message}</p>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="px-6 py-2.5 text-sm font-semibold bg-[var(--hero-primary)] text-[var(--hero-primary-foreground)] rounded-[10px] hover:opacity-90 disabled:opacity-60 transition-opacity"
      >
        {isSubmitting ? 'Submitting Observation...' : 'Submit Water Observation'}
      </button>
    </form>
  );
}
