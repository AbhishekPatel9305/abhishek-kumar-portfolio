export const assetUrl = (path: string) =>
  `${import.meta.env.BASE_URL}${path.replace(/^\/+/, "")}`;

export const PROFILE = {
  name: "Abhishek Kumar",
  handle: "~/abhishek-kumar · ai-ml",
  role: "AI / ML Engineer · Applied NLP · Full-Stack Systems",
  location: "Jalandhar, Punjab, India",
  origin: "Muzaffarnagar, Uttar Pradesh",
  email: "abhishek7783patel@gmail.com",
  phone: "+91-9286222377",
  phoneHref: "tel:+919286222377",
  github: "https://github.com/AbhishekPatel9305",
  linkedin: "https://www.linkedin.com/in/abhishekkumar9305/",
  portfolio: "https://abhishek-kumar-portfolio-lxx.caffeine.xyz/",
  photo: assetUrl(
    "assets/uploads/abhi_picc-019d2b4a-e837-736e-ad80-19c9f7f76097-1.jpeg",
  ),
  resumePdf: assetUrl(
    "assets/abhishek_kumar_resume-019d4f86-0cf4-71b9-a8d5-68526953f37f.pdf",
  ),
  summary:
    "B.Tech CSE (AI & ML) student building deployed, tested machine learning products — from bias-audited fraud detection and offline Chrome extensions to multilingual civic NLP command centers.",
};

export interface ProjectItem {
  title: string;
  period: string;
  category: string;
  summary: string;
  highlights: string[];
  tags: string[];
  github: string;
  live?: string;
  liveLabel?: string;
  accent: "blue" | "teal" | "slate";
}

export const FEATURED_PROJECTS: ProjectItem[] = [
  {
    title: "Fake Profile Detection System",
    period: "Nov 2025 – Dec 2025 · Upgraded 2026",
    category: "Applied ML & Browser Extension",
    summary:
      "End-to-end social account authenticity detector with a live Streamlit web app, official public API lookup, and a 100% offline Manifest V3 Chrome Extension.",
    highlights: [
      "Leak-free 5-model benchmark (Random Forest: 0.9947 CV Macro F1, 0.9999 ROC-AUC, 0.00371 Brier score)",
      "Audited & removed 29.1% language shortcut bias and fixed legacy label-alignment bug",
      "Exported 250-tree RF to pure JS in Chrome MV3 extension (0.000000 parity diff vs scikit-learn)",
    ],
    tags: ["Python", "scikit-learn", "Streamlit", "Chrome MV3", "GitHub Actions", "pytest"],
    github: "https://github.com/AbhishekPatel9305/Fake-Profile-Detection-Using-ML",
    live: "https://fake-profile-detection-using-m-krudhceug2t9vqbvb9uebu.streamlit.app/",
    liveLabel: "Live Streamlit App",
    accent: "blue",
  },
  {
    title: "Smart City Public Feedback Analysis",
    period: "Mar 2026 – Apr 2026",
    category: "Multilingual NLP & LLM Systems",
    summary:
      "Civic grievance command center turning unstructured English, Hinglish, and Hindi complaints into SLA-prioritized municipal actions and executive briefings.",
    highlights: [
      "Negation-aware sentiment engine, department routing & P1–P4 SLA triage across 8 civic categories",
      "TF-IDF + NMF topic discovery, cosine duplicate clustering & 30-day ward hotspot analytics",
      "Offline Markdown executive reports plus optional BYOK Google Gemini / OpenAI live briefings",
    ],
    tags: ["Python", "NLP", "TF-IDF / NMF", "Streamlit", "Gemini / OpenAI API", "pytest"],
    github:
      "https://github.com/AbhishekPatel9305/Public-Feedback-Analysis-System-for-Smart-Cities-Using-Deep-NLP-and-LLMs-",
    live: "https://public-feedback-analysis-system-for-smart-co74qyjmthl4hehefmzc.streamlit.app/",
    liveLabel: "Live Command Center",
    accent: "teal",
  },
  {
    title: "Law Guide India",
    period: "Oct 2025 – Nov 2025",
    category: "Civic Web Application",
    summary:
      "Fast, fully client-side legal awareness web application simplifying Indian laws, citizen rights, and essential legal guidance for everyday users.",
    highlights: [
      "Structured navigation across 10+ legal categories including property, criminal & consumer law",
      "Intuitive, accessible responsive UI built for non-legal audiences with zero backend latency",
    ],
    tags: ["HTML", "CSS", "JavaScript", "Responsive Design", "Vercel"],
    github: "https://github.com/AbhishekPatel9305/Law-Guide-India",
    live: "https://law-guide-india.vercel.app",
    liveLabel: "Live Vercel App",
    accent: "slate",
  },
];

