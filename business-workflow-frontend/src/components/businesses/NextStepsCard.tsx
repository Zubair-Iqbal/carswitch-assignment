import { NextSteps } from '@/types';
import clsx from 'clsx';

interface Props {
  nextSteps: NextSteps;
}

export default function NextStepsCard({ nextSteps }: Props) {
  const isTerminal = nextSteps.possibleNextStages.length === 0;

  return (
    <div
      className={clsx(
        'rounded-xl border p-4',
        isTerminal ? 'bg-zinc-50 border-zinc-200' : 'bg-amber-50 border-amber-200',
      )}
    >
      <div className="flex items-start gap-3">
        <div
          className={clsx(
            'mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full',
            isTerminal ? 'bg-zinc-200' : 'bg-amber-200',
          )}
        >
          {isTerminal ? (
            <svg className="w-3.5 h-3.5 text-zinc-600" viewBox="0 0 16 16" fill="none">
              <path d="M8 4v4l3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.5"/>
            </svg>
          ) : (
            <svg className="w-3.5 h-3.5 text-amber-700" viewBox="0 0 16 16" fill="none">
              <path d="M8 3v5l3 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.5"/>
            </svg>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <p
            className={clsx(
              'text-xs font-semibold uppercase tracking-wide mb-1',
              isTerminal ? 'text-zinc-500' : 'text-amber-700',
            )}
          >
            {isTerminal ? 'Terminal State' : 'Next Steps'}
          </p>
          <p className="text-sm text-bark leading-relaxed">{nextSteps.description}</p>

          {nextSteps.possibleNextStages.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1">
              {nextSteps.possibleNextStages.map((s) => (
                <span
                  key={s}
                  className="inline-block bg-white border border-amber-200 text-amber-800 text-xs font-medium px-2 py-0.5 rounded-full"
                >
                  {s}
                </span>
              ))}
            </div>
          )}

          {nextSteps.requiredFields.length > 0 && (
            <div className="mt-2">
              <p className="text-xs font-medium text-bark mb-1">Required fields:</p>
              <div className="flex flex-wrap gap-1">
                {nextSteps.requiredFields.map((f) => (
                  <span
                    key={f}
                    className="inline-block bg-red-50 border border-red-200 text-red-700 text-xs font-mono px-2 py-0.5 rounded-full"
                  >
                    {f}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
