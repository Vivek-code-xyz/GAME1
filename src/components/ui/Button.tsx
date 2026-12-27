import type { ButtonHTMLAttributes } from 'react';

type ButtonVariant = 'primary' | 'surface' | 'danger';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'bg-accent text-bg border-accent hover:opacity-90',
  surface: 'bg-surface text-text border-border hover:border-muted',
  danger: 'bg-danger text-bg border-danger hover:opacity-90',
};

export function Button({
  variant = 'surface',
  className = '',
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type="button"
      className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-[12px] border px-4 py-2 text-sm font-semibold transition-all duration-200 ease-out active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:pointer-events-none disabled:opacity-40 cursor-pointer ${VARIANT_CLASSES[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
