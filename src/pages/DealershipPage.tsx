import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowLeftRight, CheckCircle2, Search, ShieldCheck, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  CHAUFFEUR_TIERS,
  SWAP_BASE_VALUES_NGN,
} from '../data/catalog';
import { VehicleCard } from '../components/VehicleCard';

type DealershipTab = 'sales' | 'hire' | 'driving';

export const DealershipPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = (searchParams.get('tab') as DealershipTab) || 'sales';
  const [activeTab, setActiveTab] = useState<DealershipTab>(
    ['sales', 'hire', 'driving'].includes(initialTab) ? initialTab : 'sales',
  );

  const {
    vehicles,
    formatPrice,
    compareIds,
    toggleCompare,
    submitSwapRequest,
    submitBooking,
    openChat,
  } = useApp();

  // Filter state
  const [queryText, setQueryText] = useState('');
  const [conditionFilter, setConditionFilter] = useState<string>('All');
  const [cityFilter, setCityFilter] = useState<string>('All');

  // Swap / Sell Form state
  const [swapMode, setSwapMode] = useState<'swap' | 'sell'>('swap');
  const [currentModelKey, setCurrentModelKey] = useState<string>('Toyota Camry');
  const [customVehicleText, setCustomVehicleText] = useState('');
  const [currentYear, setCurrentYear] = useState(2019);
  const [mileageKm, setMileageKm] = useState(68000);
  const [vehicleCondition, setVehicleCondition] = useState('Clean Nigerian Used');
  const [targetVehicleId, setTargetVehicleId] = useState(vehicles[0]?.id || '');
  const [swapCity, setSwapCity] = useState('Lagos');
  const [swapPhone, setSwapPhone] = useState('');
  const [swapBusy, setSwapBusy] = useState(false);

  // Car Hire Booking state
  const [hireVehicleId, setHireVehicleId] = useState(vehicles[0]?.id || '');
  const [hireDays, setHireDays] = useState(2);
  const [hireWithDriver, setHireWithDriver] = useState(true);
  const [hireDate, setHireDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [hireCity, setHireCity] = useState('Lagos');
  const [hireBusy, setHireBusy] = useState(false);

  // Professional Driver Booking state
  const [selectedTierId, setSelectedTierId] = useState(CHAUFFEUR_TIERS[0].id);
  const [driverPlan, setDriverPlan] = useState<'hourly' | 'daily' | 'monthly'>('daily');
  const [driverDate, setDriverDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [driverLocation, setDriverLocation] = useState('Victoria Island, Lagos');
  const [driverBusy, setDriverBusy] = useState(false);

  const changeTab = (tab: DealershipTab) => {
    setActiveTab(tab);
    setSearchParams(tab === 'sales' ? {} : { tab });
  };

  const saleVehicles = useMemo(() => {
    return vehicles.filter((v) => {
      if (v.serviceType === 'hire') return false;
      if (conditionFilter !== 'All' && v.condition !== conditionFilter) return false;
      if (cityFilter !== 'All' && v.city !== cityFilter) return false;
      if (
        queryText.trim() &&
        !`${v.title} ${v.make} ${v.model} ${v.city}`
          .toLowerCase()
          .includes(queryText.trim().toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [vehicles, conditionFilter, cityFilter, queryText]);

  const hireVehicles = useMemo(
    () => vehicles.filter((v) => v.serviceType === 'hire' || v.serviceType === 'both'),
    [vehicles],
  );

  const comparedVehicles = vehicles.filter((v) => compareIds.includes(v.id));

  // Valuation math
  const estimatedTradeValueNgn = useMemo(() => {
    const base = SWAP_BASE_VALUES_NGN[currentModelKey] || 15000000;
    const yearDelta = Math.max(-0.45, Math.min(0.45, (currentYear - 2019) * 0.085));
    const mileagePenalty = Math.min(0.28, (mileageKm / 200000) * 0.22);
    const condMult =
      vehicleCondition === 'Foreign Used (Tokunbo)'
        ? 1.18
        : vehicleCondition === 'Clean Nigerian Used'
        ? 1.0
        : 0.78;
    return Math.round(Math.max(3500000, base * (1 + yearDelta - mileagePenalty) * condMult));
  }, [currentModelKey, currentYear, mileageKm, vehicleCondition]);

  const targetVehicle = vehicles.find((v) => v.id === targetVehicleId) || vehicles[0];
  const estimatedTopUpNgn = Math.max(0, (targetVehicle?.priceNgn || 0) - estimatedTradeValueNgn);

  const handleSwapSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSwapBusy(true);
    try {
      await submitSwapRequest({
        mode: swapMode,
        currentVehicle:
          currentModelKey === 'Other Vehicle' && customVehicleText.trim()
            ? customVehicleText.trim()
            : currentModelKey,
        currentYear,
        mileageKm,
        condition: vehicleCondition,
        ...(swapMode === 'swap' ? { targetVehicleTitle: targetVehicle?.title } : {}),
        estimatedValueNgn: estimatedTradeValueNgn,
        ...(swapMode === 'swap' ? { estimatedTopUpNgn } : {}),
        city: swapCity,
        phone: swapPhone || undefined,
      });
    } finally {
      setSwapBusy(false);
    }
  };

  const selectedHireVehicle =
    hireVehicles.find((v) => v.id === hireVehicleId) || hireVehicles[0];
  const hireTotalNgn =
    (selectedHireVehicle?.dailyHireNgn || 0) * hireDays + (hireWithDriver ? 35000 * hireDays : 0);

  const handleHireBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedHireVehicle) return;
    setHireBusy(true);
    try {
      await submitBooking({
        kind: 'hire',
        itemTitle: `Car Hire: ${selectedHireVehicle.title}`,
        pickupLocation: hireCity,
        startDate: hireDate,
        durationDays: hireDays,
        amountNgn: hireTotalNgn,
        notes: hireWithDriver ? 'Chauffeur included' : 'Self-drive hire',
      });
    } finally {
      setHireBusy(false);
    }
  };

  const selectedTier = CHAUFFEUR_TIERS.find((t) => t.id === selectedTierId) || CHAUFFEUR_TIERS[0];
  const driverPriceNgn =
    driverPlan === 'hourly'
      ? selectedTier.hourlyNgn * 4
      : driverPlan === 'daily'
      ? selectedTier.dailyNgn
      : selectedTier.monthlyRetainerNgn;

  const handleDriverBook = async (e: React.FormEvent) => {
    e.preventDefault();
    setDriverBusy(true);
    try {
      await submitBooking({
        kind: 'driver',
        itemTitle: `${selectedTier.name} (${driverPlan})`,
        pickupLocation: driverLocation,
        startDate: driverDate,
        durationDays: driverPlan === 'monthly' ? 30 : 1,
        amountNgn: driverPriceNgn,
        notes: driverPlan === 'hourly' ? 'Minimum 4-hour dispatch' : undefined,
      });
    } finally {
      setDriverBusy(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-12">
      {/* Page Header */}
      <div className="space-y-4">
        <p className="text-xs font-medium tracking-[0.16em] text-[#B89122] dark:text-[#E0B94B]">
          R.KENNY AUTOS Dealership Division
        </p>
        <h1 className="font-display text-3xl sm:text-5xl font-semibold text-neutral-900 dark:text-[#F4F1EA] text-balance">
          Buy, Sell, Swap, Hire &amp; Drive
        </h1>
        <p className="text-sm sm:text-base text-neutral-600 dark:text-[#A9A292] max-w-2xl leading-relaxed">
          All three core dealership services under one roof: inspected quality car sales and swaps, daily car hire services, and vetted professional driving services.
        </p>

        {/* Interactive Service Tabs */}
        <div className="pt-2 inline-flex flex-wrap gap-1.5 p-1.5 rounded-full glass-panel">
          {[
            { id: 'sales' as const, label: 'Buy, Sell & Swap' },
            { id: 'hire' as const, label: 'Car Hire Services' },
            { id: 'driving' as const, label: 'Professional Driving' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => changeTab(tab.id)}
              className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-full transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-[#D4AF37] text-[#0B0A09] font-semibold'
                  : 'text-neutral-700 dark:text-[#C7C1B5] hover:text-neutral-950 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: BUY, SELL & SWAP */}
      {activeTab === 'sales' && (
        <div className="space-y-16">
          {/* Filter Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div className="sm:col-span-2 relative">
              <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={queryText}
                onChange={(e) => setQueryText(e.target.value)}
                placeholder="Search make, model, or city..."
                className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl bg-white dark:bg-[#171411] border border-neutral-200 dark:border-white/[0.12] text-neutral-900 dark:text-[#F5F1E9] focus:outline-none focus:border-[#D4AF37]"
              />
            </div>
            <select
              aria-label="Filter by condition"
              value={conditionFilter}
              onChange={(e) => setConditionFilter(e.target.value)}
              className="px-3.5 py-2.5 text-sm rounded-xl bg-white dark:bg-[#171411] border border-neutral-200 dark:border-white/[0.12] text-neutral-900 dark:text-[#F5F1E9] focus:outline-none focus:border-[#D4AF37]"
            >
              <option value="All">All Conditions</option>
              <option value="Foreign Used">Foreign Used</option>
              <option value="Nigerian Used">Nigerian Used</option>
              <option value="Brand New">Brand New</option>
            </select>
            <select
              aria-label="Filter by city"
              value={cityFilter}
              onChange={(e) => setCityFilter(e.target.value)}
              className="px-3.5 py-2.5 text-sm rounded-xl bg-white dark:bg-[#171411] border border-neutral-200 dark:border-white/[0.12] text-neutral-900 dark:text-[#F5F1E9] focus:outline-none focus:border-[#D4AF37]"
            >
              <option value="All">All Cities</option>
              <option value="Lagos">Lagos</option>
              <option value="Abuja">Abuja</option>
              <option value="Ilorin">Ilorin</option>
            </select>
          </div>

          {/* Inventory Grid */}
          {saleVehicles.length === 0 ? (
            <div className="p-12 text-center border border-neutral-200 dark:border-white/10 rounded-lg text-sm text-neutral-500">
              No vehicles match your current filters. Try clearing your search.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {saleVehicles.map((vehicle) => (
                <VehicleCard key={vehicle.id} vehicle={vehicle} showCompare />
              ))}
            </div>
          )}

          {/* Compare Strip */}
          {comparedVehicles.length > 0 && (
            <div className="rounded-2xl glass-panel border border-[#D4AF37]/35 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg text-neutral-900 dark:text-[#F5F1E9]">
                  Vehicle Comparison ({comparedVehicles.length}/3)
                </h3>
                <span className="text-xs text-neutral-500 dark:text-[#9C978B]">
                  Click the scale icon to remove
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead>
                    <tr className="border-b border-neutral-200 dark:border-white/10 text-xs text-neutral-500 dark:text-[#9C978B]">
                      <th className="py-2 pr-4">Model</th>
                      <th className="py-2 px-4">Price</th>
                      <th className="py-2 px-4">Year / Mileage</th>
                      <th className="py-2 px-4">Engine</th>
                      <th className="py-2 pl-4 text-right">Remove</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100 dark:divide-white/[0.06]">
                    {comparedVehicles.map((v) => (
                      <tr key={v.id}>
                        <td className="py-3 pr-4 font-medium">{v.title}</td>
                        <td className="py-3 px-4 font-mono tabular-nums text-[#B89122] dark:text-[#E0B94B]">
                          {formatPrice(v.priceNgn)}
                        </td>
                        <td className="py-3 px-4 font-mono tabular-nums">
                          {v.year} · {v.mileageKm.toLocaleString()} km
                        </td>
                        <td className="py-3 px-4 text-xs text-neutral-500 dark:text-[#A9A292]">
                          {v.engine}
                        </td>
                        <td className="py-3 pl-4 text-right">
                          <button
                            type="button"
                            onClick={() => toggleCompare(v.id)}
                            className="p-1 text-neutral-400 hover:text-red-400 cursor-pointer"
                            aria-label="Remove from comparison"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Sell or Swap Valuation Estimator */}
          <section className="rounded-3xl glass-panel overflow-hidden shadow-lg">
            <div className="grid grid-cols-1 lg:grid-cols-5">
              <div className="lg:col-span-3 p-6 sm:p-8 lg:p-10 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="font-display text-2xl font-semibold text-neutral-900 dark:text-[#F5F1E9]">
                      Sell or Swap Your Car
                    </h2>
                    <p className="text-sm text-neutral-600 dark:text-[#A9A292] mt-1">
                      Get an instant indicative trade-in estimate and submit for physical inspection.
                    </p>
                  </div>
                  <div className="inline-flex p-1 rounded-full bg-neutral-100 dark:bg-white/[0.06] border border-neutral-200 dark:border-white/10">
                    <button
                      type="button"
                      onClick={() => setSwapMode('swap')}
                      className={`px-3.5 py-1.5 text-xs font-semibold rounded-full cursor-pointer ${
                        swapMode === 'swap'
                          ? 'bg-[#D4AF37] text-[#0B0A09]'
                          : 'text-neutral-600 dark:text-[#B5AFA2]'
                      }`}
                    >
                      Swap Upgrade
                    </button>
                    <button
                      type="button"
                      onClick={() => setSwapMode('sell')}
                      className={`px-3.5 py-1.5 text-xs font-semibold rounded-full cursor-pointer ${
                        swapMode === 'sell'
                          ? 'bg-[#D4AF37] text-[#0B0A09]'
                          : 'text-neutral-600 dark:text-[#B5AFA2]'
                      }`}
                    >
                      Sell Outright
                    </button>
                  </div>
                </div>

                <form onSubmit={handleSwapSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-neutral-500 dark:text-[#A9A292] mb-1.5">
                      Your Current Vehicle
                    </label>
                    <select
                      value={currentModelKey}
                      onChange={(e) => setCurrentModelKey(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-white dark:bg-[#171411] border border-neutral-200 dark:border-white/[0.12] text-neutral-900 dark:text-[#F5F1E9] focus:outline-none focus:border-[#D4AF37]"
                    >
                      {Object.keys(SWAP_BASE_VALUES_NGN).map((key) => (
                        <option key={key} value={key}>
                          {key}
                        </option>
                      ))}
                    </select>
                  </div>

                  {currentModelKey === 'Other Vehicle' ? (
                    <div>
                      <label className="block text-xs text-neutral-500 dark:text-[#A9A292] mb-1.5">
                        Specify Make &amp; Model
                      </label>
                      <input
                        type="text"
                        required
                        value={customVehicleText}
                        onChange={(e) => setCustomVehicleText(e.target.value)}
                        placeholder="e.g. Ford Edge SEL"
                        className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-white dark:bg-[#171411] border border-neutral-200 dark:border-white/[0.12] text-neutral-900 dark:text-[#F5F1E9] focus:outline-none focus:border-[#D4AF37]"
                      />
                    </div>
                  ) : (
                    <div>
                      <label className="block text-xs text-neutral-500 dark:text-[#A9A292] mb-1.5">
                        Model Year
                      </label>
                      <input
                        type="number"
                        min={2005}
                        max={2026}
                        value={currentYear}
                        onChange={(e) => setCurrentYear(Number(e.target.value) || 2019)}
                        className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums rounded-xl bg-white dark:bg-[#171411] border border-neutral-200 dark:border-white/[0.12] text-neutral-900 dark:text-[#F5F1E9] focus:outline-none focus:border-[#D4AF37]"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-xs text-neutral-500 dark:text-[#A9A292] mb-1.5">
                      Mileage (km)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={900000}
                      value={mileageKm}
                      onChange={(e) => setMileageKm(Number(e.target.value) || 0)}
                      className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums rounded-xl bg-white dark:bg-[#171411] border border-neutral-200 dark:border-white/[0.12] text-neutral-900 dark:text-[#F5F1E9] focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-neutral-500 dark:text-[#A9A292] mb-1.5">
                      Condition
                    </label>
                    <select
                      value={vehicleCondition}
                      onChange={(e) => setVehicleCondition(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-white dark:bg-[#171411] border border-neutral-200 dark:border-white/[0.12] text-neutral-900 dark:text-[#F5F1E9] focus:outline-none focus:border-[#D4AF37]"
                    >
                      <option>Foreign Used (Tokunbo)</option>
                      <option>Clean Nigerian Used</option>
                      <option>Needs Minor Repairs</option>
                    </select>
                  </div>

                  {swapMode === 'swap' && (
                    <div className="sm:col-span-2">
                      <label className="block text-xs text-neutral-500 dark:text-[#A9A292] mb-1.5">
                        Target Vehicle to Upgrade Into
                      </label>
                      <select
                        value={targetVehicleId}
                        onChange={(e) => setTargetVehicleId(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-white dark:bg-[#171411] border border-neutral-200 dark:border-white/[0.12] text-neutral-900 dark:text-[#F5F1E9] focus:outline-none focus:border-[#D4AF37]"
                      >
                        {vehicles
                          .filter((v) => v.serviceType !== 'hire')
                          .map((v) => (
                            <option key={v.id} value={v.id}>
                              {v.title} — {formatPrice(v.priceNgn)}
                            </option>
                          ))}
                      </select>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs text-neutral-500 dark:text-[#A9A292] mb-1.5">
                      Inspection City
                    </label>
                    <select
                      value={swapCity}
                      onChange={(e) => setSwapCity(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-white dark:bg-[#171411] border border-neutral-200 dark:border-white/[0.12] text-neutral-900 dark:text-[#F5F1E9] focus:outline-none focus:border-[#D4AF37]"
                    >
                      <option>Lagos</option>
                      <option>Abuja</option>
                      <option>Ilorin</option>
                      <option>Ibadan</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs text-neutral-500 dark:text-[#A9A292] mb-1.5">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={swapPhone}
                      onChange={(e) => setSwapPhone(e.target.value)}
                      placeholder="+234 800 000 0000"
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-white dark:bg-[#171411] border border-neutral-200 dark:border-white/[0.12] text-neutral-900 dark:text-[#F5F1E9] focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>

                  <div className="sm:col-span-2 pt-2">
                    <button
                      type="submit"
                      disabled={swapBusy}
                      className="gold-button w-full sm:w-auto px-6 py-3 rounded-full text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                    >
                      <ArrowLeftRight className="w-4 h-4" />
                      {swapBusy
                        ? 'Submitting...'
                        : swapMode === 'swap'
                        ? 'Request Swap Inspection'
                        : 'Submit Car to Sell'}
                    </button>
                  </div>
                </form>
              </div>

              <div className="lg:col-span-2 bg-gradient-to-br from-[#191511] via-[#12100E] to-[#0E1820] text-[#F5F1E9] p-6 sm:p-8 lg:p-10 flex flex-col justify-between border-t lg:border-t-0 lg:border-l border-white/10">
                <div className="space-y-6">
                  <div className="text-xs tracking-[0.15em] text-[#E6C78C] font-medium">
                    Indicative Valuation Summary
                  </div>
                  <div className="space-y-4">
                    <div>
                      <div className="text-xs text-[#9C978B]">Estimated Trade-In / Buyout</div>
                      <div className="font-mono text-3xl font-semibold tabular-nums text-[#F4F1EA] mt-1">
                        {formatPrice(estimatedTradeValueNgn)}
                      </div>
                    </div>
                    {swapMode === 'swap' && targetVehicle && (
                      <div className="pt-4 border-t border-white/10 space-y-2 text-sm">
                        <div className="flex justify-between gap-2">
                          <span className="text-[#9C978B]">Target Price</span>
                          <span className="font-mono tabular-nums">
                            {formatPrice(targetVehicle.priceNgn)}
                          </span>
                        </div>
                        <div className="flex justify-between gap-2 pt-2 border-t border-white/10">
                          <span className="text-[#E0B94B] font-medium">Estimated Top-Up</span>
                          <span className="font-mono font-semibold tabular-nums text-[#E0B94B]">
                            {formatPrice(estimatedTopUpNgn)}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                <p className="text-xs text-[#9C978B] leading-relaxed pt-6">
                  Final valuation is confirmed after physical inspection and verification of custom papers and VIN history at our Lagos, Ilorin, or Abuja desks.
                </p>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: CAR HIRE SERVICES */}
      {activeTab === 'hire' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-6">
            {hireVehicles.map((vehicle) => (
              <div
                key={vehicle.id}
                onClick={() => setHireVehicleId(vehicle.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && setHireVehicleId(vehicle.id)}
                className={`text-left rounded-2xl overflow-hidden glass-panel transition-all cursor-pointer ${
                  hireVehicleId === vehicle.id
                    ? 'border-[#D4AF37] ring-1 ring-[#D4AF37]/40'
                    : 'hover:border-[#D4AF37]/45'
                }`}
              >
                <div className="aspect-[4/3] bg-[#171411] overflow-hidden">
                  <img
                    src={vehicle.imageUrl}
                    alt={vehicle.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-4 space-y-2">
                  <div className="text-xs text-neutral-500 dark:text-[#A9A292]">
                    {vehicle.city} · {vehicle.seats} seats · {vehicle.transmission}
                  </div>
                  <div className="font-semibold text-neutral-900 dark:text-[#F5F1E9]">
                    {vehicle.title}
                  </div>
                  <div className="font-mono text-sm font-semibold tabular-nums text-[#B89122] dark:text-[#E6C78C]">
                    {formatPrice(vehicle.dailyHireNgn)} / day
                  </div>
                </div>
              </div>
            ))}
          </div>

          <aside className="lg:sticky lg:top-24 h-fit rounded-2xl glass-panel p-6 space-y-5">
            <div>
              <h2 className="font-display text-xl text-neutral-900 dark:text-[#F5F1E9]">
                Car Hire Reservation
              </h2>
              <p className="text-xs text-neutral-500 dark:text-[#A9A292] mt-1">
                {selectedHireVehicle?.title}
              </p>
            </div>

            <form onSubmit={handleHireBook} className="space-y-4">
              <div>
                <label className="block text-xs text-neutral-500 dark:text-[#A9A292] mb-1">
                  Pickup City
                </label>
                <select
                  value={hireCity}
                  onChange={(e) => setHireCity(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm rounded-xl bg-white dark:bg-[#171411] border border-neutral-200 dark:border-white/[0.12] text-neutral-900 dark:text-[#F5F1E9]"
                >
                  <option>Lagos</option>
                  <option>Abuja</option>
                  <option>Ilorin</option>
                  <option>Ibadan</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-neutral-500 dark:text-[#A9A292] mb-1">
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={hireDate}
                    onChange={(e) => setHireDate(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-xl bg-white dark:bg-[#171411] border border-neutral-200 dark:border-white/[0.12] text-neutral-900 dark:text-[#F5F1E9]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-neutral-500 dark:text-[#A9A292] mb-1">
                    Days
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={90}
                    value={hireDays}
                    onChange={(e) => setHireDays(Math.max(1, Number(e.target.value) || 1))}
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-xl bg-white dark:bg-[#171411] border border-neutral-200 dark:border-white/[0.12] text-neutral-900 dark:text-[#F5F1E9]"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2.5 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={hireWithDriver}
                  onChange={(e) => setHireWithDriver(e.target.checked)}
                  className="accent-[#D4AF37]"
                />
                <span>Include professional driver (+{formatPrice(35000)}/day)</span>
              </label>

              <div className="pt-4 border-t border-neutral-200 dark:border-white/10 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-neutral-500 dark:text-[#9C978B]">
                    Rental ({hireDays} day{hireDays > 1 ? 's' : ''})
                  </span>
                  <span className="font-mono tabular-nums">
                    {formatPrice((selectedHireVehicle?.dailyHireNgn || 0) * hireDays)}
                  </span>
                </div>
                {hireWithDriver && (
                  <div className="flex justify-between">
                    <span className="text-neutral-500 dark:text-[#9C978B]">Chauffeur</span>
                    <span className="font-mono tabular-nums">{formatPrice(35000 * hireDays)}</span>
                  </div>
                )}
                <div className="flex justify-between pt-2 border-t border-neutral-200 dark:border-white/10 font-semibold">
                  <span>Estimated Total</span>
                  <span className="font-mono tabular-nums text-[#B89122] dark:text-[#E6C78C]">
                    {formatPrice(hireTotalNgn)}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={hireBusy}
                className="gold-button w-full py-3 rounded-full text-sm font-semibold cursor-pointer disabled:opacity-50"
              >
                {hireBusy ? 'Booking...' : 'Reserve Car Hire'}
              </button>
            </form>
          </aside>
        </div>
      )}

      {/* TAB 3: PROFESSIONAL DRIVING SERVICES */}
      {activeTab === 'driving' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-5">
            {CHAUFFEUR_TIERS.map((tier) => (
              <div
                key={tier.id}
                onClick={() => setSelectedTierId(tier.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && setSelectedTierId(tier.id)}
                className={`p-6 rounded-2xl glass-panel transition-all cursor-pointer ${
                  selectedTierId === tier.id
                    ? 'border-[#D4AF37] ring-1 ring-[#D4AF37]/40'
                    : 'hover:border-[#D4AF37]/45'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <h3 className="font-display text-xl text-neutral-900 dark:text-[#F5F1E9]">
                      {tier.name}
                    </h3>
                    <p className="text-sm text-neutral-600 dark:text-[#A9A292]">
                      {tier.subtitle}
                    </p>
                  </div>
                  <div className="text-left sm:text-right shrink-0">
                    <div className="font-mono text-lg font-semibold tabular-nums text-[#B89122] dark:text-[#E6C78C]">
                      {formatPrice(tier.dailyNgn)} / day
                    </div>
                    <div className="text-xs font-mono tabular-nums text-neutral-500 dark:text-[#9C978B]">
                      {formatPrice(tier.monthlyRetainerNgn)} / month
                    </div>
                  </div>
                </div>
                <ul className="mt-4 pt-4 border-t border-neutral-100 dark:border-white/[0.06] grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-neutral-600 dark:text-[#C7C1B5]">
                  {tier.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#D4AF37] shrink-0 mt-0.5" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <aside className="lg:sticky lg:top-24 h-fit rounded-2xl glass-panel p-6 space-y-5">
            <div className="flex items-center gap-2 text-xs text-[#B89122] dark:text-[#E6C78C] font-medium">
              <ShieldCheck className="w-4 h-4" />
              <span>FRSC &amp; Background Verified</span>
            </div>
            <h2 className="font-display text-xl text-neutral-900 dark:text-[#F5F1E9]">
              Hire Professional Driver
            </h2>

            <form onSubmit={handleDriverBook} className="space-y-4">
              <div>
                <label className="block text-xs text-neutral-500 dark:text-[#A9A292] mb-1.5">
                  Engagement Plan
                </label>
                <div className="grid grid-cols-3 gap-1 p-1 rounded-full bg-neutral-100 dark:bg-white/[0.06]">
                  {(['hourly', 'daily', 'monthly'] as const).map((plan) => (
                    <button
                      key={plan}
                      type="button"
                      onClick={() => setDriverPlan(plan)}
                      className={`py-1.5 text-xs font-semibold capitalize rounded-full cursor-pointer ${
                        driverPlan === plan
                          ? 'bg-[#D4AF37] text-[#0B0A09]'
                          : 'text-neutral-600 dark:text-[#B5AFA2]'
                      }`}
                    >
                      {plan}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs text-neutral-500 dark:text-[#A9A292] mb-1">
                  Assignment Location
                </label>
                <input
                  type="text"
                  required
                  value={driverLocation}
                  onChange={(e) => setDriverLocation(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl bg-white dark:bg-[#171411] border border-neutral-200 dark:border-white/[0.12] text-neutral-900 dark:text-[#F5F1E9]"
                />
              </div>

              <div>
                <label className="block text-xs text-neutral-500 dark:text-[#A9A292] mb-1">
                  Start Date
                </label>
                <input
                  type="date"
                  value={driverDate}
                  onChange={(e) => setDriverDate(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl bg-white dark:bg-[#171411] border border-neutral-200 dark:border-white/[0.12] text-neutral-900 dark:text-[#F5F1E9]"
                />
              </div>

              <div className="pt-4 border-t border-neutral-200 dark:border-white/10 flex justify-between text-sm font-semibold">
                <span>
                  {driverPlan === 'hourly' ? '4-Hr Minimum' : driverPlan === 'daily' ? 'Full Day' : 'Monthly Retainer'}
                </span>
                <span className="font-mono tabular-nums text-[#B89122] dark:text-[#E6C78C]">
                  {formatPrice(driverPriceNgn)}
                </span>
              </div>

              <button
                type="submit"
                disabled={driverBusy}
                className="gold-button w-full py-3 rounded-full text-sm font-semibold cursor-pointer disabled:opacity-50"
              >
                {driverBusy ? 'Requesting...' : 'Request Chauffeur'}
              </button>

              <button
                type="button"
                onClick={() => openChat('Corporate Driver Retainer')}
                className="w-full py-2.5 rounded-full border border-neutral-300 dark:border-white/15 text-xs font-medium hover:border-[#D4AF37] cursor-pointer"
              >
                Speak to Fleet Desk
              </button>
            </form>
          </aside>
        </div>
      )}
    </div>
  );
};
