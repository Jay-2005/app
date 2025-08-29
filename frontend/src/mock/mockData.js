// Mock data for the Community Mangrove Watch application

export const mockIncidents = [
  {
    id: 1,
    title: "Illegal Mangrove Cutting",
    description: "Large scale cutting observed in protected area",
    location: { lat: 10.2677, lng: 123.7925, name: "Bohol, Philippines" },
    reporter: "Maria Santos",
    reporterId: "user_001",
    date: new Date("2024-01-15"),
    status: "verified",
    severity: "high",
    photos: [
      "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=800&h=600&fit=crop"
    ],
    aiValidation: {
      confidence: 0.92,
      threats: ["deforestation", "habitat_destruction"],
      validated: true
    },
    upvotes: 15,
    category: "illegal_cutting"
  },
  {
    id: 2,
    title: "Plastic Waste Dumping",
    description: "Large amounts of plastic waste dumped near mangrove roots",
    location: { lat: 7.0731, lng: 125.6128, name: "Davao, Philippines" },
    reporter: "Juan Dela Cruz",
    reporterId: "user_002",
    date: new Date("2024-01-20"),
    status: "pending",
    severity: "medium",
    photos: [
      "https://images.unsplash.com/photo-1586829135343-132950070391?w=800&h=600&fit=crop"
    ],
    aiValidation: {
      confidence: 0.87,
      threats: ["pollution", "waste_contamination"],
      validated: false
    },
    upvotes: 8,
    category: "pollution"
  },
  {
    id: 3,
    title: "Oil Spill Detection",
    description: "Small oil spill detected affecting mangrove ecosystem",
    location: { lat: 14.5995, lng: 120.9842, name: "Manila Bay, Philippines" },
    reporter: "Ana Rodriguez",
    reporterId: "user_003",
    date: new Date("2024-01-25"),
    status: "investigating",
    severity: "high",
    photos: [
      "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&h=600&fit=crop"
    ],
    aiValidation: {
      confidence: 0.95,
      threats: ["chemical_pollution", "ecosystem_damage"],
      validated: true
    },
    upvotes: 23,
    category: "pollution"
  }
];

export const mockUsers = [
  {
    id: "user_001",
    name: "Maria Santos",
    email: "maria.santos@email.com",
    avatar: "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face",
    points: 1250,
    rank: 1,
    badges: ["first_report", "verified_reporter", "top_contributor", "conservationist"],
    reportsCount: 15,
    joinDate: new Date("2023-06-15"),
    location: "Bohol, Philippines",
    userType: "community_member"
  },
  {
    id: "user_002", 
    name: "Juan Dela Cruz",
    email: "juan.delacruz@email.com",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face",
    points: 980,
    rank: 2,
    badges: ["first_report", "verified_reporter"],
    reportsCount: 12,
    joinDate: new Date("2023-07-20"),
    location: "Davao, Philippines",
    userType: "fisherman"
  },
  {
    id: "user_003",
    name: "Ana Rodriguez",
    email: "ana.rodriguez@email.com",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face",
    points: 750,
    rank: 3,
    badges: ["first_report", "conservationist"],
    reportsCount: 8,
    joinDate: new Date("2023-08-10"),
    location: "Manila, Philippines",
    userType: "scientist"
  },
  {
    id: "user_004",
    name: "Carlos Mendoza",
    email: "carlos.mendoza@email.com",
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face",
    points: 620,
    rank: 4,
    badges: ["first_report"],
    reportsCount: 6,
    joinDate: new Date("2023-09-05"),
    location: "Cebu, Philippines",
    userType: "community_member"
  }
];

export const mockBadges = [
  {
    id: "first_report",
    name: "First Reporter",
    description: "Submitted your first incident report",
    icon: "🎯",
    rarity: "common"
  },
  {
    id: "verified_reporter",
    name: "Verified Reporter", 
    description: "Had 5 reports verified by AI validation",
    icon: "✅",
    rarity: "uncommon"
  },
  {
    id: "top_contributor",
    name: "Top Contributor",
    description: "Ranked in top 10 contributors",
    icon: "🏆",
    rarity: "rare"
  },
  {
    id: "conservationist",
    name: "Conservationist",
    description: "Contributed to protecting over 1000 hectares",
    icon: "🌿",
    rarity: "epic"
  }
];

export const mockAuthorities = [
  {
    id: "auth_001",
    name: "Dr. Elena Vasquez",
    role: "Marine Conservation Officer",
    department: "Department of Environment and Natural Resources",
    avatar: "https://images.unsplash.com/photo-1559829175-0d72354f92ca?w=150&h=150&fit=crop&crop=face",
    reportsReviewed: 45,
    actionsApproved: 38
  },
  {
    id: "auth_002",
    name: "Mark Thompson",
    role: "Forest Protection Specialist",
    department: "Philippine Coast Guard",
    avatar: "https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=150&h=150&fit=crop&crop=face",
    reportsReviewed: 32,
    actionsApproved: 29
  }
];

export const mockCategories = [
  { id: "illegal_cutting", name: "Illegal Cutting", color: "red" },
  { id: "pollution", name: "Pollution", color: "orange" },
  { id: "construction", name: "Illegal Construction", color: "yellow" },
  { id: "dumping", name: "Waste Dumping", color: "purple" },
  { id: "land_reclamation", name: "Land Reclamation", color: "blue" },
  { id: "other", name: "Other", color: "gray" }
];

// Mock function to simulate API calls
export const mockApiDelay = (ms = 1000) => new Promise(resolve => setTimeout(resolve, ms));

// Mock functions for various operations
export const getMockIncidents = async () => {
  await mockApiDelay(800);
  return mockIncidents;
};

export const getMockUsers = async () => {
  await mockApiDelay(600);
  return mockUsers;
};

export const getMockUserProfile = async (userId) => {
  await mockApiDelay(500);
  return mockUsers.find(user => user.id === userId) || mockUsers[0];
};

export const submitMockReport = async (reportData) => {
  await mockApiDelay(1200);
  const newReport = {
    id: Date.now(),
    ...reportData,
    date: new Date(),
    status: "pending",
    aiValidation: {
      confidence: Math.random() * 0.3 + 0.7, // Random confidence between 0.7-1.0
      threats: ["environmental_threat"],
      validated: false
    },
    upvotes: 0
  };
  return newReport;
};