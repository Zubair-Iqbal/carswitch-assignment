import { WorkflowStage } from '@/types';

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const STAGE_COLORS: Record<WorkflowStage, { bg: string; text: string; dot: string }> = {
  'New':              { bg: 'bg-gray-100',       text: 'text-gray-600',       dot: 'bg-gray-400' },
  'Market Approved':  { bg: 'bg-blue-50',        text: 'text-blue-700',       dot: 'bg-blue-500' },
  'Market Declined':  { bg: 'bg-red-50',         text: 'text-red-700',        dot: 'bg-red-500' },
  'Sales Approved':   { bg: 'bg-green-50',       text: 'text-green-700',      dot: 'bg-green-500' },
  'Won':              { bg: 'bg-amber-50',       text: 'text-amber-700',      dot: 'bg-amber-500' },
  'Lost':             { bg: 'bg-zinc-100',       text: 'text-zinc-600',       dot: 'bg-zinc-500' },
};

export const STAGE_ORDER: WorkflowStage[] = [
  'New',
  'Market Approved',
  'Market Declined',
  'Sales Approved',
  'Won',
  'Lost',
];

export function isTerminal(stage: WorkflowStage): boolean {
  return stage === 'Market Declined' || stage === 'Won' || stage === 'Lost';
}
