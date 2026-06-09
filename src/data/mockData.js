// Mock data for all admin dashboard screens

// ─── Dashboard KPIs ──────────────────────────────────────────────────────────
export const kpiData = [
  { id: 1, label: 'Total Users', value: '24,562', change: '+8.2%', trend: 'up', icon: 'users', color: 'blue' },
  { id: 2, label: 'Active Subscribers', value: '3,841', change: '+5.1%', trend: 'up', icon: 'star', color: 'amber' },
  { id: 3, label: 'Properties Listed', value: '18,290', change: '+12.4%', trend: 'up', icon: 'building', color: 'green' },
  { id: 4, label: 'Monthly Revenue', value: '₹9,42,500', change: '+3.7%', trend: 'up', icon: 'rupee', color: 'purple' },
];

// ─── Revenue Chart ────────────────────────────────────────────────────────────
export const revenueData = [
  { month: 'Oct', revenue: 520000, subscriptions: 280 },
  { month: 'Nov', revenue: 610000, subscriptions: 320 },
  { month: 'Dec', revenue: 740000, subscriptions: 380 },
  { month: 'Jan', revenue: 680000, subscriptions: 350 },
  { month: 'Feb', revenue: 820000, subscriptions: 410 },
  { month: 'Mar', revenue: 942500, subscriptions: 480 },
];

// ─── User Growth ──────────────────────────────────────────────────────────────
export const userGrowthData = [
  { month: 'Oct', users: 18200, newUsers: 980 },
  { month: 'Nov', users: 19400, newUsers: 1200 },
  { month: 'Dec', users: 20800, newUsers: 1400 },
  { month: 'Jan', users: 21900, newUsers: 1100 },
  { month: 'Feb', users: 23100, newUsers: 1200 },
  { month: 'Mar', users: 24562, newUsers: 1462 },
];

// ─── Subscription Breakdown ───────────────────────────────────────────────────
export const subscriptionPieData = [
  { name: 'Agent Basic', value: 840, color: '#94A3B8' },
  { name: 'Agent Standard', value: 680, color: '#023526' },
  { name: 'Agent Premium', value: 321, color: '#2E353A' },
  { name: 'Seller Basic', value: 1000, color: '#CBD5E1' },
  { name: 'Seller Standard', value: 600, color: '#FCD34D' },
  { name: 'Seller Premium', value: 400, color: '#475569' },
];

// ─── Recent Activity ──────────────────────────────────────────────────────────
export const recentActivity = [
  { id: 1, type: 'new_user', message: 'Rahul Sharma registered as a new user', time: '2 min ago', avatar: 'RS' },
  { id: 2, type: 'subscription', message: 'Priya Mehta upgraded to Premium plan', time: '8 min ago', avatar: 'PM' },
  { id: 3, type: 'property', message: 'New 3BHK property listed in Bangalore', time: '15 min ago', avatar: 'SK' },
  { id: 4, type: 'subscription', message: 'Amit Verma subscribed to Standard plan', time: '32 min ago', avatar: 'AV' },
  { id: 5, type: 'property', message: 'Commercial space in Hyderabad approved', time: '1 hr ago', avatar: 'NR' },
  { id: 6, type: 'new_user', message: 'Sneha Patel registered as a new user', time: '2 hr ago', avatar: 'SP' },
];

// ─── Top Cities ───────────────────────────────────────────────────────────────
export const topCities = [
  { city: 'Mumbai', listings: 4820, revenue: '₹2,14,000', growth: '+11.2%' },
  { city: 'Bangalore', listings: 3950, revenue: '₹1,89,500', growth: '+14.6%' },
  { city: 'Delhi NCR', listings: 3640, revenue: '₹1,72,000', growth: '+8.8%' },
  { city: 'Hyderabad', listings: 2810, revenue: '₹1,24,000', growth: '+16.1%' },
  { city: 'Chennai', listings: 2180, revenue: '₹98,500', growth: '+9.3%' },
];

// ─── Subscription Plans (Agent) ───────────────────────────────────────────────
export const agentPlans = [
  {
    id: 'a1',
    name: 'Basic Agent',
    type: 'regular',
    monthlyPrice: 1499,
    annualPrice: 14999,
    color: 'slate',
    subscribers: 840,
    features: [
      '20 Property Listings',
      'Basic Agent Profile',
      'Email Support',
      'Standard Visibility',
      '1 Agent Account',
    ],
    notIncluded: ['Featured Listings', 'Priority Support', 'API Access', 'Lead Management'],
  },
  {
    id: 'a2',
    name: 'Standard Agent',
    type: 'regular',
    monthlyPrice: 3499,
    annualPrice: 34999,
    color: 'amber',
    subscribers: 680,
    popular: true,
    features: [
      '100 Property Listings',
      'Verified Agent Badge',
      'Priority Email & Chat Support',
      'Enhanced Visibility',
      '5 Agent Accounts',
      'Featured Listings (10/month)',
      'Basic Lead Management',
    ],
    notIncluded: ['API Access', 'Dedicated Account Manager'],
  },
  {
    id: 'a3',
    name: 'Premium Agent',
    type: 'regular',
    monthlyPrice: 6999,
    annualPrice: 69999,
    color: 'dark',
    subscribers: 321,
    features: [
      'Unlimited Property Listings',
      'Premium Agent Branding',
      '24/7 Dedicated Support',
      'Top Visibility & Priority Placement',
      'Unlimited Agent Accounts',
      'Featured Listings (Unlimited)',
      'Full API Access',
      'Advanced Lead Management',
      'Dedicated Account Manager',
    ],
    notIncluded: [],
  },
  {
    id: 'at1',
    name: 'Featured Booster',
    type: 'topup',
    monthlyPrice: 999,
    color: 'blue',
    subscribers: 120,
    features: ['10 Extra Featured Listings', '7-Day Priority Placement', 'Boosted Search Visibility'],
  }
];

// ─── Subscription Plans (Seller) ──────────────────────────────────────────────
export const sellerPlans = [
  {
    id: 's1',
    name: 'Basic Seller',
    type: 'regular',
    monthlyPrice: 999,
    annualPrice: 9999,
    color: 'slate',
    subscribers: 1000,
    status: 'inactive',
    features: [
      '5 Property Listings',
      'Standard Seller Profile',
      'Email Support',
      'Standard Visibility',
    ],
    notIncluded: ['Featured Listings', 'Priority Support', 'Urgent Tag'],
  },
  {
    id: 's2',
    name: 'Standard Seller',
    type: 'regular',
    monthlyPrice: 2499,
    annualPrice: 24999,
    color: 'amber',
    subscribers: 600,
    status: 'active',
    popular: true,
    features: [
      '25 Property Listings',
      'Verified Seller Badge',
      'Priority Email & Chat Support',
      'Enhanced Visibility',
      'Featured Listings (3/month)',
      'Urgent Tag on Listings',
    ],
    notIncluded: ['Top Placement', 'Dedicated Support'],
  },
  {
    id: 's3',
    name: 'Premium Seller',
    type: 'regular',
    monthlyPrice: 4999,
    annualPrice: 49999,
    color: 'dark',
    subscribers: 400,
    status: 'active',
    features: [
      '50 Property Listings',
      'Premium Seller Branding',
      '24/7 Dedicated Support',
      'Top Visibility & Priority Placement',
      'Featured Listings (Unlimited)',
      'Social Media Promotion',
    ],
    notIncluded: [],
  },
  {
    id: 'st1',
    name: 'Urgent Tag Pack',
    type: 'topup',
    monthlyPrice: 499,
    color: 'rose',
    subscribers: 85,
    features: ['5 Urgent Tags', 'Valid for 30 Days', 'Red Highlight Border'],
  }
];

