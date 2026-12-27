import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Scale, Car } from 'lucide-react';
import { VehicleListing } from '../types';
import { useApp } from '../context/AppContext';

interface VehicleCardProps {
  vehicle: VehicleListing;
  showCompare?: boolean;
}

export const VehicleCard: React.FC<VehicleCardProps> = ({ vehicle, showCompare = false }) => {
  const { formatPrice, savedIds, toggleSaved, compareIds, toggleCompare } = useApp();
  const [imgFailed, setImgFailed] = useState(false);

  const isSaved = savedIds.includes(vehicle.id);
  const isCompared = compareIds.includes(vehicle.id);

  return (
    <article className="group flex flex-col h-full rounded-2xl overflow-hidden glass-panel transition-all duration-200 hover:-translate-y-0.5 hover:border-[#D4AF37]/50 shadow-sm hover:shadow-xl">
      <Link to={`/listing/${vehicle.id}`} className="relative block aspect-[4/3] overflow-hidden bg-[#171411]">
        {!imgFailed ? (
          <img
            src={vehicle.imageUrl}
            alt={vehicle.title}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#1C1814] to-[#0D0B09] text-[#D4AF37] p-4 text-center">
            <Car className="w-8 h-8 mb-2 opacity-70" />
            <span className="text-xs text-[#F5F1E9]/80">{vehicle.title}</span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
        <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between text-[11px] text-white/95">
          <span>
            {vehicle.condition} · {vehicle.city}
          </span>
          {vehicle.serviceType === 'both' && <span>Sale &amp; Hire</span>}
          {vehicle.serviceType === 'hire' && <span>Hire Only</span>}
        </div>
      </Link>

      <div className="flex flex-col flex-1 p-4 sm:p-5 gap-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs text-neutral-500 dark:text-[#A9A292]">
              {vehicle.make} · {vehicle.year} · {vehicle.mileageKm.toLocaleString()} km
            </p>
            <Link
              to={`/listing/${vehicle.id}`}
              className="mt-1 block text-base font-semibold text-neutral-900 dark:text-[#F5F1E9] hover:text-[#B89122] dark:hover:text-[#E6C78C] transition-colors truncate"
            >
              {vehicle.title}
            </Link>
          </div>
          <button
            type="button"
            onClick={() => toggleSaved(vehicle.id)}
            aria-label={isSaved ? 'Remove from saved' : 'Save vehicle'}
            className={`p-2 rounded-full shrink-0 transition-colors cursor-pointer ${
              isSaved
                ? 'text-[#D4AF37] bg-[#D4AF37]/10'
                : 'text-neutral-400 hover:text-[#D4AF37]'
            }`}
          >
            <Heart className={`w-4 h-4 ${isSaved ? 'fill-[#D4AF37]' : ''}`} />
          </button>
        </div>

        <div className="text-xs text-neutral-500 dark:text-[#9C978B]">
          {vehicle.transmission} · {vehicle.fuel} · {vehicle.seats} seats
        </div>

        <div className="mt-auto pt-3 border-t border-neutral-200/70 dark:border-white/[0.08] flex items-end justify-between gap-2">
          <div>
            <div className="text-sm sm:text-base font-mono font-semibold tabular-nums text-neutral-900 dark:text-[#E6C78C]">
              {vehicle.serviceType === 'hire'
                ? `${formatPrice(vehicle.dailyHireNgn)} / day`
                : formatPrice(vehicle.priceNgn)}
            </div>
            {vehicle.serviceType === 'both' && (
              <div className="text-xs font-mono tabular-nums text-neutral-500 dark:text-[#A9A292]">
                Hire {formatPrice(vehicle.dailyHireNgn)} / day
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {showCompare && (
              <button
                type="button"
                onClick={() => toggleCompare(vehicle.id)}
                aria-label="Compare vehicle"
                className={`p-2 rounded-full border text-xs transition-colors cursor-pointer ${
                  isCompared
                    ? 'border-[#D4AF37] bg-[#D4AF37]/15 text-[#D4AF37]'
                    : 'border-neutral-200 dark:border-white/15 text-neutral-500 dark:text-neutral-400 hover:border-[#D4AF37]/45'
                }`}
              >
                <Scale className="w-3.5 h-3.5" />
              </button>
            )}
            <Link
              to={`/listing/${vehicle.id}`}
              className="text-xs font-semibold text-neutral-900 dark:text-[#F5F1E9] hover:text-[#B89122] dark:hover:text-[#E6C78C] whitespace-nowrap"
            >
              View Details
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
};
