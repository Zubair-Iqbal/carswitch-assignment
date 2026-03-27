'use client';

import { useState } from 'react';
import Modal from '@/components/ui/Modal';
import Select from '@/components/ui/Select';
import Button from '@/components/ui/Button';
import { useToast } from '@/components/ui/Toast';
import { progressBusiness } from '@/lib/api';
import { Business, NextSteps, WorkflowStage } from '@/types';

interface Props {
  open: boolean;
  onClose: () => void;
  business: Business;
  nextSteps: NextSteps;
  onProgressed: (b: Business) => void;
}

const DECLINED_INDUSTRIES = ['wholesale', 'services'];

export default function ProgressModal({ open, onClose, business, nextSteps, onProgressed }: Props) {
  const [targetStage, setTargetStage] = useState<WorkflowStage | ''>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { toast } = useToast();

  const possibleStages = nextSteps.possibleNextStages as WorkflowStage[];
  const missingFields = nextSteps.requiredFields;

  // Warn about auto-decline
  const willAutoDecline =
    business.stage === 'New' &&
    targetStage === 'Market Approved' &&
    business.industry &&
    DECLINED_INDUSTRIES.includes(business.industry);

  const canSubmit = targetStage !== '' && missingFields.length === 0;

  async function handleSubmit() {
    if (!targetStage) return;
    setLoading(true);
    setError('');
    try {
      const res = await progressBusiness(business.id, targetStage);
      if (!res.success || !res.data) {
        setError(res.error ?? 'Failed to progress business');
        return;
      }
      toast(`Business moved to "${res.data.stage}"`);
      onProgressed(res.data);
      setTargetStage('');
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unexpected error');
    } finally {
      setLoading(false);
    }
  }

  function handleClose() {
    setTargetStage('');
    setError('');
    onClose();
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Progress Workflow"
      description={`Move "${business.name}" to next stage`}
      size="sm"
    >
      <div className="flex flex-col gap-4">
        {missingFields.length > 0 ? (
          <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3">
            <p className="text-sm font-medium text-red-700 mb-1.5">Cannot progress — missing required fields:</p>
            <div className="flex flex-wrap gap-1">
              {missingFields.map((f) => (
                <span key={f} className="text-xs font-mono bg-red-100 text-red-700 px-2 py-0.5 rounded-full">{f}</span>
              ))}
            </div>
            <p className="mt-2 text-xs text-red-600">
              Use <strong>Edit Business</strong> to set these fields first.
            </p>
          </div>
        ) : (
          <>
            <Select
              label="Target Stage"
              placeholder="Select next stage"
              value={targetStage}
              onChange={(e) => { setTargetStage(e.target.value as WorkflowStage); setError(''); }}
              options={possibleStages.map((s) => ({ value: s, label: s }))}
            />

            {willAutoDecline && (
              <div className="rounded-lg bg-amber-50 border border-amber-200 px-3 py-2.5 text-sm text-amber-800">
                <strong>Note:</strong> Industry &quot;{business.industry}&quot; is not market-approved.
                This business will be automatically moved to <strong>Market Declined</strong>.
              </div>
            )}

            {error && (
              <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2.5 text-sm text-red-700">{error}</div>
            )}

            <div className="flex justify-end gap-2 pt-1">
              <Button variant="secondary" type="button" onClick={handleClose}>Cancel</Button>
              <Button
                onClick={handleSubmit}
                loading={loading}
                disabled={!canSubmit}
              >
                Confirm
              </Button>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}
