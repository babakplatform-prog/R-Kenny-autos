import {
  ChauffeurTier,
  PublicTrackingSnapshot,
  RideRoutePreset,
  SubscriptionPlan,
  VehicleListing,
} from '../types';

export const BRAND = {
  name: 'R.KENNY AUTOS LTD.',
  shortName: 'R.KENNY AUTOS',
  logoUrl: '/assets/aistudio/IMG_4032_a8588dd3.jpeg',
  phoneDisplay: '+234 813 627 2360',
  phoneHref: 'tel:+2348136272360',
  whatsappNumber: '2348136272360',
  email: 'concierge@rkennyautos.com',
  partnersEmail: 'logistics@rkennyautos.com',
  headquarters: 'Lagos · Ilorin · Abuja · Riyadh · Jeddah',
};

export const MEDIA = {
  heroShowroom: '/src/assets/images/hero_dealership_showroom_1798329112507.jpg',
  landCruiser: '/src/assets/images/car_toyota_landcruiser_1798329111886.jpg',
  mercedesGle: '/src/assets/images/car_mercedes_gle_1798329113271.jpg',
  lexusRx: '/src/assets/images/car_lexus_rx_1798329114214.jpg',
  chauffeurRides: '/src/assets/images/service_chauffeur_rides_1798329113250.jpg',
  logisticsCorridor: '/src/assets/images/service_logistics_corridor_1798329113996.jpg',
};

export const HERO_SLIDES = [
  {
    id: 'slide-dealership',
    image: MEDIA.heroShowroom,
    eyebrow: 'DEALERSHIP SHOWROOM',
    title: 'Buy, Sell & Swap Quality Vehicles With Full Verification',
    subtitle:
      'Every vehicle passes our 150-point mechanical and customs audit, ready for outright purchase, structured trade-in swap, or corporate car hire.',
    ctaLabel: 'Explore Dealership',
    ctaTo: '/dealership',
    secondaryLabel: 'List Your Car',
    secondaryTo: '/onboarding',
  },
  {
    id: 'slide-landcruiser',
    image: MEDIA.landCruiser,
    eyebrow: 'EXECUTIVE FLEET & HIRE',
    title: 'Flagship SUVs & Professional Driving Services',
    subtitle:
      'Reserve daily or monthly car hire with vetted, protocol-trained drivers across Lagos, Ilorin, Ibadan, and Abuja.',
    ctaLabel: 'Book Car Hire',
    ctaTo: '/dealership?tab=hire',
    secondaryLabel: 'Hire a Driver',
    secondaryTo: '/dealership?tab=driving',
  },
  {
    id: 'slide-rides',
    image: MEDIA.chauffeurRides,
    eyebrow: 'EXECUTIVE RIDES',
    title: 'Seamless Airport & VIP Chauffeur Transfers',
    subtitle:
      'Upfront distance-based fares for Lagos, Abuja, Ilorin, Riyadh, and Jeddah transfers with flight tracking and punctual dispatch.',
    ctaLabel: 'Estimate Ride Fare',
    ctaTo: '/rides',
    secondaryLabel: 'Partner Portal',
    secondaryTo: '/partner',
  },
  {
    id: 'slide-logistics',
    image: MEDIA.logisticsCorridor,
    eyebrow: 'NIGERIA & SAUDI ARABIA LOGISTICS',
    title: 'Importation, Exportation & Nationwide Dispatch',
    subtitle:
      'Move vehicles by RoRo or container, dispatch air cargo between Lagos/Abuja and Riyadh/Jeddah, and deliver freight across all 36 states.',
    ctaLabel: 'Ship & Track Cargo',
    ctaTo: '/logistics',
    secondaryLabel: 'Become a Partner',
    secondaryTo: '/onboarding',
  },
];

