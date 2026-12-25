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
}

export interface SkillGroup {
  id: string;
  label: string;
  items: string[];
}

export interface ExperienceItem {
  id: string;
  role: string;
  organization: string;
  periodOrMetric: string;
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
    origin: string;
    focus: string;
    lookingFor: string;
    education: {
      degree: string;
      institution: string;
      city: string;
      cgpa: string;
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
    // TODO: Update with your production Vercel or custom domain URL.
    siteUrl: "https://ayushdwibedi.vercel.app",
    title: "Ayush Kumar Dwibedi — Java/Spring Boot & Full-Stack Developer",
    description:
      "Portfolio of Ayush Kumar Dwibedi, BTech CSE (AI & ML) student at SRM Institute of Science and Technology, Chennai. Focused on Java/Spring Boot backend, full-stack systems, and applied ML.",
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
      "BTech CSE (AI & ML) undergraduate at SRM Institute of Science and Technology, Chennai. Originally from Nepal, building reliable backend services and full-stack software.",
    origin: "Nepal",
    focus: "Java/Spring Boot backend and full-stack development, with an ML background",
    // TODO: Add your target internships / placements and target role (e.g., "Software Engineering / Backend Internships (2027)").
    lookingFor: "",
    education: {
      degree: "BTech CSE (AI & ML)",
      institution: "SRM Institute of Science and Technology",
      city: "Chennai",
      cgpa: "8.17/10",
      graduationYear: "2028",
    },
  },
  links: {
    // TODO: Place your resume at public/resume.pdf and set "/resume.pdf" (or an external link). Missing links stay hidden.
    resumeUrl: "",
    // TODO: Add your email address (e.g., "you@example.com").
    email: "",
    // TODO: Add your LinkedIn profile URL.
    linkedinUrl: "",
    // TODO: Add your GitHub profile URL.
    githubUrl: "",
  },
  contact: {
    // TODO: Add your public Web3Forms access key from https://web3forms.com/
    web3formsAccessKey: "",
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
      id: "languages",
      label: "Languages",
      items: ["Java", "Python", "C++", "JavaScript"],
    },
    {
      id: "backend",
      label: "Backend & APIs",
      items: ["Spring Boot", "Node.js", "Express", "REST", "GraphQL", "JWT"],
    },
    {
      id: "frontend",
      label: "Frontend",
      items: ["React"],
    },
    {
      id: "data-ml",
      label: "Data & ML",
      items: ["PostgreSQL", "MySQL", "MongoDB", "PyTorch", "OpenCV"],
    },
    {
      id: "tooling",
      label: "Tooling",
      items: ["Docker", "Git", "Gradle"],
    },
  ],
  projects: [
    {
      id: "traceforge",
      chapter: "02",
      title: "TraceForge",
      subtitle: "REST API Monitoring Platform",
      badge: "Systems & Observability",
      description:
        "REST API monitoring platform with scheduled health checks, uptime, response time and status tracking, and failure alerts.",
      stack: ["Java", "Spring Boot", "MySQL", "Redis", "Docker", "JWT"],
      visualisationLabel: "Conceptual visualisation — not live monitoring data",
      visualisationNodes: [
        "Scheduler",
        "Health Probe",
        "Redis",
        "MySQL",
        "Alerts",
      ],
      // TODO: Add TraceForge GitHub URL.
      githubUrl: "",
      // TODO: Add TraceForge Demo URL.
      demoUrl: "",
    },
    {
      id: "pathway-explorer",
      chapter: "03",
      title: "Pathway Explorer",
      subtitle: "Biological Pathway & Gene/Protein Interaction Explorer",
      badge: "4th Place · IEEE GRASS Hackathon 2025 · Team of 4",
      description:
        "Biological pathway and gene/protein interaction explorer built in a team of 4, finishing 4th place at IEEE GRASS Hackathon 2025.",
      // TODO: Fill in your specific contribution in Pathway Explorer.
      myPart: "",
      stack: ["Spring Boot", "GraphQL", "REST"],
      visualisationLabel: "Conceptual molecular pathway visualisation",
      visualisationNodes: [
        "Gene Node",
        "Protein Complex",
        "GraphQL Resolver",
        "Pathway Edge",
      ],
      // TODO: Add Pathway Explorer GitHub URL.
      githubUrl: "",
      // TODO: Add Pathway Explorer Demo URL.
      demoUrl: "",
    },
  ],
  experiences: [
    {
      id: "srm-insider",
      role: "Vice President",
      organization: "SRM Insider",
      periodOrMetric: "2026",
    },
    {
      id: "ecell-srmist",
      role: "Tech Associate Lead",
      organization: "E-Cell SRMIST",
      periodOrMetric: "2024–2026",
    },
    {
      id: "interact-kathmandu",
      role: "Volunteer",
      organization: "Interact Club of Kathmandu",
      periodOrMetric: "34+ initiatives",
    },
  ],
};
