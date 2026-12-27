import React, { useEffect, useState } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { PackageSearch, Plane, Ship, Truck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { db } from '../services/firebase';
import {
  CORRIDOR_SERVICES,
  SEEDED_TRACKING_SNAPSHOTS,
} from '../data/catalog';
import {
  LogisticsCorridor,
  PublicTrackingSnapshot,
  ShippingMode,
} from '../types';
import { CorridorMap } from '../components/CorridorMap';

export const LogisticsPage: React.FC = () => {
  const { formatPrice, submitShipment, toast } = useApp();

  const [corridor, setCorridor] = useState<LogisticsCorridor>('SA_TO_NG');
  const [mode, setMode] = useState<ShippingMode>('sea_roro');
  const [cargoType, setCargoType] = useState('Vehicle / SUV');
  const [origin, setOrigin] = useState('Jeddah Islamic Port, Saudi Arabia');
  const [destination, setDestination] = useState('Tin Can Island Port, Lagos');
  const [weightKg, setWeightKg] = useState(1850);
  const [quote, setQuote] = useState({
    subtotalNgn: 2650000,
    clearanceFeeNgn: 318000,
    totalNgn: 2968000,
    etaDays: '28–40 days',
    customsNote: 'Roll-on/Roll-off vehicle vessel berth (Jeddah Islamic Port ↔ Apapa/Tin Can).',
  });
  const [bookingBusy, setBookingBusy] = useState(false);
  const [lastTrackingCode, setLastTrackingCode] = useState('');

  // Tracker state
  const [trackInput, setTrackInput] = useState('RK-SA-2026-841');
  const [trackResult, setTrackResult] = useState<PublicTrackingSnapshot | null>(
    SEEDED_TRACKING_SNAPSHOTS['RK-SA-2026-841'],
  );
  const [trackBusy, setTrackBusy] = useState(false);

  const handleCorridorChange = (next: LogisticsCorridor) => {
    setCorridor(next);
    if (next === 'SA_TO_NG') {
      setOrigin('Jeddah Islamic Port, Saudi Arabia');
      setDestination('Tin Can Island Port, Lagos');
      setMode('sea_roro');
      setCargoType('Vehicle / SUV');
    } else if (next === 'NG_TO_SA') {
      setOrigin('MMIA Cargo Village, Lagos');
      setDestination('King Khalid Intl Cargo, Riyadh');
      setMode('air');
      setCargoType('Commercial Export Goods');
    } else {
      setOrigin('Lagos Ikeja Dispatch Hub');
      setDestination('Abuja Central Hub');
      setMode('road_dispatch');
      setCargoType('Parcels & Spare Parts');
    }
  };

  useEffect(() => {
    fetch('/api/quotes/freight', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ corridor, mode, weightKg }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (typeof data?.totalNgn === 'number') {
          setQuote({
            subtotalNgn: data.subtotalNgn,
            clearanceFeeNgn: data.clearanceFeeNgn,
            totalNgn: data.totalNgn,
            etaDays: data.etaDays,
            customsNote: data.customsNote,
          });
        }
      })
      .catch(() => {
        // Keep last valid quote offline
      });
  }, [corridor, mode, weightKg]);

  const handleBookShipment = async (e: React.FormEvent) => {
    e.preventDefault();
    setBookingBusy(true);
    try {
      const code = await submitShipment({
        corridor,
        mode,
        cargoType,
        origin,
        destination,
        weightKg,
        quotedNgn: quote.totalNgn,
      });
      if (code) {
        setLastTrackingCode(code);
        setTrackInput(code);
      }
    } finally {
      setBookingBusy(false);
    }
  };

  const handleTrackLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = trackInput.trim().toUpperCase();
    if (!cleaned) return;
    setTrackBusy(true);
    try {
      const snap = await getDoc(doc(db, 'trackingEvents', cleaned));
      if (snap.exists()) {
        const d = snap.data();
        setTrackResult({
          trackingCode: String(d.trackingCode || cleaned),
          corridor: (d.corridor as LogisticsCorridor) || 'SA_TO_NG',
          mode: (d.mode as ShippingMode) || 'air',
          origin: String(d.origin || ''),
          destination: String(d.destination || ''),
          status: (d.status as PublicTrackingSnapshot['status']) || 'booked',
          etaLabel: String(d.etaLabel || 'In Progress'),
          lastLocation: String(d.lastLocation || ''),
        });
      } else if (SEEDED_TRACKING_SNAPSHOTS[cleaned]) {
        setTrackResult(SEEDED_TRACKING_SNAPSHOTS[cleaned]);
      } else {
        setTrackResult(null);
        toast(`No waybill found for ${cleaned}.`, 'neutral');
      }
    } catch {
      if (SEEDED_TRACKING_SNAPSHOTS[cleaned]) {
        setTrackResult(SEEDED_TRACKING_SNAPSHOTS[cleaned]);
      } else {
        setTrackResult(null);
        toast('Unable to look up tracking number right now.', 'error');
      }
    } finally {
      setTrackBusy(false);
    }
  };

  const statusSteps: { id: PublicTrackingSnapshot['status']; label: string }[] = [
    { id: 'booked', label: 'Booked' },
    { id: 'pickup_scheduled', label: 'Pickup' },
    { id: 'customs_clearance', label: 'Customs' },
    { id: 'in_transit', label: 'In Transit' },
    { id: 'arrived_hub', label: 'Arrived Hub' },
    { id: 'delivered', label: 'Delivered' },
  ];

  const activeStepIdx = trackResult
    ? Math.max(0, statusSteps.findIndex((s) => s.id === trackResult.status))
    : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-14">
      {/* Header & Corridor Switcher */}
      <div className="space-y-4">
        <p className="text-xs font-medium tracking-[0.16em] text-[#B89122] dark:text-[#E0B94B]">
          Nationwide Nigeria &amp; Saudi Arabia Corridor
        </p>
        <h1 className="font-display text-3xl sm:text-5xl font-semibold text-neutral-900 dark:text-[#F4F1EA] text-balance">
          Logistics, Dispatch, Import &amp; Export
        </h1>
        <p className="text-sm sm:text-base text-neutral-600 dark:text-[#A9A292] max-w-2xl leading-relaxed">
          Move vehicles, spare parts, commercial merchandise, and everyday dispatch across all 36 Nigerian states and seamlessly between Nigeria and Saudi Arabia (Riyadh, Jeddah, Dammam).
        </p>

        <div className="pt-2 inline-flex flex-wrap gap-1.5 p-1.5 rounded-full glass-panel">
          {[
            { id: 'SA_TO_NG' as const, label: 'Import · Saudi → Nigeria' },
            { id: 'NG_TO_SA' as const, label: 'Export · Nigeria → Saudi' },
            { id: 'DOMESTIC_NG' as const, label: 'Nationwide Nigeria' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleCorridorChange(item.id)}
              className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-full transition-colors whitespace-nowrap cursor-pointer ${
                corridor === item.id
                  ? 'bg-[#D4AF37] text-[#0B0A09] font-semibold'
                  : 'text-neutral-700 dark:text-[#C7C1B5] hover:text-neutral-950 dark:hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Corridor Map + Freight Calculator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-6">
          <CorridorMap activeCorridor={corridor} />

          {/* Waybill Tracker */}
          <div className="rounded-2xl glass-panel p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-xl text-neutral-900 dark:text-[#F5F1E9]">
                Track Waybill / Container
              </h2>
              <div className="text-xs text-neutral-500 dark:text-[#9C978B] font-mono">
                Demo: RK-SA-2026-841 · RK-NG-2026-509
              </div>
            </div>

            <form onSubmit={handleTrackLookup} className="flex gap-2">
              <div className="relative flex-1 min-w-0">
                <PackageSearch className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={trackInput}
                  onChange={(e) => setTrackInput(e.target.value)}
                  placeholder="Enter tracking number (e.g. RK-SA-2026-841)"
                  className="w-full pl-10 pr-3 py-2.5 text-sm font-mono rounded-xl bg-white dark:bg-[#171411] border border-neutral-200 dark:border-white/[0.12] text-neutral-900 dark:text-[#F5F1E9] focus:outline-none focus:border-[#D4AF37]"
                />
              </div>
              <button
                type="submit"
                disabled={trackBusy}
                className="gold-button px-5 py-2.5 rounded-full text-xs font-semibold shrink-0 cursor-pointer disabled:opacity-50"
              >
                {trackBusy ? 'Checking...' : 'Track'}
              </button>
            </form>

            {trackResult && (
              <div className="pt-4 border-t border-neutral-200 dark:border-white/[0.08] space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                  <div>
                    <div className="font-mono font-semibold text-[#B89122] dark:text-[#E0B94B]">
                      {trackResult.trackingCode}
                    </div>
                    <div className="text-xs text-neutral-500 dark:text-[#A9A292] mt-0.5">
                      {trackResult.origin} → {trackResult.destination}
                    </div>
                  </div>
                  <div className="text-xs font-medium text-right">
                    <div>{trackResult.etaLabel}</div>
                    <div className="text-neutral-500 dark:text-[#9C978B]">
                      {trackResult.lastLocation}
                    </div>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-[11px]">
                  {statusSteps.map((step, idx) => {
                    const reached = idx <= activeStepIdx;
                    return (
                      <div key={step.id} className="space-y-1.5">
                        <div
                          className={`h-1.5 rounded-full ${
                            reached ? 'bg-[#D4AF37]' : 'bg-neutral-200 dark:bg-white/10'
                          }`}
                        />
                        <div
                          className={
                            reached
                              ? 'font-medium text-neutral-900 dark:text-[#F4E3A1]'
                              : 'text-neutral-400 dark:text-neutral-500'
                          }
                        >
                          {step.label}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Freight Quote & Booking Card */}
        <aside className="lg:col-span-5 rounded-3xl glass-panel p-6 sm:p-8 space-y-5 shadow-xl">
          <h2 className="font-display text-2xl text-neutral-900 dark:text-[#F5F1E9]">
            Freight Quote &amp; Booking
          </h2>

          <form onSubmit={handleBookShipment} className="space-y-4">
            <div>
              <label className="block text-xs text-neutral-500 dark:text-[#A9A292] mb-1.5">
                Shipping Mode
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(corridor === 'DOMESTIC_NG'
                  ? [
                      { id: 'road_dispatch' as const, label: 'Road Dispatch', icon: Truck },
                      { id: 'air' as const, label: 'Domestic Air', icon: Plane },
                    ]
                  : [
                      { id: 'sea_roro' as const, label: 'Vehicle RoRo', icon: Ship },
                      { id: 'sea_container' as const, label: 'Sea Container', icon: Ship },
                      { id: 'air' as const, label: 'Air Freight', icon: Plane },
                    ]
                ).map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setMode(id)}
                    className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-xs font-medium cursor-pointer transition-colors ${
                      mode === id
                        ? 'border-[#D4AF37] bg-[#D4AF37]/15 text-neutral-900 dark:text-[#F4E3A1]'
                        : 'border-neutral-200 dark:border-white/10 text-neutral-600 dark:text-[#B5AFA2]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs text-neutral-500 dark:text-[#A9A292] mb-1">
                Goods / Cargo Description
              </label>
              <input
                type="text"
                required
                value={cargoType}
                onChange={(e) => setCargoType(e.target.value)}
                className="w-full px-3 py-2.5 text-sm rounded-xl bg-white dark:bg-[#171411] border border-neutral-200 dark:border-white/[0.12] text-neutral-900 dark:text-[#F5F1E9]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-neutral-500 dark:text-[#A9A292] mb-1">
                  Origin Hub
                </label>
                <input
                  type="text"
                  required
                  value={origin}
                  onChange={(e) => setOrigin(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl bg-white dark:bg-[#171411] border border-neutral-200 dark:border-white/[0.12] text-neutral-900 dark:text-[#F5F1E9]"
                />
              </div>
              <div>
                <label className="block text-xs text-neutral-500 dark:text-[#A9A292] mb-1">
                  Destination Hub
                </label>
                <input
                  type="text"
                  required
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl bg-white dark:bg-[#171411] border border-neutral-200 dark:border-white/[0.12] text-neutral-900 dark:text-[#F5F1E9]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-neutral-500 dark:text-[#A9A292] mb-1">
                Estimated Weight (kg)
              </label>
              <input
                type="number"
                min={1}
                max={100000}
                value={weightKg}
                onChange={(e) => setWeightKg(Math.max(1, Number(e.target.value) || 1))}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-xl bg-white dark:bg-[#171411] border border-neutral-200 dark:border-white/[0.12] text-neutral-900 dark:text-[#F5F1E9]"
              />
            </div>

            <div className="pt-4 border-t border-neutral-200 dark:border-white/10 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-neutral-500 dark:text-[#9C978B]">Freight Base</span>
                <span className="font-mono tabular-nums">{formatPrice(quote.subtotalNgn)}</span>
              </div>
              {quote.clearanceFeeNgn > 0 && (
                <div className="flex justify-between">
                  <span className="text-neutral-500 dark:text-[#9C978B]">Docs &amp; Clearance Est.</span>
                  <span className="font-mono tabular-nums">{formatPrice(quote.clearanceFeeNgn)}</span>
                </div>
              )}
              <div className="flex justify-between pt-2 border-t border-neutral-200 dark:border-white/10 font-semibold">
                <span>Estimated Total</span>
                <span className="font-mono tabular-nums text-[#B89122] dark:text-[#E6C78C]">
                  {formatPrice(quote.totalNgn)}
                </span>
              </div>
              <p className="text-xs text-neutral-500 dark:text-[#9C978B] pt-1">
                Transit: {quote.etaDays}. {quote.customsNote}
              </p>
            </div>

            <button
              type="submit"
              disabled={bookingBusy}
              className="gold-button w-full py-3 rounded-full text-sm font-semibold cursor-pointer disabled:opacity-50"
            >
              {bookingBusy ? 'Creating Waybill...' : 'Book Shipment & Generate Waybill'}
            </button>

            {lastTrackingCode && (
              <div className="text-xs text-emerald-600 dark:text-emerald-400 font-mono text-center">
                Waybill Created: {lastTrackingCode}
              </div>
            )}
          </form>
        </aside>
      </div>

      {/* Corridor Service Breakdown */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
        {CORRIDOR_SERVICES.map((item, idx) => (
          <div
            key={item.id}
            className="p-6 sm:p-7 rounded-2xl glass-panel space-y-2.5"
          >
            <div className="flex items-center justify-between text-xs text-[#B89122] dark:text-[#E6C78C] font-mono">
              <span>0{idx + 1}</span>
              <span>{item.direction}</span>
            </div>
            <h3 className="font-display text-xl text-neutral-900 dark:text-[#F5F1E9]">
              {item.title}
            </h3>
            <p className="text-sm text-neutral-600 dark:text-[#A9A292] leading-relaxed">
              {item.summary}
            </p>
          </div>
        ))}
      </section>
    </div>
  );
};
