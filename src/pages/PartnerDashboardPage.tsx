import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  CheckCircle2,
  Clock,
  Plus,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { db, handleFirestoreError, OperationType } from '../services/firebase';
import { MEDIA, SUBSCRIPTION_PLANS } from '../data/catalog';
import { SubscriptionTierId, VehicleCondition, VehicleListing, VehicleServiceType } from '../types';

export const PartnerDashboardPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const {
    user,
    authReady,
    partnerProfile,
    refreshPartnerProfile,
    setAuthModalOpen,
    formatPrice,
    toast,
  } = useApp();

  const [activating, setActivating] = useState(false);
  const [myVehicles, setMyVehicles] = useState<VehicleListing[]>([]);

  // Vehicle Submission Form
  const [title, setTitle] = useState('');
  const [make, setMake] = useState('');
  const [model, setModel] = useState('');
  const [year, setYear] = useState(2023);
  const [condition, setCondition] = useState<VehicleCondition>('Foreign Used');
  const [serviceType, setServiceType] = useState<VehicleServiceType>('sale');
  const [priceNgn, setPriceNgn] = useState(45000000);
  const [dailyHireNgn, setDailyHireNgn] = useState(180000);
  const [city, setCity] = useState('Lagos');
  const [mileageKm, setMileageKm] = useState(24000);
  const [transmission, setTransmission] = useState('Automatic');
  const [fuel, setFuel] = useState('Petrol');
  const [color, setColor] = useState('Obsidian Black');
  const [engine, setEngine] = useState('3.5L V6');
  const [drivetrain, setDrivetrain] = useState('AWD');
  const [seats, setSeats] = useState(5);
  const [featuresText, setFeaturesText] = useState('Leather Interior, Sunroof, 360 Camera, Apple CarPlay');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState(MEDIA.landCruiser);
  const [submitting, setSubmitting] = useState(false);

  // Handle Paystack return redirect (?paystack_ref=...&tier=... or ?reference=...)
  const paystackRef = searchParams.get('paystack_ref') || searchParams.get('reference');
  const paystackTier = (searchParams.get('tier') as SubscriptionTierId) || 'standard';

  useEffect(() => {
    if (!authReady || !user || !paystackRef) return;

    let cancelled = false;
    const confirmPayment = async () => {
      setActivating(true);
      try {
        const res = await fetch(
          `/api/paystack/verify/${encodeURIComponent(paystackRef)}?tier=${encodeURIComponent(paystackTier)}`,
        );
        const data = (await res.json()) as {
          verified?: boolean;
          mode?: 'live' | 'test' | 'preview';
          reference?: string;
          tier?: SubscriptionTierId;
          maxListings?: number;
          amountPaidNgn?: number;
          error?: string;
        };

        if (!res.ok || !data.verified) {
          toast(data.error || 'Could not confirm Paystack payment.', 'error');
          return;
        }

        const rawDraft = sessionStorage.getItem('rkenny_pending_partner');
        const draft = rawDraft ? JSON.parse(rawDraft) : null;

        const plan = SUBSCRIPTION_PLANS.find((p) => p.id === (data.tier || paystackTier)) || SUBSCRIPTION_PLANS[1];

        if (draft && draft.uid === user.uid) {
          await setDoc(doc(db, 'partners', user.uid), {
            uid: user.uid,
            businessName: String(draft.businessName || user.displayName || 'Partner').slice(0, 140),
            sellerType: draft.sellerType || 'dealer',
            city: String(draft.city || 'Lagos').slice(0, 60),
            phone: String(draft.phone || '+2348000000000').slice(0, 32),
            ninLast4: String(draft.ninLast4 || '0000').slice(0, 4),
            ninHash: String(draft.ninHash || 'verified-kyc-hash'),
            selfieDataUrl: String(draft.selfieDataUrl || ''),
            kycStatus: 'verified',
            tier: plan.id,
            maxListings: plan.maxListings,
            paystackReference: data.reference || paystackRef,
            paystackMode: data.mode || 'preview',
            amountPaidNgn: data.amountPaidNgn || plan.priceNgn,
            status: 'live',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          sessionStorage.removeItem('rkenny_pending_partner');
        } else if (partnerProfile) {
          await updateDoc(doc(db, 'partners', user.uid), {
            tier: plan.id,
            maxListings: plan.maxListings,
            paystackReference: data.reference || paystackRef,
            paystackMode: data.mode || 'preview',
            amountPaidNgn: data.amountPaidNgn || plan.priceNgn,
            updatedAt: serverTimestamp(),
          });
        }

        await updateDoc(doc(db, 'users', user.uid), {
          role: 'partner',
          partnerStatus: 'live',
          subscriptionTier: plan.id,
          updatedAt: serverTimestamp(),
        });

        await refreshPartnerProfile();
        if (!cancelled) {
          setSearchParams({}, { replace: true });
          toast(`Payment verified! Your ${plan.name} partner account is now LIVE.`);
        }
      } catch (err) {
        console.error(err);
        toast('Error activating partner account.', 'error');
      } finally {
        if (!cancelled) setActivating(false);
      }
    };

    confirmPayment();
    return () => {
      cancelled = true;
    };
  }, [authReady, user, paystackRef, paystackTier, partnerProfile, refreshPartnerProfile, setSearchParams, toast]);

  useEffect(() => {
    if (!authReady || !user) return;
    const q = query(collection(db, 'vehicles'), where('ownerId', '==', user.uid), limit(50));
    const unsub = onSnapshot(
      q,
      (snap) => {
        setMyVehicles(
          snap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              title: String(data.title || ''),
              make: String(data.make || ''),
              model: String(data.model || ''),
              year: Number(data.year || 2023),
              condition: (data.condition as VehicleCondition) || 'Foreign Used',
              serviceType: (data.serviceType as VehicleServiceType) || 'sale',
              priceNgn: Number(data.priceNgn || 0),
              dailyHireNgn: Number(data.dailyHireNgn || 0),
              city: String(data.city || 'Lagos'),
              mileageKm: Number(data.mileageKm || 0),
              transmission: String(data.transmission || 'Automatic'),
              fuel: String(data.fuel || 'Petrol'),
              color: String(data.color || ''),
              engine: String(data.engine || ''),
              drivetrain: String(data.drivetrain || ''),
              seats: Number(data.seats || 5),
              imageUrl: String(data.imageUrl || MEDIA.landCruiser),
              verifiedDocs: [],
              features: Array.isArray(data.features) ? data.features.map(String) : [],
              interiorSummary: '',
              safetySummary: '',
              inspectionSummary: '',
              description: String(data.description || ''),
              status: (data.status as VehicleListing['status']) || 'pending',
              rejectionReason: data.rejectionReason ? String(data.rejectionReason) : undefined,
              ownerId: String(data.ownerId || user.uid),
            };
          }),
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'vehicles'),
    );
    return unsub;
  }, [authReady, user]);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const w = 800;
        const h = 600;
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, w, h);
        setImageUrl(canvas.toDataURL('image/jpeg', 0.72));
        toast('Vehicle image attached.');
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  };

  const handleSubmitVehicle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !partnerProfile || partnerProfile.status !== 'live') return;
    if (myVehicles.length >= partnerProfile.maxListings) {
      toast(`You reached your ${partnerProfile.tier.toUpperCase()} tier limit (${partnerProfile.maxListings} vehicles).`, 'error');
      return;
    }
    setSubmitting(true);
    try {
      const parsedFeatures = featuresText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 12);

      await addDoc(collection(db, 'vehicles'), {
        title: title.trim().slice(0, 140),
        make: make.trim().slice(0, 60),
        model: model.trim().slice(0, 60),
        year,
        condition,
        serviceType,
        priceNgn: Math.max(0, Number(priceNgn) || 0),
        dailyHireNgn: Math.max(0, Number(dailyHireNgn) || 0),
        city,
        mileageKm: Math.max(0, Number(mileageKm) || 0),
        transmission: transmission.slice(0, 40),
        fuel: fuel.slice(0, 40),
        color: color.slice(0, 50),
        engine: engine.slice(0, 80),
        drivetrain: drivetrain.slice(0, 40),
        seats: Math.max(1, Number(seats) || 5),
        features: parsedFeatures,
        description: description.trim().slice(0, 1600),
        imageUrl: imageUrl.slice(0, 240000),
        sellerName: partnerProfile.businessName.slice(0, 120),
        status: 'pending',
        ownerId: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      setTitle('');
      setMake('');
      setModel('');
      setDescription('');
      toast('Vehicle submitted! Awaiting Admin approval before going public.');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'vehicles');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeletePending = async (vehicleId: string) => {
    try {
      await deleteDoc(doc(db, 'vehicles', vehicleId));
      toast('Draft listing deleted.', 'neutral');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `vehicles/${vehicleId}`);
    }
  };

  if (!user) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-24 text-center space-y-5">
        <h1 className="font-display text-3xl">Partner Seller Portal</h1>
        <p className="text-sm text-neutral-500">
          Sign in to access your partner dashboard, complete NIN &amp; selfie KYC, and list vehicles.
        </p>
        <button
          type="button"
          onClick={() => setAuthModalOpen(true)}
          className="gold-button px-6 py-3 rounded-md text-sm font-semibold cursor-pointer"
        >
          Sign In with Google
        </button>
      </div>
    );
  }

  if (activating) {
    return (
      <div className="max-w-xl mx-auto px-4 py-28 text-center space-y-4">
        <div className="w-10 h-10 border-2 border-[#D4AF37] border-t-transparent rounded-full animate-spin mx-auto" />
        <h1 className="font-display text-2xl">Verifying Paystack Payment...</h1>
        <p className="text-sm text-neutral-500">
          Confirming your subscription and activating your live partner dashboard.
        </p>
      </div>
    );
  }

  if (!partnerProfile || partnerProfile.status !== 'live') {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-6">
        <ShieldCheck className="w-10 h-10 text-[#D4AF37] mx-auto" />
        <h1 className="font-display text-3xl sm:text-4xl">Activate Your Partner Account</h1>
        <p className="text-sm sm:text-base text-neutral-600 dark:text-[#A9A292] max-w-lg mx-auto">
          To list cars on R.KENNY AUTOS LTD, complete your NIN &amp; selfie KYC verification and activate a Basic, Standard, or Premium subscription via Paystack.
        </p>
        <button
          type="button"
          onClick={() => navigate('/onboarding')}
          className="gold-button px-6 py-3.5 rounded-md text-sm font-semibold cursor-pointer"
        >
          Start KYC &amp; Subscription
        </button>
      </div>
    );
  }

  const approvedCount = myVehicles.filter((v) => v.status === 'approved').length;
  const pendingCount = myVehicles.filter((v) => v.status === 'pending').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-12">
      {/* Live Partner Status Header */}
      <div className="rounded-3xl glass-panel border border-[#D4AF37]/30 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          {partnerProfile.selfieDataUrl && (
            <img
              src={partnerProfile.selfieDataUrl}
              alt="Verified partner selfie"
              className="w-16 h-16 rounded-full object-cover border-2 border-[#D4AF37]"
            />
          )}
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-medium text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
              <span>
                ACCOUNT LIVE · KYC Verified (NIN ••••{partnerProfile.ninLast4})
              </span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-neutral-900 dark:text-[#F5F1E9]">
              {partnerProfile.businessName}
            </h1>
            <p className="text-xs text-neutral-500 dark:text-[#A9A292]">
              {partnerProfile.tier.toUpperCase()} Subscription · {partnerProfile.city} · Paystack Ref: {partnerProfile.paystackReference}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 sm:gap-8 pt-4 lg:pt-0 border-t lg:border-t-0 border-neutral-200 dark:border-white/10 text-center">
          <div>
            <div className="font-mono text-2xl font-semibold tabular-nums text-[#B89122] dark:text-[#E6C78C]">
              {myVehicles.length}/{partnerProfile.maxListings}
            </div>
            <div className="text-xs text-neutral-500">Quota Used</div>
          </div>
          <div>
            <div className="font-mono text-2xl font-semibold tabular-nums text-emerald-500">
              {approvedCount}
            </div>
            <div className="text-xs text-neutral-500">Live Cars</div>
          </div>
          <div>
            <div className="font-mono text-2xl font-semibold tabular-nums text-amber-400">
              {pendingCount}
            </div>
            <div className="text-xs text-neutral-500">Pending Admin</div>
          </div>
        </div>
      </div>

      {/* Submit Vehicle Form */}
      <section className="rounded-3xl glass-panel p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-2xl flex items-center gap-2">
              <Plus className="w-5 h-5 text-[#D4AF37]" />
              List a Vehicle for Admin Approval
            </h2>
            <p className="text-xs text-neutral-500 dark:text-[#A9A292] mt-1">
              Your profile is live. Every submitted car stays in Pending status until verified and approved by our Admin team.
            </p>
          </div>
          <Link to="/onboarding" className="text-xs font-medium text-[#D4AF37] hover:underline">
            Upgrade Tier
          </Link>
        </div>

        <form onSubmit={handleSubmitVehicle} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs text-neutral-500 mb-1">Listing Title</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. 2022 Toyota Highlander Limited AWD"
              className="w-full px-3.5 py-2.5 text-sm rounded-md bg-white dark:bg-[#171411] border border-neutral-200 dark:border-white/[0.12] text-neutral-900 dark:text-[#F5F1E9]"
            />
          </div>
          <div>
            <label className="block text-xs text-neutral-500 mb-1">Make</label>
            <input
              required
              value={make}
              onChange={(e) => setMake(e.target.value)}
              placeholder="Toyota"
              className="w-full px-3.5 py-2.5 text-sm rounded-md bg-white dark:bg-[#171411] border border-neutral-200 dark:border-white/[0.12] text-neutral-900 dark:text-[#F5F1E9]"
            />
          </div>
          <div>
            <label className="block text-xs text-neutral-500 mb-1">Model</label>
            <input
              required
              value={model}
              onChange={(e) => setModel(e.target.value)}
              placeholder="Highlander"
              className="w-full px-3.5 py-2.5 text-sm rounded-md bg-white dark:bg-[#171411] border border-neutral-200 dark:border-white/[0.12] text-neutral-900 dark:text-[#F5F1E9]"
            />
          </div>

          <div>
            <label className="block text-xs text-neutral-500 mb-1">Year</label>
            <input
              type="number"
              min={1990}
              max={2027}
              value={year}
              onChange={(e) => setYear(Number(e.target.value) || 2022)}
              className="w-full px-3.5 py-2.5 text-sm font-mono rounded-md bg-white dark:bg-[#171411] border border-neutral-200 dark:border-white/[0.12] text-neutral-900 dark:text-[#F5F1E9]"
            />
          </div>
          <div>
            <label className="block text-xs text-neutral-500 mb-1">Condition</label>
            <select
              value={condition}
              onChange={(e) => setCondition(e.target.value as VehicleCondition)}
              className="w-full px-3.5 py-2.5 text-sm rounded-md bg-white dark:bg-[#171411] border border-neutral-200 dark:border-white/[0.12] text-neutral-900 dark:text-[#F5F1E9]"
            >
              <option value="Foreign Used">Foreign Used</option>
              <option value="Nigerian Used">Nigerian Used</option>
              <option value="Brand New">Brand New</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-neutral-500 mb-1">Listing Type</label>
            <select
              value={serviceType}
              onChange={(e) => setServiceType(e.target.value as VehicleServiceType)}
              className="w-full px-3.5 py-2.5 text-sm rounded-md bg-white dark:bg-[#171411] border border-neutral-200 dark:border-white/[0.12] text-neutral-900 dark:text-[#F5F1E9]"
            >
              <option value="sale">Sale / Swap</option>
              <option value="both">Sale, Swap &amp; Hire</option>
              <option value="hire">Car Hire Only</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-neutral-500 mb-1">City</label>
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm rounded-md bg-white dark:bg-[#171411] border border-neutral-200 dark:border-white/[0.12] text-neutral-900 dark:text-[#F5F1E9]"
            >
              <option>Lagos</option>
              <option>Abuja</option>
              <option>Ilorin</option>
              <option>Ibadan</option>
              <option>Port Harcourt</option>
            </select>
          </div>

          <div>
            <label className="block text-xs text-neutral-500 mb-1">Sale Price (NGN)</label>
            <input
              type="number"
              min={0}
              value={priceNgn}
              onChange={(e) => setPriceNgn(Number(e.target.value) || 0)}
              className="w-full px-3.5 py-2.5 text-sm font-mono rounded-md bg-white dark:bg-[#171411] border border-neutral-200 dark:border-white/[0.12] text-neutral-900 dark:text-[#F5F1E9]"
            />
          </div>
          <div>
            <label className="block text-xs text-neutral-500 mb-1">Daily Hire Rate (NGN)</label>
            <input
              type="number"
              min={0}
              value={dailyHireNgn}
              onChange={(e) => setDailyHireNgn(Number(e.target.value) || 0)}
              className="w-full px-3.5 py-2.5 text-sm font-mono rounded-md bg-white dark:bg-[#171411] border border-neutral-200 dark:border-white/[0.12] text-neutral-900 dark:text-[#F5F1E9]"
            />
          </div>
          <div>
            <label className="block text-xs text-neutral-500 mb-1">Mileage (km)</label>
            <input
              type="number"
              min={0}
              value={mileageKm}
              onChange={(e) => setMileageKm(Number(e.target.value) || 0)}
              className="w-full px-3.5 py-2.5 text-sm font-mono rounded-md bg-white dark:bg-[#171411] border border-neutral-200 dark:border-white/[0.12] text-neutral-900 dark:text-[#F5F1E9]"
            />
          </div>
          <div>
            <label className="block text-xs text-neutral-500 mb-1">Engine</label>
            <input
              value={engine}
              onChange={(e) => setEngine(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm rounded-md bg-white dark:bg-[#171411] border border-neutral-200 dark:border-white/[0.12] text-neutral-900 dark:text-[#F5F1E9]"
            />
          </div>

          <div>
            <label className="block text-xs text-neutral-500 mb-1">Transmission</label>
            <input
              value={transmission}
              onChange={(e) => setTransmission(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm rounded-md bg-white dark:bg-[#171411] border border-neutral-200 dark:border-white/[0.12] text-neutral-900 dark:text-[#F5F1E9]"
            />
          </div>
          <div>
            <label className="block text-xs text-neutral-500 mb-1">Fuel</label>
            <input
              value={fuel}
              onChange={(e) => setFuel(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm rounded-md bg-white dark:bg-[#171411] border border-neutral-200 dark:border-white/[0.12] text-neutral-900 dark:text-[#F5F1E9]"
            />
          </div>
          <div>
            <label className="block text-xs text-neutral-500 mb-1">Drivetrain</label>
            <input
              value={drivetrain}
              onChange={(e) => setDrivetrain(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm rounded-md bg-white dark:bg-[#171411] border border-neutral-200 dark:border-white/[0.12] text-neutral-900 dark:text-[#F5F1E9]"
            />
          </div>
          <div>
            <label className="block text-xs text-neutral-500 mb-1">Exterior Color &amp; Seats</label>
            <div className="grid grid-cols-3 gap-2">
              <input
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="col-span-2 px-3 py-2.5 text-sm rounded-md bg-white dark:bg-[#171411] border border-neutral-200 dark:border-white/[0.12] text-neutral-900 dark:text-[#F5F1E9]"
              />
              <input
                type="number"
                min={2}
                max={20}
                value={seats}
                onChange={(e) => setSeats(Number(e.target.value) || 5)}
                className="px-2 py-2.5 text-sm font-mono rounded-md bg-white dark:bg-[#171411] border border-neutral-200 dark:border-white/[0.12] text-neutral-900 dark:text-[#F5F1E9]"
              />
            </div>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs text-neutral-500 mb-1">
              Key Features (comma-separated)
            </label>
            <input
              value={featuresText}
              onChange={(e) => setFeaturesText(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm rounded-md bg-white dark:bg-[#171411] border border-neutral-200 dark:border-white/[0.12] text-neutral-900 dark:text-[#F5F1E9]"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs text-neutral-500 mb-1">Vehicle Photo</label>
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={imageUrl.startsWith('data:') ? 'custom' : imageUrl}
                onChange={(e) => {
                  if (e.target.value !== 'custom') setImageUrl(e.target.value);
                }}
                className="flex-1 min-w-0 px-3 py-2.5 text-sm rounded-md bg-white dark:bg-[#171411] border border-neutral-200 dark:border-white/[0.12] text-neutral-900 dark:text-[#F5F1E9]"
              >
                <option value={MEDIA.landCruiser}>Studio SUV Preset</option>
                <option value={MEDIA.mercedesGle}>Coupe SUV Preset</option>
                <option value={MEDIA.lexusRx}>Champagne Crossover Preset</option>
                <option value={MEDIA.chauffeurRides}>Executive Sedan Preset</option>
                {imageUrl.startsWith('data:') && <option value="custom">Uploaded Photo Ready</option>}
              </select>
              <label className="px-3.5 py-2.5 rounded-md border border-neutral-300 dark:border-white/15 text-xs font-medium flex items-center gap-1.5 cursor-pointer hover:border-[#D4AF37]">
                <Upload className="w-3.5 h-3.5" />
                Upload Photo
                <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
              </label>
            </div>
          </div>

          <div className="sm:col-span-2 lg:col-span-4">
            <label className="block text-xs text-neutral-500 mb-1">
              Full Property Description (Mechanical, Interior, Customs Papers &amp; Swap Notes)
            </label>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe customs duty status, engine/gearbox condition, accident-free history, and swap eligibility..."
              className="w-full px-3.5 py-2.5 text-sm rounded-md bg-white dark:bg-[#171411] border border-neutral-200 dark:border-white/[0.12] text-neutral-900 dark:text-[#F5F1E9]"
            />
          </div>

          <div className="sm:col-span-2 lg:col-span-4 flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="gold-button px-6 py-3 rounded-full text-sm font-semibold cursor-pointer disabled:opacity-50"
            >
              {submitting ? 'Submitting...' : 'Submit Car for Admin Approval'}
            </button>
          </div>
        </form>
      </section>

      {/* Partner's Submitted Vehicles */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl">My Submitted Vehicles ({myVehicles.length})</h2>
        {myVehicles.length === 0 ? (
          <p className="text-sm text-neutral-500 py-8">
            You have not submitted any vehicles yet. Use the form above to list your first car.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {myVehicles.map((v) => (
              <div
                key={v.id}
                className="p-5 rounded-2xl glass-panel flex gap-4 items-center"
              >
                <img
                  src={v.imageUrl}
                  alt={v.title}
                  className="w-24 h-20 rounded-xl object-cover shrink-0 bg-[#171411]"
                />
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-center gap-2 text-xs font-mono">
                    {v.status === 'approved' ? (
                      <span className="text-emerald-500 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> LIVE IN SHOWROOM
                      </span>
                    ) : v.status === 'rejected' ? (
                      <span className="text-red-400">REJECTED</span>
                    ) : (
                      <span className="text-amber-400 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" /> PENDING ADMIN APPROVAL
                      </span>
                    )}
                  </div>
                  <div className="font-semibold truncate">{v.title}</div>
                  <div className="text-xs font-mono tabular-nums text-[#D4AF37]">
                    {formatPrice(v.priceNgn)} · {v.city}
                  </div>
                  {v.rejectionReason && (
                    <div className="text-xs text-red-400">Note: {v.rejectionReason}</div>
                  )}
                </div>
                {v.status !== 'approved' && (
                  <button
                    type="button"
                    onClick={() => handleDeletePending(v.id)}
                    aria-label="Delete draft vehicle"
                    className="p-2 text-neutral-400 hover:text-red-400 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
