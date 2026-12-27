export type CurrencyCode = 'NGN' | 'USD' | 'SAR' | 'GBP' | 'EUR';

export type VehicleCondition = 'Brand New' | 'Foreign Used' | 'Nigerian Used';
export type VehicleServiceType = 'sale' | 'hire' | 'both';
export type VehicleStatus = 'approved' | 'pending' | 'rejected' | 'sold';
export type SubscriptionTierId = 'basic' | 'standard' | 'premium';
export type UserRole = 'customer' | 'partner' | 'driver' | 'admin';

export interface SubscriptionPlan {
  id: SubscriptionTierId;
  name: string;
  priceNgn: number;
  maxListings: number;
  tagline: string;
  perks: string[];
}

export interface PartnerProfile {
  uid: string;
  businessName: string;
  sellerType: 'dealer' | 'individual' | 'fleet';
  city: string;
  phone: string;
  ninLast4: string;
  ninHash: string;
  selfieDataUrl: string;
  kycStatus: 'verified' | 'flagged';
  tier: SubscriptionTierId;
  maxListings: number;
  paystackReference: string;
  paystackMode?: 'live' | 'test' | 'preview';
  amountPaidNgn?: number;
  status: 'live' | 'suspended';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface VehicleListing {
  id: string;
  title: string;
  make: string;
  model: string;
  year: number;
  condition: VehicleCondition;
  serviceType: VehicleServiceType;
  priceNgn: number;
  dailyHireNgn: number;
  city: string;
  mileageKm: number;
  transmission: string;
  fuel: string;
  color: string;
  engine: string;
  drivetrain: string;
  seats: number;
  imageUrl: string;
  featured?: boolean;
  verifiedDocs: string[];
  features: string[];
  interiorSummary: string;
  safetySummary: string;
  inspectionSummary: string;
  description: string;
  sellerName?: string;
  status: VehicleStatus;
  rejectionReason?: string;
  ownerId?: string;
}

export interface ChauffeurTier {
  id: string;
  name: string;
  subtitle: string;
  hourlyNgn: number;
  dailyNgn: number;
  monthlyRetainerNgn: number;
  highlights: string[];
}

export interface RideRoutePreset {
  id: string;
  label: string;
  origin: string;
  destination: string;
  distanceKm: number;
  region: 'Nigeria' | 'Saudi Arabia';
}

export interface BookingRecord {
  id: string;
  userId: string;
  kind: 'purchase' | 'hire' | 'driver' | 'ride';
  reference: string;
  itemTitle: string;
  pickupLocation?: string;
  dropoffLocation?: string;
  startDate?: string;
  durationDays?: number;
  amountNgn: number;
  currency: CurrencyCode;
  status: 'pending' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled';
  notes?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SwapRequestRecord {
  id: string;
  userId: string;
  mode: 'swap' | 'sell';
  currentVehicle: string;
  currentYear: number;
  mileageKm?: number;
  condition: string;
  targetVehicleTitle?: string;
  estimatedValueNgn?: number;
  estimatedTopUpNgn?: number;
  city: string;
  phone?: string;
  status: 'pending' | 'reviewed' | 'accepted' | 'declined';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type LogisticsCorridor = 'NG_TO_SA' | 'SA_TO_NG' | 'DOMESTIC_NG';
export type ShippingMode = 'air' | 'sea_container' | 'sea_roro' | 'road_dispatch';
export type ShipmentStatus =
  | 'booked'
  | 'pickup_scheduled'
  | 'customs_clearance'
  | 'in_transit'
  | 'arrived_hub'
  | 'delivered';

export interface ShipmentRecord {
  id: string;
  userId: string;
  trackingCode: string;
  corridor: LogisticsCorridor;
  mode: ShippingMode;
  cargoType: string;
  origin: string;
  destination: string;
  weightKg?: number;
  quotedNgn: number;
  status: ShipmentStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PublicTrackingSnapshot {
  trackingCode: string;
  corridor: LogisticsCorridor;
  mode: ShippingMode;
  origin: string;
  destination: string;
  status: ShipmentStatus;
  etaLabel: string;
  lastLocation: string;
  updatedAt?: unknown;
}

export interface ChatMessageRecord {
  id: string;
  userId: string;
  senderName: string;
  senderRole: 'customer' | 'concierge';
  topic: string;
  text: string;
  createdAt?: unknown;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  phone?: string;
  role: UserRole;
  partnerStatus?: 'none' | 'kyc_pending' | 'live';
  subscriptionTier?: 'none' | SubscriptionTierId;
  preferredCurrency?: CurrencyCode;
}
