import { Link } from 'react-router-dom';
import { FileCheck2 } from 'lucide-react';
import { usePageSEO } from '../utils/usePageSEO';

export default function TermsPage() {
  usePageSEO({
    title: 'Terms of Service | Kolab Engineer',
    description:
      'Transparent milestone engagement, intellectual property ownership, and handover terms for Kolab Engineer web, SEO, and electronics projects.',
    path: '/terms',
  });

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="market-card rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-10">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
          <FileCheck2 className="h-3.5 w-3.5" />
          Clear Engagement Terms
        </span>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">Terms of Service</h1>
        <p className="mt-2 font-mono text-xs text-slate-400">Last updated: December 2026</p>

        <div className="mt-6 space-y-6 text-sm leading-relaxed text-slate-600">
          <section>
            <h2 className="text-base font-extrabold text-slate-900">1. Project Scope &amp; Estimates</h2>
            <p className="mt-1.5">
              Interactive estimator figures displayed on this site are indicative ballpark ranges. Final fixed pricing
              and delivery milestones are confirmed in writing after reviewing your exact technical requirements.
            </p>
          </section>

          <section>
            <h2 className="text-base font-extrabold text-slate-900">2. Full Client Ownership &amp; Handover</h2>
            <p className="mt-1.5">
              Upon completion of agreed project milestones, clients receive full ownership of custom deliverables —
              including source code repositories, KiCad/Altium schematics, Gerber &amp; BOM manufacturing files, CAD
              models, and analytics/advertising accounts.
            </p>
          </section>

          <section>
            <h2 className="text-base font-extrabold text-slate-900">3. Milestone Review &amp; Revisions</h2>
            <p className="mt-1.5">
              Projects are delivered in transparent stages with live tracking codes so you can review progress early and
              request refinements before final handover.
            </p>
          </section>

          <section>
            <h2 className="text-base font-extrabold text-slate-900">4. Questions</h2>
            <p className="mt-1.5">
              Need a custom NDA or enterprise agreement? Reach out via{' '}
              <Link to="/contact" className="font-semibold text-indigo-700 underline">
                Connect with Us
              </Link>{' '}
              or call <strong className="text-slate-900">+91 70017 98477</strong>.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