export const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    id: 'basic',
    name: 'Basic',
    priceNgn: 15000,
    maxListings: 3,
    tagline: 'For individual car owners & starter sellers',
    perks: [
      'List up to 3 vehicles in the dealership marketplace',
      'Verified partner seal after NIN & selfie KYC',
      'Direct buyer WhatsApp & in-app concierge leads',
      'Listings reviewed and approved by Admin within 24h',
    ],
  },
  {
    id: 'standard',
    name: 'Standard',
    priceNgn: 45000,
    maxListings: 12,
    tagline: 'For active dealers & multi-city fleet owners',
    perks: [
      'List up to 12 active vehicles (Sale, Swap & Hire)',
      'Priority placement across Dealership search results',
      'Eligible for R.KENNY AUTOS Trade-In Swap program',
      'Real-time enquiry inbox & booking analytics',
    ],
  },
  {
    id: 'premium',
    name: 'Premium',
    priceNgn: 120000,
    maxListings: 100,
    tagline: 'For full showrooms & Saudi–Nigeria importers',
    perks: [
      'Up to 100 active vehicles & featured carousel spotlight',
      'Dedicated customs & RoRo import/export freight desk',
      'Zero commission on verified showroom leads',
      'Priority 2-hour Admin listing approval queue',
    ],
  },
];

