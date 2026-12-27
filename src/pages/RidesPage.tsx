import React, { useEffect, useState } from 'react';
import { Clock, MapPin, Navigation, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { MEDIA, RIDE_ROUTE_PRESETS } from '../data/catalog';

type VehicleClass = 'executive_sedan' | 'luxury_suv' | 'vip_sprinter';

const CLASS_OPTIONS: { id: VehicleClass; name: string; seats: string; desc: string }[] = [
  { id: 'executive_sedan', name: 'Executive Sedan', seats: 'Up to 3', desc: 'Camry XSE / E-Class / S-Class tier' },
  { id: 'luxury_suv', name: 'Luxury SUV', seats: 'Up to 5', desc: 'Land Cruiser / GLE / Lexus RX' },
  { id: 'vip_sprinter', name: 'VIP Sprinter', seats: 'Up to 10', desc: 'Group airport & summit transfers' },
];

export const RidesPage: React.FC = () => {
  const { formatPrice, submitBooking } = useApp();
  const [regionFilter, setRegionFilter] = useState<'All' | 'Nigeria' | 'Saudi Arabia'>('All');
  const [selectedPresetId, setSelectedPresetId] = useState<string>(RIDE_ROUTE_PRESETS[0].id);
  const [origin, setOrigin] = useState(RIDE_ROUTE_PRESETS[0].origin);
  const [destination, setDestination] = useState(RIDE_ROUTE_PRESETS[0].destination);
  const [distanceKm, setDistanceKm] = useState(RIDE_ROUTE_PRESETS[0].distanceKm);
  const [vehicleClass, setVehicleClass] = useState<VehicleClass>('executive_sedan');
  const [rideDate, setRideDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [rideTime, setRideTime] = useState('09:00');
  const [estimate, setEstimate] = useState<{ totalNgn: number; estimatedMinutes: number }>({
    totalNgn: 38600,
    estimatedMinutes: 51,
  });
  const [busy, setBusy] = useState(false);

  const visiblePresets = RIDE_ROUTE_PRESETS.filter(
    (p) => regionFilter === 'All' || p.region === regionFilter,
  );

  const selectPreset = (presetId: string) => {
    const preset = RIDE_ROUTE_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setSelectedPresetId(preset.id);
    setOrigin(preset.origin);
    setDestination(preset.destination);
    setDistanceKm(preset.distanceKm);
  };

  useEffect(() => {
    fetch('/api/quotes/ride', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ distanceKm, vehicleClass }),
    })
      .then((res) => res.json())
      .then((data: { totalNgn?: number; estimatedMinutes?: number }) => {
        if (typeof data.totalNgn === 'number') {
          setEstimate({
            totalNgn: data.totalNgn,
            estimatedMinutes: data.estimatedMinutes || Math.round(distanceKm * 1.45 + 10),
          });
        }
      })
      .catch(() => {
        const rates = {
          executive_sedan: { base: 12000, perKm: 950 },
          luxury_suv: { base: 22000, perKm: 1450 },
          vip_sprinter: { base: 45000, perKm: 2100 },
        }[vehicleClass];
        setEstimate({
          totalNgn: Math.round(rates.base + distanceKm * rates.perKm),
          estimatedMinutes: Math.round(distanceKm * 1.45 + 10),
        });
      });
  }, [distanceKm, vehicleClass]);

  const handleBookRide = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const className = CLASS_OPTIONS.find((c) => c.id === vehicleClass)?.name || 'Executive Sedan';
      await submitBooking({
        kind: 'ride',
        itemTitle: `${className} · ${origin} → ${destination}`,
        pickupLocation: origin,
        dropoffLocation: destination,
        startDate: `${rideDate} ${rideTime}`,
        durationDays: 1,
        amountNgn: estimate.totalNgn,
        notes: `Est. distance ${distanceKm} km`,
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      {/* Hero Banner */}
      <section className="relative h-[340px] sm:h-[400px] overflow-hidden border-b border-neutral-200 dark:border-white/[0.08] bg-[#12100E]">
        <img
          src={MEDIA.chauffeurRides}
          alt="Professional chauffeur opening executive sedan door at dusk"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center opacity-75"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0D0B09] via-[#0D0B09]/55 to-transparent" />
        <div className="relative z-10 max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex flex-col justify-end pb-10 sm:pb-12">
          <p className="text-xs font-medium tracking-[0.16em] text-[#E6C78C] mb-2">
            R.KENNY AUTOS Rides &amp; Transfers
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#F5F1E9] max-w-2xl text-balance">
            Executive Chauffeur Rides Across Nigeria &amp; Saudi Arabia
          </h1>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Popular Route Presets */}
        <div className="lg:col-span-7 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-display text-2xl text-neutral-900 dark:text-[#F5F1E9]">
              Popular Transfer Routes
            </h2>
            <div className="inline-flex p-1 rounded-full glass-panel">
              {(['All', 'Nigeria', 'Saudi Arabia'] as const).map((region) => (
                <button
                  key={region}
                  type="button"
                  onClick={() => setRegionFilter(region)}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-full cursor-pointer ${
                    regionFilter === region
                      ? 'bg-[#D4AF37] text-[#0B0A09] font-semibold'
                      : 'text-neutral-600 dark:text-[#B5AFA2]'
                  }`}
                >
                  {region}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {visiblePresets.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => selectPreset(preset.id)}
                className={`text-left p-5 rounded-2xl glass-panel transition-all cursor-pointer ${
                  selectedPresetId === preset.id
                    ? 'border-[#D4AF37] ring-1 ring-[#D4AF37]/40'
                    : 'hover:border-[#D4AF37]/45'
                }`}
              >
                <div className="flex items-center justify-between text-xs text-neutral-500 dark:text-[#A9A292]">
                  <span>{preset.region}</span>
                  <span className="font-mono tabular-nums">{preset.distanceKm} km</span>
                </div>
                <div className="mt-2 font-semibold text-sm text-neutral-900 dark:text-[#F5F1E9]">
                  {preset.label}
                </div>
                <div className="mt-1.5 text-xs text-neutral-500 dark:text-[#9C978B] truncate">
                  {preset.origin} → {preset.destination}
                </div>
              </button>
            ))}
          </div>

          <div className="pt-4 grid grid-cols-1 sm:grid-cols-3 gap-5 border-t border-neutral-200 dark:border-white/10 text-sm">
            <div className="space-y-1">
              <ShieldCheck className="w-4 h-4 text-[#D4AF37]" />
              <div className="font-semibold">Vetted Chauffeurs</div>
              <p className="text-xs text-neutral-500 dark:text-[#9C978B]">
                Background-checked, uniformed drivers with airport meet-and-greet protocol.
              </p>
            </div>
            <div className="space-y-1">
              <Clock className="w-4 h-4 text-[#D4AF37]" />
              <div className="font-semibold">Flight Tracking</div>
              <p className="text-xs text-neutral-500 dark:text-[#9C978B]">
                Complimentary wait adjustment for delayed MMIA, Abuja, RUH &amp; JED arrivals.
              </p>
            </div>
            <div className="space-y-1">
              <Navigation className="w-4 h-4 text-[#D4AF37]" />
              <div className="font-semibold">Fixed Upfront Quotes</div>
              <p className="text-xs text-neutral-500 dark:text-[#9C978B]">
                Transparent distance-based pricing payable in NGN, USD, or SAR.
              </p>
            </div>
          </div>
        </div>

        {/* Ride Booking Calculator */}
        <aside className="lg:col-span-5 h-fit rounded-3xl glass-panel p-6 sm:p-8 space-y-6 shadow-xl">
          <h2 className="font-display text-2xl text-neutral-900 dark:text-[#F5F1E9]">
            Fare Estimator &amp; Dispatch
          </h2>

          <form onSubmit={handleBookRide} className="space-y-4">
            <div>
              <label className="block text-xs text-neutral-500 dark:text-[#A9A292] mb-1">
                Pickup Address / Airport
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-[#D4AF37] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={origin}
                  onChange={(e) => setOrigin(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 text-sm rounded-xl bg-white dark:bg-[#171411] border border-neutral-200 dark:border-white/[0.12] text-neutral-900 dark:text-[#F5F1E9]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-neutral-500 dark:text-[#A9A292] mb-1">
                Drop-off Destination
              </label>
              <div className="relative">
                <Navigation className="w-4 h-4 text-[#D4AF37] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 text-sm rounded-xl bg-white dark:bg-[#171411] border border-neutral-200 dark:border-white/[0.12] text-neutral-900 dark:text-[#F5F1E9]"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs text-neutral-500 dark:text-[#A9A292] mb-1">
                  Est. km
                </label>
                <input
                  type="number"
                  min={2}
                  max={1500}
                  value={distanceKm}
                  onChange={(e) => setDistanceKm(Math.max(2, Number(e.target.value) || 2))}
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-xl bg-white dark:bg-[#171411] border border-neutral-200 dark:border-white/[0.12] text-neutral-900 dark:text-[#F5F1E9]"
                />
              </div>
              <div>
                <label className="block text-xs text-neutral-500 dark:text-[#A9A292] mb-1">
                  Date
                </label>
                <input
                  type="date"
                  value={rideDate}
                  onChange={(e) => setRideDate(e.target.value)}
                  className="w-full px-2 py-2 text-xs rounded-xl bg-white dark:bg-[#171411] border border-neutral-200 dark:border-white/[0.12] text-neutral-900 dark:text-[#F5F1E9]"
                />
              </div>
              <div>
                <label className="block text-xs text-neutral-500 dark:text-[#A9A292] mb-1">
                  Time
                </label>
                <input
                  type="time"
                  value={rideTime}
                  onChange={(e) => setRideTime(e.target.value)}
                  className="w-full px-2 py-2 text-xs rounded-xl bg-white dark:bg-[#171411] border border-neutral-200 dark:border-white/[0.12] text-neutral-900 dark:text-[#F5F1E9]"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs text-neutral-500 dark:text-[#A9A292]">
                Vehicle Class
              </label>
              <div className="space-y-2">
                {CLASS_OPTIONS.map((cls) => (
                  <button
                    key={cls.id}
                    type="button"
                    onClick={() => setVehicleClass(cls.id)}
                    className={`w-full text-left p-3 rounded-xl border flex items-center justify-between transition-colors cursor-pointer ${
                      vehicleClass === cls.id
                        ? 'border-[#D4AF37] bg-[#D4AF37]/12'
                        : 'border-neutral-200 dark:border-white/10 hover:border-[#D4AF37]/40'
                    }`}
                  >
                    <div>
                      <div className="text-sm font-semibold">{cls.name}</div>
                      <div className="text-xs text-neutral-500 dark:text-[#9C978B]">
                        {cls.desc}
                      </div>
                    </div>
                    <span className="text-xs font-mono text-neutral-500 dark:text-[#A9A292] shrink-0">
                      {cls.seats}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-neutral-200 dark:border-white/10 flex items-end justify-between">
              <div>
                <div className="text-xs text-neutral-500 dark:text-[#9C978B]">
                  Est. Duration · ~{estimate.estimatedMinutes} min
                </div>
                <div className="text-sm font-medium mt-0.5">Guaranteed Fare Quote</div>
              </div>
              <div className="font-mono text-2xl font-semibold tabular-nums text-[#B89122] dark:text-[#E6C78C]">
                {formatPrice(estimate.totalNgn)}
              </div>
            </div>

            <button
              type="submit"
              disabled={busy}
              className="gold-button w-full py-3 rounded-full text-sm font-semibold cursor-pointer disabled:opacity-50"
            >
              {busy ? 'Dispatching...' : 'Confirm Ride Booking'}
            </button>
          </form>
        </aside>
      </div>
    </div>
  );
};
