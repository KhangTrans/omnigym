/** Mock data for Personal Trainer portal (Coach Tran Minh Khang). */
export const ME = {
  name: "Tran Minh Khang",
  email: "khang.tran@omnigym.vn",
  phone: "0908 123 456",
  specialization: "Muscle Hypertrophy, Fat Loss, Minor Injury Rehabilitation",
  experience: 7,
  rating: 4.8,
  reviewCount: 126,
  bio: "Physical Education Graduate, 7 years in 1-on-1 personal training. Focused on biomechanically sound form, measurable progressive overload, and sustainable nutrition habits for busy professionals.",
  joined: "2021-03-01",
  hourlyRate: 450000,
};

export type Customer = {
  id: string;
  name: string;
  age: number;
  gender: "Male" | "Female";
  goal: string;
  package: string;
  sessionsDone: number;
  sessionsTotal: number;
  weight: number;
  startWeight: number;
  bodyFat: number;
  muscle: number;
  lastSession: string;
  status: "active" | "warning" | "expired";
  phone: string;
  injuries: string;
};

export const CUSTOMERS: Customer[] = [
  { id: "c1", name: "Nguyen Thu Ha", age: 29, gender: "Female", goal: "Fat Loss", package: "PT 24 Sessions", sessionsDone: 14, sessionsTotal: 24, weight: 58.4, startWeight: 63.2, bodyFat: 26.1, muscle: 23.8, lastSession: "2026-09-24", status: "active", phone: "0912 345 678", injuries: "None" },
  { id: "c2", name: "Le Quoc Bao", age: 34, gender: "Male", goal: "Muscle Hypertrophy", package: "PT 36 Sessions", sessionsDone: 30, sessionsTotal: 36, weight: 74.1, startWeight: 70.5, bodyFat: 16.4, muscle: 35.2, lastSession: "2026-09-23", status: "active", phone: "0903 222 111", injuries: "Mild lower back discomfort" },
  { id: "c3", name: "Pham Minh Anh", age: 26, gender: "Female", goal: "Toning & Definition", package: "PT 12 Sessions", sessionsDone: 10, sessionsTotal: 12, weight: 52.0, startWeight: 52.6, bodyFat: 24.0, muscle: 22.1, lastSession: "2026-09-15", status: "warning", phone: "0987 654 321", injuries: "None" },
  { id: "c4", name: "Vo Thanh Dat", age: 41, gender: "Male", goal: "Cardiovascular Health", package: "PT 24 Sessions", sessionsDone: 6, sessionsTotal: 24, weight: 86.3, startWeight: 88.0, bodyFat: 27.5, muscle: 33.0, lastSession: "2026-09-22", status: "active", phone: "0938 111 999", injuries: "Left knee discomfort" },
  { id: "c5", name: "Dang Ngoc Lan", age: 31, gender: "Female", goal: "Fat Loss", package: "PT 12 Sessions", sessionsDone: 12, sessionsTotal: 12, weight: 61.0, startWeight: 64.5, bodyFat: 28.3, muscle: 23.0, lastSession: "2026-08-30", status: "expired", phone: "0976 333 444", injuries: "None" },
  { id: "c6", name: "Huynh Gia Huy", age: 22, gender: "Male", goal: "Strength Building", package: "PT 36 Sessions", sessionsDone: 18, sessionsTotal: 36, weight: 66.7, startWeight: 66.5, bodyFat: 14.0, muscle: 31.4, lastSession: "2026-09-24", status: "warning", phone: "0909 777 888", injuries: "None" },
];
export const findCustomer = (id?: string) => CUSTOMERS.find((c) => c.id === id) ?? CUSTOMERS[0]!;

export const METRIC_HISTORY = [
  { date: "01/07", weight: 63.2, bodyFat: 30.0, muscle: 22.6 },
  { date: "15/07", weight: 62.1, bodyFat: 29.1, muscle: 22.9 },
  { date: "01/08", weight: 61.0, bodyFat: 28.2, muscle: 23.1 },
  { date: "15/08", weight: 60.1, bodyFat: 27.4, muscle: 23.3 },
  { date: "01/09", weight: 59.2, bodyFat: 26.8, muscle: 23.6 },
  { date: "15/09", weight: 58.4, bodyFat: 26.1, muscle: 23.8 },
];

export type Exercise = {
  id: string;
  name: string;
  muscleGroup: string;
  equipment: string;
};

export const EXERCISES: Exercise[] = [
  { id: "e1", name: "Barbell Back Squat", muscleGroup: "Legs", equipment: "Barbell" },
  { id: "e2", name: "Romanian Deadlift", muscleGroup: "Hamstrings / Glutes", equipment: "Barbell" },
  { id: "e3", name: "Barbell Bench Press", muscleGroup: "Chest", equipment: "Barbell" },
  { id: "e4", name: "Lat Pulldown", muscleGroup: "Back", equipment: "Cable" },
  { id: "e5", name: "Dumbbell Overhead Press", muscleGroup: "Shoulders", equipment: "Dumbbell" },
  { id: "e6", name: "Bicep Dumbbell Curl", muscleGroup: "Arms", equipment: "Dumbbell" },
];
export const findExercise = (id?: string) => EXERCISES.find((e) => e.id === id) ?? EXERCISES[0]!;

