import React, { useState } from 'react';
import { ArrowRightLeft, Copy } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CurrencyCode } from '../types';

const CODES: CurrencyCode[] = ['NGN', 'USD', 'SAR', 'GBP', 'EUR'];

export const WalletPage: React.FC = () => {
  const { fxRates, currency, setCurrency, user, toast } = useApp();
  const [amount, setAmount] = useState<number>(1000000);
  const [fromCode, setFromCode] = useState<CurrencyCode>('NGN');
  const [toCode, setToCode] = useState<CurrencyCode>('SAR');

  const amountInNgn = amount / (fxRates[fromCode] || 1);
  const converted = amountInNgn * (fxRates[toCode] || 1);

  const referralCode = user ? `RKA-${user.uid.slice(0, 6).toUpperCase()}` : 'RKA-GUEST';

  const copyReferral = () => {
    navigator.clipboard?.writeText(referralCode);
    toast(`Referral code ${referralCode} copied.`);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10">
      <div>
        <p className="text-xs font-medium tracking-[0.16em] text-[#B89122] dark:text-[#E0B94B]">
          Settlement &amp; Multi-Currency Desk
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold mt-2 text-neutral-900 dark:text-[#F4F1EA]">
          Wallet &amp; FX Converter
        </h1>
        <p className="text-sm text-neutral-600 dark:text-[#A9A292] mt-2">
          Convert vehicle, chauffeur, and Nigeria–Saudi Arabia freight quotes across NGN, USD, SAR, GBP, and EUR.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-3xl glass-panel p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl">Currency Calculator</h2>
            <button
              type="button"
              onClick={() => {
                setFromCode(toCode);
                setToCode(fromCode);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B89122] dark:text-[#E6C78C] cursor-pointer"
            >
              <ArrowRightLeft className="w-3.5 h-3.5" />
              Swap
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs text-neutral-500 dark:text-[#A9A292] mb-1">Amount</label>
              <input
                type="number"
                min={0}
                value={amount}
                onChange={(e) => setAmount(Math.max(0, Number(e.target.value) || 0))}
                className="w-full px-3.5 py-2.5 text-lg font-mono tabular-nums rounded-xl bg-white dark:bg-[#171411] border border-neutral-200 dark:border-white/[0.12] text-neutral-900 dark:text-[#F5F1E9]"
              />
            </div>
            <div>
              <label className="block text-xs text-neutral-500 dark:text-[#A9A292] mb-1">From</label>
              <select
                value={fromCode}
                onChange={(e) => setFromCode(e.target.value as CurrencyCode)}
                className="w-full px-3 py-3 text-sm font-mono rounded-xl bg-white dark:bg-[#171411] border border-neutral-200 dark:border-white/[0.12] text-neutral-900 dark:text-[#F5F1E9]"
              >
                {CODES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="pt-4 border-t border-neutral-200 dark:border-white/10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <label className="block text-xs text-neutral-500 dark:text-[#A9A292] mb-1">Convert To</label>
              <select
                value={toCode}
                onChange={(e) => setToCode(e.target.value as CurrencyCode)}
                className="px-3 py-2 text-sm font-mono rounded-xl bg-white dark:bg-[#171411] border border-neutral-200 dark:border-white/[0.12] text-neutral-900 dark:text-[#F5F1E9]"
              >
                {CODES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="text-left sm:text-right">
              <div className="text-xs text-neutral-500 dark:text-[#9C978B]">Estimated Equivalent</div>
              <div className="font-mono text-3xl font-semibold tabular-nums text-[#B89122] dark:text-[#E6C78C]">
                {toCode} {converted.toLocaleString('en-US', { maximumFractionDigits: 2 })}
              </div>
            </div>
          </div>
        </div>

        <aside className="space-y-6">
          <div className="rounded-2xl glass-panel p-6 space-y-3">
            <div className="text-xs text-neutral-500 dark:text-[#9C978B]">Default Display Currency</div>
            <div className="flex flex-wrap gap-1.5">
              {CODES.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCurrency(c)}
                  className={`px-3 py-1.5 text-xs font-mono rounded-full cursor-pointer border ${
                    currency === c
                      ? 'bg-[#D4AF37] border-[#D4AF37] text-[#0B0A09] font-semibold'
                      : 'border-neutral-300 dark:border-white/15'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl glass-panel p-6 space-y-3">
            <div className="text-xs text-neutral-500 dark:text-[#9C978B]">Partner &amp; Referral Code</div>
            <div className="flex items-center justify-between gap-2 p-3 rounded-xl bg-white dark:bg-[#171411] border border-neutral-200 dark:border-white/[0.12]">
              <span className="font-mono text-sm font-semibold">{referralCode}</span>
              <button
                type="button"
                onClick={copyReferral}
                className="p-1.5 text-[#D4AF37] cursor-pointer"
                aria-label="Copy referral code"
              >
                <Copy className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-neutral-500 dark:text-[#9C978B]">
              Share with vehicle buyers or cargo shippers to earn priority dispatch credit.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
};
