import clsx from 'clsx';
import { WorkflowStage } from '@/types';
import { STAGE_COLORS } from '@/lib/utils';

interface Props {
  stage: WorkflowStage;
  size?: 'sm' | 'md';
}

export default function StageBadge({ stage, size = 'md' }: Props) {
  const { bg, text, dot } = STAGE_COLORS[stage];
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1.5 rounded-full font-medium',
        bg, text,
        size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs',
      )}
    >
      <span className={clsx('rounded-full shrink-0', dot, size === 'sm' ? 'w-1.5 h-1.5' : 'w-2 h-2')} />
      {stage}
    </span>
  );
}
