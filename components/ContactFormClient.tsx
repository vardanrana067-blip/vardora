'use client';

import React, { useState } from 'react';
import { CheckCircle2, Mail, MapPin, Phone } from 'lucide-react';
import { useStore } from '@/lib/store-context';

export default function ContactFormClient() {
  const { submitContact } = useStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    submitContact({ name, email, subject: subject || 'General Inquiry', message });
    setSent(true);
    setName('');
    setEmail('');
    setSubject('');
    setMessage('');
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
      <div className="md:col-span-5 space-y-4">
        <div className="rounded-2xl bg-[#fffaf0] border border-[#e3c78d]/70 p-5 space-y-3 text-sm text-[#4a2b10]">
          <div className="flex items-start gap-3">
            <Mail className="w-5 h-5 text-[#9c5a08] shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-[#2c1606]">Email Support</p>
              <p>hello@vardora.shop</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Phone className="w-5 h-5 text-[#9c5a08] shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-[#2c1606]">Customer Care Line</p>
              <p>+1 (800) 555-TOYS · Mon–Sat, 9am–6pm</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <MapPin className="w-5 h-5 text-[#9c5a08] shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-[#2c1606]">Flagship Studio</p>
              <p>220 Maplewood Toy Lane, Austin, TX</p>
            </div>
          </div>
        </div>
      </div>

      <div className="md:col-span-7">
        {sent ? (
          <div className="rounded-2xl bg-[#e6f4ea] border border-[#2f8f4e]/35 p-6 text-center space-y-2">
            <CheckCircle2 className="w-8 h-8 text-[#1f6b39] mx-auto" />
            <p className="font-display text-xl font-bold text-[#1f6b39]">Message Sent!</p>
            <p className="text-sm text-[#2c5e3a]">
              Thank you for writing to VARDORA. Our care team responds within one business day.
            </p>
            <button
              type="button"
              onClick={() => setSent(false)}
              className="mt-2 text-xs font-bold underline text-[#1f6b39] cursor-pointer"
            >
              Send another message
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                required
                placeholder="Your Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="rounded-xl bg-[#fffaf0] border border-[#d6b26a] px-3.5 py-2.5 text-sm text-[#2c1606]"
              />
              <input
                required
                type="email"
                placeholder="Your Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="rounded-xl bg-[#fffaf0] border border-[#d6b26a] px-3.5 py-2.5 text-sm text-[#2c1606]"
              />
            </div>
            <input
              placeholder="Subject (Order ID, Gift Advice, Returns...)"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full rounded-xl bg-[#fffaf0] border border-[#d6b26a] px-3.5 py-2.5 text-sm text-[#2c1606]"
            />
            <textarea
              required
              rows={4}
              placeholder="How can we help?"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full rounded-xl bg-[#fffaf0] border border-[#d6b26a] px-3.5 py-2.5 text-sm text-[#2c1606]"
            />
            <button type="submit" className="gold-btn rounded-full px-7 py-2.5 text-sm font-extrabold cursor-pointer">
              Send Message
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
