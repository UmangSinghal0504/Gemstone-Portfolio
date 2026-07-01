import {
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type ReactElement,
  type ReactNode,
} from 'react';

import { cn } from '../utils/cn';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';

const baseClass =
  'inline-flex select-none items-center justify-center gap-2 border font-sans font-medium uppercase leading-none tracking-luxe transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-ivory disabled:cursor-not-allowed disabled:opacity-50';

const sizeClass: Record<ButtonSize, string> = {
  sm: 'min-h-[2.25rem] px-4 py-2 text-[0.7rem]',
  md: 'min-h-[2.75rem] px-6 py-3 text-xs',
  lg: 'min-h-[3.25rem] px-8 py-4 text-xs sm:text-sm',
};

const variantClass: Record<ButtonVariant, string> = {
  primary: 'border-ink bg-ink text-ivory hover:border-charcoal hover:bg-charcoal',
  secondary: 'border-gold bg-gold text-ink hover:border-gold-light hover:bg-gold-light',
  outline: 'border-gold bg-transparent text-ink hover:bg-gold/10',
  ghost: 'border-transparent bg-transparent text-ink hover:bg-ink/5',
};

/** Shared class builder so anchors and buttons stay visually identical. */
export function buttonClassName(
  variant: ButtonVariant = 'primary',
  size: ButtonSize = 'md',
  className?: string,
): string {
  return cn(baseClass, sizeClass[size], variantClass[variant], className);
}

function Spinner(): ReactElement {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-4 w-4 animate-spin motion-reduce:animate-none"
      fill="none"
    >
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeOpacity="0.25" strokeWidth="4" />
      <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Shows a spinner and disables interaction while true. */
  loading?: boolean;
  children: ReactNode;
}

/** Luxury button (native <button>). Use `ButtonLink` for navigation. */
export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled,
  className,
  children,
  type = 'button',
  ...rest
}: ButtonProps): ReactElement {
  return (
    <button
      type={type}
      className={buttonClassName(variant, size, className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading ? <Spinner /> : null}
      {children}
    </button>
  );
}

export interface ButtonLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: ReactNode;
}

/** Luxury button styled as an anchor for navigation/CTAs. */
export function ButtonLink({
  variant = 'primary',
  size = 'md',
  className,
  children,
  ...rest
}: ButtonLinkProps): ReactElement {
  return (
    <a className={buttonClassName(variant, size, className)} {...rest}>
      {children}
    </a>
  );
}
