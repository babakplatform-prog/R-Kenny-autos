import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Car,
  ChevronLeft,
  ChevronRight,
  Globe2,
  Route,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  BRAND,
  CLIENT_TESTIMONIALS,
  MEDIA,
} from '../data/catalog';
import { VehicleCard } from '../components/VehicleCard';

interface StoryCard {
  id: string;
  headlineTop: string;
  headlineBottom: string;
  subtitle: string;
  metricLabel: string;
  metricMain: string;
  metricSub: string;
  actionLabel: string;
  actionTo: string;
  image: string;
  gradientTone: string;
}

export const HomePage: React.FC = () => {
  const { vehicles, formatPrice } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<'all' | 'sale' | 'hire' | 'swap'>('all');
  const [activeSlide, setActiveSlide] = useState(0);
  const [paused, setPaused] = useState(false);

  const deckRef = useRef<HTMLDivElement>(null);
  const dragInfo = useRef({ down: false, startX: 0, scrollLeft: 0, moved: false });

  const storyCards: StoryCard[] = [
    {
      id: 'story-dealership',
      headlineTop: 'Buy, sell & swap',
      headlineBottom: 'quality cars',
      subtitle: '150-point inspected vehicles with customs clearance & instant trade-in valuation.',
      metricLabel: 'Showroom Inventory From',
      metricMain: formatPrice(31500000),
      metricSub: 'Outright & Swap Ready',
      actionLabel: 'Explore Cars',
      actionTo: '/dealership',
      image: MEDIA.heroShowroom,
      gradientTone: 'from-[#16120E] via-[#16120E]/75 to-transparent',
    },
    {
      id: 'story-chauffeur',
      headlineTop: 'Car hire &',
      headlineBottom: 'professional drivers',
      subtitle: 'Executive SUVs and protocol-trained drivers across Lagos, Ilorin, Ibadan & Abuja.',
      metricLabel: 'Daily Chauffeur Rate',
      metricMain: formatPrice(55000),
      metricSub: 'FRSC & Background Verified',
      actionLabel: 'Book Hire / Driver',
      actionTo: '/dealership?tab=hire',
      image: MEDIA.chauffeurRides,
      gradientTone: 'from-[#0E1E26] via-[#0E1E26]/78 to-transparent',
    },
    {
      id: 'story-rides',
      headlineTop: 'Executive rides,',
      headlineBottom: 'built in',
      subtitle: 'Fixed-fare airport transfers & interstate travel across Nigeria and Saudi Arabia.',
      metricLabel: 'Airport Transfers From',
      metricMain: formatPrice(38600),
      metricSub: 'LOS · ABV · RUH · JED',
      actionLabel: 'Estimate Fare',
      actionTo: '/rides',
      image: MEDIA.landCruiser,
      gradientTone: 'from-[#151310] via-[#151310]/76 to-transparent',
    },
    {
      id: 'story-logistics',
      headlineTop: 'Nigeria & Saudi',
      headlineBottom: 'global logistics',
      subtitle: 'Air cargo, RoRo vehicle shipping & 36-state dispatch with live waybill tracking.',
      metricLabel: 'Express Air Transit',
      metricMain: '4–7 Days',
      metricSub: 'Import & Export Cleared',
      actionLabel: 'Ship or Track',
      actionTo: '/logistics',
      image: MEDIA.logisticsCorridor,
      gradientTone: 'from-[#101C24] via-[#101C24]/78 to-transparent',
    },
    {
      id: 'story-partner',
      headlineTop: 'List your cars,',
      headlineBottom: 'go live today',
      subtitle: 'Verify NIN & selfie KYC, choose Basic, Standard, or Premium via Paystack.',
      metricLabel: 'Partner Plans From',
      metricMain: formatPrice(15000),
      metricSub: 'Basic · Standard · Premium',
      actionLabel: 'Start Partner KYC',
      actionTo: '/onboarding',
      image: MEDIA.mercedesGle,
      gradientTone: 'from-[#19140E] via-[#19140E]/78 to-transparent',
    },
  ];

  // Auto-scroll the header card deck smoothly
  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => {
        const next = (prev + 1) % storyCards.length;
        const container = deckRef.current;
        if (container) {
          const child = container.children[next] as HTMLElement | undefined;
          if (child) {
            container.scrollTo({
              left: child.offsetLeft - Math.max(0, (container.clientWidth - child.clientWidth) / 2),
              behavior: 'smooth',
            });
          }
        }
        return next;
      });
    }, 4500);
    return () => window.clearInterval(timer);
  }, [paused, storyCards.length]);

  const scrollToCard = (idx: number) => {
    const safeIdx = (idx + storyCards.length) % storyCards.length;
    setActiveSlide(safeIdx);
    const container = deckRef.current;
    if (container) {
      const child = container.children[safeIdx] as HTMLElement | undefined;
      if (child) {
        container.scrollTo({
          left: child.offsetLeft - Math.max(0, (container.clientWidth - child.clientWidth) / 2),
          behavior: 'smooth',
        });
      }
    }
  };

  const filteredVehicles = vehicles.filter((v) => {
    if (activeCategory === 'hire' && v.serviceType === 'sale') return false;
    if (activeCategory === 'sale' && v.serviceType === 'hire') return false;
    if (
      searchQuery.trim() &&
      !`${v.title} ${v.make} ${v.model} ${v.city}`
        .toLowerCase()
        .includes(searchQuery.trim().toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  return (
    <div className="space-y-12 sm:space-y-16 pb-12">
      {/* FULL-BACKGROUND AUTO-SCROLLING HEADER CARD DECK (modeled on reference screenshots) */}
      <section
        className="pt-5 sm:pt-8"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <img
              src={BRAND.logoUrl}
              alt="R.KENNY AUTOS shield"
              className="w-7 h-7 rounded object-cover border border-[#D4AF37]/50"
            />
            <span className="text-xs font-medium tracking-[0.14em] text-neutral-600 dark:text-[#E6C78C]">
              {BRAND.name}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollToCard(activeSlide - 1)}
              aria-label="Previous featured card"
              className="p-2 rounded-full border border-neutral-300 dark:border-white/15 bg-white/80 dark:bg-white/[0.06] hover:border-[#D4AF37] cursor-pointer transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollToCard(activeSlide + 1)}
              aria-label="Next featured card"
              className="p-2 rounded-full border border-neutral-300 dark:border-white/15 bg-white/80 dark:bg-white/[0.06] hover:border-[#D4AF37] cursor-pointer transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Auto-scrolling, draggable horizontal deck with peeking edge cards */}
        <div
          ref={deckRef}
          onPointerDown={(e) => {
            if (!deckRef.current) return;
            dragInfo.current = {
              down: true,
              startX: e.clientX,
              scrollLeft: deckRef.current.scrollLeft,
              moved: false,
            };
            setPaused(true);
          }}
          onPointerMove={(e) => {
            if (!deckRef.current || !dragInfo.current.down) return;
            const dx = e.clientX - dragInfo.current.startX;
            if (Math.abs(dx) > 5) dragInfo.current.moved = true;
            deckRef.current.scrollLeft = dragInfo.current.scrollLeft - dx;
          }}
          onPointerUp={() => {
            dragInfo.current.down = false;
            setPaused(false);
          }}
          onPointerLeave={() => {
            dragInfo.current.down = false;
          }}
          className="flex gap-4 sm:gap-6 overflow-x-auto no-scrollbar snap-x snap-mandatory px-4 sm:px-8 lg:px-16 cursor-grab active:cursor-grabbing"
        >
          {storyCards.map((card, idx) => (
            <motion.article
              key={card.id}
              initial={{ opacity: 0.9, scale: 0.98 }}
              animate={{ opacity: 1, scale: idx === activeSlide ? 1 : 0.985 }}
              transition={{ duration: 0.35 }}
              className="relative snap-center shrink-0 w-[86vw] sm:w-[400px] md:w-[420px] h-[520px] sm:h-[560px] rounded-[28px] overflow-hidden border border-black/10 dark:border-white/[0.14] shadow-2xl select-none bg-[#12100E]"
            >
              {/* Full-bleed Background Image */}
              <img
                src={card.image}
                alt={`${card.headlineTop} ${card.headlineBottom}`}
                referrerPolicy="no-referrer"
                draggable={false}
                className="absolute inset-0 w-full h-full object-cover object-bottom"
              />

              {/* Smooth Top-to-Bottom Silk & Obsidian Gradient Scrim so top text is ultra-readable */}
              <div className={`absolute inset-0 bg-gradient-to-b ${card.gradientTone}`} />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/25" />

              {/* Centered Editorial Copy + Frosted Glass Overlay (exact layout from reference screenshots) */}
              <div className="relative z-10 h-full p-7 sm:p-8 flex flex-col justify-between text-center">
                <div className="space-y-3 pt-2">
                  <h2 className="text-[28px] sm:text-[32px] leading-[1.12] font-semibold tracking-tight text-[#F6F2EA]">
                    <span className="block text-[#DFC9A4] font-medium">{card.headlineTop}</span>
                    <span className="block text-white">{card.headlineBottom}</span>
                  </h2>
                  <p className="text-xs sm:text-sm text-[#DED7CA] leading-relaxed max-w-[30ch] mx-auto">
                    {card.subtitle}
                  </p>
                </div>

                {/* Translucent Frosted Glass Highlight Module */}
                <div className="my-auto rounded-2xl bg-black/35 backdrop-blur-xl border border-white/[0.18] p-4 sm:p-5 text-white shadow-xl space-y-2">
                  <div className="text-[11px] tracking-wide text-[#DFC9A4]">
                    {card.metricLabel}
                  </div>
                  <div className="font-mono text-3xl sm:text-4xl font-bold tabular-nums tracking-tight text-white">
                    {card.metricMain}
                  </div>
                  <div className="text-[11px] text-white/75">{card.metricSub}</div>
                </div>

                <div className="pt-2">
                  <Link
                    to={card.actionTo}
                    onClick={(e) => {
                      if (dragInfo.current.moved) e.preventDefault();
                    }}
                    className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-white/15 hover:bg-[#D4AF37] text-white hover:text-[#0B0A09] backdrop-blur-md border border-white/25 text-xs font-semibold transition-all"
                  >
                    {card.actionLabel}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </motion.article>
          ))}
        </div>

        {/* Slide Indicator Dots */}
        <div className="mt-5 flex justify-center gap-2">
          {storyCards.map((c, idx) => (
            <button
              key={c.id}
              type="button"
              onClick={() => scrollToCard(idx)}
              aria-label={`Jump to card ${idx + 1}`}
              className={`h-1.5 rounded-full transition-all cursor-pointer ${
                activeSlide === idx
                  ? 'w-8 bg-[#D4AF37]'
                  : 'w-2 bg-neutral-300 dark:bg-white/25 hover:bg-[#D4AF37]/60'
              }`}
            />
          ))}
        </div>
      </section>

      {/* Clean Search + Category Filter Section (harmonized for Light & Dark Modes) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="rounded-2xl glass-panel p-4 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-neutral-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Toyota Land Cruiser, Mercedes GLE, Abuja, Lagos..."
                className="w-full pl-11 pr-4 py-3 text-sm rounded-xl bg-white dark:bg-white/[0.06] border border-neutral-200 dark:border-white/[0.12] text-neutral-900 dark:text-[#F5F1E9] placeholder:text-neutral-400 focus:outline-none focus:border-[#D4AF37]"
              />
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {[
                { id: 'all' as const, label: 'All Vehicles' },
                { id: 'sale' as const, label: 'Buy & Swap' },
                { id: 'hire' as const, label: 'Car Hire' },
                { id: 'swap' as const, label: 'Swap Eligible' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveCategory(tab.id)}
                  className={`px-4 py-2.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    activeCategory === tab.id
                      ? 'bg-[#D4AF37] text-[#0B0A09]'
                      : 'bg-neutral-100 dark:bg-white/[0.06] text-neutral-700 dark:text-[#D1C9BA] hover:border-[#D4AF37]/40 border border-neutral-200 dark:border-white/[0.08]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Showroom Grid */}
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium tracking-[0.14em] text-[#B89122] dark:text-[#E6C78C]">
              Dealership Showroom
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold mt-1">
              Verified Vehicles Ready Today
            </h2>
          </div>
          <Link
            to="/dealership"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#B89122] dark:text-[#E6C78C] hover:underline whitespace-nowrap"
          >
            All Inventory <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredVehicles.slice(0, 6).map((vehicle, idx) => (
            <motion.div
              key={vehicle.id}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ duration: 0.3, delay: idx * 0.05 }}
            >
              <VehicleCard vehicle={vehicle} showCompare />
            </motion.div>
          ))}
        </div>
      </section>

      {/* Three Service Divisions Overview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              num: '01',
              title: 'Dealership Services',
              body: 'Buy, sell & swap quality vehicles, reserve car hire, or hire vetted professional drivers.',
              to: '/dealership',
              cta: 'Open Dealership',
              icon: Car,
            },
            {
              num: '02',
              title: 'Executive Rides',
              body: 'Upfront distance quotes for airport & interstate rides across Nigeria and Saudi Arabia.',
              to: '/rides',
              cta: 'Book a Ride',
              icon: Route,
            },
            {
              num: '03',
              title: 'Logistics & Dispatch',
              body: 'Nationwide 36-state dispatch plus air & sea import/export between Nigeria & Saudi Arabia.',
              to: '/logistics',
              cta: 'Quote & Track Cargo',
              icon: Globe2,
            },
          ].map((div) => {
            const Icon = div.icon;
            return (
              <Link
                key={div.num}
                to={div.to}
                className="group glass-panel rounded-2xl p-7 flex flex-col gap-3 hover:border-[#D4AF37]/50 transition-all"
              >
                <div className="flex items-center justify-between text-[#B89122] dark:text-[#E6C78C]">
                  <span className="font-mono text-xs">{div.num}</span>
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-display text-xl font-semibold">{div.title}</h3>
                <p className="text-sm text-neutral-600 dark:text-[#B5AFA2] leading-relaxed">
                  {div.body}
                </p>
                <span className="mt-auto pt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#B89122] dark:text-[#E6C78C] group-hover:translate-x-1 transition-transform">
                  {div.cta} <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Partner Listing Callout + Client Testimonials */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="rounded-3xl border border-[#D4AF37]/30 bg-gradient-to-br from-[#191511] via-[#12100E] to-[#0E1820] p-8 sm:p-12 text-[#F5F1E9] flex flex-col lg:flex-row lg:items-center justify-between gap-8 shadow-xl">
          <div className="max-w-2xl space-y-3">
            <div className="flex items-center gap-2 text-xs font-medium tracking-[0.15em] text-[#E6C78C]">
              <ShieldCheck className="w-4 h-4" />
              <span>Partner Verification &amp; Subscriptions</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-balance">
              Sell Your Cars on R.KENNY AUTOS LTD
            </h2>
            <p className="text-sm sm:text-base text-[#C7C1B5] leading-relaxed">
              Complete NIN &amp; selfie KYC verification, activate Basic, Standard, or Premium via Paystack, and go live immediately on your Partner Dashboard.
            </p>
          </div>
          <Link
            to="/onboarding"
            className="gold-button px-6 py-3.5 rounded-full text-sm font-semibold whitespace-nowrap shrink-0 self-start lg:self-center"
          >
            Start Partner Onboarding
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {CLIENT_TESTIMONIALS.map((item) => (
            <blockquote
              key={item.name}
              className="glass-panel rounded-2xl p-6 sm:p-7 flex flex-col justify-between gap-5"
            >
              <p className="text-sm text-neutral-700 dark:text-[#D7D0C3] leading-relaxed">
                “{item.quote}”
              </p>
              <footer className="text-xs">
                <div className="font-semibold text-neutral-900 dark:text-[#F5F1E9]">
                  {item.name}
                </div>
                <div className="text-neutral-500 dark:text-[#9C978B] mt-0.5">
                  {item.role} · {item.city}
                </div>
              </footer>
            </blockquote>
          ))}
        </div>
      </section>
    </div>
  );
};
