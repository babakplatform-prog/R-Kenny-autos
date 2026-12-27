import React from 'react';
import { X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BRAND } from '../data/catalog';

export const AuthModal: React.FC = () => {
  const { authModalOpen, setAuthModalOpen, signInWithGoogle } = useApp();

  if (!authModalOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Sign in to R.KENNY AUTOS"
    >
      <div className="relative w-full max-w-md glass-panel rounded-3xl p-7 shadow-2xl">
        <button
          type="button"
          onClick={() => setAuthModalOpen(false)}
          aria-label="Close sign in dialog"
          className="absolute top-4 right-4 p-2 text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-[#F5F1E9] cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex flex-col items-center text-center mb-6">
          <img
            src={BRAND.logoUrl}
            alt="R.KENNY AUTOS LTD logo"
            className="w-16 h-16 rounded-xl object-cover border border-[#D4AF37]/45 mb-4"
          />
          <h2 className="font-display text-2xl tracking-wide text-neutral-900 dark:text-[#F5F1E9]">
            Welcome Back
          </h2>
          <p className="text-sm text-neutral-600 dark:text-[#B5AFA2] mt-2 leading-relaxed">
            Sign in with your Google account to save bookings, track Nigeria–Saudi Arabia shipments, submit swap valuations, and message our concierge.
          </p>
        </div>

        <button
          type="button"
          onClick={signInWithGoogle}
          className="gold-button w-full py-3 px-4 rounded-full text-sm font-semibold flex items-center justify-center gap-3 cursor-pointer"
        >
          <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
            <path
              fill="currentColor"
              d="M21.35 11.1h-9.18v2.73h5.51c-.24 1.28-.96 2.36-2.05 3.09v2.57h3.32c1.94-1.79 3.06-4.42 3.06-7.53 0-.29-.03-.58-.06-.86z"
            />
            <path
              fill="currentColor"
              d="M12.17 22c2.77 0 5.09-.92 6.79-2.49l-3.32-2.57c-.92.62-2.09.99-3.47.99-2.67 0-4.93-1.8-5.74-4.22H3v2.65C4.69 19.72 8.16 22 12.17 22z"
            />
            <path
              fill="currentColor"
              d="M6.43 13.71a5.9 5.9 0 0 1 0-3.77V7.29H3a9.97 9.97 0 0 0 0 9.07l3.43-2.65z"
            />
            <path
              fill="currentColor"
              d="M12.17 5.72c1.5 0 2.85.52 3.91 1.53l2.93-2.93C17.26 2.68 14.94 1.7 12.17 1.7 8.16 1.7 4.69 3.98 3 7.29l3.43 2.65c.81-2.42 3.07-4.22 5.74-4.22z"
            />
          </svg>
          Continue with Google
        </button>

        <p className="mt-5 text-xs text-center text-neutral-500 dark:text-neutral-400">
          By continuing, you agree to the R.KENNY AUTOS LTD Terms of Service and Privacy Policy.
        </p>
      </div>
    </div>
  );
};
