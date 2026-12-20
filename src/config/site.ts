import type { Testimonial, Transformation } from "@/types";
export const site = {
  name: "Shreejan Shrestha",
  shortName: "SHREEJAN",
  url: (
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.NODE_ENV === "production"
      ? "https://www.shreejanshrestha.com"
      : "http://localhost:3000")
  ).replace(/\/$/, ""),
  title: "Professional Bodybuilder & Fitness Coach",
  description:
    "Get a free customised workout and diet plan with Shreejan Shrestha. Personal training, online coaching and natural bodybuilding prep built around your goals.",
  bio: "I’m Shreejan Shrestha, a professional bodybuilder and fitness coach. I help you make sense of training and food, follow a clear plan and build habits you can keep.",
  email:
    process.env.NEXT_PUBLIC_CONTACT_EMAIL || "shreejanshrestha134@gmail.com",
  phone: process.env.NEXT_PUBLIC_CONTACT_PHONE || "",
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP || "",
  location: "",
  bookingUrl: process.env.NEXT_PUBLIC_BOOKING_URL || "",
  heroImage: "/images/shreejan-personal-transformation.png",
  aboutImage: "/images/shreejan-about-portrait-v2.png",
  gallery: [] as { src: string; alt: string }[],
  colors: {
    background: "#080808",
    surface: "#151515",
    accent: "#F5E600",
    text: "#FFFFFF",
    muted: "#A3A3A3",
  },
  socials: {
    instagram:
      process.env.NEXT_PUBLIC_INSTAGRAM_URL ||
      "https://www.instagram.com/shreejanshrestha_/",
    facebook:
      process.env.NEXT_PUBLIC_FACEBOOK_URL ||
      "https://www.facebook.com/shreejan.shrestha.127",
    tiktok:
      process.env.NEXT_PUBLIC_TIKTOK_URL ||
      "https://www.tiktok.com/@shreejanstha_",
    youtube:
      process.env.NEXT_PUBLIC_YOUTUBE_URL ||
      "https://www.youtube.com/@shreejanshrestha2816",
  },
  achievements: [] as string[],
  certifications: [] as string[],
  testimonials: [] as Testimonial[],
  transformations: [
    {
      id: "client-progress-01",
      name: "Client progress 01",
      comparison: "/images/transformations/client-transformation-01.jpg",
      alt: "Before-and-after client comparison 01; original image labels: Day 1 → Day 90, 74 kg → 62 kg",
      goal: "",
      duration: "Day 1 → Day 90",
      story: "Image labels: 74 kg → 62 kg.",
      verification: "",
      published: true,
    },
    {
      id: "client-progress-02",
      name: "Client progress 02",
      comparison: "/images/transformations/client-transformation-02.jpg",
      alt: "Before-and-after client comparison 02; original image labels: Day 1 → Day 90, 78 kg → 69 kg",
      goal: "",
      duration: "Day 1 → Day 90",
      story: "Image labels: 78 kg → 69 kg.",
      verification: "",
      published: true,
    },
    {
      id: "client-progress-03",
      name: "Client progress 03",
      comparison: "/images/transformations/client-transformation-03.jpg",
      alt: "Before-and-after client comparison 03; original image labels: Day 1 → Day 90, 86 kg → 76 kg",
      goal: "",
      duration: "Day 1 → Day 90",
      story: "Image labels: 86 kg → 76 kg.",
      verification: "",
      published: true,
    },
    {
      id: "client-progress-04",
      name: "Client progress 04",
      comparison: "/images/transformations/client-transformation-04.jpg",
      alt: "Before-and-after client comparison 04; original image labels: Day 1 → Day 90, 74 kg → 63 kg",
      goal: "",
      duration: "Day 1 → Day 90",
      story: "Image labels: 74 kg → 63 kg.",
      verification: "",
      published: true,
    },
    {
      id: "client-progress-05",
      name: "Client progress 05",
      comparison: "/images/transformations/client-transformation-05.jpg",
      alt: "Before-and-after client comparison 05; original image labels: Day 1 → Day 90, 72 kg → 62 kg",
      goal: "",
      duration: "Day 1 → Day 90",
      story: "Image labels: 72 kg → 62 kg.",
      verification: "",
      published: true,
    },
    {
      id: "client-progress-06",
      name: "Client progress 06",
      comparison: "/images/transformations/client-transformation-06.jpg",
      alt: "Before-and-after client comparison 06; original image labels: Day 1 → Day 90, 68 kg → 66 kg",
      goal: "",
      duration: "Day 1 → Day 90",
      story: "Image labels: 68 kg → 66 kg.",
      verification: "",
      published: true,
    },
    {
      id: "client-progress-07",
      name: "Client progress 07",
      comparison: "/images/transformations/client-transformation-07.jpg",
      alt: "Before-and-after client comparison 07; original image labels: Day 1 → Day 90, 84 kg → 74 kg",
      goal: "",
      duration: "Day 1 → Day 90",
      story: "Image labels: 84 kg → 74 kg.",
      verification: "",
      published: true,
    },
    {
      id: "client-progress-08",
      name: "Client progress 08",
      comparison: "/images/transformations/client-transformation-08.jpg",
      alt: "Before-and-after client comparison 08; original image labels: Day 1 → Day 90, 84 kg → 74 kg",
      goal: "",
      duration: "Day 1 → Day 90",
      story: "Image labels: 84 kg → 74 kg.",
      verification: "",
      published: true,
    },
    {
      id: "client-progress-09",
      name: "Client progress 09",
      comparison: "/images/transformations/client-transformation-09.jpg",
      alt: "Before-and-after client comparison 09; original image labels: Day 1 → Day 90, 77 kg → 67 kg",
      goal: "",
      duration: "Day 1 → Day 90",
      story: "Image labels: 77 kg → 67 kg.",
      verification: "",
      published: true,
    },
  ] as Transformation[],
};
export const services = [
  {
    slug: "workout-plan",
    number: "01",
    title: "Customised Workout Plan",
    short: "Know what to do when you train.",
    description:
      "Unsure which exercises to do? Get the exercises, sets, reps and weekly schedule that fit your goal and equipment.",
    icon: "dumbbell",
    problem:
      "You turn up ready to train, but spend time deciding what to do. Changing routines every week can make progress hard to track.",
    approach:
      "I’ll build a workout plan around your goal, experience and available equipment. You’ll know which exercises to do, how many sets and reps to aim for, and how to increase the challenge over time.",
    audience:
      "For beginners who need a clear starting point, or regular gym-goers who want more structure. Your plan can work at home or in the gym.",
    items: [
      "Exercises, sets and reps for each session",
      "A weekly training schedule you can follow",
      "Gym or home options for your equipment",
      "Guidance on exercise technique",
      "Clear steps for adding reps or weight",
      "Workout changes based on your progress",
    ],
    benefits: [
      "Spend less time guessing",
      "Know what to do each session",
      "Track your progress more clearly",
    ],
    price: null,
  },
  {
    slug: "diet-plan",
    number: "02",
    title: "Personalised Diet Plan",
    short: "Know what to eat and how much.",
    description:
      "Confused about food or tired of strict diets? Get meals and portions built around your goal, preferences and daily routine.",
    icon: "nutrition",
    problem:
      "You want to lose fat or gain weight, but conflicting food advice makes every meal feel like a guess. A diet that does not fit your life is hard to keep following.",
    approach:
      "We’ll build your plan using foods you enjoy and can prepare. You’ll get meal ideas, portion guidance and clear calorie, protein, carb and fat targets suited to your goal.",
    audience:
      "For people working toward fat loss, weight gain or muscle building who want a practical way to eat without cutting out every food they enjoy.",
    items: [
      "Nutrition planned for your goal",
      "Calories, protein, carbs and fats explained",
      "Meal ideas and portion guidance",
      "Food choices that match your preferences",
      "Meals planned around your schedule",
      "Nutrition changes based on your progress",
    ],
    benefits: [
      "Make everyday food choices easier",
      "Eat familiar foods with a clear plan",
      "Build eating habits you can keep",
    ],
    price: null,
  },
  {
    slug: "personal-training",
    number: "03",
    title: "Personal Training",
    short: "Train with someone in your corner.",
    description:
      "Feel unsure in the gym? Get one-on-one help with exercise technique, a clear session plan and support to keep showing up.",
    icon: "person",
    problem:
      "You want to train, but worry about doing exercises correctly or not knowing where to start. It can also be hard to stay consistent on your own.",
    approach:
      "I’ll guide you through structured sessions, explain each exercise and give you feedback as you train. We’ll work at a level that suits you and review your progress together.",
    audience:
      "For beginners who want help learning the basics and experienced lifters who want direct feedback. We’ll discuss training location and availability on your free call.",
    items: [
      "One-on-one workout sessions",
      "Help with exercise technique",
      "A clear plan for every session",
      "Strength training at your level",
      "Support to stay consistent",
      "Regular progress reviews",
    ],
    benefits: [
      "Feel more confident in the gym",
      "Understand how to perform each exercise",
      "Have a coach to keep you accountable",
    ],
    price: null,
  },
  {
    slug: "virtual-training",
    number: "04",
    title: "Virtual Training",
    short: "Guided virtual classes, wherever you train.",
    description:
      "Busy schedule or training from home? Get guided virtual classes, a workout and diet plan, and support that fits your routine.",
    icon: "virtual",
    problem:
      "Work, travel or a busy day can make it hard to get to the gym. Training at home can also feel confusing when you have no one to ask for help.",
    approach:
      "Train through guided online classes using the space and equipment you have. You’ll also have a workout and diet plan, weekly check-ins and help making changes when your routine changes. We’ll agree on session times together.",
    audience:
      "For people who want a coach’s guidance from home or another suitable training space, with sessions arranged around availability.",
    items: [
      "Guided online workout classes",
      "Customised workout and diet plans",
      "Weekly calls to discuss your progress",
      "Weekly progress tracking",
      "Online support and accountability",
      "Plan changes as your needs change",
      "Training with the equipment you have",
    ],
    benefits: [
      "Get coaching without the commute",
      "Ask questions and get feedback",
      "Keep a routine that fits your week",
    ],
    price: null,
  },
  {
    slug: "bodybuilding-prep",
    number: "05",
    title: "Natural Bodybuilding Prep",
    short: "Prepare for the stage with a clear plan.",
    description:
      "Want to compete but unsure how to prepare? Bring training, diet, posing and weekly physique reviews into one drug-free prep plan.",
    icon: "trophy",
    problem:
      "Preparing for a competition means more than training hard. Diet, posing, timing and recovery all need attention, and it can be difficult to manage them alone.",
    approach:
      "We’ll plan your training, nutrition and posing practice around your starting point and competition goal. Weekly physique reviews help guide changes, with your well-being and recovery kept in view throughout prep and after the show.",
    audience:
      "For drug-free athletes considering their first competition or preparing for another event. We’ll discuss readiness and a realistic timeline before you commit.",
    items: [
      "A competition preparation timeline",
      "Training planned for your prep phase",
      "Personalised nutrition guidance",
      "Weekly physique and progress reviews",
      "Posing guidance and practice",
      "Competition readiness planning",
      "Recovery support after the competition",
    ],
    benefits: [
      "Know what to focus on during prep",
      "Practise posing with guidance",
      "Plan for both the show and recovery",
    ],
    price: null,
  },
] as const;
export const goals = [
  "Weight loss",
  "Weight gain",
  "Muscle building",
  "Body transformation",
  "Natural bodybuilding preparation",
  "General fitness",
];
export const categories = [
  "Fitness",
  "Workout & Training",
  "Nutrition",
  "Weight Loss",
  "Muscle Building",
  "Natural Bodybuilding",
  "Mindset & Discipline",
  "Supplements",
];
export const processSteps = [
  [
    "Book Your Free Consultation",
    "Tell me your goal, your current routine and what you find difficult.",
  ],
  [
    "Get Your Free Workout & Diet Plan",
    "We’ll build your first plan around your schedule, equipment and food preferences.",
  ],
  [
    "Choose Your Support",
    "Want ongoing help? We’ll discuss the right coaching option. Joining is optional.",
  ],
  [
    "Follow Your Plan & Check In",
    "With ongoing coaching, we’ll review progress weekly and adjust your plan together.",
  ],
];
export const faqs = [
  [
    "Is the free consultation really free?",
    "Yes. The call and your first customised workout and diet plan are free. You do not have to join a coaching program.",
  ],
  [
    "Do you coach beginners?",
    "Yes. We’ll start with your current fitness level, explain the basics and build a plan you can follow.",
  ],
  [
    "Can I lose weight without going to the gym?",
    "You can work toward fat loss from home. Your plan can combine home workouts, everyday movement and food choices that fit your goal.",
  ],
  [
    "Do you provide customised diet plans?",
    "Yes. Your plan is built around your goal, usual meals, food preferences and routine, with clear guidance on what to eat and how much.",
  ],
  [
    "How does online coaching work?",
    "You get a workout and diet plan, weekly calls and progress reviews. Virtual classes provide guided training online. We’ll agree on the support and session times before you join.",
  ],
  [
    "Can you help me gain muscle naturally?",
    "Yes. We’ll focus on planned strength training, enough food, recovery and consistency. Your progress and timeline will be individual to you.",
  ],
  [
    "Do you provide natural bodybuilding competition preparation?",
    "Yes. Prep covers training, diet, posing, weekly physique reviews and recovery after the show, with a drug-free approach.",
  ],
  [
    "How is my progress tracked?",
    "During ongoing coaching, we’ll review your workouts, consistency and goal-related measurements each week. Progress photos are optional.",
  ],
  [
    "Can I train from home?",
    "Yes. Your plan can use bodyweight, bands or the equipment you have. Guided virtual classes are also available by arrangement.",
  ],
  [
    "How do I get my free workout and diet plan?",
    "Request a free consultation using the form. I’ll contact you to agree on a time. During your call, we’ll discuss your goals and build your customised plan. Submitting the form does not confirm an appointment.",
  ],
];
export const freeConsultation = {
  cta: "Book a Free Consultation Call",
  headline: "GET YOUR FREE\nWORKOUT & DIET PLAN.",
  description:
    "Book a free call. We’ll talk about your goal, your routine and what’s holding you back. You’ll get a customised workout and diet plan, with clear steps to help you start.",
  promise: "Free customised workout + diet plan with your call. No obligation.",
  reassurance: "Free call. Free first plan. No pressure to join.",
  includes: [
    "Your goals and routine, reviewed together",
    "Exercises, sets, reps and a weekly schedule",
    "Food choices and portions that fit you",
    "Clear next steps to get started",
  ],
};
