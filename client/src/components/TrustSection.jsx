import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Clock,
  FileCheck2,
  Lock,
  Milestone,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { api } from '../utils/api';

const GUARANTEES = [
  {
    icon: FileCheck2,
    title: '100% File & IP Ownership',
    desc: 'Full source repos, PCB Gerbers, BOM spreadsheets, and ad accounts stay completely yours.',
  },
  {
    icon: Lock,
    title: 'NDA Ready on Day One',
    desc: 'Hardware schematics, startup specs, and business data stay strictly confidential.',
  },
  {
    icon: Milestone,
    title: 'Milestone-Based Delivery',
    desc: 'Review clickable demos and live tracking milestones before moving to the next phase.',
  },
  {
    icon: Clock,
    title: 'Direct 24h Engineer Reply',
    desc: 'Talk directly to the engineers building your product — zero agency middlemen.',
  },
];

const FALLBACK_REVIEWS = [
  {
    _id: 'rev-1',
    clientName: 'Rohan Kulkarni',
    role: 'Co-Founder',
    company: 'GridPulse Energy',
    service: 'Electronics & IoT',
    quote:
      'Kolab Engineer handled both our 4-layer ESP32 board and the React cloud dashboard under one roof. The PCB worked cleanly on the first fabrication spin.',
    outcome: 'Worked on 1st PCB spin',
    rating: 5,
  },
  {
    _id: 'rev-2',
    clientName: 'Ananya Chatterjee',
    role: 'Director',
    company: 'CareSync Clinics',
    service: 'Web App & Technical SEO',
    quote:
      'Our old site was slow and invisible on Google. They rebuilt the booking web app, fixed Core Web Vitals, and structured our local SEO — inquiries doubled within two months.',
    outcome: '2.4× organic inquiries',
    rating: 5,
  },
  {
    _id: 'rev-3',
    clientName: 'David Park',
    role: 'Product Lead',
    company: 'Kinetix Labs',
    service: 'Full-Stack MERN & Growth',
    quote:
      'Direct communication with actual engineers instead of account managers made every milestone fast and transparent. Full Git handover with clean docs.',
    outcome: 'Shipped in 3 weeks',
    rating: 5,
  },
];

export default function TrustSection() {
  const reduceMotion = useReducedMotion();
  const [reviews, setReviews] = useState(FALLBACK_REVIEWS);

  useEffect(() => {
    let active = true;
    api
      .getTestimonials()
      .then((res) => {
        if (active && Array.isArray(res.testimonials) && res.testimonials.length > 0) {
          setReviews(res.testimonials);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return (
    <section aria-labelledby="trust-heading" className="mx-auto max-w-7xl px-4 pt-20 sm:px-6 lg:px-8">
      {/* 4 TRUST GUARANTEES STRIP */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {GUARANTEES.map(({ icon: Icon, title, desc }, idx) => (
          <motion.div
            key={title}
            initial={{ opacity: 0, y: reduceMotion ? 0 : 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.3, delay: idx * 0.05 }}
            className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-soft"
          >
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-50 text-indigo-700">
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <h3 className="mt-3.5 text-sm font-extrabold text-slate-900">{title}</h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">{desc}</p>
          </motion.div>
        ))}
      </div>

      {/* CLIENT TESTIMONIALS */}
      <div className="mt-12">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700">
              <ShieldCheck className="h-3.5 w-3.5" />
              Verified Client Outcomes
            </span>
            <h2 id="trust-heading" className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Trusted by founders &amp; engineering teams
            </h2>
          </div>

          <Link
            to="/track"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-indigo-700 hover:text-indigo-800"
          >
            Already a client? Track your project <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {reviews.slice(0, 6).map((rev, idx) => (
            <motion.article
              key={rev._id || rev.clientName}
              initial={{ opacity: 0, y: reduceMotion ? 0 : 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.32, delay: idx * 0.06 }}
              className="market-card flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-6"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-0.5 text-amber-400" aria-label={`${rev.rating || 5} out of 5 stars`}>
                    {Array.from({ length: rev.rating || 5 }).map((_, i) => (
                      <Star key={i} className="h-3.5 w-3.5 fill-current" />
                    ))}
                  </div>
                  {rev.outcome && (
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                      {rev.outcome}
                    </span>
                  )}
                </div>

                <p className="mt-4 text-sm leading-relaxed text-slate-700">&ldquo;{rev.quote}&rdquo;</p>
              </div>

              <div className="mt-5 border-t border-slate-100 pt-4">
                <p className="text-sm font-bold text-slate-900">{rev.clientName}</p>
                <p className="text-xs text-slate-500">
                  {rev.role}
                  {rev.company ? ` · ${rev.company}` : ''} — <span className="font-semibold text-indigo-700">{rev.service}</span>
                </p>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
