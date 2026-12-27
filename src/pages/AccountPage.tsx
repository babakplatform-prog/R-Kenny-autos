import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  collection,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { Briefcase, Car, LogOut, MessageCircle, Shield, UserCheck, Wallet } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { db, handleFirestoreError, OperationType } from '../services/firebase';
import { BookingRecord, ShipmentRecord, SwapRequestRecord, UserRole } from '../types';
import { VehicleCard } from '../components/VehicleCard';

export const AccountPage: React.FC = () => {
  const {
    user,
    profile,
    partnerProfile,
    isAdmin,
    authReady,
    setAuthModalOpen,
    signOutUser,
    switchPortalRole,
    vehicles,
    savedIds,
    formatPrice,
    openChat,
    toast,
  } = useApp();

  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [swaps, setSwaps] = useState<SwapRequestRecord[]>([]);
  const [shipments, setShipments] = useState<ShipmentRecord[]>([]);
  const [tab, setTab] = useState<'bookings' | 'swaps' | 'shipments' | 'saved' | 'driver'>('bookings');

  const uid = user?.uid;

  useEffect(() => {
    if (!authReady || !uid) return;

    const unsubBookings = onSnapshot(
      query(collection(db, 'bookings'), where('userId', '==', uid), limit(30)),
      (snap) => {
        setBookings(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<BookingRecord, 'id'>),
          })),
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'bookings'),
    );

    const unsubSwaps = onSnapshot(
      query(collection(db, 'swapRequests'), where('userId', '==', uid), limit(30)),
      (snap) => {
        setSwaps(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<SwapRequestRecord, 'id'>),
          })),
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'swapRequests'),
    );

    const unsubShipments = onSnapshot(
      query(collection(db, 'shipments'), where('userId', '==', uid), limit(30)),
      (snap) => {
        setShipments(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<ShipmentRecord, 'id'>),
          })),
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'shipments'),
    );

    return () => {
      unsubBookings();
      unsubSwaps();
      unsubShipments();
    };
  }, [authReady, uid]);

  const savedVehicles = vehicles.filter((v) => savedIds.includes(v.id));

  const handleCancelBooking = async (bookingId: string) => {
    try {
      await updateDoc(doc(db, 'bookings', bookingId), {
        status: 'cancelled',
        updatedAt: serverTimestamp(),
      });
      toast('Booking cancelled.', 'neutral');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `bookings/${bookingId}`);
    }
  };

  if (!user) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-20 text-center space-y-6">
        <h1 className="font-display text-3xl sm:text-4xl text-neutral-900 dark:text-[#F4F1EA]">
          Role-Based User Portal
        </h1>
        <p className="text-sm sm:text-base text-neutral-600 dark:text-[#A9A292] max-w-lg mx-auto">
          Sign in to access your Customer Portal, Partner Car-Listing Portal, Driver Dispatch Portal, bookings, and Nigeria–Saudi Arabia shipment waybills.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => setAuthModalOpen(true)}
            className="gold-button px-6 py-3 rounded-md text-sm font-semibold cursor-pointer"
          >
            Sign In with Google
          </button>
          <Link
            to="/onboarding"
            className="px-5 py-3 rounded-md border border-neutral-300 dark:border-white/15 text-sm font-medium hover:border-[#D4AF37]"
          >
            Partner KYC &amp; Plans
          </Link>
        </div>

        {savedVehicles.length > 0 && (
          <div className="pt-12 text-left space-y-6 border-t border-neutral-200 dark:border-white/10">
            <h2 className="font-display text-2xl">Saved Vehicles ({savedVehicles.length})</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {savedVehicles.map((v) => (
                <VehicleCard key={v.id} vehicle={v} />
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  const activeRole = profile?.role || 'customer';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10">
      {/* Profile & Role Switcher Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-8 border-b border-neutral-200 dark:border-white/10">
        <div>
          <p className="text-xs font-medium tracking-[0.15em] text-[#B89122] dark:text-[#E0B94B]">
            Active Portal: {activeRole.toUpperCase()}
            {partnerProfile?.status === 'live' ? ` · ${partnerProfile.tier.toUpperCase()} PARTNER LIVE` : ''}
          </p>
          <h1 className="font-display text-3xl font-semibold text-neutral-900 dark:text-[#F4F1EA] mt-1">
            {profile?.displayName || user.displayName || 'Customer'}
          </h1>
          <p className="text-sm text-neutral-500 dark:text-[#9C978B] mt-1">{user.email}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to={partnerProfile?.status === 'live' ? '/partner' : '/onboarding'}
            className="gold-button inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-full"
          >
            <Briefcase className="w-3.5 h-3.5" />
            {partnerProfile?.status === 'live' ? 'Partner Dashboard' : 'List Cars (KYC)'}
          </Link>
          <Link
            to="/wallet"
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-full border border-neutral-300 dark:border-white/15 hover:border-[#D4AF37]"
          >
            <Wallet className="w-3.5 h-3.5" />
            Wallet &amp; FX
          </Link>
          <button
            type="button"
            onClick={() => openChat('Account Assistance')}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-full border border-neutral-300 dark:border-white/15 hover:border-[#D4AF37] cursor-pointer"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            Concierge
          </button>
          {isAdmin && (
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-full bg-[#D4AF37]/15 text-[#B89122] dark:text-[#E6C78C] border border-[#D4AF37]/40"
            >
              <Shield className="w-3.5 h-3.5" />
              Admin Console
            </Link>
          )}
          <button
            type="button"
            onClick={signOutUser}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-full border border-neutral-300 dark:border-white/15 hover:text-red-400 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </div>

      {/* Role-Based Portal Cards */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {[
          {
            role: 'customer' as Exclude<UserRole, 'admin'>,
            title: 'Customer Portal',
            desc: 'Manage car purchases, hire bookings, ride transfers, and freight tracking.',
            icon: Car,
          },
          {
            role: 'partner' as Exclude<UserRole, 'admin'>,
            title: 'Partner Seller Portal',
            desc:
              partnerProfile?.status === 'live'
                ? `Live ${partnerProfile.tier.toUpperCase()} tier — submit & track car approvals.`
                : 'Complete NIN + selfie KYC & Paystack subscription to list cars.',
            icon: Briefcase,
          },
          {
            role: 'driver' as Exclude<UserRole, 'admin'>,
            title: 'Driver & Chauffeur Portal',
            desc: 'Access professional driving assignments, airport protocol, and route logs.',
            icon: UserCheck,
          },
        ].map((card) => {
          const Icon = card.icon;
          const isActive = activeRole === card.role;
          return (
            <button
              key={card.role}
              type="button"
              onClick={() => {
                switchPortalRole(card.role);
                if (card.role === 'driver') setTab('driver');
              }}
              className={`text-left p-6 rounded-2xl glass-panel transition-all cursor-pointer ${
                isActive
                  ? 'border-[#D4AF37] ring-1 ring-[#D4AF37]/40'
                  : 'hover:border-[#D4AF37]/45'
              }`}
            >
              <div className="flex items-center justify-between text-[#D4AF37] mb-2">
                <Icon className="w-5 h-5" />
                <span className="text-[11px] font-mono">
                  {isActive ? 'ACTIVE PORTAL' : 'SWITCH'}
                </span>
              </div>
              <div className="font-display text-lg font-semibold">{card.title}</div>
              <p className="text-xs text-neutral-500 dark:text-[#A9A292] mt-1">{card.desc}</p>
            </button>
          );
        })}
      </section>

      {/* Section Tabs */}
      <div className="inline-flex flex-wrap gap-1.5 p-1.5 rounded-full glass-panel">
        {[
          { id: 'bookings' as const, label: `Bookings (${bookings.length})` },
          { id: 'swaps' as const, label: `Swaps & Sales (${swaps.length})` },
          { id: 'shipments' as const, label: `Shipments (${shipments.length})` },
          { id: 'saved' as const, label: `Saved (${savedVehicles.length})` },
          { id: 'driver' as const, label: 'Driver Dispatch' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`px-4 py-2 text-xs font-medium rounded-full cursor-pointer ${
              tab === item.id
                ? 'bg-[#D4AF37] text-[#0B0A09] font-semibold'
                : 'text-neutral-700 dark:text-[#B5AFA2]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'bookings' && (
        <div className="space-y-3">
          {bookings.length === 0 ? (
            <p className="py-10 text-sm text-neutral-500">
              No bookings yet. Reserve a vehicle, hire service, driver, or ride to track it here.
            </p>
          ) : (
            bookings.map((b) => (
              <div
                key={b.id}
                className="p-5 rounded-2xl glass-panel flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="text-xs font-mono text-neutral-500 dark:text-[#9C978B]">
                    {b.reference} · {b.kind.toUpperCase()} · {b.status}
                  </div>
                  <div className="font-semibold">{b.itemTitle}</div>
                  {b.startDate && (
                    <div className="text-xs text-neutral-500 dark:text-[#A9A292]">
                      {b.startDate} {b.pickupLocation ? `· ${b.pickupLocation}` : ''}
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-4">
                  <span className="font-mono font-semibold tabular-nums text-[#B89122] dark:text-[#E0B94B]">
                    {formatPrice(b.amountNgn)}
                  </span>
                  {b.status === 'pending' && (
                    <button
                      type="button"
                      onClick={() => handleCancelBooking(b.id)}
                      className="text-xs text-red-500 hover:underline cursor-pointer"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'swaps' && (
        <div className="space-y-3">
          {swaps.length === 0 ? (
            <p className="py-10 text-sm text-neutral-500">
              No vehicle swap or sell submissions yet.
            </p>
          ) : (
            swaps.map((s) => (
              <div
                key={s.id}
                className="p-5 rounded-2xl glass-panel flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="text-xs font-mono text-neutral-500 dark:text-[#9C978B]">
                    {s.mode === 'swap' ? 'TRADE-IN SWAP' : 'OUTRIGHT SALE'} · {s.status}
                  </div>
                  <div className="font-semibold">
                    {s.currentYear} {s.currentVehicle}
                    {s.targetVehicleTitle ? ` → ${s.targetVehicleTitle}` : ''}
                  </div>
                  <div className="text-xs text-neutral-500 dark:text-[#A9A292]">
                    {s.condition} · {s.city}
                  </div>
                </div>
                {s.estimatedValueNgn !== undefined && (
                  <div className="text-right font-mono text-sm">
                    <div className="text-[#B89122] dark:text-[#E0B94B] font-semibold tabular-nums">
                      Est. {formatPrice(s.estimatedValueNgn)}
                    </div>
                    {s.estimatedTopUpNgn !== undefined && s.mode === 'swap' && (
                      <div className="text-xs text-neutral-500 tabular-nums">
                        Top-Up {formatPrice(s.estimatedTopUpNgn)}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'shipments' && (
        <div className="space-y-3">
          {shipments.length === 0 ? (
            <p className="py-10 text-sm text-neutral-500">
              No logistics shipments yet. Book domestic or Nigeria–Saudi Arabia freight in Logistics.
            </p>
          ) : (
            shipments.map((sh) => (
              <div
                key={sh.id}
                className="p-5 rounded-2xl glass-panel flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="text-xs font-mono text-[#B89122] dark:text-[#E0B94B]">
                    {sh.trackingCode} · {sh.status.replace('_', ' ')}
                  </div>
                  <div className="font-semibold">{sh.cargoType}</div>
                  <div className="text-xs text-neutral-500 dark:text-[#A9A292]">
                    {sh.origin} → {sh.destination}
                  </div>
                </div>
                <div className="font-mono font-semibold tabular-nums">
                  {formatPrice(sh.quotedNgn)}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'saved' && (
        savedVehicles.length === 0 ? (
          <p className="py-10 text-sm text-neutral-500">No saved vehicles yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {savedVehicles.map((v) => (
              <VehicleCard key={v.id} vehicle={v} />
            ))}
          </div>
        )
      )}

      {tab === 'driver' && (
        <div className="rounded-2xl glass-panel p-6 space-y-4">
          <h3 className="font-display text-xl">Chauffeur &amp; Driver Dispatch Portal</h3>
          <p className="text-sm text-neutral-600 dark:text-[#A9A292]">
            Active drivers coordinate corporate retainers, airport meet-and-greet pickups, and interstate relief transfers. Message the Fleet Desk to register your FRSC license &amp; NIN credentials for dispatch assignments.
          </p>
          <button
            type="button"
            onClick={() => openChat('Driver Onboarding & Dispatch')}
            className="gold-button px-5 py-2.5 rounded-full text-xs font-semibold cursor-pointer"
          >
            Contact Fleet Dispatch Desk
          </button>
        </div>
      )}
    </div>
  );
};
