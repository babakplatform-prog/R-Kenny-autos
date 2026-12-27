import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Heart,
  MessageCircle,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { buildWhatsAppLink } from '../data/catalog';

export const VehicleDetailPage: React.FC = () => {
  const { id } = useParams();
  const {
    vehicles,
    formatPrice,
    savedIds,
    toggleSaved,
    submitBooking,
    openChat,
  } = useApp();

  const vehicle = vehicles.find((v) => v.id === id);
  const [mode, setMode] = useState<'buy' | 'hire'>(
    vehicle?.serviceType === 'hire' ? 'hire' : 'buy',
  );
  const [days, setDays] = useState(3);
  const [startDate, setStartDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [busy, setBusy] = useState(false);

  if (!vehicle) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center space-y-4">
        <h1 className="font-display text-3xl">Vehicle Not Found</h1>
        <p className="text-sm text-neutral-500">
          This listing may have been sold or is awaiting admin approval.
        </p>
        <Link to="/dealership" className="gold-button inline-block px-5 py-2.5 text-sm font-semibold rounded-md">
          Back to Dealership
        </Link>
      </div>
    );
  }

  const isSaved = savedIds.includes(vehicle.id);
  const activeAmountNgn = mode === 'hire' ? vehicle.dailyHireNgn * days : vehicle.priceNgn;

  const handleReserve = async () => {
    setBusy(true);
    try {
      await submitBooking({
        kind: mode === 'hire' ? 'hire' : 'purchase',
        itemTitle: vehicle.title,
        pickupLocation: vehicle.city,
        startDate,
        durationDays: mode === 'hire' ? days : 1,
        amountNgn: activeAmountNgn,
        notes: mode === 'buy' ? 'Inspection & purchase reservation' : `${days}-day hire reservation`,
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
      <Link
        to="/dealership"
        className="inline-flex items-center gap-2 text-sm text-neutral-600 dark:text-[#A9A292] hover:text-[#D4AF37]"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Dealership
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-8">
          <div className="relative aspect-[16/10] rounded-2xl overflow-hidden bg-[#171411] border border-neutral-200 dark:border-white/15 shadow-lg">
            <img
              src={vehicle.imageUrl}
              alt={vehicle.title}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="space-y-4">
            <div className="text-xs text-neutral-500 dark:text-[#A9A292]">
              {vehicle.condition} · {vehicle.city} · {vehicle.year} ·{' '}
              {vehicle.mileageKm.toLocaleString()} km · Listed by {vehicle.sellerName || 'R.KENNY AUTOS'}
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-neutral-900 dark:text-[#F4F1EA]">
              {vehicle.title}
            </h1>
            <p className="text-sm sm:text-base text-neutral-600 dark:text-[#C7C1B5] leading-relaxed">
              {vehicle.description}
            </p>
          </div>

          {/* Full Technical & Property Breakdown */}
          <div className="border-t border-neutral-200 dark:border-white/10 pt-6">
            <h2 className="font-display text-xl mb-4">Technical &amp; Property Specifications</h2>
            <dl className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-4 text-sm">
              {[
                ['Make', vehicle.make],
                ['Model', vehicle.model],
                ['Model Year', String(vehicle.year)],
                ['Condition', vehicle.condition],
                ['Mileage', `${vehicle.mileageKm.toLocaleString()} km`],
                ['Engine', vehicle.engine],
                ['Transmission', vehicle.transmission],
                ['Drivetrain', vehicle.drivetrain],
                ['Fuel Type', vehicle.fuel],
                ['Exterior Finish', vehicle.color],
                ['Seating Capacity', `${vehicle.seats} Seats`],
                ['Location Hub', vehicle.city],
              ].map(([label, val]) => (
                <div key={label} className="pb-3 border-b border-neutral-100 dark:border-white/[0.06]">
                  <dt className="text-xs text-neutral-500 dark:text-[#9C978B]">{label}</dt>
                  <dd className="font-medium mt-0.5">{val}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Detailed Property Sections: Interior, Safety, Inspection */}
          <div className="border-t border-neutral-200 dark:border-white/10 pt-6 grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
            <div className="space-y-2">
              <h3 className="font-semibold text-neutral-900 dark:text-[#E0B94B]">
                Interior &amp; Cabin
              </h3>
              <p className="text-neutral-600 dark:text-[#B5AFA2] leading-relaxed text-xs sm:text-sm">
                {vehicle.interiorSummary}
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="font-semibold text-neutral-900 dark:text-[#E0B94B]">
                Safety &amp; Driver Assist
              </h3>
              <p className="text-neutral-600 dark:text-[#B5AFA2] leading-relaxed text-xs sm:text-sm">
                {vehicle.safetySummary}
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="font-semibold text-neutral-900 dark:text-[#E0B94B]">
                Inspection &amp; Provenance
              </h3>
              <p className="text-neutral-600 dark:text-[#B5AFA2] leading-relaxed text-xs sm:text-sm">
                {vehicle.inspectionSummary}
              </p>
            </div>
          </div>

          {/* Key Features */}
          {vehicle.features && vehicle.features.length > 0 && (
            <div className="border-t border-neutral-200 dark:border-white/10 pt-6 space-y-3">
              <h2 className="font-display text-xl">Installed Equipment &amp; Features</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm text-neutral-700 dark:text-[#C7C1B5]">
                {vehicle.features.map((feat) => (
                  <div key={feat} className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#D4AF37] shrink-0" />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Verification Checklist */}
          <div className="border-t border-neutral-200 dark:border-white/10 pt-6 space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-neutral-900 dark:text-[#F4F1EA]">
              <ShieldCheck className="w-4 h-4 text-[#D4AF37]" />
              <span>R.KENNY AUTOS Verification Scorecard</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm text-neutral-600 dark:text-[#C7C1B5]">
              {vehicle.verifiedDocs.map((docLabel) => (
                <div key={docLabel} className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>{docLabel}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sticky Purchase / Hire Module */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24 rounded-3xl glass-panel p-6 sm:p-8 space-y-6 shadow-xl">
          {vehicle.serviceType === 'both' && (
            <div className="grid grid-cols-2 gap-1 p-1 rounded-full bg-neutral-100 dark:bg-white/[0.06]">
              <button
                type="button"
                onClick={() => setMode('buy')}
                className={`py-2 text-xs font-semibold rounded-full cursor-pointer ${
                  mode === 'buy' ? 'bg-[#D4AF37] text-[#0B0A09]' : 'text-neutral-600 dark:text-[#B5AFA2]'
                }`}
              >
                Buy / Swap
              </button>
              <button
                type="button"
                onClick={() => setMode('hire')}
                className={`py-2 text-xs font-semibold rounded-full cursor-pointer ${
                  mode === 'hire' ? 'bg-[#D4AF37] text-[#0B0A09]' : 'text-neutral-600 dark:text-[#B5AFA2]'
                }`}
              >
                Car Hire
              </button>
            </div>
          )}

          <div>
            <div className="text-xs text-neutral-500 dark:text-[#9C978B]">
              {mode === 'hire' ? 'Hire Rate Estimate' : 'Asking Price'}
            </div>
            <div className="font-mono text-3xl font-semibold tabular-nums text-neutral-900 dark:text-[#E6C78C] mt-1">
              {formatPrice(activeAmountNgn)}
            </div>
            {mode === 'hire' && (
              <div className="text-xs text-neutral-500 dark:text-[#9C978B] mt-1 font-mono tabular-nums">
                {formatPrice(vehicle.dailyHireNgn)} × {days} day{days > 1 ? 's' : ''}
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-neutral-500 dark:text-[#A9A292] mb-1">
                Preferred Date
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-xl bg-white dark:bg-[#171411] border border-neutral-200 dark:border-white/[0.12] text-neutral-900 dark:text-[#F5F1E9]"
              />
            </div>
            {mode === 'hire' ? (
              <div>
                <label className="block text-xs text-neutral-500 dark:text-[#A9A292] mb-1">
                  Days
                </label>
                <input
                  type="number"
                  min={1}
                  max={60}
                  value={days}
                  onChange={(e) => setDays(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-xl bg-white dark:bg-[#171411] border border-neutral-200 dark:border-white/[0.12] text-neutral-900 dark:text-[#F5F1E9]"
                />
              </div>
            ) : (
              <div className="flex items-end">
                <Link
                  to="/dealership"
                  className="w-full py-2.5 px-3 text-center text-xs font-medium rounded-xl border border-neutral-300 dark:border-white/15 hover:border-[#D4AF37]"
                >
                  Trade-In Swap
                </Link>
              </div>
            )}
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              disabled={busy}
              onClick={handleReserve}
              className="gold-button w-full py-3 rounded-full text-sm font-semibold cursor-pointer disabled:opacity-50"
            >
              {busy
                ? 'Creating Reservation...'
                : mode === 'hire'
                ? 'Reserve Car Hire'
                : 'Book Inspection & Hold Vehicle'}
            </button>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => openChat(vehicle.title)}
                className="py-2.5 px-3 rounded-full border border-neutral-300 dark:border-white/15 text-xs font-medium hover:border-[#D4AF37] cursor-pointer"
              >
                Message Desk
              </button>
              <button
                type="button"
                onClick={() => toggleSaved(vehicle.id)}
                className="py-2.5 px-3 rounded-full border border-neutral-300 dark:border-white/15 text-xs font-medium flex items-center justify-center gap-1.5 hover:border-[#D4AF37] cursor-pointer"
              >
                <Heart className={`w-3.5 h-3.5 ${isSaved ? 'fill-[#D4AF37] text-[#D4AF37]' : ''}`} />
                {isSaved ? 'Saved' : 'Save'}
              </button>
            </div>

            <a
              href={buildWhatsAppLink(
                `Hello R.KENNY AUTOS LTD, I am interested in the ${vehicle.title} (${formatPrice(
                  activeAmountNgn,
                )}) for ${mode === 'hire' ? `${days}-day hire` : 'purchase/swap'}.`,
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-2.5 px-4 rounded-full border border-emerald-600/40 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-600/10 text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              WhatsApp Seller Desk
            </a>
          </div>
        </aside>
      </div>
    </div>
  );
};
