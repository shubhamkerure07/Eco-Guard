import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { LegalPageShell } from '@/components/common/LegalPageShell';

const GUIDELINES = [
  {
    title: 'Never submit fake, staged, or duplicate reports',
    detail:
      'Only log genuine environmental observations you personally witnessed. Deliberate false reports waste limited student volunteer and civic inspection capacity.',
  },
  {
    title: 'Never trespass to collect evidence',
    detail:
      'Observe and photograph strictly from public roads, sidewalks, bridges, or accessible trails. Do not enter private factories, fenced compounds, or restricted municipal premises.',
  },
  {
    title: 'Avoid photographing identifiable people without permission',
    detail:
      'Frame photographs on the waste accumulation or water outfall itself. Avoid capturing faces of bystanders, minors, sanitation workers, or vehicle registration numbers.',
  },
  {
    title: 'Do not handle hazardous, biomedical, or chemical waste',
    detail:
      'Never open sealed chemical drums, pick up syringes/medical waste, or touch suspected industrial effluents with bare hands.',
  },
  {
    title: 'Escalate suspected chemical contamination to authorities',
    detail:
      'If you observe strong toxic fumes, fish kills, or suspected hazardous chemical spills, prioritize personal safety and notify local municipal emergency or State Pollution Control Board helplines.',
  },
  {
    title: 'Unverified reports are not scientific water-quality test results',
    detail:
      'Visual observations of foam, turbidity, or oil sheen help prioritize inspection, but only accredited laboratory sampling can confirm chemical or microbial water contamination.',
  },
];

export function ReportingGuidelinesPage() {
  return (
    <LegalPageShell
      title="Citizen Reporting Guidelines"
      subtitle="Safety, privacy, and evidentiary standards for submitting observations on ECOGUARD."
      lastUpdated="December 2026"
      activePath="/reporting-guidelines"
    >
      <div className="p-4 bg-[#D49A42]/12 border border-[#D49A42]/40 rounded-sm flex items-start gap-2.5 text-xs sm:text-sm text-[#6B4A14]">
        <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
        <p>
          Personal safety and factual accuracy come before documentation. Never enter unstable embankments, flowing canals, or hazardous waste zones to take a photo.
        </p>
      </div>

      <div className="space-y-4">
        {GUIDELINES.map((item) => (
          <div key={item.title} className="p-4 bg-[#FBFBF8] border border-[#D5DCD2] rounded-sm flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-[#32745A] shrink-0 mt-0.5" />
            <div>
              <h2 className="font-display text-base font-bold text-[#173D32]">{item.title}</h2>
              <p className="text-sm text-[#4A554E] mt-1">{item.detail}</p>
            </div>
          </div>
        ))}
      </div>
    </LegalPageShell>
  );
}
