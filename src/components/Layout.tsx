import React from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  Briefcase,
  Car,
  Home,
  MessageCircle,
  Moon,
  Route,
  Sun,
  User,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BRAND, buildWhatsAppLink } from '../data/catalog';
import { CurrencyCode } from '../types';
import { AuthModal } from './AuthModal';
import { ChatDrawer } from './ChatDrawer';
import { DraggablePillNav } from './DraggablePillNav';

const NAV_ITEMS = [
  { to: '/', label: 'Home', end: true },
  { to: '/dealership', label: 'Dealership' },
  { to: '/rides', label: 'Rides' },
  { to: '/logistics', label: 'Logistics' },
  { to: '/partner', label: 'Partner' },
];

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { theme, toggleTheme, currency, setCurrency, user, partnerProfile, setAuthModalOpen, openChat } =
    useApp();
  const location = useLocation();

  return (
    <div className="min-h-screen flex flex-col luxury-canvas text-[#111318] dark:text-[#F5F1E9] transition-colors duration-300">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 h-16 border-b border-neutral-200/80 dark:border-white/[0.08] bg-white/85 dark:bg-[#0B0A09]/85 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8">
          <Link
            to="/"
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] rounded-sm"
          >
            <img
              src={BRAND.logoUrl}
              alt="R.KENNY AUTOS"
              className="w-8 h-8 rounded object-cover border border-[#D4AF37]/45 shrink-0"
            />
            <span className="font-brand text-base sm:text-lg font-semibold tracking-wider text-neutral-900 dark:text-[#F3E2B3]">
              {BRAND.shortName}
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                    isActive
                      ? 'border-[#D4AF37] text-neutral-950 dark:text-[#E6C78C]'
                      : 'border-transparent text-neutral-600 dark:text-[#B5AFA2] hover:text-neutral-950 dark:hover:text-[#F4F1EA]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center shrink-0">
            {user ? (
              <Link
                to={partnerProfile?.status === 'live' ? '/partner' : '/onboarding'}
                className="gold-button px-4 py-2 text-xs font-semibold rounded-full whitespace-nowrap shrink-0"
              >
                {partnerProfile?.status === 'live' ? 'List a Car' : 'Become Partner'}
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="gold-button px-4 py-2 text-xs font-semibold rounded-full whitespace-nowrap shrink-0 cursor-pointer"
              >
                Sign In
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Horizontal Draggable Pill Navigation Bar + Light/Dark Switch */}
      <DraggablePillNav />

      {/* Smooth Animated Route Content */}
      <motion.main
        key={location.pathname + location.search}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
        className="flex-1 pb-20 md:pb-0"
      >
        {children}
      </motion.main>

      {/* Quiet Luxury Footer */}
      <footer className="border-t border-neutral-200 dark:border-white/[0.08] bg-white/90 dark:bg-[#0B0A09]/95">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <img
                  src={BRAND.logoUrl}
                  alt="R.KENNY AUTOS LTD"
                  className="w-11 h-11 rounded object-cover border border-[#D4AF37]/40"
                />
                <div>
                  <div className="font-brand text-base font-semibold text-neutral-900 dark:text-[#F3E2B3]">
                    {BRAND.name}
                  </div>
                  <div className="text-xs text-neutral-500 dark:text-[#9C978B]">
                    Dealership · Rides · Logistics
                  </div>
                </div>
              </div>
              <p className="text-sm text-neutral-600 dark:text-[#A9A292] leading-relaxed">
                Quality car sales, trade-in swaps, car hire, professional driving services, and freight logistics across Nigeria and Saudi Arabia.
              </p>
            </div>

            <div className="space-y-3 text-sm">
              <div className="font-semibold text-neutral-900 dark:text-[#F4F1EA]">Services</div>
              <ul className="space-y-2 text-neutral-600 dark:text-[#A9A292]">
                <li><Link to="/dealership" className="hover:text-[#D4AF37] transition-colors">Buy, Sell &amp; Swap Cars</Link></li>
                <li><Link to="/dealership?tab=hire" className="hover:text-[#D4AF37] transition-colors">Car Hire Services</Link></li>
                <li><Link to="/dealership?tab=driving" className="hover:text-[#D4AF37] transition-colors">Professional Driving</Link></li>
                <li><Link to="/rides" className="hover:text-[#D4AF37] transition-colors">Executive Rides</Link></li>
                <li><Link to="/logistics" className="hover:text-[#D4AF37] transition-colors">Nigeria &amp; Saudi Logistics</Link></li>
              </ul>
            </div>

            <div className="space-y-3 text-sm">
              <div className="font-semibold text-neutral-900 dark:text-[#F4F1EA]">Portals &amp; Legal</div>
              <ul className="space-y-2 text-neutral-600 dark:text-[#A9A292]">
                <li><Link to="/onboarding" className="hover:text-[#D4AF37] transition-colors">Partner KYC &amp; Plans</Link></li>
                <li><Link to="/partner" className="hover:text-[#D4AF37] transition-colors">Partner Dashboard</Link></li>
                <li><Link to="/account" className="hover:text-[#D4AF37] transition-colors">User Portal</Link></li>
                <li><Link to="/wallet" className="hover:text-[#D4AF37] transition-colors">Wallet &amp; FX Converter</Link></li>
                <li><Link to="/admin" className="hover:text-[#D4AF37] transition-colors">Admin Console</Link></li>
                <li><Link to="/privacy" className="hover:text-[#D4AF37] transition-colors">Privacy &amp; Terms</Link></li>
              </ul>
            </div>

            <div className="space-y-4 text-sm">
              <div className="font-semibold text-neutral-900 dark:text-[#F4F1EA]">Desk &amp; Preferences</div>
              <div className="space-y-1.5 text-neutral-600 dark:text-[#A9A292]">
                <p>{BRAND.headquarters}</p>
                <a href={BRAND.phoneHref} className="block font-mono tabular-nums hover:text-[#D4AF37]">
                  {BRAND.phoneDisplay}
                </a>
                <p className="text-xs">{BRAND.email}</p>
              </div>
              <div className="flex items-center gap-2 pt-1">
                <select
                  aria-label="Display currency"
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                  className="px-3 py-1.5 text-xs font-mono rounded-full bg-neutral-100 dark:bg-[#171411] border border-neutral-300 dark:border-white/15 text-neutral-900 dark:text-[#F5F1E9] focus:outline-none focus:border-[#D4AF37]"
                >
                  <option value="NGN">NGN (₦)</option>
                  <option value="USD">USD ($)</option>
                  <option value="SAR">SAR</option>
                  <option value="GBP">GBP (£)</option>
                  <option value="EUR">EUR (€)</option>
                </select>
                <button
                  type="button"
                  onClick={toggleTheme}
                  aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
                  className="px-3 py-1.5 rounded-full border border-neutral-300 dark:border-white/15 text-neutral-700 dark:text-[#E6C78C] hover:border-[#D4AF37] transition-colors flex items-center gap-1.5 text-xs cursor-pointer"
                >
                  {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                  {theme === 'dark' ? 'Light' : 'Dark'}
                </button>
              </div>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-neutral-200 dark:border-white/[0.06] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-500 dark:text-[#8E897E]">
            <span>© {new Date().getFullYear()} {BRAND.name} All rights reserved.</span>
            <div className="flex items-center gap-5">
              <button
                type="button"
                onClick={() => openChat('Concierge Support')}
                className="hover:text-[#D4AF37] cursor-pointer"
              >
                Concierge Chat
              </button>
              <a
                href={buildWhatsAppLink('Hello R.KENNY AUTOS LTD, I would like assistance.')}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#D4AF37]"
              >
                WhatsApp Direct
              </a>
              <Link to="/terms" className="hover:text-[#D4AF37]">
                Terms
              </Link>
              <Link to="/delete-account" className="hover:text-[#D4AF37]">
                Delete Account
              </Link>
            </div>
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp Action */}
      <a
        href={buildWhatsAppLink(`Hello R.KENNY AUTOS LTD, I am viewing ${location.pathname} and need assistance.`)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Message R.KENNY AUTOS on WhatsApp"
        className="hidden md:flex fixed bottom-6 left-6 z-30 w-12 h-12 rounded-full bg-[#151310] border border-[#D4AF37]/45 text-[#E6C78C] items-center justify-center shadow-lg hover:bg-[#D4AF37] hover:text-[#0B0A09] transition-colors"
      >
        <MessageCircle className="w-5 h-5" />
      </a>

      {/* Compact Mobile Bottom Dock */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-16 border-t border-neutral-200 dark:border-white/[0.1] bg-white/95 dark:bg-[#0B0A09]/95 backdrop-blur-xl grid grid-cols-5"
      >
        {[
          { to: '/', label: 'Home', icon: Home, end: true },
          { to: '/dealership', label: 'Deals', icon: Car },
          { to: '/rides', label: 'Rides', icon: Route },
          { to: '/partner', label: 'Partner', icon: Briefcase },
          { to: '/account', label: 'Portal', icon: User },
        ].map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors ${
                isActive
                  ? 'text-[#B89122] dark:text-[#E6C78C]'
                  : 'text-neutral-500 dark:text-[#9C978B]'
              }`
            }
          >
            <Icon className="w-4 h-4" />
            <span className="leading-none">{label}</span>
          </NavLink>
        ))}
      </nav>

      <AuthModal />
      <ChatDrawer />
    </div>
  );
};
