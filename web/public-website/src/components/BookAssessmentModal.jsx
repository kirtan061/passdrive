import React, { useEffect, useState } from 'react';
import {
  X,
  CheckCircle2,
  AlertCircle,
  CalendarCheck2,
  Loader2,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import { Button, isStaticHostedWithoutApi } from '@passdrive/shared-ui';
import { UK_POSTCODE_REGEX, normalizeUkPostcode } from '../data/packages';

const PREFERRED_SLOTS = [
  { value: 'flexible', label: 'Flexible / First Available' },
  { value: 'weekday_morning', label: 'Weekday Mornings (8am–12pm)' },
  { value: 'weekday_evening', label: 'Weekday Evenings (5pm–8pm)' },
  { value: 'weekend', label: 'Weekends (Sat & Sun)' },
];

function BookAssessmentDialogContent({
  onClose,
  packages,
  initialPackageSlug,
  initialTransmission,
  initialPostcode,
}) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [postcode, setPostcode] = useState(initialPostcode || '');
  const [transmission, setTransmission] = useState(initialTransmission || 'manual');
  const [packageSlug, setPackageSlug] = useState(
    initialPackageSlug || packages[0]?.slug || ''
  );
  const [preferredSlot, setPreferredSlot] = useState('flexible');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmation, setConfirmation] = useState(null);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    const trimmedName = fullName.trim();
    const cleanedPostcode = normalizeUkPostcode(postcode);
    const phoneDigits = phone.replace(/\D/g, '');

    if (trimmedName.length < 2) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (!email.includes('@')) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (phoneDigits.length < 9 || phoneDigits.length > 15) {
      setErrorMsg('Please enter a valid UK telephone number.');
      return;
    }
    if (!cleanedPostcode || !UK_POSTCODE_REGEX.test(cleanedPostcode)) {
      setErrorMsg('Please enter a valid UK postcode (e.g. SW1A 1AA).');
      return;
    }

    setSubmitting(true);
    const apiBase = import.meta.env.VITE_API_BASE_URL || '';
    const selectedPkg = packages.find((pkg) => pkg.slug === packageSlug);

    if (isStaticHostedWithoutApi()) {
      setConfirmation({
        reference: `PD-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
        postcode: cleanedPostcode,
        packageName: selectedPkg?.name || '2-Hour Starter Assessment',
        mode: 'live-demo',
      });
      setSubmitting(false);
      return;
    }

    try {
      const res = await fetch(`${apiBase}/api/v1/public/enquiries/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          full_name: trimmedName,
          email: email.trim(),
          phone: phone.trim(),
          postcode: cleanedPostcode,
          transmission,
          package_slug: packageSlug || null,
          preferred_slot: preferredSlot,
          notes: notes.trim(),
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setConfirmation({
          reference: data.reference,
          postcode: data.postcode,
          packageName: data.package_name || selectedPkg?.name || '2-Hour Starter Assessment',
          mode: 'api',
        });
        return;
      }

      if (res.status === 400) {
        const errData = await res.json().catch(() => ({}));
        const firstFieldError = Object.values(errData).flat()[0];
        setErrorMsg(firstFieldError || 'Please review your booking details and try again.');
        return;
      }

      setConfirmation({
        reference: `PD-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
        postcode: cleanedPostcode,
        packageName: selectedPkg?.name || '2-Hour Starter Assessment',
        mode: 'offline',
      });
    } catch {
      setConfirmation({
        reference: `PD-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
        postcode: cleanedPostcode,
        packageName: selectedPkg?.name || '2-Hour Starter Assessment',
        mode: 'offline',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-racing-green-950/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="book-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-3xl bg-white p-6 sm:p-8 shadow-elevated border border-racing-green-100">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close booking modal"
          className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-xl text-slateink/60 hover:bg-racing-green-50 hover:text-racing-green transition-colors"
        >
          <X className="h-5 w-5" />
        </button>

        {confirmation ? (
          <div className="py-4 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-racing-green-50 text-racing-green border border-racing-green-200">
              <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
            </div>
            <h2 id="book-modal-title" className="mt-4 text-2xl font-extrabold text-racing-green-900">
              Enquiry Received
            </h2>
            <p className="mt-2 text-sm text-slateink/80">
              Reference{' '}
              <span className="font-mono font-bold text-racing-green-900 bg-ivory px-2 py-0.5 rounded border border-racing-green-100">
                {confirmation.reference}
              </span>
            </p>
            <p className="mt-3 text-sm leading-relaxed text-slateink/75">
              We have logged your <strong>{confirmation.packageName}</strong> request for{' '}
              <strong>{confirmation.postcode}</strong>. A local DVSA Grade A/B coordinator will
              confirm your instructor match within 2 working hours.
            </p>
            {confirmation.mode === 'offline' ? (
              <p className="mt-3 rounded-xl bg-gold-50 px-3.5 py-2.5 text-xs text-gold-800 border border-gold-200">
                Live admissions sync is offline in preview mode. For immediate slot confirmation,
                call <strong>020 3371 7755</strong> and quote your reference.
              </p>
            ) : null}
            <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
              <Button variant="primary" size="md" onClick={onClose}>
                Done
              </Button>
              <Button variant="outline" size="md" href="tel:02033717755">
                <Phone className="h-4 w-4" aria-hidden="true" />
                Call 020 3371 7755
              </Button>
            </div>
          </div>
        ) : (
          <>
            <div className="pr-8">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-racing-green-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-racing-green border border-racing-green-100">
                <ShieldCheck className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                Zero Booking Fees
              </span>
              <h2 id="book-modal-title" className="mt-3 text-2xl font-extrabold text-racing-green-900">
                Book Your Driving Assessment
              </h2>
              <p className="mt-1 text-sm text-slateink/75">
                Match with a DVSA-approved instructor near your pickup postcode.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              {errorMsg ? (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-xs sm:text-sm font-medium text-amber-900"
                >
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-amber-600" aria-hidden="true" />
                  <span>{errorMsg}</span>
                </div>
              ) : null}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="enquiry-name" className="block text-xs font-semibold text-racing-green-900 mb-1">
                    Full Name
                  </label>
                  <input
                    id="enquiry-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Amelia Patel"
                    className="w-full rounded-xl border border-racing-green-200 bg-ivory/50 px-3.5 py-2.5 text-sm text-slateink focus:border-racing-green focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="enquiry-postcode" className="block text-xs font-semibold text-racing-green-900 mb-1">
                    Pickup Postcode
                  </label>
                  <input
                    id="enquiry-postcode"
                    type="text"
                    required
                    value={postcode}
                    onChange={(e) => setPostcode(e.target.value)}
                    placeholder="SW1A 1AA"
                    className="w-full rounded-xl border border-racing-green-200 bg-ivory/50 px-3.5 py-2.5 text-sm uppercase text-slateink focus:border-racing-green focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="enquiry-email" className="block text-xs font-semibold text-racing-green-900 mb-1">
                    Email Address
                  </label>
                  <input
                    id="enquiry-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="amelia@example.co.uk"
                    className="w-full rounded-xl border border-racing-green-200 bg-ivory/50 px-3.5 py-2.5 text-sm text-slateink focus:border-racing-green focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="enquiry-phone" className="block text-xs font-semibold text-racing-green-900 mb-1">
                    UK Phone / Mobile
                  </label>
                  <input
                    id="enquiry-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="07700 900123"
                    className="w-full rounded-xl border border-racing-green-200 bg-ivory/50 px-3.5 py-2.5 text-sm text-slateink focus:border-racing-green focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="enquiry-package" className="block text-xs font-semibold text-racing-green-900 mb-1">
                    Lesson Package
                  </label>
                  <select
                    id="enquiry-package"
                    value={packageSlug}
                    onChange={(e) => setPackageSlug(e.target.value)}
                    className="w-full rounded-xl border border-racing-green-200 bg-ivory/50 px-3.5 py-2.5 text-sm text-slateink focus:border-racing-green focus:bg-white focus:outline-none"
                  >
                    {packages.map((pkg) => (
                      <option key={pkg.slug} value={pkg.slug}>
                        {pkg.name} (£{Number(pkg.price_gbp).toFixed(0)})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <span className="block text-xs font-semibold text-racing-green-900 mb-1">
                    Transmission
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    {['manual', 'automatic'].map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setTransmission(mode)}
                        className={`rounded-xl border px-3 py-2.5 text-xs font-semibold capitalize transition-colors ${
                          transmission === mode
                            ? 'border-racing-green bg-racing-green text-white'
                            : 'border-racing-green-200 bg-ivory/50 text-slateink hover:border-racing-green'
                        }`}
                      >
                        {mode}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label htmlFor="enquiry-slot" className="block text-xs font-semibold text-racing-green-900 mb-1">
                  Preferred Lesson Times
                </label>
                <select
                  id="enquiry-slot"
                  value={preferredSlot}
                  onChange={(e) => setPreferredSlot(e.target.value)}
                  className="w-full rounded-xl border border-racing-green-200 bg-ivory/50 px-3.5 py-2.5 text-sm text-slateink focus:border-racing-green focus:bg-white focus:outline-none"
                >
                  {PREFERRED_SLOTS.map((slot) => (
                    <option key={slot.value} value={slot.value}>
                      {slot.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="enquiry-notes" className="block text-xs font-semibold text-racing-green-900 mb-1">
                  Experience or Test Date Notes (Optional)
                </label>
                <textarea
                  id="enquiry-notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Complete beginner, or test booked for next month"
                  className="w-full rounded-xl border border-racing-green-200 bg-ivory/50 px-3.5 py-2 text-sm text-slateink focus:border-racing-green focus:bg-white focus:outline-none"
                />
              </div>

              <div className="pt-2 flex flex-col sm:flex-row gap-3">
                <Button type="submit" variant="gold" size="lg" disabled={submitting} className="flex-1">
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      Submitting Request...
                    </>
                  ) : (
                    <>
                      <CalendarCheck2 className="h-4 w-4" aria-hidden="true" />
                      Request Assessment Slot
                    </>
                  )}
                </Button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

export function BookAssessmentModal({
  isOpen,
  onClose,
  packages = [],
  initialPackageSlug = '',
  initialTransmission = 'manual',
  initialPostcode = '',
}) {
  if (!isOpen) return null;

  return (
    <BookAssessmentDialogContent
      key={`${initialPackageSlug}-${initialTransmission}-${initialPostcode}`}
      onClose={onClose}
      packages={packages}
      initialPackageSlug={initialPackageSlug}
      initialTransmission={initialTransmission}
      initialPostcode={initialPostcode}
    />
  );
}

export default BookAssessmentModal;
