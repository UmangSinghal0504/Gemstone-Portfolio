'use client';

import {
  useMemo,
  useState,
  type FormEvent,
  type ReactElement,
} from 'react';

import {
  createInquiryApiResponseSchema,
  createInquiryInputSchema,
  type ConsultationPurpose,
  type PreferredContact,
} from '@gemstone/contracts';

import { Button } from '../primitives/Button';
import { cn } from '../utils/cn';
import type { ConsultationContext, ConsultationFormDefaults } from './consultation-content';

const PURPOSES: Array<{ value: ConsultationPurpose; label: string }> = [
  { value: 'investment', label: 'Investment' },
  { value: 'jewellery', label: 'Jewellery' },
  { value: 'collection', label: 'Collection' },
  { value: 'astrology', label: 'Astrology' },
  { value: 'gift', label: 'Gift' },
  { value: 'other', label: 'Other' },
];

const BUDGETS = [
  'Under $5,000',
  '$5,000 – $15,000',
  '$15,000 – $50,000',
  '$50,000 – $100,000',
  '$100,000+',
  'Prefer not to say',
];

const CONTACT_METHODS: Array<{ value: PreferredContact; label: string }> = [
  { value: 'email', label: 'Email' },
  { value: 'phone', label: 'Phone' },
  { value: 'whatsapp', label: 'WhatsApp' },
];

const TIMES = ['Morning', 'Afternoon', 'Evening', 'Flexible'];

type Step = 1 | 2 | 3;

type FormState = {
  name: string;
  email: string;
  phone: string;
  country: string;
  preferredContact: PreferredContact | '';
  consultationPurpose: ConsultationPurpose | '';
  budget: string;
  preferredGemstone: string;
  preferredCollection: string;
  referenceCode: string;
  message: string;
  preferredDate: string;
  preferredTime: string;
  whatsappPreferred: boolean;
  newsletterOptIn: boolean;
};

type FieldErrors = Partial<Record<keyof FormState, string>>;

export interface ConsultationFormProps {
  context?: ConsultationContext;
  defaults?: ConsultationFormDefaults;
  endpoint?: string;
  whatsappNumber?: string;
  className?: string;
  onSuccess?: (payload: { referenceNumber: string; form: FormState }) => void;
}

const INITIAL: FormState = {
  name: '',
  email: '',
  phone: '',
  country: '',
  preferredContact: '',
  consultationPurpose: '',
  budget: '',
  preferredGemstone: '',
  preferredCollection: '',
  referenceCode: '',
  message: '',
  preferredDate: '',
  preferredTime: '',
  whatsappPreferred: false,
  newsletterOptIn: false,
};

function Field({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  children: ReactElement;
}): ReactElement {
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="text-xs uppercase tracking-luxe text-muted">
        {label}
      </label>
      {children}
      {error ? <p className="text-sm text-red-700">{error}</p> : null}
    </div>
  );
}

const inputClass =
  'w-full border border-ink/15 bg-ivory px-4 py-3 text-sm text-ink placeholder:text-muted/70 focus:border-gold focus:outline-none';

