export interface CoachReview {
  user: string;
  rating: number;
  comment: string;
}

export interface Coach {
  name: string;
  role: string;
  rating: string;
  reviewsCount: number;
  exp: string;
  avatarBg: string;
  avatarInitials: string;
  description: string;
  certs: string[];
  specs: string[];
  ratingBreakdown: Record<string, number>;
  reviewsList: CoachReview[];
}

export interface Facility {
  name: string;
  type: string;
  desc: string;
  image: string;
}

export interface BranchReview {
  user: string;
  rating: number;
  comment: string;
}

export interface Branch {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  phone: string;
  hours: string;
  status: string;
  isOpen: boolean;
  distance: string;
  rating: string;
  reviewCount: number;
  description: string;
  amenities: string[];
  tag: string;
  ratingBreakdown: Record<string, number>;
  coaches: Coach[];
  facilities: Facility[];
  reviews: BranchReview[];
}

export const BRANCHES_DATA: Branch[] = [
  {
    id: "b1",
    name: "OmniGym - District 1 (Flagship)",
    address: "85 Le Loi, Ben Thanh Ward, District 1, Ho Chi Minh City",
    lat: 10.7725,
    lng: 106.6980,
    phone: "1900 1234 (Ext 1)",
    hours: "06:00 - 22:00",
    status: "Open Now",
    isOpen: true,
    distance: "1.2 km",
    rating: "4.9",
    reviewCount: 340,
    description: "OmniGym District 1 is our flagship location spanning over 2,000m² with Technogym equipment imported directly from Italy. It features cutting-edge workout zones and a luxurious Himalayan salt sauna therapy suite.",
    amenities: ["Sauna & Steam Bath", "Free Workout Towels", "Protein Bar", "Car Parking"],
    tag: "flagship",
    ratingBreakdown: { r5: 85, r4: 10, r3: 4, r2: 1, r1: 0 },
    coaches: [
      {
        name: "Coach Minh Tu",
        role: "MASTER PT • HYPERTROPHY",
        rating: "4.9",
        reviewsCount: 120,
        exp: "8 years experience",
        avatarBg: "from-amber-500/20 to-orange-600/30",
        avatarInitials: "MT",
        description: "Specialist in muscle hypertrophy programming, joint movement rehabilitation, and advanced bodybuilding nutrition. Has helped over 500 clients transform their physiques.",
        certs: ["NASM Certified Personal Trainer", "IFBB Bodybuilding Coach", "Sports Nutrition Specialist"],
        specs: ["Muscle Building", "Rehabilitation", "Nutrition"],
        ratingBreakdown: { r5: 90, r4: 7, r3: 2 },
        reviewsList: [
          { user: "Le Minh Quan", rating: 5, comment: "Coach Tu coaches with extreme dedication, correcting squat form in detail. Every workout session is top tier." },
          { user: "Hong Hanh", rating: 5, comment: "Thanks to Coach Tu's muscle building program, I reached my target weight within 3 months." }
        ]
      },
      {
        name: "Coach Quoc Bao",
        role: "SENIOR • FAT LOSS",
        rating: "4.8",
        reviewsCount: 156,
        exp: "10 years experience",
        avatarBg: "from-blue-500/20 to-cyan-600/30",
        avatarInitials: "QB",
        description: "Fast-track weight loss specialist utilizing high-intensity HIIT/Tabata, cardiovascular conditioning, and sustainable lifestyle habit design.",
        certs: ["ACE Certified Health Coach", "HIIT Performance Trainer", "National Bodybuilding Judge"],
        specs: ["Fat Loss", "HIIT", "Tabata"],
        ratingBreakdown: { r5: 82, r4: 12, r3: 4 },
        reviewsList: [
          { user: "Duc Trung", rating: 5, comment: "Bao's HIIT routines burn serious fat—tough, but the weight loss results are remarkable." },
          { user: "Thanh Tung", rating: 5, comment: "Bao is very punctual, professional, and disciplined. Highly recommend training with him." }
        ]
      }
    ],
    facilities: [
      { name: "Himalayan Salt Sauna & Steam", type: "Amenity", desc: "5-star spa relaxation and recovery area post-workout.", image: "https://images.unsplash.com/photo-1507652313519-d4e9174996dd?w=400&auto=format&fit=crop&q=80" },
      { name: "Protein & Juice Bar", type: "Amenity", desc: "Fresh whey protein shakes and recovery smoothies.", image: "https://images.unsplash.com/photo-1579613832125-5d34a13fe2a1?w=400&auto=format&fit=crop&q=80" },
      { name: "Technogym Dumbbell Zone (Italy)", type: "Equipment", desc: "Commercial dumbbells from 2kg to 50kg, stainless steel with urethane coating.", image: "https://images.unsplash.com/photo-1638536532686-d610adfc8e5c?w=400&auto=format&fit=crop&q=80" },
      { name: "Cardio Pro Treadmills", type: "Equipment", desc: "Smart interactive touchscreens and automatic heart rate monitoring.", image: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&auto=format&fit=crop&q=80" }
    ],
    reviews: [
      { user: "Le Minh Quan", rating: 5, comment: "Superb gym! Modern Technogym equipment, spotless environment. PT Minh Tu is incredibly supportive!" },
      { user: "Nguyen Lan", rating: 5, comment: "Love the hot stone sauna after workouts. 5-star standard service throughout." },
      { user: "Hoang Hai", rating: 4, comment: "Prime District 1 location, easy to access. Can get crowded during peak hours around 18:00." }
    ]
  },
  {
    id: "b2",
    name: "OmniGym - District 7 (Elite)",
    address: "4th Floor, Crescent Mall, District 7, Ho Chi Minh City",
    lat: 10.7188,
    lng: 106.7198,
    phone: "1900 1234 (Ext 2)",
    hours: "06:00 - 22:00",
    status: "Open Now",
    isOpen: true,
    distance: "5.8 km",
    rating: "4.8",
    reviewCount: 210,
    description: "The Elite District 7 branch is situated inside Crescent Mall. Features a heated indoor 4-season pool and an isolated cardio deck overlooking Crescent Lake for an unparalleled fitness experience.",
    amenities: ["Four-Season Heated Pool", "Dedicated Cardio Zone", "Complimentary InBody Assessment"],
    tag: "elite",
    ratingBreakdown: { r5: 80, r4: 15, r3: 3, r2: 2, r1: 0 },
    coaches: [
      {
        name: "Coach Lan Anh",
        role: "WELLNESS • YOGA",
        rating: "5.0",
        reviewsCount: 88,
        exp: "6 years experience",
        avatarBg: "from-pink-500/20 to-rose-600/30",
        avatarInitials: "LA",
        description: "International Hatha & Vinyasa Yoga Coach. Focused on full-body mobility, breathwork regulation, and stress alleviation.",
        certs: ["RYT-500 Yoga Alliance", "Pilates Master Trainer", "Mindfulness Practitioner"],
        specs: ["Yoga", "Mobility", "Meditation"],
        ratingBreakdown: { r5: 95, r4: 4, r3: 1 },
        reviewsList: [
          { user: "Bich Phuong", rating: 5, comment: "Coach Lan Anh teaches yoga so gently and clearly. Great relief from daily work stress." },
          { user: "Mai Vy", rating: 5, comment: "Her postural Pilates classes are amazing. My lower back pain completely disappeared after 2 months." }
        ]
      },
      {
        name: "Coach Quoc Bao",
        role: "SENIOR • FAT LOSS",
        rating: "4.8",
        reviewsCount: 156,
        exp: "10 years experience",
        avatarBg: "from-blue-500/20 to-cyan-600/30",
        avatarInitials: "QB",
        description: "Specialist in rapid fat loss with high-intensity interval conditioning and body recomposition.",
        certs: ["ACE Certified Health Coach", "HIIT Performance Trainer", "National Bodybuilding Judge"],
        specs: ["Fat Loss", "HIIT", "Tabata"],
        ratingBreakdown: { r5: 82, r4: 12, r3: 4 },
        reviewsList: [
          { user: "Duc Trung", rating: 5, comment: "Bao's HIIT training burns massive calories. Outstanding results." },
          { user: "Thanh Tung", rating: 5, comment: "Extremely professional and focused trainer." }
        ]
      }
    ],
    facilities: [
      { name: "Four-Season Heated Indoor Pool", type: "Amenity", desc: "Modern indoor swimming pool maintained at 28-30°C.", image: "https://images.unsplash.com/photo-1576013551627-0cc20b96c2a7?w=400&auto=format&fit=crop&q=80" },
      { name: "InBody Test & Free Consultation", type: "Amenity", desc: "Monthly muscle, fat, and body water diagnostics with our coaching staff.", image: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=400&auto=format&fit=crop&q=80" },
      { name: "Power Rack Squat Stations", type: "Equipment", desc: "Heavy-duty racks for safe and effective lower body compound training.", image: "https://images.unsplash.com/photo-1540497077202-7c8a3999166f?w=400&auto=format&fit=crop&q=80" },
      { name: "Leg Press Machine", type: "Equipment", desc: "Smooth track motion targeting quadriceps, hamstrings, and glutes.", image: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=400&auto=format&fit=crop&q=80" }
    ],
    reviews: [
      { user: "Minh Thu", rating: 5, comment: "The heated indoor pool is incredible. Spacious cardio area with direct lake views." },
      { user: "Khanh Duy", rating: 5, comment: "Free monthly InBody testing makes tracking progress so simple. Staff is friendly and helpful." }
    ]
  },
  {
    id: "b3",
    name: "OmniGym - Thao Dien (Wellness)",
    address: "24 Xuan Thuy, Thao Dien, Thu Duc City, HCMC",
    lat: 10.8037,
    lng: 106.7368,
    phone: "1900 1234 (Ext 3)",
    hours: "06:00 - 22:00",
    status: "Closing Soon (22:00)",
    isOpen: false,
    distance: "8.4 km",
    rating: "4.7",
    reviewCount: 150,
    description: "OmniGym Thao Dien follows a nature-inspired Wellness club model. Optimized for restorative therapies, outdoor yoga decks, and active recovery to revitalize body and mind.",
    amenities: ["Outdoor Yoga Deck", "Myofascial Therapy & Recovery", "Herbal Infusions"],
    tag: "wellness",
    ratingBreakdown: { r5: 75, r4: 18, r3: 5, r2: 2, r1: 0 },
    coaches: [
      {
        name: "Coach Lan Anh",
        role: "WELLNESS • YOGA",
        rating: "5.0",
        reviewsCount: 88,
        exp: "6 years experience",
        avatarBg: "from-pink-500/20 to-rose-600/30",
        avatarInitials: "LA",
        description: "International Yoga Alliance certified instructor. Specializing in breathwork and postural alignment.",
        certs: ["RYT-500 Yoga Alliance", "Pilates Master Trainer", "Mindfulness Practitioner"],
        specs: ["Yoga", "Mobility", "Meditation"],
        ratingBreakdown: { r5: 95, r4: 4, r3: 1 },
        reviewsList: [
          { user: "Bich Phuong", rating: 5, comment: "Gentle and therapeutic yoga sessions. Very relaxing after a demanding workday." },
          { user: "Mai Vy", rating: 5, comment: "Great Pilates classes. Cured my chronic posture stiffness." }
        ]
      }
    ],
    facilities: [
      { name: "Outdoor Yoga & Meditation Deck", type: "Amenity", desc: "Lush open-air environment surrounded by green landscape.", image: "https://images.unsplash.com/photo-1545205597-3d9d02c29597?w=400&auto=format&fit=crop&q=80" },
      { name: "Detox Herbal Bar", type: "Amenity", desc: "Body cleansing and natural electrolyte replenishment drinks.", image: "https://images.unsplash.com/photo-1556881286-fc6915169721?w=400&auto=format&fit=crop&q=80" },
      { name: "Pilates Reformer Machines", type: "Equipment", desc: "Targeted spinal elongation and core stabilizer strengthening.", image: "https://images.unsplash.com/photo-1518310383802-640c2de311b2?w=400&auto=format&fit=crop&q=80" },
      { name: "Liforme Alignment Mats", type: "Equipment", desc: "Premium grip rubber mats with laser-etched posture alignment cues.", image: "https://images.unsplash.com/photo-1599447421416-3414500d18a5?w=400&auto=format&fit=crop&q=80" }
    ],
    reviews: [
      { user: "Thao Nguyen", rating: 5, comment: "Green and airy workout space. Outdoor yoga sessions are deeply rejuvenating." },
      { user: "Quoc Huy", rating: 4, comment: "Perfect sanctuary for combining active recovery and muscle relaxation." }
    ]
  }
];

export function getBranchById(id: string): Branch | undefined {
  return BRANCHES_DATA.find((b) => b.id === id);
}
