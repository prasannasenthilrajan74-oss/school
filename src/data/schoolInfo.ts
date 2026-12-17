export interface LeadershipMember {
  role: string;
  name: string;
  qualifications?: string;
}

export interface AcademicStage {
  id: string;
  title: string;
  gradeRange: string;
  summary: string;
  highlights: string[];
}

export interface FacilityItem {
  id: string;
  title: string;
  category: "STEM & Digital" | "Academic Support" | "Sports & Arts" | "Safety & Wellness";
  summary: string;
  verifiedDetails: string;
  imageKey?: string;
}

export interface EventItem {
  id: string;
  title: string;
  category: "Cultural" | "Sports" | "National & Festive";
  summary: string;
  scheduleStatus: string;
  imageKey?: string;
}

export interface FeeReference {
  stage: string;
  admissionFee: string;
  tuitionFee: string;
  verificationNote: string;
}

export const SCHOOL_INFO = {
  name: "Thiruvalluvar Vidhyashram",
  fullName: "Thiruvalluvar Vidhyashram Senior Secondary School",
  motto: "Excellence · Integrity · Courage",
  trustName: "Thiruvalluvar Educational Trust",
  board: "Central Board of Secondary Education (CBSE)",
  affiliationNumber: "1931787",
  schoolCode: "57418",
  type: "Co-educational Senior Secondary School (Nursery to Class XII)",
  address: {
    line1: "No. 4/4A, Corporation Road, OMR",
    line2: "Thoraipakkam, Perungudi (Near World Trade Centre)",
    cityStatePin: "Chennai, Tamil Nadu – 600096",
    full: "No. 4/4A, Corporation Road, OMR, Thoraipakkam, Perungudi (Near World Trade Centre), Chennai – 600096",
  },
  contact: {
    phones: ["+91 96261 37777", "+91 96261 47777", "+91 96261 57777"],
    primaryPhoneHref: "tel:+919626137777",
    email: "admin@thiruvalluvarvidhyashram.school",
    officeHours: "Monday – Saturday, 8:30 AM – 6:00 PM",
    campusTourHours: "Monday – Friday, 9:00 AM – 12:00 PM (by enquiry / appointment)",
    youtubeUrl: "https://www.youtube.com/@thiruvalluvarvidhyashram",
    legacySiteUrl: "https://thiruvalluvarvidhyashram.school/",
  },
  vision:
    "To uproot the education poverty and to develop a sphere of confidence to become responsible citizen, who seek to achieve their full potential.",
  missionPillars: [
    {
      title: "Safe & Inclusive Environment",
      description:
        "Creating a safe, joyous campus where every student is known, respected, and supported according to their learning needs.",
    },
    {
      title: "Individualism & Responsibility",
      description:
        "Encouraging each child to grow with self-confidence, personal accountability, and care for others inside and beyond school.",
    },
    {
      title: "Global Readiness",
      description:
        "Equipping young learners with foundational knowledge, digital fluency, and critical thinking skills to engage confidently with the world.",
    },
    {
      title: "Balanced Curriculum & Excellence",
      description:
        "Building an inclusive CBSE curriculum spanning diverse learning styles, STEM exploration, creative arts, and co-curricular growth.",
    },
  ],
  leadership: [
    {
      role: "Correspondent",
      name: "Dr. Jayasankar K.",
    },
    {
      role: "Joint Correspondent",
      name: "Ms. Sujatha Jayasankar",
    },
    {
      role: "Principal",
      name: "Mrs. Vanitha N.",
      qualifications: "B.Sc., M.Sc. (Psychology), M.Phil. (Clinical Psychology)",
    },
  ] as LeadershipMember[],
  facultyProfile: {
    sourceNote: "Per CBSE Mandatory Public Disclosure records",
    totalTeachers: 23,
    pgt: 12,
    tgt: 7,
    prt: 1,
    specialEducator: "Jeevaprem C.",
    wellnessCounselor: "Vijay S.",
  },
  academicStages: [
    {
      id: "kindergarten",
      title: "Kindergarten & Play School",
      gradeRange: "Nursery, LKG & UKG",
      summary:
        "Early childhood learning focused on joyful exploration, phonics, foundational numeracy, social habits, and sensory activities.",
      highlights: [
        "Play-way and activity-oriented foundation",
        "Guided language and motor skill development",
        "Nurturing early-years classroom support",
      ],
    },
    {
      id: "primary",
      title: "Primary Wing",
      gradeRange: "Classes I – V",
      summary:
        "Structured CBSE foundational learning strengthening reading comprehension, mathematics, environmental studies, and creative expression.",
      highlights: [
        "Interactive Smart Classroom sessions",
        "Balanced literacy, language & STEM foundations",
        "Library reading periods & visual/performing arts",
      ],
    },
    {
      id: "middle",
      title: "Middle School",
      gradeRange: "Classes VI – VIII",
      summary:
        "Concept-driven CBSE curriculum encouraging scientific inquiry, analytical reasoning, robotics projects, and collaborative learning.",
      highlights: [
        "Hands-on Science, Computer & Robotics Labs",
        "VR-assisted experiential concept modules",
        "Structured assessments and sports participation",
      ],
    },
    {
      id: "secondary",
      title: "Secondary Wing",
      gradeRange: "Classes IX – X",
      summary:
        "Focused CBSE board preparation integrating conceptual depth, laboratory practicals, academic counseling, and disciplined study habits.",
      highlights: [
        "Dedicated Physics, Chemistry, Biology & Math labs",
        "Minimum 75% attendance requirement per CBSE norms",
        "Mentorship and wellness counselor guidance",
      ],
    },
    {
      id: "senior-secondary",
      title: "Senior Secondary",
      gradeRange: "Classes XI – XII",
      summary:
        "CBSE Senior Secondary streams preparing students for board examinations and higher-education pathways.",
      highlights: [
        "Science Stream: Physics, Chemistry, Mathematics, Biology & Computer Science",
        "Commerce Stream: Accountancy, Business Studies, Economics & Computer Science",
        "12 Post Graduate Teachers (PGT) supporting senior classes",
      ],
    },
  ] as AcademicStage[],
  facilities: [
    {
      id: "vr-smart-classes",
      title: "VR Classrooms & Smart Classes",
      category: "STEM & Digital",
      summary:
        "Technology-enabled smart boards paired with Virtual Reality learning stations for immersive, visual concept understanding.",
      verifiedDetails: "Includes digital simulations, e-books, and multimedia classroom instruction.",
      imageKey: "vrLibraryHall",
    },
    {
      id: "robotics-lab",
      title: "Dedicated Robotics & STEM Lab",
      category: "STEM & Digital",
      summary:
        "Practical robotics environment fostering hands-on prototyping, computational thinking, and creative problem solving.",
      verifiedDetails: "Integrated with Science, Computer Science, Mathematics, and Language laboratories.",
      imageKey: "scienceLabPractical",
    },
    {
      id: "science-computer-labs",
      title: "Science & Computer Laboratories",
      category: "STEM & Digital",
      summary:
        "Dedicated Physics, Chemistry, Biology, Mathematics, Computer Science, and Language labs aligned with CBSE standards.",
      verifiedDetails: "Supports structured practical coursework across Middle, Secondary, and Senior Secondary levels.",
      imageKey: "physicsLabBalance",
    },
    {
      id: "library",
      title: "Centrally Air-Conditioned Library",
      category: "Academic Support",
      summary:
        "Calm reading environment stocked with books, encyclopedias, reference volumes, and educational magazines.",
      verifiedDetails: "Seats 50+ students with an initial collection of approximately 1,500 books and periodicals.",
      imageKey: "vrLibraryHall",
    },
    {
      id: "football-turf",
      title: "Football Turf & Sports Infrastructure",
      category: "Sports & Arts",
      summary:
        "Large outdoor football turf complemented by structured physical education, athletics, and yoga practice.",
      verifiedDetails: "Hosts inter-house games and the school's Mega Sports Meet.",
      imageKey: "footballTurfHuddle",
    },
    {
      id: "arts-music",
      title: "Music Room & Art Studio",
      category: "Sports & Arts",
      summary:
        "Dedicated spaces for visual arts, vocal/instrumental practice, and performing arts rehearsals.",
      verifiedDetails: "Supports student showcases including the annual VIBGYOR celebration.",
    },
    {
      id: "gps-transport",
      title: "Live GPS-Enabled School Transport",
      category: "Safety & Wellness",
      summary:
        "School bus service equipped with live GPS tracking, supervised transit guidelines, and trained bus caretakers.",
      verifiedDetails: "Women drivers and caretakers support student safety; exact route schedules provided by the school office.",
    },
    {
      id: "wellness-canteen",
      title: "Wellness Counseling, Medical Care & Canteen",
      category: "Safety & Wellness",
      summary:
        "On-campus wellness counseling, special-educator support, periodic medical check-ups, and an in-campus canteen.",
      verifiedDetails: "Supported by Special Educator (Jeevaprem C.) and Wellness Counselor (Vijay S.).",
    },
  ] as FacilityItem[],
  events: [
    {
      id: "vibgyor",
      title: "VIBGYOR — Annual Day Celebration",
      category: "Cultural",
      summary:
        "The school's flagship annual showcase celebrating performing arts, drama, music, and student growth across grades.",
      scheduleStatus: "Annual Academic Calendar event (current-year date confirmed by circular)",
      imageKey: "vibgyorAnnualDay",
    },
    {
      id: "sports-meet",
      title: "Mega / Annual Sports Meet",
      category: "Sports",
      summary:
        "Track and field competitions, team games on the school turf, march-past, and athletic events promoting teamwork and fitness.",
      scheduleStatus: "Scheduled annually per school sports calendar",
      imageKey: "megaSportsMeet",
    },
    {
      id: "chess-yoga",
      title: "Krish Chess Tournament & Yoga Day",
      category: "Sports",
      summary:
        "Inter-school chess competitions and International Yoga Day assemblies cultivating focus, strategy, and physical balance.",
      scheduleStatus: "Annual co-curricular highlights",
      imageKey: "chessTournament",
    },
    {
      id: "pongal-festivals",
      title: "Pongal, Children's Day & Cultural Celebrations",
      category: "National & Festive",
      summary:
        "Traditional harvest, festive, and seasonal observances including Pongal, Children's Day, Vijayadashami, and Christmas.",
      scheduleStatus: "Observed across academic terms",
      imageKey: "childrensDay",
    },
    {
      id: "national-days",
      title: "Republic Day & National Observances",
      category: "National & Festive",
      summary:
        "Flag hoisting, student assemblies, and civic programs nurturing constitutional values and community spirit.",
      scheduleStatus: "Annual national calendar observances",
    },
  ] as EventItem[],
  campusRulesSummary: [
    "Minimum 75% student attendance is mandatory for examination eligibility.",
    "Students must carry their official school identity card daily and wear the prescribed clean uniform.",
    "Personal electronic gadgets, mobile phones, expensive watches, and jewelry are not permitted on campus.",
    "Disciplined conduct and respect for drivers and caretakers are mandatory on school transport buses.",
  ],
  archivedFeeReference: [
    {
      stage: "Kindergarten",
      admissionFee: "₹40,000",
      tuitionFee: "₹23,700",
      verificationNote: "Historical reference from school disclosure; confirm current academic-year schedule with the office.",
    },
    {
      stage: "Primary (Classes I – V)",
      admissionFee: "₹50,000",
      tuitionFee: "₹23,700",
      verificationNote: "Historical reference from school disclosure; confirm current academic-year schedule with the office.",
    },
    {
      stage: "Middle (Classes VI – VIII)",
      admissionFee: "₹50,000",
      tuitionFee: "₹27,500",
      verificationNote: "Historical reference from school disclosure; confirm current academic-year schedule with the office.",
    },
  ] as FeeReference[],
  admissionDocumentsChecklist: [
    "Student Birth Certificate",
    "Aadhaar Card copy (student / parent as applicable)",
    "Residence / Address Proof",
    "Passport-size photographs of the child",
    "Community / Caste Certificate (if applicable)",
    "Transfer Certificate (TC) & previous academic report cards (for Class I and above)",
  ],
  admissionsClassOptions: [
    "Nursery",
    "LKG",
    "UKG",
    "Class I",
    "Class II",
    "Class III",
    "Class IV",
    "Class V",
    "Class VI",
    "Class VII",
    "Class VIII",
    "Class IX",
    "Class X",
    "Class XI (Science)",
    "Class XI (Commerce)",
    "Class XII",
  ],
  academicYearOptions: ["2026–2027", "2027–2028"],
  unverifiedItemsNotice: [
    "Exact current-year bell timings per wing (to be confirmed by school administration).",
    "Current-year Senior Secondary and Secondary fee breakdown & installment schedule.",
    "Detailed bus route stops and zone fees (live GPS fleet available; route sheet pending school upload).",
    "Downloadable PDF copies of CBSE Mandatory Public Disclosure appendices (link to verified PDFs pending).",
    "Additional static building exterior photography when live domain TLS is renewed.",
  ],
} as const;
