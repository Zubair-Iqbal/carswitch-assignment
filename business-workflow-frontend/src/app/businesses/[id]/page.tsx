'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { getBusiness } from '@/lib/api';
import { Business, NextSteps } from '@/types';
import StageBadge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import NextStepsCard from '@/components/businesses/NextStepsCard';
import UpdateBusinessModal from '@/components/businesses/UpdateBusinessModal';
import ProgressModal from '@/components/businesses/ProgressModal';
import { formatDate, isTerminal } from '@/lib/utils';

function Field({ label, value }: { label: string; value?: string }) {
  return (
    <div>
      <p className="text-xs text-clay mb-0.5">{label}</p>
      <p className="text-sm text-bark font-medium">{value ?? <span className="text-clay/50">—</span>}</p>
    </div>
  );
}

export default function BusinessDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [business, setBusiness] = useState<Business | null>(null);
  const [nextSteps, setNextSteps] = useState<NextSteps | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showUpdate, setShowUpdate] = useState(false);
  const [showProgress, setShowProgress] = useState(false);

  async function load() {
    setLoading(true);
    setError('');
    try {
      const res = await getBusiness(id);
      if (!res.data) throw new Error(res.error ?? 'Not found');
      setBusiness(res.data);
      setNextSteps(res.nextSteps ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load business');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, [id]);

  if (loading) return (
    <div className="flex items-center justify-center py-32">
      <svg className="animate-spin w-6 h-6 text-clay" viewBox="0 0 24 24" fill="none">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
      </svg>
    </div>
  );

  if (error || !business) return (
    <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-4 text-sm text-red-700">
      {error || 'Business not found'}
    </div>
  );

  return (
    <div className="max-w-2xl flex flex-col gap-6">
      {/* Back */}
      <button onClick={() => router.back()} className="inline-flex items-center gap-1.5 text-sm text-clay hover:text-bark transition-colors">
        <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none">
          <path d="M10 3L5 8l5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
        Back
      </button>

      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-onyx tracking-tight">{business.name}</h1>
          <p className="text-xs font-mono text-clay mt-0.5">{business.id}</p>
        </div>
        <StageBadge stage={business.stage} />
      </div>

      {/* Fields */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-4 p-5 rounded-2xl bg-white border border-sand-dark shadow-card">
        <Field label="FEIN" value={business.fein} />
        <Field label="Industry" value={business.industry} />
        <Field label="Stage" value={business.stage} />
        <Field label="Contact Name" value={business.contact?.name} />
        <Field label="Contact Phone" value={business.contact?.phone} />
        <div />
        <div className="col-span-2 sm:col-span-1">
          <p className="text-xs text-clay mb-0.5">Created</p>
          <p className="text-sm text-bark">{formatDate(business.createdAt)}</p>
        </div>
        <div className="col-span-2 sm:col-span-1">
          <p className="text-xs text-clay mb-0.5">Last Updated</p>
          <p className="text-sm text-bark">{formatDate(business.updatedAt)}</p>
        </div>
      </div>

      {/* Next steps */}
      {nextSteps && <NextStepsCard nextSteps={nextSteps} />}

      {/* Actions */}
      <div className="flex items-center gap-2">
        {(!business.industry || !business.contact) && (
          <Button variant="secondary" onClick={() => setShowUpdate(true)}>
            <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none">
              <path d="M11 2l3 3-8 8H3v-3l8-8z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Edit Business
          </Button>
        )}
        {!isTerminal(business.stage) && (
          <Button onClick={() => setShowProgress(true)}>
            <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none">
              <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Progress Stage
          </Button>
        )}
      </div>

      {showUpdate && (
        <UpdateBusinessModal
          open
          onClose={() => setShowUpdate(false)}
          business={business}
          onUpdated={(b) => { setBusiness(b); setShowUpdate(false); load(); }}
        />
      )}

      {showProgress && nextSteps && (
        <ProgressModal
          open
          onClose={() => setShowProgress(false)}
          business={business}
          nextSteps={nextSteps}
          onProgressed={(b) => { setBusiness(b); setShowProgress(false); load(); }}
        />
      )}
    </div>
  );
}
