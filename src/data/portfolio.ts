export const PROFILE = {
  name: "Abhishek Kumar",
  tagline:
    "I build machine learning systems, multilingual NLP tools, and fast web software.",
  location: "Muzaffarnagar, Uttar Pradesh 251001",
  studyLocation: "Jalandhar, Punjab",
  email: "abhishek7783patel@gmail.com",
  phone: "+91-9286222377",
  phoneHref: "tel:+919286222377",
  github: "https://github.com/AbhishekPatel9305",
  linkedin: "https://www.linkedin.com/in/abhishekkumar9305/",
  photo: "/assets/abhishek-profile.jpeg",
  resumePdf: "/assets/resume.pdf?v=2026-12-28",
};

export interface ProjectItem {
  id: string;
  title: string;
  period: string;
  category: string;
  summary: string;
  bullets: string[];
  stack: string;
  github: string;
  live: string;
  demo?: "fraud" | "nlp";
}

export const FEATURED_PROJECTS: ProjectItem[] = [
  {
    id: "01",
    title: "Public Feedback Analysis System for Smart Cities",
    period: "Mar 2026 – Apr 2026",
    category: "NLP & LLM Systems",
    summary:
      "Citizen feedback NLP platform turning unstructured civic complaints into structured insights, priorities, and executive-ready summaries.",
    bullets: [
      "Developed an NLP system for citizen feedback with classification, sentiment, urgency detection, and topic modeling.",
      "Generated LLM-ready summaries to enable data-driven decision-making for authorities.",
      "Utilized Python with NLP techniques using Scikit-learn, Pandas, NumPy, and NLTK.",
    ],
    stack: "Python · Scikit-learn · Pandas · NumPy · NLTK",
    github:
      "https://github.com/AbhishekPatel9305/Public-Feedback-Analysis-System-for-Smart-Cities-Using-Deep-NLP-and-LLMs-",
    live: "https://public-feedback-analysis-system-for-smart-co74qyjmthl4hehefmzc.streamlit.app/",
    demo: "nlp",
  },
  {
    id: "02",
    title: "Fake Profile Detection System using Machine Learning",
    period: "Nov 2025 – Dec 2025",
    category: "Applied ML",
    summary:
      "End-to-end social account authenticity detector with feature engineering, model benchmarking, live web app, and Chrome extension.",
    bullets: [
      "Built and optimized a Random Forest model (~94% accuracy baseline) using feature engineering and activity-based analysis.",
      "Evaluated performance using ROC-AUC (0.94), confusion matrix, and cross-validation; compared multiple models.",
    ],
    stack: "Python · Scikit-learn · Pandas",
    github: "https://github.com/AbhishekPatel9305/Fake-Profile-Detection-Using-ML",
    live: "https://fake-profile-detection-using-m-krudhceug2t9vqbvb9uebu.streamlit.app/",
    demo: "fraud",
  },
  {
    id: "03",
    title: "Law Guide India",
    period: "Oct 2025 – Nov 2025",
    category: "Web Application",
    summary:
      "Fast, fully client-side legal awareness web application making Indian laws and citizen rights accessible on any device.",
    bullets: [
      "Developed a responsive legal awareness website with structured navigation across multiple law categories.",
      "Designed an intuitive UI to simplify understanding of complex legal information for general users.",
      "Built a fast, fully client-side application ensuring accessibility and smooth performance.",
    ],
    stack: "HTML · CSS · JavaScript",
    github: "https://github.com/AbhishekPatel9305/Law-Guide-India",
    live: "https://law-guide-india.vercel.app",
  },
];

export const MORE_PROJECTS = [
  {
    title: "GPT-2 Custom Voice Fine-Tuning",
    type: "GenAI",
    url: "https://github.com/AbhishekPatel9305/GPT2-Fine-Tuning-Custom-Voice-Fairy-Tale-Style-",
  },
  {
    title: "Multilingual Translation Tool",
    type: "Streamlit · NLP",
    url: "https://github.com/AbhishekPatel9305/Language-Translation-Tool",
  },
  {
    title: "House Price Prediction",
    type: "Scikit-learn",
    url: "https://github.com/AbhishekPatel9305/House-Price-Prediction-using-Linear-Regression",
  },
  {
    title: "LPU CGPA Calculator",
    type: "Web Utility",
    url: "https://lpu-cgpa-calculator-nu.vercel.app",
  },
];

export const TRAINING = {
  title: "Logic Building, Programming and Data Structures",
  org: "Lovely Professional University – Centre for Professional Enhancement",
  period: "Jun 2025 – Jul 2025",
  bullets: [
    "Gained hands-on experience in algorithmic thinking and structured problem-solving using C and Python.",
    "Implemented core data structures (arrays, linked lists, stacks, queues, trees); solved 50+ problems to strengthen logic and problem-solving skills.",
  ],
  pdfUrl: "/assets/certs/summer-training-dsa.pdf",
};

