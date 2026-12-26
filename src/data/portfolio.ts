export interface ProjectCaseStudy {
  problemStatement: string;
  architectureDecisions: string;
  pipelineOrApiDesign: {
    title: string;
    items: string[];
  };
  hardestChallenge: string;
  screenshot?: string;
  screenshotAlt?: string;
}

export interface ProjectItem {
  id: string;
  chapter: string;
  title: string;
  subtitle: string;
  badge?: string;
  description: string;
  myPart?: string;
  stack: string[];
  visualisationLabel: string;
  visualisationNodes: string[];
  githubUrl?: string;
  demoUrl?: string;
  caseStudy: ProjectCaseStudy;
}

export interface SkillGroup {
  id: string;
  label: string;
  tierDescription: string;
  items: string[];
}

export interface ExperienceItem {
  id: string;
  role: string;
  organization: string;
  periodOrMetric: string;
  scope: string;
}

export interface NavItem {
  id: string;
  label: string;
  href: string;
}

export interface PortfolioData {
  seo: {
    siteUrl: string;
    title: string;
    description: string;
    keywords: string[];
  };
  profile: {
    name: string;
    firstName: string;
    lastName: string;
    shortName: string;
    headline: string;
    summary: string;
    philosophy: string;
    origin: string;
    focus: string;
    lookingFor: string;
    education: {
      degree: string;
      institution: string;
      city: string;
      graduationYear: string;
    };
  };
  links: {
    resumeUrl: string;
    email: string;
    linkedinUrl: string;
    githubUrl: string;
  };
  contact: {
    web3formsAccessKey: string;
    heading: string;
    subheading: string;
  };
  navItems: NavItem[];
  skillGroups: SkillGroup[];
  projects: ProjectItem[];
  experiences: ExperienceItem[];
}

