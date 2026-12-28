export const PROFILE = {
  name: "Abhishek Kumar",
  tagline: "I build machine learning systems, multilingual NLP tools, and fast web software.",
  location: "Jalandhar, India",
  email: "abhishek7783patel@gmail.com",
  phone: "+91-9286222377",
  phoneHref: "tel:+919286222377",
  github: "https://github.com/AbhishekPatel9305",
  linkedin: "https://www.linkedin.com/in/abhishekkumar9305/",
  photo: "/assets/abhishek-profile.jpeg",
  resumePdf: "/assets/resume.pdf",
  education: "B.Tech CSE (AI & ML), Lovely Professional University · 2023–2027",
};

export interface ProjectItem {
  id: string;
  title: string;
  category: string;
  summary: string;
  stack: string;
  github: string;
  live: string;
  demo?: "fraud" | "nlp";
}

export const FEATURED_PROJECTS: ProjectItem[] = [
  {
    id: "01",
    title: "Fake Profile Detection",
    category: "Applied ML · Chrome MV3",
    summary:
      "Language-agnostic authenticity detector with bias auditing, official public API lookup, and a 250-tree Random Forest running 100% offline in a Chrome extension.",
    stack: "Python · scikit-learn · Streamlit · JS",
    github: "https://github.com/AbhishekPatel9305/Fake-Profile-Detection-Using-ML",
    live: "https://fake-profile-detection-using-m-krudhceug2t9vqbvb9uebu.streamlit.app/",
    demo: "fraud",
  },
  {
    id: "02",
    title: "Smart City Feedback NLP",
    category: "Multilingual NLP · LLMs",
    summary:
      "Civic grievance command center for English, Hinglish, and Hindi complaints — negation-aware sentiment, SLA routing, topic modeling, and optional Gemini/OpenAI briefings.",
    stack: "Python · TF-IDF/NMF · Streamlit · LLM APIs",
    github:
      "https://github.com/AbhishekPatel9305/Public-Feedback-Analysis-System-for-Smart-Cities-Using-Deep-NLP-and-LLMs-",
    live: "https://public-feedback-analysis-system-for-smart-co74qyjmthl4hehefmzc.streamlit.app/",
    demo: "nlp",
  },
  {
    id: "03",
    title: "Law Guide India",
    category: "Civic Web App",
    summary:
      "Fast, zero-backend legal awareness web application making essential Indian laws, citizen rights, and everyday guidance accessible on any device.",
    stack: "HTML · CSS · JavaScript · Vercel",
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
    type: "scikit-learn",
    url: "https://github.com/AbhishekPatel9305/House-Price-Prediction-using-Linear-Regression",
  },
  {
    title: "LPU CGPA Calculator",
    type: "Web Utility",
    url: "https://lpu-cgpa-calculator-nu.vercel.app",
  },
];

export const STACK_LINE = [
  "Python",
  "TypeScript",
  "JavaScript",
  "C++",
  "SQL",
  "scikit-learn",
  "Pandas",
  "NumPy",
  "NLTK",
  "Transformers",
  "TF-IDF / NMF",
  "Streamlit",
  "React",
  "Chrome MV3",
  "GitHub Actions",
  "pytest",
];

export interface CertItem {
  title: string;
  issuer: string;
  year: string;
  url: string;
  featured?: boolean;
}

export const CERTIFICATIONS: CertItem[] = [
  {
    title: "OCI 2025 Certified AI Foundations Associate",
    issuer: "Oracle",
    year: "2026",
    url: "https://catalog-education.oracle.com/pls/certview/sharebadge?id=CCB286F7E6FEE822ABF12678650DE6BE4F3D908303B010EB88F978F4AE2BD55A",
    featured: true,
  },
  {
    title: "Oracle Data Platform 2025 Foundations Associate",
    issuer: "Oracle",
    year: "2026",
    url: "https://catalog-education.oracle.com/pls/certview/sharebadge?id=6AEED1909CAFACCA31E756A6C460AC34A0FB86EF7585B3ADA6E8A5DCA012BC11",
    featured: true,
  },
  {
    title: "Dynamic Programming Camp",
    issuer: "AlgoUniversity",
    year: "2026",
    url: "https://d3uam8jk4sa4y4.cloudfront.net/static/certificates/Dynamic_Programming_camp/abhishek-kumar.png",
    featured: true,
  },
  {
    title: "OCI 2025 Certified Foundations Associate",
    issuer: "Oracle",
    year: "2026",
    url: "https://catalog-education.oracle.com/pls/certview/sharebadge?id=28FCF1BD76D74C0813E31DF28FDED24C2B5BB2D3DC688F135030BD710BB58A91",
    featured: true,
  },
  {
    title: "Master Generative AI & Tools",
    issuer: "Infosys Springboard",
    year: "2025",
    url: "/assets/certs/master-genai-infosys.pdf",
  },
  {
    title: "Build GenAI Apps with No-Code Tools",
    issuer: "Infosys Springboard",
    year: "2025",
    url: "/assets/certs/nocode-genai-infosys.pdf",
  },
  {
    title: "Computational Theory & Finite Automata",
    issuer: "Infosys Springboard",
    year: "2025",
    url: "/assets/certs/computational-theory-infosys.pdf",
  },
  {
    title: "Computer Communications Specialization",
    issuer: "University of Colorado · Coursera",
    year: "2024",
    url: "https://www.coursera.org/account/accomplishments/specialization/W0NDVNQ5BU1Z",
  },
  {
    title: "The Bits and Bytes of Computer Networking",
    issuer: "Google · Coursera",
    year: "2024",
    url: "/assets/certs/google-networking-coursera.pdf",
  },
  {
    title: "Responsive Web Design (300 hrs)",
    issuer: "freeCodeCamp",
    year: "2023",
    url: "https://freecodecamp.org/certification/AbhishekPatel9162/responsive-web-design",
  },
];