export const INITIAL_VEHICLES: VehicleListing[] = [
  {
    id: 'veh-land-cruiser-300',
    title: '2024 Toyota Land Cruiser 300 VX-R',
    make: 'Toyota',
    model: 'Land Cruiser 300',
    year: 2024,
    condition: 'Foreign Used',
    serviceType: 'both',
    priceNgn: 168000000,
    dailyHireNgn: 380000,
    city: 'Abuja',
    mileageKm: 8400,
    transmission: '10-Speed Automatic',
    fuel: 'Petrol V6 Twin-Turbo',
    color: 'Obsidian Black',
    engine: '3.5L V6 Twin-Turbo (409 hp)',
    drivetrain: '4WD Full-Time Torsen LSD',
    seats: 7,
    imageUrl: MEDIA.landCruiser,
    featured: true,
    verifiedDocs: ['Full Customs Duty Paid', '150-Point Inspection', 'Clean VIN History', 'Ready for Swap'],
    features: [
      'JBL 14-Speaker Surround Audio',
      'Adaptive Variable Suspension (AVS)',
      'Multi-Terrain Monitor & 360° Camera',
      'Ventilated & Heated Quilted Leather Seats',
      'Head-Up Display & Wireless Charging',
      'Dual-Zone Rear Seat Entertainment',
    ],
    interiorSummary:
      'Hand-stitched saddle-tan semi-aniline leather seating for seven, walnut trim accents, refrigerated center console cool-box, and acoustic laminated glass for library-quiet highway cruising.',
    safetySummary:
      'Toyota Safety Sense 3.0 with pre-collision braking, adaptive radar cruise control, blind-spot monitoring, 10 SRS airbags, and crawl-control hill descent.',
    inspectionSummary:
      'Passed 150-point mechanical compression, 4WD transfer-case, and full Tin Can Island customs duty verification with clean non-accident VIN audit.',
    description:
      'Executive-spec Land Cruiser 300 VX-R finished in obsidian black with saddle leather cabin, adaptive suspension, and full diplomatic-grade service history. Available for outright purchase, structured trade-in swap, or chauffeured corporate hire.',
    sellerName: 'R.KENNY AUTOS Flagship Showroom',
    status: 'approved',
  },
  {
    id: 'veh-mercedes-gle-450',
    title: '2023 Mercedes-Benz GLE 450 Coupe 4MATIC',
    make: 'Mercedes-Benz',
    model: 'GLE 450 Coupe',
    year: 2023,
    condition: 'Foreign Used',
    serviceType: 'both',
    priceNgn: 118500000,
    dailyHireNgn: 295000,
    city: 'Lagos',
    mileageKm: 14200,
    transmission: '9G-TRONIC Automatic',
    fuel: 'Mild Hybrid Petrol',
    color: 'Selenite Graphite',
    engine: '3.0L Inline-6 EQ Boost (362 hp)',
    drivetrain: '4MATIC Variable AWD',
    seats: 5,
    imageUrl: MEDIA.mercedesGle,
    featured: true,
    verifiedDocs: ['Duty Cleared (Tin Can)', '150-Point Inspection', 'Zero Accident Report'],
    features: [
      'AIRMATIC Air Suspension',
      'Burmester 3D Surround Sound',
      'Panoramic Sliding Glass Roof',
      'AMG Line Exterior & 21" Alloy Wheels',
      'MBUX Dual 12.3" Widescreen Cockpit',
      'Soft-Close Doors & Power Tailgate',
    ],
    interiorSummary:
      'Black Nappa leather AMG sport cabin with brushed aluminum trim, 64-color ambient lighting, wireless Apple CarPlay/Android Auto, and memory power seats.',
    safetySummary:
      'Active Brake Assist, 360-degree Surround View Parktronic, Attention Assist, Blind Spot Assist, and Multibeam LED adaptive headlamps.',
    inspectionSummary:
      'Verified 48V EQ Boost mild-hybrid battery health, zero fault codes on Star Diagnostics, and full Lagos customs duty documentation.',
    description:
      'Coupe silhouette paired with 4MATIC confidence. Features Burmester surround audio, panoramic roof, air suspension, and AMG styling package. Ideal for executive purchase or weekend luxury hire.',
    sellerName: 'R.KENNY AUTOS Victoria Island',
    status: 'approved',
  },
  {
    id: 'veh-lexus-rx-350',
    title: '2023 Lexus RX 350 Luxury Edition',
    make: 'Lexus',
    model: 'RX 350',
    year: 2023,
    condition: 'Foreign Used',
    serviceType: 'both',
    priceNgn: 86000000,
    dailyHireNgn: 220000,
    city: 'Ilorin',
    mileageKm: 19600,
    transmission: '8-Speed Direct-Shift Automatic',
    fuel: 'Petrol Turbo',
    color: 'Atomic Champagne Silver',
    engine: '2.4L Turbocharged I4 (275 hp)',
    drivetrain: 'AWD Electronic On-Demand',
    seats: 5,
    imageUrl: MEDIA.lexusRx,
    featured: true,
    verifiedDocs: ['Full Customs Duty Paid', 'Engine & Gearbox Warranty', 'Clean Title'],
    features: [
      '14-Inch Lexus Interface Touchscreen',
      'Mark Levinson 21-Speaker Reference Audio',
      'Heated & Ventilated Front + Rear Seats',
      'Digital Latch Safe-Exit Assist',
      'Panoramic Moonroof',
      'Kick-Sensor Power Rear Liftgate',
    ],
    interiorSummary:
      'Palomino perforated leather upholstery with open-pore ash wood trim, ambient Tazuna cockpit lighting, and tri-zone automatic climate filtration.',
    safetySummary:
      'Lexus Safety System+ 3.0 featuring lane-tracing assist, road sign assist, proactive driving assist, and rear cross-traffic braking.',
    inspectionSummary:
      'Full 150-point inspection completed at our Ilorin technical bay; backed by 6-month engine and transmission showroom guarantee.',
    description:
      'Refined champagne-silver RX 350 with quiet hybrid-grade insulation, Mark Levinson audio, and cooled perforated leather seats. Available for trade-in swaps and self-drive or chauffeured hire.',
    sellerName: 'R.KENNY AUTOS Ilorin Hub',
    status: 'approved',
  },
  {
    id: 'veh-range-rover-vogue',
    title: '2022 Range Rover Autobiography LWB',
    make: 'Land Rover',
    model: 'Range Rover Autobiography',
    year: 2022,
    condition: 'Foreign Used',
    serviceType: 'both',
    priceNgn: 195000000,
    dailyHireNgn: 460000,
    city: 'Lagos',
    mileageKm: 16500,
    transmission: '8-Speed ZF Automatic',
    fuel: 'Petrol Mild-Hybrid',
    color: 'Santorini Black',
    engine: '3.0L P400 Straight-6 (395 hp)',
    drivetrain: 'AWD Terrain Response 2',
    seats: 5,
    imageUrl: MEDIA.heroShowroom,
    featured: true,
    verifiedDocs: ['Full Customs Duty Paid', 'Showroom Verified', 'Chauffeur Hire Ready'],
    features: [
      'Executive Rear Lounge Seating with Ottoman',
      'Meridian Signature 1600W Sound System',
      'Electronic Air Suspension with Dynamic Response',
      'Deployable Side Steps & Soft-Close Doors',
      'Pixel LED Headlights',
      'Four-Zone Cabin Air Purification Pro',
    ],
    interiorSummary:
      'Extended wheelbase rear legroom with Ebony perforated semi-aniline leather, massage seating, motorized privacy blinds, and rear touchscreen climate controller.',
    safetySummary:
      '3D Surround Camera with Wade Sensing, ClearSight interior rear-view mirror, emergency braking, and perimeter alarm with GPS fleet immobilization.',
    inspectionSummary:
      'Air suspension compressor pressure, electronic differentials, and Nigerian customs clearance certified prior to listing.',
    description:
      'Flagship long-wheelbase cabin tailored for diplomatic visits, weddings, and executive airport transfers across Lagos and Abuja.',
    sellerName: 'R.KENNY AUTOS Victoria Island',
    status: 'approved',
  },
  {
    id: 'veh-toyota-camry-xse',
    title: '2022 Toyota Camry XSE V6',
    make: 'Toyota',
    model: 'Camry XSE',
    year: 2022,
    condition: 'Nigerian Used',
    serviceType: 'both',
    priceNgn: 31500000,
    dailyHireNgn: 95000,
    city: 'Ilorin',
    mileageKm: 41000,
    transmission: '8-Speed Automatic',
    fuel: 'Petrol',
    color: 'Midnight Graphite',
    engine: '3.5L V6 (301 hp)',
    drivetrain: 'FWD Sport Tuned',
    seats: 5,
    imageUrl: MEDIA.lexusRx,
    verifiedDocs: ['Registered Papers Complete', '1-Owner History', 'Swap Eligible'],
    features: [
      'Panoramic Glass Roof',
      'Sport-Tuned Suspension & Dual Exhaust',
      '9-Inch Floating Touchscreen + Apple CarPlay',
      'Blind-Spot Monitor with Rear Cross-Traffic Alert',
      'Leather Sport Seats with Red Contrast Stitch',
    ],
    interiorSummary:
      'Clean single-owner cockpit leather seats, dual-zone climate control, paddle shifters, and crisp digital instrument gauge cluster.',
    safetySummary:
      '10 airbags, Dynamic Radar Cruise Control, Lane Departure Alert with steering assist, and factory reverse camera.',
    inspectionSummary:
      'Single-owner Lagos/Ilorin registered vehicle maintained exclusively by R.KENNY AUTOS service engineers with verified paper trail.',
    description:
      'Crisp first-owner Camry XSE meticulously serviced by R.KENNY AUTOS workshop. Strong value for daily commuting, corporate fleet hire, or upgrading via swap.',
    sellerName: 'R.KENNY AUTOS Ilorin Hub',
    status: 'approved',
  },
  {
    id: 'veh-mercedes-s580',
    title: '2023 Mercedes-Benz S 580 4MATIC',
    make: 'Mercedes-Benz',
    model: 'S 580',
    year: 2023,
    condition: 'Foreign Used',
    serviceType: 'hire',
    priceNgn: 224000000,
    dailyHireNgn: 540000,
    city: 'Abuja',
    mileageKm: 9200,
    transmission: '9G-TRONIC Automatic',
    fuel: 'Mild Hybrid V8',
    color: 'Obsidian Black',
    engine: '4.0L V8 Biturbo (496 hp)',
    drivetrain: '4MATIC AWD + Rear-Axle Steering',
    seats: 5,
    imageUrl: MEDIA.chauffeurRides,
    verifiedDocs: ['Chauffeur-Only Executive Fleet', 'GPS Tracked', 'Comprehensive Insurance'],
    features: [
      'Executive Rear Seat Package with Calf Rests',
      'Burmester 4D High-End Surround Audio',
      'Active Ambient Lighting & MBUX Rear Tablet',
      'Rear-Axle Steering (4.5°)',
      'Digital Light Headlamps',
    ],
    interiorSummary:
      'Sienna Brown Nappa diamond-stitched lounge cabin with reclining rear seats, folding executive tables, and whisper-quiet acoustic insulation.',
    safetySummary:
      'PRE-SAFE Impulse Side, rear-seat beltbag & frontal airbags, Active Distance Assist DISTRONIC, and 24/7 fleet security telemetry.',
    inspectionSummary:
      'Assigned strictly to R.KENNY AUTOS protocol-trained chauffeurs with daily pre-dispatch mechanical inspection.',
    description:
      'Dedicated chauffeur-driven flagship sedan for heads of business, embassy schedules, and executive summits in Abuja, Lagos, and Riyadh partner fleet.',
    sellerName: 'R.KENNY AUTOS Executive Fleet',
    status: 'approved',
  },
];

