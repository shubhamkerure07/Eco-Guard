import { useEffect, useState, type ChangeEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  Droplets,
  FileSearch,
  MapPin,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { StatusBadge } from '@/components/common/StatusBadge';
import { useAuth } from '@/contexts/AuthContext';
import { dataService } from '@/services/dataService';
import type { EnvironmentalReport, IssueType, WaterBodyType } from '@/types';
import { fileToDataUrl, validateEvidenceFile } from '@/utils/fileValidation';
import { formatDate, formatDateTime } from '@/utils/formatters';

const WATER_CATEGORIES = [
  'Plastic waste',
  'Sewage discharge',
  'Suspected chemical pollution',
  'Oil contamination',
  'Other',
];

const WASTE_CATEGORIES = [
  'Plastic & mixed waste pile',
  'Household unsegregated dumping',
  'E-waste & hazardous items',
  'Construction & organic dumping',
  'Other',
];

const WATER_BODY_TYPES: WaterBodyType[] = ['River', 'Lake', 'Pond', 'Canal', 'Drainage', 'Other'];

const STEPS = [
  { id: 1, title: 'Issue Type' },
  { id: 2, title: 'Location' },
  { id: 3, title: 'Details' },
  { id: 4, title: 'Evidence' },
  { id: 5, title: 'Review & Submit' },
];

export function ReportIssuePage() {
  const { user, isDemoMode } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialType =
    searchParams.get('type') === 'waste_dumping' ? 'waste_dumping' : 'water_pollution';
  const initialTrack = searchParams.get('track') ?? '';

  // Wizard state
  const [step, setStep] = useState(1);
  const [issueType, setIssueType] = useState<IssueType>(initialType);
  const [locationName, setLocationName] = useState('');
  const [landmark, setLandmark] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [geoStatus, setGeoStatus] = useState<string | null>(null);
  const [geoBusy, setGeoBusy] = useState(false);

  const [category, setCategory] = useState(
    initialType === 'water_pollution' ? WATER_CATEGORIES[0] : WASTE_CATEGORIES[0],
  );
  const [waterBodyType, setWaterBodyType] = useState<WaterBodyType>('River');
  const [observedDate, setObservedDate] = useState(new Date().toISOString().split('T')[0]);
  const [description, setDescription] = useState('');

  const [evidenceFile, setEvidenceFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);

  const [contactName, setContactName] = useState(user?.full_name ?? '');
  const [contactEmail, setContactEmail] = useState(user?.email ?? '');
  const [contactPhone, setContactPhone] = useState('');
  const [consentGiven, setConsentGiven] = useState(false);

  const [stepError, setStepError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedReport, setSubmittedReport] = useState<EnvironmentalReport | null>(null);

  // Tracking lookup state
  const [trackCode, setTrackCode] = useState(initialTrack);
  const [trackedReport, setTrackedReport] = useState<EnvironmentalReport | null>(null);
  const [trackSearched, setTrackSearched] = useState(false);
  const [trackLoading, setTrackLoading] = useState(false);

  useEffect(() => {
    if (initialTrack) {
      handleTrackLookup(initialTrack);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialTrack]);

  const handleIssueTypeChange = (nextType: IssueType) => {
    setIssueType(nextType);
    setCategory(nextType === 'water_pollution' ? WATER_CATEGORIES[0] : WASTE_CATEGORIES[0]);
  };

  const handleRequestGeolocation = () => {
    if (!navigator.geolocation) {
      setGeoStatus('Geolocation is not supported by your browser.');
      return;
    }
    setGeoBusy(true);
    setGeoStatus(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLatitude(pos.coords.latitude.toFixed(6));
        setLongitude(pos.coords.longitude.toFixed(6));
        setGeoStatus('Coordinates captured from device GPS with your permission.');
        setGeoBusy(false);
      },
      () => {
        setGeoStatus('Location access was declined or timed out. Enter area/coordinates manually.');
        setGeoBusy(false);
      },
      { enableHighAccuracy: true, timeout: 8000 },
    );
  };

  const handleFileSelect = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setFileError(null);
    if (!file) {
      setEvidenceFile(null);
      setPreviewUrl(null);
      return;
    }

    const validation = validateEvidenceFile(file);
    if (!validation.valid) {
      setFileError(validation.error ?? 'Invalid image file.');
      setEvidenceFile(null);
      setPreviewUrl(null);
      return;
    }

    const url = await fileToDataUrl(file);
    setEvidenceFile(file);
    setPreviewUrl(url);
  };

  const validateCurrentStep = (): boolean => {
    setStepError(null);
    if (step === 2) {
      if (locationName.trim().length < 3) {
        setStepError('Please enter a clear location name, street, or water body.');
        return false;
      }
      if (latitude.trim()) {
        const lat = Number(latitude);
        if (Number.isNaN(lat) || lat < -90 || lat > 90) {
          setStepError('Latitude must be a valid number between -90 and 90.');
          return false;
        }
      }
      if (longitude.trim()) {
        const lng = Number(longitude);
        if (Number.isNaN(lng) || lng < -180 || lng > 180) {
          setStepError('Longitude must be a valid number between -180 and 180.');
          return false;
        }
      }
    }
    if (step === 3) {
      if (!observedDate) {
        setStepError('Please select the date when the issue was observed.');
        return false;
      }
      if (description.trim().length < 15) {
        setStepError('Please enter at least 15 characters describing what you observed.');
        return false;
      }
    }
    return true;
  };

  const handleNext = () => {
    if (!validateCurrentStep()) return;
    setStep((s) => Math.min(5, s + 1));
  };

  const handleSubmitFinal = async () => {
    setSubmitError(null);
    if (!consentGiven) {
      setSubmitError('Please check the consent confirmation box before submitting.');
      return;
    }
    if (contactEmail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail.trim())) {
      setSubmitError('Please provide a valid email address or leave the email field blank.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await dataService.createReport({
        issue_type: issueType,
        category,
        water_body_type: issueType === 'water_pollution' ? waterBodyType : null,
        location_name: locationName.trim(),
        landmark: landmark.trim() || undefined,
        latitude: latitude.trim() ? Number(latitude) : null,
        longitude: longitude.trim() ? Number(longitude) : null,
        description: description.trim(),
        observed_date: observedDate,
        contact_name: contactName.trim() || undefined,
        contact_email: contactEmail.trim() || undefined,
        contact_phone: contactPhone.trim() || undefined,
        consent_given: true,
        reporter_id: user?.id ?? null,
        evidence_file: evidenceFile,
      });

      setSubmittedReport(created);
      setTrackCode(created.reference_code);
      setTrackedReport(created);
      setTrackSearched(true);
      setSearchParams({ track: created.reference_code });
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Submission failed. Please verify your connection and try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleTrackLookup = async (codeOverride?: string) => {
    const query = (codeOverride ?? trackCode).trim();
    if (!query) return;
    setTrackLoading(true);
    setTrackSearched(true);
    try {
      const found = await dataService.findReportByReference(query);
      setTrackedReport(found);
    } finally {
      setTrackLoading(false);
    }
  };

  const resetWizard = () => {
    setSubmittedReport(null);
    setStep(1);
    setLocationName('');
    setLandmark('');
    setLatitude('');
    setLongitude('');
    setDescription('');
    setEvidenceFile(null);
    setPreviewUrl(null);
    setConsentGiven(false);
    setSubmitError(null);
  };

  return (
    <div className="py-12 lg:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-10">
          <p className="text-xs font-semibold uppercase tracking-[0.09em] text-[#32745A] mb-2">
            Citizen Environmental Intake
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#173D32]">
            Report an Environmental Issue &amp; Track Status
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#4A554E] leading-relaxed">
            Submit structured water pollution or waste dumping observations in five steps. Every entry receives a unique reference code for transparent tracking.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* LEFT: 5-STEP WIZARD */}
          <div className="lg:col-span-7">
            {submittedReport ? (
              <div className="bg-white border border-[#32745A] rounded-sm p-6 sm:p-8 space-y-5">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-7 h-7 text-[#32745A] shrink-0 mt-0.5" />
                  <div>
                    <h2 className="font-display text-2xl font-bold text-[#173D32]">
                      Observation Submitted Successfully
                    </h2>
                    <p className="text-sm text-[#4A554E] mt-1">
                      Your report has been stored {isDemoMode ? 'in Demonstration Mode local ledger' : 'in the ECOGUARD database'} with status{' '}
                      <strong>Pending Verification</strong>.
                    </p>
                  </div>
                </div>

                <div className="bg-[#F6F5EF] border border-[#D5DCD2] rounded-sm p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="text-xs uppercase tracking-wider text-[#526057] font-semibold">
                      Unique Report Reference
                    </div>
                    <div className="font-mono text-2xl font-bold text-[#173D32] mt-1">
                      {submittedReport.reference_code}
                    </div>
                  </div>
                  <StatusBadge status={submittedReport.status} />
                </div>

                <div className="text-xs text-[#526057] leading-relaxed">
                  Keep this reference code to check coordinator verification updates, assigned field action, or resolution notes on the tracking panel.
                </div>

                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    type="button"
                    onClick={resetWizard}
                    className="px-4 py-2 text-sm font-semibold bg-[#173D32] text-white rounded-sm hover:bg-[#32745A]"
                  >
                    Submit Another Report
                  </button>
                  <Link
                    to="/community-map"
                    className="px-4 py-2 text-sm font-medium border border-[#D5DCD2] rounded-sm hover:border-[#173D32]"
                  >
                    View Community Map
                  </Link>
                </div>
              </div>
            ) : (
              <div className="bg-white border border-[#D5DCD2] rounded-sm overflow-hidden">
                {/* Step Progress Bar */}
                <div className="border-b border-[#D5DCD2] bg-[#FBFBF8] px-5 py-4">
                  <div className="grid grid-cols-5 gap-2">
                    {STEPS.map((s) => {
                      const active = s.id === step;
                      const done = s.id < step;
                      return (
                        <div key={s.id} className="space-y-1.5">
                          <div
                            className={`h-1.5 rounded-sm ${
                              done
                                ? 'bg-[#32745A]'
                                : active
                                  ? 'bg-[#173D32]'
                                  : 'bg-[#D5DCD2]'
                            }`}
                          />
                          <div
                            className={`text-[11px] font-medium truncate ${
                              active ? 'text-[#173D32] font-bold' : 'text-[#526057]'
                            }`}
                          >
                            {s.id}. {s.title}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="p-6 sm:p-8 space-y-6">
                  {stepError && (
                    <div className="p-3 text-sm bg-[#A64B3C]/10 border border-[#A64B3C]/30 text-[#8C3325] rounded-sm flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{stepError}</span>
                    </div>
                  )}

                  {submitError && (
                    <div className="p-3 text-sm bg-[#A64B3C]/10 border border-[#A64B3C]/30 text-[#8C3325] rounded-sm flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{submitError}</span>
                    </div>
                  )}

                  {/* STEP 1: ISSUE TYPE */}
                  {step === 1 && (
                    <div className="space-y-4">
                      <div>
                        <h2 className="font-display text-xl font-bold text-[#173D32]">
                          Step 1: Select Issue Type
                        </h2>
                        <p className="text-sm text-[#526057] mt-1">
                          Choose whether your observation concerns a freshwater body/drain or illegal solid waste dumping.
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <button
                          type="button"
                          onClick={() => handleIssueTypeChange('water_pollution')}
                          className={`text-left p-5 border rounded-sm transition-colors ${
                            issueType === 'water_pollution'
                              ? 'border-[#4B9EB4] bg-[#4B9EB4]/10'
                              : 'border-[#D5DCD2] hover:border-[#173D32]'
                          }`}
                        >
                          <Droplets className="w-6 h-6 text-[#4B9EB4] mb-3" />
                          <div className="font-display text-lg font-bold text-[#173D32]">
                            Water Pollution
                          </div>
                          <p className="text-xs text-[#4A554E] mt-1 leading-relaxed">
                            Floating plastics, sewage outfalls, oil sheen, foam, or suspected contamination in rivers, lakes, canals, or drains.
                          </p>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleIssueTypeChange('waste_dumping')}
                          className={`text-left p-5 border rounded-sm transition-colors ${
                            issueType === 'waste_dumping'
                              ? 'border-[#D49A42] bg-[#D49A42]/10'
                              : 'border-[#D5DCD2] hover:border-[#173D32]'
                          }`}
                        >
                          <Trash2 className="w-6 h-6 text-[#D49A42] mb-3" />
                          <div className="font-display text-lg font-bold text-[#173D32]">
                            Waste Dumping
                          </div>
                          <p className="text-xs text-[#4A554E] mt-1 leading-relaxed">
                            Unsegregated garbage piles, single-use plastic accumulation, e-waste, or hazardous dumping on public land.
                          </p>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* STEP 2: LOCATION */}
                  {step === 2 && (
                    <div className="space-y-4">
                      <div>
                        <h2 className="font-display text-xl font-bold text-[#173D32]">
                          Step 2: Enter Location &amp; Coordinates
                        </h2>
                        <p className="text-sm text-[#526057] mt-1">
                          Provide the nearest street, area, or water body. Browser geolocation is optional and requested only on click.
                        </p>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-[#202923] mb-1.5">
                          Area, Road, or Water Body Name *
                        </label>
                        <input
                          type="text"
                          value={locationName}
                          onChange={(e) => setLocationName(e.target.value)}
                          placeholder="e.g., Pashan Lake North Trail"
                          className="w-full px-3 py-2 text-sm border border-[#C6D0C3] rounded-sm focus:outline-none focus:border-[#173D32]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-[#202923] mb-1.5">
                          Nearby Landmark (Optional)
                        </label>
                        <input
                          type="text"
                          value={landmark}
                          onChange={(e) => setLandmark(e.target.value)}
                          placeholder="e.g., 100m east of footbridge gate"
                          className="w-full px-3 py-2 text-sm border border-[#C6D0C3] rounded-sm focus:outline-none focus:border-[#173D32]"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end pt-1">
                        <div>
                          <label className="block text-xs font-semibold text-[#202923] mb-1.5">
                            Latitude
                          </label>
                          <input
                            type="text"
                            value={latitude}
                            onChange={(e) => setLatitude(e.target.value)}
                            placeholder="18.5338"
                            className="w-full px-3 py-2 text-sm font-mono border border-[#C6D0C3] rounded-sm focus:outline-none focus:border-[#173D32]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-[#202923] mb-1.5">
                            Longitude
                          </label>
                          <input
                            type="text"
                            value={longitude}
                            onChange={(e) => setLongitude(e.target.value)}
                            placeholder="73.7885"
                            className="w-full px-3 py-2 text-sm font-mono border border-[#C6D0C3] rounded-sm focus:outline-none focus:border-[#173D32]"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={handleRequestGeolocation}
                          disabled={geoBusy}
                          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold border border-[#32745A] text-[#173D32] bg-[#F6F5EF] rounded-sm hover:bg-[#E7ECE5]"
                        >
                          <Compass className="w-4 h-4" />
                          {geoBusy ? 'Locating...' : 'Detect My Location'}
                        </button>
                      </div>
                      {geoStatus && <p className="text-xs text-[#526057]">{geoStatus}</p>}
                    </div>
                  )}

                  {/* STEP 3: DESCRIBE ISSUE */}
                  {step === 3 && (
                    <div className="space-y-4">
                      <div>
                        <h2 className="font-display text-xl font-bold text-[#173D32]">
                          Step 3: Describe the Observation
                        </h2>
                        <p className="text-sm text-[#526057] mt-1">
                          Select the matching category and describe what you observed factually.
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-[#202923] mb-1.5">
                            Category *
                          </label>
                          <select
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                            className="w-full px-3 py-2 text-sm border border-[#C6D0C3] rounded-sm bg-white focus:outline-none focus:border-[#173D32]"
                          >
                            {(issueType === 'water_pollution'
                              ? WATER_CATEGORIES
                              : WASTE_CATEGORIES
                            ).map((cat) => (
                              <option key={cat} value={cat}>
                                {cat}
                              </option>
                            ))}
                          </select>
                        </div>

                        {issueType === 'water_pollution' ? (
                          <div>
                            <label className="block text-xs font-semibold text-[#202923] mb-1.5">
                              Water Body Type *
                            </label>
                            <select
                              value={waterBodyType}
                              onChange={(e) => setWaterBodyType(e.target.value as WaterBodyType)}
                              className="w-full px-3 py-2 text-sm border border-[#C6D0C3] rounded-sm bg-white focus:outline-none focus:border-[#173D32]"
                            >
                              {WATER_BODY_TYPES.map((wb) => (
                                <option key={wb} value={wb}>
                                  {wb}
                                </option>
                              ))}
                            </select>
                          </div>
                        ) : (
                          <div>
                            <label className="block text-xs font-semibold text-[#202923] mb-1.5">
                              Date Observed *
                            </label>
                            <input
                              type="date"
                              value={observedDate}
                              onChange={(e) => setObservedDate(e.target.value)}
                              className="w-full px-3 py-2 text-sm border border-[#C6D0C3] rounded-sm focus:outline-none focus:border-[#173D32]"
                            />
                          </div>
                        )}
                      </div>

                      {issueType === 'water_pollution' && (
                        <div>
                          <label className="block text-xs font-semibold text-[#202923] mb-1.5">
                            Date Observed *
                          </label>
                          <input
                            type="date"
                            value={observedDate}
                            onChange={(e) => setObservedDate(e.target.value)}
                            className="w-full sm:w-1/2 px-3 py-2 text-sm border border-[#C6D0C3] rounded-sm focus:outline-none focus:border-[#173D32]"
                          />
                        </div>
                      )}

                      <div>
                        <label className="block text-xs font-semibold text-[#202923] mb-1.5">
                          Detailed Description * (minimum 15 characters)
                        </label>
                        <textarea
                          rows={4}
                          value={description}
                          onChange={(e) => setDescription(e.target.value)}
                          placeholder="Describe approximate extent, visible materials, accessibility for cleanup, or recurring patterns."
                          className="w-full px-3 py-2 text-sm border border-[#C6D0C3] rounded-sm focus:outline-none focus:border-[#173D32]"
                        />
                      </div>
                    </div>
                  )}

                  {/* STEP 4: EVIDENCE UPLOAD */}
                  {step === 4 && (
                    <div className="space-y-4">
                      <div>
                        <h2 className="font-display text-xl font-bold text-[#173D32]">
                          Step 4: Upload Supporting Photograph
                        </h2>
                        <p className="text-sm text-[#526057] mt-1">
                          Uploading a field photo speeds up coordinator verification. Accepted formats: JPEG, PNG, or WebP up to 5.0 MB.
                        </p>
                      </div>

                      <div className="border-2 border-dashed border-[#C6D0C3] bg-[#FBFBF8] rounded-sm p-6 text-center space-y-3">
                        <Upload className="w-7 h-7 text-[#32745A] mx-auto" />
                        <div className="text-sm text-[#202923]">
                          {evidenceFile ? (
                            <span className="font-semibold">{evidenceFile.name}</span>
                          ) : (
                            'Select a clear photograph of the observed site'
                          )}
                        </div>
                        <label className="inline-block px-4 py-2 text-xs font-semibold bg-[#173D32] text-white rounded-sm cursor-pointer hover:bg-[#32745A]">
                          {evidenceFile ? 'Replace Photo' : 'Browse Image File'}
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={handleFileSelect}
                            className="sr-only"
                          />
                        </label>
                        <p className="text-[11px] text-[#526057]">
                          Photos are validated client-side and via storage bucket policies.
                        </p>
                      </div>

                      {fileError && (
                        <div className="p-3 text-xs bg-[#A64B3C]/10 border border-[#A64B3C]/30 text-[#8C3325] rounded-sm">
                          {fileError}
                        </div>
                      )}

                      {previewUrl && (
                        <div className="relative inline-block">
                          <img
                            src={previewUrl}
                            alt="Uploaded evidence preview"
                            className="h-44 w-64 object-cover border border-[#D5DCD2] rounded-sm"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              setEvidenceFile(null);
                              setPreviewUrl(null);
                            }}
                            aria-label="Remove uploaded image"
                            className="absolute top-2 right-2 p-1 bg-white/90 border border-[#D5DCD2] rounded-sm text-[#8C3325]"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {/* STEP 5: REVIEW & SUBMIT */}
                  {step === 5 && (
                    <div className="space-y-5">
                      <div>
                        <h2 className="font-display text-xl font-bold text-[#173D32]">
                          Step 5: Review &amp; Submit Observation
                        </h2>
                        <p className="text-sm text-[#526057] mt-1">
                          Verify details below. Optional contact information is visible only to authorized coordinators.
                        </p>
                      </div>

                      <dl className="bg-[#F6F5EF] border border-[#D5DCD2] rounded-sm p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                        <div>
                          <dt className="text-[#526057] uppercase">Issue Type</dt>
                          <dd className="font-semibold text-[#173D32] mt-0.5">
                            {issueType === 'water_pollution' ? 'Water Pollution' : 'Waste Dumping'}
                            {issueType === 'water_pollution' ? ` (${waterBodyType})` : ''}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-[#526057] uppercase">Category</dt>
                          <dd className="font-semibold text-[#173D32] mt-0.5">{category}</dd>
                        </div>
                        <div>
                          <dt className="text-[#526057] uppercase">Location</dt>
                          <dd className="font-semibold text-[#173D32] mt-0.5">{locationName}</dd>
                        </div>
                        <div>
                          <dt className="text-[#526057] uppercase">Date Observed</dt>
                          <dd className="font-semibold text-[#173D32] mt-0.5 tabular-nums">
                            {formatDate(observedDate)}
                          </dd>
                        </div>
                        <div className="sm:col-span-2">
                          <dt className="text-[#526057] uppercase">Description</dt>
                          <dd className="text-[#202923] mt-0.5 leading-relaxed">{description}</dd>
                        </div>
                        <div>
                          <dt className="text-[#526057] uppercase">Coordinates</dt>
                          <dd className="font-mono text-[#202923] mt-0.5">
                            {latitude && longitude ? `${latitude}, ${longitude}` : 'Not provided'}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-[#526057] uppercase">Photo Attached</dt>
                          <dd className="text-[#202923] mt-0.5">
                            {evidenceFile ? evidenceFile.name : 'None'}
                          </dd>
                        </div>
                      </dl>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-[#202923] mb-1">
                            Contact Name (Optional)
                          </label>
                          <input
                            type="text"
                            value={contactName}
                            onChange={(e) => setContactName(e.target.value)}
                            className="w-full px-3 py-2 text-xs border border-[#C6D0C3] rounded-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-[#202923] mb-1">
                            Contact Email (Optional)
                          </label>
                          <input
                            type="email"
                            value={contactEmail}
                            onChange={(e) => setContactEmail(e.target.value)}
                            className="w-full px-3 py-2 text-xs border border-[#C6D0C3] rounded-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-[#202923] mb-1">
                            Phone (Optional)
                          </label>
                          <input
                            type="tel"
                            value={contactPhone}
                            onChange={(e) => setContactPhone(e.target.value)}
                            className="w-full px-3 py-2 text-xs border border-[#C6D0C3] rounded-sm"
                          />
                        </div>
                      </div>

                      <label className="flex items-start gap-2.5 text-xs text-[#4A554E] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={consentGiven}
                          onChange={(e) => setConsentGiven(e.target.checked)}
                          className="mt-0.5 rounded-sm border-[#C6D0C3] text-[#173D32]"
                        />
                        <span>
                          I confirm that this submission accurately reflects a real observation and acknowledge that coordinators verify submissions prior to public classification.
                        </span>
                      </label>
                    </div>
                  )}

                  {/* Wizard Navigation Buttons */}
                  <div className="pt-4 border-t border-[#ECEFE9] flex items-center justify-between gap-3">
                    {step > 1 ? (
                      <button
                        type="button"
                        onClick={() => {
                          setStepError(null);
                          setStep((s) => Math.max(1, s - 1));
                        }}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium border border-[#D5DCD2] rounded-sm hover:border-[#173D32]"
                      >
                        <ChevronLeft className="w-4 h-4" />
                        Back
                      </button>
                    ) : (
                      <span />
                    )}

                    {step < 5 ? (
                      <button
                        type="button"
                        onClick={handleNext}
                        className="inline-flex items-center gap-1.5 px-5 py-2 text-sm font-semibold bg-[#173D32] text-white rounded-sm hover:bg-[#32745A]"
                      >
                        Continue
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={handleSubmitFinal}
                        className="px-6 py-2.5 text-sm font-semibold bg-[#32745A] text-white rounded-sm hover:bg-[#173D32] disabled:opacity-60"
                      >
                        {submitting ? 'Submitting...' : 'Submit Environmental Report'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* RIGHT: REPORT STATUS TRACKER */}
          <aside className="lg:col-span-5 bg-white border border-[#D5DCD2] rounded-sm p-6 space-y-5">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#32745A] mb-1">
                <FileSearch className="w-4 h-4" />
                Report Status Tracker
              </div>
              <h2 className="font-display text-xl font-bold text-[#173D32]">
                Track an existing report
              </h2>
              <p className="text-xs text-[#526057] mt-1">
                Enter your reference code (e.g., <span className="font-mono">EG-2026-1041</span> or{' '}
                <span className="font-mono">EG-2026-1042</span>) to view verification status and history.
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleTrackLookup();
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={trackCode}
                onChange={(e) => setTrackCode(e.target.value)}
                placeholder="EG-2026-1041"
                aria-label="Report reference code"
                className="flex-1 px-3 py-2 text-sm font-mono uppercase border border-[#C6D0C3] rounded-sm focus:outline-none focus:border-[#173D32]"
              />
              <button
                type="submit"
                disabled={trackLoading}
                className="px-4 py-2 text-sm font-semibold bg-[#173D32] text-white rounded-sm hover:bg-[#32745A]"
              >
                {trackLoading ? '...' : 'Track'}
              </button>
            </form>

            {trackSearched && !trackLoading && !trackedReport && (
              <div className="p-4 bg-[#F6F5EF] border border-[#D5DCD2] rounded-sm text-xs text-[#526057]">
                No report found matching reference <span className="font-mono font-semibold">{trackCode}</span>.
              </div>
            )}

            {trackedReport && (
              <div className="pt-4 border-t border-[#ECEFE9] space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-mono text-xs text-[#526057]">
                      {trackedReport.reference_code}
                    </div>
                    <h3 className="font-display text-base font-bold text-[#173D32]">
                      {trackedReport.location_name}
                    </h3>
                  </div>
                  <StatusBadge status={trackedReport.status} />
                </div>

                <div className="text-xs text-[#4A554E] space-y-1">
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#32745A]" />
                    <span>{trackedReport.category}</span>
                  </div>
                  {trackedReport.assigned_to && (
                    <div>
                      <strong>Assigned Team:</strong> {trackedReport.assigned_to}
                    </div>
                  )}
                  {trackedReport.rejection_reason && (
                    <div className="p-2.5 bg-[#A64B3C]/10 border border-[#A64B3C]/25 text-[#8C3325] rounded-sm">
                      <strong>Rejection Reason:</strong> {trackedReport.rejection_reason}
                    </div>
                  )}
                </div>

                {/* Status Timeline */}
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-[#526057] mb-3">
                    Verification Audit Timeline
                  </div>
                  <ol className="space-y-3 border-l-2 border-[#D5DCD2] pl-4">
                    {(trackedReport.history ?? []).map((item) => (
                      <li key={item.id} className="relative text-xs space-y-0.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#32745A] border-2 border-white absolute -left-[21px] top-1" />
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-[#173D32] capitalize">
                            {item.new_status.replace('_', ' ')}
                          </span>
                          <span className="text-[11px] text-[#526057] inline-flex items-center gap-1 tabular-nums">
                            <Clock className="w-3 h-3" />
                            {formatDateTime(item.created_at)}
                          </span>
                        </div>
                        {item.note && <p className="text-[#4A554E]">{item.note}</p>}
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}
