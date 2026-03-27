'use client';

import { useState } from 'react';
import Modal from '@/components/ui/Modal';
import StageBadge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import NextStepsCard from './NextStepsCard';
import UpdateBusinessModal from './UpdateBusinessModal';
import ProgressModal from './ProgressModal';
import { Business, NextSteps } from '@/types';
import { formatDate, isTerminal } from '@/lib/utils';

interface Props {
  open: boolean;
  onClose: () => void;
  business: Business;
  nextSteps: NextSteps;
  onUpdated: (b: Business) => void;
}

function Field({ label, value }: { label: string; value?: string }) {
  if (!value) return null;
  return (
    <div>
      <p className="text-xs text-clay mb-0.5">{label}</p>
      <p className="text-sm text-bark font-medium">{value}</p>
    </div>
  );
}

export default function BusinessDetailModal({ open, onClose, business, nextSteps, onUpdated }: Props) {
  const [showUpdate, setShowUpdate] = useState(false);
  const [showProgress, setShowProgress] = useState(false);

  const [current, setCurrent] = useState<Business>(business);
  const [currentNextSteps, setCurrentNextSteps] = useState<NextSteps>(nextSteps);

  // Sync when parent re-opens with fresh data
  if (business.updatedAt !== current.updatedAt) {
    setCurrent(business);
    setCurrentNextSteps(nextSteps);
  }

  function handleUpdated(b: Business) {
    setCurrent(b);
    onUpdated(b);
  }

  function handleProgressed(b: Business) {
    // nextSteps will come from the API response — store inline
    setCurrent(b);
    onUpdated(b);
  }

  return (
    <>
      <Modal open={open} onClose={onClose} title="Business Detail" size="lg">
        <div className="flex flex-col gap-5">
          {/* Header row */}
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="text-lg font-semibold text-onyx">{current.name}</h3>
              <p className="text-xs text-clay font-mono mt-0.5">ID: {current.id}</p>
            </div>
            <StageBadge stage={current.stage} />
          </div>

          {/* Fields grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-4 p-4 rounded-xl bg-pampas border border-sand-dark">
            <Field label="FEIN" value={current.fein} />
            <Field label="Industry" value={current.industry ?? '—'} />
            <Field label="Stage" value={current.stage} />
            <Field label="Contact Name" value={current.contact?.name ?? '—'} />
            <Field label="Contact Phone" value={current.contact?.phone ?? '—'} />
            <div className="col-span-2 sm:col-span-1">
              <p className="text-xs text-clay mb-0.5">Created</p>
              <p className="text-sm text-bark">{formatDate(current.createdAt)}</p>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <p className="text-xs text-clay mb-0.5">Last Updated</p>
              <p className="text-sm text-bark">{formatDate(current.updatedAt)}</p>
            </div>
          </div>

          {/* Next steps */}
          <NextStepsCard nextSteps={currentNextSteps} />

          {/* Actions */}
          <div className="flex items-center gap-2 pt-1">
            {(!current.industry || !current.contact) && (
              <Button variant="secondary" size="sm" onClick={() => setShowUpdate(true)}>
                <svg className="w-3.5 h-3.5" viewBox="0 0 16 16" fill="none">
                  <path d="M11 2l3 3-8 8H3v-3l8-8z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                Edit
              </Button>
            )}
            {!isTerminal(current.stage) && (
              <Button size="sm" onClick={() => setShowProgress(true)}>
                <svg className="w-3.5 h-3.5" viewBox="0 0 16 16" fill="none">
                  <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                Progress Stage
              </Button>
            )}
          </div>
        </div>
      </Modal>

      <UpdateBusinessModal
        open={showUpdate}
        onClose={() => setShowUpdate(false)}
        business={current}
        onUpdated={(b) => { handleUpdated(b); setShowUpdate(false); }}
      />

      <ProgressModal
        open={showProgress}
        onClose={() => setShowProgress(false)}
        business={current}
        nextSteps={currentNextSteps}
        onProgressed={(b) => { handleProgressed(b); setShowProgress(false); }}
      />
    </>
  );
}
