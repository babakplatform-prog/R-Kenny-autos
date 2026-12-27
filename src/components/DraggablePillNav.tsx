import React, { useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  Briefcase,
  Car,
  Compass,
  Globe2,
  Home,
  KeyRound,
  Moon,
  PlusCircle,
  Route,
  Shield,
  Sun,
  UserCheck,
  Wallet,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CurrencyCode } from '../types';

interface PillItem {
  id: string;
  label: string;
  path: string;
  match: (pathname: string, search: string) => boolean;
  icon: React.ComponentType<{ className?: string }>;
}

export const DraggablePillNav: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAdmin, theme, toggleTheme, currency, setCurrency } = useApp();

  const railRef = useRef<HTMLDivElement>(null);
  const dragState = useRef({ isDown: false, startX: 0, scrollLeft: 0, moved: false });
  const [dragging, setDragging] = useState(false);

  const items: PillItem[] = [
    {
      id: 'home',
      label: 'Overview',
      path: '/',
      match: (p) => p === '/',
      icon: Home,
    },
    {
      id: 'buy-swap',
      label: 'Buy, Sell & Swap',
      path: '/dealership',
      match: (p, s) => p === '/dealership' && !s.includes('tab=hire') && !s.includes('tab=driving'),
      icon: Car,
    },
    {
      id: 'car-hire',
      label: 'Car Hire',
      path: '/dealership?tab=hire',
      match: (p, s) => p === '/dealership' && s.includes('tab=hire'),
      icon: KeyRound,
    },
    {
      id: 'driving',
      label: 'Driving Services',
      path: '/dealership?tab=driving',
      match: (p, s) => p === '/dealership' && s.includes('tab=driving'),
      icon: UserCheck,
    },
    {
      id: 'rides',
      label: 'Executive Rides',
      path: '/rides',
      match: (p) => p === '/rides',
      icon: Route,
    },
    {
      id: 'logistics',
      label: 'Nigeria & Saudi Logistics',
      path: '/logistics',
      match: (p) => p === '/logistics',
      icon: Globe2,
    },
    {
      id: 'list-car',
      label: 'List Your Car',
      path: '/onboarding',
      match: (p) => p === '/onboarding',
      icon: PlusCircle,
    },
    {
      id: 'partner',
      label: 'Partner Portal',
      path: '/partner',
      match: (p) => p === '/partner',
      icon: Briefcase,
    },
    {
      id: 'account',
      label: 'User Portal',
      path: '/account',
      match: (p) => p === '/account',
      icon: Compass,
    },
    {
      id: 'wallet',
      label: 'Wallet & FX',
      path: '/wallet',
      match: (p) => p === '/wallet',
      icon: Wallet,
    },
  ];

  if (isAdmin) {
    items.push({
      id: 'admin',
      label: 'Admin Console',
      path: '/admin',
      match: (p) => p === '/admin',
      icon: Shield,
    });
  }

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const rail = railRef.current;
    if (!rail) return;
    dragState.current = {
      isDown: true,
      startX: e.clientX,
      scrollLeft: rail.scrollLeft,
      moved: false,
    };
    setDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rail = railRef.current;
    if (!rail || !dragState.current.isDown) return;
    const dx = e.clientX - dragState.current.startX;
    if (Math.abs(dx) > 5) {
      dragState.current.moved = true;
    }
    rail.scrollLeft = dragState.current.scrollLeft - dx;
  };

  const handlePointerEnd = () => {
    dragState.current.isDown = false;
    setDragging(false);
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const rail = railRef.current;
    if (!rail) return;
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      rail.scrollLeft += e.deltaY * 0.7;
    }
  };

  return (
    <div className="border-b border-neutral-200/80 dark:border-white/[0.08] bg-white/80 dark:bg-[#0C0B0A]/85 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2 flex items-center gap-3">
        <div
          ref={railRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          onPointerLeave={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
          onWheel={handleWheel}
          role="navigation"
          aria-label="Draggable portal navigation"
          className={`flex-1 min-w-0 flex items-center gap-1.5 overflow-x-auto no-scrollbar select-none py-0.5 ${
            dragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
        >
          {items.map((item) => {
            const Icon = item.icon;
            const active = item.match(location.pathname, location.search);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (!dragState.current.moved) {
                    navigate(item.path);
                  }
                }}
                className={`relative px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap shrink-0 flex items-center gap-1.5 transition-colors cursor-pointer ${
                  active
                    ? 'text-[#0B0A09] font-semibold'
                    : 'text-neutral-700 dark:text-[#D1C9BA] hover:text-neutral-950 dark:hover:text-[#F4E3A1] bg-neutral-100/90 dark:bg-white/[0.06] border border-neutral-200/90 dark:border-white/[0.1]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="activeNavPill"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-gradient-to-r from-[#E6C78C] via-[#D4AF37] to-[#B58C24] shadow-[0_4px_16px_-4px_rgba(212,175,55,0.55)]"
                  />
                )}
                <Icon className="w-3.5 h-3.5 relative z-10 shrink-0" />
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Immediate Light / Dark Theme Switch & Currency Selector */}
        <div className="flex items-center gap-1.5 shrink-0 pl-2 border-l border-neutral-200 dark:border-white/10">
          <select
            aria-label="Currency selector"
            value={currency}
            onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
            className="hidden sm:block px-2.5 py-1.5 rounded-full text-[11px] font-mono bg-neutral-100 dark:bg-[#171411] border border-neutral-200 dark:border-white/[0.14] text-neutral-800 dark:text-[#EAE3D5] focus:outline-none focus:border-[#D4AF37]"
          >
            <option value="NGN">NGN</option>
            <option value="USD">USD</option>
            <option value="SAR">SAR</option>
            <option value="GBP">GBP</option>
            <option value="EUR">EUR</option>
          </select>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="px-3 py-1.5 rounded-full text-xs font-medium bg-neutral-900 text-white dark:bg-white/[0.1] dark:text-[#F4E3A1] border border-neutral-800 dark:border-white/15 hover:border-[#D4AF37] transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{theme === 'dark' ? 'Light' : 'Dark'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
