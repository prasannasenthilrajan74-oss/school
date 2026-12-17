export interface MediaAsset {
  id: string;
  src: string;
  alt: string;
  caption: string;
  category: "school" | "facilities" | "events";
  orientation: "landscape" | "portrait" | "square";
  focalPosition?: "center" | "top";
}

export const SCHOOL_MEDIA: Record<string, MediaAsset> = {
  crestLogo: {
    id: "crest-logo",
    src: "/images/school/school-crest-logo.jpg",
    alt: "Official crest of Thiruvalluvar Vidhyashram Senior Secondary School",
    caption: "Official School Crest — Excellence, Integrity, Courage",
    category: "school",
    orientation: "square",
  },
  chessTournament: {
    id: "chess-tournament",
    src: "/images/events/chess-tournament.jpg",
    alt: "Thiruvalluvar Vidhyashram student competing at the Krish Chess Tournament in school uniform",
    caption: "Krish Chess Tournament — Focused Strategy & Academic Discipline",
    category: "events",
    orientation: "landscape",
    focalPosition: "top",
  },
  footballTurfHuddle: {
    id: "football-turf-huddle",
    src: "/images/facilities/football-turf-huddle.jpg",
    alt: "Student football team in a pre-match huddle on the outdoor synthetic turf",
    caption: "Outdoor Synthetic Football Turf & Team Athletics",
    category: "facilities",
    orientation: "landscape",
  },
  vrLibraryHall: {
    id: "vr-library-hall",
    src: "/images/facilities/vr-library-hall.jpg",
    alt: "Students in white uniform experiencing Virtual Reality learning inside the library hall",
    caption: "VR Classroom & Centrally Air-Conditioned Library",
    category: "facilities",
    orientation: "landscape",
  },
  scienceLabPractical: {
    id: "science-lab-practical",
    src: "/images/facilities/science-lab-practical.jpg",
    alt: "Senior students performing hands-on chemistry laboratory experiments in uniform",
    caption: "Senior Secondary Science Laboratory Practicals",
    category: "facilities",
    orientation: "portrait",
    focalPosition: "top",
  },
  physicsLabBalance: {
    id: "physics-lab-balance",
    src: "/images/facilities/physics-lab-balance.jpg",
    alt: "Faculty guiding senior students with an analytical balance in the science lab",
    caption: "Guided Physics & Chemistry Measurements",
    category: "facilities",
    orientation: "portrait",
    focalPosition: "top",
  },
  kindergartenLearning: {
    id: "kindergarten-learning",
    src: "/images/school/kindergarten-learning.jpg",
    alt: "Kindergarten student arranging tactile learning blocks in an early-years classroom",
    caption: "Kindergarten Tactile Learning & Early Numeracy",
    category: "school",
    orientation: "portrait",
    focalPosition: "top",
  },
  footballTurfCoaching: {
    id: "football-turf-coaching",
    src: "/images/facilities/football-turf-coaching.jpg",
    alt: "Physical education coach briefing students on the outdoor football turf",
    caption: "Structured Physical Education Coaching",
    category: "facilities",
    orientation: "portrait",
    focalPosition: "top",
  },
  footballTurfAction: {
    id: "football-turf-action",
    src: "/images/facilities/football-turf-action.jpg",
    alt: "Students practicing football drills on the synthetic pitch",
    caption: "Daily Turf Practice & Conditioning",
    category: "facilities",
    orientation: "portrait",
    focalPosition: "top",
  },
  studentsCampusTurf: {
    id: "students-campus-turf",
    src: "/images/school/students-campus-turf.jpg",
    alt: "Primary students in uniform seated outdoors on the campus turf",
    caption: "Primary Wing Campus Life",
    category: "school",
    orientation: "portrait",
    focalPosition: "top",
  },
  vibgyorAnnualDay: {
    id: "vibgyor-annual-day",
    src: "/images/events/vibgyor-annual-day.jpg",
    alt: "Students performing traditional folk dance on stage during VIBGYOR Annual Day",
    caption: "VIBGYOR Annual Day Cultural Showcase",
    category: "events",
    orientation: "landscape",
  },
  footballTurfMatch: {
    id: "football-turf-match",
    src: "/images/facilities/football-turf-match.jpg",
    alt: "Interschool football tournament teams lined up on the campus turf",
    caption: "Interschool 5-a-Side Football Tournament",
    category: "events",
    orientation: "landscape",
  },
  megaSportsMeet: {
    id: "mega-sports-meet",
    src: "/images/events/mega-sports-meet.jpg",
    alt: "Students in yellow house jerseys at the Mega Sports Meet",
    caption: "Mega Sports Meet & House Spirit",
    category: "events",
    orientation: "landscape",
    focalPosition: "top",
  },
  sportsHouseFormation: {
    id: "sports-house-formation",
    src: "/images/events/sports-house-formation.jpg",
    alt: "Students in yellow house uniforms seated in star formation during sports day",
    caption: "Annual Sports Meet House Formation",
    category: "events",
    orientation: "landscape",
  },
};

export const GALLERY_MEDIA: MediaAsset[] = [
  SCHOOL_MEDIA.chessTournament,
  SCHOOL_MEDIA.footballTurfHuddle,
  SCHOOL_MEDIA.vrLibraryHall,
  SCHOOL_MEDIA.scienceLabPractical,
  SCHOOL_MEDIA.physicsLabBalance,
  SCHOOL_MEDIA.kindergartenLearning,
  SCHOOL_MEDIA.studentsCampusTurf,
  SCHOOL_MEDIA.footballTurfCoaching,
  SCHOOL_MEDIA.footballTurfMatch,
  SCHOOL_MEDIA.sportsHouseFormation,
  SCHOOL_MEDIA.vibgyorAnnualDay,
  SCHOOL_MEDIA.megaSportsMeet,
];
