import { api } from './api';

const samples = [
  {
    slug: 'booking-portal',
    title: 'Appointment Booking Portal',
    tagline: 'A responsive booking flow for customers and a calendar for staff.',
    description: 'A reference for a service business that needs online scheduling. Customers choose a service, pick an available slot, and review their booking. A separate staff view shows upcoming appointments and blocked times.',
    techStack: ['React', 'Node.js', 'PostgreSQL'],
    deliverables: ['Service and slot picker', 'Booking confirmation', 'Staff calendar'],
  },
  {
    slug: 'field-service-app',
    title: 'Field Service Mobile App',
    tagline: 'An offline-friendly workflow for technicians to complete jobs on site.',
    description: 'A mobile app concept for teams working with intermittent connectivity. Technicians open assigned jobs, complete a checklist, and attach notes. The app keeps drafts on the device and shows which jobs still need to sync.',
    techStack: ['React Native', 'Expo', 'SQLite'],
    deliverables: ['Assigned job list', 'Offline checklist', 'Sync status'],
  },
  {
    slug: 'inventory-dashboard',
    title: 'Inventory & Orders Dashboard',
    tagline: 'A single workspace for stock levels, incoming orders, and fulfillment.',
    description: 'A dashboard reference for a small operations team. The overview surfaces low stock and pending orders. Staff can filter inventory by location, inspect stock movements, and update fulfillment status.',
    techStack: ['Next.js', 'TypeScript', 'PostgreSQL'],
    deliverables: ['Stock overview', 'Order filters', 'Warehouse view'],
  },
  {
    slug: 'expense-app',
    title: 'Personal Expense Tracker',
    tagline: 'A mobile app for recording expenses and comparing monthly budgets.',
    description: 'A reference for a simple expense tracker with manual entry, category totals, and monthly spending limits. The entry flow uses a compact amount keypad, and the overview highlights categories approaching their budget.',
    techStack: ['Flutter', 'Dart', 'SQLite'],
    deliverables: ['Quick expense entry', 'Category breakdown', 'Monthly budget view'],
  },
  {
    slug: 'learning-portal',
    title: 'Course & Learning Portal',
    tagline: 'A web app for browsing lessons, resuming a course, and tracking progress.',
    description: 'A course portal concept with a catalog, a lesson viewer, and a learner dashboard. Progress appears by module, and a resume link takes the learner back to the last opened lesson.',
    techStack: ['React', 'Tailwind CSS', 'Supabase'],
    deliverables: ['Course catalog', 'Lesson viewer', 'Learning progress'],
  },
  {
    slug: 'energy-monitor',
    title: 'ESP32 Energy Monitor',
    tagline: 'An embedded telemetry reference with a web dashboard for sensor readings.',
    description: 'An electronics and web reference that traces readings from an ESP32 test rig through MQTT to a browser dashboard. The dashboard shows recent measurements and marks telemetry as stale when the device disconnects.',
    domain: 'iot',
    category: 'Electronics & IoT',
    techStack: ['ESP32', 'MQTT', 'React'],
    hardwareSpecs: { mcu: 'ESP32', voltage: '5 V USB' },
    deliverables: ['Sensor telemetry overview', 'MQTT message flow', 'Device status dashboard'],
  },
  {
    slug: 'technical-seo-growth',
    title: 'Technical SEO & Local Search Growth Playbook',
    tagline: 'Site speed optimization, structured schema, keyword architecture, and monthly search reporting.',
    description: 'A complete SEO engagement blueprint built for service businesses and growing stores. Covers Core Web Vitals fixes, clean metadata and JSON-LD schema, high-intent landing pages, Google Business Profile optimization, and Search Console tracking.',
    domain: 'marketing',
    category: 'SEO & Digital Marketing',
    techStack: ['Technical SEO', 'GA4', 'Search Console', 'Schema Markup'],
    deliverables: ['Full technical SEO audit', 'Keyword & content roadmap', 'On-page & schema implementation', 'GA4 + Search Console dashboard'],
  },
  {
    slug: 'digital-ads-funnel',
    title: 'Performance Ads & Lead Funnel Campaign',
    tagline: 'Targeted Google & Meta ad campaigns paired with conversion-focused landing pages and call tracking.',
    description: 'An end-to-end digital marketing system designed to turn ad spend into qualified leads. Includes audience research, ad copy and creative testing, conversion pixel setup, landing page CRO, and weekly ROI reporting.',
    domain: 'marketing',
    category: 'SEO & Digital Marketing',
    techStack: ['Google Ads', 'Meta Ads', 'GA4', 'Tag Manager'],
    deliverables: ['Campaign & audience setup', 'Conversion pixel tracking', 'High-converting landing page', 'Weekly ROI & CPL report'],
  },
].map((sample) => ({
  domain: 'it',
  category: 'Web & App Development',
  ...sample,
  _id: `sample-${sample.slug}`,
  isSample: true,
}));

export async function getGalleryProjects(filters = {}) {
  const { domain, search } = filters;
  const keyword = search?.trim().toLowerCase() || '';

  try {
    const { projects } = await api.getProjects(filters);
    return projects || [];
  } catch (error) {
    // Only fall back to local starter samples when the backend server is unreachable
    const references = samples.filter(
      (project) =>
        (!domain || domain === 'all' || project.domain === domain) &&
        [project.title, project.tagline, project.category, ...project.techStack].some((value) =>
          value.toLowerCase().includes(keyword)
        )
    );
    if (references.length || !keyword) return references;
    throw error;
  }
}
