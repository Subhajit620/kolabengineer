import { Link } from 'react-router-dom';
import BrandLogo from './BrandLogo';

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 pb-24 pt-12 sm:px-6 sm:pb-12 lg:px-8">
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4 md:gap-10">
          <div className="col-span-2">
            <Link to="/" className="group inline-flex items-center rounded-xl">
              <BrandLogo variant="footer" showTagline />
            </Link>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-500">
              Website and mobile app development, SEO &amp; digital marketing, and hands-on electronics and embedded projects.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-600">
              <a
                href="tel:+917001798477"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 transition hover:border-indigo-300 hover:text-indigo-700"
              >
                Call: +91 70017 98477
              </a>
              <a
                href="https://wa.me/917001798477"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-emerald-700 transition hover:bg-emerald-600 hover:text-white"
              >
                WhatsApp Chat
              </a>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Disciplines</h4>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-600">
              <li>
                <Link to="/projects?domain=it" className="hover:text-indigo-600">
                  Web & App Development
                </Link>
              </li>
              <li>
                <Link to="/projects?domain=marketing" className="hover:text-indigo-600">
                  SEO & Digital Marketing
                </Link>
              </li>
              <li>
                <Link to="/projects?domain=iot" className="hover:text-indigo-600">
                  IoT & Embedded
                </Link>
              </li>
              <li>
                <Link to="/projects?domain=electronics" className="hover:text-indigo-600">
                  Electronics & PCB
                </Link>
              </li>
              <li>
                <Link to="/projects?domain=robotics" className="hover:text-indigo-600">
                  Robotics & Automation
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Platform</h4>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-600">
              <li>
                <Link to="/blogs" className="hover:text-indigo-600">
                  Blogs
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-indigo-600">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/track" className="hover:text-indigo-600">
                  Track Project
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-indigo-600">
                  Contact
                </Link>
              </li>
              <li>
                <Link to="/admin/login" className="hover:text-indigo-600">
                  Admin Login
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-100 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>© {new Date().getFullYear()} Kolab Engineer. Innovation for the nation.</p>
          <div className="flex flex-wrap items-center gap-4">
            <Link to="/privacy-policy" className="hover:text-indigo-600">
              Privacy Policy
            </Link>
            <Link to="/terms" className="hover:text-indigo-600">
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
