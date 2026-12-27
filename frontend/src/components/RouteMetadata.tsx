import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

interface MetaEntry {
  title: string;
  description: string;
}

const ROUTE_META: Array<{ match: RegExp; meta: MetaEntry }> = [
  {
    match: /^\/login$/,
    meta: {
      title: 'Sign In — SmartAttend',
      description: 'Sign in to SmartAttend to manage facial recognition attendance, classes, departments, and reports.',
    },
  },
  {
    match: /^\/forgot-password$/,
    meta: {
      title: 'Reset Password — SmartAttend',
      description: 'Request password reset instructions for your SmartAttend institutional account.',
    },
  },
  {
    match: /^\/reset-password$/,
    meta: {
      title: 'Set New Password — SmartAttend',
      description: 'Set a new secure password for your SmartAttend account.',
    },
  },
  {
    match: /^\/change-password$/,
    meta: {
      title: 'Change Password — SmartAttend',
      description: 'Update your SmartAttend password to keep your account secure.',
    },
  },
  {
    match: /^\/unauthorized$/,
    meta: {
      title: 'Access Denied — SmartAttend',
      description: 'You do not have permission to view this SmartAttend resource.',
    },
  },
  {
    match: /^\/admin$/,
    meta: {
      title: 'Admin Dashboard — SmartAttend',
      description: 'Overview of registered departments and Heads of Department across SmartAttend.',
    },
  },
  {
    match: /^\/admin\/departments$/,
    meta: {
      title: 'Departments — SmartAttend Admin',
      description: 'Create, edit, and manage academic departments in SmartAttend.',
    },
  },
  {
    match: /^\/admin\/hods$/,
    meta: {
      title: 'Heads of Department — SmartAttend Admin',
      description: 'Provision, update, deactivate, and reactivate Heads of Department.',
    },
  },
  {
    match: /^\/admin\/analytics$/,
    meta: {
      title: 'System Analytics — SmartAttend Admin',
      description: 'Global attendance analytics, departmental breakdowns, and CSV/PDF exports.',
    },
  },
  {
    match: /^\/admin\/test-face$/,
    meta: {
      title: 'Face Recognition Test — SmartAttend Admin',
      description: 'Benchmark facial detection and ArcFace matching on test classroom frames.',
    },
  },
  {
    match: /^\/hod$/,
    meta: {
      title: 'HOD Dashboard — SmartAttend',
      description: 'Departmental overview of teachers and enrolled students.',
    },
  },
  {
    match: /^\/hod\/teachers$/,
    meta: {
      title: 'Teachers — SmartAttend HOD',
      description: 'Manage faculty accounts inside your assigned department.',
    },
  },
  {
    match: /^\/hod\/students$/,
    meta: {
      title: 'Students — SmartAttend HOD',
      description: 'Enroll, edit, filter, and transfer students within your department.',
    },
  },
  {
    match: /^\/hod\/subjects$/,
    meta: {
      title: 'Subjects — SmartAttend HOD',
      description: 'Add and manage department subjects across semesters.',
    },
  },
  {
    match: /^\/teacher\/subjects$/,
    meta: {
      title: 'My Subjects — SmartAttend Teacher',
      description: 'Select the subjects you teach for attendance tracking.',
    },
  },
  {
    match: /^\/student\/subjects$/,
    meta: {
      title: 'My Subjects — SmartAttend Student',
      description: 'Select your enrolled subjects for the current semester.',
    },
  },
  {
    match: /^\/hod\/analytics$/,
    meta: {
      title: 'Department Analytics — SmartAttend HOD',
      description: 'Track section averages, low-attendance students, and export departmental reports.',
    },
  },
  {
    match: /^\/teacher$/,
    meta: {
      title: 'Teacher Portal — SmartAttend',
      description: 'Start attendance sessions and review class attendance metrics.',
    },
  },
  {
    match: /^\/teacher\/attendance$/,
    meta: {
      title: 'Attendance Portal — SmartAttend Teacher',
      description: 'Create and open daily classroom attendance sessions.',
    },
  },
  {
    match: /^\/teacher\/attendance\/[^/]+$/,
    meta: {
      title: 'Attendance Session — SmartAttend Teacher',
      description: 'Capture classroom frames, review face recognition matches, and submit attendance.',
    },
  },
  {
    match: /^\/teacher\/analytics$/,
    meta: {
      title: 'Class Analytics — SmartAttend Teacher',
      description: 'View student attendance summaries and export CSV/PDF class reports.',
    },
  },
  {
    match: /^\/student$/,
    meta: {
      title: 'Student Portal — SmartAttend',
      description: 'Check your biometric Face ID status and attendance overview.',
    },
  },
  {
    match: /^\/student\/attendance$/,
    meta: {
      title: 'My Attendance — SmartAttend Student',
      description: 'Review your submitted attendance history and download personal reports.',
    },
  },
  {
    match: /^\/student\/face-registration$/,
    meta: {
      title: 'Face ID Registration — SmartAttend Student',
      description: 'Securely register your facial biometrics for automated attendance.',
    },
  },
];

const DEFAULT_META: MetaEntry = {
  title: 'SmartAttend — Facial Recognition Attendance Management',
  description: 'SmartAttend automates college attendance securely using facial recognition, role-based dashboards, and instant reporting.',
};

function setMetaTag(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function RouteMetadata() {
  const { pathname } = useLocation();

  useEffect(() => {
    const entry = ROUTE_META.find((r) => r.match.test(pathname))?.meta ?? DEFAULT_META;
    const canonicalUrl = `${window.location.origin}${pathname}`;
    const ogImageUrl = `${window.location.origin}/og-image.png`;

    document.title = entry.title;
    setMetaTag('name', 'description', entry.description);
    setMetaTag('property', 'og:title', entry.title);
    setMetaTag('property', 'og:description', entry.description);
    setMetaTag('property', 'og:url', canonicalUrl);
    setMetaTag('property', 'og:image', ogImageUrl);
    setMetaTag('name', 'twitter:title', entry.title);
    setMetaTag('name', 'twitter:description', entry.description);
    setMetaTag('name', 'twitter:image', ogImageUrl);

    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalUrl);
  }, [pathname]);

  return null;
}
