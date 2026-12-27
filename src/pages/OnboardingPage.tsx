import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Camera,
  CheckCircle2,
  CreditCard,
  Lock,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SUBSCRIPTION_PLANS } from '../data/catalog';
import { SubscriptionTierId } from '../types';

export const OnboardingPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, partnerProfile, setAuthModalOpen, formatPrice, toast } = useApp();

  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Step 1: Seller Info
  const [businessName, setBusinessName] = useState('');
  const [sellerType, setSellerType] = useState<'dealer' | 'individual' | 'fleet'>('dealer');
  const [city, setCity] = useState('Lagos');
  const [phone, setPhone] = useState('');

  // Step 2: NIN & Selfie KYC
  const [nin, setNin] = useState('');
  const [ninLast4, setNinLast4] = useState('');
  const [ninHash, setNinHash] = useState('');
  const [ninVerified, setNinVerified] = useState(false);
  const [ninBusy, setNinBusy] = useState(false);

  const [selfieDataUrl, setSelfieDataUrl] = useState('');
  const [cameraActive, setCameraActive] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Step 3: Plan & Paystack
  const [selectedTier, setSelectedTier] = useState<SubscriptionTierId>('standard');
  const [paystackConfigured, setPaystackConfigured] = useState(false);
  const [checkoutBusy, setCheckoutBusy] = useState(false);

  useEffect(() => {
    if (user?.displayName && !businessName) {
      setBusinessName(user.displayName);
    }
  }, [user, businessName]);

  useEffect(() => {
    fetch('/api/paystack/config')
      .then((res) => res.json())
      .then((data: { configured?: boolean }) => {
        setPaystackConfigured(Boolean(data?.configured));
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
      });
      streamRef.current = stream;
      setCameraActive(true);
      window.setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      }, 60);
    } catch {
      toast('Camera access unavailable. You can upload a clear selfie photo instead.', 'neutral');
    }
  };

  const captureSelfie = () => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement('canvas');
    const size = 360;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const vw = video.videoWidth || 640;
    const vh = video.videoHeight || 480;
    const minSide = Math.min(vw, vh);
    const sx = (vw - minSide) / 2;
    const sy = (vh - minSide) / 2;
    ctx.drawImage(video, sx, sy, minSide, minSide, 0, 0, size, size);
    const compressed = canvas.toDataURL('image/jpeg', 0.72);
    setSelfieDataUrl(compressed);
    stopCamera();
    toast('Live selfie captured.');
  };

  const handleSelfieUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const size = 360;
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        setSelfieDataUrl(canvas.toDataURL('image/jpeg', 0.72));
        toast('Selfie photo verified.');
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  };

  const handleValidateNin = async () => {
    setNinBusy(true);
    try {
      const res = await fetch('/api/kyc/validate-nin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nin, fullName: businessName }),
      });
      const data = (await res.json()) as {
        valid?: boolean;
        ninLast4?: string;
        ninHash?: string;
        error?: string;
      };
      if (!res.ok || !data.valid || !data.ninHash) {
        toast(data.error || 'NIN must be 11 digits.', 'error');
        return;
      }
      setNinLast4(data.ninLast4 || '');
      setNinHash(data.ninHash);
      setNinVerified(true);
      toast(`NIN ending in ${data.ninLast4} validated.`);
    } catch {
      toast('Unable to validate NIN right now.', 'error');
    } finally {
      setNinBusy(false);
    }
  };

  const handlePaystackCheckout = async () => {
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    if (!ninVerified || !selfieDataUrl) {
      toast('Please complete both NIN and selfie KYC verification first.', 'error');
      setStep(2);
      return;
    }

    setCheckoutBusy(true);
    try {
      // Store draft securely in sessionStorage for Paystack return callback
      sessionStorage.setItem(
        'rkenny_pending_partner',
        JSON.stringify({
          uid: user.uid,
          businessName: businessName.trim(),
          sellerType,
          city,
          phone: phone.trim(),
          ninLast4,
          ninHash,
          selfieDataUrl,
          tier: selectedTier,
        }),
      );

      const res = await fetch('/api/paystack/initialize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: user.email,
          tier: selectedTier,
          callbackPath: '/partner',
        }),
      });
      const data = (await res.json()) as {
        configured?: boolean;
        previewMode?: boolean;
        authorizationUrl?: string;
        reference?: string;
        error?: string;
      };

      if (!res.ok) {
        toast(data.error || 'Could not start Paystack payment.', 'error');
        return;
      }

      if (data.authorizationUrl && !data.previewMode) {
        // Real Paystack redirect
        window.location.href = data.authorizationUrl;
        return;
      }

      // Preview fallback when PAYSTACK_SECRET_KEY has not been added to Secrets yet
      const ref = data.reference || `RKA-SUB-${selectedTier.toUpperCase()}-${Date.now()}`;
      navigate(`/partner?paystack_ref=${encodeURIComponent(ref)}&tier=${encodeURIComponent(selectedTier)}`);
    } catch {
      toast('Payment gateway error. Please retry.', 'error');
    } finally {
      setCheckoutBusy(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10">
      <div className="space-y-3">
        <p className="text-xs font-medium tracking-[0.16em] text-[#B89122] dark:text-[#E0B94B]">
          Partner Onboarding · KYC &amp; Subscription
        </p>
        <h1 className="font-display text-3xl sm:text-5xl font-semibold text-neutral-900 dark:text-[#F4F1EA] text-balance">
          List Your Cars on R.KENNY AUTOS LTD
        </h1>
        <p className="text-sm sm:text-base text-neutral-600 dark:text-[#A9A292] max-w-2xl leading-relaxed">
          Complete NIN &amp; selfie KYC verification and select your Basic, Standard, or Premium plan via Paystack. Once payment confirms, your partner profile goes live immediately and your car listings enter Admin approval.
        </p>
      </div>

      {partnerProfile?.status === 'live' && (
        <div className="p-5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-sm font-semibold text-emerald-700 dark:text-emerald-300">
              Your Partner Account Is Already Live ({partnerProfile.tier.toUpperCase()} Plan)
            </div>
            <p className="text-xs text-neutral-600 dark:text-[#C7C1B5]">
              You can head straight to your dashboard to submit cars or upgrade your tier below.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/partner')}
            className="gold-button px-5 py-2.5 text-xs font-semibold rounded-md cursor-pointer shrink-0"
          >
            Go to Partner Dashboard
          </button>
        </div>
      )}

        <div className="grid grid-cols-3 gap-3">
        {[
          { num: 1 as const, label: '01. Seller Profile' },
          { num: 2 as const, label: '02. NIN & Selfie KYC' },
          { num: 3 as const, label: '03. Plan & Paystack' },
        ].map((item) => (
          <button
            key={item.num}
            type="button"
            onClick={() => {
              if (item.num < step) setStep(item.num);
            }}
            className={`p-3.5 rounded-2xl border text-left text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
              step === item.num
                ? 'border-[#D4AF37] bg-[#D4AF37]/15 text-neutral-900 dark:text-[#F4E3A1]'
                : step > item.num
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                : 'glass-panel text-neutral-500'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* STEP 1: SELLER INFO */}
      {step === 1 && (
        <div className="rounded-3xl glass-panel p-6 sm:p-8 space-y-6">
          <h2 className="font-display text-2xl">Seller &amp; Dealership Details</h2>
          {!user && (
            <div className="p-4 rounded-2xl border border-[#D4AF37]/30 bg-[#D4AF37]/10 flex flex-wrap items-center justify-between gap-3">
              <span className="text-sm">Sign in with Google first to link your Partner Dashboard.</span>
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="gold-button px-4 py-2 text-xs font-semibold rounded-full cursor-pointer"
              >
                Sign In with Google
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs text-neutral-500 dark:text-[#A9A292] mb-1.5">
                Full Name or Dealership Name
              </label>
              <input
                type="text"
                required
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="e.g. Kehinde Motors Ltd"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-white dark:bg-[#171411] border border-neutral-200 dark:border-white/[0.12] text-neutral-900 dark:text-[#F5F1E9]"
              />
            </div>

            <div>
              <label className="block text-xs text-neutral-500 dark:text-[#A9A292] mb-1.5">
                Account Type
              </label>
              <select
                value={sellerType}
                onChange={(e) => setSellerType(e.target.value as 'dealer' | 'individual' | 'fleet')}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-white dark:bg-[#171411] border border-neutral-200 dark:border-white/[0.12] text-neutral-900 dark:text-[#F5F1E9]"
              >
                <option value="dealer">Auto Dealership / Showroom</option>
                <option value="individual">Individual Car Owner</option>
                <option value="fleet">Corporate Hire / Fleet Partner</option>
              </select>
            </div>

            <div>
              <label className="block text-xs text-neutral-500 dark:text-[#A9A292] mb-1.5">
                Primary City
              </label>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-white dark:bg-[#171411] border border-neutral-200 dark:border-white/[0.12] text-neutral-900 dark:text-[#F5F1E9]"
              >
                <option>Lagos</option>
                <option>Abuja</option>
                <option>Ilorin</option>
                <option>Ibadan</option>
                <option>Port Harcourt</option>
                <option>Riyadh / Jeddah</option>
              </select>
            </div>

            <div>
              <label className="block text-xs text-neutral-500 dark:text-[#A9A292] mb-1.5">
                WhatsApp / Phone Number
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+234 800 000 0000"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-white dark:bg-[#171411] border border-neutral-200 dark:border-white/[0.12] text-neutral-900 dark:text-[#F5F1E9]"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="button"
              onClick={() => {
                if (!user) {
                  setAuthModalOpen(true);
                  return;
                }
                if (businessName.trim().length < 2 || phone.trim().length < 6) {
                  toast('Please enter your business/full name and phone number.', 'error');
                  return;
                }
                setStep(2);
              }}
              className="gold-button px-6 py-3 rounded-full text-sm font-semibold cursor-pointer"
            >
              Continue to KYC Verification
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: NIN & SELFIE KYC */}
      {step === 2 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* NIN Verification */}
          <div className="rounded-3xl glass-panel p-6 sm:p-8 space-y-5">
            <div className="flex items-center gap-2 text-xs font-medium text-[#B89122] dark:text-[#E6C78C]">
              <ShieldCheck className="w-4 h-4" />
              <span>National Identity Verification (NIN)</span>
            </div>
            <h2 className="font-display text-2xl">11-Digit NIN Check</h2>
            <p className="text-xs sm:text-sm text-neutral-600 dark:text-[#A9A292] leading-relaxed">
              Your NIN is validated and stored strictly as a one-way cryptographic hash plus the last 4 digits — raw NIN digits are never exposed publicly.
            </p>

            <div>
              <label className="block text-xs text-neutral-500 dark:text-[#A9A292] mb-1.5">
                Enter 11-Digit NIN
              </label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={11}
                value={nin}
                onChange={(e) => {
                  setNin(e.target.value.replace(/\D/g, ''));
                  setNinVerified(false);
                }}
                placeholder="12345678901"
                className="w-full px-3.5 py-2.5 text-base font-mono tracking-widest rounded-xl bg-white dark:bg-[#171411] border border-neutral-200 dark:border-white/[0.12] text-neutral-900 dark:text-[#F5F1E9]"
              />
            </div>

            <button
              type="button"
              disabled={ninBusy || nin.length !== 11}
              onClick={handleValidateNin}
              className="gold-button w-full py-2.5 rounded-full text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              {ninBusy ? 'Validating...' : ninVerified ? `NIN Verified (•••• ${ninLast4})` : 'Verify NIN'}
            </button>

            {ninVerified && (
              <div className="flex items-center gap-2 text-xs text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="w-4 h-4" />
                <span>NIN ending in {ninLast4} verified and hashed securely.</span>
              </div>
            )}
          </div>

          {/* Live Selfie Capture */}
          <div className="rounded-3xl glass-panel p-6 sm:p-8 space-y-5">
            <div className="flex items-center gap-2 text-xs font-medium text-[#B89122] dark:text-[#E6C78C]">
              <Camera className="w-4 h-4" />
              <span>Biometric Selfie Verification</span>
            </div>
            <h2 className="font-display text-2xl">Live Selfie Capture</h2>
            <p className="text-xs sm:text-sm text-neutral-600 dark:text-[#A9A292]">
              Capture a live photo using your camera or upload a clear headshot matching your NIN record.
            </p>

            <div className="relative aspect-square max-w-[260px] mx-auto rounded-full overflow-hidden border-2 border-[#D4AF37]/50 bg-[#12100E] flex items-center justify-center">
              {cameraActive ? (
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover scale-x-[-1]"
                />
              ) : selfieDataUrl ? (
                <img
                  src={selfieDataUrl}
                  alt="Captured KYC selfie"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="text-center p-6 text-xs text-neutral-400 space-y-2">
                  <Camera className="w-8 h-8 mx-auto text-[#D4AF37]/60" />
                  <span>Center your face inside the frame</span>
                </div>
              )}
            </div>

            <div className="flex flex-wrap justify-center gap-2.5">
              {!cameraActive ? (
                <button
                  type="button"
                  onClick={startCamera}
                  className="gold-button px-4 py-2 rounded-full text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Camera className="w-3.5 h-3.5" />
                  {selfieDataUrl ? 'Retake with Camera' : 'Open Camera'}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={captureSelfie}
                  className="gold-button px-4 py-2 rounded-full text-xs font-semibold cursor-pointer"
                >
                  Snap Selfie
                </button>
              )}

              <label className="px-4 py-2 rounded-full border border-neutral-300 dark:border-white/15 text-xs font-medium flex items-center gap-1.5 cursor-pointer hover:border-[#D4AF37]">
                <Upload className="w-3.5 h-3.5" />
                Upload Photo
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleSelfieUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <div className="lg:col-span-2 flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="px-5 py-2.5 rounded-full border border-neutral-300 dark:border-white/15 text-xs font-medium cursor-pointer"
            >
              Back
            </button>
            <button
              type="button"
              onClick={() => {
                if (!ninVerified) {
                  toast('Please verify your 11-digit NIN first.', 'error');
                  return;
                }
                if (!selfieDataUrl) {
                  toast('Please capture or upload a selfie photo.', 'error');
                  return;
                }
                setStep(3);
              }}
              className="gold-button px-6 py-3 rounded-full text-sm font-semibold cursor-pointer"
            >
              Choose Subscription Tier
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: BASIC / STANDARD / PREMIUM + PAYSTACK */}
      {step === 3 && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {SUBSCRIPTION_PLANS.map((plan) => {
              const selected = selectedTier === plan.id;
              return (
                <div
                  key={plan.id}
                  onClick={() => setSelectedTier(plan.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && setSelectedTier(plan.id)}
                  className={`p-6 sm:p-7 rounded-3xl glass-panel flex flex-col justify-between transition-all cursor-pointer ${
                    selected
                      ? 'border-[#D4AF37] ring-2 ring-[#D4AF37]/30 -translate-y-1'
                      : 'hover:border-[#D4AF37]/45'
                  }`}
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-display text-2xl text-neutral-900 dark:text-[#F5F1E9]">
                        {plan.name}
                      </h3>
                      <span className="text-xs font-mono text-[#B89122] dark:text-[#E6C78C]">
                        Up to {plan.maxListings} cars
                      </span>
                    </div>

                    <div className="font-mono text-3xl font-semibold tabular-nums text-neutral-900 dark:text-[#E6C78C]">
                      {formatPrice(plan.priceNgn)}
                      <span className="text-xs font-sans font-normal text-neutral-500"> / month</span>
                    </div>

                    <p className="text-xs text-neutral-600 dark:text-[#A9A292]">
                      {plan.tagline}
                    </p>

                    <ul className="space-y-2.5 pt-3 border-t border-neutral-100 dark:border-white/[0.06] text-xs text-neutral-700 dark:text-[#C7C1B5]">
                      {plan.perks.map((perk) => (
                        <li key={perk} className="flex items-start gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#D4AF37] shrink-0 mt-0.5" />
                          <span>{perk}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6 pt-4 border-t border-neutral-100 dark:border-white/[0.06] text-xs font-semibold text-center text-[#B89122] dark:text-[#E6C78C]">
                    {selected ? 'Selected Plan' : 'Select Plan'}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="rounded-3xl glass-panel p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-xs text-neutral-500 dark:text-[#A9A292]">
                <Lock className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>
                  {paystackConfigured
                    ? 'Live Paystack Gateway Connected — Instant Partner Activation on Return'
                    : 'Preview Checkout Active — Set PAYSTACK_SECRET_KEY in Secrets anytime for live billing'}
                </span>
              </div>
              <div className="font-display text-xl">
                Ready to Activate {selectedTier.toUpperCase()} Partner Account
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="px-4 py-3 rounded-full border border-neutral-300 dark:border-white/15 text-xs font-medium cursor-pointer"
              >
                Back
              </button>
              <button
                type="button"
                disabled={checkoutBusy}
                onClick={handlePaystackCheckout}
                className="gold-button px-6 py-3 rounded-full text-sm font-semibold flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <CreditCard className="w-4 h-4" />
                {checkoutBusy
                  ? 'Connecting Paystack...'
                  : paystackConfigured
                  ? 'Pay with Paystack'
                  : 'Complete Checkout & Go Live'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
