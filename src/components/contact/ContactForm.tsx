import { useId } from 'react';
import { Button } from '@/components/ui/Button';
import { useLocale } from '@/i18n/useLocale';
import { cx } from '@/lib/cx';

const FIELD = 'flex flex-col gap-2 text-label-lg text-muted';
const INPUT =
  'rounded-control border border-line bg-bg px-3.5 py-3 text-ui text-text placeholder:text-muted';

/**
 * Contact form UI. Native constraint validation (required, type="email") gives accessible
 * error messages for now; submission to the Worker API is wired in the backend phase.
 */
export function ContactForm({ className }: { className?: string }) {
  const { content } = useLocale();
  const { form } = content.contact;
  const id = useId();

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
      }}
      className={cx(
        'flex flex-col gap-4 rounded-card border border-line bg-surface p-7',
        className,
      )}
    >
      <div className="flex flex-wrap gap-4">
        <label htmlFor={`${id}-name`} className={cx(FIELD, 'flex-[1_1_180px]')}>
          {form.name}
          <input
            id={`${id}-name`}
            name="name"
            type="text"
            autoComplete="name"
            required
            maxLength={100}
            placeholder={form.namePlaceholder}
            className={INPUT}
          />
        </label>
        <label htmlFor={`${id}-email`} className={cx(FIELD, 'flex-[1_1_180px]')}>
          {form.email}
          <input
            id={`${id}-email`}
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength={254}
            placeholder={form.emailPlaceholder}
            className={INPUT}
          />
        </label>
      </div>
      <label htmlFor={`${id}-message`} className={FIELD}>
        {form.message}
        <textarea
          id={`${id}-message`}
          name="message"
          rows={5}
          required
          maxLength={5000}
          placeholder={form.messagePlaceholder}
          className={cx(INPUT, 'resize-y')}
        />
      </label>
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Cloudflare Turnstile widget goes here in the backend phase. */}
        <div
          aria-hidden="true"
          className="h-11.5 w-50 rounded-control border border-dashed border-line"
        />
        <Button type="submit">{form.submit}</Button>
      </div>
    </form>
  );
}
