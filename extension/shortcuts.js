// Shared shortcut registry, used by both popup.js and content.js.
// Keep entries to stable, top-level URLs — McMaster's PeopleSoft-based
// Mosaic pages use session-specific deep links that break across sessions.
(function (root) {
  root.MACIFY_SHORTCUTS = [
    {
      id: 'oscarplus-home',
      label: 'OSCARplus Home',
      description: 'Careers & experiential education portal',
      url: 'https://www.oscarplusmcmaster.ca/',
      category: 'OSCARplus',
      keywords: ['coop', 'co-op', 'career', 'oscar']
    },
    {
      id: 'oscarplus-job-board',
      label: 'Co-op Job Board',
      description: 'Browse and apply to co-op postings',
      url: 'https://www.oscarplusmcmaster.ca/myAccount/eng/coop/postings.htm',
      category: 'OSCARplus',
      keywords: ['jobs', 'postings', 'coop', 'applications']
    },
    {
      id: 'oscarplus-events',
      label: 'Career Events & Workshops',
      description: 'Upcoming career events and workshops',
      url: 'https://www.oscarplusmcmaster.ca/myAccount/eng/engevents.htm',
      category: 'OSCARplus',
      keywords: ['events', 'workshops', 'calendar']
    },
    {
      id: 'oscarplus-engagement',
      label: 'Engagement Opportunities',
      description: 'Experiential and engagement opportunities',
      url: 'https://www.oscarplusmcmaster.ca/myAccount/eng/enginvolved/expOpp.htm',
      category: 'OSCARplus',
      keywords: ['engagement', 'volunteer', 'experience']
    },
    {
      id: 'mosaic-login',
      label: 'Mosaic Student Center',
      description: 'Sign in to enroll, view grades, and manage your account',
      url: 'https://mosaic.mcmaster.ca/psp/prcsprd/?cmd=login&languageCd=ENG',
      category: 'Mosaic',
      keywords: ['login', 'enroll', 'grades', 'timetable', 'finances', 'sis']
    },
    {
      id: 'mosaic-home',
      label: 'Mosaic Home',
      description: 'Mosaic landing page',
      url: 'https://mosaic.mcmaster.ca/',
      category: 'Mosaic',
      keywords: ['home', 'sis', 'peoplesoft']
    },
    {
      id: 'avenue-to-learn',
      label: 'Avenue to Learn',
      description: 'Course content, grades, and OWL',
      url: 'https://avenue.mcmaster.ca/',
      category: 'Learning',
      keywords: ['owl', 'a2l', 'courses', 'grades', 'd2l']
    },
    {
      id: 'library-home',
      label: 'McMaster Library',
      description: 'Search catalogues, databases, and book study rooms',
      url: 'https://library.mcmaster.ca/',
      category: 'Campus',
      keywords: ['books', 'study rooms', 'databases', 'research']
    },
    {
      id: 'registrar-home',
      label: 'Office of the Registrar',
      description: 'Enrolment, tuition, transcripts, and academic advising',
      url: 'https://registrar.mcmaster.ca/',
      category: 'Campus',
      keywords: ['tuition', 'transcripts', 'enrolment', 'advising', 'osap']
    },
    {
      id: 'msu-home',
      label: 'McMaster Students Union (MSU)',
      description: 'Clubs, services, and student government',
      url: 'https://msumcmaster.ca/',
      category: 'Campus',
      keywords: ['msu', 'clubs', 'student union', 'services']
    }
  ];
})(typeof window !== 'undefined' ? window : globalThis);
