import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { usePageSEO } from '../utils/usePageSEO';

export default function PrivacyPolicyPage() {
  usePageSEO({
    title: 'Privacy Policy | Kolab Engineer',
    description:
      'How Kolab Engineer collects, protects, and uses project inquiry details with strict confidentiality and zero third-party data selling.',
    path: '/privacy-policy',
  });

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="market-card rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-10">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">
          <ShieldCheck className="h-3.5 w-3.5" />
          Privacy &amp; Confidentiality
        </span>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">Privacy Policy</h1>
        <p className="mt-2 font-mono text-xs text-slate-400">Last updated: December 2026</p>

        <div className="mt-6 space-y-6 text-sm leading-relaxed text-slate-600">
          <section>
            <h2 className="text-base font-extrabold text-slate-900">1. Information We Collect</h2>
            <p className="mt-1.5">
              When you submit a project inquiry or connect with us through Kolab Engineer, we collect only the details
              you voluntarily share: your name, email address, optional phone/WhatsApp number, service interest,
              estimated budget/timeline, and project brief.
            </p>
          </section>

          <section>
            <h2 className="text-base font-extrabold text-slate-900">2. How We Use Your Details</h2>
            <p className="mt-1.5">
              Your contact information and project specifications are used exclusively to review your scope, reply with
              an estimate, and communicate regarding your build. We <strong>never sell, rent, or spam</strong> your
              email address or phone number.
            </p>
          </section>

          <section>
            <h2 className="text-base font-extrabold text-slate-900">3. Idea &amp; Hardware Confidentiality (NDA)</h2>
            <p className="mt-1.5">
              Software specifications, circuit schematics, BOM lists, and startup ideas shared through our forms are
              treated as strictly confidential. Formal mutual NDAs are available on request before detailed technical
              discovery.
            </p>
          </section>

          <section>
            <h2 className="text-base font-extrabold text-slate-900">4. Data Deletion &amp; Contact</h2>
            <p className="mt-1.5">
              You may request removal of your inquiry details at any time by contacting us via our{' '}
              <Link to="/contact" className="font-semibold text-indigo-700 underline">
                Contact page
              </Link>{' '}
              or WhatsApp at <strong className="text-slate-900">+91 70017 98477</strong>.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
