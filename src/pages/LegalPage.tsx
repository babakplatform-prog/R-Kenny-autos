import React from 'react';
import { deleteDoc, doc } from 'firebase/firestore';
import { BRAND } from '../data/catalog';
import { useApp } from '../context/AppContext';
import { db } from '../services/firebase';

export const LegalPage: React.FC<{ kind: 'privacy' | 'terms' | 'delete' }> = ({ kind }) => {
  const { user, signOutUser, toast } = useApp();

  const handleDeleteProfile = async () => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, 'users', user.uid));
      await signOutUser();
      toast('Your profile record has been deleted.', 'neutral');
    } catch {
      toast('Unable to delete profile automatically. Contact concierge@rkennyautos.com.', 'error');
    }
  };

  if (kind === 'privacy') {
    return (
      <article className="max-w-3xl mx-auto px-4 sm:px-6 py-16 space-y-6 text-sm leading-relaxed text-neutral-700 dark:text-[#C7C1B5]">
        <h1 className="font-display text-3xl text-neutral-900 dark:text-[#F4F1EA]">
          Privacy Policy
        </h1>
        <p>
          {BRAND.name} respects your privacy. Personal account details, booking itineraries, trade-in vehicle submissions, and shipment manifests are isolated strictly to your authenticated account and authorized dispatch staff.
        </p>
        <p>
          Public waybill tracking exposes only sanitized non-personal logistics status updates (tracking code, route corridor, hub location, and estimated arrival). We never sell customer information to third parties.
        </p>
        <p>For privacy requests, contact {BRAND.email} or call {BRAND.phoneDisplay}.</p>
      </article>
    );
  }

  if (kind === 'terms') {
    return (
      <article className="max-w-3xl mx-auto px-4 sm:px-6 py-16 space-y-6 text-sm leading-relaxed text-neutral-700 dark:text-[#C7C1B5]">
        <h1 className="font-display text-3xl text-neutral-900 dark:text-[#F4F1EA]">
          Terms of Service
        </h1>
        <p>
          All vehicle purchase prices, swap valuations, car hire rates, chauffeur retainers, ride fares, and Nigeria–Saudi Arabia freight quotes shown online are indicative until verified by our inspection and customs clearance desks.
        </p>
        <p>
          International imports and exports must comply with Nigerian Customs Service regulations, SONCAP/Form M guidelines where applicable, and Saudi Arabian SABER/customs requirements.
        </p>
      </article>
    );
  }

  return (
    <article className="max-w-2xl mx-auto px-4 sm:px-6 py-16 space-y-6 text-sm leading-relaxed text-neutral-700 dark:text-[#C7C1B5]">
      <h1 className="font-display text-3xl text-neutral-900 dark:text-[#F4F1EA]">
        Delete Account &amp; Data
      </h1>
      <p>
        You may delete your {BRAND.name} profile document at any time. Completed invoices or customs shipping records required by law may be retained offline for compliance purposes.
      </p>
      {user ? (
        <button
          type="button"
          onClick={handleDeleteProfile}
          className="px-5 py-2.5 rounded-md bg-red-600 hover:bg-red-700 text-white text-xs font-semibold cursor-pointer"
        >
          Delete My Profile Data
        </button>
      ) : (
        <p className="text-xs text-neutral-500">
          Please sign in to remove your stored account profile, or email {BRAND.email}.
        </p>
      )}
    </article>
  );
};
