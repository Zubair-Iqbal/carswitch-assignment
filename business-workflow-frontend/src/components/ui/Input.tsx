import { InputHTMLAttributes, forwardRef } from 'react';
import clsx from 'clsx';

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
}

const Input = forwardRef<HTMLInputElement, Props>(
  ({ label, error, hint, className, id, ...props }, ref) => {
    const inputId = id ?? label?.toLowerCase().replace(/\s+/g, '-');
    return (
      <div className="flex flex-col gap-1">
        {label && (
          <label htmlFor={inputId} className="text-xs font-medium text-bark">
            {label}
            {props.required && <span className="text-terracotta ml-0.5">*</span>}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          className={clsx(
            'w-full rounded-lg border bg-white px-3 py-2 text-sm text-bark placeholder-clay transition-colors',
            'focus:outline-none focus:ring-2 focus:ring-terracotta focus:ring-offset-0 focus:border-terracotta',
            error ? 'border-red-400' : 'border-sand-dark hover:border-clay',
            className,
          )}
          {...props}
        />
        {error && <p className="text-xs text-red-600">{error}</p>}
        {hint && !error && <p className="text-xs text-clay">{hint}</p>}
      </div>
    );
  },
);

Input.displayName = 'Input';
export default Input;
