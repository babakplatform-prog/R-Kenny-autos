import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../services/firebase';
import {
  CurrencyCode,
  LogisticsCorridor,
  PartnerProfile,
  ShippingMode,
  UserProfile,
  UserRole,
  VehicleListing,
} from '../types';
import { INITIAL_VEHICLES } from '../data/catalog';

interface ToastItem {
  id: string;
  message: string;
  tone: 'gold' | 'error' | 'neutral';
}

interface AppContextValue {
  theme: 'dark' | 'light';
  toggleTheme: () => void;
  currency: CurrencyCode;
  setCurrency: (c: CurrencyCode) => void;
  fxRates: Record<CurrencyCode, number>;
  formatPrice: (amountNgn: number) => string;

  authReady: boolean;
  user: User | null;
  profile: UserProfile | null;
  partnerProfile: PartnerProfile | null;
  isAdmin: boolean;
  authModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  switchPortalRole: (role: Exclude<UserRole, 'admin'>) => Promise<void>;
  refreshPartnerProfile: () => Promise<void>;

  vehicles: VehicleListing[];
  refreshVehicles: () => Promise<void>;
  savedIds: string[];
  toggleSaved: (id: string) => void;
  compareIds: string[];
  toggleCompare: (id: string) => void;

  chatOpen: boolean;
  chatTopic: string;
  openChat: (topic?: string) => void;
  closeChat: () => void;

  toast: (message: string, tone?: 'gold' | 'error' | 'neutral') => void;

  submitBooking: (payload: {
    kind: 'purchase' | 'hire' | 'driver' | 'ride';
    itemTitle: string;
    pickupLocation?: string;
    dropoffLocation?: string;
    startDate?: string;
    durationDays?: number;
    amountNgn: number;
    notes?: string;
  }) => Promise<string | null>;

  submitSwapRequest: (payload: {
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
  }) => Promise<string | null>;

  submitShipment: (payload: {
    corridor: LogisticsCorridor;
    mode: ShippingMode;
    cargoType: string;
    origin: string;
    destination: string;
    weightKg?: number;
    quotedNgn: number;
  }) => Promise<string | null>;
}

const DEFAULT_FX: Record<CurrencyCode, number> = {
  NGN: 1,
  USD: 0.00064,
  SAR: 0.0024,
  GBP: 0.0005,
  EUR: 0.00059,
};

