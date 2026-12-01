import type { ImgHTMLAttributes } from 'react';

interface ResponsiveImageProps extends Omit<
  ImgHTMLAttributes<HTMLImageElement>,
  'src' | 'srcSet' | 'width' | 'height'
> {
  /** Path without width or extension; files are `${src}-${width}.webp`. */
  src: string;
  widths: readonly number[];
  /** Intrinsic size of the largest file, reserves space before the image loads. */
  width: number;
  height: number;
  alt: string;
  /** Rendered width hint for the browser, e.g. "(min-width: 1024px) 720px, 100vw". */
  sizes: string;
}

/** WebP image with a width-based srcset, lazy-loaded and decoded off the main thread. */
export function ResponsiveImage({
  src,
  widths,
  width,
  height,
  alt,
  sizes,
  loading = 'lazy',
  ...rest
}: ResponsiveImageProps) {
  const largest = Math.max(...widths);
  return (
    <img
      src={`${src}-${largest}.webp`}
      srcSet={widths.map((w) => `${src}-${w}.webp ${w}w`).join(', ')}
      sizes={sizes}
      width={width}
      height={height}
      alt={alt}
      loading={loading}
      decoding="async"
      {...rest}
    />
  );
}