/** Multi-step luxury consultation enquiry — posts to existing /api/inquiries. */
export function ConsultationForm({
  context = {},
  defaults = {},
  endpoint = '/api/inquiries',
  className,
  onSuccess,
}: ConsultationFormProps): ReactElement {
  const [step, setStep] = useState<Step>(1);
  const [form, setForm] = useState<FormState>({
    ...INITIAL,
    preferredGemstone: defaults.preferredGemstone ?? context.gemstoneName ?? '',
    preferredCollection: defaults.preferredCollection ?? context.collectionName ?? '',
    referenceCode: defaults.referenceCode ?? context.referenceCode ?? '',
    consultationPurpose: defaults.consultationPurpose ?? '',
    preferredContact: defaults.preferredContact ?? '',
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<'idle' | 'submitting' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const contextSummary = useMemo(() => {
    const parts: string[] = [];
    if (context.gemstoneName) parts.push(`Gemstone: ${context.gemstoneName}`);
    if (context.collectionName) parts.push(`Collection: ${context.collectionName}`);
    if (context.comparedGemstoneNames?.length) {
      parts.push(`Compare list: ${context.comparedGemstoneNames.join(', ')}`);
    }
    if (context.sourceSearchQuery) parts.push(`Search: ${context.sourceSearchQuery}`);
    return parts;
  }, [context]);

  const setField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const validateStep = (current: Step): boolean => {
    const nextErrors: FieldErrors = {};
    if (current === 1) {
      if (!form.name.trim()) nextErrors.name = 'Please share your name.';
      if (!form.email.trim()) nextErrors.email = 'An email address is required.';
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
        nextErrors.email = 'Please enter a valid email.';
      }
      if (!form.preferredContact) nextErrors.preferredContact = 'Select a preferred contact method.';
    }
    if (current === 2) {
      if (!form.consultationPurpose) nextErrors.consultationPurpose = 'Select a purpose.';
    }
    if (current === 3) {
      if (!form.message.trim()) nextErrors.message = 'A short message helps us prepare.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const goNext = () => {
    if (!validateStep(step)) return;
    setStep((current) => (current < 3 ? ((current + 1) as Step) : current));
  };

  const goBack = () => setStep((current) => (current > 1 ? ((current - 1) as Step) : current));

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!validateStep(3)) return;

    setStatus('submitting');
    setErrorMessage(null);

    const payload = {
      inquiryType: 'consultation' as const,
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim() || undefined,
      message: form.message.trim(),
      country: form.country.trim() || undefined,
      preferredContact: form.preferredContact || undefined,
      consultationPurpose: form.consultationPurpose || undefined,
      budget: form.budget || undefined,
      preferredGemstone: form.preferredGemstone.trim() || undefined,
      preferredCollection: form.preferredCollection.trim() || undefined,
      referenceCode: form.referenceCode.trim() || undefined,
      preferredDate: form.preferredDate || undefined,
      preferredTime: form.preferredTime || undefined,
      whatsappPreferred: form.whatsappPreferred,
      newsletterOptIn: form.newsletterOptIn,
      gemstoneId: context.gemstoneId,
      collectionId: context.collectionId,
      inquirySource: context.inquirySource ?? 'consultation_page',
      sourcePath: context.sourcePath ?? '/consultation',
      sourceSearchQuery: context.sourceSearchQuery,
      sourceGemstoneSlug: context.sourceGemstoneSlug,
      sourceCollectionSlug: context.sourceCollectionSlug,
      utmSource: context.utmSource,
      utmMedium: context.utmMedium,
      utmCampaign: context.utmCampaign,
      comparedGemstoneIds: context.comparedGemstoneIds,
      comparedGemstoneSlugs: context.comparedGemstoneSlugs,
    };

    const parsed = createInquiryInputSchema.safeParse(payload);
    if (!parsed.success) {
      setStatus('error');
      setErrorMessage('Please review the highlighted fields and try again.');
      return;
    }

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(parsed.data),
      });
      const json: unknown = await response.json();
      if (!response.ok) {
        setStatus('error');
        setErrorMessage('We could not submit your consultation. Please try again shortly.');
        return;
      }
      const api = createInquiryApiResponseSchema.safeParse(json);
      if (!api.success) {
        setStatus('error');
        setErrorMessage('We received an unexpected response. Please try again.');
        return;
      }
      onSuccess?.({ referenceNumber: api.data.referenceNumber, form });
    } catch {
      setStatus('error');
      setErrorMessage('A network issue interrupted submission. Please try again.');
    } finally {
      setStatus((current) => (current === 'submitting' ? 'idle' : current));
    }
  };

  return (
    <div className={cn('border border-ink/10 bg-gradient-to-b from-cream/40 to-ivory p-6 sm:p-8 lg:p-10', className)}>
      <div className="mb-8 flex items-center gap-3" aria-label={`Step ${step} of 3`}>
        {[1, 2, 3].map((value) => (
          <div key={value} className="flex flex-1 flex-col gap-2">
            <div
              className={cn(
                'h-1 w-full transition-colors',
                value <= step ? 'bg-gold' : 'bg-ink/10',
              )}
            />
            <span className={cn('text-[0.65rem] uppercase tracking-luxe', value === step ? 'text-ink' : 'text-muted')}>
              Step {value}
            </span>
          </div>
        ))}
      </div>

      {contextSummary.length > 0 ? (
        <div className="mb-8 border border-ink/10 bg-ivory px-4 py-3 text-sm text-muted">
          <p className="text-xs uppercase tracking-luxe text-gold">Regarding</p>
          <ul className="mt-2 space-y-1">
            {contextSummary.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </div>
      ) : null}

      <form onSubmit={onSubmit} noValidate className="space-y-6">
        {step === 1 ? (
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="consult-name" label="Name" error={errors.name}>
              <input
                id="consult-name"
                className={inputClass}
                value={form.name}
                onChange={(event) => setField('name', event.target.value)}
                autoComplete="name"
              />
            </Field>
            <Field id="consult-email" label="Email" error={errors.email}>
              <input
                id="consult-email"
                type="email"
                className={inputClass}
                value={form.email}
                onChange={(event) => setField('email', event.target.value)}
                autoComplete="email"
              />
            </Field>
            <Field id="consult-phone" label="Phone" error={errors.phone}>
              <input
                id="consult-phone"
                type="tel"
                className={inputClass}
                value={form.phone}
                onChange={(event) => setField('phone', event.target.value)}
                autoComplete="tel"
              />
            </Field>
            <Field id="consult-country" label="Country" error={errors.country}>
              <input
                id="consult-country"
                className={inputClass}
                value={form.country}
                onChange={(event) => setField('country', event.target.value)}
                autoComplete="country-name"
              />
            </Field>
            <div className="sm:col-span-2">
              <Field id="consult-contact" label="Preferred contact" error={errors.preferredContact}>
                <div className="flex flex-wrap gap-2">
                  {CONTACT_METHODS.map((method) => (
                    <button
                      key={method.value}
                      type="button"
                      className={cn(
                        'border px-4 py-2 text-xs uppercase tracking-luxe transition-colors',
                        form.preferredContact === method.value
                          ? 'border-ink bg-ink text-ivory'
                          : 'border-ink/15 text-muted hover:border-gold hover:text-ink',
                      )}
                      onClick={() => setField('preferredContact', method.value)}
                    >
                      {method.label}
                    </button>
                  ))}
                </div>
              </Field>
            </div>
          </div>
        ) : null}

        {step === 2 ? (
          <div className="space-y-6">
            <Field id="consult-purpose" label="Purpose" error={errors.consultationPurpose}>
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {PURPOSES.map((purpose) => (
                  <button
                    key={purpose.value}
                    type="button"
                    className={cn(
                      'border px-4 py-3 text-left text-xs uppercase tracking-luxe transition-colors',
                      form.consultationPurpose === purpose.value
                        ? 'border-ink bg-ink text-ivory'
                        : 'border-ink/15 text-muted hover:border-gold hover:text-ink',
                    )}
                    onClick={() => setField('consultationPurpose', purpose.value)}
                  >
                    {purpose.label}
                  </button>
                ))}
              </div>
            </Field>
            <Field id="consult-budget" label="Budget range" error={errors.budget}>
              <select
                id="consult-budget"
                className={inputClass}
                value={form.budget}
                onChange={(event) => setField('budget', event.target.value)}
              >
                <option value="">Select a range</option>
                {BUDGETS.map((budget) => (
                  <option key={budget} value={budget}>
                    {budget}
                  </option>
                ))}
              </select>
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field id="consult-gemstone" label="Preferred gemstone" error={errors.preferredGemstone}>
                <input
                  id="consult-gemstone"
                  className={inputClass}
                  value={form.preferredGemstone}
                  onChange={(event) => setField('preferredGemstone', event.target.value)}
                  placeholder="e.g. Burma ruby"
                />
              </Field>
              <Field id="consult-collection" label="Preferred collection" error={errors.preferredCollection}>
                <input
                  id="consult-collection"
                  className={inputClass}
                  value={form.preferredCollection}
                  onChange={(event) => setField('preferredCollection', event.target.value)}
                />
              </Field>
            </div>
            <Field id="consult-reference" label="Reference code" error={errors.referenceCode}>
              <input
                id="consult-reference"
                className={inputClass}
                value={form.referenceCode}
                onChange={(event) => setField('referenceCode', event.target.value)}
                placeholder="If you have one"
              />
            </Field>
          </div>
        ) : null}

        {step === 3 ? (
          <div className="space-y-6">
            <Field id="consult-message" label="Message" error={errors.message}>
              <textarea
                id="consult-message"
                rows={5}
                className={inputClass}
                value={form.message}
                onChange={(event) => setField('message', event.target.value)}
                placeholder="Share timing, preferences, or questions for your specialist."
              />
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field id="consult-date" label="Preferred consultation date" error={errors.preferredDate}>
                <input
                  id="consult-date"
                  type="date"
                  className={inputClass}
                  value={form.preferredDate}
                  onChange={(event) => setField('preferredDate', event.target.value)}
                />
              </Field>
              <Field id="consult-time" label="Preferred consultation time" error={errors.preferredTime}>
                <select
                  id="consult-time"
                  className={inputClass}
                  value={form.preferredTime}
                  onChange={(event) => setField('preferredTime', event.target.value)}
                >
                  <option value="">Select a time</option>
                  {TIMES.map((time) => (
                    <option key={time} value={time}>
                      {time}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
            <label className="flex items-start gap-3 text-sm text-muted">
              <input
                type="checkbox"
                className="mt-1"
                checked={form.whatsappPreferred}
                onChange={(event) => setField('whatsappPreferred', event.target.checked)}
              />
              <span>I prefer to continue on WhatsApp when possible.</span>
            </label>
            <label className="flex items-start gap-3 text-sm text-muted">
              <input
                type="checkbox"
                className="mt-1"
                checked={form.newsletterOptIn}
                onChange={(event) => setField('newsletterOptIn', event.target.checked)}
              />
              <span>Send occasional notes on rare arrivals and private viewings.</span>
            </label>

            <div className="border border-ink/10 bg-cream/50 px-4 py-4 text-sm text-muted">
              <p className="text-xs uppercase tracking-luxe text-gold">Review</p>
              <ul className="mt-3 space-y-1">
                <li>
                  {form.name} · {form.email}
                  {form.preferredContact ? ` · ${form.preferredContact}` : ''}
                </li>
                {form.consultationPurpose ? <li>Purpose: {form.consultationPurpose}</li> : null}
                {form.budget ? <li>Budget: {form.budget}</li> : null}
                {form.preferredDate || form.preferredTime ? (
                  <li>
                    Timing: {[form.preferredDate, form.preferredTime].filter(Boolean).join(' · ')}
                  </li>
                ) : null}
              </ul>
            </div>
          </div>
        ) : null}

        {errorMessage ? <p className="text-sm text-red-700">{errorMessage}</p> : null}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          {step > 1 ? (
            <button
              type="button"
              onClick={goBack}
              className="text-xs uppercase tracking-luxe text-muted transition-colors hover:text-ink"
            >
              Back
            </button>
          ) : (
            <span />
          )}
          {step < 3 ? (
            <Button type="button" variant="secondary" size="md" onClick={goNext}>
              Continue
            </Button>
          ) : (
            <Button type="submit" variant="secondary" size="md" loading={status === 'submitting'}>
              Request consultation
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}