// ─── Users ────────────────────────────────────────────────────────────────────
export const usersData = [
  { id: '10001', name: 'Rahul Sharma', email: 'rahul.sharma@email.com', phone: '+91 98765 43210', altPhone: '+91 91234 56780', landline: '022-26543210', role: 'Buyer', status: 'Active', joined: '2024-08-12', avatar: 'RS', city: 'Mumbai', properties: 0, subscription: 'Free', address: { city: 'Mumbai', location: 'Andheri East', fullAddress: 'Flat 402, Sunshine Apts, Andheri East, Mumbai, Maharashtra 400069' }, activity: [{ action: 'Logged into dashboard', time: '2 hours ago' }, { action: 'Viewed a property listing', time: '1 day ago' }, { action: 'Updated profile information', time: '1 week ago' }], reports: [{ id: 'REP-101', reporter: 'System', reason: 'Security check flag', date: '25 Mar, 2025', status: 'Resolved' }, { id: 'REP-102', reporter: 'Admin', reason: 'Identity verification pending', date: '28 Mar, 2025', status: 'Active' }], chats: [{ name: 'Amit Verma', role: 'Agent', msg: "Sent property documents for approval...", time: '12 mins ago', unread: true }, { name: 'Rahul Sharma', role: 'Buyer', msg: "Is the price negotiable for the Powai villa?", time: '2 hours ago', unread: false }], transactions: [{ id: 'TXN-9021', type: 'Subscription Move', amount: '₹49,999', date: '22 Mar, 2025', status: 'Completed', color: 'emerald' }, { id: 'TXN-8842', type: 'Featured Listing', amount: '₹2,499', date: '18 Mar, 2025', status: 'Completed', color: 'emerald' }], wishlist: [1, 2, 3] },

  { id: '10002', name: 'Priya Mehta', email: 'priya.mehta@email.com', phone: '+91 87654 32109', role: 'Seller', status: 'Active', joined: '2024-07-22', avatar: 'PM', city: 'Bangalore', properties: 4, subscription: 'Premium', address: { city: 'Bangalore', location: 'Koramangala', fullAddress: 'Villa 12, Palm Meadows, Koramangala, Bangalore, Karnataka 560034' }, activity: [{ action: 'Posted new property', time: '1 hour ago' }, { action: 'Logged into dashboard', time: '1 day ago' }], reports: [], chats: [{ name: 'Sneha Patel', role: 'Buyer', msg: "Wanted to schedule a site visit for Sunday.", time: '1 day ago', unread: false }], transactions: [{ id: 'TXN-9501', type: 'Premium Upgrade', amount: '₹49,999', date: '20 Mar, 2025', status: 'Completed', color: 'emerald' }] },

  { id: '10003', name: 'Amit Verma', email: 'amit.verma@email.com', phone: '+91 76543 21098', landline: '011-23456789', role: 'Agent', status: 'Active', joined: '2024-06-05', avatar: 'AV', city: 'Delhi', properties: 12, subscription: 'Standard', address: { city: 'Delhi', location: 'Connaught Place', fullAddress: 'Office 301, Tower B, Connaught Place, New Delhi 110001' }, activity: [{ action: 'Responded to client inquiry', time: '30 mins ago' }, { action: 'Logged into dashboard', time: '5 hours ago' }] },

  { id: '10004', name: 'Sneha Patel', email: 'sneha.patel@email.com', phone: '+91 65432 10987', role: 'Buyer', status: 'Inactive', joined: '2024-09-18', avatar: 'SP', city: 'Ahmedabad', properties: 0, subscription: 'None', address: { city: 'Ahmedabad', location: 'Vastrapur', fullAddress: 'B-12, Surya Flats, Vastrapur, Ahmedabad, Gujarat 380015' }, activity: [{ action: 'Account marked inactive', time: '1 month ago' }, { action: 'Last login', time: '2 months ago' }] },

  { id: '10005', name: 'Kiran Rao', email: 'kiran.rao@email.com', phone: '+91 54321 09876', altPhone: '+91 99887 76655', role: 'Seller', status: 'Active', joined: '2024-05-30', avatar: 'KR', city: 'Hyderabad', properties: 7, subscription: 'Standard', address: { city: 'Hyderabad', location: 'Jubilee Hills', fullAddress: 'Plot 45, Road No 10, Jubilee Hills, Hyderabad, Telangana 500033' }, activity: [{ action: 'Edited property listing', time: '3 days ago' }, { action: 'Logged into dashboard', time: '3 days ago' }] },

  { id: '10006', name: 'Vikram Singh', email: 'vikram.singh@email.com', phone: '+91 43210 98765', role: 'Agent', status: 'Active', joined: '2024-04-14', avatar: 'VS', city: 'Jaipur', properties: 21, subscription: 'Premium', address: { city: 'Jaipur', location: 'Malviya Nagar', fullAddress: 'C-Scheme, Shop No 5, Malviya Nagar, Jaipur, Rajasthan 302017' }, activity: [{ action: 'Logged into dashboard', time: 'Just now' }, { action: 'Upgraded subscription plan', time: '1 week ago' }] },

  { id: '10007', name: 'Ananya Krishnan', email: 'ananya.k@email.com', phone: '+91 32109 87654', landline: '044-24567890', role: 'Buyer', status: 'Active', joined: '2024-10-02', avatar: 'AK', city: 'Chennai', properties: 0, subscription: 'Premium', address: { city: 'Chennai', location: 'Adyar', fullAddress: 'No. 8, Gandhi Nagar 1st Main Rd, Adyar, Chennai, Tamil Nadu 600020' }, activity: [{ action: 'Saved a property to favorites', time: '12 hours ago' }, { action: 'Logged into dashboard', time: '12 hours ago' }], wishlist: [1, 4, 6] },

  { id: '10008', name: 'Rohit Gupta', email: 'rohit.gupta@email.com', phone: '+91 21098 76543', altPhone: '+91 88776 65544', role: 'Seller', status: 'Suspended', joined: '2024-03-08', avatar: 'RG', city: 'Pune', properties: 2, subscription: 'Basic', address: { city: 'Pune', location: 'Koregaon Park', fullAddress: 'Lane 5, Koregaon Park, Pune, Maharashtra 411001' }, activity: [{ action: 'Account suspended by admin', time: '2 weeks ago' }, { action: 'Multiple policy violations detected', time: '2 weeks ago' }] },

  { id: '10009', name: 'Meena Iyer', email: 'meena.iyer@email.com', phone: '+91 10987 65432', role: 'Buyer', status: 'Active', joined: '2024-11-15', avatar: 'MI', city: 'Kochi', properties: 0, subscription: 'Standard', address: { city: 'Kochi', location: 'Marine Drive', fullAddress: 'Apt 8B, Skyline Marine, Marine Drive, Kochi, Kerala 682031' }, activity: [{ action: 'Contacted Agent Amit Verma', time: '1 day ago' }] },

  { id: '10010', name: 'Suresh Nair', email: 'suresh.nair@email.com', phone: '+91 09876 54321', landline: '080-23456789', role: 'Agent', status: 'Active', joined: '2024-02-20', avatar: 'SN', city: 'Bangalore', properties: 18, subscription: 'Basic', address: { city: 'Bangalore', location: 'Indiranagar', fullAddress: '100 Ft Road, HAL 2nd Stage, Indiranagar, Bangalore, Karnataka 560038' }, activity: [{ action: 'Posted 3 new properties', time: '4 days ago' }, { action: 'Logged into dashboard', time: '4 days ago' }] },

  { id: '10011', name: 'Divya Reddy', email: 'divya.reddy@email.com', phone: '+91 98123 45678', altPhone: '+91 91234 56781', landline: '040-23456789', role: 'Seller', status: 'Active', joined: '2024-12-01', avatar: 'DR', city: 'Hyderabad', properties: 3, subscription: 'Basic', address: { city: 'Hyderabad', location: 'Banjara Hills', fullAddress: 'Road No 12, Banjara Hills, Hyderabad, Telangana 500034' }, activity: [{ action: 'Verified identity document', time: '1 month ago' }, { action: 'Logged into dashboard', time: '5 days ago' }] },

  { id: '10012', name: 'Manoj Kumar', email: 'manoj.kumar@email.com', phone: '+91 87234 56789', role: 'Agent', status: 'Inactive', joined: '2024-01-10', avatar: 'MK', city: 'Lucknow', properties: 8, subscription: 'Standard', address: { city: 'Lucknow', location: 'Gomti Nagar', fullAddress: 'Vipin Khand, Gomti Nagar, Lucknow, Uttar Pradesh 226010' }, activity: [{ action: 'Subscription automatically expired', time: '3 months ago' }, { action: 'Account marked inactive', time: '3 months ago' }] }
];

