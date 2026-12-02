import React, { useState } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { InquiryRecord } from '../types/hotel';

interface InquiryFormProps {
  type: InquiryRecord['type'];
  heading: string;
  description: string;
  submitLabel: string;
  showDateAndGuests?: boolean;
  defaultSubject?: string;
}

export const InquiryForm: React.FC<InquiryFormProps> = ({
  type,
  heading,
  description,
  submitLabel,
  showDateAndGuests = false,
  defaultSubject = '',
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState(defaultSubject);
  const [preferredDate, setPreferredDate] = useState('');
  const [guestCount, setGuestCount] = useState('');
  const [message, setMessage] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type,
          name,
          email,
          phone,
          subject: subject || heading,
          preferredDate,
          guestCount,
          message,
          websiteUrl,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'Could not submit inquiry.');
      } else {
        setSubmittedRef(json.inquiry?.id || 'RECEIVED');
        setName('');
        setEmail('');
        setPhone('');
        setMessage('');
      }
    } catch {
      setError('Network error while sending request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedRef) {
    return (
      <div className="bg-[#F4E7D0] border border-[#C99A42]/45 rounded-2xl p-6 sm:p-8 shadow-sm">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="w-6 h-6 text-[#C99A42] shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <h3 className="text-2xl font-serif font-medium text-[#071B49]">Request Received</h3>
            <p className="mt-2 text-sm text-[#292A32]/85 leading-relaxed">
              Your inquiry reference is <span className="font-mono font-semibold text-[#071B49]">{submittedRef}</span>. Our hospitality team can review and respond to this request inside the Staff Admin Inbox.
            </p>
            <button
              type="button"
              onClick={() => setSubmittedRef(null)}
              className="mt-4 px-5 py-2 rounded-full border border-[#C99A42] bg-[#FFFDF8] text-[#071B49] text-xs font-semibold hover:bg-[#C99A42] transition-colors cursor-pointer"
            >
              Send Another Request
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="bg-[#F4E7D0] border border-[#C99A42]/40 rounded-2xl p-6 sm:p-8 space-y-4 shadow-sm">
      <div>
        <h3 className="text-2xl font-serif font-medium text-[#071B49]">{heading}</h3>
        <p className="mt-1 text-sm text-[#292A32]/80">{description}</p>
      </div>

      {/* Honeypot anti-spam */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor={`hp-${type}`}>Leave blank</label>
        <input
          id={`hp-${type}`}
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={websiteUrl}
          onChange={(e) => setWebsiteUrl(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#071B49] mb-1">
            Full Name *
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full h-11 px-3.5 bg-[#FFFDF8] border border-[#C99A42]/35 rounded-lg text-sm text-[#292A32]"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#071B49] mb-1">
            Email Address *
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full h-11 px-3.5 bg-[#FFFDF8] border border-[#C99A42]/35 rounded-lg text-sm text-[#292A32]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#071B49] mb-1">
            Telephone / WhatsApp
          </label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full h-11 px-3.5 bg-[#FFFDF8] border border-[#C99A42]/35 rounded-lg text-sm text-[#292A32]"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#071B49] mb-1">
            Subject
          </label>
          <input
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Inquiry subject"
            className="w-full h-11 px-3.5 bg-[#FFFDF8] border border-[#C99A42]/35 rounded-lg text-sm text-[#292A32]"
          />
        </div>
      </div>

      {showDateAndGuests && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#071B49] mb-1">
              Preferred Date
            </label>
            <input
              type="date"
              value={preferredDate}
              onChange={(e) => setPreferredDate(e.target.value)}
              className="w-full h-11 px-3.5 bg-[#FFFDF8] border border-[#C99A42]/35 rounded-lg text-sm text-[#292A32] tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#071B49] mb-1">
              Expected Guests
            </label>
            <input
              type="number"
              min={1}
              max={500}
              value={guestCount}
              onChange={(e) => setGuestCount(e.target.value)}
              placeholder="e.g. 24"
              className="w-full h-11 px-3.5 bg-[#FFFDF8] border border-[#C99A42]/35 rounded-lg text-sm text-[#292A32] tabular-nums"
            />
          </div>
        </div>
      )}

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-[#071B49] mb-1">
          Details & Preferences *
        </label>
        <textarea
          rows={4}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Share dates, dietary preferences, event format, or concierge requests..."
          className="w-full p-3.5 bg-[#FFFDF8] border border-[#C99A42]/35 rounded-lg text-sm text-[#292A32]"
        />
      </div>

      {error && (
        <p role="alert" className="text-xs font-medium text-[#FFFFFF] bg-[#641927] rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="h-11 px-6 rounded-full btn-royal-gold text-sm font-semibold inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
      >
        <span>{submitting ? 'Submitting...' : submitLabel}</span>
        <ArrowRight className="w-4 h-4" aria-hidden="true" />
      </button>
    </form>
  );
};