export const MORE_PROJECTS = [
  {
    title: "GPT-2 Custom Voice Fine-Tuning",
    note: "Generative AI experiment fine-tuning GPT-2 for custom fairy-tale narrative generation.",
    tags: ["GPT-2", "Transformers", "GenAI"],
    github:
      "https://github.com/AbhishekPatel9305/GPT2-Fine-Tuning-Custom-Voice-Fairy-Tale-Style-",
  },
  {
    title: "Multilingual Translation Tool",
    note: "Streamlit app for cross-language text conversion paired with synthesized audio playback.",
    tags: ["Python", "Streamlit", "NLP"],
    github: "https://github.com/AbhishekPatel9305/Language-Translation-Tool",
  },
  {
    title: "House Price Prediction",
    note: "Applied regression pipeline predicting housing prices from structured tabular features.",
    tags: ["Python", "scikit-learn", "Pandas"],
    github:
      "https://github.com/AbhishekPatel9305/House-Price-Prediction-using-Linear-Regression",
  },
  {
    title: "LPU CGPA Calculator",
    note: "Fast, responsive CGPA & SGPA web utility built for LPU students.",
    tags: ["Web App", "Vercel"],
    github: "https://github.com/AbhishekPatel9305/lpu-cgpa-calculator",
    live: "https://lpu-cgpa-calculator-nu.vercel.app",
  },
];

export const SKILL_GROUPS = [
  {
    title: "Languages",
    items: ["Python", "C++", "Java", "C", "JavaScript", "TypeScript", "SQL"],
  },
  {
    title: "ML, NLP & Data",
    items: [
      "scikit-learn",
      "Pandas",
      "NumPy",
      "NLTK",
      "TF-IDF / NMF",
      "Explainable AI",
      "Feature Engineering",
    ],
  },
  {
    title: "Web & App Systems",
    items: [
      "Streamlit",
      "React",
      "HTML / CSS",
      "Chrome Extensions (MV3)",
      "REST APIs",
      "LLM API Integration",
    ],
  },
  {
    title: "Tools & Fundamentals",
    items: [
      "Git & GitHub",
      "GitHub Actions CI",
      "pytest",
      "Jupyter Notebook",
      "VS Code",
      "MySQL",
      "OOP & DSA",
    ],
  },
];

export type CertCategory = "Oracle & Cloud" | "AI & Algorithms" | "Networking & Web";

export interface CertItem {
  title: string;
  issuer: string;
  date: string;
  category: CertCategory;
  verifyUrl?: string;
  verifyLabel?: string;
  pdfUrl?: string;
}

