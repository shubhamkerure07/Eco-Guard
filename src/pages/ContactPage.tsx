import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, Info, Mail, MessageSquare } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { z } from 'zod';
import { MotionReveal } from '@/components/common/MotionPrimitives';
import { useAuth } from '@/contexts/AuthContext';
import { dataService } from '@/services/dataService';

const contactSchema = z.object({
  name: z.string().min(2, 'Please enter your full name'),
  email: z.string().email('Please enter a valid email address'),
  subject: z.string().min(3, 'Please provide a brief subject'),
  message: z.string().min(10, 'Please enter at least 10 characters in your message'),
});

type ContactFormValues = z.infer<typeof contactSchema>;

export function ContactPage() {
  const { isDemoMode } = useAuth();
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
  });

  const onSubmit = async (values: ContactFormValues) => {
    setSubmitError(null);
    try {
      await dataService.submitContactMessage(values);
      setSubmitted(true);
      reset();
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Unable to store your message at this time.',
      );
    }
  };

  return (
    <div className="py-12 lg:py-16 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <MotionReveal variant="slide-left" className="lg:col-span-5 space-y-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.09em] text-[#32745A] mb-2">
              Project Communication Desk
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#173D32]">
              Contact ECOGUARD
            </h1>
            <p className="mt-3 text-sm sm:text-base text-[#4A554E] leading-relaxed">
              Reach out with questions regarding campus NSS deployment, community cleanup coordination, data verification workflows, or technical feedback.
            </p>
          </div>

          <div className="bg-white border border-[#D5DCD2] rounded-sm p-6 space-y-4 text-sm">
            <div className="flex items-start gap-3">
              <MessageSquare className="w-5 h-5 text-[#32745A] shrink-0 mt-0.5" />
              <div>
                <h2 className="font-display font-bold text-[#173D32]">
                  Environmental Issue Reporting
                </h2>
                <p className="text-xs text-[#4A554E] mt-1 leading-relaxed">
                  To log a water pollution observation or waste dumping site with coordinates and photo evidence, please use the structured reporting workflow instead of general contact.
                </p>
                <Link
                  to="/report-issue"
                  className="inline-block mt-2 text-xs font-semibold text-[#173D32] underline underline-offset-2"
                >
                  Go to Report Issue Wizard &rarr;
                </Link>
              </div>
            </div>

            <div className="pt-4 border-t border-[#ECEFE9] flex items-start gap-3">
              <Info className="w-5 h-5 text-[#4B9EB4] shrink-0 mt-0.5" />
              <div>
                <h2 className="font-display font-bold text-[#173D32]">
                  Deployment &amp; Contact Policy
                </h2>
                <p className="text-xs text-[#4A554E] mt-1 leading-relaxed">
                  Messages submitted via this form are stored securely in the{' '}
                  <code className="font-mono">contact_messages</code> database table ({isDemoMode ? 'currently running in browser-local Demonstration Mode' : 'live Supabase backend'}). Official college or municipal phone/email channels should be configured by the deploying NSS unit prior to public launch.
                </p>
              </div>
            </div>
          </div>
        </MotionReveal>

        <MotionReveal variant="slide-right" delayMs={100} className="lg:col-span-7">
          {submitted ? (
            <div className="bg-white border border-[#32745A] rounded-sm p-8 space-y-4">
              <div className="flex items-center gap-2.5 text-[#173D32]">
                <CheckCircle2 className="w-6 h-6 text-[#32745A]" />
                <h2 className="font-display text-2xl font-bold">Message Recorded</h2>
              </div>
              <p className="text-sm text-[#4A554E] leading-relaxed">
                Thank you for contacting ECOGUARD. Your message has been stored securely for coordinator review.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="px-4 py-2 text-sm font-semibold bg-[#173D32] text-white rounded-sm hover:bg-[#32745A]"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit(onSubmit)}
              className="bg-white border border-[#D5DCD2] rounded-sm p-6 sm:p-8 space-y-5"
            >
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#32745A]">
                <Mail className="w-4 h-4" />
                Direct Message Form
              </div>

              {submitError && (
                <div className="p-3 text-sm bg-[#A64B3C]/10 border border-[#A64B3C]/30 text-[#8C3325] rounded-sm">
                  {submitError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#202923] mb-1.5">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    {...register('name')}
                    className="w-full px-3 py-2 text-sm border border-[#C6D0C3] rounded-sm focus:outline-none focus:border-[#173D32]"
                  />
                  {errors.name && (
                    <p className="text-xs text-[#8C3325] mt-1">{errors.name.message}</p>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#202923] mb-1.5">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    {...register('email')}
                    className="w-full px-3 py-2 text-sm border border-[#C6D0C3] rounded-sm focus:outline-none focus:border-[#173D32]"
                  />
                  {errors.email && (
                    <p className="text-xs text-[#8C3325] mt-1">{errors.email.message}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#202923] mb-1.5">
                  Subject *
                </label>
                <input
                  type="text"
                  {...register('subject')}
                  placeholder="e.g., Campus NSS Unit Collaboration"
                  className="w-full px-3 py-2 text-sm border border-[#C6D0C3] rounded-sm focus:outline-none focus:border-[#173D32]"
                />
                {errors.subject && (
                  <p className="text-xs text-[#8C3325] mt-1">{errors.subject.message}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#202923] mb-1.5">
                  Message *
                </label>
                <textarea
                  rows={5}
                  {...register('message')}
                  placeholder="Write your message or inquiry..."
                  className="w-full px-3 py-2 text-sm border border-[#C6D0C3] rounded-sm focus:outline-none focus:border-[#173D32]"
                />
                {errors.message && (
                  <p className="text-xs text-[#8C3325] mt-1">{errors.message.message}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="nav-press-feedback px-6 py-2.5 text-sm font-semibold bg-[#173D32] text-white rounded-sm hover:bg-[#32745A] disabled:opacity-60"
              >
                {isSubmitting ? 'Sending Message...' : 'Send Message'}
              </button>
            </form>
          )}
        </MotionReveal>
      </div>
    </div>
  );
}