export type LessonPlanItem = {
  exerciseId: string;
  sets: number;
  reps: string;
  rest?: string;
};

export type LessonPlanDay = {
  day: number;
  name: string;
  items: LessonPlanItem[];
};

export type LessonPlan = {
  id: string;
  name: string;
  customerId: string;
  version: number;
  status?: "draft" | "published";
  days: LessonPlanDay[];
};

export const LESSON_PLANS: LessonPlan[] = [
  {
    id: "lp1",
    name: "12-Week Fat Loss Program",
    customerId: "c1",
    version: 3,
    days: [
      {
        day: 1,
        name: "Day 1 - Lower Body & Core",
        items: [
          { exerciseId: "e1", sets: 4, reps: "10-12" },
          { exerciseId: "e2", sets: 3, reps: "10-12" },
        ],
      },
    ],
  },
  {
    id: "lp2",
    name: "Hypertrophy Push-Pull-Legs",
    customerId: "c2",
    version: 2,
    days: [
      {
        day: 1,
        name: "Day 1 - Push",
        items: [
          { exerciseId: "e3", sets: 4, reps: "8-10" },
          { exerciseId: "e5", sets: 3, reps: "10-12" },
        ],
      },
    ],
  },
];
export const findPlan = (id?: string) => LESSON_PLANS.find((p) => p.id === id) ?? LESSON_PLANS[0]!;

export type Session = {
  id: string;
  customerId: string;
  date: string;
  start: string;
  end: string;
  status: "scheduled" | "completed" | "rescheduled" | "cancelled";
  focus?: string;
};

export const SESSIONS: Session[] = [
  { id: "s1", customerId: "c1", date: "2026-09-27", start: "07:00", end: "08:30", status: "scheduled" },
  { id: "s2", customerId: "c2", date: "2026-09-27", start: "09:00", end: "10:30", status: "scheduled" },
  { id: "s3", customerId: "c3", date: "2026-09-28", start: "17:00", end: "18:30", status: "scheduled" },
  { id: "s4", customerId: "c4", date: "2026-09-25", start: "15:00", end: "16:30", status: "completed" },
];
export const findSession = (id?: string) => SESSIONS.find((s) => s.id === id) ?? SESSIONS[0]!;

export type RescheduleReq = {
  id: string;
  customerId: string;
  from: string;
  to: string;
  reason: string;
  status: "pending" | "approved" | "rejected";
  createdBy: "trainer" | "customer";
};

export const RESCHEDULES: RescheduleReq[] = [
  { id: "rr1", customerId: "c1", from: "27/09/2026 06:00", to: "27/09/2026 18:00", reason: "Early morning meeting at company.", status: "pending", createdBy: "customer" },
  { id: "rr2", customerId: "c6", from: "26/09/2026 18:30", to: "28/09/2026 18:30", reason: "University midterm exam.", status: "pending", createdBy: "customer" },
  { id: "rr3", customerId: "c4", from: "24/09/2026 17:00", to: "25/09/2026 17:00", reason: "Business trip to Da Nang.", status: "approved", createdBy: "customer" },
  { id: "rr4", customerId: "c2", from: "30/09/2026 07:30", to: "01/10/2026 07:30", reason: "Trainer attending certification workshop.", status: "pending", createdBy: "trainer" },
];

export const WEEKLY_COMPLETED = [
  { week: "W1/08", sessions: 18 }, { week: "W2/08", sessions: 21 }, { week: "W3/08", sessions: 19 }, { week: "W4/08", sessions: 23 },
  { week: "W1/09", sessions: 22 }, { week: "W2/09", sessions: 24 }, { week: "W3/09", sessions: 20 }, { week: "W4/09", sessions: 17 },
];

export const ACTIVITY = [
  { text: "Nguyen Thu Ha completed 'Lower Body + HIIT' session", time: "07:05" },
  { text: "Huynh Gia Huy requested to reschedule to 28/09", time: "Yesterday" },
  { text: "You published lesson plan '12-Week Fat Loss - Phase 2' (v3)", time: "20/09" },
  { text: "Le Quoc Bao left a 5-star review", time: "18/09" },
  { text: "Certificate 'Foundational Sports Nutrition' pending manager review", time: "10/09" },
];

