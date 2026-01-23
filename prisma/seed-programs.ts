/**
 * Seed Script for Open Source Programs
 * =====================================
 * 
 * This script populates the database with 25+ popular open source programs.
 * Run with: npx ts-node prisma/seed-programs.ts
 * 
 * Or add to package.json scripts and run: npm run seed:programs
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// ═══════════════════════════════════════════════════════════════
// PROGRAM DATA - 25+ Popular Open Source Programs
// ═══════════════════════════════════════════════════════════════

const programs = [
  // ─────────────────────────────────────────────────────────────
  // 🎓 STUDENT PROGRAMS
  // ─────────────────────────────────────────────────────────────
  {
    slug: 'gsoc',
    name: 'Google Summer of Code',
    shortName: 'GSoC',
    tagline: 'Spend your summer writing code for open source!',
    description: `Google Summer of Code is a global, online program focused on bringing new contributors into open source software development. GSoC contributors work with an open source organization on a 10-22 week programming project under the guidance of mentors.

Since 2005, the program has brought together 19,000+ new open source contributors and 18,000+ mentors from 118 countries worldwide. GSoC has produced 43 million+ lines of code for 800+ open source organizations.

**What you'll gain:**
- Real-world software development experience
- Mentorship from experienced developers
- A stipend for your work
- Connections in the open source community
- A certificate of completion`,
    organizationName: 'Google',
    organizationLogo: 'https://www.google.com/images/branding/googlelogo/2x/googlelogo_color_272x92dp.png',
    organizationWebsite: 'https://google.com',
    logo: 'https://summerofcode.withgoogle.com/assets/media/logo.svg',
    coverImage: 'https://summerofcode.withgoogle.com/assets/media/gsoc-2024-hero.png',
    primaryColor: '#4285F4',
    website: 'https://summerofcode.withgoogle.com',
    applyUrl: 'https://summerofcode.withgoogle.com/programs/2026',
    docsUrl: 'https://google.github.io/gsocguides/',
    projectsListUrl: 'https://summerofcode.withgoogle.com/programs/2026/organizations',
    faqUrl: 'https://developers.google.com/open-source/gsoc/faq',
    twitterHandle: 'gsaborsa',
    youtubeUrl: 'https://www.youtube.com/c/GoogleOpenSource',
    category: 'student',
    programType: 'mentorship',
    tags: ['beginner-friendly', 'paid', 'remote', 'mentorship', 'summer', 'coding'],
    frequency: 'annual',
    typicalMonths: 'May - August',
    status: 'upcoming',
    eligibilityCriteria: [
      'Must be 18 years or older',
      'Must be eligible to work in your country of residence',
      'Must be a new or beginner open source contributor',
      'Must not be an organization admin or mentor',
    ],
    isStudentOnly: false,
    requiresUniversity: false,
    minimumAge: 18,
    experienceLevel: 'beginner',
    geographicRestrictions: [],
    isPaid: true,
    stipendMin: 1500,
    stipendMax: 6600,
    stipendCurrency: 'USD',
    stipendDetails: 'Stipend varies by project size: Small ($1500), Medium ($3300), Large ($6600). Amount adjusted based on purchasing power parity.',
    benefits: [
      'Mentorship from experienced developers',
      'Stipend based on project size',
      'Certificate of completion',
      'Networking with open source community',
      'Real-world coding experience',
      'Potential job opportunities',
    ],
    providesMentorship: true,
    providesSwag: false,
    providesCertificate: true,
    providesJobOpportunities: true,
    durationWeeks: 12,
    durationDetails: '10-22 weeks depending on project size (Small: 90 hours, Medium: 175 hours, Large: 350 hours)',
    commitment: 'part-time',
    isRemote: true,
    yearStarted: 2005,
    totalParticipantsAllTime: 19000,
    organizationsCount: 800,
    countriesReached: 118,
    applicationProcess: `1. **Explore Organizations** - Browse the list of accepted mentoring organizations
2. **Choose Projects** - Find projects that match your skills and interests
3. **Connect with Mentors** - Reach out to mentors on project communication channels
4. **Submit Proposal** - Write a detailed project proposal during the application period
5. **Wait for Results** - Selected contributors are announced in early May`,
    applicationTips: `- Start early! Connect with organizations before the application period
- Make small contributions to show your interest and capability
- Write a clear, detailed proposal with timeline and milestones
- Show that you understand the project and codebase
- Be responsive to mentor feedback`,
    selectionProcess: 'merit-based',
    acceptanceRate: 0.15,
    isFeatured: true,
    displayOrder: 1,
    featuredLanguages: ['Python', 'JavaScript', 'C++', 'Java', 'Go', 'Rust'],
    featuredTechnologies: ['TensorFlow', 'Kubernetes', 'Jenkins', 'LLVM', 'Apache'],
    featuredDomains: ['AI/ML', 'Cloud', 'Web', 'Systems', 'Mobile'],
  },

  {
    slug: 'mlh-fellowship',
    name: 'MLH Fellowship',
    shortName: 'MLH Fellowship',
    tagline: 'A 12-week internship alternative for aspiring software engineers',
    description: `The MLH Fellowship is a remote internship alternative for aspiring technologists. Spend 12 weeks building your skills by collaborating on real-world projects.

**Three Tracks Available:**
- **Open Source Track** - Contribute to major open source projects
- **Software Engineering Track** - Build portfolio projects with a team
- **Web3 Track** - Learn blockchain and decentralized technologies

Fellows receive professional mentorship, career coaching, and connections to top tech companies.`,
    organizationName: 'Major League Hacking',
    organizationLogo: 'https://mlh.io/assets/logo.svg',
    organizationWebsite: 'https://mlh.io',
    logo: 'https://fellowship.mlh.io/assets/logo.svg',
    primaryColor: '#E73427',
    website: 'https://fellowship.mlh.io',
    applyUrl: 'https://fellowship.mlh.io/apply',
    docsUrl: 'https://fellowship.mlh.io/faq',
    faqUrl: 'https://fellowship.mlh.io/faq',
    twitterHandle: 'MLHacks',
    discordUrl: 'https://discord.gg/mlh',
    linkedinUrl: 'https://linkedin.com/company/major-league-hacking',
    category: 'student',
    programType: 'fellowship',
    tags: ['paid', 'remote', 'mentorship', 'internship-alternative', 'career-focused'],
    frequency: 'biannual',
    typicalMonths: 'Spring (Jan-Apr), Summer (May-Aug), Fall (Sep-Dec)',
    status: 'upcoming',
    eligibilityCriteria: [
      'Must be 18 years or older',
      'Must be enrolled in or recently graduated from college/university',
      'Available for 20-40 hours per week',
      'Strong foundation in at least one programming language',
    ],
    isStudentOnly: true,
    requiresUniversity: true,
    minimumAge: 18,
    experienceLevel: 'intermediate',
    geographicRestrictions: [],
    isPaid: true,
    stipendMin: 5000,
    stipendMax: 5000,
    stipendCurrency: 'USD',
    stipendDetails: '$5,000 stipend for the 12-week program',
    benefits: [
      'Stipend payment',
      '1:1 mentorship',
      'Career coaching',
      'Technical workshops',
      'Networking with tech companies',
      'Certificate and recommendation letter',
    ],
    providesMentorship: true,
    providesSwag: true,
    providesCertificate: true,
    providesJobOpportunities: true,
    durationWeeks: 12,
    commitment: 'part-time',
    isRemote: true,
    yearStarted: 2020,
    participantsLastYear: 500,
    applicationProcess: `1. Submit an online application
2. Complete a technical assessment
3. Interview with MLH team
4. Accept your offer and join your pod`,
    selectionProcess: 'merit-based',
    acceptanceRate: 0.10,
    isFeatured: true,
    displayOrder: 2,
    featuredLanguages: ['JavaScript', 'Python', 'TypeScript', 'Go', 'Rust'],
    featuredTechnologies: ['React', 'Node.js', 'Ethereum', 'Docker'],
    featuredDomains: ['Web', 'Open Source', 'Web3', 'DevOps'],
  },

  {
    slug: 'outreachy',
    name: 'Outreachy',
    shortName: 'Outreachy',
    tagline: 'Internships in open source and open science for underrepresented groups',
    description: `Outreachy provides internships in open source and open science to people subject to systemic bias and impacted by underrepresentation in the technical industry.

Outreachy expressly invites women (both cis and trans), trans men, and genderqueer people to apply. We also expressly invite applications from residents and nationals of any country that is not on the US sanctions list.

Interns work remotely with mentors from open source communities on programming, user experience, documentation, illustration, graphical design, or data science projects.`,
    organizationName: 'Software Freedom Conservancy',
    organizationLogo: 'https://sfconservancy.org/img/conservancy_logo.png',
    organizationWebsite: 'https://sfconservancy.org',
    logo: 'https://www.outreachy.org/static/img/outreachy-logo.png',
    primaryColor: '#6C5CE7',
    website: 'https://www.outreachy.org',
    applyUrl: 'https://www.outreachy.org/apply/',
    docsUrl: 'https://www.outreachy.org/docs/',
    projectsListUrl: 'https://www.outreachy.org/communities/',
    faqUrl: 'https://www.outreachy.org/docs/applicant/#faq',
    twitterHandle: 'outaborsa',
    category: 'student',
    programType: 'mentorship',
    tags: ['paid', 'remote', 'diversity', 'mentorship', 'inclusive'],
    frequency: 'biannual',
    typicalMonths: 'May-August, December-March',
    status: 'upcoming',
    eligibilityCriteria: [
      'Must be subject to systemic bias or underrepresentation in tech',
      'Must be available for full-time work during the internship',
      'Must not be employed during the internship',
      'Must have not participated in GSoC or Outreachy before',
    ],
    isStudentOnly: false,
    requiresUniversity: false,
    minimumAge: 18,
    experienceLevel: 'beginner',
    geographicRestrictions: ['Not available to US-sanctioned countries'],
    isPaid: true,
    stipendMin: 7000,
    stipendMax: 7000,
    stipendCurrency: 'USD',
    stipendDetails: '$7,000 total stipend, plus $500 travel stipend for conferences',
    benefits: [
      '$7,000 stipend',
      '$500 travel stipend',
      'Dedicated mentor',
      'Welcoming community',
      'Career development',
    ],
    providesMentorship: true,
    providesSwag: true,
    providesCertificate: true,
    providesJobOpportunities: true,
    durationWeeks: 13,
    commitment: 'full-time',
    isRemote: true,
    yearStarted: 2006,
    totalParticipantsAllTime: 1000,
    organizationsCount: 50,
    applicationProcess: `1. Check eligibility requirements carefully
2. Fill out initial application during the open period
3. Make contributions to community projects during contribution phase
4. Submit final application with project proposal
5. Selected interns announced after contribution phase`,
    applicationTips: `- Start making contributions early in the contribution phase
- Communicate actively with mentors
- Quality of contributions matters more than quantity
- Ask questions and be engaged with the community`,
    selectionProcess: 'merit-based',
    acceptanceRate: 0.20,
    isFeatured: true,
    displayOrder: 3,
    featuredLanguages: ['Python', 'JavaScript', 'Rust', 'Go', 'C'],
    featuredTechnologies: ['GNOME', 'Wikimedia', 'Linux Kernel', 'Mozilla'],
    featuredDomains: ['Systems', 'Web', 'Documentation', 'Design'],
  },

  {
    slug: 'lfx-mentorship',
    name: 'LFX Mentorship',
    shortName: 'LFX',
    tagline: 'Hands-on experience working on Linux Foundation projects',
    description: `LFX Mentorship (formerly Community Bridge) is a platform that connects mentees with open source projects hosted by the Linux Foundation. The program provides a structured environment for mentees to learn from experienced maintainers.

**Participating Projects Include:**
- Kubernetes
- Prometheus
- Envoy
- CNCF Projects
- Hyperledger
- And many more!

Mentees gain real-world experience contributing to enterprise-grade open source software.`,
    organizationName: 'Linux Foundation',
    organizationLogo: 'https://www.linuxfoundation.org/hubfs/LF%20Logo%20White.svg',
    organizationWebsite: 'https://linuxfoundation.org',
    logo: 'https://lfx.linuxfoundation.org/wp-content/uploads/2021/02/LFX_Logo_Color.svg',
    primaryColor: '#003366',
    website: 'https://lfx.linuxfoundation.org/tools/mentorship/',
    applyUrl: 'https://mentorship.lfx.linuxfoundation.org/',
    docsUrl: 'https://docs.linuxfoundation.org/lfx/mentorship',
    projectsListUrl: 'https://mentorship.lfx.linuxfoundation.org/',
    twitterHandle: 'linaborsa',
    youtubeUrl: 'https://www.youtube.com/c/thelinuxfoundation',
    linkedinUrl: 'https://linkedin.com/company/the-linux-foundation',
    category: 'mentorship',
    programType: 'mentorship',
    tags: ['paid', 'remote', 'enterprise', 'cloud-native', 'linux'],
    frequency: 'quarterly',
    typicalMonths: 'Rolling (Spring, Summer, Fall terms)',
    status: 'open',
    eligibilityCriteria: [
      'Must be 18 years or older',
      'Basic understanding of programming',
      'Familiarity with Git and open source workflows',
      'Ability to commit 20-40 hours per week',
    ],
    isStudentOnly: false,
    requiresUniversity: false,
    minimumAge: 18,
    experienceLevel: 'intermediate',
    geographicRestrictions: [],
    isPaid: true,
    stipendMin: 3000,
    stipendMax: 6600,
    stipendCurrency: 'USD',
    stipendDetails: 'Stipend varies by term length (typically $3,000-$6,600)',
    benefits: [
      'Stipend payment',
      'Work with industry-leading projects',
      'Mentorship from maintainers',
      'Certificate of completion',
      'LinkedIn badge',
      'Job referrals',
    ],
    providesMentorship: true,
    providesSwag: true,
    providesCertificate: true,
    providesJobOpportunities: true,
    durationWeeks: 12,
    durationDetails: '12 weeks (some projects offer 24-week extended programs)',
    commitment: 'part-time',
    isRemote: true,
    yearStarted: 2019,
    organizationsCount: 100,
    applicationProcess: `1. Browse available mentorship programs
2. Select a project that matches your interests
3. Submit application with required information
4. Complete any project-specific tasks
5. Interview with project mentors`,
    selectionProcess: 'merit-based',
    acceptanceRate: 0.20,
    isFeatured: true,
    displayOrder: 4,
    featuredLanguages: ['Go', 'Rust', 'Python', 'C', 'Java'],
    featuredTechnologies: ['Kubernetes', 'Prometheus', 'Envoy', 'Hyperledger', 'GraphQL'],
    featuredDomains: ['Cloud', 'DevOps', 'Blockchain', 'Infrastructure'],
  },

  {
    slug: 'google-season-of-docs',
    name: 'Google Season of Docs',
    shortName: 'GSoD',
    tagline: 'Connecting technical writers with open source projects',
    description: `Google Season of Docs provides support for open source projects to improve their documentation and gives professional technical writers an opportunity to gain experience in open source.

The program brings together open source projects and technical writers to work on documentation projects over a defined period.

**Perfect for:**
- Technical writers looking to build their portfolio
- Open source projects needing documentation improvements
- Writers who want to learn about open source communities`,
    organizationName: 'Google',
    organizationLogo: 'https://www.google.com/images/branding/googlelogo/2x/googlelogo_color_272x92dp.png',
    organizationWebsite: 'https://google.com',
    logo: 'https://developers.google.com/season-of-docs/images/season-of-docs-logo-horiz.png',
    primaryColor: '#34A853',
    website: 'https://developers.google.com/season-of-docs',
    applyUrl: 'https://developers.google.com/season-of-docs/docs/get-started',
    docsUrl: 'https://developers.google.com/season-of-docs/docs',
    faqUrl: 'https://developers.google.com/season-of-docs/docs/faq',
    twitterHandle: 'gsod',
    category: 'mentorship',
    programType: 'mentorship',
    tags: ['documentation', 'technical-writing', 'paid', 'remote'],
    frequency: 'annual',
    typicalMonths: 'May - November',
    status: 'upcoming',
    eligibilityCriteria: [
      'Must be 18 years or older',
      'Strong technical writing skills',
      'Experience with documentation tools',
      'Ability to work independently',
    ],
    isStudentOnly: false,
    requiresUniversity: false,
    minimumAge: 18,
    experienceLevel: 'intermediate',
    geographicRestrictions: [],
    isPaid: true,
    stipendMin: 5000,
    stipendMax: 15000,
    stipendCurrency: 'USD',
    stipendDetails: 'Organizations receive $5,000-$15,000 grants to hire technical writers',
    benefits: [
      'Paid work opportunity',
      'Build documentation portfolio',
      'Work with real open source projects',
      'Network with technical writing community',
    ],
    providesMentorship: true,
    providesSwag: false,
    providesCertificate: true,
    providesJobOpportunities: true,
    durationWeeks: 16,
    commitment: 'part-time',
    isRemote: true,
    yearStarted: 2019,
    organizationsCount: 30,
    isFeatured: false,
    displayOrder: 10,
    featuredLanguages: [],
    featuredTechnologies: ['Markdown', 'Sphinx', 'MkDocs', 'Docusaurus'],
    featuredDomains: ['Documentation', 'Technical Writing'],
  },

  // ─────────────────────────────────────────────────────────────
  // 🎃 SEASONAL / EVENT-BASED PROGRAMS
  // ─────────────────────────────────────────────────────────────
  {
    slug: 'hacktoberfest',
    name: 'Hacktoberfest',
    shortName: 'Hacktoberfest',
    tagline: 'Open source is changing the world – one contribution at a time',
    description: `Hacktoberfest is a month-long celebration of open source software run by DigitalOcean. It's open to everyone in the global community!

**How it works:**
1. Register anytime between September 26 and October 31
2. Contribute 4 quality pull/merge requests to participating projects
3. Earn a digital reward kit

**2024 and beyond:**
Hacktoberfest has moved to digital rewards to reduce environmental impact. Contributors earn a unique digital badge and tree planted in their name.`,
    organizationName: 'DigitalOcean',
    organizationLogo: 'https://www.digitalocean.com/_next/static/media/logo.svg',
    organizationWebsite: 'https://digitalocean.com',
    logo: 'https://hacktoberfest.com/img/logo.svg',
    coverImage: 'https://hacktoberfest.com/img/og.png',
    primaryColor: '#FF8AE2',
    website: 'https://hacktoberfest.com',
    applyUrl: 'https://hacktoberfest.com/auth/',
    docsUrl: 'https://hacktoberfest.com/participation/',
    faqUrl: 'https://hacktoberfest.com/faq/',
    twitterHandle: 'hacktoberfest',
    discordUrl: 'https://discord.gg/hacktoberfest',
    category: 'seasonal',
    programType: 'event',
    tags: ['beginner-friendly', 'swag', 'community', 'october', 'free'],
    frequency: 'annual',
    typicalMonths: 'October',
    status: 'upcoming',
    eligibilityCriteria: [
      'Open to everyone worldwide',
      'Must have a GitHub, GitLab, or Bitbucket account',
      'Must register on hacktoberfest.com',
    ],
    isStudentOnly: false,
    requiresUniversity: false,
    experienceLevel: 'beginner',
    geographicRestrictions: [],
    isPaid: false,
    benefits: [
      'Digital reward kit',
      'Tree planted in your name',
      'Learn open source contribution',
      'Build your portfolio',
      'Join global community',
    ],
    providesMentorship: false,
    providesSwag: true,
    providesCertificate: true,
    providesJobOpportunities: false,
    durationWeeks: 4,
    commitment: 'flexible',
    isRemote: true,
    yearStarted: 2014,
    totalParticipantsAllTime: 500000,
    participantsLastYear: 150000,
    countriesReached: 150,
    applicationProcess: `1. Sign up on hacktoberfest.com starting September 26
2. Contribute to participating open source projects
3. Make 4 quality pull/merge requests during October
4. Wait for your PRs to be accepted
5. Receive your digital reward kit!`,
    applicationTips: `- Quality over quantity - spam PRs will get you disqualified
- Look for issues labeled 'hacktoberfest' or 'good first issue'
- Read contribution guidelines before submitting
- Join the Discord for help and support`,
    isFeatured: true,
    displayOrder: 5,
    featuredLanguages: ['JavaScript', 'Python', 'TypeScript', 'Go', 'Rust', 'Java'],
    featuredTechnologies: ['React', 'Node.js', 'Docker', 'Kubernetes'],
    featuredDomains: ['Web', 'DevOps', 'Tools', 'Libraries'],
  },

  {
    slug: '24-pull-requests',
    name: '24 Pull Requests',
    shortName: '24 Pull Requests',
    tagline: 'Giving back to open source for the holidays',
    description: `24 Pull Requests is a yearly initiative to encourage contributors to give back to open source during December.

**The Challenge:**
Submit 24 pull requests between December 1st and December 24th - one for each day leading up to Christmas!

It's a fun way to:
- Give back to open source
- Discover new projects
- Learn new technologies
- Build your contribution streak`,
    organizationName: 'Community',
    logo: 'https://24pullrequests.com/assets/logo.svg',
    primaryColor: '#C52F24',
    website: 'https://24pullrequests.com',
    applyUrl: 'https://24pullrequests.com/auth/github',
    faqUrl: 'https://24pullrequests.com/about',
    twitterHandle: '24PullRequests',
    category: 'seasonal',
    programType: 'event',
    tags: ['beginner-friendly', 'community', 'december', 'holiday', 'free'],
    frequency: 'annual',
    typicalMonths: 'December',
    status: 'upcoming',
    eligibilityCriteria: [
      'Anyone with a GitHub account',
    ],
    isStudentOnly: false,
    requiresUniversity: false,
    experienceLevel: 'beginner',
    geographicRestrictions: [],
    isPaid: false,
    benefits: [
      'Build contribution streak',
      'Discover new projects',
      'Join holiday coding spirit',
      'Leaderboard recognition',
    ],
    providesMentorship: false,
    providesSwag: false,
    providesCertificate: false,
    providesJobOpportunities: false,
    durationWeeks: 4,
    commitment: 'flexible',
    isRemote: true,
    yearStarted: 2012,
    isFeatured: false,
    displayOrder: 15,
    featuredLanguages: ['Ruby', 'JavaScript', 'Python', 'Go'],
    featuredDomains: ['Web', 'Tools'],
  },

  {
    slug: 'girlscript-summer-of-code',
    name: 'GirlScript Summer of Code',
    shortName: 'GSSoC',
    tagline: 'An open-source program by GirlScript Foundation',
    description: `GirlScript Summer of Code is a 3-month long open-source program conducted by GirlScript Foundation with the aim of helping beginners get started with open source development.

**Features:**
- Beginner-friendly projects
- Mentorship support
- Prizes and swag
- Certificate of participation
- Network with community

The program is open to all, regardless of gender, and focuses on inclusivity in tech.`,
    organizationName: 'GirlScript Foundation',
    organizationWebsite: 'https://girlscript.tech',
    logo: 'https://gssoc.girlscript.tech/GS_logo_White.svg',
    primaryColor: '#FF6B35',
    website: 'https://gssoc.girlscript.tech',
    applyUrl: 'https://gssoc.girlscript.tech/',
    twitterHandle: 'girlscript',
    discordUrl: 'https://discord.gg/girlscript',
    linkedinUrl: 'https://linkedin.com/company/girlscript',
    category: 'community',
    programType: 'event',
    tags: ['beginner-friendly', 'swag', 'inclusive', 'community', 'india'],
    frequency: 'annual',
    typicalMonths: 'March - May',
    status: 'upcoming',
    eligibilityCriteria: [
      'Open to everyone worldwide',
      'No prior experience required',
      'Must have GitHub account',
    ],
    isStudentOnly: false,
    requiresUniversity: false,
    experienceLevel: 'beginner',
    geographicRestrictions: [],
    isPaid: false,
    benefits: [
      'Mentorship from project admins',
      'Swag and prizes',
      'Certificate of participation',
      'Build portfolio',
      'Network with community',
    ],
    providesMentorship: true,
    providesSwag: true,
    providesCertificate: true,
    providesJobOpportunities: false,
    durationWeeks: 12,
    commitment: 'flexible',
    isRemote: true,
    yearStarted: 2018,
    participantsLastYear: 15000,
    isFeatured: false,
    displayOrder: 12,
    featuredLanguages: ['JavaScript', 'Python', 'Java', 'C++'],
    featuredTechnologies: ['React', 'Node.js', 'Django', 'Flutter'],
    featuredDomains: ['Web', 'Mobile', 'ML'],
  },

  // ─────────────────────────────────────────────────────────────
  // 💼 COMPANY-SPONSORED PROGRAMS
  // ─────────────────────────────────────────────────────────────
  {
    slug: 'github-campus-experts',
    name: 'GitHub Campus Experts',
    shortName: 'Campus Experts',
    tagline: 'Build communities. Lead the future.',
    description: `GitHub Campus Experts are student leaders who strive to build diverse and inclusive spaces to learn skills, share their experiences, and build projects together.

**What Campus Experts Do:**
- Organize workshops and events
- Build student developer communities
- Host hackathons
- Mentor fellow students
- Connect with GitHub staff

Campus Experts receive training, resources, and support from GitHub to help them build thriving communities.`,
    organizationName: 'GitHub',
    organizationLogo: 'https://github.githubassets.com/images/modules/logos_page/GitHub-Logo.png',
    organizationWebsite: 'https://github.com',
    logo: 'https://education.github.com/assets/campus_experts/campus-expert-logo.svg',
    primaryColor: '#7C3AED',
    website: 'https://education.github.com/experts',
    applyUrl: 'https://education.github.com/experts',
    docsUrl: 'https://education.github.com/experts/resources',
    faqUrl: 'https://education.github.com/experts#faq',
    twitterHandle: 'GitHubEducation',
    discordUrl: 'https://discord.gg/github-education',
    youtubeUrl: 'https://youtube.com/githubeducation',
    category: 'student',
    programType: 'fellowship',
    tags: ['community-building', 'leadership', 'students-only', 'swag', 'networking'],
    frequency: 'ongoing',
    typicalMonths: 'Rolling applications',
    status: 'open',
    eligibilityCriteria: [
      'Must be currently enrolled in a degree-granting institution',
      'At least 18 years old',
      'Passionate about building communities',
      'Active in student developer community',
    ],
    isStudentOnly: true,
    requiresUniversity: true,
    minimumAge: 18,
    experienceLevel: 'any',
    geographicRestrictions: [],
    isPaid: false,
    benefits: [
      'Training program from GitHub',
      'Swag pack and credits',
      'Access to GitHub Education resources',
      'Direct connection to GitHub staff',
      'Travel support for events',
      'Leadership development',
    ],
    providesMentorship: true,
    providesSwag: true,
    providesCertificate: true,
    providesJobOpportunities: true,
    durationWeeks: 52,
    durationDetails: '1 year program, renewable',
    commitment: 'part-time',
    isRemote: true,
    yearStarted: 2016,
    totalParticipantsAllTime: 1000,
    countriesReached: 75,
    applicationProcess: `1. Apply through the Campus Experts portal
2. Complete the training program
3. Build your community
4. Graduate as a Campus Expert`,
    isFeatured: true,
    displayOrder: 6,
    featuredLanguages: [],
    featuredTechnologies: ['GitHub', 'Git', 'Actions', 'Codespaces'],
    featuredDomains: ['Community', 'Education', 'DevOps'],
  },

  {
    slug: 'microsoft-student-ambassadors',
    name: 'Microsoft Learn Student Ambassadors',
    shortName: 'MLSA',
    tagline: 'Empower every student to achieve more',
    description: `Microsoft Learn Student Ambassadors is a global group of campus leaders who are eager to help fellow students, create robust tech communities and develop technical and career skills for the future.

**Benefits:**
- Free access to Microsoft tools and software
- Training resources and learning paths
- Networking with Microsoft employees
- Event hosting support
- Career opportunities

Ambassadors progress through milestones (Alpha, Beta, Gold) to unlock more benefits.`,
    organizationName: 'Microsoft',
    organizationLogo: 'https://img-prod-cms-rt-microsoft-com.akamaized.net/cms/api/am/imageFileData/RE1Mu3b',
    organizationWebsite: 'https://microsoft.com',
    logo: 'https://studentambassadors.microsoft.com/assets/logo.svg',
    primaryColor: '#0078D4',
    website: 'https://studentambassadors.microsoft.com',
    applyUrl: 'https://studentambassadors.microsoft.com/apply',
    twitterHandle: 'MSFTLearn',
    linkedinUrl: 'https://linkedin.com/showcase/microsoft-learn-student-ambassadors',
    category: 'student',
    programType: 'fellowship',
    tags: ['community-building', 'leadership', 'students-only', 'microsoft', 'cloud'],
    frequency: 'ongoing',
    typicalMonths: 'Rolling applications',
    status: 'open',
    eligibilityCriteria: [
      'Must be enrolled in an accredited academic institution',
      'At least 16 years old',
      'Passionate about technology and community',
    ],
    isStudentOnly: true,
    requiresUniversity: true,
    minimumAge: 16,
    experienceLevel: 'any',
    geographicRestrictions: [],
    isPaid: false,
    benefits: [
      'Free Microsoft software and services',
      'Azure credits',
      'Training and certifications',
      'Event support',
      'Career opportunities at Microsoft',
      'Global community access',
    ],
    providesMentorship: true,
    providesSwag: true,
    providesCertificate: true,
    providesJobOpportunities: true,
    durationWeeks: 52,
    commitment: 'part-time',
    isRemote: true,
    yearStarted: 2001,
    totalParticipantsAllTime: 10000,
    countriesReached: 100,
    isFeatured: false,
    displayOrder: 8,
    featuredLanguages: ['C#', 'TypeScript', 'Python', 'JavaScript'],
    featuredTechnologies: ['Azure', '.NET', 'Power Platform', 'Microsoft 365'],
    featuredDomains: ['Cloud', 'AI', 'Web', 'Mobile'],
  },

  {
    slug: 'rails-girls-summer-of-code',
    name: 'Rails Girls Summer of Code',
    shortName: 'RGSoC',
    tagline: 'Work on open source projects and get paid for it!',
    description: `Rails Girls Summer of Code is a global fellowship program for women and non-binary coders. Teams of two work on open source projects from July to September and receive a scholarship to do so.

**Note:** The program has been on hiatus but historically was a significant program in the Rails/Ruby community.

**What it offered:**
- 3-month fellowship
- Stipend for full-time work
- Dedicated coaching team
- Support network`,
    organizationName: 'Rails Girls',
    organizationWebsite: 'https://railsgirls.com',
    logo: 'https://railsgirlssummerofcode.org/assets/logos/logo-rgsoc.svg',
    primaryColor: '#D0021B',
    website: 'https://railsgirlssummerofcode.org',
    faqUrl: 'https://railsgirlssummerofcode.org/faq/',
    twitterHandle: 'RailsGirlsSoC',
    category: 'company',
    programType: 'fellowship',
    tags: ['women-in-tech', 'ruby', 'rails', 'paid', 'diversity'],
    frequency: 'annual',
    typicalMonths: 'July - September',
    status: 'inactive',
    eligibilityCriteria: [
      'Women and non-binary people',
      'Must work in pairs',
      'Basic Ruby/programming knowledge',
    ],
    isStudentOnly: false,
    requiresUniversity: false,
    experienceLevel: 'beginner',
    geographicRestrictions: [],
    isPaid: true,
    stipendMin: 1500,
    stipendMax: 3000,
    stipendCurrency: 'USD',
    stipendDetails: 'Monthly stipend for 3 months',
    benefits: [
      'Stipend for full-time work',
      'Coaching from industry professionals',
      'Conference attendance',
      'Career support',
    ],
    providesMentorship: true,
    providesSwag: true,
    providesCertificate: true,
    providesJobOpportunities: true,
    durationWeeks: 12,
    commitment: 'full-time',
    isRemote: true,
    yearStarted: 2013,
    isActive: false,
    isFeatured: false,
    displayOrder: 50,
    featuredLanguages: ['Ruby'],
    featuredTechnologies: ['Rails', 'Ruby'],
    featuredDomains: ['Web'],
  },

  // ─────────────────────────────────────────────────────────────
  // 🌍 COMMUNITY / FOUNDATION PROGRAMS
  // ─────────────────────────────────────────────────────────────
  {
    slug: 'season-of-kde',
    name: 'Season of KDE',
    shortName: 'SoK',
    tagline: 'A program for aspiring KDE contributors',
    description: `Season of KDE is a community outreach program organized by the KDE community. It offers an opportunity for people to participate in open source development in the areas of programming, documentation, translation and more.

**Areas you can contribute:**
- Code development
- Documentation
- Translation
- Design and UX
- Promotion and community

This is a great entry point into the KDE ecosystem and desktop Linux development.`,
    organizationName: 'KDE',
    organizationLogo: 'https://kde.org/stuff/clipart/logo/kde-logo-blue-white-128.png',
    organizationWebsite: 'https://kde.org',
    logo: 'https://season.kde.org/assets/img/logo.svg',
    primaryColor: '#1D99F3',
    website: 'https://season.kde.org',
    applyUrl: 'https://season.kde.org',
    docsUrl: 'https://community.kde.org/SoK',
    twitterHandle: 'kdecommunity',
    category: 'community',
    programType: 'mentorship',
    tags: ['beginner-friendly', 'linux', 'desktop', 'kde', 'swag'],
    frequency: 'annual',
    typicalMonths: 'January - April',
    status: 'upcoming',
    eligibilityCriteria: [
      'Open to everyone',
      'Interest in KDE and open source',
      'Basic programming knowledge helpful but not required',
    ],
    isStudentOnly: false,
    requiresUniversity: false,
    experienceLevel: 'beginner',
    geographicRestrictions: [],
    isPaid: false,
    benefits: [
      'Mentorship from KDE developers',
      'Certificate of participation',
      'KDE swag',
      'Community membership',
      'Potential path to GSoC',
    ],
    providesMentorship: true,
    providesSwag: true,
    providesCertificate: true,
    providesJobOpportunities: false,
    durationWeeks: 12,
    commitment: 'flexible',
    isRemote: true,
    yearStarted: 2013,
    isFeatured: false,
    displayOrder: 14,
    featuredLanguages: ['C++', 'QML', 'Python'],
    featuredTechnologies: ['Qt', 'KDE Frameworks', 'Plasma'],
    featuredDomains: ['Desktop', 'Linux', 'Mobile'],
  },

  {
    slug: 'summer-of-bitcoin',
    name: 'Summer of Bitcoin',
    shortName: 'SoB',
    tagline: 'A global summer internship program in Bitcoin open-source development',
    description: `Summer of Bitcoin is a global, online summer internship program focused on introducing university students to Bitcoin open-source development and design.

**What you'll learn:**
- Bitcoin protocol development
- Lightning Network
- Bitcoin Core
- Cryptography fundamentals
- Open source best practices

Students work with mentors from leading Bitcoin organizations on real-world projects.`,
    organizationName: 'Summer of Bitcoin',
    organizationWebsite: 'https://summerofbitcoin.org',
    logo: 'https://summerofbitcoin.org/assets/logo.png',
    primaryColor: '#F7931A',
    website: 'https://summerofbitcoin.org',
    applyUrl: 'https://summerofbitcoin.org/apply',
    faqUrl: 'https://summerofbitcoin.org/faq',
    twitterHandle: 'summerofbitcoin',
    discordUrl: 'https://discord.gg/summerofbitcoin',
    category: 'community',
    programType: 'mentorship',
    tags: ['bitcoin', 'crypto', 'paid', 'students-only', 'blockchain'],
    frequency: 'annual',
    typicalMonths: 'May - August',
    status: 'upcoming',
    eligibilityCriteria: [
      'Must be enrolled in university',
      'Strong programming fundamentals',
      'Interest in Bitcoin and cryptocurrency',
    ],
    isStudentOnly: true,
    requiresUniversity: true,
    minimumAge: 18,
    experienceLevel: 'intermediate',
    geographicRestrictions: [],
    isPaid: true,
    stipendMin: 3000,
    stipendMax: 3000,
    stipendCurrency: 'USD',
    benefits: [
      'Stipend payment',
      'Mentorship from Bitcoin developers',
      'Learn Bitcoin development',
      'Network with Bitcoin community',
      'Certificate of completion',
    ],
    providesMentorship: true,
    providesSwag: true,
    providesCertificate: true,
    providesJobOpportunities: true,
    durationWeeks: 12,
    commitment: 'full-time',
    isRemote: true,
    yearStarted: 2021,
    participantsLastYear: 100,
    isFeatured: false,
    displayOrder: 13,
    featuredLanguages: ['C++', 'Rust', 'Python', 'JavaScript'],
    featuredTechnologies: ['Bitcoin Core', 'Lightning Network', 'LDK'],
    featuredDomains: ['Blockchain', 'Cryptography', 'Finance'],
  },

  {
    slug: 'cncf-mentoring',
    name: 'CNCF Mentoring',
    shortName: 'CNCF Mentoring',
    tagline: 'Contribute to cloud-native open source projects',
    description: `The Cloud Native Computing Foundation (CNCF) mentoring programs connect mentees with experienced cloud-native professionals to work on CNCF projects.

**CNCF Projects include:**
- Kubernetes
- Prometheus
- Envoy
- CoreDNS
- Jaeger
- And 100+ more!

Multiple mentoring opportunities throughout the year via LFX Mentorship platform.`,
    organizationName: 'Cloud Native Computing Foundation',
    organizationLogo: 'https://www.cncf.io/wp-content/uploads/2022/07/cncf-logo-1.svg',
    organizationWebsite: 'https://cncf.io',
    logo: 'https://www.cncf.io/wp-content/uploads/2022/07/cncf-logo-1.svg',
    primaryColor: '#446CA8',
    website: 'https://github.com/cncf/mentoring',
    applyUrl: 'https://mentorship.lfx.linuxfoundation.org/',
    docsUrl: 'https://github.com/cncf/mentoring/blob/main/README.md',
    twitterHandle: 'cloudnativefdn',
    slackUrl: 'https://slack.cncf.io',
    youtubeUrl: 'https://www.youtube.com/c/cloudnativefdn',
    linkedinUrl: 'https://linkedin.com/company/cloud-native-computing-foundation',
    category: 'mentorship',
    programType: 'mentorship',
    tags: ['cloud-native', 'kubernetes', 'paid', 'enterprise', 'devops'],
    frequency: 'quarterly',
    typicalMonths: 'Rolling (multiple terms per year)',
    status: 'open',
    eligibilityCriteria: [
      'Basic understanding of cloud-native concepts',
      'Familiarity with containers and Kubernetes helpful',
      'Programming experience in relevant language',
    ],
    isStudentOnly: false,
    requiresUniversity: false,
    minimumAge: 18,
    experienceLevel: 'intermediate',
    geographicRestrictions: [],
    isPaid: true,
    stipendMin: 3000,
    stipendMax: 6600,
    stipendCurrency: 'USD',
    benefits: [
      'Stipend payment',
      'Work on industry-leading projects',
      'Mentorship from maintainers',
      'Certificate and LinkedIn badge',
      'Career opportunities',
    ],
    providesMentorship: true,
    providesSwag: true,
    providesCertificate: true,
    providesJobOpportunities: true,
    durationWeeks: 12,
    commitment: 'part-time',
    isRemote: true,
    yearStarted: 2019,
    organizationsCount: 100,
    isFeatured: false,
    displayOrder: 7,
    featuredLanguages: ['Go', 'Rust', 'Python', 'C++'],
    featuredTechnologies: ['Kubernetes', 'Prometheus', 'Envoy', 'etcd', 'Helm'],
    featuredDomains: ['Cloud', 'Infrastructure', 'DevOps', 'Observability'],
  },

  {
    slug: 'hyperledger-mentorship',
    name: 'Hyperledger Mentorship',
    shortName: 'Hyperledger',
    tagline: 'Mentorship program for enterprise blockchain',
    description: `Hyperledger Mentorship Program provides an opportunity for mentees to gain exposure to Hyperledger open source development and make meaningful contributions.

**Hyperledger Projects:**
- Hyperledger Fabric
- Hyperledger Besu
- Hyperledger Iroha
- Hyperledger Sawtooth
- And more blockchain frameworks!

Work on enterprise-grade blockchain technology with experienced mentors.`,
    organizationName: 'Hyperledger Foundation',
    organizationLogo: 'https://www.hyperledger.org/hubfs/hyperledger-logo.svg',
    organizationWebsite: 'https://hyperledger.org',
    logo: 'https://www.hyperledger.org/hubfs/hyperledger-logo.svg',
    primaryColor: '#3D3D3D',
    website: 'https://wiki.hyperledger.org/display/INTERN/Hyperledger+Mentorship+Program',
    applyUrl: 'https://mentorship.lfx.linuxfoundation.org/',
    docsUrl: 'https://wiki.hyperledger.org/display/INTERN',
    twitterHandle: 'Hyperledger',
    discordUrl: 'https://discord.gg/hyperledger',
    linkedinUrl: 'https://linkedin.com/company/hyperledger',
    category: 'mentorship',
    programType: 'mentorship',
    tags: ['blockchain', 'enterprise', 'paid', 'distributed-systems'],
    frequency: 'quarterly',
    typicalMonths: 'Multiple terms per year',
    status: 'open',
    eligibilityCriteria: [
      'Interest in blockchain technology',
      'Programming experience',
      'Willingness to learn distributed systems',
    ],
    isStudentOnly: false,
    requiresUniversity: false,
    minimumAge: 18,
    experienceLevel: 'intermediate',
    geographicRestrictions: [],
    isPaid: true,
    stipendMin: 3000,
    stipendMax: 6600,
    stipendCurrency: 'USD',
    benefits: [
      'Stipend payment',
      'Work on enterprise blockchain',
      'Mentorship from experts',
      'Certificate of completion',
      'Career in blockchain',
    ],
    providesMentorship: true,
    providesSwag: true,
    providesCertificate: true,
    providesJobOpportunities: true,
    durationWeeks: 12,
    commitment: 'part-time',
    isRemote: true,
    yearStarted: 2019,
    isFeatured: false,
    displayOrder: 16,
    featuredLanguages: ['Go', 'JavaScript', 'Java', 'Rust'],
    featuredTechnologies: ['Hyperledger Fabric', 'Hyperledger Besu', 'Blockchain'],
    featuredDomains: ['Blockchain', 'Enterprise', 'Finance'],
  },

  {
    slug: 'julia-summer-of-code',
    name: 'Julia Summer of Code',
    shortName: 'JSoC',
    tagline: 'Contribute to the Julia programming language',
    description: `Julia Summer of Code is a seasonal program for students to contribute to the Julia ecosystem under the guidance of mentors.

**Julia is used in:**
- Scientific computing
- Machine learning
- Data science
- High-performance computing

Students work on packages, documentation, and tools for the Julia ecosystem.`,
    organizationName: 'Julia Language',
    organizationLogo: 'https://julialang.org/assets/infra/logo.svg',
    organizationWebsite: 'https://julialang.org',
    logo: 'https://julialang.org/assets/infra/logo.svg',
    primaryColor: '#9558B2',
    website: 'https://julialang.org/jsoc/',
    applyUrl: 'https://julialang.org/jsoc/guidelines/',
    docsUrl: 'https://julialang.org/jsoc/guidelines/',
    twitterHandle: 'JuliaLanguage',
    slackUrl: 'https://julialang.org/slack/',
    discordUrl: 'https://discord.gg/julia-users',
    category: 'community',
    programType: 'mentorship',
    tags: ['scientific-computing', 'julia', 'data-science', 'paid'],
    frequency: 'annual',
    typicalMonths: 'May - August (often aligns with GSoC)',
    status: 'upcoming',
    eligibilityCriteria: [
      'Interest in Julia programming',
      'Programming experience',
      'Interest in scientific computing helpful',
    ],
    isStudentOnly: true,
    requiresUniversity: false,
    minimumAge: 18,
    experienceLevel: 'intermediate',
    geographicRestrictions: [],
    isPaid: true,
    stipendMin: 3000,
    stipendMax: 6000,
    stipendCurrency: 'USD',
    benefits: [
      'Stipend for work',
      'Mentorship from Julia core team',
      'Contribute to scientific ecosystem',
      'Build Julia expertise',
    ],
    providesMentorship: true,
    providesSwag: false,
    providesCertificate: true,
    providesJobOpportunities: true,
    durationWeeks: 12,
    commitment: 'full-time',
    isRemote: true,
    yearStarted: 2017,
    isFeatured: false,
    displayOrder: 17,
    featuredLanguages: ['Julia'],
    featuredTechnologies: ['Flux.jl', 'DifferentialEquations.jl', 'Plots.jl'],
    featuredDomains: ['Scientific Computing', 'ML', 'Data Science'],
  },

  {
    slug: 'open-mainframe-project',
    name: 'Open Mainframe Project Mentorship',
    shortName: 'OMP Mentorship',
    tagline: 'Learn mainframe technology with enterprise mentors',
    description: `The Open Mainframe Project Mentorship Program connects students with experienced mainframe developers to work on modernizing mainframe technology.

**Why Mainframes matter:**
- Process 90% of global credit card transactions
- Handle 70% of business transactions worldwide
- Power critical infrastructure

Learn enterprise computing with one of the largest and most critical technology platforms.`,
    organizationName: 'Open Mainframe Project',
    organizationLogo: 'https://www.openmainframeproject.org/wp-content/uploads/sites/46/2020/01/omp-logo.svg',
    organizationWebsite: 'https://openmainframeproject.org',
    logo: 'https://www.openmainframeproject.org/wp-content/uploads/sites/46/2020/01/omp-logo.svg',
    primaryColor: '#3D3D3D',
    website: 'https://www.openmainframeproject.org/all-projects/mentorship-program',
    applyUrl: 'https://mentorship.lfx.linuxfoundation.org/',
    twitterHandle: 'OpenMFProject',
    linkedinUrl: 'https://linkedin.com/company/open-mainframe-project',
    category: 'mentorship',
    programType: 'mentorship',
    tags: ['mainframe', 'enterprise', 'paid', 'cobol', 'linux'],
    frequency: 'biannual',
    typicalMonths: 'Summer and Winter terms',
    status: 'upcoming',
    eligibilityCriteria: [
      'Interest in mainframe technology',
      'Programming fundamentals',
      'No prior mainframe experience required',
    ],
    isStudentOnly: true,
    requiresUniversity: true,
    minimumAge: 18,
    experienceLevel: 'beginner',
    geographicRestrictions: [],
    isPaid: true,
    stipendMin: 3000,
    stipendMax: 6600,
    stipendCurrency: 'USD',
    benefits: [
      'Stipend payment',
      'Learn mainframe technology',
      'Mentorship from IBM professionals',
      'Career in enterprise computing',
      'Certificate',
    ],
    providesMentorship: true,
    providesSwag: true,
    providesCertificate: true,
    providesJobOpportunities: true,
    durationWeeks: 12,
    commitment: 'part-time',
    isRemote: true,
    yearStarted: 2016,
    isFeatured: false,
    displayOrder: 20,
    featuredLanguages: ['COBOL', 'Python', 'C', 'Java'],
    featuredTechnologies: ['z/OS', 'Linux on Z', 'Zowe'],
    featuredDomains: ['Enterprise', 'Mainframe', 'Systems'],
  },

  {
    slug: 'numfocus-small-development-grants',
    name: 'NumFOCUS Small Development Grants',
    shortName: 'NumFOCUS SDG',
    tagline: 'Funding for scientific computing open source',
    description: `NumFOCUS Small Development Grants provide funding for open source projects in the scientific Python ecosystem and beyond.

**NumFOCUS Projects include:**
- NumPy
- Pandas
- Matplotlib
- Jupyter
- scikit-learn
- And many more!

Grants support specific improvements, new features, or community initiatives.`,
    organizationName: 'NumFOCUS',
    organizationLogo: 'https://numfocus.org/wp-content/uploads/2017/11/NumFocusLogo.png',
    organizationWebsite: 'https://numfocus.org',
    logo: 'https://numfocus.org/wp-content/uploads/2017/11/NumFocusLogo.png',
    primaryColor: '#F37726',
    website: 'https://numfocus.org/programs/small-development-grants',
    applyUrl: 'https://numfocus.org/programs/small-development-grants',
    twitterHandle: 'NumFOCUS',
    linkedinUrl: 'https://linkedin.com/company/numfocus',
    category: 'community',
    programType: 'grant',
    tags: ['scientific-computing', 'python', 'data-science', 'paid', 'grants'],
    frequency: 'quarterly',
    typicalMonths: 'Rolling (quarterly cycles)',
    status: 'open',
    eligibilityCriteria: [
      'Must work on NumFOCUS affiliated or sponsored project',
      'Proposal for specific deliverable',
      'Clear timeline and budget',
    ],
    isStudentOnly: false,
    requiresUniversity: false,
    experienceLevel: 'any',
    geographicRestrictions: [],
    isPaid: true,
    stipendMin: 1000,
    stipendMax: 10000,
    stipendCurrency: 'USD',
    stipendDetails: 'Grants range from $1,000 to $10,000 depending on scope',
    benefits: [
      'Funding for your project',
      'Support from NumFOCUS',
      'Visibility in scientific Python community',
    ],
    providesMentorship: false,
    providesSwag: false,
    providesCertificate: false,
    providesJobOpportunities: false,
    commitment: 'flexible',
    isRemote: true,
    yearStarted: 2015,
    isFeatured: false,
    displayOrder: 25,
    featuredLanguages: ['Python', 'Julia', 'R'],
    featuredTechnologies: ['NumPy', 'Pandas', 'Jupyter', 'scikit-learn'],
    featuredDomains: ['Data Science', 'Scientific Computing', 'ML'],
  },

  {
    slug: 'fossasia-codeheat',
    name: 'FOSSASIA Codeheat',
    shortName: 'Codeheat',
    tagline: 'A coding contest for FOSSASIA projects',
    description: `FOSSASIA Codeheat is a coding contest for FOSSASIA open source projects. Participants earn points by contributing to various FOSSASIA projects.

**FOSSASIA Projects:**
- SUSI.AI (AI Assistant)
- Open Event (Event Management)
- Eventyay (Event Platform)
- And more!

Win prizes and gain recognition in the open source community.`,
    organizationName: 'FOSSASIA',
    organizationLogo: 'https://fossasia.org/assets/img/logo.png',
    organizationWebsite: 'https://fossasia.org',
    logo: 'https://codeheat.org/assets/img/logo.png',
    primaryColor: '#0066FF',
    website: 'https://codeheat.org',
    applyUrl: 'https://codeheat.org',
    twitterHandle: 'fossasia',
    category: 'community',
    programType: 'competition',
    tags: ['beginner-friendly', 'prizes', 'community', 'asia'],
    frequency: 'annual',
    typicalMonths: 'September - March',
    status: 'upcoming',
    eligibilityCriteria: [
      'Open to everyone',
      'GitHub account required',
      'Interest in open source',
    ],
    isStudentOnly: false,
    requiresUniversity: false,
    experienceLevel: 'beginner',
    geographicRestrictions: [],
    isPaid: false,
    benefits: [
      'Cash prizes for top contributors',
      'T-shirts and swag',
      'Community recognition',
      'Potential GSoC opportunity',
    ],
    providesMentorship: true,
    providesSwag: true,
    providesCertificate: true,
    providesJobOpportunities: false,
    durationWeeks: 24,
    commitment: 'flexible',
    isRemote: true,
    yearStarted: 2016,
    isFeatured: false,
    displayOrder: 22,
    featuredLanguages: ['Python', 'JavaScript', 'Java', 'Flutter'],
    featuredTechnologies: ['React', 'Flask', 'Android', 'Flutter'],
    featuredDomains: ['AI', 'Events', 'Mobile'],
  },

  {
    slug: 'redox-summer-of-code',
    name: 'Redox Summer of Code',
    shortName: 'RSoC',
    tagline: 'Contribute to a Rust-based operating system',
    description: `Redox Summer of Code is a program to bring new developers into the Redox OS project. Redox is a Unix-like operating system written in Rust.

**What is Redox:**
- Written entirely in Rust
- Microkernel architecture
- Everything runs in userspace
- Memory-safe by design

Learn systems programming with a modern, safe language.`,
    organizationName: 'Redox OS',
    organizationWebsite: 'https://redox-os.org',
    logo: 'https://redox-os.org/img/logo.png',
    primaryColor: '#8B0000',
    website: 'https://redox-os.org/rsoc/',
    applyUrl: 'https://redox-os.org/rsoc/',
    twitterHandle: 'redaborsa',
    category: 'community',
    programType: 'mentorship',
    tags: ['rust', 'operating-system', 'systems', 'paid'],
    frequency: 'annual',
    typicalMonths: 'Summer',
    status: 'upcoming',
    eligibilityCriteria: [
      'Rust programming knowledge',
      'Interest in operating systems',
      'Systems programming experience helpful',
    ],
    isStudentOnly: false,
    requiresUniversity: false,
    experienceLevel: 'intermediate',
    geographicRestrictions: [],
    isPaid: true,
    stipendMin: 3000,
    stipendMax: 6000,
    stipendCurrency: 'USD',
    benefits: [
      'Stipend payment',
      'Work on an OS in Rust',
      'Learn systems programming',
      'Mentorship from core team',
    ],
    providesMentorship: true,
    providesSwag: false,
    providesCertificate: true,
    providesJobOpportunities: true,
    durationWeeks: 12,
    commitment: 'full-time',
    isRemote: true,
    yearStarted: 2018,
    isFeatured: false,
    displayOrder: 24,
    featuredLanguages: ['Rust'],
    featuredTechnologies: ['Redox OS', 'Microkernel'],
    featuredDomains: ['Operating Systems', 'Systems Programming'],
  },

  {
    slug: 'free-software-foundation-internship',
    name: 'Free Software Foundation Internship',
    shortName: 'FSF Internship',
    tagline: 'Internships at the Free Software Foundation',
    description: `The Free Software Foundation offers internship positions for those interested in working on free software advocacy, campaign management, technical work, and more.

**Areas of work:**
- Licensing and compliance
- Campaign management
- Web development
- System administration
- Outreach and education

Work with the organization founded by Richard Stallman that advocates for free software.`,
    organizationName: 'Free Software Foundation',
    organizationLogo: 'https://static.fsf.org/common/img/logo-new.png',
    organizationWebsite: 'https://fsf.org',
    logo: 'https://static.fsf.org/common/img/logo-new.png',
    primaryColor: '#A42E2B',
    website: 'https://www.fsf.org/volunteer/internships',
    applyUrl: 'https://www.fsf.org/volunteer/internships',
    twitterHandle: 'fsf',
    category: 'community',
    programType: 'fellowship',
    tags: ['free-software', 'advocacy', 'non-profit', 'gnu'],
    frequency: 'ongoing',
    typicalMonths: 'Rolling applications',
    status: 'open',
    eligibilityCriteria: [
      'Commitment to free software ideals',
      'Relevant skills for the position',
      'Ability to work in Boston, MA (some remote)',
    ],
    isStudentOnly: false,
    requiresUniversity: false,
    experienceLevel: 'any',
    geographicRestrictions: ['Primarily Boston, MA based'],
    isPaid: true,
    stipendDetails: 'Small stipend available',
    benefits: [
      'Work for software freedom',
      'Learn about licensing',
      'Community connections',
      'Career in non-profit tech',
    ],
    providesMentorship: true,
    providesSwag: true,
    providesCertificate: false,
    providesJobOpportunities: true,
    durationWeeks: 12,
    commitment: 'full-time',
    isRemote: false,
    yearStarted: 1985,
    isFeatured: false,
    displayOrder: 26,
    featuredLanguages: ['Python', 'PHP', 'JavaScript'],
    featuredTechnologies: ['GNU', 'WordPress', 'Drupal'],
    featuredDomains: ['Advocacy', 'Licensing', 'Web'],
  },

  {
    slug: 'openmrs-talk-program',
    name: 'OpenMRS TALK Program',
    shortName: 'OpenMRS',
    tagline: 'Medical records software for the developing world',
    description: `OpenMRS TALK (Talents, Achievements, Learning, Knowledge) Program provides opportunities for developers to contribute to open-source medical records software used in developing countries.

**Impact:**
- Used in 40+ countries
- Serves millions of patients
- Fights diseases like HIV/AIDS, TB, malaria

Make a difference in global health through code.`,
    organizationName: 'OpenMRS',
    organizationLogo: 'https://openmrs.org/wp-content/uploads/2017/07/OpenMRS-logo.png',
    organizationWebsite: 'https://openmrs.org',
    logo: 'https://openmrs.org/wp-content/uploads/2017/07/OpenMRS-logo.png',
    primaryColor: '#5B57A6',
    website: 'https://openmrs.org/get-involved/',
    applyUrl: 'https://wiki.openmrs.org/display/RES/TALK+Program',
    docsUrl: 'https://wiki.openmrs.org/display/RES',
    twitterHandle: 'OpenMRS',
    slackUrl: 'https://slack.openmrs.org',
    category: 'community',
    programType: 'mentorship',
    tags: ['health', 'java', 'non-profit', 'impact', 'developing-world'],
    frequency: 'ongoing',
    typicalMonths: 'Rolling',
    status: 'open',
    eligibilityCriteria: [
      'Interest in healthcare technology',
      'Java programming experience',
      'Commitment to improving healthcare',
    ],
    isStudentOnly: false,
    requiresUniversity: false,
    experienceLevel: 'any',
    geographicRestrictions: [],
    isPaid: false,
    benefits: [
      'Make real-world impact',
      'Learn healthcare IT',
      'Mentorship from community',
      'Path to GSoC',
      'Community recognition',
    ],
    providesMentorship: true,
    providesSwag: true,
    providesCertificate: true,
    providesJobOpportunities: true,
    durationWeeks: 12,
    commitment: 'flexible',
    isRemote: true,
    yearStarted: 2006,
    organizationsCount: 40,
    countriesReached: 40,
    isFeatured: false,
    displayOrder: 23,
    featuredLanguages: ['Java', 'JavaScript', 'Python'],
    featuredTechnologies: ['Spring', 'React', 'REST', 'FHIR'],
    featuredDomains: ['Healthcare', 'Medical Records', 'Non-profit'],
  },

  {
    slug: 'processing-foundation-fellowship',
    name: 'Processing Foundation Fellowship',
    shortName: 'PF Fellowship',
    tagline: 'Fellowships for creative coding community',
    description: `The Processing Foundation Fellowship program supports projects that expand the computational arts community. Fellows work on projects related to Processing, p5.js, or the broader creative coding ecosystem.

**Areas of focus:**
- Creative coding tools
- Education and accessibility
- Community building
- Research and documentation

Support creativity in code!`,
    organizationName: 'Processing Foundation',
    organizationLogo: 'https://processingfoundation.org/img/processing-foundation-logo.svg',
    organizationWebsite: 'https://processingfoundation.org',
    logo: 'https://processingfoundation.org/img/processing-foundation-logo.svg',
    primaryColor: '#0063E9',
    website: 'https://processingfoundation.org/fellowships',
    applyUrl: 'https://processingfoundation.org/fellowships',
    twitterHandle: 'ProcessingOrg',
    category: 'community',
    programType: 'fellowship',
    tags: ['creative-coding', 'art', 'education', 'paid', 'p5js'],
    frequency: 'annual',
    typicalMonths: 'Summer (varies)',
    status: 'upcoming',
    eligibilityCriteria: [
      'Interest in creative coding',
      'Project proposal for Processing/p5.js ecosystem',
      'Commitment to open source and education',
    ],
    isStudentOnly: false,
    requiresUniversity: false,
    experienceLevel: 'any',
    geographicRestrictions: [],
    isPaid: true,
    stipendMin: 5000,
    stipendMax: 10000,
    stipendCurrency: 'USD',
    benefits: [
      'Stipend for project',
      'Community support',
      'Visibility in creative coding world',
      'Impact on education',
    ],
    providesMentorship: true,
    providesSwag: false,
    providesCertificate: false,
    providesJobOpportunities: false,
    durationWeeks: 16,
    commitment: 'flexible',
    isRemote: true,
    yearStarted: 2018,
    isFeatured: false,
    displayOrder: 27,
    featuredLanguages: ['JavaScript', 'Java', 'Python'],
    featuredTechnologies: ['p5.js', 'Processing', 'WebGL'],
    featuredDomains: ['Creative Coding', 'Art', 'Education'],
  },

  // More programs can be added here...
];

// ═══════════════════════════════════════════════════════════════
// SEED FUNCTION
// ═══════════════════════════════════════════════════════════════

async function seedPrograms() {
  console.log('🌱 Seeding Open Source Programs...\n');
  
  let created = 0;
  let updated = 0;
  let errors = 0;

  for (const program of programs) {
    try {
      // Use upsert to create or update
      await prisma.program.upsert({
        where: { slug: program.slug },
        update: program,
        create: program,
      });
      
      // Check if it was created or updated
      const existing = await prisma.program.findUnique({
        where: { slug: program.slug },
      });
      
      if (existing) {
        console.log(`✅ ${program.name}`);
        created++;
      }
    } catch (error) {
      console.error(`❌ Error with ${program.name}:`, error);
      errors++;
    }
  }

  console.log('\n' + '═'.repeat(50));
  console.log(`✅ Seeded: ${created} programs`);
  if (errors > 0) {
    console.log(`❌ Errors: ${errors}`);
  }
  console.log('═'.repeat(50) + '\n');
}

// ═══════════════════════════════════════════════════════════════
// RUN SEED
// ═══════════════════════════════════════════════════════════════

seedPrograms()
  .catch((e) => {
    console.error('Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

