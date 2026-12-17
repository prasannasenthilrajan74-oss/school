export type FaqCategory =
  | "admissions"
  | "classes"
  | "academic_year"
  | "facilities"
  | "timings"
  | "transport"
  | "contact"
  | "general";

export interface FaqEntry {
  id: string;
  category: FaqCategory;
  question: string;
  aliases: string[];
  keywords: string[];
  answer: string;
  followUpSuggestions?: string[];
  actionLink?: {
    label: string;
    to: string;
  };
  lastReviewed: string;
  approvedBy: string;
}

/**
 * Approved FAQ Knowledge Base for Thiruvalluvar Vidhyashram Senior Secondary School.
 * Strictly factual: contains only verified institutional details and explicit
 * verification notices where school confirmation is pending. No invented policies.
 */
export const SCHOOL_FAQ_ENTRIES: FaqEntry[] = [
  {
    id: "faq-general-overview",
    category: "general",
    question: "What board is Thiruvalluvar Vidhyashram affiliated with?",
    aliases: [
      "which board is the school",
      "cbse affiliation number",
      "school code and trust",
      "about thiruvalluvar vidhyashram",
      "who is the principal",
    ],
    keywords: [
      "cbse",
      "affiliation",
      "1931787",
      "57418",
      "board",
      "trust",
      "principal",
      "vanitha",
      "correspondent",
      "jayasankar",
      "coeducational",
    ],
    answer:
      "Thiruvalluvar Vidhyashram Senior Secondary School is a co-educational CBSE-affiliated institution (Affiliation No. 1931787, School Code 57418) managed by the Thiruvalluvar Educational Trust. The school is led by Correspondent Dr. Jayasankar K., Joint Correspondent Ms. Sujatha Jayasankar, and Principal Mrs. Vanitha N.",
    followUpSuggestions: [
      "What classes are offered?",
      "Where is the school located?",
    ],
    actionLink: { label: "View CBSE Disclosure", to: "/mandatory-disclosure" },
    lastReviewed: "2026-12-17",
    approvedBy: "Verified CBSE disclosure & school record (awaiting final admin sign-off)",
  },
  {
    id: "faq-classes-offered",
    category: "classes",
    question: "What classes and streams are offered?",
    aliases: [
      "classes available",
      "grades offered",
      "does it have nursery",
      "senior secondary streams",
      "class 11 and 12 streams",
      "science commerce stream",
    ],
    keywords: [
      "classes",
      "grades",
      "nursery",
      "lkg",
      "ukg",
      "kindergarten",
      "primary",
      "middle",
      "secondary",
      "senior",
      "11",
      "12",
      "xi",
      "xii",
      "science",
      "commerce",
      "streams",
    ],
    answer:
      "The school serves students from Nursery / Kindergarten up to Senior Secondary (Class XII) across five wings: Kindergarten, Primary (Classes I–V), Middle (Classes VI–VIII), Secondary (Classes IX–X), and Senior Secondary (Classes XI–XII). Senior Secondary offers Science (Physics, Chemistry, Mathematics/Biology, Computer Science) and Commerce (Accountancy, Business Studies/Commerce, Economics, Computer Science).",
    followUpSuggestions: [
      "How do I apply for admission?",
      "What facilities are available?",
    ],
    actionLink: { label: "Explore Academics", to: "/academics" },
    lastReviewed: "2026-12-17",
    approvedBy: "Verified school record (awaiting final admin sign-off)",
  },
  {
    id: "faq-admissions-process",
    category: "admissions",
    question: "How do I submit an admission enquiry or apply?",
    aliases: [
      "how to get admission",
      "admission process",
      "apply online",
      "documents required for admission",
      "age criteria",
      "admission open",
    ],
    keywords: [
      "admission",
      "admissions",
      "apply",
      "enquiry",
      "enquire",
      "form",
      "documents",
      "birth certificate",
      "transfer certificate",
      "tc",
      "age",
      "eligibility",
    ],
    answer:
      "You can start by submitting the online Admission Enquiry Form on our website with parent/guardian details, mobile number, class seeking admission, and academic year. Standard documents typically requested during processing include Birth Certificate, Aadhaar copy, Address Proof, child photographs, and Transfer Certificate / previous report cards (for Class I and above). Exact age cut-offs and seat availability are confirmed by the school office.",
    followUpSuggestions: [
      "What is the fee structure?",
      "When can I visit the campus?",
    ],
    actionLink: { label: "Open Enquiry Form", to: "/contact#enquiry-form" },
    lastReviewed: "2026-12-17",
    approvedBy: "Verified school admissions overview (awaiting final admin sign-off)",
  },
  {
    id: "faq-academic-year-fees",
    category: "academic_year",
    question: "Which academic year is open and what is the fee structure?",
    aliases: [
      "academic year admissions",
      "school fees",
      "tuition fee",
      "admission fee",
      "fee structure",
      "2026 2027 admission",
    ],
    keywords: [
      "academic",
      "year",
      "2026",
      "2027",
      "2028",
      "fee",
      "fees",
      "tuition",
      "admission fee",
      "charges",
      "cost",
    ],
    answer:
      "Admission enquiries are currently open for the 2026–2027 and 2027–2028 academic years. Historical school disclosures list Admission/Tuition references for Kindergarten (₹40,000 / ₹23,700), Primary (₹50,000 / ₹23,700), and Middle (₹50,000 / ₹27,500). Because current-year circulars, Secondary/Senior Secondary schedules, and transport fees are issued directly by the administration, please confirm the exact current fee schedule via our admissions office.",
    followUpSuggestions: [
      "How do I contact the admissions office?",
      "How do I submit an enquiry?",
    ],
    actionLink: { label: "View Admissions & Fee Reference", to: "/admissions" },
    lastReviewed: "2026-12-17",
    approvedBy: "Published historical disclosure (current-year schedule pending confirmation)",
  },
  {
    id: "faq-facilities",
    category: "facilities",
    question: "What campus facilities are available for students?",
    aliases: [
      "school facilities",
      "does school have robotics or vr",
      "library details",
      "sports and football turf",
      "science and computer labs",
      "canteen and counselor",
    ],
    keywords: [
      "facility",
      "facilities",
      "vr",
      "virtual reality",
      "robotics",
      "smart class",
      "library",
      "lab",
      "labs",
      "science",
      "computer",
      "football",
      "turf",
      "sports",
      "music",
      "art",
      "campus canteen",
      "counselor",
      "medical",
    ],
    answer:
      "Thiruvalluvar Vidhyashram features Smart Classrooms, Virtual Reality (VR) learning classrooms, a Robotics Lab, dedicated Physics/Chemistry/Biology/Math/Computer/Language labs, a centrally air-conditioned library (50+ seating capacity, ~1,500 books and magazines), a large outdoor football turf, Music Room, Art Studio, in-campus canteen, wellness counseling, and periodic medical check-ups.",
    followUpSuggestions: [
      "Does the school provide bus transport?",
      "What events does the school celebrate?",
    ],
    actionLink: { label: "Explore Facilities", to: "/facilities" },
    lastReviewed: "2026-12-17",
    approvedBy: "Verified school record (awaiting final admin sign-off)",
  },
  {
    id: "faq-transport",
    category: "transport",
    question: "Does the school provide GPS-enabled transport?",
    aliases: [
      "school bus facility",
      "bus routes and gps",
      "transport safety",
      "van or bus tracking",
    ],
    keywords: [
      "transport",
      "bus",
      "buses",
      "gps",
      "tracking",
      "route",
      "routes",
      "pickup",
      "drop",
      "caretaker",
    ],
    answer:
      "Yes. The school operates live GPS-enabled bus transport supported by safety provisions including women drivers and caretakers. Exact bus stop coverage, timings, and transport fees for your residential area are not published online and must be requested from the school office through an enquiry.",
    followUpSuggestions: [
      "How do I contact the school office?",
    ],
    actionLink: { label: "Request Route Info via Enquiry", to: "/contact#enquiry-form" },
    lastReviewed: "2026-12-17",
    approvedBy: "Verified school record (route schedule pending school upload)",
  },
  {
    id: "faq-timings",
    category: "timings",
    question: "What are the school office hours and campus visiting timings?",
    aliases: [
      "school timings",
      "office hours",
      "when can parents visit",
      "campus tour timings",
      "working days",
    ],
    keywords: [
      "timing",
      "timings",
      "hours",
      "open",
      "visit",
      "tour",
      "schedule",
      "saturday",
      "morning",
      "bell",
    ],
    answer:
      "The school administrative office operates Monday to Saturday from 8:30 AM to 6:00 PM, and campus/admission tours are scheduled Monday to Friday from 9:00 AM to 12:00 PM. Exact wing-wise student bell timings are not published here and should be confirmed with the school office.",
    followUpSuggestions: [
      "Where is the campus located?",
      "Submit an admission enquiry",
    ],
    actionLink: { label: "Contact & Visit Details", to: "/contact" },
    lastReviewed: "2026-12-17",
    approvedBy: "Verified office/visit schedule (student bell timings pending confirmation)",
  },
  {
    id: "faq-contact-location",
    category: "contact",
    question: "Where is the school located and how can we contact the office?",
    aliases: [
      "school address",
      "phone number",
      "email id",
      "location near world trade centre",
      "perungudi thoraipakkam omr",
    ],
    keywords: [
      "address",
      "location",
      "located",
      "where",
      "omr",
      "perungudi",
      "thoraipakkam",
      "world trade centre",
      "chennai 600096",
      "600096",
      "phone",
      "call",
      "mobile",
      "email",
      "contact",
    ],
    answer:
      "Campus Address: No. 4/4A, Corporation Road, OMR, Thoraipakkam, Perungudi (Near World Trade Centre), Chennai – 600096. Phone: +91 96261 37777 / +91 96261 47777 / +91 96261 57777. Email: admin@thiruvalluvarvidhyashram.school.",
    followUpSuggestions: [
      "What are the office hours?",
      "How do I submit an enquiry?",
    ],
    actionLink: { label: "Contact Page & Map Details", to: "/contact" },
    lastReviewed: "2026-12-17",
    approvedBy: "Verified school contact record",
  },
];

export const UNKNOWN_FALLBACK_RESPONSE =
  "I can only answer verified questions from Thiruvalluvar Vidhyashram's approved school FAQ knowledge base, and I do not have confirmed information for that question. Please submit an admission enquiry or call our office on +91 96261 37777 / email admin@thiruvalluvarvidhyashram.school so our staff can assist accurately.";