export interface SkillGroup {
  label: string;
  items: string[];
}

export const SKILL_GROUPS: SkillGroup[] = [
  { label: "Languages", items: ["Python", "C++", "Java"] },
  { label: "Web Technologies", items: ["HTML", "CSS", "JavaScript"] },
  {
    label: "Libraries / Frameworks",
    items: ["Scikit-learn", "Pandas", "NumPy", "NLTK"],
  },
  {
    label: "Tools",
    items: ["Git", "GitHub", "Jupyter Notebook", "VS Code", "MySQL"],
  },
  {
    label: "Core Skills",
    items: ["Machine Learning & NLP", "OOP", "Database Fundamentals"],
  },
];

export interface CertItem {
  title: string;
  issuer: string;
  date: string;
  url: string;
  onResume: boolean;
}

export const CERTIFICATIONS: CertItem[] = [
  {
    title: "Oracle Cloud Infrastructure 2025 Certified AI Foundations Associate",
    issuer: "Oracle",
    date: "May 2026",
    url: "https://catalog-education.oracle.com/pls/certview/sharebadge?id=CCB286F7E6FEE822ABF12678650DE6BE4F3D908303B010EB88F978F4AE2BD55A",
    onResume: true,
  },
  {
    title: "Oracle Data Platform 2025 Certified Foundations Associate",
    issuer: "Oracle",
    date: "Apr 2026",
    url: "https://catalog-education.oracle.com/pls/certview/sharebadge?id=6AEED1909CAFACCA31E756A6C460AC34A0FB86EF7585B3ADA6E8A5DCA012BC11",
    onResume: true,
  },
  {
    title: "Dynamic Programming Camp",
    issuer: "AlgoUniversity",
    date: "Mar 2026",
    url: "https://d3uam8jk4sa4y4.cloudfront.net/static/certificates/Dynamic_Programming_camp/abhishek-kumar.png",
    onResume: true,
  },
  {
    title: "Oracle Cloud Infrastructure 2025 Certified Foundations Associate",
    issuer: "Oracle",
    date: "Mar 2026",
    url: "https://catalog-education.oracle.com/pls/certview/sharebadge?id=28FCF1BD76D74C0813E31DF28FDED24C2B5BB2D3DC688F135030BD710BB58A91",
    onResume: true,
  },
  {
    title: "Computer Communications Specialization",
    issuer: "University of Colorado (Coursera)",
    date: "Nov 2024",
    url: "https://www.coursera.org/account/accomplishments/specialization/W0NDVNQ5BU1Z",
    onResume: true,
  },
  {
    title: "Responsive Web Design (300 Hours)",
    issuer: "FreeCodeCamp",
    date: "Nov 2023",
    url: "https://freecodecamp.org/certification/AbhishekPatel9162/responsive-web-design",
    onResume: true,
  },
  {
    title: "Master Generative AI & Generative AI Tools",
    issuer: "Infosys Springboard",
    date: "Aug 2025",
    url: "/assets/certs/master-genai-infosys.pdf",
    onResume: false,
  },
  {
    title: "Build Generative AI Apps and Solutions with No-Code Tools",
    issuer: "Infosys Springboard",
    date: "Aug 2025",
    url: "/assets/certs/nocode-genai-infosys.pdf",
    onResume: false,
  },
  {
    title: "Computational Theory: Language Principle & Finite Automata",
    issuer: "Infosys Springboard",
    date: "Aug 2025",
    url: "/assets/certs/computational-theory-infosys.pdf",
    onResume: false,
  },
  {
    title: "The Bits and Bytes of Computer Networking",
    issuer: "Google (Coursera)",
    date: "Sep 2024",
    url: "/assets/certs/google-networking-coursera.pdf",
    onResume: false,
  },
];

export interface EducationItem {
  school: string;
  degree: string;
  score: string;
  period: string;
  location: string;
}

export const EDUCATION: EducationItem[] = [
  {
    school: "Lovely Professional University Punjab",
    degree: "Computer Science and Engineering (AI & ML)",
    score: "CGPA: 6.76",
    period: "Sep 2023 – Present",
    location: "Jalandhar, Punjab",
  },
  {
    school: "LJP SVM Inter College",
    degree: "Intermediate",
    score: "Percentage: 82%",
    period: "Apr 2022 – Mar 2023",
    location: "Muzaffarnagar, Uttar Pradesh",
  },
  {
    school: "LJP SVM Inter College",
    degree: "Matriculation",
    score: "Percentage: 80%",
    period: "Apr 2020 – Mar 2021",
    location: "Muzaffarnagar, Uttar Pradesh",
  },
];