export const CERTIFICATIONS: CertItem[] = [
  {
    title: "Oracle Cloud Infrastructure 2025 Certified AI Foundations Associate",
    issuer: "Oracle",
    date: "May 2026",
    category: "Oracle & Cloud",
    verifyUrl:
      "https://catalog-education.oracle.com/pls/certview/sharebadge?id=CCB286F7E6FEE822ABF12678650DE6BE4F3D908303B010EB88F978F4AE2BD55A",
    verifyLabel: "Verify Badge",
  },
  {
    title: "Oracle Data Platform 2025 Certified Foundations Associate",
    issuer: "Oracle",
    date: "Apr 2026",
    category: "Oracle & Cloud",
    verifyUrl:
      "https://catalog-education.oracle.com/pls/certview/sharebadge?id=6AEED1909CAFACCA31E756A6C460AC34A0FB86EF7585B3ADA6E8A5DCA012BC11",
    verifyLabel: "Verify Badge",
  },
  {
    title: "Dynamic Programming Camp",
    issuer: "AlgoUniversity",
    date: "Mar 2026",
    category: "AI & Algorithms",
    verifyUrl:
      "https://d3uam8jk4sa4y4.cloudfront.net/static/certificates/Dynamic_Programming_camp/abhishek-kumar.png",
    verifyLabel: "View Certificate",
  },
  {
    title: "Oracle Cloud Infrastructure 2025 Certified Foundations Associate",
    issuer: "Oracle",
    date: "Mar 2026",
    category: "Oracle & Cloud",
    verifyUrl:
      "https://catalog-education.oracle.com/pls/certview/sharebadge?id=28FCF1BD76D74C0813E31DF28FDED24C2B5BB2D3DC688F135030BD710BB58A91",
    verifyLabel: "Verify Badge",
  },
  {
    title: "Master Generative AI & Generative AI Tools",
    issuer: "Infosys Springboard",
    date: "Aug 2025",
    category: "AI & Algorithms",
    pdfUrl: assetUrl("assets/uploads/Master-Generative-AI-Generative-AI-tools-2.pdf"),
  },
  {
    title: "Build Generative AI Apps and Solutions with No-Code Tools",
    issuer: "Infosys Springboard",
    date: "Aug 2025",
    category: "AI & Algorithms",
    pdfUrl: assetUrl(
      "assets/uploads/Build-Generative-AI-Apps-and-solutions-with-No-Code-Tools-1.pdf",
    ),
  },
  {
    title: "Computational Theory: Language Principle & Finite Automata",
    issuer: "Infosys Springboard",
    date: "Aug 2025",
    category: "AI & Algorithms",
    pdfUrl: assetUrl(
      "assets/uploads/Computational-Theory-Language-Principle-Finite-Automata-Theory-1.pdf",
    ),
  },
  {
    title: "Computer Communications Specialization",
    issuer: "University of Colorado (Coursera)",
    date: "Nov 2024",
    category: "Networking & Web",
    verifyUrl:
      "https://www.coursera.org/account/accomplishments/specialization/W0NDVNQ5BU1Z",
    verifyLabel: "Verify Credential",
    pdfUrl: assetUrl("assets/uploads/Computer-Communications-certificate-2.pdf"),
  },
  {
    title: "The Bits and Bytes of Computer Networking",
    issuer: "Google (Coursera)",
    date: "Sep 2024",
    category: "Networking & Web",
    pdfUrl: assetUrl(
      "assets/uploads/The-Bits-and-Bytes-of-Computer-Networking-certificate-3.pdf",
    ),
  },
  {
    title: "Responsive Web Design (300 Hours)",
    issuer: "freeCodeCamp",
    date: "Nov 2023",
    category: "Networking & Web",
    verifyUrl:
      "https://freecodecamp.org/certification/AbhishekPatel9162/responsive-web-design",
    verifyLabel: "Verify Certificate",
  },
];

export const TRAINING = {
  title: "Logic Building, Programming and Data Structures",
  org: "Lovely Professional University — Centre for Professional Enhancement",
  period: "Jun 2025 – Jul 2025",
  points: [
    "Built algorithmic thinking and structured problem-solving skills using C and Python.",
    "Implemented arrays, linked lists, stacks, queues, and trees while solving 50+ DSA problems.",
  ],
  pdfUrl: assetUrl("assets/uploads/Summer-Training-Certificate-1.pdf"),
};

export const ACHIEVEMENTS = [
  {
    title: "Marketing Lead — EventViewz (LPU)",
    period: "Aug 2025 – Present",
    detail:
      "Leading end-to-end marketing strategy and campus outreach for EventViewz at Lovely Professional University.",
  },
  {
    title: "1st Position — LPU Freshmen League 2023",
    period: "2023",
    detail: "Winner of the university-wide Reel-Making Competition.",
  },
];

export const EDUCATION = [
  {
    school: "Lovely Professional University, Punjab",
    degree: "B.Tech in Computer Science & Engineering (AI & ML)",
    period: "Sep 2023 – Present",
    score: "CGPA: 6.76",
    location: "Jalandhar, Punjab",
  },
  {
    school: "LJP SVM Inter College",
    degree: "Intermediate (Class XII)",
    period: "Apr 2022 – Mar 2023",
    score: "82%",
    location: "Muzaffarnagar, Uttar Pradesh",
  },
  {
    school: "LJP SVM Inter College",
    degree: "Matriculation (Class X)",
    period: "Apr 2020 – Mar 2021",
    score: "80%",
    location: "Muzaffarnagar, Uttar Pradesh",
  },
];
