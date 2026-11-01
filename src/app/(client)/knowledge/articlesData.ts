import { slugify } from "@/lib/utils";

export interface Article {
  id: string;
  category: string;
  categoryColor: string;
  date: string;
  title: string;
  author: string;
  authorAvatar: string;
  avatarBg: string;
  readTime: string;
  type: string;
  slug: string;
  content: string[];
}

export const latestArticles: Article[] = [
  {
    id: "featured-1",
    category: "NUTRITION",
    categoryColor: "text-emerald-400 border-emerald-500/20 bg-emerald-500/5",
    date: "Today",
    title: "Top 5 Post-Workout Foods for Rapid Muscle Recovery",
    author: "Coach Minh Tu",
    authorAvatar: "MT",
    avatarBg: "from-emerald-500 to-teal-500",
    readTime: "8 min",
    type: "nutrition",
    slug: "top-5-thuc-pham-giup-phuc-hoi-co-bap-than-toc-sau-tap",
    content: [
      "Post-workout nutrition accounts for up to 70% of your muscle-building and fat-loss results. After intense resistance training, muscle fibers experience micro-tears and intramuscular glycogen stores are depleted.",
      "Here are 5 golden foods to replenish energy and trigger optimal protein synthesis as quickly as possible:",
      "1. Whey Protein: Delivers fast-absorbing essential amino acids directly to muscle tissue, instantly stimulating muscle protein synthesis (MPS).",
      "2. Ripe Bananas: Provide rapidly digestible simple carbohydrates that restock depleted glycogen stores while supplying potassium to prevent cramps.",
      "3. Whole Eggs: Egg yolks are packed with bioavailable micronutrients, Vitamin D, and healthy dietary fats that support natural testosterone production.",
      "4. Chicken Breast with Sweet Potato: The classic bodybuilding pairing of slow-digesting complex carbohydrates with lean, complete protein.",
      "5. Blueberries: High in anthocyanin antioxidants that neutralize exercise-induced free radicals and reduce delayed onset muscle soreness (DOMS)."
    ]
  },
  {
    id: "art-1",
    category: "WORKOUT",
    categoryColor: "text-cyan-400 border-cyan-500/20 bg-cyan-500/5",
    date: "May 12",
    title: "Push-Pull-Legs Routine for Busy Professionals",
    author: "PT. Hoang Nam",
    authorAvatar: "HN",
    avatarBg: "from-blue-500 to-indigo-500",
    readTime: "12 min",
    type: "workout",
    slug: "lich-tap-push-pull-leg-cho-nguoi-ban-ron",
    content: [
      "The Push-Pull-Legs (PPL) split is one of the most effective workout structures to balance hypertrophy stimulus with adequate antagonistic muscle recovery.",
      "This routine is condensed into 3 focused sessions per week, lasting 45-60 minutes each—ideal for professionals with limited schedule flexibility:",
      "• Day 1 (Push): Emphasizes chest, anterior/lateral deltoids, and triceps. Core movements: Bench Press, Overhead Press, Dumbbell Triceps Extensions.",
      "• Day 2 (Pull): Targets back width and thickness, rear delts, and biceps. Core movements: Lat Pulldowns, Barbell Rows, Bicep Hammer Curls.",
      "• Day 3 (Legs): Focuses on quadriceps, hamstrings, glutes, and calves. Core movements: Barbell Back Squats, Romanian Deadlifts, Standing Calf Raises.",
      "Key Tip: Prioritize training intensity and progressive overload over sheer volume to maximize muscle adaptation in minimal time."
    ]
  },
  {
    id: "art-2",
    category: "MINDSET",
    categoryColor: "text-purple-400 border-purple-500/20 bg-purple-500/5",
    date: "May 10",
    title: "How to Build Sustainable Workout Consistency Daily",
    author: "Coach Lan Anh",
    authorAvatar: "LA",
    avatarBg: "from-pink-500 to-rose-500",
    readTime: "10 min",
    type: "mindset",
    slug: "cach-duy-tri-dong-luc-tap-luyen-moi-ngay",
    content: [
      "Motivation is merely the initial spark to get you moving, but discipline is the vehicle that carries you across the finish line of your fitness journey.",
      "To prevent burnout and build unbreakable training habits, implement these behavioral science strategies:",
      "• The 5-Minute Rule: On low-energy days, commit only to changing into workout attire and stepping into the gym. Warm up for 5 minutes. If you still want to leave, you can. Over 90% of the time, momentum will carry you through the full session.",
      "• Set Micro-Goals: Instead of focusing exclusively on losing 10kg, focus on hitting 3 planned workouts this week with zero excuses.",
      "• Keep a Training Log: Watching your weights, reps, and sets progress week over week creates an intrinsic psychological reward loop."
    ]
  },
  {
    id: "art-3",
    category: "NUTRITION",
    categoryColor: "text-emerald-400 border-emerald-500/20 bg-emerald-500/5",
    date: "May 08",
    title: "The Science Behind Whey Protein and Creatine",
    author: "PT. Quoc Bao",
    authorAvatar: "QB",
    avatarBg: "from-emerald-500 to-teal-500",
    readTime: "5 min",
    type: "nutrition",
    slug: "su-that-ve-whey-protein-va-creatine",
    content: [
      "Many fitness beginners either treat protein powder like magic muscle dust or fear potential side effects from creatine supplementation. Here is what peer-reviewed research actually shows:",
      "1. Whey Protein is simply convenient dietary protein: Derived from milk during cheese production, it provides a clean, fast amino acid profile. It complements, but does not replace, nutrient-dense whole foods like lean beef, poultry, and fish.",
      "2. Creatine Monohydrate increases explosive power: Creatine saturates intracellular phosphocreatine stores to rapidly regenerate ATP during heavy sets. It is safe and thoroughly tested when paired with proper hydration (~3 liters daily).",
      "3. Safe for healthy individuals: In individuals with healthy renal and hepatic function, standard daily dosages of 1-2 scoops of whey and 5g of creatine monohydrate present zero adverse health risks."
    ]
  }
];
