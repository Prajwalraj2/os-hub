/**
 * Seed Script for Open Source Alternatives
 * =========================================
 * 
 * This script populates the database with:
 * - Main Categories (Tech, Design, Productivity, etc.)
 * - Domains (Web Development, DevOps, UI/UX Design, etc.)
 * - Tool Categories (API Tools, IDEs, Databases, etc.)
 * - Proprietary Tools (Postman, Figma, Slack, etc.)
 * - Alternatives (Hoppscotch, Penpot, Mattermost, etc.)
 * - Links between Alternatives and Proprietary Tools
 * 
 * Run with: npm run seed:alternatives
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// ═══════════════════════════════════════════════════════════════
// MAIN CATEGORIES
// ═══════════════════════════════════════════════════════════════

const mainCategories = [
  {
    slug: 'tech',
    name: 'Tech',
    icon: '💻',
    description: 'Software development, DevOps, and technical tools',
    displayOrder: 1,
  },
  {
    slug: 'design',
    name: 'Design',
    icon: '🎨',
    description: 'UI/UX design, graphic design, and creative tools',
    displayOrder: 2,
  },
  {
    slug: 'productivity',
    name: 'Productivity',
    icon: '📊',
    description: 'Project management, note-taking, and collaboration tools',
    displayOrder: 3,
  },
  {
    slug: 'communication',
    name: 'Communication',
    icon: '💬',
    description: 'Team chat, video conferencing, and email tools',
    displayOrder: 4,
  },
  {
    slug: 'media',
    name: 'Media',
    icon: '🎬',
    description: 'Video editing, audio production, and streaming tools',
    displayOrder: 5,
  },
  {
    slug: 'business',
    name: 'Business',
    icon: '💼',
    description: 'CRM, analytics, and business management tools',
    displayOrder: 6,
  },
];

// ═══════════════════════════════════════════════════════════════
// DOMAINS (linked to Main Categories)
// ═══════════════════════════════════════════════════════════════

const domains = [
  // Tech domains
  { slug: 'web-development', name: 'Web Development', icon: '🌐', description: 'Frontend, backend, and full-stack web development tools', mainCategorySlug: 'tech', displayOrder: 1 },
  { slug: 'devops', name: 'DevOps', icon: '🔧', description: 'CI/CD, infrastructure, and deployment tools', mainCategorySlug: 'tech', displayOrder: 2 },
  { slug: 'mobile-development', name: 'Mobile Development', icon: '📱', description: 'iOS, Android, and cross-platform mobile development', mainCategorySlug: 'tech', displayOrder: 3 },
  { slug: 'data-science', name: 'Data Science', icon: '📈', description: 'Data analysis, ML, and visualization tools', mainCategorySlug: 'tech', displayOrder: 4 },
  { slug: 'cybersecurity', name: 'Cybersecurity', icon: '🔒', description: 'Security scanning, penetration testing, and monitoring', mainCategorySlug: 'tech', displayOrder: 5 },
  
  // Design domains
  { slug: 'ui-ux-design', name: 'UI/UX Design', icon: '✨', description: 'Interface design and prototyping tools', mainCategorySlug: 'design', displayOrder: 1 },
  { slug: 'graphic-design', name: 'Graphic Design', icon: '🖼️', description: 'Image editing and graphic creation tools', mainCategorySlug: 'design', displayOrder: 2 },
  { slug: '3d-design', name: '3D Design', icon: '🎲', description: '3D modeling and animation tools', mainCategorySlug: 'design', displayOrder: 3 },
  
  // Productivity domains
  { slug: 'project-management', name: 'Project Management', icon: '📋', description: 'Task tracking and project planning tools', mainCategorySlug: 'productivity', displayOrder: 1 },
  { slug: 'note-taking', name: 'Note Taking', icon: '📝', description: 'Notes, wikis, and knowledge management', mainCategorySlug: 'productivity', displayOrder: 2 },
  { slug: 'office-suite', name: 'Office Suite', icon: '📄', description: 'Documents, spreadsheets, and presentations', mainCategorySlug: 'productivity', displayOrder: 3 },
  
  // Communication domains
  { slug: 'team-chat', name: 'Team Chat', icon: '💬', description: 'Real-time team communication platforms', mainCategorySlug: 'communication', displayOrder: 1 },
  { slug: 'video-conferencing', name: 'Video Conferencing', icon: '📹', description: 'Video meetings and webinars', mainCategorySlug: 'communication', displayOrder: 2 },
  { slug: 'email', name: 'Email', icon: '📧', description: 'Email clients and services', mainCategorySlug: 'communication', displayOrder: 3 },
  
  // Media domains
  { slug: 'video-editing', name: 'Video Editing', icon: '🎬', description: 'Video production and editing tools', mainCategorySlug: 'media', displayOrder: 1 },
  { slug: 'audio-production', name: 'Audio Production', icon: '🎵', description: 'Audio editing and music production', mainCategorySlug: 'media', displayOrder: 2 },
  
  // Business domains
  { slug: 'crm', name: 'CRM', icon: '👥', description: 'Customer relationship management', mainCategorySlug: 'business', displayOrder: 1 },
  { slug: 'analytics', name: 'Analytics', icon: '📊', description: 'Web and business analytics', mainCategorySlug: 'business', displayOrder: 2 },
];

// ═══════════════════════════════════════════════════════════════
// TOOL CATEGORIES (linked to Domains)
// ═══════════════════════════════════════════════════════════════

const toolCategories = [
  // Web Development
  { slug: 'api-tools', name: 'API Tools', icon: '🔌', description: 'API development and testing', domainSlug: 'web-development', displayOrder: 1 },
  { slug: 'ides-editors', name: 'IDEs & Editors', icon: '📝', description: 'Code editors and development environments', domainSlug: 'web-development', displayOrder: 2 },
  { slug: 'databases', name: 'Databases', icon: '🗄️', description: 'Database management systems', domainSlug: 'web-development', displayOrder: 3 },
  { slug: 'frontend-frameworks', name: 'Frontend Frameworks', icon: '🎨', description: 'UI frameworks and libraries', domainSlug: 'web-development', displayOrder: 4 },
  { slug: 'backend-frameworks', name: 'Backend Frameworks', icon: '⚙️', description: 'Server-side frameworks', domainSlug: 'web-development', displayOrder: 5 },
  
  // DevOps
  { slug: 'ci-cd', name: 'CI/CD', icon: '🔄', description: 'Continuous integration and deployment', domainSlug: 'devops', displayOrder: 1 },
  { slug: 'containerization', name: 'Containerization', icon: '📦', description: 'Containers and orchestration', domainSlug: 'devops', displayOrder: 2 },
  { slug: 'monitoring', name: 'Monitoring', icon: '📊', description: 'Application and infrastructure monitoring', domainSlug: 'devops', displayOrder: 3 },
  { slug: 'git-hosting', name: 'Git Hosting', icon: '🌿', description: 'Git repositories and collaboration', domainSlug: 'devops', displayOrder: 4 },
  
  // UI/UX Design
  { slug: 'design-tools', name: 'Design Tools', icon: '🎨', description: 'UI design and prototyping', domainSlug: 'ui-ux-design', displayOrder: 1 },
  { slug: 'wireframing', name: 'Wireframing', icon: '📐', description: 'Wireframes and mockups', domainSlug: 'ui-ux-design', displayOrder: 2 },
  
  // Project Management
  { slug: 'kanban-boards', name: 'Kanban Boards', icon: '📋', description: 'Visual project boards', domainSlug: 'project-management', displayOrder: 1 },
  { slug: 'time-tracking', name: 'Time Tracking', icon: '⏱️', description: 'Time management and tracking', domainSlug: 'project-management', displayOrder: 2 },
];

// ═══════════════════════════════════════════════════════════════
// PROPRIETARY TOOLS
// ═══════════════════════════════════════════════════════════════

const proprietaryTools = [
  // API Tools
  { slug: 'postman', name: 'Postman', company: 'Postman Inc', website: 'https://postman.com', description: 'API platform for building and using APIs' },
  { slug: 'insomnia', name: 'Insomnia', company: 'Kong Inc', website: 'https://insomnia.rest', description: 'API client for REST and GraphQL' },
  
  // IDEs
  { slug: 'vscode', name: 'Visual Studio Code', company: 'Microsoft', website: 'https://code.visualstudio.com', description: 'Code editor with telemetry' },
  { slug: 'sublime-text', name: 'Sublime Text', company: 'Sublime HQ', website: 'https://www.sublimetext.com', description: 'Sophisticated text editor' },
  { slug: 'jetbrains-ides', name: 'JetBrains IDEs', company: 'JetBrains', website: 'https://www.jetbrains.com', description: 'Professional development tools' },
  
  // Design
  { slug: 'figma', name: 'Figma', company: 'Figma Inc (Adobe)', website: 'https://www.figma.com', description: 'Collaborative interface design tool' },
  { slug: 'sketch', name: 'Sketch', company: 'Sketch B.V.', website: 'https://www.sketch.com', description: 'Digital design toolkit for Mac' },
  { slug: 'adobe-xd', name: 'Adobe XD', company: 'Adobe', website: 'https://adobe.com/products/xd', description: 'UI/UX design and prototyping' },
  { slug: 'invision', name: 'InVision', company: 'InVision', website: 'https://www.invisionapp.com', description: 'Digital product design platform' },
  
  // Graphic Design
  { slug: 'photoshop', name: 'Adobe Photoshop', company: 'Adobe', website: 'https://adobe.com/products/photoshop', description: 'Image editing software' },
  { slug: 'illustrator', name: 'Adobe Illustrator', company: 'Adobe', website: 'https://adobe.com/products/illustrator', description: 'Vector graphics editor' },
  { slug: 'canva', name: 'Canva', company: 'Canva', website: 'https://www.canva.com', description: 'Online graphic design tool' },
  
  // 3D
  { slug: 'maya', name: 'Autodesk Maya', company: 'Autodesk', website: 'https://autodesk.com/maya', description: '3D computer animation software' },
  { slug: '3ds-max', name: '3ds Max', company: 'Autodesk', website: 'https://autodesk.com/3ds-max', description: '3D modeling and rendering' },
  
  // Communication
  { slug: 'slack', name: 'Slack', company: 'Salesforce', website: 'https://slack.com', description: 'Business communication platform' },
  { slug: 'microsoft-teams', name: 'Microsoft Teams', company: 'Microsoft', website: 'https://microsoft.com/teams', description: 'Team collaboration platform' },
  { slug: 'discord', name: 'Discord', company: 'Discord Inc', website: 'https://discord.com', description: 'Chat and voice communication' },
  { slug: 'zoom', name: 'Zoom', company: 'Zoom Video Communications', website: 'https://zoom.us', description: 'Video conferencing platform' },
  
  // Project Management
  { slug: 'jira', name: 'Jira', company: 'Atlassian', website: 'https://www.atlassian.com/software/jira', description: 'Issue and project tracking' },
  { slug: 'trello', name: 'Trello', company: 'Atlassian', website: 'https://trello.com', description: 'Visual project management' },
  { slug: 'asana', name: 'Asana', company: 'Asana Inc', website: 'https://asana.com', description: 'Work management platform' },
  { slug: 'monday', name: 'Monday.com', company: 'Monday.com', website: 'https://monday.com', description: 'Work operating system' },
  { slug: 'notion', name: 'Notion', company: 'Notion Labs', website: 'https://notion.so', description: 'All-in-one workspace' },
  { slug: 'evernote', name: 'Evernote', company: 'Evernote Corporation', website: 'https://evernote.com', description: 'Note-taking application' },
  
  // Office
  { slug: 'google-docs', name: 'Google Docs', company: 'Google', website: 'https://docs.google.com', description: 'Online document editor' },
  { slug: 'microsoft-office', name: 'Microsoft Office', company: 'Microsoft', website: 'https://www.microsoft.com/microsoft-365', description: 'Productivity suite' },
  
  // DevOps
  { slug: 'github', name: 'GitHub', company: 'Microsoft', website: 'https://github.com', description: 'Code hosting and collaboration' },
  { slug: 'datadog', name: 'Datadog', company: 'Datadog Inc', website: 'https://www.datadoghq.com', description: 'Monitoring and analytics platform' },
  { slug: 'splunk', name: 'Splunk', company: 'Cisco', website: 'https://www.splunk.com', description: 'Data platform for security and observability' },
  { slug: 'newrelic', name: 'New Relic', company: 'New Relic Inc', website: 'https://newrelic.com', description: 'Observability platform' },
  
  // Analytics
  { slug: 'google-analytics', name: 'Google Analytics', company: 'Google', website: 'https://analytics.google.com', description: 'Web analytics service' },
  { slug: 'mixpanel', name: 'Mixpanel', company: 'Mixpanel Inc', website: 'https://mixpanel.com', description: 'Product analytics' },
  { slug: 'amplitude', name: 'Amplitude', company: 'Amplitude Inc', website: 'https://amplitude.com', description: 'Digital analytics platform' },
  
  // CRM
  { slug: 'salesforce', name: 'Salesforce', company: 'Salesforce Inc', website: 'https://salesforce.com', description: 'CRM platform' },
  { slug: 'hubspot', name: 'HubSpot', company: 'HubSpot Inc', website: 'https://hubspot.com', description: 'CRM and marketing platform' },
  
  // Video/Audio
  { slug: 'premiere-pro', name: 'Adobe Premiere Pro', company: 'Adobe', website: 'https://adobe.com/products/premiere', description: 'Video editing software' },
  { slug: 'after-effects', name: 'Adobe After Effects', company: 'Adobe', website: 'https://adobe.com/products/aftereffects', description: 'Motion graphics and VFX' },
  { slug: 'final-cut', name: 'Final Cut Pro', company: 'Apple', website: 'https://apple.com/final-cut-pro', description: 'Professional video editing' },
  
  // Email
  { slug: 'gmail', name: 'Gmail', company: 'Google', website: 'https://mail.google.com', description: 'Email service' },
  { slug: 'outlook', name: 'Microsoft Outlook', company: 'Microsoft', website: 'https://outlook.com', description: 'Email and calendar' },
  
  // Time Tracking
  { slug: 'toggl', name: 'Toggl', company: 'Toggl OÜ', website: 'https://toggl.com', description: 'Time tracking software' },
  { slug: 'clockify', name: 'Clockify', company: 'CAKE.com', website: 'https://clockify.me', description: 'Time tracker and timesheet app' },
];

// ═══════════════════════════════════════════════════════════════
// ALTERNATIVES (with their category and what they replace)
// ═══════════════════════════════════════════════════════════════

const alternatives = [
  // API Tools
  {
    slug: 'hoppscotch',
    name: 'Hoppscotch',
    tagline: 'Open source API development ecosystem',
    description: 'Hoppscotch is a lightweight, web-based API development suite. It was built from the ground up with ease of use and accessibility in mind providing all the functionality needed for API developers with minimalist, unobtrusive UI.',
    website: 'https://hoppscotch.io',
    githubUrl: 'https://github.com/hoppscotch/hoppscotch',
    docsUrl: 'https://docs.hoppscotch.io',
    demoUrl: 'https://hoppscotch.io',
    license: 'MIT',
    languages: ['TypeScript', 'Vue'],
    platforms: ['Web', 'Desktop', 'Self-hosted'],
    deploymentOptions: ['Docker', 'Cloud'],
    pricingModel: 'free',
    setupDifficulty: 'easy',
    maturityLevel: 'stable',
    stars: 65000,
    forks: 4500,
    isFeatured: true,
    isVerified: true,
    displayOrder: 1,
    domainSlug: 'web-development',
    toolCategorySlug: 'api-tools',
    replacesTools: ['postman', 'insomnia'],
  },
  {
    slug: 'bruno',
    name: 'Bruno',
    tagline: 'Fast and Git-friendly open source API client',
    description: 'Bruno is a fast and git-friendly open source API client, aimed at revolutionizing the status quo represented by Postman and similar tools. Bruno stores your collections directly in a folder on your filesystem using Bru markup language.',
    website: 'https://www.usebruno.com',
    githubUrl: 'https://github.com/usebruno/bruno',
    license: 'MIT',
    languages: ['JavaScript', 'React'],
    platforms: ['Desktop'],
    pricingModel: 'free',
    setupDifficulty: 'easy',
    maturityLevel: 'stable',
    stars: 28000,
    forks: 1200,
    isFeatured: true,
    isVerified: true,
    displayOrder: 2,
    domainSlug: 'web-development',
    toolCategorySlug: 'api-tools',
    replacesTools: ['postman', 'insomnia'],
  },
  {
    slug: 'insomnia-oss',
    name: 'Insomnia (Open Source)',
    tagline: 'The open-source version of Insomnia API client',
    description: 'Insomnia is an open source API client that makes it easy to create, share, test, and document APIs. The open source version provides core functionality without the cloud features.',
    website: 'https://insomnia.rest',
    githubUrl: 'https://github.com/Kong/insomnia',
    license: 'Apache-2.0',
    languages: ['TypeScript', 'React'],
    platforms: ['Desktop'],
    pricingModel: 'open-core',
    setupDifficulty: 'easy',
    maturityLevel: 'stable',
    stars: 34000,
    forks: 2000,
    isFeatured: false,
    isVerified: true,
    displayOrder: 3,
    domainSlug: 'web-development',
    toolCategorySlug: 'api-tools',
    replacesTools: ['postman'],
  },

  // IDEs & Editors
  {
    slug: 'vscodium',
    name: 'VSCodium',
    tagline: 'Free/Libre Open Source Software Binaries of VS Code',
    description: 'VSCodium is a community-driven, freely-licensed binary distribution of Microsoft\'s VS Code editor. It removes the telemetry and tracking while keeping all the functionality.',
    website: 'https://vscodium.com',
    githubUrl: 'https://github.com/VSCodium/vscodium',
    license: 'MIT',
    languages: ['TypeScript'],
    platforms: ['Desktop'],
    pricingModel: 'free',
    setupDifficulty: 'easy',
    maturityLevel: 'stable',
    stars: 25000,
    forks: 1000,
    isFeatured: true,
    isVerified: true,
    displayOrder: 1,
    domainSlug: 'web-development',
    toolCategorySlug: 'ides-editors',
    replacesTools: ['vscode'],
  },
  {
    slug: 'neovim',
    name: 'Neovim',
    tagline: 'Hyperextensible Vim-based text editor',
    description: 'Neovim is a refactor, and sometimes redactor, in the tradition of Vim. It is not a rewrite but a continuation and extension of Vim. Many rewrites, clones, emulators and imitators exist, but none are Vim.',
    website: 'https://neovim.io',
    githubUrl: 'https://github.com/neovim/neovim',
    license: 'Apache-2.0',
    languages: ['C', 'Lua'],
    platforms: ['Desktop', 'CLI'],
    pricingModel: 'free',
    setupDifficulty: 'hard',
    maturityLevel: 'stable',
    stars: 82000,
    forks: 5600,
    isFeatured: true,
    isVerified: true,
    displayOrder: 2,
    domainSlug: 'web-development',
    toolCategorySlug: 'ides-editors',
    replacesTools: ['vscode', 'sublime-text'],
  },
  {
    slug: 'zed',
    name: 'Zed',
    tagline: 'High-performance, multiplayer code editor',
    description: 'Zed is a high-performance, multiplayer code editor from the creators of Atom and Tree-sitter. It is designed to be fast, collaborative, and extensible.',
    website: 'https://zed.dev',
    githubUrl: 'https://github.com/zed-industries/zed',
    license: 'GPL-3.0',
    languages: ['Rust'],
    platforms: ['Desktop'],
    pricingModel: 'free',
    setupDifficulty: 'easy',
    maturityLevel: 'beta',
    stars: 48000,
    forks: 2800,
    isFeatured: true,
    isVerified: true,
    displayOrder: 3,
    domainSlug: 'web-development',
    toolCategorySlug: 'ides-editors',
    replacesTools: ['vscode', 'sublime-text'],
  },

  // Design Tools
  {
    slug: 'penpot',
    name: 'Penpot',
    tagline: 'The open-source design and prototyping platform',
    description: 'Penpot is the first open-source design and prototyping platform for cross-domain teams. It is web-based, works with open standards (SVG), and offers a full-featured prototyping toolkit.',
    website: 'https://penpot.app',
    githubUrl: 'https://github.com/penpot/penpot',
    docsUrl: 'https://help.penpot.app',
    demoUrl: 'https://design.penpot.app',
    license: 'MPL-2.0',
    languages: ['Clojure', 'ClojureScript'],
    platforms: ['Web', 'Self-hosted'],
    deploymentOptions: ['Docker'],
    pricingModel: 'free',
    setupDifficulty: 'medium',
    maturityLevel: 'stable',
    stars: 32000,
    forks: 1600,
    isFeatured: true,
    isVerified: true,
    displayOrder: 1,
    domainSlug: 'ui-ux-design',
    toolCategorySlug: 'design-tools',
    replacesTools: ['figma', 'sketch', 'adobe-xd'],
  },
  {
    slug: 'plasmic',
    name: 'Plasmic',
    tagline: 'Visual builder for React',
    description: 'Plasmic is a visual builder that enables designers to create pages and components without code. It integrates with any React codebase and provides a design tool experience.',
    website: 'https://www.plasmic.app',
    githubUrl: 'https://github.com/plasmicapp/plasmic',
    license: 'MIT',
    languages: ['TypeScript'],
    platforms: ['Web'],
    pricingModel: 'freemium',
    setupDifficulty: 'medium',
    maturityLevel: 'stable',
    stars: 5000,
    forks: 400,
    isFeatured: false,
    isVerified: true,
    displayOrder: 2,
    domainSlug: 'ui-ux-design',
    toolCategorySlug: 'design-tools',
    replacesTools: ['figma'],
  },

  // Graphic Design
  {
    slug: 'gimp',
    name: 'GIMP',
    tagline: 'GNU Image Manipulation Program',
    description: 'GIMP is a free and open-source raster graphics editor used for image manipulation and editing, free-form drawing, transcoding between different image file formats, and more specialized tasks.',
    website: 'https://www.gimp.org',
    githubUrl: 'https://gitlab.gnome.org/GNOME/gimp',
    docsUrl: 'https://docs.gimp.org',
    license: 'GPL-3.0',
    languages: ['C'],
    platforms: ['Desktop'],
    pricingModel: 'free',
    setupDifficulty: 'easy',
    maturityLevel: 'stable',
    stars: 5000,
    forks: 800,
    isFeatured: true,
    isVerified: true,
    displayOrder: 1,
    domainSlug: 'graphic-design',
    toolCategorySlug: null,
    replacesTools: ['photoshop'],
  },
  {
    slug: 'inkscape',
    name: 'Inkscape',
    tagline: 'Professional vector graphics editor',
    description: 'Inkscape is a free and open-source vector graphics editor used to create vector images, primarily in Scalable Vector Graphics (SVG) format. It is a powerful tool for illustrations, diagrams, logos, and more.',
    website: 'https://inkscape.org',
    githubUrl: 'https://gitlab.com/inkscape/inkscape',
    docsUrl: 'https://inkscape.org/learn/',
    license: 'GPL-3.0',
    languages: ['C++'],
    platforms: ['Desktop'],
    pricingModel: 'free',
    setupDifficulty: 'easy',
    maturityLevel: 'stable',
    stars: 3000,
    forks: 500,
    isFeatured: true,
    isVerified: true,
    displayOrder: 2,
    domainSlug: 'graphic-design',
    toolCategorySlug: null,
    replacesTools: ['illustrator'],
  },
  {
    slug: 'krita',
    name: 'Krita',
    tagline: 'Free and open source digital painting application',
    description: 'Krita is a professional free and open source painting program made by artists for artists. It is designed for concept art, texture and matte painters, illustrations and comics.',
    website: 'https://krita.org',
    githubUrl: 'https://invent.kde.org/graphics/krita',
    license: 'GPL-3.0',
    languages: ['C++'],
    platforms: ['Desktop'],
    pricingModel: 'free',
    setupDifficulty: 'easy',
    maturityLevel: 'stable',
    stars: 7000,
    forks: 1000,
    isFeatured: false,
    isVerified: true,
    displayOrder: 3,
    domainSlug: 'graphic-design',
    toolCategorySlug: null,
    replacesTools: ['photoshop'],
  },

  // 3D Design
  {
    slug: 'blender',
    name: 'Blender',
    tagline: 'Free and open source 3D creation suite',
    description: 'Blender is a free and open source 3D creation suite. It supports the entirety of the 3D pipeline—modeling, rigging, animation, simulation, rendering, compositing, motion tracking, and video editing.',
    website: 'https://www.blender.org',
    githubUrl: 'https://projects.blender.org/blender/blender',
    docsUrl: 'https://docs.blender.org',
    license: 'GPL-3.0',
    languages: ['C', 'C++', 'Python'],
    platforms: ['Desktop'],
    pricingModel: 'free',
    setupDifficulty: 'medium',
    maturityLevel: 'stable',
    stars: 14000,
    forks: 2000,
    isFeatured: true,
    isVerified: true,
    displayOrder: 1,
    domainSlug: '3d-design',
    toolCategorySlug: null,
    replacesTools: ['maya', '3ds-max'],
  },

  // Team Chat / Communication
  {
    slug: 'mattermost',
    name: 'Mattermost',
    tagline: 'Open source platform for secure collaboration',
    description: 'Mattermost is an open source platform for secure communication, collaboration, and workflow orchestration across tools and teams. Self-hosted alternative to Slack and Microsoft Teams.',
    website: 'https://mattermost.com',
    githubUrl: 'https://github.com/mattermost/mattermost',
    docsUrl: 'https://docs.mattermost.com',
    license: 'MIT',
    languages: ['Go', 'React'],
    platforms: ['Web', 'Desktop', 'Mobile', 'Self-hosted'],
    deploymentOptions: ['Docker', 'Kubernetes', 'Binary'],
    pricingModel: 'open-core',
    setupDifficulty: 'medium',
    maturityLevel: 'stable',
    stars: 30000,
    forks: 7000,
    isFeatured: true,
    isVerified: true,
    displayOrder: 1,
    domainSlug: 'team-chat',
    toolCategorySlug: null,
    replacesTools: ['slack', 'microsoft-teams'],
  },
  {
    slug: 'rocketchat',
    name: 'Rocket.Chat',
    tagline: 'The communications platform that puts data protection first',
    description: 'Rocket.Chat is a free and open source team communication platform that enables real-time conversations between colleagues, with other companies, or with customers.',
    website: 'https://rocket.chat',
    githubUrl: 'https://github.com/RocketChat/Rocket.Chat',
    docsUrl: 'https://docs.rocket.chat',
    license: 'MIT',
    languages: ['TypeScript', 'Meteor'],
    platforms: ['Web', 'Desktop', 'Mobile', 'Self-hosted'],
    deploymentOptions: ['Docker', 'Kubernetes', 'Snap'],
    pricingModel: 'open-core',
    setupDifficulty: 'medium',
    maturityLevel: 'stable',
    stars: 40000,
    forks: 10000,
    isFeatured: true,
    isVerified: true,
    displayOrder: 2,
    domainSlug: 'team-chat',
    toolCategorySlug: null,
    replacesTools: ['slack', 'microsoft-teams'],
  },
  {
    slug: 'element',
    name: 'Element',
    tagline: 'Secure and independent communication, connected via Matrix',
    description: 'Element is a Matrix-based end-to-end encrypted messenger and secure collaboration app. It is decentralized for digital sovereign self-hosting, or through a hosting service.',
    website: 'https://element.io',
    githubUrl: 'https://github.com/vector-im/element-web',
    docsUrl: 'https://element.io/help',
    license: 'Apache-2.0',
    languages: ['TypeScript', 'React'],
    platforms: ['Web', 'Desktop', 'Mobile', 'Self-hosted'],
    deploymentOptions: ['Docker'],
    pricingModel: 'open-core',
    setupDifficulty: 'hard',
    maturityLevel: 'stable',
    stars: 11000,
    forks: 2000,
    isFeatured: false,
    isVerified: true,
    displayOrder: 3,
    domainSlug: 'team-chat',
    toolCategorySlug: null,
    replacesTools: ['slack', 'discord'],
  },
  {
    slug: 'zulip',
    name: 'Zulip',
    tagline: 'Organized team chat',
    description: 'Zulip is a powerful open source group chat with threaded conversations. It combines the immediacy of real-time chat with an email threading model for better productivity.',
    website: 'https://zulip.com',
    githubUrl: 'https://github.com/zulip/zulip',
    docsUrl: 'https://zulip.com/help/',
    license: 'Apache-2.0',
    languages: ['Python', 'Django'],
    platforms: ['Web', 'Desktop', 'Mobile', 'Self-hosted'],
    deploymentOptions: ['Docker'],
    pricingModel: 'open-core',
    setupDifficulty: 'medium',
    maturityLevel: 'stable',
    stars: 21000,
    forks: 7500,
    isFeatured: false,
    isVerified: true,
    displayOrder: 4,
    domainSlug: 'team-chat',
    toolCategorySlug: null,
    replacesTools: ['slack'],
  },

  // Video Conferencing
  {
    slug: 'jitsi',
    name: 'Jitsi Meet',
    tagline: 'Secure, fully featured, and completely free video conferencing',
    description: 'Jitsi Meet is a set of open-source projects that allows you to easily build and deploy secure video conferencing solutions. Free, secure, and easy to use.',
    website: 'https://jitsi.org',
    githubUrl: 'https://github.com/jitsi/jitsi-meet',
    docsUrl: 'https://jitsi.github.io/handbook/',
    demoUrl: 'https://meet.jit.si',
    license: 'Apache-2.0',
    languages: ['JavaScript', 'Java'],
    platforms: ['Web', 'Mobile', 'Self-hosted'],
    deploymentOptions: ['Docker', 'Debian'],
    pricingModel: 'free',
    setupDifficulty: 'medium',
    maturityLevel: 'stable',
    stars: 23000,
    forks: 7000,
    isFeatured: true,
    isVerified: true,
    displayOrder: 1,
    domainSlug: 'video-conferencing',
    toolCategorySlug: null,
    replacesTools: ['zoom', 'microsoft-teams'],
  },
  {
    slug: 'bigbluebutton',
    name: 'BigBlueButton',
    tagline: 'Open source web conferencing system for online learning',
    description: 'BigBlueButton is a web conferencing system designed for online learning. It includes real-time sharing of audio, video, slides, chat, and screen.',
    website: 'https://bigbluebutton.org',
    githubUrl: 'https://github.com/bigbluebutton/bigbluebutton',
    docsUrl: 'https://docs.bigbluebutton.org',
    license: 'LGPL-3.0',
    languages: ['Scala', 'JavaScript'],
    platforms: ['Web', 'Self-hosted'],
    deploymentOptions: ['Ubuntu'],
    pricingModel: 'free',
    setupDifficulty: 'hard',
    maturityLevel: 'stable',
    stars: 8500,
    forks: 6000,
    isFeatured: false,
    isVerified: true,
    displayOrder: 2,
    domainSlug: 'video-conferencing',
    toolCategorySlug: null,
    replacesTools: ['zoom'],
  },

  // Project Management
  {
    slug: 'plane',
    name: 'Plane',
    tagline: 'Open source project management for teams',
    description: 'Plane is an open source software development tool to manage issues, sprints, and product roadmaps. It is a self-hosted alternative to Jira, Linear, Monday, and Asana.',
    website: 'https://plane.so',
    githubUrl: 'https://github.com/makeplane/plane',
    docsUrl: 'https://docs.plane.so',
    demoUrl: 'https://app.plane.so',
    license: 'AGPL-3.0',
    languages: ['TypeScript', 'Python'],
    platforms: ['Web', 'Self-hosted'],
    deploymentOptions: ['Docker'],
    pricingModel: 'open-core',
    setupDifficulty: 'medium',
    maturityLevel: 'stable',
    stars: 30000,
    forks: 1700,
    isFeatured: true,
    isVerified: true,
    displayOrder: 1,
    domainSlug: 'project-management',
    toolCategorySlug: 'kanban-boards',
    replacesTools: ['jira', 'asana', 'monday', 'trello'],
  },
  {
    slug: 'taiga',
    name: 'Taiga',
    tagline: 'Your agile, free and open source project management tool',
    description: 'Taiga is an agile project management platform for startups, agile developers, and designers. It is a simple yet powerful platform for managing projects.',
    website: 'https://taiga.io',
    githubUrl: 'https://github.com/taigaio/taiga',
    docsUrl: 'https://docs.taiga.io',
    license: 'MPL-2.0',
    languages: ['Python', 'Angular'],
    platforms: ['Web', 'Self-hosted'],
    deploymentOptions: ['Docker'],
    pricingModel: 'open-core',
    setupDifficulty: 'medium',
    maturityLevel: 'stable',
    stars: 13000,
    forks: 2000,
    isFeatured: false,
    isVerified: true,
    displayOrder: 2,
    domainSlug: 'project-management',
    toolCategorySlug: 'kanban-boards',
    replacesTools: ['jira', 'trello'],
  },
  {
    slug: 'wekan',
    name: 'WeKan',
    tagline: 'Open source kanban board',
    description: 'WeKan is an open-source kanban board which allows a card-based task and to-do management. Similar to Trello, it is a visual process management system.',
    website: 'https://wekan.github.io',
    githubUrl: 'https://github.com/wekan/wekan',
    license: 'MIT',
    languages: ['JavaScript', 'Meteor'],
    platforms: ['Web', 'Self-hosted'],
    deploymentOptions: ['Docker', 'Snap'],
    pricingModel: 'free',
    setupDifficulty: 'easy',
    maturityLevel: 'stable',
    stars: 19500,
    forks: 2900,
    isFeatured: false,
    isVerified: true,
    displayOrder: 3,
    domainSlug: 'project-management',
    toolCategorySlug: 'kanban-boards',
    replacesTools: ['trello'],
  },
  {
    slug: 'focalboard',
    name: 'Focalboard',
    tagline: 'Open source project management for technical teams',
    description: 'Focalboard is an open source, self-hosted project management tool that is an alternative to Trello, Notion, and Asana. It is now part of the Mattermost platform.',
    website: 'https://www.focalboard.com',
    githubUrl: 'https://github.com/mattermost/focalboard',
    docsUrl: 'https://www.focalboard.com/guide/',
    license: 'MIT',
    languages: ['Go', 'TypeScript'],
    platforms: ['Desktop', 'Web', 'Self-hosted'],
    deploymentOptions: ['Docker'],
    pricingModel: 'free',
    setupDifficulty: 'easy',
    maturityLevel: 'stable',
    stars: 21000,
    forks: 1800,
    isFeatured: false,
    isVerified: true,
    displayOrder: 4,
    domainSlug: 'project-management',
    toolCategorySlug: 'kanban-boards',
    replacesTools: ['trello', 'notion', 'asana'],
  },

  // Note Taking
  {
    slug: 'appflowy',
    name: 'AppFlowy',
    tagline: 'Open source Notion alternative',
    description: 'AppFlowy is an open source alternative to Notion. It is built for those who care about data security and mobile experience. You can use it for notes, tasks, and project management.',
    website: 'https://appflowy.io',
    githubUrl: 'https://github.com/AppFlowy-IO/AppFlowy',
    docsUrl: 'https://docs.appflowy.io',
    license: 'AGPL-3.0',
    languages: ['Rust', 'Flutter'],
    platforms: ['Desktop', 'Mobile', 'Self-hosted'],
    pricingModel: 'free',
    setupDifficulty: 'easy',
    maturityLevel: 'beta',
    stars: 55000,
    forks: 3600,
    isFeatured: true,
    isVerified: true,
    displayOrder: 1,
    domainSlug: 'note-taking',
    toolCategorySlug: null,
    replacesTools: ['notion'],
  },
  {
    slug: 'logseq',
    name: 'Logseq',
    tagline: 'A privacy-first, open-source knowledge base',
    description: 'Logseq is a joyful, open-source outliner that works on top of local plain-text Markdown and Org-mode files. Use it to write, organize, and share your thoughts.',
    website: 'https://logseq.com',
    githubUrl: 'https://github.com/logseq/logseq',
    docsUrl: 'https://docs.logseq.com',
    license: 'AGPL-3.0',
    languages: ['Clojure', 'ClojureScript'],
    platforms: ['Desktop', 'Mobile'],
    pricingModel: 'free',
    setupDifficulty: 'easy',
    maturityLevel: 'stable',
    stars: 32000,
    forks: 1900,
    isFeatured: true,
    isVerified: true,
    displayOrder: 2,
    domainSlug: 'note-taking',
    toolCategorySlug: null,
    replacesTools: ['notion', 'evernote'],
  },
  {
    slug: 'obsidian',
    name: 'Obsidian',
    tagline: 'A second brain, for you, forever',
    description: 'Obsidian is a powerful and extensible knowledge base that works on top of your local folder of plain text files. Note: The app is free but not open source; the community plugins are open source.',
    website: 'https://obsidian.md',
    githubUrl: 'https://github.com/obsidianmd/obsidian-releases',
    docsUrl: 'https://help.obsidian.md',
    license: 'Proprietary (Plugins: MIT)',
    languages: ['TypeScript'],
    platforms: ['Desktop', 'Mobile'],
    pricingModel: 'freemium',
    setupDifficulty: 'easy',
    maturityLevel: 'stable',
    stars: 30000,
    forks: 400,
    isFeatured: false,
    isVerified: true,
    displayOrder: 3,
    domainSlug: 'note-taking',
    toolCategorySlug: null,
    replacesTools: ['notion', 'evernote'],
  },
  {
    slug: 'joplin',
    name: 'Joplin',
    tagline: 'Free, open source note taking and to-do application',
    description: 'Joplin is a free, open source note taking and to-do application with synchronization capabilities for Windows, macOS, Linux, Android, and iOS.',
    website: 'https://joplinapp.org',
    githubUrl: 'https://github.com/laurent22/joplin',
    docsUrl: 'https://joplinapp.org/help/',
    license: 'MIT',
    languages: ['TypeScript', 'JavaScript'],
    platforms: ['Desktop', 'Mobile'],
    pricingModel: 'free',
    setupDifficulty: 'easy',
    maturityLevel: 'stable',
    stars: 46000,
    forks: 5000,
    isFeatured: false,
    isVerified: true,
    displayOrder: 4,
    domainSlug: 'note-taking',
    toolCategorySlug: null,
    replacesTools: ['evernote', 'notion'],
  },

  // Office Suite
  {
    slug: 'onlyoffice',
    name: 'ONLYOFFICE',
    tagline: 'Secure online office suite for teams',
    description: 'ONLYOFFICE Docs is an open source office suite that includes editors for text documents, spreadsheets, and presentations. It is compatible with Microsoft Office formats.',
    website: 'https://www.onlyoffice.com',
    githubUrl: 'https://github.com/ONLYOFFICE/DocumentServer',
    docsUrl: 'https://api.onlyoffice.com',
    license: 'AGPL-3.0',
    languages: ['JavaScript', 'C++'],
    platforms: ['Web', 'Desktop', 'Self-hosted'],
    deploymentOptions: ['Docker'],
    pricingModel: 'open-core',
    setupDifficulty: 'medium',
    maturityLevel: 'stable',
    stars: 5000,
    forks: 1200,
    isFeatured: true,
    isVerified: true,
    displayOrder: 1,
    domainSlug: 'office-suite',
    toolCategorySlug: null,
    replacesTools: ['google-docs', 'microsoft-office'],
  },
  {
    slug: 'libreoffice',
    name: 'LibreOffice',
    tagline: 'Free and powerful office suite',
    description: 'LibreOffice is a free and powerful office suite, and a successor to OpenOffice.org. It includes applications for word processing, spreadsheets, presentations, and more.',
    website: 'https://www.libreoffice.org',
    githubUrl: 'https://github.com/LibreOffice/core',
    docsUrl: 'https://documentation.libreoffice.org',
    license: 'MPL-2.0',
    languages: ['C++'],
    platforms: ['Desktop'],
    pricingModel: 'free',
    setupDifficulty: 'easy',
    maturityLevel: 'stable',
    stars: 2500,
    forks: 700,
    isFeatured: true,
    isVerified: true,
    displayOrder: 2,
    domainSlug: 'office-suite',
    toolCategorySlug: null,
    replacesTools: ['microsoft-office'],
  },

  // Git Hosting / DevOps
  {
    slug: 'gitlab',
    name: 'GitLab',
    tagline: 'DevSecOps Platform',
    description: 'GitLab is an open core DevSecOps platform that provides Git repository management, CI/CD, security, and more. The community edition is open source.',
    website: 'https://gitlab.com',
    githubUrl: 'https://gitlab.com/gitlab-org/gitlab',
    docsUrl: 'https://docs.gitlab.com',
    license: 'MIT',
    languages: ['Ruby', 'Go'],
    platforms: ['Web', 'Self-hosted'],
    deploymentOptions: ['Docker', 'Kubernetes', 'Omnibus'],
    pricingModel: 'open-core',
    setupDifficulty: 'medium',
    maturityLevel: 'stable',
    stars: 24000,
    forks: 6000,
    isFeatured: true,
    isVerified: true,
    displayOrder: 1,
    domainSlug: 'devops',
    toolCategorySlug: 'git-hosting',
    replacesTools: ['github'],
  },
  {
    slug: 'gitea',
    name: 'Gitea',
    tagline: 'Git with a cup of tea',
    description: 'Gitea is a painless self-hosted Git service. It is similar to GitHub, Bitbucket, and GitLab. Gitea is a fork of Gogs, and is community maintained.',
    website: 'https://gitea.io',
    githubUrl: 'https://github.com/go-gitea/gitea',
    docsUrl: 'https://docs.gitea.io',
    license: 'MIT',
    languages: ['Go'],
    platforms: ['Web', 'Self-hosted'],
    deploymentOptions: ['Docker', 'Binary'],
    pricingModel: 'free',
    setupDifficulty: 'easy',
    maturityLevel: 'stable',
    stars: 44000,
    forks: 5300,
    isFeatured: true,
    isVerified: true,
    displayOrder: 2,
    domainSlug: 'devops',
    toolCategorySlug: 'git-hosting',
    replacesTools: ['github'],
  },
  {
    slug: 'forgejo',
    name: 'Forgejo',
    tagline: 'Beyond coding. We forge.',
    description: 'Forgejo is a self-hosted lightweight software forge. It is a community-managed fork of Gitea, focused on remaining open source and community-driven.',
    website: 'https://forgejo.org',
    githubUrl: 'https://codeberg.org/forgejo/forgejo',
    docsUrl: 'https://forgejo.org/docs/',
    license: 'MIT',
    languages: ['Go'],
    platforms: ['Web', 'Self-hosted'],
    deploymentOptions: ['Docker', 'Binary'],
    pricingModel: 'free',
    setupDifficulty: 'easy',
    maturityLevel: 'stable',
    stars: 5000,
    forks: 400,
    isFeatured: false,
    isVerified: true,
    displayOrder: 3,
    domainSlug: 'devops',
    toolCategorySlug: 'git-hosting',
    replacesTools: ['github'],
  },

  // Monitoring
  {
    slug: 'grafana',
    name: 'Grafana',
    tagline: 'The open observability platform',
    description: 'Grafana is the open source analytics and monitoring solution for every database. It allows you to query, visualize, alert on, and understand your metrics.',
    website: 'https://grafana.com',
    githubUrl: 'https://github.com/grafana/grafana',
    docsUrl: 'https://grafana.com/docs/',
    demoUrl: 'https://play.grafana.org',
    license: 'AGPL-3.0',
    languages: ['Go', 'TypeScript'],
    platforms: ['Web', 'Self-hosted'],
    deploymentOptions: ['Docker', 'Kubernetes', 'Binary'],
    pricingModel: 'open-core',
    setupDifficulty: 'medium',
    maturityLevel: 'stable',
    stars: 64000,
    forks: 12000,
    isFeatured: true,
    isVerified: true,
    displayOrder: 1,
    domainSlug: 'devops',
    toolCategorySlug: 'monitoring',
    replacesTools: ['datadog', 'newrelic'],
  },
  {
    slug: 'prometheus',
    name: 'Prometheus',
    tagline: 'From metrics to insight',
    description: 'Prometheus is an open source systems monitoring and alerting toolkit originally built at SoundCloud. It collects and stores metrics as time series data.',
    website: 'https://prometheus.io',
    githubUrl: 'https://github.com/prometheus/prometheus',
    docsUrl: 'https://prometheus.io/docs/',
    license: 'Apache-2.0',
    languages: ['Go'],
    platforms: ['Self-hosted'],
    deploymentOptions: ['Docker', 'Kubernetes', 'Binary'],
    pricingModel: 'free',
    setupDifficulty: 'medium',
    maturityLevel: 'stable',
    stars: 55000,
    forks: 9000,
    isFeatured: true,
    isVerified: true,
    displayOrder: 2,
    domainSlug: 'devops',
    toolCategorySlug: 'monitoring',
    replacesTools: ['datadog'],
  },

  // Analytics
  {
    slug: 'plausible',
    name: 'Plausible Analytics',
    tagline: 'Simple, privacy-friendly Google Analytics alternative',
    description: 'Plausible is a lightweight and open source web analytics tool. It is a simple, privacy-friendly alternative to Google Analytics without cookies.',
    website: 'https://plausible.io',
    githubUrl: 'https://github.com/plausible/analytics',
    docsUrl: 'https://plausible.io/docs',
    demoUrl: 'https://plausible.io/plausible.io',
    license: 'AGPL-3.0',
    languages: ['Elixir'],
    platforms: ['Web', 'Self-hosted'],
    deploymentOptions: ['Docker'],
    pricingModel: 'open-core',
    setupDifficulty: 'medium',
    maturityLevel: 'stable',
    stars: 20000,
    forks: 1100,
    isFeatured: true,
    isVerified: true,
    displayOrder: 1,
    domainSlug: 'analytics',
    toolCategorySlug: null,
    replacesTools: ['google-analytics'],
  },
  {
    slug: 'umami',
    name: 'Umami',
    tagline: 'Simple, fast, privacy-focused alternative to Google Analytics',
    description: 'Umami is a simple, fast, privacy-focused analytics tool. It tracks page views, events, and user sessions without collecting personal data.',
    website: 'https://umami.is',
    githubUrl: 'https://github.com/umami-software/umami',
    docsUrl: 'https://umami.is/docs',
    demoUrl: 'https://analytics.umami.is/share/LGazGOecbDtaIwDr/umami.is',
    license: 'MIT',
    languages: ['TypeScript', 'Next.js'],
    platforms: ['Web', 'Self-hosted'],
    deploymentOptions: ['Docker', 'Vercel'],
    pricingModel: 'free',
    setupDifficulty: 'easy',
    maturityLevel: 'stable',
    stars: 22000,
    forks: 4000,
    isFeatured: true,
    isVerified: true,
    displayOrder: 2,
    domainSlug: 'analytics',
    toolCategorySlug: null,
    replacesTools: ['google-analytics', 'mixpanel'],
  },
  {
    slug: 'matomo',
    name: 'Matomo',
    tagline: 'Google Analytics alternative that protects your data',
    description: 'Matomo (formerly Piwik) is the leading open-source analytics platform that gives you complete control over your data. It is a powerful alternative to Google Analytics.',
    website: 'https://matomo.org',
    githubUrl: 'https://github.com/matomo-org/matomo',
    docsUrl: 'https://matomo.org/docs/',
    demoUrl: 'https://demo.matomo.cloud',
    license: 'GPL-3.0',
    languages: ['PHP'],
    platforms: ['Web', 'Self-hosted'],
    deploymentOptions: ['Docker'],
    pricingModel: 'open-core',
    setupDifficulty: 'medium',
    maturityLevel: 'stable',
    stars: 19500,
    forks: 2700,
    isFeatured: false,
    isVerified: true,
    displayOrder: 3,
    domainSlug: 'analytics',
    toolCategorySlug: null,
    replacesTools: ['google-analytics'],
  },

  // CRM
  {
    slug: 'twenty',
    name: 'Twenty',
    tagline: 'A modern open-source CRM',
    description: 'Twenty is a modern open-source CRM offering the flexibility of full control and community-driven innovation. It is designed to be a Salesforce alternative.',
    website: 'https://twenty.com',
    githubUrl: 'https://github.com/twentyhq/twenty',
    docsUrl: 'https://docs.twenty.com',
    demoUrl: 'https://demo.twenty.com',
    license: 'AGPL-3.0',
    languages: ['TypeScript', 'React'],
    platforms: ['Web', 'Self-hosted'],
    deploymentOptions: ['Docker'],
    pricingModel: 'open-core',
    setupDifficulty: 'medium',
    maturityLevel: 'beta',
    stars: 17000,
    forks: 1900,
    isFeatured: true,
    isVerified: true,
    displayOrder: 1,
    domainSlug: 'crm',
    toolCategorySlug: null,
    replacesTools: ['salesforce', 'hubspot'],
  },
  {
    slug: 'erxes',
    name: 'erxes',
    tagline: 'The open-source Hubspot alternative',
    description: 'erxes is an open source growth marketing platform. It enables SaaS providers and digital marketing agencies/developers to create unique experiences for their customers.',
    website: 'https://erxes.io',
    githubUrl: 'https://github.com/erxes/erxes',
    docsUrl: 'https://docs.erxes.io',
    license: 'GPL-3.0',
    languages: ['TypeScript', 'React'],
    platforms: ['Web', 'Self-hosted'],
    deploymentOptions: ['Docker'],
    pricingModel: 'open-core',
    setupDifficulty: 'medium',
    maturityLevel: 'stable',
    stars: 3500,
    forks: 1200,
    isFeatured: false,
    isVerified: true,
    displayOrder: 2,
    domainSlug: 'crm',
    toolCategorySlug: null,
    replacesTools: ['hubspot'],
  },

  // Video Editing
  {
    slug: 'kdenlive',
    name: 'Kdenlive',
    tagline: 'Free and open source video editor',
    description: 'Kdenlive is an open-source video editor for GNU/Linux, FreeBSD, and Windows. It supports all formats supported by FFmpeg and provides multi-track editing.',
    website: 'https://kdenlive.org',
    githubUrl: 'https://invent.kde.org/multimedia/kdenlive',
    docsUrl: 'https://docs.kdenlive.org',
    license: 'GPL-3.0',
    languages: ['C++'],
    platforms: ['Desktop'],
    pricingModel: 'free',
    setupDifficulty: 'easy',
    maturityLevel: 'stable',
    stars: 3000,
    forks: 300,
    isFeatured: true,
    isVerified: true,
    displayOrder: 1,
    domainSlug: 'video-editing',
    toolCategorySlug: null,
    replacesTools: ['premiere-pro', 'final-cut'],
  },
  {
    slug: 'davinci-resolve',
    name: 'DaVinci Resolve',
    tagline: 'Professional video editing, color correction, and more',
    description: 'DaVinci Resolve is a professional video editing software with advanced color correction and visual effects. The free version is feature-rich. Note: Closed source but free.',
    website: 'https://www.blackmagicdesign.com/products/davinciresolve',
    license: 'Proprietary (Free version available)',
    languages: [],
    platforms: ['Desktop'],
    pricingModel: 'freemium',
    setupDifficulty: 'medium',
    maturityLevel: 'stable',
    isFeatured: true,
    isVerified: true,
    displayOrder: 2,
    domainSlug: 'video-editing',
    toolCategorySlug: null,
    replacesTools: ['premiere-pro', 'after-effects', 'final-cut'],
  },
  {
    slug: 'shotcut',
    name: 'Shotcut',
    tagline: 'Free, open source, cross-platform video editor',
    description: 'Shotcut is a free, open source, cross-platform video editor. It supports a wide range of formats and provides a native timeline editing experience.',
    website: 'https://shotcut.org',
    githubUrl: 'https://github.com/mltframework/shotcut',
    license: 'GPL-3.0',
    languages: ['C++'],
    platforms: ['Desktop'],
    pricingModel: 'free',
    setupDifficulty: 'easy',
    maturityLevel: 'stable',
    stars: 11000,
    forks: 1000,
    isFeatured: false,
    isVerified: true,
    displayOrder: 3,
    domainSlug: 'video-editing',
    toolCategorySlug: null,
    replacesTools: ['premiere-pro'],
  },

  // Audio Production
  {
    slug: 'audacity',
    name: 'Audacity',
    tagline: 'Free, open source, cross-platform audio software',
    description: 'Audacity is an easy-to-use, multi-track audio editor and recorder for Windows, macOS, GNU/Linux, and other operating systems.',
    website: 'https://www.audacityteam.org',
    githubUrl: 'https://github.com/audacity/audacity',
    docsUrl: 'https://manual.audacityteam.org',
    license: 'GPL-3.0',
    languages: ['C++'],
    platforms: ['Desktop'],
    pricingModel: 'free',
    setupDifficulty: 'easy',
    maturityLevel: 'stable',
    stars: 12500,
    forks: 2300,
    isFeatured: true,
    isVerified: true,
    displayOrder: 1,
    domainSlug: 'audio-production',
    toolCategorySlug: null,
    replacesTools: [],
  },
  {
    slug: 'ardour',
    name: 'Ardour',
    tagline: 'Record, edit, and mix audio',
    description: 'Ardour is a hard disk recorder and digital audio workstation application that runs on Linux, macOS, FreeBSD, and Windows.',
    website: 'https://ardour.org',
    githubUrl: 'https://github.com/Ardour/ardour',
    docsUrl: 'https://manual.ardour.org',
    license: 'GPL-2.0',
    languages: ['C++'],
    platforms: ['Desktop'],
    pricingModel: 'free',
    setupDifficulty: 'medium',
    maturityLevel: 'stable',
    stars: 4000,
    forks: 600,
    isFeatured: false,
    isVerified: true,
    displayOrder: 2,
    domainSlug: 'audio-production',
    toolCategorySlug: null,
    replacesTools: [],
  },

  // Email
  {
    slug: 'thunderbird',
    name: 'Thunderbird',
    tagline: 'Free email application from Mozilla',
    description: 'Mozilla Thunderbird is a free and open-source email client, news client, RSS, and chat client. It is cross-platform and easy to set up and customize.',
    website: 'https://www.thunderbird.net',
    githubUrl: 'https://hg.mozilla.org/comm-central/',
    docsUrl: 'https://support.mozilla.org/products/thunderbird',
    license: 'MPL-2.0',
    languages: ['C++', 'JavaScript'],
    platforms: ['Desktop'],
    pricingModel: 'free',
    setupDifficulty: 'easy',
    maturityLevel: 'stable',
    stars: 1000,
    forks: 200,
    isFeatured: true,
    isVerified: true,
    displayOrder: 1,
    domainSlug: 'email',
    toolCategorySlug: null,
    replacesTools: ['outlook'],
  },

  // CI/CD
  {
    slug: 'jenkins',
    name: 'Jenkins',
    tagline: 'The leading open source automation server',
    description: 'Jenkins is a self-contained, open source automation server that can be used to automate tasks related to building, testing, and delivering/deploying software.',
    website: 'https://www.jenkins.io',
    githubUrl: 'https://github.com/jenkinsci/jenkins',
    docsUrl: 'https://www.jenkins.io/doc/',
    license: 'MIT',
    languages: ['Java'],
    platforms: ['Self-hosted'],
    deploymentOptions: ['Docker', 'Kubernetes', 'WAR'],
    pricingModel: 'free',
    setupDifficulty: 'medium',
    maturityLevel: 'stable',
    stars: 23000,
    forks: 8700,
    isFeatured: true,
    isVerified: true,
    displayOrder: 1,
    domainSlug: 'devops',
    toolCategorySlug: 'ci-cd',
    replacesTools: [],
  },
  {
    slug: 'drone',
    name: 'Drone CI',
    tagline: 'Continuous integration platform built on Docker',
    description: 'Drone is a self-service Continuous Integration platform for busy development teams. It is container-native and uses a simple YAML configuration.',
    website: 'https://www.drone.io',
    githubUrl: 'https://github.com/harness/drone',
    docsUrl: 'https://docs.drone.io',
    license: 'Apache-2.0',
    languages: ['Go'],
    platforms: ['Self-hosted'],
    deploymentOptions: ['Docker'],
    pricingModel: 'open-core',
    setupDifficulty: 'easy',
    maturityLevel: 'stable',
    stars: 32000,
    forks: 2800,
    isFeatured: false,
    isVerified: true,
    displayOrder: 2,
    domainSlug: 'devops',
    toolCategorySlug: 'ci-cd',
    replacesTools: [],
  },
];

// ═══════════════════════════════════════════════════════════════
// SEED FUNCTIONS
// ═══════════════════════════════════════════════════════════════

async function seedMainCategories() {
  console.log('📁 Seeding Main Categories...');
  
  for (const category of mainCategories) {
    await prisma.alternativeMainCategory.upsert({
      where: { slug: category.slug },
      update: category,
      create: category,
    });
    console.log(`  ✅ ${category.name}`);
  }
}

async function seedDomains() {
  console.log('\n📂 Seeding Domains...');
  
  for (const domain of domains) {
    const mainCategory = await prisma.alternativeMainCategory.findUnique({
      where: { slug: domain.mainCategorySlug },
    });
    
    if (!mainCategory) {
      console.log(`  ❌ Main category not found: ${domain.mainCategorySlug}`);
      continue;
    }
    
    const { mainCategorySlug, ...domainData } = domain;
    
    await prisma.alternativeDomain.upsert({
      where: { slug: domain.slug },
      update: { ...domainData, mainCategoryId: mainCategory.id },
      create: { ...domainData, mainCategoryId: mainCategory.id },
    });
    console.log(`  ✅ ${domain.name} (${mainCategory.name})`);
  }
}

async function seedToolCategories() {
  console.log('\n🔧 Seeding Tool Categories...');
  
  for (const toolCategory of toolCategories) {
    const domain = await prisma.alternativeDomain.findUnique({
      where: { slug: toolCategory.domainSlug },
    });
    
    if (!domain) {
      console.log(`  ❌ Domain not found: ${toolCategory.domainSlug}`);
      continue;
    }
    
    const { domainSlug, ...toolCategoryData } = toolCategory;
    
    await prisma.alternativeToolCategory.upsert({
      where: { slug: toolCategory.slug },
      update: { ...toolCategoryData, domainId: domain.id },
      create: { ...toolCategoryData, domainId: domain.id },
    });
    console.log(`  ✅ ${toolCategory.name} (${domain.name})`);
  }
}

async function seedProprietaryTools() {
  console.log('\n🏢 Seeding Proprietary Tools...');
  
  for (const tool of proprietaryTools) {
    await prisma.proprietaryTool.upsert({
      where: { slug: tool.slug },
      update: tool,
      create: tool,
    });
    console.log(`  ✅ ${tool.name}`);
  }
}

async function seedAlternatives() {
  console.log('\n🌟 Seeding Alternatives...');
  
  for (const alt of alternatives) {
    const domain = await prisma.alternativeDomain.findUnique({
      where: { slug: alt.domainSlug },
    });
    
    if (!domain) {
      console.log(`  ❌ Domain not found: ${alt.domainSlug}`);
      continue;
    }
    
    let toolCategoryId: string | null = null;
    if (alt.toolCategorySlug) {
      const toolCategory = await prisma.alternativeToolCategory.findUnique({
        where: { slug: alt.toolCategorySlug },
      });
      toolCategoryId = toolCategory?.id || null;
    }
    
    // Get proprietary tool IDs
    const proprietaryIds: string[] = [];
    for (const toolSlug of alt.replacesTools || []) {
      const tool = await prisma.proprietaryTool.findUnique({
        where: { slug: toolSlug },
      });
      if (tool) {
        proprietaryIds.push(tool.id);
      }
    }
    
    const { domainSlug, toolCategorySlug, replacesTools, ...altData } = alt;
    
    // Upsert the alternative
    const alternative = await prisma.alternative.upsert({
      where: { slug: alt.slug },
      update: {
        ...altData,
        domainId: domain.id,
        toolCategoryId,
      },
      create: {
        ...altData,
        domainId: domain.id,
        toolCategoryId,
      },
    });
    
    // Create replaces links
    for (const proprietaryId of proprietaryIds) {
      await prisma.alternativeReplaces.upsert({
        where: {
          alternativeId_proprietaryId: {
            alternativeId: alternative.id,
            proprietaryId,
          },
        },
        update: {},
        create: {
          alternativeId: alternative.id,
          proprietaryId,
        },
      });
    }
    
    console.log(`  ✅ ${alt.name} (replaces: ${replacesTools?.join(', ') || 'none'})`);
  }
}

// ═══════════════════════════════════════════════════════════════
// MAIN SEED FUNCTION
// ═══════════════════════════════════════════════════════════════

async function main() {
  console.log('🌱 Starting Open Source Alternatives Seed...\n');
  console.log('═'.repeat(50));
  
  try {
    await seedMainCategories();
    await seedDomains();
    await seedToolCategories();
    await seedProprietaryTools();
    await seedAlternatives();
    
    console.log('\n' + '═'.repeat(50));
    console.log('✅ Seed completed successfully!');
    console.log('═'.repeat(50));
    
    // Print summary
    const counts = await Promise.all([
      prisma.alternativeMainCategory.count(),
      prisma.alternativeDomain.count(),
      prisma.alternativeToolCategory.count(),
      prisma.proprietaryTool.count(),
      prisma.alternative.count(),
      prisma.alternativeReplaces.count(),
    ]);
    
    console.log('\n📊 Summary:');
    console.log(`  • Main Categories: ${counts[0]}`);
    console.log(`  • Domains: ${counts[1]}`);
    console.log(`  • Tool Categories: ${counts[2]}`);
    console.log(`  • Proprietary Tools: ${counts[3]}`);
    console.log(`  • Alternatives: ${counts[4]}`);
    console.log(`  • Replaces Links: ${counts[5]}`);
    
  } catch (error) {
    console.error('\n❌ Seed failed:', error);
    throw error;
  }
}

// ═══════════════════════════════════════════════════════════════
// RUN SEED
// ═══════════════════════════════════════════════════════════════

main()
  .catch((e) => {
    console.error('Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