export const CHAUFFEUR_TIERS: ChauffeurTier[] = [
  {
    id: 'drv-executive',
    name: 'Executive Corporate Chauffeur',
    subtitle: 'Full-time or daily vetted driver for executives, families, and diplomatic offices',
    hourlyNgn: 15000,
    dailyNgn: 55000,
    monthlyRetainerNgn: 650000,
    highlights: [
      'FRSC & background-verified professionals',
      'Defensive driving & protocol etiquette training',
      'Uniformed presentation & punctual dispatch',
    ],
  },
  {
    id: 'drv-interstate',
    name: 'Interstate Relief Driver',
    subtitle: 'Experienced highway drivers for long-haul trips across Nigeria',
    hourlyNgn: 12000,
    dailyNgn: 45000,
    monthlyRetainerNgn: 520000,
    highlights: [
      'Mastery of Lagos, Ilorin, Ibadan, Abuja & PH routes',
      'Route fatigue rotation for multi-day journeys',
      'Pre-trip mechanical walkaround inspection',
    ],
  },
  {
    id: 'drv-event',
    name: 'VIP Event & Standby Team',
    subtitle: 'Multi-driver coordination for weddings, summits, and airport convoys',
    hourlyNgn: 20000,
    dailyNgn: 75000,
    monthlyRetainerNgn: 920000,
    highlights: [
      'Dedicated dispatch captain on-site',
      'Real-time arrival coordination via WhatsApp desk',
      'Backup relief driver always on standby',
    ],
  },
];