const CURRENCY_SYMBOLS: Record<CurrencyCode, string> = {
  NGN: '₦',
  USD: '$',
  SAR: 'SAR ',
  GBP: '£',
  EUR: '€',
};

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    const saved = localStorage.getItem('rk_theme');
    return saved === 'light' ? 'light' : 'dark';
  });

  const [currency, setCurrencyState] = useState<CurrencyCode>(() => {
    const saved = localStorage.getItem('rk_currency') as CurrencyCode | null;
    if (saved && ['NGN', 'USD', 'SAR', 'GBP', 'EUR'].includes(saved)) return saved;
    return 'NGN';
  });

  const [fxRates, setFxRates] = useState<Record<CurrencyCode, number>>(DEFAULT_FX);
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [partnerProfile, setPartnerProfile] = useState<PartnerProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const [vehicles, setVehicles] = useState<VehicleListing[]>(INITIAL_VEHICLES);
  const [savedIds, setSavedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('rk_saved_vehicles');
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });
  const [compareIds, setCompareIds] = useState<string[]>([]);

  const [chatOpen, setChatOpen] = useState(false);
  const [chatTopic, setChatTopic] = useState('General Enquiry');
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const toast = useCallback((message: string, tone: 'gold' | 'error' | 'neutral' = 'gold') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3800);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('rk_theme', theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const setCurrency = useCallback((next: CurrencyCode) => {
    setCurrencyState(next);
    localStorage.setItem('rk_currency', next);
  }, []);

  useEffect(() => {
    fetch('/api/fx')
      .then((res) => res.json())
      .then((data: { rates?: Record<CurrencyCode, number> }) => {
        if (data?.rates) {
          setFxRates((prev) => ({ ...prev, ...data.rates }));
        }
      })
      .catch(() => {});
  }, []);

  const formatPrice = useCallback(
    (amountNgn: number) => {
      const rate = fxRates[currency] || 1;
      const converted = amountNgn * rate;
      const symbol = CURRENCY_SYMBOLS[currency];
      if (currency === 'NGN') {
        return `${symbol}${Math.round(converted).toLocaleString('en-NG')}`;
      }
      return `${symbol}${Math.round(converted).toLocaleString('en-US')}`;
    },
    [currency, fxRates],
  );

  const refreshVehicles = useCallback(async () => {
    try {
      const q = query(collection(db, 'vehicles'), where('status', '==', 'approved'), limit(40));
      const snap = await getDocs(q);
      if (!snap.empty) {
        const remote: VehicleListing[] = snap.docs.map((d) => {
          const data = d.data();
          const featuresList = Array.isArray(data.features)
            ? data.features.map(String)
            : ['150-Point Showroom Audit', 'Verified Ownership Papers'];
          return {
            id: d.id,
            title: String(data.title || ''),
            make: String(data.make || ''),
            model: String(data.model || ''),
            year: Number(data.year || 2023),
            condition: (data.condition as VehicleListing['condition']) || 'Foreign Used',
            serviceType: (data.serviceType as VehicleListing['serviceType']) || 'sale',
            priceNgn: Number(data.priceNgn || 0),
            dailyHireNgn: Number(data.dailyHireNgn || 180000),
            city: String(data.city || 'Lagos'),
            mileageKm: Number(data.mileageKm || 0),
            transmission: String(data.transmission || 'Automatic'),
            fuel: String(data.fuel || 'Petrol'),
            color: String(data.color || 'Obsidian Black'),
            engine: String(data.engine || 'Showroom Verified'),
            drivetrain: String(data.drivetrain || 'AWD'),
            seats: Number(data.seats || 5),
            imageUrl: String(data.imageUrl || INITIAL_VEHICLES[0].imageUrl),
            verifiedDocs: ['Approved by R.KENNY AUTOS Admin', 'Partner KYC Verified'],
            features: featuresList,
            interiorSummary: 'Inspected leather/cloth cabin and climate control verified on physical audit.',
            safetySummary: 'Standard ABS, airbags, and stability electronics confirmed prior to approval.',
            inspectionSummary: 'Listed by a verified R.KENNY AUTOS partner and approved by Super Admin.',
            description: String(
              data.description || 'Verified vehicle listing approved by R.KENNY AUTOS LTD.',
            ),
            sellerName: data.sellerName ? String(data.sellerName) : 'Verified Partner',
            status: (data.status as VehicleListing['status']) || 'approved',
            ownerId: String(data.ownerId || ''),
          };
        });
        const mergedIds = new Set(remote.map((r) => r.id));
        setVehicles([...remote, ...INITIAL_VEHICLES.filter((v) => !mergedIds.has(v.id))]);
      }
    } catch {
      // Keep curated showroom fleet if public query is unavailable
    }
  }, []);

  useEffect(() => {
    refreshVehicles();
  }, [refreshVehicles]);

  const loadPartnerForUid = useCallback(async (uid: string) => {
    try {
      const pSnap = await getDoc(doc(db, 'partners', uid));
      if (pSnap.exists()) {
        setPartnerProfile(pSnap.data() as PartnerProfile);
      } else {
        setPartnerProfile(null);
      }
    } catch {
      setPartnerProfile(null);
    }
  }, []);

  const refreshPartnerProfile = useCallback(async () => {
    if (!auth.currentUser) return;
    await loadPartnerForUid(auth.currentUser.uid);
    try {
      const userSnap = await getDoc(doc(db, 'users', auth.currentUser.uid));
      if (userSnap.exists()) {
        const d = userSnap.data();
        setProfile((prev) => ({
          uid: auth.currentUser!.uid,
          displayName: String(d.displayName || prev?.displayName || 'Customer'),
          email: String(d.email || prev?.email || ''),
          phone: d.phone ? String(d.phone) : undefined,
          role: (d.role as UserRole) || 'customer',
          partnerStatus: d.partnerStatus,
          subscriptionTier: d.subscriptionTier,
          preferredCurrency: d.preferredCurrency,
        }));
      }
    } catch {
      // Ignore transient refresh failure
    }
  }, [loadPartnerForUid]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      setUser(fbUser);
      if (fbUser) {
        const adminEmail =
          fbUser.email === 'babakplatform@gmail.com' && fbUser.emailVerified;
        let adminDocExists = false;
        try {
          const adminSnap = await getDoc(doc(db, 'admins', fbUser.uid));
          adminDocExists = adminSnap.exists();
        } catch {
          adminDocExists = false;
        }
        const computedAdmin = adminEmail || adminDocExists;
        setIsAdmin(computedAdmin);

        await loadPartnerForUid(fbUser.uid);

        const userRef = doc(db, 'users', fbUser.uid);
        try {
          const userSnap = await getDoc(userRef);
          if (userSnap.exists()) {
            const d = userSnap.data();
            setProfile({
              uid: fbUser.uid,
              displayName: String(d.displayName || fbUser.displayName || 'Customer'),
              email: String(d.email || fbUser.email || ''),
              phone: d.phone ? String(d.phone) : undefined,
              role: computedAdmin ? 'admin' : ((d.role as UserRole) || 'customer'),
              partnerStatus: d.partnerStatus || 'none',
              subscriptionTier: d.subscriptionTier || 'none',
              preferredCurrency: (d.preferredCurrency as CurrencyCode) || undefined,
            });
          } else if (fbUser.emailVerified) {
            await setDoc(userRef, {
              uid: fbUser.uid,
              displayName: fbUser.displayName || 'Customer',
              email: fbUser.email || '',
              role: 'customer',
              partnerStatus: 'none',
              subscriptionTier: 'none',
              preferredCurrency: currency,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
            setProfile({
              uid: fbUser.uid,
              displayName: fbUser.displayName || 'Customer',
              email: fbUser.email || '',
              role: computedAdmin ? 'admin' : 'customer',
              partnerStatus: 'none',
              subscriptionTier: 'none',
              preferredCurrency: currency,
            });
          }
        } catch {
          setProfile({
            uid: fbUser.uid,
            displayName: fbUser.displayName || 'Customer',
            email: fbUser.email || '',
            role: computedAdmin ? 'admin' : 'customer',
            partnerStatus: 'none',
            subscriptionTier: 'none',
          });
        }
      } else {
        setProfile(null);
        setPartnerProfile(null);
        setIsAdmin(false);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, [currency, loadPartnerForUid]);

  const signInWithGoogle = useCallback(async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      setAuthModalOpen(false);
      toast('Signed in to R.KENNY AUTOS LTD.');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sign-in cancelled.';
      if (!msg.includes('popup-closed-by-user')) {
        toast('Unable to sign in right now. Please try again.', 'error');
      }
    }
  }, [toast]);

  const signOutUser = useCallback(async () => {
    await firebaseSignOut(auth);
    toast('Signed out.', 'neutral');
  }, [toast]);

  const switchPortalRole = useCallback(
    async (role: Exclude<UserRole, 'admin'>) => {
      if (!user) {
        setAuthModalOpen(true);
        return;
      }
      try {
        await updateDoc(doc(db, 'users', user.uid), {
          role,
          updatedAt: serverTimestamp(),
        });
        setProfile((prev) => (prev ? { ...prev, role } : prev));
        toast(`Switched active portal to ${role.toUpperCase()}.`);
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`);
      }
    },
    [user, toast],
  );

  const toggleSaved = useCallback(
    (id: string) => {
      setSavedIds((prev) => {
        const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
        localStorage.setItem('rk_saved_vehicles', JSON.stringify(next));
        toast(prev.includes(id) ? 'Removed from saved vehicles.' : 'Saved to your shortlist.');
        return next;
      });
    },
    [toast],
  );

  const toggleCompare = useCallback(
    (id: string) => {
      setCompareIds((prev) => {
        if (prev.includes(id)) return prev.filter((x) => x !== id);
        if (prev.length >= 3) {
          toast('You can compare up to 3 vehicles at once.', 'neutral');
          return prev;
        }
        toast('Added to vehicle comparison.');
        return [...prev, id];
      });
    },
    [toast],
  );

  const openChat = useCallback((topic = 'General Enquiry') => {
    setChatTopic(topic);
    setChatOpen(true);
  }, []);

  const closeChat = useCallback(() => setChatOpen(false), []);

  const submitBooking: AppContextValue['submitBooking'] = useCallback(
    async (payload) => {
      if (!user) {
        setAuthModalOpen(true);
        toast('Please sign in to confirm your booking.', 'neutral');
        return null;
      }
      const reference = `RK-${payload.kind.slice(0, 2).toUpperCase()}-${Date.now().toString().slice(-6)}`;
      try {
        await addDoc(collection(db, 'bookings'), {
          userId: user.uid,
          kind: payload.kind,
          reference,
          itemTitle: payload.itemTitle.slice(0, 160),
          ...(payload.pickupLocation ? { pickupLocation: payload.pickupLocation.slice(0, 160) } : {}),
          ...(payload.dropoffLocation ? { dropoffLocation: payload.dropoffLocation.slice(0, 160) } : {}),
          ...(payload.startDate ? { startDate: payload.startDate.slice(0, 40) } : {}),
          ...(payload.durationDays ? { durationDays: payload.durationDays } : {}),
          amountNgn: Math.max(0, Math.round(payload.amountNgn)),
          currency,
          status: 'pending',
          ...(payload.notes ? { notes: payload.notes.slice(0, 500) } : {}),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        toast(`Reservation ${reference} created.`);
        return reference;
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, 'bookings');
        return null;
      }
    },
    [user, currency, toast],
  );

  const submitSwapRequest: AppContextValue['submitSwapRequest'] = useCallback(
    async (payload) => {
      if (!user) {
        setAuthModalOpen(true);
        toast('Please sign in to submit your vehicle.', 'neutral');
        return null;
      }
      try {
        const ref = await addDoc(collection(db, 'swapRequests'), {
          userId: user.uid,
          mode: payload.mode,
          currentVehicle: payload.currentVehicle.slice(0, 160),
          currentYear: payload.currentYear,
          ...(payload.mileageKm !== undefined ? { mileageKm: Math.max(0, payload.mileageKm) } : {}),
          condition: payload.condition.slice(0, 60),
          ...(payload.targetVehicleTitle ? { targetVehicleTitle: payload.targetVehicleTitle.slice(0, 160) } : {}),
          ...(payload.estimatedValueNgn !== undefined ? { estimatedValueNgn: Math.max(0, Math.round(payload.estimatedValueNgn)) } : {}),
          ...(payload.estimatedTopUpNgn !== undefined ? { estimatedTopUpNgn: Math.round(payload.estimatedTopUpNgn) } : {}),
          city: payload.city.slice(0, 60),
          ...(payload.phone ? { phone: payload.phone.slice(0, 32) } : {}),
          status: 'pending',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        toast(payload.mode === 'swap' ? 'Swap valuation submitted.' : 'Sell request submitted.');
        return ref.id;
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, 'swapRequests');
        return null;
      }
    },
    [user, toast],
  );

  const submitShipment: AppContextValue['submitShipment'] = useCallback(
    async (payload) => {
      if (!user) {
        setAuthModalOpen(true);
        toast('Please sign in to book a logistics shipment.', 'neutral');
        return null;
      }
      const prefix =
        payload.corridor === 'SA_TO_NG'
          ? 'RK-SA'
          : payload.corridor === 'NG_TO_SA'
          ? 'RK-NG'
          : 'RK-DM';
      const trackingCode = `${prefix}-2026-${Math.floor(100 + Math.random() * 899)}`;
      try {
        await addDoc(collection(db, 'shipments'), {
          userId: user.uid,
          trackingCode,
          corridor: payload.corridor,
          mode: payload.mode,
          cargoType: payload.cargoType.slice(0, 100),
          origin: payload.origin.slice(0, 100),
          destination: payload.destination.slice(0, 100),
          ...(payload.weightKg !== undefined ? { weightKg: Math.max(0, payload.weightKg) } : {}),
          quotedNgn: Math.max(0, Math.round(payload.quotedNgn)),
          status: 'booked',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        await setDoc(doc(db, 'trackingEvents', trackingCode), {
          trackingCode,
          corridor: payload.corridor,
          mode: payload.mode,
          origin: payload.origin.slice(0, 100),
          destination: payload.destination.slice(0, 100),
          status: 'booked',
          etaLabel: payload.mode === 'air' ? 'Est. 4–7 Business Days' : 'Est. Schedule Confirmed',
          lastLocation: `${payload.origin.slice(0, 80)} — Booking Received`,
          updatedAt: serverTimestamp(),
        });
        toast(`Shipment booked. Waybill: ${trackingCode}`);
        return trackingCode;
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, 'shipments');
        return null;
      }
    },
    [user, toast],
  );

  return (
    <AppContext.Provider
      value={{
        theme,
        toggleTheme,
        currency,
        setCurrency,
        fxRates,
        formatPrice,
        authReady,
        user,
        profile,
        partnerProfile,
        isAdmin,
        authModalOpen,
        setAuthModalOpen,
        signInWithGoogle,
        signOutUser,
        switchPortalRole,
        refreshPartnerProfile,
        vehicles,
        refreshVehicles,
        savedIds,
        toggleSaved,
        compareIds,
        toggleCompare,
        chatOpen,
        chatTopic,
        openChat,
        closeChat,
        toast,
        submitBooking,
        submitSwapRequest,
        submitShipment,
      }}
    >
      {children}
      {toasts.length > 0 && (
        <div className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-50 flex flex-col gap-2 max-w-sm w-[calc(100%-2rem)] md:w-auto pointer-events-none">
          {toasts.map((item) => (
            <div
              key={item.id}
              className={`pointer-events-auto px-4 py-3 text-sm rounded-md shadow-xl border backdrop-blur-md transition-all ${
                item.tone === 'error'
                  ? 'bg-[#2a1215]/95 border-red-500/40 text-red-100'
                  : item.tone === 'neutral'
                  ? 'bg-[#14171F]/95 border-white/15 text-[#F4F1EA]'
                  : 'bg-[#14171F]/95 border-[#D4AF37]/45 text-[#F4E3A1]'
              }`}
            >
              {item.message}
            </div>
          ))}
        </div>
      )}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