export const portfolioData: PortfolioData = {
  seo: {
    siteUrl: "https://portfolio.kd45aayush.workers.dev",
    title: "Ayush Kumar Dwibedi — Java/Spring Boot & Full-Stack Developer",
    description:
      "Portfolio of Ayush Kumar Dwibedi, BTech CSE student at SRM Institute of Science and Technology, Chennai. Focused on Java/Spring Boot backend, full-stack systems, and applied ML.",
    keywords: [
      "Ayush Kumar Dwibedi",
      "Java",
      "Spring Boot",
      "Full-Stack Developer",
      "AI ML",
      "SRM Institute of Science and Technology",
      "Portfolio",
    ],
  },
  profile: {
    name: "Ayush Kumar Dwibedi",
    firstName: "Ayush Kumar",
    lastName: "Dwibedi",
    shortName: "AKD",
    headline:
      "Backend developer building with Java and Spring Boot, with an AI/ML foundation.",
    summary:
      "BTech CSE undergraduate at SRM Institute of Science and Technology, Chennai. Originally from Nepal, building reliable backend services and full-stack software.",
    philosophy:
      "I enjoy understanding systems from the inside out — building reliable backends, exploring applied AI, and turning complex ideas into working software.",
    origin: "Nepal",
    focus: "Java/Spring Boot backend and full-stack development, with an ML background",
    // TODO: Add your target internships / placements and target role (e.g., "Software Engineering / Backend Internships (2027)").
    lookingFor: "",
    education: {
      degree: "BTech CSE",
      institution: "SRM Institute of Science and Technology",
      city: "Chennai",
      graduationYear: "2028",
    },
  },
  links: {
    resumeUrl: "https://drive.google.com/file/d/1dJ8Sd_QpW0ydaUhXsQUhYCH5KuNQEkUi/view",
    email: "kd45aayush@gmail.com",
    linkedinUrl: "https://www.linkedin.com/in/aayush-dwibedi-631463389",
    githubUrl: "https://github.com/kdaayush",
  },
  contact: {
    web3formsAccessKey: "0cd272f1-1089-47ae-91ed-89d2691d5c81",
    heading: "Initiate a conversation.",
    subheading:
      "Available for engineering discussions, backend or full-stack collaborations, and upcoming opportunities.",
  },
  navItems: [
    { id: "about", label: "About", href: "#about" },
    { id: "skills", label: "Skills", href: "#skills" },
    { id: "projects", label: "Projects", href: "#projects" },
    { id: "experience", label: "Experience", href: "#experience" },
    { id: "contact", label: "Contact", href: "#contact" },
  ],
  skillGroups: [
    {
      id: "proficient",
      label: "Proficient",
      tierDescription: "Independently build production systems",
      items: ["Java", "Spring Boot", "REST APIs", "MySQL", "Git & GitHub", "Docker"],
    },
    {
      id: "working-knowledge",
      label: "Working Knowledge",
      tierDescription: "Implement features & services",
      items: [
        "React",
        "JavaScript",
        "Node.js",
        "PostgreSQL",
        "Redis",
        "GraphQL",
        "C++",
      ],
    },
    {
      id: "familiar",
      label: "Familiar",
      tierDescription: "Core fundamentals & applied projects",
      items: ["Python", "PyTorch", "OpenCV", "Tailwind CSS", "Linux"],
    },
  ],
  projects: [
    {
      id: "traceforge",
      chapter: "02",
      title: "TraceForge",
      subtitle: "API Monitoring Platform",
      badge: "Systems & Observability",
      description:
        "Self-hosted synthetic REST API monitoring platform with scheduled health checks, Redis-cached status reads, and transition-aware failure alerting.",
      stack: ["Java", "Spring Boot", "React", "PostgreSQL/MySQL", "Redis", "Docker"],
      visualisationLabel: "Conceptual visualisation — not live monitoring data",
      visualisationNodes: [
        "Scheduler",
        "Health Probe",
        "Redis",
        "PostgreSQL/MySQL",
        "Alerts",
      ],
      githubUrl: "https://github.com/kdaayush/TraceForge",
      demoUrl: "",
      caseStudy: {
        problemStatement:
          "Teams need lightweight, self-hosted synthetic uptime monitoring without heavy SaaS overhead.",
        architectureDecisions:
          "Scheduled Spring Boot health-check workers + Redis caching for fast status reads + JWT-secured REST APIs + React incident dashboard, containerized with Docker.",
        pipelineOrApiDesign: {
          title: "Database & API Design",
          items: [
            "Endpoint targets, check intervals, and historical incident records persisted in relational storage (PostgreSQL/MySQL).",
            "Latest endpoint status snapshots and alert cooldown keys cached in Redis for sub-millisecond dashboard reads.",
            "JWT-authenticated REST APIs for registering probes, querying latency series, and inspecting incident transitions.",
            "Multi-container Docker setup isolating Spring Boot workers, database, Redis cache, and React UI.",
          ],
        },
        hardestChallenge:
          "Preventing alert fatigue and duplicate incident triggers during transient network blips by adding state-transition checks and Redis-backed cooldown caching.",
        screenshot: "/projects/traceforge.png",
        screenshotAlt: "TraceForge API monitoring dashboard preview",
      },
    },
    {
      id: "pathway-explorer",
      chapter: "03",
      title: "Pathway Explorer",
      subtitle: "Biological Pathway & Gene/Protein Interaction Explorer",
      badge: "4th Place · IEEE GRASS Hackathon 2025 · Team of 4",
      description:
        "Unified biological pathway and gene/protein interaction explorer aggregating KEGG, Reactome, BioCyc, and UniProt behind GraphQL and REST endpoints.",
      stack: ["Spring Boot", "GraphQL", "REST APIs", "React"],
      visualisationLabel: "Conceptual molecular pathway visualisation",
      visualisationNodes: [
        "Gene Node",
        "Protein Complex",
        "GraphQL Resolver",
        "Pathway Edge",
      ],
      githubUrl: "https://github.com/kdaayush",
      demoUrl: "",
      caseStudy: {
        problemStatement:
          "Biological pathway data is fragmented across separate databases with inconsistent schemas.",
        architectureDecisions:
          "Unified backend aggregating KEGG, Reactome, BioCyc, and UniProt behind REST endpoints and GraphQL-powered pathway recommendation logic.",
        pipelineOrApiDesign: {
          title: "Database & API Design",
          items: [
            "Dedicated REST ingestion clients adapting external schemas from KEGG, Reactome, BioCyc, and UniProt.",
            "Unified GraphQL schema exposing canonical Gene, Protein, and Pathway Edge types through nested resolvers.",
            "Pathway recommendation queries surfacing cross-database relationships directly to the React exploration UI.",
          ],
        },
        hardestChallenge:
          "Normalizing heterogeneous external API responses into a single queryable GraphQL schema without stalling client response times.",
      },
    },
    {
      id: "dipad",
      chapter: "Applied ML",
      title: "Medical Image Analysis (DIPAD)",
      subtitle: "4-Stage Diagnostic Imaging & Hybrid Classification Pipeline",
      badge: "96% Test Accuracy · 3-Class Classification",
      description:
        "4-stage medical imaging pipeline achieving 96% test accuracy on a 3-class classification task (Normal / Tumour / Pneumonia).",
      stack: ["Python", "PyTorch", "OpenCV", "CNN", "SVM"],
      visualisationLabel: "4-stage imaging pipeline breakdown",
      visualisationNodes: [
        "CLAHE Enhancement",
        "NLM / Wiener",
        "GLCM · LBP · PCA",
        "Hybrid CNN + SVM",
      ],
      githubUrl: "https://github.com/kdaayush",
      demoUrl: "",
      caseStudy: {
        problemStatement:
          "Diagnostic medical scans frequently exhibit low regional contrast and acquisition noise that degrade feature extraction across Normal, Tumour, and Pneumonia classes.",
        architectureDecisions:
          "4-stage medical imaging pipeline achieving 96% test accuracy on a 3-class classification task (Normal / Tumour / Pneumonia), pairing OpenCV preprocessing with classical descriptors and deep PyTorch CNN + SVM classification.",
        pipelineOrApiDesign: {
          title: "4-Stage Processing Pipeline",
          items: [
            "Stage 1 — CLAHE contrast enhancement to normalize local intensity distribution across scans.",
            "Stage 2 — NLM / Wiener noise restoration reducing sensor grain while preserving lesion edges.",
            "Stage 3 — GLCM / LBP texture descriptor extraction compressed via PCA feature selection.",
            "Stage 4 — Hybrid SVM + CNN classification achieving 96% test accuracy across Normal, Tumour, and Pneumonia.",
          ],
        },
        hardestChallenge:
          "Balancing Wiener/NLM denoising aggressiveness so background scanner noise is removed without smoothing out fine textural markers relied on by GLCM/LBP descriptors and CNN convolutions.",
      },
    },
  ],
  experiences: [
    {
      id: "srm-insider",
      role: "Vice President",
      organization: "SRM Insider",
      periodOrMetric: "2025 – Present",
      scope:
        "Oversee technical domains, club branding, recruitment, corporate communications, and sponsorship outreach for SRMIST's tech media club.",
    },
    {
      id: "ecell-srmist",
      role: "Tech Associate Lead",
      organization: "E-Cell SRMIST",
      periodOrMetric: "2024 – 2026",
      scope:
        "Mentored junior developer teams on Git, Docker, and full-stack web workflows (React, Node.js, REST APIs); designed technical onboarding tasks and coordinated campus ideathons and workshops.",
    },
    {
      id: "interact-kathmandu",
      role: "Volunteer",
      organization: "Interact Club of Kathmandu",
      periodOrMetric: "34+ initiatives",
      scope:
        "Helped organize and execute 34+ community service and outreach initiatives.",
    },
  ],
};
