import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';
import { Link, type LinkProps } from 'react-router';
import { cx } from '@/lib/cx';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'accent';
export type ButtonSize = 'md' | 'sm';

interface BaseProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Decorative glyph after the label (→, ↗). Hidden from assistive technology. */
  trailing?: ReactNode;
  children: ReactNode;
  className?: string;
}

type AsButton = BaseProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof BaseProps> & {
    href?: never;
    to?: never;
    external?: never;
  };
type AsAnchor = BaseProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof BaseProps> & {
    href: string;
    to?: never;
    /** Opens in a new tab without giving the target page access to window.opener. */
    external?: boolean;
  };
type AsRouterLink = BaseProps &
  Omit<LinkProps, keyof BaseProps> & { href?: never; external?: never };

/** Renders a router link with `to`, a plain anchor with `href`, or a button otherwise. */
export type ButtonProps = AsButton | AsAnchor | AsRouterLink;

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-primary font-semibold text-on-primary after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:opacity-0 after:shadow-focus after:transition-opacity after:duration-(--motion-fast) hover:after:opacity-100 motion-reduce:after:transition-none',
  secondary: 'border border-line text-text hover:border-accent',
  ghost: 'text-muted hover:text-text',
  accent: 'border border-accent text-accent',
};

const sizeClasses: Record<ButtonSize, string> = {
  md: 'px-5 py-3 text-ui',
  sm: 'px-4 py-2.25 text-label-lg',
};

/**
 * Two stacked copies of the label inside a one-line window. On hover or keyboard focus both
 * slide up, so the copy below takes the place of the first one ("roll" effect).
 */
function RollingLabel({ children, trailing }: Pick<BaseProps, 'children' | 'trailing'>) {
  const line =
    'flex items-center gap-2 whitespace-nowrap transition-transform duration-(--motion-roll) ease-roll group-hover:-translate-y-full group-focus-visible:-translate-y-full motion-reduce:transition-none motion-reduce:group-hover:translate-y-0 motion-reduce:group-focus-visible:translate-y-0';
  const glyph = trailing ? <span aria-hidden="true">{trailing}</span> : null;

  return (
    <span className="inline-flex h-[1.25em] flex-col overflow-hidden leading-[1.25em]">
      <span className={line}>
        {children}
        {glyph}
      </span>
      <span className={line} aria-hidden="true">
        {children}
        {glyph}
      </span>
    </span>
  );
}

export function Button(props: ButtonProps) {
  const { variant = 'primary', size = 'md', trailing, children, className, ...rest } = props;
  const classes = cx(
    'group relative inline-flex items-center justify-center rounded-control font-medium',
    variantClasses[variant],
    sizeClasses[size],
    className,
  );
  const label = <RollingLabel trailing={trailing}>{children}</RollingLabel>;

  if ('to' in rest && rest.to !== undefined) {
    return (
      <Link {...rest} className={classes} data-variant={variant}>
        {label}
      </Link>
    );
  }

  if ('href' in rest && rest.href !== undefined) {
    const { external, ...anchorProps } = rest;
    return (
      <a
        {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
        {...anchorProps}
        className={classes}
        data-variant={variant}
      >
        {label}
      </a>
    );
  }

  const buttonProps = rest as ButtonHTMLAttributes<HTMLButtonElement>;
  return (
    <button type="button" {...buttonProps} className={classes} data-variant={variant}>
      {label}
    </button>
  );
}
