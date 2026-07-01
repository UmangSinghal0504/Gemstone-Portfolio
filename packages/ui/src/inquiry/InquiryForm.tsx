'use client';

import { useId, useRef, useState, type FormEvent, type ReactElement } from 'react';

import {
  createInquiryApiResponseSchema,
  createInquiryInputSchema,
  type CreateInquiryInput,
} from '@gemstone/contracts';

import { Button } from '../primitives/Button';
import { cn } from '../utils/cn';

type InquiryType = CreateInquiryInput['inquiryType'];

interface FormValues {
  inquiryType: InquiryType;
  name: string;
  email: string;
  phone: string;
  company: string;
  message: string;
}

type FieldKey = keyof FormValues;
type TextFieldKey = Exclude<FieldKey, 'inquiryType'>;
type FieldErrors = Partial<Record<FieldKey, string>>;
type Status = 'idle' | 'submitting' | 'success' | 'error';

export interface InquiryFormProps {
  /** POST target. Defaults to the public inquiry API route. */
  endpoint?: string;
  /** Pre-selected inquiry type. Defaults to 'gemstone' when a gemstoneId is supplied, else 'general'. */
  defaultInquiryType?: InquiryType;
  /** Prefilled relationship id — set when the form is launched from a gemstone page. */
  gemstoneId?: string;
  /** Prefilled relationship id — set when the form is launched from a collection page. */
  collectionId?: string;
  /** Prefilled relationship id — set when the form is launched from a category context. */
  categoryId?: string;
  /** Human-readable subject shown as context (e.g. the gemstone name). */
  subjectLabel?: string;
  heading?: string;
  description?: string;
  className?: string;
}

const INQUIRY_TYPE_OPTIONS: ReadonlyArray<{ value: InquiryType; label: string }> = [
  { value: 'general', label: 'General enquiry' },
  { value: 'gemstone', label: 'Specific gemstone' },
  { value: 'consultation', label: 'Private consultation' },
  { value: 'quote', label: 'Request a quote' },
];

const FRIENDLY_FIELD_ERRORS: Record<FieldKey, string> = {
  inquiryType: 'Please choose an inquiry type.',
  name: 'Please enter your name.',
  email: 'Please enter a valid email address.',
  phone: 'Please enter a valid phone number (up to 50 characters).',
  company: 'Company name is too long (up to 200 characters).',
  message: 'Please enter a message.',
};

const NETWORK_ERROR = 'We couldn’t reach the server. Please check your connection and try again.';
const GENERIC_ERROR = 'We couldn’t send your inquiry. Please review your details and try again.';
const SERVER_ERROR = 'Something went wrong on our end. Please try again in a moment.';

function friendlyServerError(status: number, serverMessage?: string): string {
  if (status >= 500) return SERVER_ERROR;
  if (
    serverMessage &&
    serverMessage !== 'Validation failed' &&
    serverMessage !== 'Internal Server Error' &&
    serverMessage !== 'Invalid JSON body'
  ) {
    return serverMessage;
  }
  return GENERIC_ERROR;
}

function createInitialValues(inquiryType: InquiryType): FormValues {
  return { inquiryType, name: '', email: '', phone: '', company: '', message: '' };
}

const fieldClass =
  'mt-2 w-full min-h-[2.75rem] rounded border border-line bg-ivory px-4 py-3 text-sm text-ink transition-colors placeholder:text-muted/70 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/30 disabled:cursor-not-allowed disabled:opacity-60';
const labelClass = 'block text-xs uppercase tracking-luxe text-muted';
const errorTextClass = 'mt-2 text-xs text-red-700';

function RequiredMark(): ReactElement {
  return (
    <span aria-hidden="true" className="ml-0.5 text-gold">
      *
    </span>
  );
}

interface TextFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: 'text' | 'email' | 'tel';
  autoComplete?: string;
  required?: boolean;
  disabled?: boolean;
  error?: string;
  errorId: string;
}

function TextField({
  id,
  label,
  value,
  onChange,
  type = 'text',
  autoComplete,
  required,
  disabled,
  error,
  errorId,
}: TextFieldProps): ReactElement {
  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label}
        {required ? <RequiredMark /> : null}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        autoComplete={autoComplete}
        required={required}
        aria-required={required || undefined}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        disabled={disabled}
        className={cn(fieldClass, error && 'border-red-400 focus:border-red-500')}
      />
      {error ? (
        <p id={errorId} className={errorTextClass}>
          {error}
        </p>
      ) : null}
    </div>
  );
}

