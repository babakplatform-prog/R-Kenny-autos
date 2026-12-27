import React, { useEffect, useState } from 'react';
import {
  addDoc,
  collection,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { Check, Plus, Shield, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { db, handleFirestoreError, OperationType } from '../services/firebase';
import {
  BookingRecord,
  PartnerProfile,
  ShipmentRecord,
  ShipmentStatus,
  SwapRequestRecord,
  VehicleListing,
} from '../types';
import { MEDIA } from '../data/catalog';

export const AdminPage: React.FC = () => {
  const { user, isAdmin, authReady, setAuthModalOpen, formatPrice, refreshVehicles, toast } =
    useApp();

  const [pendingVehicles, setPendingVehicles] = useState<VehicleListing[]>([]);
  const [partners, setPartners] = useState<PartnerProfile[]>([]);
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [swaps, setSwaps] = useState<SwapRequestRecord[]>([]);
  const [shipments, setShipments] = useState<ShipmentRecord[]>([]);
  const [rejectionNotes, setRejectionNotes] = useState<Record<string, string>>({});

  const [newTitle, setNewTitle] = useState('');
  const [newMake, setNewMake] = useState('');
  const [newModel, setNewModel] = useState('');
  const [newYear, setNewYear] = useState(2024);
  const [newPrice, setNewPrice] = useState(85000000);
  const [newCity, setNewCity] = useState('Lagos');
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    if (!authReady || !user || !isAdmin) return;

    const unsubV = onSnapshot(
      query(collection(db, 'vehicles'), limit(50)),
      (snap) => {
        setPendingVehicles(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<VehicleListing, 'id'>) })),
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'vehicles'),
    );

    const unsubP = onSnapshot(
      query(collection(db, 'partners'), limit(40)),
      (snap) => {
        setPartners(snap.docs.map((d) => d.data() as PartnerProfile));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'partners'),
    );

    const unsubB = onSnapshot(
      query(collection(db, 'bookings'), limit(40)),
      (snap) => {
        setBookings(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<BookingRecord, 'id'>) })));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'bookings'),
    );

    const unsubS = onSnapshot(
      query(collection(db, 'swapRequests'), limit(40)),
      (snap) => {
        setSwaps(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<SwapRequestRecord, 'id'>) })));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'swapRequests'),
    );

    const unsubSh = onSnapshot(
      query(collection(db, 'shipments'), limit(40)),
      (snap) => {
        setShipments(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ShipmentRecord, 'id'>) })));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'shipments'),
    );

    return () => {
      unsubV();
      unsubP();
      unsubB();
      unsubS();
      unsubSh();
    };
  }, [authReady, user, isAdmin]);

  if (!user) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center space-y-4">
        <Shield className="w-8 h-8 text-[#D4AF37] mx-auto" />
        <h1 className="font-display text-3xl">Admin Console</h1>
        <p className="text-sm text-neutral-500">
          Sign in with an authorized administrator account to approve partner vehicles, inspect KYC, and manage logistics.
        </p>
        <button
          type="button"
          onClick={() => setAuthModalOpen(true)}
          className="gold-button px-5 py-2.5 text-sm font-semibold rounded-md cursor-pointer"
        >
          Sign In
        </button>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center space-y-4">
        <h1 className="font-display text-3xl">Restricted Area</h1>
        <p className="text-sm text-neutral-500">
          This command center is limited to R.KENNY AUTOS LTD administrators.
        </p>
      </div>
    );
  }

  const handleVehicleApproval = async (
    vehicleId: string,
    status: 'approved' | 'rejected' | 'sold',
  ) => {
    try {
      const reason = rejectionNotes[vehicleId]?.trim();
      await updateDoc(doc(db, 'vehicles', vehicleId), {
        status,
        ...(status === 'rejected' && reason ? { rejectionReason: reason.slice(0, 300) } : {}),
        updatedAt: serverTimestamp(),
      });
      toast(`Vehicle marked ${status}.`);
      refreshVehicles();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `vehicles/${vehicleId}`);
    }
  };

  const togglePartnerStatus = async (p: PartnerProfile) => {
    const nextStatus = p.status === 'live' ? 'suspended' : 'live';
    try {
      await updateDoc(doc(db, 'partners', p.uid), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
      toast(`${p.businessName} set to ${nextStatus}.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `partners/${p.uid}`);
    }
  };

  const updateBookingStatus = async (id: string, status: BookingRecord['status']) => {
    try {
      await updateDoc(doc(db, 'bookings', id), { status, updatedAt: serverTimestamp() });
      toast(`Booking marked ${status}.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `bookings/${id}`);
    }
  };

  const updateSwapStatus = async (id: string, status: SwapRequestRecord['status']) => {
    try {
      await updateDoc(doc(db, 'swapRequests', id), { status, updatedAt: serverTimestamp() });
      toast(`Swap request marked ${status}.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `swapRequests/${id}`);
    }
  };

  const updateShipmentStatus = async (sh: ShipmentRecord, status: ShipmentStatus) => {
    try {
      await updateDoc(doc(db, 'shipments', sh.id), { status, updatedAt: serverTimestamp() });
      await setDoc(doc(db, 'trackingEvents', sh.trackingCode), {
        trackingCode: sh.trackingCode,
        corridor: sh.corridor,
        mode: sh.mode,
        origin: sh.origin,
        destination: sh.destination,
        status,
        etaLabel: status === 'delivered' ? 'Completed' : 'Status Updated',
        lastLocation: `${sh.origin} → ${sh.destination} (${status.replace('_', ' ')})`,
        updatedAt: serverTimestamp(),
      });
      toast(`${sh.trackingCode} updated to ${status.replace('_', ' ')}.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `shipments/${sh.id}`);
    }
  };

  const handleAddVehicle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newMake.trim() || !newModel.trim()) return;
    setAdding(true);
    try {
      await addDoc(collection(db, 'vehicles'), {
        title: newTitle.trim().slice(0, 140),
        make: newMake.trim().slice(0, 60),
        model: newModel.trim().slice(0, 60),
        year: newYear,
        condition: 'Foreign Used',
        serviceType: 'both',
        priceNgn: newPrice,
        dailyHireNgn: Math.round(newPrice * 0.0025),
        city: newCity,
        mileageKm: 12000,
        transmission: 'Automatic',
        fuel: 'Petrol',
        imageUrl: MEDIA.landCruiser,
        status: 'approved',
        ownerId: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setNewTitle('');
      setNewMake('');
      setNewModel('');
      toast('Vehicle added to live showroom.');
      refreshVehicles();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'vehicles');
    } finally {
      setAdding(false);
    }
  };

  const vehiclesAwaitingReview = pendingVehicles.filter((v) => v.status === 'pending');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-12">
      <div>
        <p className="text-xs font-medium tracking-[0.16em] text-[#B89122] dark:text-[#E0B94B]">
          Operations Command Center
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold mt-2">
          R.KENNY AUTOS Admin
        </h1>
      </div>

      {/* Partner Vehicle Approval Queue */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl">
          Vehicle Approval Queue ({vehiclesAwaitingReview.length} pending · {pendingVehicles.length} total)
        </h2>
        <div className="space-y-3">
          {pendingVehicles.map((v) => (
            <div
              key={v.id}
              className="p-5 rounded-2xl glass-panel flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="flex items-center gap-4 min-w-0">
                <img
                  src={v.imageUrl}
                  alt={v.title}
                  className="w-20 h-16 rounded object-cover shrink-0 bg-[#14171F]"
                />
                <div className="min-w-0 space-y-1">
                  <div className="text-xs font-mono text-[#D4AF37]">
                    {v.status.toUpperCase()} · {v.sellerName || 'Partner'} · {v.city}
                  </div>
                  <div className="font-semibold truncate">{v.title}</div>
                  <div className="text-xs text-neutral-500 font-mono tabular-nums">
                    {formatPrice(v.priceNgn)} · {v.year} · {v.condition}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {v.status === 'pending' && (
                  <input
                    type="text"
                    placeholder="Rejection note (optional)"
                    value={rejectionNotes[v.id] || ''}
                    onChange={(e) =>
                      setRejectionNotes((prev) => ({ ...prev, [v.id]: e.target.value }))
                    }
                    className="px-3 py-1.5 text-xs rounded-lg bg-white dark:bg-[#171411] border border-neutral-200 dark:border-white/[0.12] text-neutral-900 dark:text-[#F5F1E9]"
                  />
                )}
                <button
                  type="button"
                  onClick={() => handleVehicleApproval(v.id, 'approved')}
                  className="px-3.5 py-1.5 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  Approve
                </button>
                <button
                  type="button"
                  onClick={() => handleVehicleApproval(v.id, 'rejected')}
                  className="px-3.5 py-1.5 rounded bg-red-600/90 hover:bg-red-700 text-white text-xs font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Verified Partners Directory */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl">Verified Partner Accounts ({partners.length})</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {partners.map((p) => (
            <div
              key={p.uid}
              className="p-5 rounded-2xl glass-panel flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3 min-w-0">
                {p.selfieDataUrl && (
                  <img
                    src={p.selfieDataUrl}
                    alt={p.businessName}
                    className="w-12 h-12 rounded-full object-cover border border-[#D4AF37]/50 shrink-0"
                  />
                )}
                <div className="min-w-0 space-y-0.5">
                  <div className="font-semibold truncate">{p.businessName}</div>
                  <div className="text-xs text-neutral-500 font-mono">
                    {p.tier.toUpperCase()} · NIN ••••{p.ninLast4} · {p.status.toUpperCase()}
                  </div>
                  <div className="text-xs text-neutral-500 truncate">
                    {p.city} · {p.phone} · Ref: {p.paystackReference}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => togglePartnerStatus(p)}
                className="px-3 py-1.5 text-xs rounded border border-neutral-300 dark:border-white/15 hover:border-[#D4AF37] cursor-pointer shrink-0"
              >
                {p.status === 'live' ? 'Suspend' : 'Reactivate'}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Quick Direct Publish */}
      <section className="rounded-3xl glass-panel p-6 space-y-4">
        <h2 className="font-display text-xl flex items-center gap-2">
          <Plus className="w-4 h-4 text-[#D4AF37]" />
          Publish Official Showroom Vehicle
        </h2>
        <form onSubmit={handleAddVehicle} className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <input
            required
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Listing Title"
            className="sm:col-span-2 px-3 py-2 text-sm rounded-xl bg-white dark:bg-[#171411] border border-neutral-200 dark:border-white/[0.12] text-neutral-900 dark:text-[#F5F1E9]"
          />
          <input
            required
            value={newMake}
            onChange={(e) => setNewMake(e.target.value)}
            placeholder="Make"
            className="px-3 py-2 text-sm rounded-xl bg-white dark:bg-[#171411] border border-neutral-200 dark:border-white/[0.12] text-neutral-900 dark:text-[#F5F1E9]"
          />
          <input
            required
            value={newModel}
            onChange={(e) => setNewModel(e.target.value)}
            placeholder="Model"
            className="px-3 py-2 text-sm rounded-xl bg-white dark:bg-[#171411] border border-neutral-200 dark:border-white/[0.12] text-neutral-900 dark:text-[#F5F1E9]"
          />
          <input
            type="number"
            value={newYear}
            onChange={(e) => setNewYear(Number(e.target.value) || 2024)}
            className="px-3 py-2 text-sm font-mono rounded-xl bg-white dark:bg-[#171411] border border-neutral-200 dark:border-white/[0.12] text-neutral-900 dark:text-[#F5F1E9]"
          />
          <input
            type="number"
            value={newPrice}
            onChange={(e) => setNewPrice(Number(e.target.value) || 0)}
            placeholder="Price NGN"
            className="px-3 py-2 text-sm font-mono rounded-xl bg-white dark:bg-[#171411] border border-neutral-200 dark:border-white/[0.12] text-neutral-900 dark:text-[#F5F1E9]"
          />
          <select
            value={newCity}
            onChange={(e) => setNewCity(e.target.value)}
            className="px-3 py-2 text-sm rounded-xl bg-white dark:bg-[#171411] border border-neutral-200 dark:border-white/[0.12] text-neutral-900 dark:text-[#F5F1E9]"
          >
            <option>Lagos</option>
            <option>Abuja</option>
            <option>Ilorin</option>
          </select>
          <button
            type="submit"
            disabled={adding}
            className="gold-button px-4 py-2 text-xs font-semibold rounded-full cursor-pointer disabled:opacity-50"
          >
            {adding ? 'Saving...' : 'Publish'}
          </button>
        </form>
      </section>

      {/* Bookings Queue */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl">Bookings Queue ({bookings.length})</h2>
        <div className="space-y-2">
          {bookings.map((b) => (
            <div
              key={b.id}
              className="p-4 rounded-2xl glass-panel flex flex-wrap items-center justify-between gap-4 text-sm"
            >
              <div>
                <div className="font-mono text-xs text-neutral-500">{b.reference} · {b.kind}</div>
                <div className="font-medium">{b.itemTitle}</div>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-mono tabular-nums text-[#D4AF37]">{formatPrice(b.amountNgn)}</span>
                <select
                  value={b.status}
                  onChange={(e) => updateBookingStatus(b.id, e.target.value as BookingRecord['status'])}
                  className="px-2.5 py-1.5 text-xs rounded-lg bg-white dark:bg-[#171411] border border-neutral-200 dark:border-white/[0.12] text-neutral-900 dark:text-[#F5F1E9]"
                >
                  <option value="pending">pending</option>
                  <option value="confirmed">confirmed</option>
                  <option value="in_progress">in_progress</option>
                  <option value="completed">completed</option>
                  <option value="cancelled">cancelled</option>
                </select>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Swap Requests */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl">Swap &amp; Sell Requests ({swaps.length})</h2>
        <div className="space-y-2">
          {swaps.map((s) => (
            <div
              key={s.id}
              className="p-4 rounded-2xl glass-panel flex flex-wrap items-center justify-between gap-4 text-sm"
            >
              <div>
                <div className="font-mono text-xs text-neutral-500">{s.mode.toUpperCase()} · {s.city}</div>
                <div className="font-medium">{s.currentYear} {s.currentVehicle}</div>
              </div>
              <select
                value={s.status}
                onChange={(e) => updateSwapStatus(s.id, e.target.value as SwapRequestRecord['status'])}
                className="px-2.5 py-1.5 text-xs rounded-lg bg-white dark:bg-[#171411] border border-neutral-200 dark:border-white/[0.12] text-neutral-900 dark:text-[#F5F1E9]"
              >
                <option value="pending">pending</option>
                <option value="reviewed">reviewed</option>
                <option value="accepted">accepted</option>
                <option value="declined">declined</option>
              </select>
            </div>
          ))}
        </div>
      </section>

      {/* Shipments */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl">Logistics Waybills ({shipments.length})</h2>
        <div className="space-y-2">
          {shipments.map((sh) => (
            <div
              key={sh.id}
              className="p-4 rounded-2xl glass-panel flex flex-wrap items-center justify-between gap-4 text-sm"
            >
              <div>
                <div className="font-mono text-xs text-[#D4AF37]">{sh.trackingCode}</div>
                <div className="font-medium">{sh.cargoType} · {sh.origin} → {sh.destination}</div>
              </div>
              <select
                value={sh.status}
                onChange={(e) => updateShipmentStatus(sh, e.target.value as ShipmentStatus)}
                className="px-2.5 py-1.5 text-xs rounded-lg bg-white dark:bg-[#171411] border border-neutral-200 dark:border-white/[0.12] text-neutral-900 dark:text-[#F5F1E9]"
              >
                <option value="booked">booked</option>
                <option value="pickup_scheduled">pickup_scheduled</option>
                <option value="customs_clearance">customs_clearance</option>
                <option value="in_transit">in_transit</option>
                <option value="arrived_hub">arrived_hub</option>
                <option value="delivered">delivered</option>
              </select>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