export const RIDE_ROUTE_PRESETS: RideRoutePreset[] = [
  {
    id: 'rt-los-mmia',
    label: 'Lagos Island ↔ MMIA Airport',
    origin: 'Victoria Island, Lagos',
    destination: 'Murtala Muhammed Intl Airport (LOS)',
    distanceKm: 28,
    region: 'Nigeria',
  },
  {
    id: 'rt-abv-nnamdi',
    label: 'Maitama / Wuse ↔ Abuja Airport',
    origin: 'Maitama, Abuja',
    destination: 'Nnamdi Azikiwe Intl Airport (ABV)',
    distanceKm: 42,
    region: 'Nigeria',
  },
  {
    id: 'rt-ilr-ibd',
    label: 'Ilorin ↔ Ibadan Express',
    origin: 'GRA Ilorin, Kwara',
    destination: 'Bodija, Ibadan',
    distanceKm: 162,
    region: 'Nigeria',
  },
  {
    id: 'rt-los-ilr',
    label: 'Lagos ↔ Ilorin Private Ride',
    origin: 'Lekki Phase 1, Lagos',
    destination: 'Tanke / GRA, Ilorin',
    distanceKm: 306,
    region: 'Nigeria',
  },
  {
    id: 'rt-ilr-abv',
    label: 'Ilorin ↔ Abuja Executive Transfer',
    origin: 'Ilorin Airport / GRA',
    destination: 'Central Business District, Abuja',
    distanceKm: 495,
    region: 'Nigeria',
  },
  {
    id: 'rt-ruh-kkia',
    label: 'Riyadh Olaya ↔ King Khalid Airport',
    origin: 'Olaya District, Riyadh',
    destination: 'King Khalid Intl Airport (RUH)',
    distanceKm: 38,
    region: 'Saudi Arabia',
  },
  {
    id: 'rt-jed-makkah',
    label: 'Jeddah KAIA ↔ Makkah Al-Mukarramah',
    origin: 'King Abdulaziz Intl Airport (JED)',
    destination: 'Al Haram District, Makkah',
    distanceKm: 98,
    region: 'Saudi Arabia',
  },
  {
    id: 'rt-jed-medina',
    label: 'Jeddah / Makkah ↔ Madinah VIP Transfer',
    origin: 'Jeddah / Makkah Hub',
    destination: 'Central Madinah',
    distanceKm: 420,
    region: 'Saudi Arabia',
  },
];