/**
 * Reusable customer inquiry form.
 *
 * Framework-neutral (no Next.js imports): validates with the shared
 * `createInquiryInputSchema` contract and POSTs to the public inquiry API.
 * Relationship ids (gemstone/collection/category) are prefilled via props so
 * the same component works on the gemstone detail page and a general contact page.
 */
export function InquiryForm({
  endpoint = '/api/inquiries',
  defaultInquiryType,
  gemstoneId,
  collectionId,
  categoryId,
  subjectLabel,
  heading = 'Make an inquiry',
  description,
  className,
}: InquiryFormProps): ReactElement {
  const initialInquiryType: InquiryType =
    defaultInquiryType ?? (gemstoneId ? 'gemstone' : 'general');

  const [values, setValues] = useState<FormValues>(() => createInitialValues(initialInquiryType));
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<Status>('idle');
  const [formError, setFormError] = useState<string | null>(null);
  const [referenceNumber, setReferenceNumber] = useState<string | null>(null);

  const formRef = useRef<HTMLFormElement>(null);
  const baseId = useId();
  const fieldId = (name: string): string => `${baseId}-${name}`;
  const errorId = (name: string): string => `${baseId}-${name}-error`;
  const headingId = `${baseId}-heading`;

  const isSubmitting = status === 'submitting';

  function clearFieldError(key: FieldKey): void {
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
    if (status === 'error') {
      setStatus('idle');
      setFormError(null);
    }
  }

  function updateField(key: TextFieldKey, value: string): void {
    setValues((prev) => ({ ...prev, [key]: value }));
    clearFieldError(key);
  }

  function updateInquiryType(value: InquiryType): void {
    setValues((prev) => ({ ...prev, inquiryType: value }));
    clearFieldError('inquiryType');
  }

  function focusFirstError(fieldErrors: FieldErrors): void {
    const firstKey = (Object.keys(fieldErrors) as FieldKey[])[0];
    if (!firstKey) return;
    requestAnimationFrame(() => {
      const el = formRef.current?.querySelector<HTMLElement>(`[id="${fieldId(firstKey)}"]`);
      el?.focus();
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (isSubmitting) return;

    setFormError(null);

    const payload = {
      inquiryType: values.inquiryType,
      name: values.name,
      email: values.email,
      phone: values.phone.trim() ? values.phone : undefined,
      company: values.company.trim() ? values.company : undefined,
      message: values.message,
      ...(gemstoneId ? { gemstoneId } : {}),
      ...(collectionId ? { collectionId } : {}),
      ...(categoryId ? { categoryId } : {}),
    };

    const result = createInquiryInputSchema.safeParse(payload);
    if (!result.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of result.error.issues) {
        const key = issue.path[0];
        if (typeof key === 'string' && key in FRIENDLY_FIELD_ERRORS) {
          const fieldKey = key as FieldKey;
          if (!nextErrors[fieldKey]) nextErrors[fieldKey] = FRIENDLY_FIELD_ERRORS[fieldKey];
        }
      }
      setErrors(nextErrors);
      setStatus('idle');
      focusFirstError(nextErrors);
      return;
    }

    setErrors({});
    setStatus('submitting');

    let response: Response;
    try {
      response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(result.data),
      });
    } catch {
      setStatus('error');
      setFormError(NETWORK_ERROR);
      return;
    }

    if (!response.ok) {
      let serverMessage: string | undefined;
      try {
        const data: unknown = await response.json();
        if (
          data &&
          typeof data === 'object' &&
          'error' in data &&
          typeof (data as { error: unknown }).error === 'string'
        ) {
          serverMessage = (data as { error: string }).error;
        }
      } catch {
        // Non-JSON error body — fall back to a generic message.
      }
      setStatus('error');
      setFormError(friendlyServerError(response.status, serverMessage));
      return;
    }

    let data: unknown;
    try {
      data = await response.json();
    } catch {
      setStatus('error');
      setFormError(GENERIC_ERROR);
      return;
    }

    const parsed = createInquiryApiResponseSchema.safeParse(data);
    if (!parsed.success) {
      setStatus('error');
      setFormError(GENERIC_ERROR);
      return;
    }

    setReferenceNumber(parsed.data.referenceNumber);
    setStatus('success');
  }

  function resetForm(): void {
    setValues(createInitialValues(initialInquiryType));
    setErrors({});
    setFormError(null);
    setReferenceNumber(null);
    setStatus('idle');
  }

  return (
    <section className={cn('mx-auto w-full max-w-2xl', className)} aria-labelledby={headingId}>
      <h2 id={headingId} className="font-serif text-3xl font-light text-ink">
        {heading}
      </h2>
      {subjectLabel ? (
        <p className="mt-2 text-xs uppercase tracking-luxe text-gold">Regarding {subjectLabel}</p>
      ) : null}
      {description ? <p className="mt-4 text-sm text-muted">{description}</p> : null}

      {status === 'success' && referenceNumber ? (
        <div
          role="status"
          className="mt-8 border border-gold/50 bg-cream px-6 py-10 text-center"
        >
          <p className="text-xs uppercase tracking-luxe text-gold">Inquiry received</p>
          <h3 className="mt-4 font-serif text-2xl font-light text-ink">
            Thank you — we’ll be in touch shortly.
          </h3>
          <p className="mt-6 text-xs uppercase tracking-luxe text-muted">Your reference number</p>
          <p className="mt-2 font-serif text-xl tracking-wide text-ink">{referenceNumber}</p>
          <p className="mx-auto mt-4 max-w-sm text-xs text-muted">
            Please quote this reference in any follow-up correspondence.
          </p>
          <Button type="button" variant="outline" size="md" onClick={resetForm} className="mt-8">
            Send another inquiry
          </Button>
        </div>
      ) : (
        <form ref={formRef} onSubmit={handleSubmit} noValidate className="mt-8 space-y-6">
          {formError ? (
            <p
              role="alert"
              className="border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800"
            >
              {formError}
            </p>
          ) : null}

          <div>
            <label htmlFor={fieldId('inquiryType')} className={labelClass}>
              Inquiry type
            </label>
            <select
              id={fieldId('inquiryType')}
              name="inquiryType"
              value={values.inquiryType}
              onChange={(event) => updateInquiryType(event.target.value as InquiryType)}
              disabled={isSubmitting}
              className={fieldClass}
            >
              {INQUIRY_TYPE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <TextField
              id={fieldId('name')}
              label="Name"
              value={values.name}
              onChange={(value) => updateField('name', value)}
              autoComplete="name"
              required
              disabled={isSubmitting}
              error={errors.name}
              errorId={errorId('name')}
            />
            <TextField
              id={fieldId('email')}
              label="Email"
              value={values.email}
              onChange={(value) => updateField('email', value)}
              type="email"
              autoComplete="email"
              required
              disabled={isSubmitting}
              error={errors.email}
              errorId={errorId('email')}
            />
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <TextField
              id={fieldId('phone')}
              label="Phone (optional)"
              value={values.phone}
              onChange={(value) => updateField('phone', value)}
              type="tel"
              autoComplete="tel"
              disabled={isSubmitting}
              error={errors.phone}
              errorId={errorId('phone')}
            />
            <TextField
              id={fieldId('company')}
              label="Company (optional)"
              value={values.company}
              onChange={(value) => updateField('company', value)}
              autoComplete="organization"
              disabled={isSubmitting}
              error={errors.company}
              errorId={errorId('company')}
            />
          </div>

          <div>
            <label htmlFor={fieldId('message')} className={labelClass}>
              Message
              <RequiredMark />
            </label>
            <textarea
              id={fieldId('message')}
              value={values.message}
              onChange={(event) => updateField('message', event.target.value)}
              required
              aria-required="true"
              aria-invalid={errors.message ? true : undefined}
              aria-describedby={errors.message ? errorId('message') : undefined}
              disabled={isSubmitting}
              rows={6}
              className={cn(fieldClass, 'resize-y', errors.message && 'border-red-400 focus:border-red-500')}
            />
            {errors.message ? (
              <p id={errorId('message')} className={errorTextClass}>
                {errors.message}
              </p>
            ) : null}
          </div>

          <div>
            <Button type="submit" variant="primary" size="lg" loading={isSubmitting}>
              {isSubmitting ? 'Sending…' : 'Send inquiry'}
            </Button>
            <p className="mt-3 text-xs text-muted">
              Fields marked <RequiredMark /> are required.
            </p>
          </div>
        </form>
      )}
    </section>
  );
}