// ─── Subscribers ──────────────────────────────────────────────────────────────
export const subscribersData = [
  { id: 10, name: 'Meena Iyer', email: 'meena.iyer@email.com', plan: 'Standard', startDate: '2024-11-15', expiry: '2025-11-15', status: 'Active', amount: '₹24,999', autoRenew: false },
];

// ─── Properties / Products ────────────────────────────────────────────────────
export const propertiesData = [
  {
    id: 1,
    title: 'Luxury 4BHK Villa in Palm Springs',
    propertyType: 'Villas',
    purpose: 'selling',
    propertyLength: '4500 sqft',
    areaValue: 4500,
    location: {
      city: 'Mumbai',
      locality: 'Powai',
      projectName: 'Palm Springs',
      fullAddress: 'Villa 12, Palm Springs, Powai, Mumbai - 400076',
      landmark: 'Near Hiranandani Hospital'
    },
    city: 'Mumbai',
    uploader: {
      name: 'Priya Mehta',
      role: 'owner',
      avatar: 'PM',
      verification: 'Adhaar Verified',
      photo: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop'
    },
    uploadedBy: 'Priya Mehta',
    uploadertype: 'owner',
    userId: '10002',
    pricing: {
      expectedPrice: 120000000,
      pricePerSqft: 26666,
      maintenanceCharges: 15000,
      negotiable: true
    },
    price: '₹12 Cr',
    status: 'verified',
    date: '2025-03-20',
    furnishingStatus: 'Fully Furnished',
    amenities: ['water supply', 'washrooms', 'bedrooms', 'kitchen', 'livving room', 'balcony', 'parking', 'garden', 'terrace', 'tv', 'sofa'],
    direction: 'north-east',
    locationAdvantages: ['close metro station', 'close to highway', 'close to market'],
    availabilityStatus: 'ready to move',
    availableFrom: '2025-04-01',
    smartAlbum: {
      'Livving Room': [
        'https://images.unsplash.com/photo-1613977257363-707ba9348227?w=800&q=80',
        'https://images.unsplash.com/photo-1554995207-c18c203602cb?w=800&q=80',
        'https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?w=800&q=80',
        'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=800&q=80',
        'https://images.unsplash.com/photo-1484154218962-a197022b5858?w=800&q=80'
      ],
      'Kitchen': [
        'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=800&q=80',
        'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=800&q=80',
        'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=800&q=80',
        'https://images.unsplash.com/photo-1556912173-3bb406ef7e77?w=800&q=80',
        'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=800&q=80'
      ],
      'Bedrooms': [
        'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?w=800&q=80',
        'https://images.unsplash.com/photo-1540518614846-7eded433c457?w=800&q=80',
        'https://images.unsplash.com/photo-1560185007-cde436f6a4d0?w=800&q=80',
        'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?w=800&q=80',
        'https://images.unsplash.com/photo-1540518614846-7eded433c457?w=800&q=80'
      ],
      'Washrooms': [
        'https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?w=800&q=80',
        'https://images.unsplash.com/photo-1507652313519-d4e9174996dd?w=800&q=80',
        'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=800&q=80',
        'https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?w=800&q=80',
        'https://images.unsplash.com/photo-1507652313519-d4e9174996dd?w=800&q=80'
      ],
      'Balcony': [
        'https://images.unsplash.com/photo-1613977257363-707ba9348227?w=800&q=80',
        'https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?w=800&q=80',
        'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=800&q=80',
        'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80',
        'https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?w=800&q=80'
      ],
      'Parking': [
        'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800&q=80',
        'https://images.unsplash.com/photo-1515263487990-61b07816b324?w=800&q=80',
        'https://images.unsplash.com/photo-1533154683836-84ea7a0bc310?w=800&q=80',
        'https://images.unsplash.com/photo-1549490349-8643362247b5?w=800&q=80',
        'https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?w=800&q=80'
      ],
      'Garden': [
        'https://images.unsplash.com/photo-1598902108854-10e335adac99?w=800&q=80',
        'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?w=800&q=80',
        'https://images.unsplash.com/photo-1598902108854-10e335adac99?w=800&q=80',
        'https://images.unsplash.com/photo-1533154683836-84ea7a0bc310?w=800&q=80',
        'https://images.unsplash.com/photo-1600585154526-990dced4db0d?w=800&q=80'
      ],
      'Terrace': [
        'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800&q=80',
        'https://images.unsplash.com/photo-1533154683836-84ea7a0bc310?w=800&q=80',
        'https://images.unsplash.com/photo-1515263487990-61b07816b324?w=800&q=80',
        'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&q=80',
        'https://images.unsplash.com/photo-1515263487990-61b07816b324?w=800&q=80'
      ]
    },
    coverPhoto: 'https://images.unsplash.com/photo-1613977257363-707ba9348227?w=800&q=80',
    images: ['https://images.unsplash.com/photo-1613977257363-707ba9348227?w=800&q=80', 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800&q=80'],
    video: 'https://www.youtube.com/watch?v=ec_fXMrD7Ow',
    ownerVerification: {
      type: 'Passport',
      status: 'Verified',
      photo: 'https://images.unsplash.com/photo-1581553672347-95d9444c0d2c?q=80&w=1470&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D'
    },
    ownershipProofs: {
      saleDeed: 'https://images.unsplash.com/photo-1618044733300-9472054094ee?w=800&q=80',
      encumbranceCert: 'https://images.unsplash.com/photo-1618044733300-9472054094ee?w=800&q=80',
      propertyTaxReceipt: 'https://images.unsplash.com/photo-1618044733300-9472054094ee?w=800&q=80',
      legalOpinion: 'https://images.unsplash.com/photo-1618044733300-9472054094ee?w=800&q=80',
      lawyerCert: 'https://images.unsplash.com/photo-1618044733300-9472054094ee?w=800&q=80'
    },
    lawyerDetails: {
      name: 'Advocate R.K. Menon',
      mobile: '+91 98765 12345',
      email: 'rkmenon.legal@email.com'
    },
    bankerDetails: [
      { name: 'HDFC Bank (Ravi Kumar)', number: '+91 99887 77665' },
      { name: 'SBI Home Loans (Pooja Rao)', number: '+91 91234 56789' }
    ]
  },
  {
    id: 2,
    title: 'Modern 3BHK Flat near Tech Park',
    propertyType: 'Flats',
    purpose: 'selling',
    propertyLength: '1800 sqft',
    areaValue: 1800,
    location: {
      city: 'Bangalore',
      locality: 'Whitefield',
      projectName: 'Prestige Lakeside',
      fullAddress: 'A-402, Prestige Lakeside, Whitefield, Bangalore - 560066',
      landmark: 'Opposite Forum Mall'
    },
    city: 'Bangalore',
    uploader: {
      name: 'Amit Verma',
      role: 'agent',
      avatar: 'AV',
      verification: 'PAN Verified',
      photo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop'
    },
    uploadedBy: 'Amit Verma',
    userId: 'c3f5e2a4-3d4f-6c8b-0e13-003',
    uploadertype: 'owner',
    pricing: {
      expectedPrice: 18500000,
      pricePerSqft: 10277,
      maintenanceCharges: 5000,
      negotiable: true
    },
    price: '₹1.85 Cr',
    status: 'processing',
    date: '2025-03-22',
    furnishingStatus: 'Semi Furnished',
    amenities: ['water supply', 'washrooms', 'bedrooms', 'kitchen', 'livving room', 'parking', 'tv'],
    direction: 'east side',
    locationAdvantages: ['close metro station', 'close to airport'],
    availabilityStatus: 'under construction',
    availableFrom: '2026-06-15',
    smartAlbum: {
      'Livving Room': ['https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800&q=80'],
      'Kitchen': ['https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=800&q=80'],
      'Bedrooms': ['https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?w=800&q=80'],
      'Washrooms': ['https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?w=800&q=80'],
      'Balcony': ['https://images.unsplash.com/photo-1613977257363-707ba9348227?w=800&q=80']
    },
    coverPhoto: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800&q=80',
    images: ['https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800&q=80'],
    video: null,
    ownerVerification: {
      type: 'PAN',
      status: 'Verified',
      photo: 'https://images.unsplash.com/photo-1554224155-aa5c88c3a1f1?w=800&q=80'
    },
    ownershipProofs: {
      saleDeed: 'deed_456.pdf',
      encumbranceCert: 'ec_456.pdf',
      propertyTaxReceipt: 'tax_456.pdf'
    }
  },
  {
    id: 3,
    title: 'Commercial Retail Space in Mall',
    propertyType: 'Commercial',
    purpose: 'selling',
    propertyLength: '2200 sqft',
    areaValue: 2200,
    location: {
      city: 'Delhi NCR',
      locality: 'Saket',
      projectName: 'Select Citywalk',
      fullAddress: 'Shop 45, Ground Floor, Select Citywalk, Saket, Delhi - 110017',
      landmark: 'Near Main Entrance'
    },
    city: 'Delhi NCR',
    uploader: {
      name: 'Vikram Singh',
      role: 'broker',
      avatar: 'VS',
      verification: 'Passport Verified',
      photo: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop'
    },
    uploadedBy: 'Vikram Singh',
    userId: 'f6c8b5d7-6a7c-9f1e-3b46-006',
    uploadertype: 'owner',
    pricing: {
      expectedPrice: 55000000,
      pricePerSqft: 25000,
      maintenanceCharges: 25000,
      negotiable: false
    },
    price: '₹5.5 Cr',
    status: 'new',
    date: '2025-03-15',
    furnishingStatus: 'Unfurnished',
    amenities: ['water supply', 'washrooms', 'parking'],
    direction: 'north-west',
    locationAdvantages: ['close metro station', 'close to market'],
    availabilityStatus: 'ready to move',
    availableFrom: '2025-03-01',
    smartAlbum: {
      'Main Hall': ['https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&q=80'],
      'Parking': ['https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800&q=80']
    },
    coverPhoto: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&q=80',
    images: ['https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&q=80'],
    video: null,
    ownerVerification: {
      type: 'Passport',
      status: 'Verified',
      photo: 'https://images.unsplash.com/photo-1544207240-8b1025eb7aeb?w=800&q=80'
    },
    ownershipProofs: {
      saleDeed: 'comm_deed.pdf',
      encumbranceCert: 'comm_ec.pdf',
      propertyTaxReceipt: 'comm_tax.pdf'
    }
  },
  {
    id: 4,
    title: 'Residential Plot in Green Acres',
    propertyType: 'Plots',
    purpose: 'selling',
    propertyLength: '2400 sqft',
    areaValue: 2400,
    location: {
      city: 'Hyderabad',
      locality: 'Gachibowli',
      projectName: 'Green Acres',
      fullAddress: 'Plot 88, Green Acres Phase 2, Gachibowli, Hyderabad - 500032',
      landmark: 'Next to Botanical Garden'
    },
    city: 'Hyderabad',
    uploader: {
      name: 'Kiran Rao',
      role: 'owner',
      avatar: 'KR',
      verification: 'Adhaar Verified',
      photo: null
    },
    uploadedBy: 'Kiran Rao',
    userId: 'e5b7a4c6-5f6b-8e0d-2a35-005',
    uploadertype: 'owner',
    pricing: {
      expectedPrice: 4200000,
      pricePerSqft: 1750,
      maintenanceCharges: 0,
      negotiable: true
    },
    price: '₹42 L',
    status: 'draft',
    date: '2025-03-18',
    furnishingStatus: 'Unfurnished',
    amenities: ['water supply'],
    direction: 'south side',
    locationAdvantages: ['close to highway'],
    availabilityStatus: 'ready to move',
    availableFrom: '2025-01-01',
    smartAlbum: {
      'Plot View': ['https://images.unsplash.com/photo-1500382017468-9049fee74a62?w=800&q=80']
    },
    coverPhoto: 'https://images.unsplash.com/photo-1500382017468-9049fee74a62?w=800&q=80',
    images: ['https://images.unsplash.com/photo-1500382017468-9049fee74a62?w=800&q=80'],
    video: null,
    ownerVerification: {
      type: 'Adhaar',
      status: 'Verified',
      photo: null
    },
    ownershipProofs: {
      saleDeed: 'plot_deed.pdf',
      encumbranceCert: 'plot_ec.pdf',
      propertyTaxReceipt: 'plot_tax.pdf'
    }
  },
  {
    id: 5,
    title: 'Penthouse with Terrace Garden',
    propertyType: 'Apartments',
    purpose: 'selling',
    propertyLength: '3600 sqft',
    areaValue: 3600,
    location: {
      city: 'Mumbai',
      locality: 'Andheri West',
      projectName: 'Ocean View Heights',
      fullAddress: 'P-1, 24th Floor, Ocean View Heights, Andheri West, Mumbai',
      landmark: 'Near Versova Beach'
    },
    city: 'Mumbai',
    uploader: {
      name: 'Divya Reddy',
      role: 'owner',
      avatar: 'DR',
      verification: 'PAN Verified',
      photo: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop'
    },
    uploadedBy: 'Divya Reddy',
    userId: '4b13a0c2-bf21-4e6d-8g9b-011',
    uploadertype: 'owner',
    pricing: {
      expectedPrice: 85000000,
      pricePerSqft: 23611,
      maintenanceCharges: 12000,
      negotiable: true
    },
    price: '₹8.5 Cr',
    status: 'rejected',
    date: '2025-03-24',
    furnishingStatus: 'Fully Furnished',
    amenities: ['water supply', 'washrooms', 'bedrooms', 'kitchen', 'livving room', 'balcony', 'parking', 'garden', 'terrace'],
    direction: 'west side',
    locationAdvantages: ['close to airport', 'close to market'],
    availabilityStatus: 'ready to move',
    availableFrom: '2025-04-15',
    smartAlbum: {
      'Living Room': ['https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&q=80'],
      'Terrace': ['https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&q=80']
    },
    coverPhoto: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&q=80',
    images: ['https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&q=80'],
    video: null,
    ownerVerification: {
      type: 'PAN',
      status: 'Verified',
      photo: 'https://images.unsplash.com/photo-1554224155-aa5c88c3a1f1?w=800&q=80'
    },
    ownershipProofs: {
      saleDeed: 'pent_deed.pdf',
      encumbranceCert: 'pent_ec.pdf',
      propertyTaxReceipt: 'pent_tax.pdf'
    }
  },
  {
    id: 6,
    title: 'Independent Villa in Jubilee Hills',
    propertyType: 'Independent House',
    purpose: 'selling',
    propertyLength: '6500 sqft',
    areaValue: 6500,
    location: {
      city: 'Hyderabad',
      locality: 'Jubilee Hills',
      projectName: 'Elite Enclave',
      fullAddress: 'Villa 5, Road No 36, Jubilee Hills, Hyderabad',
      landmark: 'Near Apollo Hospital'
    },
    city: 'Hyderabad',
    uploader: {
      name: 'Nikhil G',
      role: 'owner',
      avatar: 'NG',
      verification: 'Passport Verified',
      photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop'
    },
    uploadedBy: 'Nikhil G',
    userId: 'e5b7a4c6-5f6b-8e0d-2a35-005',
    uploadertype: 'owner',
    pricing: {
      expectedPrice: 250000000,
      pricePerSqft: 38461,
      maintenanceCharges: 20000,
      negotiable: true
    },
    price: '₹25 Cr',
    status: 'processing',
    date: '2025-03-25',
    furnishingStatus: 'Fully Furnished',
    amenities: ['water supply', 'washrooms', 'bedrooms', 'kitchen', 'livving room', 'balcony', 'parking', 'garden', 'pool', 'gym'],
    direction: 'north side',
    locationAdvantages: ['close to highway', 'close to hospital'],
    availabilityStatus: 'ready to move',
    availableFrom: '2025-05-01',
    smartAlbum: {
      'Exterior': ['https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&q=80'],
      'Living Room': ['https://images.unsplash.com/photo-1613977257363-707ba9348227?w=800&q=80'],
      'Bedrooms': ['https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?w=800&q=80']
    },
    coverPhoto: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&q=80',
    images: ['https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&q=80'],
    video: null,
    ownerVerification: {
      type: 'Passport',
      status: 'Verified',
      photo: 'https://images.unsplash.com/photo-1544207240-8b1025eb7aeb?w=800&q=80'
    },
    ownershipProofs: {
      saleDeed: 'villadeed_789.pdf',
      encumbranceCert: 'ec_789.pdf',
      propertyTaxReceipt: 'tax_789.pdf'
    }
  }
];

// ─── Reports ──────────────────────────────────────────────────────────────────
export const monthlyRevenueReport = [
  { month: 'Oct 24', basic: 82000, standard: 124000, premium: 142000 },
  { month: 'Nov 24', basic: 95000, standard: 148000, premium: 178000 },
  { month: 'Dec 24', basic: 108000, standard: 162000, premium: 198000 },
  { month: 'Jan 25', basic: 92000, standard: 155000, premium: 185000 },
  { month: 'Feb 25', basic: 115000, standard: 178000, premium: 224000 },
  { month: 'Mar 25', basic: 128000, standard: 196000, premium: 248000 },
];

export const propertyTypeData = [
  { name: 'Apartment', value: 8420, color: '#C5A880' },
  { name: 'Villa', value: 3210, color: '#2E353A' },
  { name: 'Commercial', value: 4180, color: '#64748B' },
  { name: 'Plot', value: 2480, color: '#FCD34D' },
];

// ─── Admin Profile ─────────────────────────────────────────────────────────────
export const adminProfile = {
  name: 'Charan Kumar',
  email: 'charan.admin@sherlaproperties.com',
  phone: '+91 98765 00000',
  role: 'Super Admin',
  department: 'Platform Management',
  joinedDate: '2023-01-15',
  lastLogin: '2025-03-31 10:42 AM',
  avatar: 'CK',
  bio: 'Overseeing the Sherla Properties platform operations, user management, and subscription growth strategies.',
  notifications: {
    emailAlerts: true,
    smsAlerts: false,
    newUserSignup: true,
    newSubscription: true,
    propertyApproval: true,
    weeklyReport: true,
  },
};

export const activityLog = [
  { id: 1, action: 'Approved property listing', detail: '4BHK Penthouse Banjara Hills by Priya Mehta', time: '10:42 AM', date: 'Today' },
  { id: 2, action: 'Suspended user account', detail: 'Rohit Gupta — policy violation', time: '09:15 AM', date: 'Today' },
  { id: 3, action: 'Rejected property listing', detail: 'Warehouse Near ORR by Suresh Nair', time: '08:30 AM', date: 'Today' },
  { id: 4, action: 'Updated subscription plan', detail: 'Premium plan — price revision', time: '05:45 PM', date: 'Yesterday' },
  { id: 5, action: 'Generated monthly report', detail: 'February 2025 revenue report', time: '02:20 PM', date: 'Yesterday' },
  { id: 6, action: 'Added new admin user', detail: 'Nitesh Sharma joined as Moderator', time: '11:00 AM', date: '29 Mar' },
];



export const categoriesData = [
  { id: 1, name: 'Apartment', slug: 'apartment', status: 'Active', description: 'Residential apartments for sale and rent', image: 'https://images.unsplash.com/photo-1609731169878-93aecfda8779?q=80&w=580&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D' },

  { id: 2, name: 'Villa', slug: 'villa', status: 'Active', description: 'Independent villas for sale and rent', image: 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800&q=80' },

  { id: 3, name: 'Commercial', slug: 'commercial', status: 'Active', description: 'Commercial properties for sale and rent', image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800&q=80' },

  { id: 4, name: 'Plot', slug: 'plot', status: 'Active', description: 'Plots of land for sale', image: 'https://images.unsplash.com/photo-1461175827210-5ceac3e39dd2?q=80&w=1033&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D' },

  // { id: 5, name: 'Home', slug: 'home', status: 'Active', description: 'Residential homes for living', image: 'https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=800&q=80' },

  { id: 6, name: 'Flat', slug: 'flat', status: 'Active', description: 'Flats for sale and rent', image: 'https://images.unsplash.com/photo-1649068453220-f7394ee150d1?q=80&w=870&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D' },

  { id: 7, name: 'Independent House', slug: 'independent-house', status: 'Active', description: 'Standalone independent houses', image: 'https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=800&q=80' },

  { id: 8, name: 'Land', slug: 'land', status: 'Active', description: 'Open lands for sale', image: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800&q=80' }
];

// ─── Support Tickets ──────────────────────────────────────────────────────────
export const supportTickets = [
  {
    id: 'TKT-101',
    subject: 'Login issue',
    user: 'Rahul Sharma',
    email: 'rahul.sharma@email.com',
    phone: '+91 98765 43210',
    priority: 'High',
    status: 'Open',
    category: 'Technical',
    date: '2024-03-28',
    description: "I am unable to login to my account even after resetting my password. It keeps saying 'Invalid credentials'.",
    messages: [
      { sender: 'Rahul Sharma', role: 'user', content: "I am unable to login to my account even after resetting my password. It keeps saying 'Invalid credentials'.", time: '2024-03-28 10:00 AM' },
    ]
  },
  {
    id: 'TKT-102',
    subject: 'Refund request',
    user: 'Priya Mehta',
    email: 'priya.mehta@email.com',
    phone: '+91 87654 32109',
    priority: 'Medium',
    status: 'In Progress',
    category: 'Billing',
    date: '2024-03-29',
    description: "I was charged twice for the Premium plan this month. Please refund the extra amount.",
    messages: [
      { sender: 'Priya Mehta', role: 'user', content: "I was charged twice for the Premium plan this month. Please refund the extra amount.", time: '2024-03-29 02:00 PM' },
      { sender: 'Admin', role: 'admin', content: "Hello Priya, we are looking into this with our billing partner. We will get back to you shortly.", time: '2024-03-29 03:30 PM' },
    ]
  },
  {
    id: 'TKT-103',
    subject: 'Property listing error',
    user: 'Amit Verma',
    email: 'amit.verma@email.com',
    phone: '+91 76543 21098',
    priority: 'Low',
    status: 'Closed',
    category: 'Content',
    date: '2024-03-25',
    description: "I am getting an error 'Image size too large' when uploading property photos even though they are under 2MB.",
    messages: [
      { sender: 'Amit Verma', role: 'user', content: "I am getting an error 'Image size too large' when uploading property photos even though they are under 2MB.", time: '2024-03-25 09:00 AM' },
      { sender: 'Admin', role: 'admin', content: "Hi Amit, we have increased the upload limit for your account. Please try again.", time: '2024-03-25 11:45 AM' },
      { sender: 'Amit Verma', role: 'user', content: "Thanks, it works now!", time: '2024-03-25 12:30 PM' },
    ]
  },
  {
    id: 'TKT-104',
    subject: 'Account verification',
    user: 'Sneha Patel',
    email: 'sneha.patel@email.com',
    phone: '+91 65432 10987',
    priority: 'High',
    status: 'Open',
    category: 'Account',
    date: '2024-03-30',
    description: "My Aadhaar verification has been pending for over 3 days. Can you please speed it up?",
    messages: [
      { sender: 'Sneha Patel', role: 'user', content: "My Aadhaar verification has been pending for over 3 days. Can you please speed it up?", time: '2024-03-30 11:00 AM' },
    ]
  },
  {
    id: 'TKT-105',
    subject: 'API access query',
    user: 'Vikram Singh',
    email: 'vikram.singh@email.com',
    phone: '+91 43210 98765',
    priority: 'Medium',
    status: 'Open',
    category: 'Technical',
    date: '2024-03-31',
    description: "I want to integrate your property listings into my CRM via API. Can you provide the documentation?",
    messages: [
      { sender: 'Vikram Singh', role: 'user', content: "I want to integrate your property listings into my CRM via API. Can you provide the documentation?", time: '2024-03-31 04:00 PM' },
    ]
  },
];


// ─── Reviews ──────────────────────────────────────────────────────────────────
export const reviewsData = [
  { id: 1, user: 'Ananya K.', rating: 5, comment: 'The app is incredibly fast and finding a property has never been easier. The user interface is very intuitive.', date: '2024-03-15', avatar: 'AK', target: 'Website' },
  { id: 6, user: 'Rahul S.', rating: 5, comment: 'I love how smooth the mobile experience is. Finding my dream home was just a few taps away.', date: '2024-03-10', avatar: 'RS', target: 'Mobile App' },
  { id: 7, user: 'Sanjay D.', rating: 4, comment: 'The performance on the web version is top-notch. Very reliable and detailed listings.', date: '2024-03-05', avatar: 'SD', target: 'Website' },
  { id: 8, user: 'Priya M.', rating: 5, comment: 'Excellent filter options on the mobile app. It saved me so much time in my search.', date: '2024-02-28', avatar: 'PM', target: 'Mobile App' },
  { id: 9, user: 'Vijay K.', rating: 5, comment: 'The website is very clean and professional. The high-quality images load instantly.', date: '2024-02-20', avatar: 'VK', target: 'Website' },
  { id: 10, user: 'Deepa M.', rating: 4, comment: 'Very stable application. I haven\'t faced any crashes or bugs during my browsing.', date: '2024-02-15', avatar: 'DM', target: 'Mobile App' },
  { id: 11, user: 'Rohan S.', rating: 5, comment: 'Great job on the latest update. The map view is much more responsive now.', date: '2024-02-10', avatar: 'RS', target: 'Website' },
  { id: 12, user: 'Aarti P.', rating: 5, comment: 'The secure login and notification features on mobile keep me updated in real-time.', date: '2024-02-05', avatar: 'AP', target: 'Mobile App' },
  { id: 13, user: 'Kavita B.', rating: 4, comment: 'The website layout is perfect for comparing different properties side by side.', date: '2024-01-30', avatar: 'KB', target: 'Website' },
  { id: 14, user: 'Amit V.', rating: 5, comment: 'Finding a rental was so easy with this platform. The communication tools are great.', date: '2024-01-25', avatar: 'AV', target: 'Mobile App' },
];


// ─── Staff ────────────────────────────────────────────────────────────────────
export const staffRoles = [
  { id: 1, name: 'Super Admin', members: 2, permissions: ['Full Access', 'User Management', 'Financials', 'System Settings'] },
  { id: 2, name: 'Moderator', members: 5, permissions: ['Content Approval', 'User Support', 'Review Moderation'] },
  { id: 3, name: 'Sales Manager', members: 3, permissions: ['Subscription Management', 'Lead Tracking', 'Reports Access'] },
  { id: 4, name: 'Support Agent', members: 8, permissions: ['Ticket Handling', 'User Communication'] },
];

export const staffMembers = [
  { id: 101, name: 'Nitesh Sharma', role: 'Moderator', email: 'nitesh.s@sherlaproperties.com', status: 'Active', joined: '2024-01-10', avatar: 'NS' },
  { id: 102, name: 'Sanjana Rao', role: 'Sales Manager', email: 'sanjana.r@sherlaproperties.com', status: 'Active', joined: '2023-11-22', avatar: 'SR' },
  { id: 103, name: 'Karthik M.', role: 'Support Agent', email: 'karthik.m@sherlaproperties.com', status: 'Inactive', joined: '2024-02-05', avatar: 'KM' },
  { id: 104, name: 'Aavriti Gupta', role: 'Super Admin', email: 'aavriti.g@sherlaproperties.com', status: 'Active', joined: '2023-05-18', avatar: 'AG' },
  { id: 105, name: 'Vikram Aditya', role: 'Moderator', email: 'vikram.a@sherlaproperties.com', status: 'Active', joined: '2024-03-01', avatar: 'VA' },
];

// ─── Transactions Ledger ───────────────────────────────────────────────────
export const transactionsData = [
  { id: 'TXN-9021', user: 'Rahul Sharma', email: 'rahul.sharma@email.com', type: 'Subscription Move', amount: '₹49,999', date: '22 Mar, 2025', status: 'Completed', method: 'UPI' },
  { id: 'TXN-8842', user: 'Rahul Sharma', email: 'rahul.sharma@email.com', type: 'Featured Listing', amount: '₹2,499', date: '18 Mar, 2025', status: 'Completed', method: 'Card' },
  { id: 'TXN-9501', user: 'Priya Mehta', email: 'priya.mehta@email.com', type: 'Premium Upgrade', amount: '₹49,999', date: '20 Mar, 2025', status: 'Completed', method: 'Net Banking' },
  { id: 'TXN-9402', user: 'Amit Verma', email: 'amit.verma@email.com', type: 'Standard Plan', amount: '₹14,999', date: '15 Mar, 2025', status: 'Completed', method: 'UPI' },
  { id: 'TXN-9321', user: 'Vikram Singh', email: 'vikram.singh@email.com', type: 'Premium Upgrade', amount: '₹49,999', date: '10 Mar, 2025', status: 'Pending', method: 'Card' },
  { id: 'TXN-9210', user: 'Ananya Krishnan', email: 'ananya.k@email.com', type: 'Premium Move', amount: '₹49,999', date: '05 Mar, 2025', status: 'Completed', method: 'UPI' },
  { id: 'TXN-9105', user: 'Suresh Nair', email: 'suresh.nair@email.com', type: 'Basic Extension', amount: '₹4,999', date: '01 Mar, 2025', status: 'Failed', method: 'Card' },
  { id: 'TXN-8992', user: 'Divya Reddy', email: 'divya.reddy@email.com', type: 'Basic Plan', amount: '₹4,999', date: '25 Feb, 2025', status: 'Completed', method: 'Net Banking' },
];

// ─── Banners Ledger ──────────────────────────────────────────────────────────
export const bannersData = [
  {
    id: 'BAN-001',
    name: 'Summer Mega Sale',
    screen: 'Home Screen',
    description: 'Promotional banner for summer discount event.',
    image: 'https://images.unsplash.com/photo-1555421689-491a97ff2040?w=1200&q=80',
    status: 'Active',
    platform: 'Both',
    date: '2024-03-20',
  },
  {
    id: 'BAN-002',
    name: 'Premium Properties Spotlight',
    screen: 'Property Listings',
    description: 'Highlighting high-value assets in major cities.',
    image: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=1200&q=80',
    status: 'Active',
    platform: 'Web',
    date: '2024-03-18',
  },
  {
    id: 'BAN-003',
    name: 'New User Onboarding',
    screen: 'Signup Page',
    description: 'Educational banner for new platform members.',
    image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1200&q=80',
    status: 'Inactive',
    platform: 'Mobile',
    date: '2024-03-15',
  },
];

// ─── Banner Subscription Plans ───────────────────────────────────────────────
export const bannerSubscriptionPlans = [
  {
    id: 'BSP-001',
    name: 'Basic Banner',
    price: 1999,
    duration: '7 days',
    features: ['Homepage placement', 'Standard size (728x90)', 'Mobile responsive', 'Basic analytics'],
    maxImpressions: 10000,
    priority: 'Low',
    isActive: true,
    description: 'Entry-level banner placement for small businesses',
  },
  {
    id: 'BSP-002',
    name: 'Standard Banner',
    price: 4999,
    duration: '15 days',
    features: ['Homepage + 2 subpages', 'Large size (1200x400)', 'Mobile & Desktop', 'Advanced analytics', 'Priority support'],
    maxImpressions: 50000,
    priority: 'Medium',
    isActive: true,
    description: 'Mid-tier placement with broader reach',
  },
  {
    id: 'BSP-003',
    name: 'Premium Banner',
    price: 9999,
    duration: '30 days',
    features: ['All pages placement', 'Hero banner size', 'All devices', 'Real-time analytics', 'Dedicated manager', 'A/B testing'],
    maxImpressions: 150000,
    priority: 'High',
    isActive: true,
    description: 'Maximum visibility for premium advertisers',
  },
  {
    id: 'BSP-004',
    name: 'Exclusive Spotlight',
    price: 24999,
    duration: '60 days',
    features: ['Exclusive homepage slot', 'Full-width hero', 'All platforms', 'Custom targeting', 'Video support', 'ROI guarantee'],
    maxImpressions: 500000,
    priority: 'Highest',
    isActive: true,
    description: 'Ultimate visibility package with exclusive placement',
  },
];

// ─── Banner Orders ────────────────────────────────────────────────────────────
export const bannerOrders = [
  {
    id: 'ORD-2024-001',
    bannerId: 'BAN-001',
    userId: 'USR-101',
    userName: 'Rahul Properties',
    userEmail: 'rahul@properties.com',
    planId: 'BSP-002',
    planName: 'Standard Banner',
    amount: 4999,
    status: 'Active',
    paymentStatus: 'Paid',
    startDate: '2024-03-20',
    endDate: '2024-04-04',
    impressions: 34200,
    clicks: 1240,
    ctr: 3.62,
    bannerUrl: 'https://images.unsplash.com/photo-1555421689-491a97ff2040?w=1200&q=80',
    targetUrl: 'https://sherla.com/property/summer-sale',
    position: 'Homepage Top',
    createdAt: '2024-03-18',
  },
  {
    id: 'ORD-2024-002',
    bannerId: 'BAN-002',
    userId: 'USR-205',
    userName: 'Priya Real Estate',
    userEmail: 'priya@realestate.in',
    planId: 'BSP-003',
    planName: 'Premium Banner',
    amount: 9999,
    status: 'Active',
    paymentStatus: 'Paid',
    startDate: '2024-03-18',
    endDate: '2024-04-17',
    impressions: 89200,
    clicks: 3450,
    ctr: 3.87,
    bannerUrl: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=1200&q=80',
    targetUrl: 'https://sherla.com/premium-listings',
    position: 'Homepage Hero',
    createdAt: '2024-03-15',
  },
  {
    id: 'ORD-2024-003',
    bannerId: 'BAN-003',
    userId: 'USR-342',
    userName: 'Amit Builders',
    userEmail: 'amit@builders.co.in',
    planId: 'BSP-001',
    planName: 'Basic Banner',
    amount: 1999,
    status: 'Expired',
    paymentStatus: 'Paid',
    startDate: '2024-03-01',
    endDate: '2024-03-08',
    impressions: 9800,
    clicks: 290,
    ctr: 2.96,
    bannerUrl: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1200&q=80',
    targetUrl: 'https://sherla.com/new-projects',
    position: 'Sidebar',
    createdAt: '2024-02-28',
  },
  {
    id: 'ORD-2024-004',
    bannerId: 'BAN-004',
    userId: 'USR-156',
    userName: 'Sneha Developers',
    userEmail: 'sneha@developers.com',
    planId: 'BSP-002',
    planName: 'Standard Banner',
    amount: 4999,
    status: 'Pending',
    paymentStatus: 'Pending',
    startDate: '2024-04-01',
    endDate: '2024-04-16',
    impressions: 0,
    clicks: 0,
    ctr: 0,
    bannerUrl: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=1200&q=80',
    targetUrl: 'https://sherla.com/luxury-villas',
    position: 'Property Listings',
    createdAt: '2024-03-25',
  },
  {
    id: 'ORD-2024-005',
    bannerId: 'BAN-005',
    userId: 'USR-289',
    userName: 'Vikram Constructions',
    userEmail: 'vikram@constructions.net',
    planId: 'BSP-004',
    planName: 'Exclusive Spotlight',
    amount: 24999,
    status: 'Active',
    paymentStatus: 'Paid',
    startDate: '2024-03-25',
    endDate: '2024-05-24',
    impressions: 156000,
    clicks: 7800,
    ctr: 5.0,
    bannerUrl: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=1200&q=80',
    targetUrl: 'https://sherla.com/exclusive-deals',
    position: 'Homepage Exclusive',
    createdAt: '2024-03-22',
  },
];

// ─── Pending Banner Approvals ─────────────────────────────────────────────────
export const pendingBannerApprovals = [
  {
    id: 'APR-2024-001',
    orderId: 'ORD-2024-004',
    userId: 'USR-156',
    userName: 'Sneha Developers',
    userEmail: 'sneha@developers.com',
    bannerName: 'Luxury Villas Collection',
    bannerUrl: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=1200&q=80',
    targetUrl: 'https://sherla.com/luxury-villas',
    planName: 'Standard Banner',
    submittedAt: '2024-03-25T10:30:00',
    status: 'Pending Review',
    notes: 'Waiting for content approval',
    priority: 'Medium',
    contentFlags: [],
  },
  {
    id: 'APR-2024-002',
    orderId: 'ORD-2024-006',
    userId: 'USR-401',
    userName: 'Karunakar Realty',
    userEmail: 'karunakar@realty.in',
    bannerName: 'Commercial Spaces Hyderabad',
    bannerUrl: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=1200&q=80',
    targetUrl: 'https://sherla.com/commercial/hyderabad',
    planName: 'Premium Banner',
    submittedAt: '2024-03-26T14:15:00',
    status: 'Pending Review',
    notes: 'High priority client',
    priority: 'High',
    contentFlags: [],
  },
  {
    id: 'APR-2024-003',
    orderId: 'ORD-2024-007',
    userId: 'USR-523',
    userName: 'Megha Homes',
    userEmail: 'megha@homes.com',
    bannerName: 'Budget Apartments Mumbai',
    bannerUrl: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=1200&q=80',
    targetUrl: 'https://sherla.com/apartments/mumbai',
    planName: 'Basic Banner',
    submittedAt: '2024-03-27T09:45:00',
    status: 'Flagged',
    notes: 'Image quality below standard',
    priority: 'Low',
    contentFlags: ['Low resolution image', 'Blurry text'],
  },
  {
    id: 'APR-2024-004',
    orderId: 'ORD-2024-008',
    userId: 'USR-678',
    userName: 'Rajesh Properties',
    userEmail: 'rajesh@properties.co.in',
    bannerName: 'Weekend Property Expo',
    bannerUrl: 'https://images.unsplash.com/photo-1560520653-9e0e4c89eb11?w=1200&q=80',
    targetUrl: 'https://sherla.com/events/expo-2024',
    planName: 'Exclusive Spotlight',
    submittedAt: '2024-03-28T16:20:00',
    status: 'Pending Review',
    notes: 'Urgent - event starts tomorrow',
    priority: 'Highest',
    contentFlags: [],
  },
  {
    id: 'APR-2024-005',
    orderId: 'ORD-2024-009',
    userId: 'USR-732',
    userName: 'Lakshmi Estates',
    userEmail: 'lakshmi@estates.in',
    bannerName: 'Premium Office Spaces',
    bannerUrl: 'https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=1200&q=80',
    targetUrl: 'https://sherla.com/offices/premium',
    planName: 'Standard Banner',
    submittedAt: '2024-03-29T11:00:00',
    status: 'Approved',
    notes: 'Approved for immediate display',
    priority: 'Medium',
    contentFlags: [],
    approvedAt: '2024-03-29T12:30:00',
    approvedBy: 'Admin User',
  },
];

// ─── Banner Approval History ──────────────────────────────────────────────────
export const bannerApprovalHistory = [
  {
    id: 'HIS-2024-001',
    approvalId: 'APR-2024-005',
    userName: 'Lakshmi Estates',
    bannerName: 'Premium Office Spaces',
    action: 'Approved',
    performedBy: 'Admin User',
    performedAt: '2024-03-29T12:30:00',
    notes: 'High quality banner, meets all guidelines',
  },
  {
    id: 'HIS-2024-002',
    approvalId: 'APR-2024-006',
    userName: 'Sharma Builders',
    bannerName: 'New Launch - Phase 2',
    action: 'Rejected',
    performedBy: 'Admin User',
    performedAt: '2024-03-28T15:45:00',
    notes: 'Contains misleading pricing information',
  },
  {
    id: 'HIS-2024-003',
    approvalId: 'APR-2024-007',
    userName: 'Gupta Realty',
    bannerName: 'Festival Season Offer',
    action: 'Approved',
    performedBy: 'Super Admin',
    performedAt: '2024-03-27T10:15:00',
    notes: 'Approved with minor text adjustments',
  },
];