/**
 * Jimma Institute of Technology — campus, buildings & timetable conventions.
 * Based on JiT Kito-Furdisa campus (ju.edu.et/jit) and registrar-published class schedules.
 */

export const JIT_CAMPUS = {
  name: "Kito-Furdisa Campus",
  city: "Jimma, Ethiopia",
  university: "Jimma University",
  institute: "Jimma Institute of Technology (JiT)",
  established: 1997,
  dedicatedCampus: 2011,
  website: "https://ju.edu.et/jit/",
};

export const JIT_GATES = [
  { name: "Kollo Ber", note: "Main student entrance area" },
  { name: "Muz Ber", note: "Near campus clinic & services" },
];

export const JIT_BUILDINGS = [
  {
    id: "varnero",
    name: "Varnero Building",
    role: "Classrooms, labs & department offices",
    wings: 8,
    image: "/images/varnero-building.jpg",
    caption: "Varnero Hall — lectures, labs, and Varnero wing classrooms (W1–W8).",
  },
  {
    id: "rama",
    name: "Rama Building",
    role: "Classrooms & faculty offices (mirror layout to Varnero)",
    wings: 8,
    image: "/images/rama-building.jpg",
    caption: "Rama Building — eight wings with lecture rooms and staff offices.",
  },
  {
    id: "campus",
    name: "JiT Campus Overview",
    role: "Kito-Furdisa technology institute site",
    wings: null,
    image: "/images/kito-furdisa-campus.jpg",
    caption: "JiT at Kito-Furdisa — dedicated engineering & technology campus since 2011.",
  },
  {
    id: "ju-gate",
    name: "Jimma University Main Gate",
    role: "Jimma University (parent institution)",
    wings: null,
    image: "https://upload.wikimedia.org/wikipedia/commons/d/d8/Jimma_univercity_main_gate-september_2022.jpg",
    caption: "Jimma University main gate. Photo: Nesru Temam, CC BY-SA 4.0 (Wikimedia Commons).",
    external: true,
  },
];

/** How JiT publishes timetables (registrar / department channels). */
export const JIT_SCHEDULE_FORMAT = {
  academicYear: "2025–2026",
  semester: "Semester II",
  studyYear: 3,
  department: "Software Engineering",
  section: "01",
  publishedBy: "Department / Registrar",
  days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
  /** Common lecture block length at JiT (hours). */
  slotDurationMinutes: 170,
  timeSlots: [
    { label: "Morning", start: "08:00", end: "10:50" },
    { label: "Midday", start: "11:00", end: "13:50" },
    { label: "Afternoon", start: "14:00", end: "16:50" },
  ],
  roomPattern: "CR#### (classroom code) · Varnero / Rama wing",
  modes: ["Regular", "Extension", "Weekend"],
};

/** Representative Semester II timetable (matches CSMS demo data style). */
export const JIT_SAMPLE_WEEKLY = [
  {
    day: "Monday",
    start: "08:00",
    end: "10:50",
    course: "SENG 3051",
    title: "Software Design & Architecture",
    room: "CR6304",
    building: "Varnero · Wing 6",
    instructor: "Mr. Kuma Girma",
  },
  {
    day: "Tuesday",
    start: "09:00",
    end: "11:50",
    course: "SENG 3042",
    title: "Database Systems",
    room: "CR6303",
    building: "Varnero · Wing 6",
    instructor: "Dr. Tigist Alemu",
  },
  {
    day: "Wednesday",
    start: "14:00",
    end: "16:50",
    course: "SENG 3060",
    title: "Web Application Development",
    room: "Lab L2",
    building: "Rama · Wing 3",
    instructor: "Mr. Dawit Haile",
  },
  {
    day: "Thursday",
    start: "08:00",
    end: "10:50",
    course: "SENG 3071",
    title: "Computer Networks",
    room: "CR5201",
    building: "Rama · Wing 5",
    instructor: "Prof. Haile Gebre",
  },
  {
    day: "Friday",
    start: "10:00",
    end: "12:50",
    course: "SENG 3080",
    title: "Capstone Project I",
    room: "CR6304",
    building: "Varnero · Wing 6",
    instructor: "Dr. Kebede Wolde",
  },
];

/** Key dates pattern used on JiT registrar notices (illustrative). */
export const JIT_ACADEMIC_CALENDAR = [
  { phase: "Semester II classes begin", date: "Yekatit 04, 2018 E.C. (~ Feb 2026)" },
  { phase: "Add / drop window", date: "First week of semester (2 days)" },
  { phase: "Mid-semester assessments", date: "Mid-semester week" },
  { phase: "Final examinations", date: "End of semester (≈ 2 weeks)" },
  { phase: "Semester break", date: "Published by Registrar Office" },
];