export const NOTIFICATIONS = [
  { id: "n1", title: "New Reschedule Request", body: "Huynh Gia Huy requested to move session from 26/09 18:30 to 28/09.", time: "24/09/2026 21:10", read: false, type: "Schedule" },
  { id: "n2", title: "Session Awaiting Verification", body: "Session on 24/09 with Nguyen Thu Ha has not been confirmed completed.", time: "24/09/2026 07:10", read: false, type: "Session" },
  { id: "n3", title: "New 5-Star Review", body: "Nguyen Thu Ha reviewed your training session.", time: "22/09/2026 20:00", read: false, type: "Review" },
  { id: "n4", title: "Certificate Expiring Soon", body: "ACE Certified Personal Trainer expires on 10/11/2026.", time: "20/09/2026 09:00", read: true, type: "Certificate" },
  { id: "n5", title: "Certificate Rejected", body: "“Motor Functional Rehabilitation” requires a clearer re-upload.", time: "22/08/2026 15:30", read: true, type: "Certificate" },
];

export type Review = {
  id: string;
  customer: string;
  rating: number;
  content: string;
  date: string;
  session: string;
  reply?: string;
};

export const REVIEWS: Review[] = [
  {
    id: "r1",
    customer: "Nguyen Thu Ha",
    rating: 5,
    content: "Coach Khang coaches very attentively, meticulously correcting deadlift and squat posture. My posture and endurance improved noticeably after 2 months.",
    date: "2026-09-22",
    session: "PT Session #14: Lower Body Hypertrophy",
    reply: "Thank you Ha! Keep maintaining this disciplined nutrition and workout momentum.",
  },
  {
    id: "r2",
    customer: "Le Quoc Bao",
    rating: 5,
    content: "Scientific workout program with clear progressive overload. Bench press increased by 15kg in 10 weeks.",
    date: "2026-09-18",
    session: "PT Session #28: Upper Body Push",
    reply: "Great discipline and consistency Bao! Let's aim for the 100kg milestone next.",
  },
  {
    id: "r3",
    customer: "Pham Minh Anh",
    rating: 4,
    content: "Coach is very enthusiastic, flexible with schedule changes when I have unexpected overtime.",
    date: "2026-09-12",
    session: "PT Session #10: Full Body Conditioning",
  },
  {
    id: "r4",
    customer: "Vo Thanh Dat",
    rating: 5,
    content: "Cardiovascular endurance and knee joint mobility improved significantly. Highly recommended.",
    date: "2026-09-08",
    session: "PT Session #6: Knee Rehab & Cardio",
    reply: "Always glad to support your health journey Dat!",
  },
];
export const findReview = (id?: string) => REVIEWS.find((r) => r.id === id) ?? REVIEWS[0]!;

export const CHAT_CONTACTS = CUSTOMERS.slice(0, 5).map((c, i) => ({
  id: c.id,
  name: c.name,
  online: i % 2 === 0,
  unread: i === 0 ? 2 : i === 3 ? 1 : 0,
  last: ["Can we train tomorrow coach?", "Got it, followed the meal plan", "Thank you coach", "Knee feels slightly stiff today", "See you next month"][i]!,
}));

export const CHAT_THREADS: Record<string, { from: "me" | "them"; text: string; time: string }[]> = {
  c1: [
    { from: "them", text: "Coach, my quads are so sore after yesterday's workout.", time: "20:14" },
    { from: "me", text: "Delayed onset muscle soreness (DOMS) is completely normal. Stretch for 10 minutes and stay hydrated.", time: "20:20" },
    { from: "them", text: "Can we train tomorrow coach?", time: "21:02" },
  ],
  c2: [
    { from: "me", text: "Let's increase 2.5 kg on the bench press this week.", time: "Yesterday" },
    { from: "them", text: "Got it, followed the meal plan", time: "Yesterday" },
  ],
  c3: [{ from: "them", text: "Thank you coach", time: "15/09" }],
  c4: [{ from: "them", text: "Knee feels slightly stiff today", time: "08:12" }],
  c5: [{ from: "them", text: "See you next month", time: "30/08" }],
};

export const PLAN_VERSIONS = [
  { version: 3, date: "20/09/2026 21:00", author: "Tran Minh Khang", note: "Increased squat volume from 3 to 4 sets, added HIIT to end of Day 2.", status: "Active" },
  { version: 2, date: "01/09/2026 19:30", author: "Tran Minh Khang", note: "Replaced overhead press with lat pulldown due to right shoulder irritation.", status: "Archived" },
  { version: 1, date: "01/07/2026 10:00", author: "Tran Minh Khang", note: "Initial lesson plan created following baseline physical assessment.", status: "Archived" },
];

export const MILESTONES = [
  { id: "m1", title: "Week 4: lose 2 kg", target: "61.2 kg", actual: "61.0 kg", done: true },
  { id: "m2", title: "Week 8: body fat below 27%", target: "27.0%", actual: "26.8%", done: true },
  { id: "m3", title: "Week 12: reach 58 kg, squat 50 kg × 8", target: "58.0 kg / 50 kg", actual: "58.4 kg / 45 kg", done: false },
];