export const SEEDED_TRACKING_SNAPSHOTS: Record<string, PublicTrackingSnapshot> = {
  'RK-SA-2026-841': {
    trackingCode: 'RK-SA-2026-841',
    corridor: 'SA_TO_NG',
    mode: 'sea_roro',
    origin: 'Jeddah Islamic Port, Saudi Arabia',
    destination: 'Tin Can Island Port, Lagos',
    status: 'in_transit',
    etaLabel: 'Est. Arrival: 14 Days',
    lastLocation: 'Red Sea Transit Corridor — Vessel Cleared Export',
  },
  'RK-NG-2026-509': {
    trackingCode: 'RK-NG-2026-509',
    corridor: 'NG_TO_SA',
    mode: 'air',
    origin: 'MMIA Cargo Village, Lagos',
    destination: 'King Khalid Intl Cargo, Riyadh',
    status: 'customs_clearance',
    etaLabel: 'Est. Arrival: 3 Business Days',
    lastLocation: 'Riyadh Air Cargo Terminal — SABER Review',
  },
  'RK-DM-2026-112': {
    trackingCode: 'RK-DM-2026-112',
    corridor: 'DOMESTIC_NG',
    mode: 'road_dispatch',
    origin: 'Lagos Ikeja Dispatch Hub',
    destination: 'GRA Ilorin, Kwara State',
    status: 'arrived_hub',
    etaLabel: 'Ready for Last-Mile Drop',
    lastLocation: 'Ilorin Regional Hub',
  },
};

export const SWAP_BASE_VALUES_NGN: Record<string, number> = {
  'Toyota Corolla': 11500000,
  'Toyota Camry': 16800000,
  'Toyota Highlander': 32000000,
  'Toyota Prado': 58000000,
  'Lexus ES 350': 21000000,
  'Lexus RX 350': 36000000,
  'Mercedes-Benz C300': 26500000,
  'Mercedes-Benz GLE 350': 56000000,
  'Honda Accord': 14200000,
  'Other Vehicle': 15000000,
};

export const CORRIDOR_SERVICES = [
  {
    id: 'srv-vehicle-shipping',
    title: 'Vehicle Import & Export (RoRo & Container)',
    direction: 'Saudi Arabia ↔ Nigeria',
    summary:
      'Source clean Gulf-spec SUVs & sedans in Riyadh, Jeddah, or Dammam and ship directly to Lagos or Port Harcourt with full customs handling.',
  },
  {
    id: 'srv-air-cargo',
    title: 'Express Air Freight & Spare Parts',
    direction: 'Lagos · Abuja ↔ Riyadh · Jeddah',
    summary:
      'Priority air dispatch for urgent auto parts, electronics, textiles, agricultural produce, and commercial samples with door-to-door handover.',
  },
  {
    id: 'srv-sea-export',
    title: 'Commercial Goods & Produce Export',
    direction: 'Nigeria → Saudi Arabia',
    summary:
      'Structured 20ft/40ft container export for Nigerian foodstuff, cocoa, leather goods, and manufacturing inputs with documentation & inspection support.',
  },
  {
    id: 'srv-domestic',
    title: 'Nationwide Nigeria Dispatch & Haulage',
    direction: '36 States + FCT Abuja',
    summary:
      'Same-day intra-city dispatch, interstate parcels, heavy haulage, and enclosed vehicle carrier deliveries across Lagos, Ilorin, Ibadan, Abuja, Kano & PH.',
  },
];

export const CLIENT_TESTIMONIALS = [
  {
    name: 'Engr. Ibrahim Oladele',
    role: 'Managing Partner, Apex Infra Group',
    city: 'Abuja',
    quote:
      'We swapped our 2019 Prado for a 2024 Land Cruiser 300 with R.KENNY AUTOS and completed verification, inspection, and title transfer in 48 hours without hidden charges.',
  },
  {
    name: 'Fatimah Al-Mansoor',
    role: 'Procurement Lead, Al-Noor Trading',
    city: 'Riyadh',
    quote:
      'Their Saudi–Nigeria cargo desk handled our air-freight shipment from Lagos to Riyadh end-to-end with live waybill updates and zero customs surprises.',
  },
  {
    name: 'Tunde Adebayo',
    role: 'Operations Director, Crestline Energy',
    city: 'Lagos',
    quote:
      'From executive airport transfers to retaining two professional corporate drivers, R.KENNY AUTOS brings rare punctuality and vehicle presentation to Nigerian mobility.',
  },
];

export function buildWhatsAppLink(message: string): string {
  return `https://wa.me/${BRAND.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
